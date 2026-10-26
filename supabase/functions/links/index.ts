// Edge Function "links" (public; deploy with --no-verify-jwt): the actions
// behind the links in the app's emails. confirm.html calls it with
//   POST { action, token, preview, share?, session?, op?, contact?, email?, purpose? }
//   action: check | open | consent | consent-card | consent-card-verify | card-return |
//           contact | approve | decline | remove | unsubscribe | revoke |
//           manage | parent-access
// Emailed links work once (H1; link_tokens and open_link() in the schema),
// and only a button press uses one up: a mail scanner that opens the link and
// runs the page's JavaScript must leave it working for the parent.
// "check" { token: the link's, purpose: the page's a= } is what the page asks
// on loading: it only reads (link_state()) and answers like the preview of
// that page (below), or { ok: true, state: "ready" } alone for a manage link
// (its page waits for "Open my settings"), or { ok: false, state } with state
// used | expired | gone | done (consent: already confirmed) | invalid.
// "open" { token: the link's, purpose: the page's a= }, sent when the parent
// presses the page's button, uses the link up and answers
// { ok, state: "ready", session }, or { ok: false, state } as for check.
// The consent request link and unsubscribe links aren't used up: the consent
// link works until the account is confirmed or the request expires (it only
// leads to the consent step), so a parent can open it again in any browser.
// Every other action takes that page session as its token (the page keeps
// it in sessionStorage, never in the address); a session lasts 30 minutes
// after its last use (state "timeout" after that). Which sessions may do
// what: contacts-core.js SESSION_PURPOSES (a manage session may also withdraw).
// preview: true only looks things up (the page shows what will happen and
// waits for a button press).
// Mail clients' one-click unsubscribe (RFC 8058) posts the form body
// "List-Unsubscribe=One-Click" to ?action=unsubscribe&token=<the email's
// unsubscribe link token>, also handled here: that token is reusable for 60
// days and can only stop the reports (never delete anything).
// Answers { ok, state, studentEmail?, ... } with state: ready | confirmed |
// done | expired | invalid | timeout, and for consent also card-required (the parent
// must use the card check), redirect (url: Stripe Checkout), card-failed.
//
// What each answer reveals is kept to what its page needs (R8): the consent
// preview shows the student's email masked and never the parent's; a used or
// expired consent link answers with its state only; card-return (Stripe's
// success_url, which carries no token) answers only the outcome.
//
// "manage" (op: view | reports-on | reports-off | sharing-off | remove |
// approve | decline, with contact) is the consenting parent's page.
// After every approval (the approve link or the manage page), the consenting
// parent gets "You approved …" with a fresh one-use link (purpose remove,
// a=remove) that removes that adult with one press (R5-1: someone else at a
// shared computer could have reopened a page the parent left unpressed).
// "parent-access" (no token: { email }) emails a parent fresh links; the
// answer is the same whether or not the address is known, and so is its
// timing (H2): the database does the same work either way, the email goes
// out in the background (EdgeRuntime.waitUntil), and the answer never comes
// before LINKS_ACCESS_MIN_MS (default 1500 ms) from the request. New links
// don't cancel the parent's earlier ones (each expires by itself in 7 days).
import { consentNotice, contactApprovedEmail, contactInviteEmail, parentAccessEmail, CONSENT_NOTICE_VERSION } from "../_shared/templates.js";
import { LINK_PURPOSE, maskEmail, SESSION_MINUTES, SESSION_PURPOSES } from "../_shared/contacts-core.js";
import { adminClient, corsHeaders, countryName, hmacHex, isEmail, json, mintLink, normEmail, parentLinks, sendEmail, sha256Hex, siteUrl, sleep } from "../_shared/util.ts";
import { finishCardCheck, getCheckoutSession, startCardCheck } from "../_shared/stripe.ts";

const MANAGE_OPS = new Set(["view", "reports-on", "reports-off", "sharing-off", "remove", "approve", "decline"]);
const ACCESS_MIN_MS = Number(Deno.env.get("LINKS_ACCESS_MIN_MS") ?? "1500");

// Work that may finish after the answer (Supabase Edge Runtime keeps the
// worker alive for it); elsewhere (tests) it is awaited.
async function inBackground(work: Promise<unknown>): Promise<void> {
  const rt = (globalThis as { EdgeRuntime?: { waitUntil?: (p: Promise<unknown>) => void } }).EdgeRuntime;
  if (rt && typeof rt.waitUntil === "function") rt.waitUntil(work);
  else await work;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders(req) });
  if (req.method !== "POST") return json(req, { ok: false, state: "invalid" }, 405);
  const url = new URL(req.url);
  let action = url.searchParams.get("action") ?? "";
  let token = url.searchParams.get("token") ?? "";
  let preview = false;
  let share = false;
  let session = "";
  let op = "view";
  let contactId = "";
  let accessEmail = "";
  let purpose = "";
  const type = req.headers.get("Content-Type") ?? "";
  if (type.includes("application/json")) {
    const body = await req.json().catch(() => ({}));
    action = String(body.action ?? action);
    token = String(body.token ?? token);
    preview = body.preview === true;
    share = body.share === true;
    session = String(body.session ?? "");
    op = String(body.op ?? "view");
    contactId = String(body.contact ?? "");
    accessEmail = String(body.email ?? "");
    purpose = String(body.purpose ?? "");
  }
  const admin = adminClient();
  const site = siteUrl();
  // Pages that protect (withdraw, decline, remove): a target already gone means done.
  const goneIsDone = action === "revoke" || action === "decline" || action === "remove";
  const studentEmail = async (uid: string) => {
    const { data } = await admin.auth.admin.getUserById(uid);
    return data?.user?.email ?? null;
  };

  // Back from Stripe Checkout: the session id is all the page has.
  if (action === "card-return") {
    const s = await getCheckoutSession(session);
    if (s.error || !s.data || !s.data.metadata?.consent_id) return json(req, { ok: false, state: "card-failed" });
    const r = await finishCardCheck(admin, s.data).catch(() => ({ state: "invalid", refunded: false, shared: false }));
    if (r.state === "unpaid") return json(req, { ok: false, state: "card-failed" });
    return json(req, { ok: r.state === "confirmed" || r.state === "done", state: r.state, method: "card", shared: r.shared });
  }

  // A parent asks for their manage and withdraw links again.
  if (action === "parent-access") {
    const started = Date.now();
    const to = normEmail(accessEmail);
    if (!isEmail(to)) return json(req, { ok: false, state: "invalid" });
    const { data: r } = await admin.rpc("parent_access_request", { p_email: to, p_email_hash: await hmacHex("access:" + to) });
    const accounts = (r?.accounts ?? []) as { contact_id: string; student_email: string }[];
    await inBackground((async () => {
      if (!accounts.length) return;
      const list = [];
      for (const a of accounts) {
        list.push({ studentEmail: a.student_email, ...(await parentLinks(admin, site, a.contact_id)) });
      }
      const sent = await sendEmail({ to, ...parentAccessEmail({ privacyUrl: `${site}privacy.html`, accounts: list }) });
      if (sent.error) console.error("parent-access email failed: " + sent.error);
    })().catch((e) => console.error("parent-access failed: " + e)));
    await sleep(Math.max(0, ACCESS_MIN_MS - (Date.now() - started)));
    return json(req, { ok: true, state: "sent" });
  }

  if (!/^[0-9a-f]{48}$/.test(token)) return json(req, { ok: false, state: "invalid" });

  // The page loaded with an emailed link: look, use nothing up.
  let sess: { state: string; consent_id?: string | null; contact_id?: string | null } | null = null;
  if (action === "check") {
    const p = (LINK_PURPOSE as Record<string, string>)[purpose];
    if (!p) return json(req, { ok: false, state: "invalid" });
    const { data: o, error } = await admin.rpc("link_state", { p_token: token, p_purpose: p });
    if (error || !o) return json(req, { ok: false, state: "invalid" }, 500);
    if (o.state !== "ready") return json(req, { ok: o.state === "done", state: o.state });
    if (purpose === "manage") return json(req, { ok: true, state: "ready" });
    // The rest is that page's preview, which only reads.
    action = purpose;
    preview = true;
    sess = o;
  }

  // The parent pressed the page's button: use the link up, start the page's session.
  if (action === "open") {
    const p = (LINK_PURPOSE as Record<string, string>)[purpose];
    if (!p) return json(req, { ok: false, state: "invalid" });
    const { data: o, error } = await admin.rpc("open_link", { p_token: token, p_purpose: p, p_session_minutes: SESSION_MINUTES });
    if (error || !o) return json(req, { ok: false, state: "invalid" }, 500);
    if (o.state === "ready") return json(req, { ok: true, state: "ready", session: o.session });
    return json(req, { ok: o.state === "done", state: o.state });
  }

  // Mail clients' one-click unsubscribe (RFC 8058): the email's own
  // unsubscribe token, reusable, and only ever stops the reports.
  if (action === "unsubscribe" && !type.includes("application/json")) {
    const { data: l } = await admin.from("link_tokens").select("contact_id,expires_at")
      .eq("token_hash", await sha256Hex(token)).eq("kind", "link").eq("purpose", "unsubscribe").maybeSingle();
    if (l && l.contact_id && Date.parse(l.expires_at) >= Date.now()) {
      await admin.from("parent_contacts").update({ unsubscribed_at: new Date().toISOString() }).eq("id", l.contact_id).is("unsubscribed_at", null);
    }
    return json(req, { ok: true, state: "confirmed" });
  }

  // Everything else: the page's session (or, for check, the link it looked up).
  if (!sess) {
    const allowed = (SESSION_PURPOSES as Record<string, string[]>)[action];
    if (!allowed) return json(req, { ok: false, state: "invalid" });
    const { data: s, error: sErr } = await admin.rpc("link_session", { p_session: token, p_purposes: allowed, p_session_minutes: SESSION_MINUTES });
    if (sErr || !s) return json(req, { ok: false, state: "invalid" }, 500);
    if (s.state === "gone") return json(req, { ok: goneIsDone, state: goneIsDone ? "done" : "invalid" });
    if (s.state !== "ready") return json(req, { ok: false, state: s.state === "timeout" ? "timeout" : "invalid" });
    sess = s;
  }

  if (action === "consent" || action === "consent-card" || action === "consent-card-verify") {
    const { data: c } = await admin.from("consents")
      .select("id,user_id,method,expires_at,confirmed_at").eq("id", sess.consent_id).maybeSingle();
    if (!c) return json(req, { ok: false, state: "invalid" });
    const { data: p } = await admin.from("profiles").select("consent_status,consent_method,country").eq("id", c.user_id).maybeSingle();
    if (!p) return json(req, { ok: false, state: "invalid" });
    if (c.confirmed_at || p.consent_status === "confirmed") return json(req, { ok: true, state: "done", method: p.consent_method });
    if (Date.parse(c.expires_at) < Date.now()) return json(req, { ok: false, state: "expired" });
    const email = await studentEmail(c.user_id);

    if (action === "consent" && preview) {
      const { data: age } = await admin.rpc("consent_age_for", { p_country: p.country });
      const notice = consentNotice({ studentEmail: email ?? "", consentAge: Number(age) || 16, countryName: countryName(p.country), method: c.method, privacyUrl: `${site}privacy.html` });
      return json(req, { ok: true, state: "ready", studentEmail: maskEmail(email), method: c.method, sharing: c.method === "card", notice, noticeVersion: CONSENT_NOTICE_VERSION });
    }
    if (action === "consent") {
      // A card-check consent can't be given with a button press alone.
      if (c.method !== "email_plus") return json(req, { ok: false, state: "card-required" });
      // Email plus never allows sharing (confirm_consent() refuses it too).
      const { data: r, error } = await admin.rpc("confirm_consent", { p_consent: c.id, p_method: "email_plus", p_notice_version: CONSENT_NOTICE_VERSION, p_share: false });
      if (error) return json(req, { ok: false, state: "invalid" }, 500);
      return json(req, { ok: r.state === "confirmed" || r.state === "done", state: r.state, method: "email_plus", shared: false });
    }
    if (c.method !== "card") return json(req, { ok: false, state: "invalid" });
    if (action === "consent-card") {
      // No token in Stripe's URLs: the page keeps its session in
      // sessionStorage for a retry, and card-return looks the consent up from
      // the Checkout session.
      const s = await startCardCheck({
        consentId: c.id, share,
        successUrl: `${site}confirm.html?a=card-return&session={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${site}confirm.html?a=card-return&card=cancel`,
      });
      if (s.error || !s.data?.url) return json(req, { ok: false, state: "invalid", error: { code: "unknown", message: "Couldn't start the card check" } }, 502);
      await admin.from("consents").update({ card_session_id: s.data.id, notice_version: CONSENT_NOTICE_VERSION }).eq("id", c.id);
      return json(req, { ok: true, state: "redirect", url: s.data.url });
    }
    // consent-card-verify: the Checkout session must be this consent's (older pages).
    const s = await getCheckoutSession(session);
    if (s.error || !s.data || s.data.metadata?.consent_id !== c.id) return json(req, { ok: false, state: "card-failed" });
    const r = await finishCardCheck(admin, s.data).catch(() => ({ state: "invalid", refunded: false, shared: false }));
    if (r.state === "unpaid") return json(req, { ok: false, state: "card-failed" });
    return json(req, { ok: r.state === "confirmed" || r.state === "done", state: r.state, method: "card", shared: r.shared });
  }

  const { data: contact } = await admin.from("parent_contacts")
    .select("id,user_id,email,kind,approval,confirmed_at,unsubscribed_at").eq("id", sess.contact_id).maybeSingle();
  if (!contact) return json(req, { ok: goneIsDone, state: goneIsDone ? "done" : "invalid" });
  const email = await studentEmail(contact.user_id);
  const now = new Date().toISOString();
  // The consenting parent's unsubscribe page offers to resume and points to their manage link.
  const parent = contact.kind === "parent";

  // Only now does an approved adult hear from us.
  const inviteApproved = async (id: string, to: string) => {
    if (!email) return;
    const msg = contactInviteEmail({ studentEmail: email, confirmUrl: `${site}confirm.html?a=contact#t=${await mintLink(admin, "contact", id)}`, privacyUrl: `${site}privacy.html`, parentApproved: true });
    await sendEmail({ to, ...msg });
  };
  // ... and the consenting parent hears that they approved them, with a
  // one-press remove link (a failed email doesn't undo the approval).
  const tellParentApproved = async (adult: { id: string; email: string }, parentEmail: string | null) => {
    if (!email || !parentEmail) return;
    const removeUrl = `${site}confirm.html?a=remove#t=${await mintLink(admin, "remove", adult.id)}`;
    const sent = await sendEmail({ to: parentEmail, ...contactApprovedEmail({ studentEmail: email, contactEmail: adult.email, removeUrl, privacyUrl: `${site}privacy.html` }) });
    if (sent.error) console.error("approved email failed: " + sent.error);
  };

  // The consenting parent approves or declines an adult their child asked for.
  if (action === "approve" || action === "decline") {
    if (contact.approval !== "requested") return json(req, { ok: true, state: "done", studentEmail: email, contactEmail: contact.email });
    if (preview) return json(req, { ok: true, state: "ready", studentEmail: email, contactEmail: contact.email });
    if (action === "decline") {
      await admin.from("parent_contacts").delete().eq("id", contact.id).eq("approval", "requested");
      return json(req, { ok: true, state: "confirmed", studentEmail: email, contactEmail: contact.email });
    }
    // Sharing may have been turned off since the request (by the parent).
    const { data: prof } = await admin.from("profiles").select("share_allowed,consent_method").eq("id", contact.user_id).maybeSingle();
    if (!prof || prof.share_allowed !== true || prof.consent_method !== "card") return json(req, { ok: false, state: "invalid" });
    const { data: changed } = await admin.from("parent_contacts").update({ approval: "approved", approved_at: now }).eq("id", contact.id).eq("approval", "requested").select("id");
    if (changed && changed.length) {
      await inviteApproved(contact.id, contact.email);
      const { data: pc } = await admin.from("parent_contacts").select("email").eq("user_id", contact.user_id).eq("kind", "parent").maybeSingle();
      await tellParentApproved({ id: contact.id, email: contact.email }, pc?.email ?? null);
    }
    return json(req, { ok: true, state: "confirmed", studentEmail: email, contactEmail: contact.email });
  }

  // "You approved …": the parent removes that one adult (whatever their status).
  if (action === "remove") {
    if (contact.kind !== "contact") return json(req, { ok: false, state: "invalid" });
    if (preview) return json(req, { ok: true, state: "ready", studentEmail: email, contactEmail: contact.email });
    await admin.from("parent_contacts").delete().eq("id", contact.id).eq("kind", "contact");
    return json(req, { ok: true, state: "confirmed", studentEmail: email, contactEmail: contact.email });
  }

  // The parent's own page: reports, sharing, the other adults (and withdraw).
  if (action === "manage") {
    const o = preview || !MANAGE_OPS.has(op) ? "view" : op;
    const target = (o === "remove" || o === "approve" || o === "decline") && /^[0-9a-f-]{36}$/.test(contactId) ? contactId : null;
    const { data: m, error } = await admin.rpc("parent_manage", { p_parent: contact.id, p_op: o, p_contact: target });
    if (error || !m || m.state !== "ready") return json(req, { ok: false, state: "invalid" });
    if (m.approved) {
      await inviteApproved(m.approved.id, m.approved.email);
      await tellParentApproved(m.approved, contact.email);
    }
    return json(req, { ok: true, state: "ready", done: o, studentEmail: m.student_email, method: m.method, reports: m.reports, shareAllowed: m.share_allowed, contacts: m.contacts });
  }

  if (action === "contact") {
    // Waiting for the parent's approval: this adult was never sent a link.
    if (contact.approval === "requested") return json(req, { ok: false, state: "invalid" });
    if (contact.confirmed_at && !contact.unsubscribed_at) return json(req, { ok: true, state: "done", studentEmail: email, parent });
    if (preview) return json(req, { ok: true, state: "ready", studentEmail: email, parent });
    await admin.from("parent_contacts").update({ confirmed_at: now, unsubscribed_at: null }).eq("id", contact.id).neq("approval", "requested");
    return json(req, { ok: true, state: "confirmed", studentEmail: email, parent });
  }
  if (action === "unsubscribe") {
    if (contact.unsubscribed_at) return json(req, { ok: true, state: "done", studentEmail: email, parent });
    if (preview) return json(req, { ok: true, state: "ready", studentEmail: email, parent });
    await admin.from("parent_contacts").update({ unsubscribed_at: now }).eq("id", contact.id);
    return json(req, { ok: true, state: "confirmed", studentEmail: email, parent });
  }
  if (action === "revoke") {
    // Only the parent who gave consent can withdraw it; that deletes the account.
    if (contact.kind !== "parent" || !contact.confirmed_at) return json(req, { ok: false, state: "invalid" });
    if (preview) return json(req, { ok: true, state: "ready", studentEmail: email });
    await admin.rpc("record_consent_withdrawn", { p_user: contact.user_id });
    const { error } = await admin.auth.admin.deleteUser(contact.user_id);
    if (error) return json(req, { ok: false, state: "invalid" }, 500);
    return json(req, { ok: true, state: "confirmed", studentEmail: email });
  }
  return json(req, { ok: false, state: "invalid" });
});
