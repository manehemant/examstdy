// Edge Function "family" (platform P3, family accounts; schema:
// 20261116000001_family.sql). Deploy with --no-verify-jwt: "child-signin" is
// called before anyone is signed in; "add-child" checks the parent's JWT itself.
//
//   { action: "add-child", name, birth_year, exams, pin, notice_version, report, request_id }
//       request_id (a UUID per form submission): a repeat returns the first child
//       ({ repeated: true }) instead of adding another. -> { child, emailed }:
//       emailed false when the confirmation email couldn't be sent now (the page
//       says so; daily-report retries it hourly).
//       a signed-in parent adds a child profile: creates the child's linked
//       auth user (a made-up, undeliverable address, email_confirm true, no
//       usable password: no child email is collected and none is ever sent
//       there), then add_child_profile() (checks, code, bcrypt PIN hash,
//       consent record), then emails the parent the confirmation with the
//       child code (childAddedEmail: the second step of "email_plus").
//       -> { child: child_profiles row without the PIN hash }
//   { action: "remove-child", child }   (P7) a signed-in parent removes a child profile
//       (child_profiles id): the parent's monthly plans for that child are cancelled
//       at Razorpay first, at once, then the child's auth user is deleted.
//   { action: "child-signin", code, pin }
//       child_signin_check() (lockout after repeated failures, a global brake
//       on unknown codes) and, when it passes, a session for the child's auth
//       user: an admin magic-link token for that user, exchanged here at once
//       (verifyOtp), so nothing is emailed. -> { session: { access_token, refresh_token } }
//       Errors: invalid-credentials (unknown code or wrong PIN: the same
//       answer), locked (error.minutes), rate-limited.
//
// Child sign-in, the choice made (ops/backlog.md P3 asked for one): a linked
// auth user per child rather than a custom-signed JWT. Every per-student table
// references auth.users, so a custom JWT whose subject isn't an auth user
// couldn't save progress; a linked user keeps save_progress(), RLS and the
// sync exactly as for any student, and supabase-js refreshes the session
// itself. The cost is one auth user per child, deleted with the profile.
//
// Rate limits: the database's lockout per child profile (5 wrong PINs in a
// row: 15 minutes, doubling up to a day) and its brake on guessed codes per
// code prefix (20261116000003_family_compliance.sql: never global, so nobody
// can lock every child out) are the real ones; this function adds a limit per
// caller address with backoff (in memory only, never stored or logged): 20
// attempts in 10 minutes, then that address waits 1 minute, doubling each time
// it comes back over the limit, up to an hour.
//
// Verifiable parental consent (DPDP Rule 10): PENDING LEGAL; "email_plus" for
// now (supabase/README.md, "Family accounts").
//
// Adults-first launch (ops/launch-adults-first.md; 20261118000001_adults_first.sql):
// while app_settings.minor_accounts is off (the default), every action answers
// 403 feature-off before anything else is read or written. The database
// refuses the same calls on its own (add_child_profile, child_signin_check).
import "../_shared/family-core.js";
import "../_shared/brand.js";
import { CONSENT_NOTICE_VERSION } from "../_shared/templates.js";
import { adminClient, corsHeaders, fail, json, userFromRequest } from "../_shared/util.ts";
import { sendChildConfirmation } from "../_shared/family-mail.ts";
import { ctxFor, PAY } from "../_shared/razorpay.ts";
import { createClient } from "npm:@supabase/supabase-js@2.117.2";

// deno-lint-ignore no-explicit-any
const F = (globalThis as any).FAMILY_CORE;

// Per caller address, per instance: at most 20 sign-in attempts in 10
// minutes; over that, a wait of 1 minute that doubles each time (up to an hour).
const WINDOW_MS = 10 * 60 * 1000;
const PER_ADDRESS = 20;
const MAX_WAIT_MS = 60 * 60 * 1000;
const seen = new Map<string, { hits: number[]; until: number; strikes: number }>();
function tooMany(req: Request): boolean {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  const now = Date.now();
  const e = seen.get(ip) || { hits: [], until: 0, strikes: 0 };
  if (e.until > now) return true;
  e.hits = e.hits.filter((t) => t > now - WINDOW_MS);
  e.hits.push(now);
  if (e.hits.length > PER_ADDRESS) {
    e.strikes++;
    e.until = now + Math.min(60000 * Math.pow(2, e.strikes - 1), MAX_WAIT_MS);
    e.hits = [];
  } else if (e.hits.length === 1 && e.until && e.until < now - WINDOW_MS) e.strikes = 0;
  seen.set(ip, e);
  if (seen.size > 10000) seen.clear();
  return e.until > now;
}

function randomPassword(): string {
  const b = new Uint8Array(32);
  crypto.getRandomValues(b);
  return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CHILD_COLS = "id,user_id,display_name,birth_year,code,exams,report_frequency,failed_attempts,locked_until,consent_method,consent_notice_version,created_at";
async function childRow(id: string) {
  const { data } = await adminClient().from("child_profiles").select(CHILD_COLS).eq("id", id).single();
  return data;
}
async function confirmSent(id: string) {
  const { data } = await adminClient().from("child_profiles").select("confirm_sent_at").eq("id", id).maybeSingle();
  return !!(data && data.confirm_sent_at);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders(req) });
  if (req.method !== "POST") return fail(req, 405, "invalid", "POST only");
  const admin = adminClient();
  const body = await req.json().catch(() => ({}));
  // Parent and child accounts switched off (see the top): no action runs. An
  // error reading the setting counts as off.
  const { data: minorOn, error: minorErr } = await admin.rpc("minor_accounts_enabled");
  if (minorErr || minorOn !== true) return fail(req, 403, "feature-off", "Parent and child accounts are switched off");

  if (body.action === "child-signin") {
    if (tooMany(req)) return fail(req, 429, "rate-limited", "Too many tries. Wait a few minutes.");
    const { data: r, error } = await admin.rpc("child_signin_check", { p_code: String(body.code ?? ""), p_pin: String(body.pin ?? "") });
    if (error || !r) return fail(req, 500, "unknown", "Couldn't check the code");
    if (r.state === "busy") return fail(req, 429, "rate-limited", "Too many tries. Wait a few minutes.");
    if (r.state === "locked") {
      return new Response(JSON.stringify({ error: { code: "locked", message: "Too many tries", minutes: r.minutes } }),
        { status: 423, headers: { ...corsHeaders(req), "Content-Type": "application/json" } });
    }
    if (r.state !== "ok") return fail(req, 401, "invalid-credentials", "That code and PIN don't match");
    const { data: u, error: uErr } = await admin.auth.admin.getUserById(r.user_id);
    if (uErr || !u?.user?.email) return fail(req, 500, "unknown", "Couldn't sign in");
    const { data: link, error: lErr } = await admin.auth.admin.generateLink({ type: "magiclink", email: u.user.email });
    const tokenHash = link?.properties?.hashed_token;
    if (lErr || !tokenHash) return fail(req, 500, "unknown", "Couldn't sign in");
    const anon = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: v, error: vErr } = await anon.auth.verifyOtp({ token_hash: tokenHash, type: "magiclink" });
    if (vErr || !v?.session) return fail(req, 500, "unknown", "Couldn't sign in");
    return json(req, { session: { access_token: v.session.access_token, refresh_token: v.session.refresh_token } });
  }

  if (body.action === "add-child") {
    const parent = await userFromRequest(req, admin);
    if (!parent || !parent.email) return fail(req, 401, "not-signed-in", "Sign in first");
    const { data: pp } = await admin.from("profiles").select("role,country,timezone").eq("id", parent.id).single();
    if (!pp || pp.role !== "parent") return fail(req, 403, "invalid", "Only a parent account can add children");
    // F3 (compliance P2): the "plus" step of email_plus rests on the parent's
    // confirmed address. The hosted project must have Auth > Email > Confirm email on.
    if (!parent.email_confirmed_at) return fail(req, 403, "invalid", "Confirm your email address first, then add your child.");
    const name = F.cleanName(body.name);
    const bad = F.nameProblem(name) || F.pinProblem(body.pin);
    if (bad) return fail(req, 400, "invalid", bad);
    if (body.notice_version !== CONSENT_NOTICE_VERSION) return fail(req, 400, "invalid", "Read and accept the consent notice first");
    const birthYear = Number(body.birth_year);
    // Idempotent per form submission (E2E 2026-11-16): the page sends a request
    // id; a repeat of it (a retry, a double click) gets the first child back.
    const requestId = typeof body.request_id === "string" && UUID.test(body.request_id) ? body.request_id.toLowerCase() : null;
    if (requestId) {
      const { data: claimed } = await admin.from("child_add_requests").upsert({ parent_id: parent.id, request_id: requestId }, { onConflict: "parent_id,request_id", ignoreDuplicates: true }).select("request_id");
      if (!claimed || !claimed.length) {
        // Another request with this id is adding (or added) the child: wait for it.
        for (let i = 0; i < 40; i++) {
          const { data: r } = await admin.from("child_add_requests").select("child_id").eq("parent_id", parent.id).eq("request_id", requestId).maybeSingle();
          if (!r) break;   // that request failed and let go; nothing was added
          if (r.child_id) return json(req, { child: await childRow(r.child_id), emailed: await confirmSent(r.child_id), repeated: true });
          await new Promise((res) => setTimeout(res, 250));
        }
        return fail(req, 409, "busy", "This child is still being added. Check your children in a moment.");
      }
    }
    const letGo = async () => { if (requestId) await admin.from("child_add_requests").delete().eq("parent_id", parent.id).eq("request_id", requestId); };
    // A made-up address on a reserved domain (.invalid never delivers): the
    // child's sign-in name for Auth only. Never shown, never mailed.
    const synthetic = `child-${crypto.randomUUID()}@children.invalid`;
    const { data: created, error: cErr } = await admin.auth.admin.createUser({
      email: synthetic, email_confirm: true, password: randomPassword(),
      user_metadata: { birth_year: birthYear, country: pp.country, timezone: pp.timezone },
    });
    if (cErr || !created?.user) { await letGo(); return fail(req, 500, "unknown", "Couldn't add the child"); }
    const { data: res, error: aErr } = await admin.rpc("add_child_profile", {
      p_parent: parent.id, p_user: created.user.id, p_name: name, p_birth_year: birthYear,
      p_exams: Array.isArray(body.exams) ? body.exams.map(String) : [], p_pin: String(body.pin), p_notice_version: String(body.notice_version),
      p_report: ["off", "daily", "weekly"].includes(body.report) ? body.report : "weekly",
    });
    if (aErr || !res || res.state !== "ok") {
      await admin.auth.admin.deleteUser(created.user.id);
      await letGo();
      const why: Record<string, string> = {
        "too-many": `You can add up to ${F.MAX_CHILDREN} children`, "birth-year": "Child profiles are for students under the age of consent; older students sign up with their own email",
        name: "Use a name or nickname", pin: "Use a PIN of 4 to 6 digits, not 1111 or 1234",
      };
      return fail(req, 400, "invalid", why[res?.reason] ?? "Couldn't add the child");
    }
    if (requestId) await admin.from("child_add_requests").update({ child_id: res.id }).eq("parent_id", parent.id).eq("request_id", requestId);
    // The confirmation email (the "plus" step): its result decides what the page
    // says. Not sent now: daily-report retries it hourly (family-mail.ts).
    const emailed = await sendChildConfirmation(admin, res.id, parent.email);
    return json(req, { child: await childRow(res.id), emailed });
  }

  if (body.action === "remove-child") {
    // A parent removes a child (P7, compliance F2): any monthly plan the
    // parent pays for that child is cancelled at Razorpay first, at once;
    // then the child's auth user goes, and with it everything of theirs (as
    // remove_child() does).
    const parent = await userFromRequest(req, admin);
    if (!parent) return fail(req, 401, "not-signed-in", "Sign in first");
    const { data: kid } = await admin.from("child_profiles").select("id,user_id").eq("id", String(body.child ?? "")).eq("parent_id", parent.id).maybeSingle();
    if (!kid) return fail(req, 400, "invalid", "invalid child");
    // If a cancellation fails, the child isn't removed and the parent is told (compliance N3).
    const cancelled = await PAY.cancelForRemoval(ctxFor(admin), parent.id, kid.user_id).catch((e: unknown) => { console.error("cancel before remove-child: " + String(e)); return null; });
    if (!cancelled || cancelled.failed.length) return fail(req, 502, "plan-cancel-failed", "We couldn't cancel your plan; try again or contact us");
    const { error } = await admin.auth.admin.deleteUser(kid.user_id);
    if (error) return fail(req, 500, "unknown", "Couldn't remove the child");
    return json(req, { removed: true });
  }

  return fail(req, 400, "invalid", "Unknown action");
});
