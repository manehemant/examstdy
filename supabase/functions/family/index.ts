// Edge Function "family" (platform P3, family accounts; schema:
// 20261116000001_family.sql, the family picker 20261125000001_family_picker.sql).
// Every action checks the parent's JWT itself.
//
//   { action: "add-child", name, exams, pin, notice_version, report, age_band: "13-17", request_id }
//       (the family lock, 20261126000001: add-child and remove-child need the
//       parent's session unlocked with the parent PIN; a child's practice on
//       the same session is refused, 403 parent-locked)
//       request_id (a UUID per form submission): a repeat returns the first child
//       ({ repeated: true }) instead of adding another. -> { child, emailed }:
//       emailed false when the confirmation email couldn't be sent now (the page
//       says so; daily-report retries it hourly).
//       A signed-in parent (an adult in India, with their parent PIN set) adds a
//       child: a name and a 4-digit PIN; no email, phone, photo, birth year or
//       code. It makes the child's linked auth user (a made-up, undeliverable
//       address, email_confirm true, no usable password, no metadata: nobody
//       ever signs in to it; progress, plans, reports and deletion hang off it),
//       then add_family_child() (checks, bcrypt PIN hash, consent record), then
//       emails the parent the confirmation (childAddedEmail: the second step of
//       "email_plus").
//   { action: "remove-child", child }   (P7) a signed-in parent removes a child profile
//       (child_profiles id): the parent's monthly plans for that child are cancelled
//       at Razorpay first, at once, then the child's auth user is deleted.
//
//   { action: "pin-reset-password", password, pin }   "Forgot PIN?" (a): the account
//       password again; sets a new parent PIN and unlocks this session
//   { action: "pin-reset-email" }   "Forgot PIN?" (b): a one-time link (30 minutes)
//       to the parent's confirmed email
//   { action: "pin-reset-redeem", token, pin }   the link, used once
//       (20261127000001_parent_pin_reset.sql: logged, 5 password tries and 3
//       links an hour; the parent is emailed after any reset)
//
// The family picker (owner, 2026-11-19): a child signs in only on a device where
// their parent is signed in, with their PIN (check_child_pin() under the
// parent's session; the page's "Who's practising?"). The child-code sign-in
// ("child-signin") is removed: it answers 410 removed.
//
// Rate limits: PINs are checked by the database under the parent's session
// (check_child_pin(), check_parent_pin(): 5 wrong in a row lock for 15
// minutes, doubling up to a day); no sign-in happens here any more.
//
// Verifiable parental consent (DPDP Rule 10): PENDING LEGAL; "email_plus" for
// now (supabase/README.md, "Family accounts").
//
// Adults-first launch (ops/launch-adults-first.md; 20261118000001_adults_first.sql):
// while app_settings.minor_accounts is off (the default), every action answers
// 403 feature-off before anything else is read or written. The database
// refuses the same calls on its own (add_family_child, check_child_pin).
import "../_shared/family-core.js";
import "../_shared/brand.js";
import { CONSENT_NOTICE_VERSION, parentPinChangedEmail, parentPinResetEmail } from "../_shared/templates.js";
import { adminClient, corsHeaders, fail, json, parentLocked, randomToken, sendEmail, sessionKeyOf, sha256Hex, siteUrl, userFromRequest } from "../_shared/util.ts";
import { createClient } from "npm:@supabase/supabase-js@2.117.2";
import { sendChildConfirmation } from "../_shared/family-mail.ts";
import { ctxFor, PAY } from "../_shared/razorpay.ts";

// deno-lint-ignore no-explicit-any
const F = (globalThis as any).FAMILY_CORE;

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

  if (body.action === "child-signin") return fail(req, 410, "removed", "Child codes are no longer used: sign in on your parent's device");

  // ── "Forgot PIN?" (20261127000001_parent_pin_reset.sql) ──
  const pinAnswer = (r: { state?: string } | null) => {
    const st = r && r.state;
    if (st === "ok") return null;
    if (st === "pin") return fail(req, 400, "invalid", "Use a PIN of 4 digits, not 1111 or 1234");
    if (st === "pin-child") return fail(req, 400, "invalid", "Use a parent PIN that isn't one of your children's PINs");
    if (st === "invalid") return fail(req, 400, "link-expired", "This link has expired or was already used. Ask for a new one.");
    return fail(req, 403, "invalid", "Only a parent account has a parent PIN");
  };
  // lang: the account's language (user_metadata.lang, set at sign-up from the page's; templates.js).
  const pinChangedMail = async (to: string | null | undefined, how: "password" | "link", lang?: unknown) => {
    if (!to) return;
    const site = siteUrl();
    await sendEmail({ to, ...parentPinChangedEmail({ when: new Date().toISOString(), how, appUrl: site, privacyUrl: `${site}privacy.html`, lang: typeof lang === "string" ? lang : undefined }) }).catch(() => null);
  };
  // (a) The account password, entered again: the function signs in with it to
  // check it (that sign-in's own session is ended at once), then sets the PIN.
  if (body.action === "pin-reset-password") {
    const parent = await userFromRequest(req, admin);
    if (!parent || !parent.email) return fail(req, 401, "not-signed-in", "Sign in first");
    // The attempt is claimed before the password is checked (atomically, a lock
    // per parent and route; 20261128000001), so requests sent together can't
    // all pass the limit.
    const { data: claim, error: cErr } = await admin.rpc("parent_pin_reset_claim", { p_parent: parent.id, p_route: "password" });
    if (cErr || claim == null) return fail(req, 429, "rate-limited", "Too many tries. Wait an hour, or use the emailed link.");
    const anon = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: signed, error: sErr } = await anon.auth.signInWithPassword({ email: parent.email, password: String(body.password ?? "") });
    if (sErr || !signed?.user || signed.user.id !== parent.id) {
      await admin.rpc("parent_pin_reset_finish", { p_claim: claim, p_outcome: "wrong-password" });
      return fail(req, 401, "invalid-credentials", "That password isn't right");
    }
    await anon.auth.signOut({ scope: "local" }).catch(() => null);
    const { data: r } = await admin.rpc("parent_pin_reset_apply", { p_parent: parent.id, p_session: sessionKeyOf(req, parent), p_pin: String(body.pin ?? ""), p_route: "password", p_claim: claim });
    const bad = pinAnswer(r);
    if (bad) return bad;
    await pinChangedMail(parent.email, "password", parent.user_metadata?.lang);
    return json(req, { ok: true });
  }
  // (b) A one-time link to the parent's confirmed email (30 minutes, once).
  if (body.action === "pin-reset-email") {
    const parent = await userFromRequest(req, admin);
    if (!parent || !parent.email || !parent.email_confirmed_at) return fail(req, 401, "not-signed-in", "Sign in first");
    const { data: claim, error: cErr } = await admin.rpc("parent_pin_reset_claim", { p_parent: parent.id, p_route: "email" });
    if (cErr || claim == null) return fail(req, 429, "rate-limited", "We've sent a few links already. Check your email, or wait an hour.");
    const token = randomToken() + randomToken();
    const { error: tErr } = await admin.rpc("parent_pin_reset_token_add", { p_parent: parent.id, p_hash: await sha256Hex(token), p_claim: claim });
    if (tErr) { await admin.rpc("parent_pin_reset_finish", { p_claim: claim, p_outcome: "failed" }); return fail(req, 500, "unknown", "Couldn't make the link"); }
    const site = siteUrl();
    // The token rides in the address's fragment (never sent to a server in logs).
    const sent = await sendEmail({ to: parent.email, ...parentPinResetEmail({ link: `${site}#pinreset=${token}`, privacyUrl: `${site}privacy.html`, lang: typeof parent.user_metadata?.lang === "string" ? parent.user_metadata.lang : undefined }) });
    if (sent.error) return fail(req, 502, "email-failed", "We couldn't send the email. Try again in a moment.");
    return json(req, { sent: true });
  }
  // The emailed link, used. Signed in or not; the caller's session is unlocked only if it's that parent's.
  if (body.action === "pin-reset-redeem") {
    const token = String(body.token ?? "");
    if (!/^[0-9a-f]{96}$/.test(token)) return fail(req, 400, "link-expired", "This link has expired or was already used. Ask for a new one.");
    const caller = await userFromRequest(req, admin);
    const { data: r } = await admin.rpc("parent_pin_reset_redeem", { p_hash: await sha256Hex(token), p_session: caller ? sessionKeyOf(req, caller) : null, p_caller: caller ? caller.id : null, p_pin: String(body.pin ?? "") });
    const bad = pinAnswer(r);
    if (bad) return bad;
    const { data: u } = await admin.auth.admin.getUserById(r.parent);
    await pinChangedMail(u?.user?.email, "link", u?.user?.user_metadata?.lang);
    return json(req, { ok: true, signedIn: !!caller && caller.id === r.parent });
  }

  if (body.action === "add-child") {
    const parent = await userFromRequest(req, admin);
    if (!parent || !parent.email) return fail(req, 401, "not-signed-in", "Sign in first");
    const { data: pp } = await admin.from("profiles").select("role,country,timezone").eq("id", parent.id).single();
    if (!pp || pp.role !== "parent") return fail(req, 403, "invalid", "Only a parent account can add children");
    // F3 (compliance P2): the "plus" step of email_plus rests on the parent's
    // confirmed address. The hosted project must have Auth > Email > Confirm email on.
    if (!parent.email_confirmed_at) return fail(req, 403, "invalid", "Confirm your email address first, then add your child.");
    if (await parentLocked(req, admin, parent)) return fail(req, 403, "parent-locked", "Enter your parent PIN first");
    const name = F.cleanName(body.name);
    const bad = F.nameProblem(name) || F.pinProblem(body.pin);
    if (bad) return fail(req, 400, "invalid", bad);
    if (body.notice_version !== CONSENT_NOTICE_VERSION) return fail(req, 400, "invalid", "Read and accept the consent notice first");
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
      user_metadata: {},
    });
    if (cErr || !created?.user) { await letGo(); return fail(req, 500, "unknown", "Couldn't add the child"); }
    const { data: res, error: aErr } = await admin.rpc("add_family_child", {
      p_parent: parent.id, p_user: created.user.id, p_name: name, p_pin: String(body.pin),
      p_exams: Array.isArray(body.exams) ? body.exams.map(String) : [], p_notice_version: String(body.notice_version),
      p_report: ["off", "daily", "weekly"].includes(body.report) ? body.report : "weekly",
      // The family lock: this session must be unlocked with the parent PIN; the parent confirms 13 to 17.
      p_session: sessionKeyOf(req, parent), p_age_band: body.age_band === "13-17" ? "13-17" : null,
    });
    if (aErr || !res || res.state !== "ok") {
      await admin.auth.admin.deleteUser(created.user.id);
      await letGo();
      const why: Record<string, string> = {
        "too-many": `You can add up to ${F.MAX_CHILDREN} children`, "parent-pin": "Set your parent PIN first",
        "not-a-parent": "Parent accounts are for parents and guardians in India", name: "Use a name or nickname", pin: "Use a PIN of 4 digits, not 1111 or 1234",
        "pin-parent": "Use a child's PIN that isn't your parent PIN", "parent-locked": "Enter your parent PIN first",
        age: "Confirm your child is between 13 and 17",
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
    if (await parentLocked(req, admin, parent)) return fail(req, 403, "parent-locked", "Enter your parent PIN first");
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
