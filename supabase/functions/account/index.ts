// Edge Function "account" (signed-in students; JWT verified by Supabase):
//   { action: "request-consent", parent_email }  email a parent the consent link
//   { action: "set-contacts", emails: [...] }    replace the tutor/teacher list (max 3 with
//                                                the parent); rules in _shared/contacts-core.js:
//                                                old enough: each new address gets a
//                                                confirmation email; a parent consented:
//                                                each is a request the parent must approve
//                                                (only if they allowed sharing, which
//                                                needs a card-check consent); the
//                                                consenting parent is never removed
//   { action: "acquisition", source, campaign, content }
//                                                M0 (20261123000001_acquisition.sql): where
//                                                a NEW ADULT account came from (our link's
//                                                utm_source, utm_campaign, utm_content), sent
//                                                by the page once a Google or email-link
//                                                sign-up has its birth year. Saved only by
//                                                save_acquisition(), which whitelists the
//                                                values and checks the age, role, account age
//                                                (an hour) and write-once itself; { saved }.
//                                                Nothing for under-18s; nothing sent on.
//   { action: "change-password", password, current }   a family parent's password change
//                                                (session unlocked with the parent PIN, the
//                                                current password; others use the reset link)
//   { action: "recovery-password", password }  a reset link's session, when hosted Auth
//                                                requires the current password for updateUser
//   { action: "delete-account" }                 delete the account and all its data (any
//                                                monthly plan it pays for is cancelled at
//                                                Razorpay first, at once; P7)
// Errors: { error: { code, message } } with codes the app understands (backend.js).
//
// Adults-first launch (ops/launch-adults-first.md; 20261118000001_adults_first.sql):
// while app_settings.minor_accounts is off (the default), consent requests are
// refused (only under-18s need one), an under-18's or a child's contacts can't
// change (adults-only), and a child profile, whose parent page is switched off,
// may delete itself. Deleting and the data export (read through Row Level
// Security, backend.js) stay open to every account.
import { contactApprovalEmail, contactInviteEmail, consentRequestEmail } from "../_shared/templates.js";
import { planContacts } from "../_shared/contacts-core.js";
import {
  adminClient, corsHeaders, countryName, fail, isEmail, json, jwtClaims, mintLink, normEmail, parentLinks, parentLocked, randomToken, sendEmail, sha256Hex, siteUrl, userFromRequest,
} from "../_shared/util.ts";
import { ctxFor, PAY } from "../_shared/razorpay.ts";
import { createClient } from "npm:@supabase/supabase-js@2.117.2";

const CONSENT_REQUESTS_PER_DAY = 5;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders(req) });
  if (req.method !== "POST") return fail(req, 405, "invalid", "POST only");
  const admin = adminClient();
  const user = await userFromRequest(req, admin);
  if (!user || !user.email) return fail(req, 401, "not-signed-in", "Sign in first");
  const body = await req.json().catch(() => ({}));
  const site = siteUrl();

  const { data: profile, error: pErr } = await admin.from("profiles").select("consent_status,consent_method,country,share_allowed,role,birth_year").eq("id", user.id).single();
  if (pErr || !profile) return fail(req, 500, "unknown", "Profile not found");
  const ownEmail = normEmail(user.email);
  // The adults-first switch (see the top); an error reading it counts as off.
  const { data: minorOn, error: minorErr } = await admin.rpc("minor_accounts_enabled");
  const minorAccounts = !minorErr && minorOn === true;
  const { data: under18 } = profile.birth_year == null ? { data: false } : await admin.rpc("is_minor_year", { p_birth_year: profile.birth_year });
  const held = !minorAccounts && (profile.role === "child" || under18 === true);

  if (body.action === "request-consent") {
    // Only under-18s ever need a parent's consent: none is asked for while minor accounts are off.
    if (!minorAccounts) return fail(req, 403, "adults-only", "Accounts are for students aged 18 and over");
    if (profile.consent_status !== "pending") return fail(req, 400, "invalid", "This account doesn't need a parent's consent");
    const to = normEmail(body.parent_email);
    if (!isEmail(to)) return fail(req, 400, "invalid", "Enter a valid email");
    if (to === ownEmail) return fail(req, 400, "invalid", "Use a parent's email, not your own");
    const since = new Date(Date.now() - 86400000).toISOString();
    const { count } = await admin.from("consents").select("id", { count: "exact", head: true }).eq("user_id", user.id).gte("sent_at", since);
    if ((count ?? 0) >= CONSENT_REQUESTS_PER_DAY) return fail(req, 429, "rate-limited", "Too many requests today");

    const token = randomToken();
    const { data: method } = await admin.rpc("consent_method_for", { p_country: profile.country });
    const { data: row, error } = await admin.from("consents")
      .insert({ user_id: user.id, parent_email: to, token_hash: await sha256Hex(token), method: method || "email_plus" })
      .select("id,sent_at,method").single();
    if (error || !row) return fail(req, 500, "unknown", "Couldn't save the request");
    const { data: age } = await admin.rpc("consent_age_for", { p_country: profile.country });
    const msg = consentRequestEmail({
      studentEmail: user.email,
      confirmUrl: `${site}confirm.html?a=consent#t=${token}`,
      privacyUrl: `${site}privacy.html`,
      consentAge: Number(age) || 16,
      countryName: countryName(profile.country),
      method: row.method,
    });
    const sent = await sendEmail({ to, ...msg });
    if (sent.error) {
      await admin.from("consents").delete().eq("id", row.id);
      return fail(req, 502, "email-failed", "Couldn't send the email. Try again later.");
    }
    // Remembered so any device can show where the request went.
    await admin.auth.admin.updateUserById(user.id, { user_metadata: { ...(user.user_metadata ?? {}), parent_email: to } });
    return json(req, { sent_at: row.sent_at, parent_email: to });
  }

  if (body.action === "set-contacts") {
    if (held) return fail(req, 403, "adults-only", "Accounts are for students aged 18 and over");
    // A parent account has no report contacts of its own (its children's reports
    // go to the parent only), and a child's practice runs on the parent's
    // session: refused for every parent account (compliance r2 R3).
    if (profile.role === "parent") return fail(req, 403, "invalid", "Parent accounts don't have report contacts: your children's reports come to you");
    const { data: existing } = await admin.from("parent_contacts").select("id,email,kind,approval").eq("user_id", user.id);
    const plan = planContacts({
      existing: existing ?? [], want: body.emails, ownEmail, consentStatus: profile.consent_status,
      consentMethod: profile.consent_method, shareAllowed: profile.share_allowed === true,
    });
    if (plan.error) return fail(req, plan.error.status, plan.error.code, plan.error.message);
    // Never the parent (the plan leaves them out, and the database refuses).
    if (plan.drop.length) await admin.from("parent_contacts").delete().in("id", plan.drop).eq("user_id", user.id).neq("kind", "parent");
    const parent = (existing ?? []).find((c) => c.kind === "parent");
    for (const a of plan.add) {
      const { data: c, error } = await admin.from("parent_contacts")
        .insert({ user_id: user.id, email: a.email, kind: "contact", approval: a.approval }).select("id").single();
      if (error || !c) return fail(req, 400, "invalid", error?.message ?? "Couldn't add that email");
      if (a.approval === "requested") {
        // Nothing to the adult: their parent decides first.
        if (!parent) return fail(req, 500, "unknown", "No consenting parent on record");
        const msg = contactApprovalEmail({
          studentEmail: user.email, contactEmail: a.email, privacyUrl: `${site}privacy.html`,
          // Fresh one-use links for this email (each link its own token).
          approveUrl: `${site}confirm.html?a=approve#t=${await mintLink(admin, "approve", c.id)}`,
          declineUrl: `${site}confirm.html?a=decline#t=${await mintLink(admin, "approve", c.id)}`,
          // Every email to the parent carries their manage and withdraw links.
          ...(await parentLinks(admin, site, parent.id)),
        });
        await sendEmail({ to: parent.email, ...msg });
      } else {
        const msg = contactInviteEmail({ studentEmail: user.email, confirmUrl: `${site}confirm.html?a=contact#t=${await mintLink(admin, "contact", c.id)}`, privacyUrl: `${site}privacy.html` });
        await sendEmail({ to: a.email, ...msg });
      }
    }
    const { data: contacts } = await admin.from("parent_contacts")
      .select("id,email,kind,approval,confirmed_at,unsubscribed_at").eq("user_id", user.id).order("created_at");
    return json(req, { contacts: contacts ?? [] });
  }

  if (body.action === "acquisition") {
    // The server's own age check (held: under 18, or a child) before anything; save_acquisition() checks again.
    // No birth year is a normal account (one-step sign-up, 20261209000001_one_step_signup.sql).
    if (held || profile.role !== "student" || under18 === true) return json(req, { saved: false });
    const str = (v: unknown) => (typeof v === "string" ? v.slice(0, 100) : null);
    const { data: saved, error } = await admin.rpc("save_acquisition", {
      p_user: user.id, p_source: str(body.source), p_campaign: str(body.campaign), p_content: str(body.content),
    });
    if (error) console.error("acquisition: " + error.message);
    return json(req, { saved: !error && saved === true });
  }

  // A child profile (P3) has no consent request or contacts of its own, and
  // only its parent removes it (remove_child()).
  // (Minor accounts off: the parent page is switched off, so a child may delete their own profile.)
  if (profile.role === "child" && minorAccounts) return fail(req, 403, "invalid", "Ask your parent or guardian: they manage your profile");

  // A family parent's password change (compliance r2 R1): only from a session
  // unlocked with the parent PIN (never from a child's practice) and with the
  // current password; then set with the service role. Everyone else changes a
  // password through the emailed reset link (Supabase Auth itself).
  if (body.action === "change-password") {
    if (profile.role !== "parent") return fail(req, 403, "use-reset-link", "Use \"Forgot password?\" to get a reset link");
    if (await parentLocked(req, admin, user, { ownAccount: true })) return fail(req, 403, "parent-locked", "Enter your parent PIN first");
    const pw = String(body.password ?? "");
    if (pw.length < 8) return fail(req, 400, "weak-password", "Password should be at least 8 characters");
    const anon = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: signed, error: sErr } = await anon.auth.signInWithPassword({ email: user.email, password: String(body.current ?? "") });
    if (sErr || !signed?.user || signed.user.id !== user.id) return fail(req, 401, "invalid-credentials", "Your current password isn't right");
    await anon.auth.signOut({ scope: "local" }).catch(() => null);
    const { error } = await admin.auth.admin.updateUserById(user.id, { password: pw });
    if (error) return fail(req, 500, "unknown", "Couldn't change the password");
    return json(req, { changed: true });
  }

  // A password reset from the emailed link (a recovery session), when Supabase
  // Auth's "Require current password when updating" refuses updateUser
  // without the current password (the user has forgotten it). Only a session
  // that a password-reset link opened in the last hour (the JWT's amr says
  // "recovery"): the link proved the mailbox. Set with the service role.
  if (body.action === "recovery-password") {
    const amr = jwtClaims(req).amr;
    const now = Math.floor(Date.now() / 1000);
    const recent = Array.isArray(amr) && amr.some((m: { method?: string; timestamp?: number }) => m && m.method === "recovery" && typeof m.timestamp === "number" && now - m.timestamp < 3600);
    if (!recent) return fail(req, 403, "use-reset-link", "Open the password-reset link from your email again");
    const pw = String(body.password ?? "");
    if (pw.length < 8) return fail(req, 400, "weak-password", "Password should be at least 8 characters");
    const { error } = await admin.auth.admin.updateUserById(user.id, { password: pw });
    if (error) return fail(req, 500, "unknown", "Couldn't change the password");
    return json(req, { changed: true });
  }

  if (body.action === "delete-account") {
    // The family lock (20261126000001): a parent's account (and with it every
    // child) is deleted only from a session unlocked with the parent PIN (a
    // parent with no PIN and no children yet: as unlocked, 20261129000002).
    if (await parentLocked(req, admin, user, { ownAccount: true })) return fail(req, 403, "parent-locked", "Enter your parent PIN first");
    // Plans (P7, compliance F2): every monthly plan this account pays for (a
    // parent's: their children's too) is cancelled at Razorpay first, at
    // once, so nothing is charged after the account is gone.
    // If a cancellation fails, nothing is deleted and the user is told (compliance N3).
    const cancelled = await PAY.cancelForRemoval(ctxFor(admin), user.id, null).catch((e: unknown) => { console.error("cancel before delete: " + String(e)); return null; });
    if (!cancelled || cancelled.failed.length) return fail(req, 502, "plan-cancel-failed", "We couldn't cancel your plan; try again or contact us");
    // Every table references auth.users with on delete cascade; a parent's
    // child profiles go too (child_profiles.parent_id, then child_profile_removed()).
    const { error } = await admin.auth.admin.deleteUser(user.id);
    if (error) return fail(req, 500, "unknown", "Couldn't delete the account");
    return json(req, { deleted: true });
  }

  return fail(req, 400, "invalid", "Unknown action");
});
