#!/usr/bin/env node
/*
 * Phase 4c fix round 3: the Edge Functions themselves (account, links,
 * daily-report, stripe-webhook), run in Node instead of Deno, against the real
 * migrations in PGlite. Their TypeScript is loaded with Node's type stripping;
 * "npm:@supabase/supabase-js" is replaced by tests/edge/fake-supabase-js.mjs
 * (the service-role client's queries go straight to PGlite); Deno.env and
 * Deno.serve are stand-ins; Resend and Stripe are fake HTTP endpoints (fetch).
 * So the compliance paths of the real server code are executed, not only read:
 * the card check (sharing from the session's metadata, no token at Stripe,
 * the parent's confirmation email at once, refunds recorded and retried), the
 * email-plus rule (no sharing), who gets reports (the student can't silence
 * the parent; the parent's report lists the others), the parent's manage page,
 * "email me my links", unsubscribe and resume, and withdrawal; one-use,
 * expiring emailed links exchanged for page sessions (H1), only by "open" (the
 * button press): "check" (page load) uses nothing up; the consent request's
 * link stays usable until confirmed.
 *
 * Needs PGlite like phase4c-sql-test.js (cd tests && npm i --no-save @electric-sql/pglite).
 * What this can't cover: Deno itself, Supabase Auth, PostgREST and RLS as the
 * service role sees it through PostgREST, real Stripe and Resend.
 *   node tests/p4c-edge-test.js
 */
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const { spawnSync } = require("child_process");

if (!process.execArgv.includes("--experimental-strip-types")) {
  const r = spawnSync(process.execPath, ["--experimental-strip-types", "--no-warnings", __filename, ...process.argv.slice(2)], { stdio: "inherit" });
  process.exit(r.status === null ? 1 : r.status);
}

const { check, info, summary, pgliteDir } = require("./lib");
const { pathToFileURL } = require("url");
require("node:module").register(pathToFileURL(path.join(__dirname, "edge", "hooks.mjs")).href);

const ROOT = path.resolve(__dirname, "..");
const FN = path.join(ROOT, "supabase", "functions");
const PGLITE_DIR = pgliteDir(); // PGLITE_DIR, tests/node_modules or SATPREP_TOOLS
const STUBS = /const STUBS = `([\s\S]*?)`;/.exec(fs.readFileSync(path.join(__dirname, "phase4c-sql-test.js"), "utf8"))[1];

const ENV = {
  SITE_URL: "https://app.test/", SITE_ORIGINS: "https://app.test", SUPABASE_URL: "https://proj.test", SUPABASE_SERVICE_ROLE_KEY: "service",
  RESEND_API_KEY: "re_test", EMAIL_FROM: "App <reports@mail.test>", CRON_SECRET: "cron-secret",
  STRIPE_SECRET_KEY: "sk_test_x", STRIPE_WEBHOOK_SECRET: "whsec_test", REPORT_LOCAL_HOUR: "7",
  OPS_ALERT_EMAIL: "owner@ops.test", TOKEN_SECRET: "token-secret-test", LINKS_ACCESS_MIN_MS: "250",
};
const handlers = {};
globalThis.Deno = { env: { get: (k) => ENV[k] }, serve: (h) => { handlers.current = h; } };

// Fake Resend and Stripe.
const mails = [];
const stripe = { sessions: new Map(), refunds: [], refundFail: false, n: 0 };
const realFetch = globalThis.fetch;
const jsonRes = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
globalThis.fetch = async (url, init = {}) => {
  const u = String(url);
  if (u === "https://api.resend.com/emails") {
    const b = JSON.parse(init.body);
    mails.push({ to: b.to[0], subject: b.subject, text: b.text, html: b.html, headers: b.headers || {} });
    return jsonRes({ id: "em_" + mails.length });
  }
  if (u.startsWith("https://api.stripe.com/v1/")) {
    const p = u.slice("https://api.stripe.com/v1/".length);
    const form = init.body ? Object.fromEntries(new URLSearchParams(String(init.body))) : {};
    if (p === "checkout/sessions" && init.method === "POST") {
      const id = "cs_test_" + (++stripe.n);
      const s = { id, url: "https://checkout.stripe.test/" + id, mode: form.mode, payment_status: "unpaid", payment_intent: null, success_url: form.success_url, cancel_url: form.cancel_url,
        metadata: { consent_id: form["metadata[consent_id]"], share_allowed: form["metadata[share_allowed]"], notice_version: form["metadata[notice_version]"] }, form };
      stripe.sessions.set(id, s);
      return jsonRes(s);
    }
    if (p.startsWith("checkout/sessions/")) {
      const s = stripe.sessions.get(p.split("/")[2]);
      return s ? jsonRes(s) : jsonRes({ error: { message: "No such checkout session" } }, 404);
    }
    if (p === "refunds") {
      if (stripe.refundFail) return jsonRes({ error: { message: "Stripe is having a bad day" } }, 500);
      if (stripe.refunds.includes(form.payment_intent)) return jsonRes({ error: { message: "Charge has already been refunded.", code: "charge_already_refunded" } }, 400);
      stripe.refunds.push(form.payment_intent);
      return jsonRes({ id: "re_" + stripe.refunds.length, status: "succeeded" });
    }
  }
  if (realFetch) return realFetch(url, init);
  throw new Error("unexpected fetch " + u);
};
const pay = (x) => { const s = typeof x === "string" ? stripe.sessions.get(x) : x; s.payment_status = "paid"; s.payment_intent = "pi_test_" + s.id.slice(8); return s; };

async function load(name) {
  handlers.current = null;
  await import(pathToFileURL(path.join(FN, name, "index.ts")).href);
  handlers[name] = handlers.current;
}
const post = async (name, { body, query = "", headers = {}, raw } = {}) => {
  const res = await handlers[name](new Request("https://proj.test/functions/v1/" + name + query, {
    method: "POST", headers: { "Content-Type": raw ? "text/plain" : "application/json", Origin: "https://app.test", ...headers }, body: raw !== undefined ? raw : JSON.stringify(body || {}),
  }));
  return { status: res.status, body: await res.json().catch(() => null) };
};
const links = (body) => post("links", { body }).then(r => r.body);
const account = (uid, body) => post("account", { body, headers: { Authorization: "Bearer " + uid } });
const report = (q = "?force=1") => post("daily-report", { query: q, headers: { "x-cron-secret": ENV.CRON_SECRET } });
const webhook = (session) => {
  const payload = JSON.stringify({ type: "checkout.session.completed", data: { object: session } });
  const t = Math.floor(Date.now() / 1000);
  const sig = crypto.createHmac("sha256", ENV.STRIPE_WEBHOOK_SECRET).update(t + "." + payload).digest("hex");
  return post("stripe-webhook", { raw: payload, headers: { "Stripe-Signature": `t=${t},v1=${sig}` } });
};
const mailsTo = (to) => mails.filter(m => m.to === to);
// Email links carry the token after the # (confirm.html?a=consent#t=…); older ones as &t=.
const tokenIn = (text, a) => (new RegExp("a=" + a + "(?:&backend=mock)?[&#]t=([0-9a-f]{48})").exec(text) || [])[1];
// H1: confirm.html exchanges an emailed link for a page session when it opens.
const opened = (token, a) => links({ action: "open", token, purpose: a });
const sessionFor = async (token, a) => (await opened(token, a)).session;

(async () => {
  let PGlite, pgcrypto;
  try {
    ({ PGlite } = await import(pathToFileURL(path.join(PGLITE_DIR, "dist", "index.js")).href));
    ({ pgcrypto } = await import(pathToFileURL(path.join(PGLITE_DIR, "dist", "contrib", "pgcrypto.js")).href));
  } catch (e) {
    console.log("PGlite not found (" + PGLITE_DIR + "). Install it: cd tests && npm i --no-save @electric-sql/pglite");
    process.exit(2);
  }
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(STUBS);
  for (const f of fs.readdirSync(path.join(ROOT, "supabase", "migrations")).filter(f => f.endsWith(".sql") && !/_switch_on_/.test(f)).sort()) {
    await db.exec(fs.readFileSync(path.join(ROOT, "supabase", "migrations", f), "utf8").replace(/create extension if not exists (pg_cron|pg_net)[^;]*;/g, ""));
  }
  // Parent and child accounts and parental consent are what this suite tests: on (tests/lib.js minorAccountsOn).
  await require("./lib").minorAccountsOn(db);
  // Written for the student-consent path: what accounts made before it ended go through (tests/lib.js legacyMinorRules).
  await require("./lib").legacyMinorRules(db);
  globalThis.__EDGE_DB = db;
  for (const n of ["account", "links", "daily-report", "stripe-webhook"]) await load(n);
  check(Object.keys(handlers).filter(k => k !== "current").every(k => typeof handlers[k] === "function"), "all four Edge Functions load (TypeScript stripped, Deno and supabase-js stand-ins)");

  const Y = new Date().getFullYear();
  const mkUser = async (email, meta) => (await db.query("insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id", [email, JSON.stringify(meta)])).rows[0].id;
  const q1 = async (sql, p) => (await db.query(sql, p)).rows[0];

  // ── The card check (US territory: Guam) ──
  const gu = await mkUser("gu-kid@example.com", { birth_year: Y - 11, country: "GU", timezone: "Pacific/Guam" });
  let r = await account(gu, { action: "request-consent", parent_email: "gu-mum@example.com" });
  check(r.status === 200 && (await q1("select method from public.consents where user_id = $1", [gu])).method === "card", "R1: a Guam student's consent request uses the card check", r);
  const req = mailsTo("gu-mum@example.com")[0];
  const guTok = tokenIn(req.text, "consent");
  check(!!guTok && req.text.includes("PSAT/NMSQT®, PSAT™ 10 and SAT®") && !/8\/9/.test(req.text) && req.text.includes("not affiliated with any exam body") && req.text.includes("https://examstdy.com/trademarks/"), "B6: the consent request email marks the tests and carries the non-affiliation notice");
  check((await links({ action: "consent", token: guTok, preview: true })).state === "invalid", "H1: the emailed consent token itself opens nothing but the exchange");
  // Decision (a): what confirm.html asks on loading (check) reads only: the consent page's preview, no session.
  const guChk = [await links({ action: "check", token: guTok, purpose: "consent" }), await links({ action: "check", token: guTok, purpose: "consent" })];
  check(guChk.every(c => c.ok && c.state === "ready" && c.method === "card" && c.sharing === true && c.studentEmail === "gu•••@example.com" && Array.isArray(c.notice) && !("session" in c) && !("parentEmail" in c)) &&
    !(await q1("select token_used_at from public.consents where user_id = $1", [gu])).token_used_at && (await q1("select count(*)::int n from public.link_tokens where kind = 'session'")).n === 0,
    "decision (a): page load (check, twice) shows the consent preview, starts no session and uses nothing", guChk[0] && Object.keys(guChk[0]));
  const guS = await sessionFor(guTok, "consent");
  const guAgain = await opened(guTok, "consent");
  check(!!guS && guAgain.ok === true && guAgain.state === "ready" && guAgain.session !== guS, "decision (b): the consent link stays usable until confirmed: pressed again it gives a new page session", guAgain);
  const pv = await links({ action: "consent", token: guS, preview: true });
  check(pv.state === "ready" && pv.method === "card" && pv.sharing === true && pv.studentEmail === "gu•••@example.com" && !("parentEmail" in pv), "R8: the preview shows the student masked and not the parent's email", { studentEmail: pv.studentEmail, keys: Object.keys(pv) });
  check(pv.notice.some(n => /time zone/.test(n.text)) && pv.notice.some(n => /confirm\.html\?a=parent/.test(n.text)), "B3/R6: the notice lists the time zone and the get-my-links page");
  const press = await links({ action: "consent", token: guS, share: true });
  check(press.state === "card-required", "card: a button press alone doesn't confirm");
  const cA = await links({ action: "consent-card", token: guS, share: false });
  const cB = await links({ action: "consent-card", token: guS, share: true });
  const sA = [...stripe.sessions.values()].find(s => s.url === cA.url), sB = [...stripe.sessions.values()].find(s => s.url === cB.url);
  check(cA.state === "redirect" && sA.metadata.share_allowed === "false" && sB.metadata.share_allowed === "true" && sA.metadata.consent_id, "bug 5: each Checkout Session carries its own sharing choice in the metadata", sA.metadata);
  check(!sA.success_url.includes(guTok) && !sA.cancel_url.includes(guTok) && /a=card-return&session=\{CHECKOUT_SESSION_ID\}$/.test(sA.success_url), "R5: no consent token in Stripe's success_url or cancel_url", { success: sA.success_url, cancel: sA.cancel_url });
  check((await q1("select share_allowed from public.consents where user_id = $1", [gu])).share_allowed === null, "bug 5: starting a checkout doesn't store a sharing choice on the request");
  check((await links({ action: "card-return", session: sA.id })).state === "card-failed", "card-return: an unpaid session confirms nothing");
  pay(sA);
  const back = await links({ action: "card-return", session: sA.id });
  const guP = await q1("select consent_status, consent_method, share_allowed from public.profiles where id = $1", [gu]);
  check(back.state === "confirmed" && back.shared === false && guP.consent_status === "confirmed" && guP.consent_method === "card" && guP.share_allowed === false && !("studentEmail" in back),
    "bug 5: the paid session's choice applies (sharing off), not the later one; card-return reveals no email", { back, guP });
  const conf = mailsTo("gu-mum@example.com").find(m => /You confirmed/.test(m.subject));
  check(!!conf && tokenIn(conf.text, "revoke") && tokenIn(conf.text, "manage") && tokenIn(conf.text, "revoke") !== tokenIn(conf.text, "manage") && /card check/.test(conf.text) && conf.text.includes("confirm.html?a=parent"),
    "bug 1 / R2: the card-check parent gets the confirmation email at once, with the withdraw and manage links", conf && conf.subject);
  check(stripe.refunds.includes(sA.payment_intent) && (await q1("select count(*)::int n from public.card_refunds")).n === 0, "card: refunded at once; nothing left in card_refunds");
  const wh = await webhook(stripe.sessions.get(sA.id));
  check(wh.status === 200 && wh.body.state === "done" && mailsTo("gu-mum@example.com").filter(m => /You confirmed/.test(m.subject)).length === 1, "the webhook after the return: done, no second email, refund not repeated", wh);
  check((await links({ action: "consent", token: guS, preview: true })).state === "done" && !("studentEmail" in (await links({ action: "consent", token: guS, preview: true }))), "R8: a confirmed consent answers with its state only");
  const guDone = await opened(guTok, "consent");
  const guDoneChk = await links({ action: "check", token: guTok, purpose: "consent" });
  check(guDone.state === "done" && Object.keys(guDone).sort().join() === "ok,state" && guDoneChk.state === "done" && Object.keys(guDoneChk).sort().join() === "ok,state", "R8 / decision (b): the consent link, once confirmed, says only that (open and check)", { guDone, guDoneChk });
  pay(sB);
  const lateB = await links({ action: "card-return", session: sB.id });
  check(lateB.state === "done" && stripe.refunds.includes(sB.payment_intent) && (await q1("select share_allowed from public.profiles where id = $1", [gu])).share_allowed === false, "a second paid session changes nothing and is refunded", lateB);

  // ── R3: a refund that fails is kept and retried ──
  const us = await mkUser("us-kid@example.com", { birth_year: Y - 12, country: "US", timezone: "UTC" });
  await account(us, { action: "request-consent", parent_email: "us-mum@example.com" });
  const usTok = tokenIn(mailsTo("us-mum@example.com")[0].text, "consent");
  const cU = await links({ action: "consent-card", token: await sessionFor(usTok, "consent"), share: true });
  const sU = pay([...stripe.sessions.values()].find(s => s.url === cU.url));
  stripe.refundFail = true;
  const wh1 = await webhook(sU);
  const pending = await q1("select payment_intent, attempts, last_error from public.card_refunds");
  check(wh1.status === 500 && pending && pending.payment_intent === sU.payment_intent && pending.attempts === 1 && /bad day/.test(pending.last_error), "R3: a failed refund answers 500 (Stripe retries) and is recorded", { wh1, pending });
  check((await q1("select consent_status, share_allowed from public.profiles where id = $1", [us])).consent_status === "confirmed", "R3: the consent itself is confirmed even when the refund failed");
  const rep1 = await report("?force=1&user=00000000-0000-0000-0000-000000000000");
  check(rep1.body.refunds.retried === 1 && rep1.body.refunds.refunded === 0 && (await q1("select attempts from public.card_refunds")).attempts === 2, "R3: the hourly run retries it while Stripe still fails", rep1.body.refunds);
  check(rep1.body.refundAlert.due === 0 && mailsTo(ENV.OPS_ALERT_EMAIL).length === 0, "F-R3: no owner alert before 3 failed tries", rep1.body.refundAlert);
  const repA = await report("?force=1&user=00000000-0000-0000-0000-000000000000");
  const alert = mailsTo(ENV.OPS_ALERT_EMAIL);
  check(repA.body.refundAlert.alerted === 1 && alert.length === 1 && alert[0].text.includes(sU.payment_intent) && /bad day/.test(alert[0].text) && !alert[0].text.includes("us-kid@example.com") && !alert[0].text.includes("us-mum@example.com"),
    "F-R3: after 3 failed tries daily-report emails OPS_ALERT_EMAIL the payment intent and error (no family emails)", { alert: repA.body.refundAlert, n: alert.length });
  const repB = await report("?force=1&user=00000000-0000-0000-0000-000000000000");
  check(repB.body.refundAlert.due === 0 && mailsTo(ENV.OPS_ALERT_EMAIL).length === 1, "F-R3: at most one alert a day per refund", repB.body.refundAlert);
  await db.query("update public.card_refunds set alerted_at = now() - interval '25 hours'");
  ENV.OPS_ALERT_EMAIL = "";
  const repC = await report("?force=1&user=00000000-0000-0000-0000-000000000000");
  check(repC.body.refundAlert.due === 1 && repC.body.refundAlert.alerted === 0 && /OPS_ALERT_EMAIL is not set/.test(repC.body.refundAlert.error || ""), "F-R3: without OPS_ALERT_EMAIL the run's answer says the alert couldn't be sent", repC.body.refundAlert);
  ENV.OPS_ALERT_EMAIL = "owner@ops.test";
  stripe.refundFail = false;
  const rep2 = await report("?force=1&user=00000000-0000-0000-0000-000000000000");
  check(rep2.body.refunds.refunded === 1 && stripe.refunds.includes(sU.payment_intent) && (await q1("select count(*)::int n from public.card_refunds")).n === 0, "R3: the next run refunds it and clears the record", rep2.body.refunds);
  const wh2 = await webhook(sU);
  check(wh2.status === 200 && wh2.body.state === "done", "R3: Stripe's retried event then succeeds (already refunded counts as done)", wh2);

  // ── Email plus (France): never sharing ──
  const fr = await mkUser("fr-kid@example.com", { birth_year: Y - 14, country: "FR", timezone: "Europe/Paris" });
  await account(fr, { action: "request-consent", parent_email: "fr-mum@example.com" });
  const frTok = tokenIn(mailsTo("fr-mum@example.com")[0].text, "consent");
  const frS = await sessionFor(frTok, "consent");
  const frPv = await links({ action: "consent", token: frS, preview: true });
  const frOk = await links({ action: "consent", token: frS, share: true });
  check(frPv.sharing === false && frOk.state === "confirmed" && frOk.shared === false && (await q1("select share_allowed from public.profiles where id = $1", [fr])).share_allowed === false, "R1: email plus, asked to share: confirmed without sharing", { frPv: frPv.sharing, frOk });
  r = await account(fr, { action: "set-contacts", emails: ["tutor-fr@example.com"] });
  check(r.status === 403 && r.body.error.code === "sharing-off" && mailsTo("tutor-fr@example.com").length === 0, "R1: the account function refuses contacts for an email-plus consent", r.body);
  check(!mailsTo("fr-mum@example.com").some(m => /You confirmed/.test(m.subject)), "email plus: no confirmation before the 24 hours");
  await db.query("update public.consents set plus_due_at = now() - interval '1 minute' where user_id = $1", [fr]);
  const rep3 = await report("?force=1&user=00000000-0000-0000-0000-000000000000");
  const fu = mailsTo("fr-mum@example.com").find(m => /You confirmed/.test(m.subject));
  check(rep3.body.followUps === 1 && fu && /revoke the consent you gave in response to our earlier email/.test(fu.text) && tokenIn(fu.text, "revoke") && tokenIn(fu.text, "manage"), "email plus: the confirmatory email after 24 hours, with the revocation notice and both links", rep3.body);

  // ── Reports: the US kid (sharing on), a tutor, the student's switch ──
  r = await account(us, { action: "set-contacts", emails: ["tutor-us@example.com"] });
  const ap = mailsTo("us-mum@example.com").find(m => /Approve a tutor/.test(m.subject));
  check(r.status === 200 && ap && tokenIn(ap.text, "manage") && tokenIn(ap.text, "revoke") && mailsTo("tutor-us@example.com").length === 0, "R2: the approval email to the parent has the manage and withdraw links; nothing to the tutor yet", r.body);
  const apTok = (/a=approve(?:&backend=mock)?[&#]t=([0-9a-f]{48})/.exec(ap.text) || [])[1];
  const deTok = (/a=decline(?:&backend=mock)?[&#]t=([0-9a-f]{48})/.exec(ap.text) || [])[1];
  check(apTok && deTok && apTok !== deTok, "H1: approve and decline have their own one-use links");
  const apChk = await links({ action: "check", token: apTok, purpose: "approve" });
  const deChk = await links({ action: "check", token: deTok, purpose: "decline" });
  check(apChk.state === "ready" && apChk.contactEmail === "tutor-us@example.com" && deChk.state === "ready" && !("session" in apChk) && mailsTo("tutor-us@example.com").length === 0 &&
    (await q1("select approval from public.parent_contacts where user_id = $1 and email = 'tutor-us@example.com'", [us])).approval === "requested",
    "decision (a): page load of the approve and decline links (check) shows the request, approves nothing, emails nobody", { apChk, deChk });
  const apS = await sessionFor(apTok, "approve");
  check((await links({ action: "approve", token: apS })).state === "confirmed", "the parent approves");
  check((await opened(apTok, "approve")).state === "used" && (await links({ action: "check", token: apTok, purpose: "approve" })).state === "used", "H1: the approve link opened again says used (open and check)");
  {
    // R5-1: the parent hears at once that they approved, with a one-press remove link.
    const sha = (t) => crypto.createHash("sha256").update(t).digest("hex");
    const ya = mailsTo("us-mum@example.com").filter(m => /^You approved tutor-us@example\.com/.test(m.subject));
    const rmTok = ya[0] && tokenIn(ya[0].text, "remove");
    const tutorId = (await q1("select id from public.parent_contacts where user_id = $1 and email = 'tutor-us@example.com'", [us])).id;
    const lt = rmTok && await q1("select kind, purpose, contact_id, expires_at, used_at from public.link_tokens where token_hash = $1", [sha(rmTok)]);
    check(ya.length === 1 && rmTok && ya[0].html.includes("a=remove#t=" + rmTok) && lt.kind === "link" && lt.purpose === "remove" && lt.contact_id === tutorId && !lt.used_at && (Date.parse(lt.expires_at) - Date.now()) / 86400000 > 6.9,
      "R5-1: after the approve link, the parent gets 'You approved' with a fresh one-use remove link (7 days, for that adult)", { n: ya.length, lt });
    check(!mailsTo("tutor-us@example.com").some(m => /a=remove/.test(m.text)), "R5-1: the remove link goes only to the parent");
    const sessions0 = (await q1("select count(*)::int n from public.link_tokens where kind = 'session'")).n;
    const chk = [await links({ action: "check", token: rmTok, purpose: "remove" }), await links({ action: "check", token: rmTok, purpose: "remove", preview: false })];
    check(chk.every(c => c.ok && c.state === "ready" && c.contactEmail === "tutor-us@example.com" && !("session" in c)) && !(await q1("select used_at from public.link_tokens where token_hash = $1", [sha(rmTok)])).used_at &&
      (await q1("select count(*)::int n from public.link_tokens where kind = 'session'")).n === sessions0 && (await q1("select count(*)::int n from public.parent_contacts where id = $1", [tutorId])).n === 1,
      "R5-1: loading the remove page (check) shows who, removes nothing, uses nothing up", chk);
    check((await links({ action: "check", token: rmTok, purpose: "manage" })).state === "invalid" && (await opened(rmTok, "revoke")).state === "invalid" && (await opened(rmTok, "approve")).state === "invalid" &&
      !(await q1("select used_at from public.link_tokens where token_hash = $1", [sha(rmTok)])).used_at, "R5-1: a remove link opens only the remove page");
  }
  const invite = mailsTo("tutor-us@example.com")[0];
  const invTok = tokenIn(invite.text, "contact");
  check((await links({ action: "contact", token: await sessionFor(invTok, "contact") })).state === "confirmed", "the tutor confirms");
  const days = {}; for (let i = -3; i <= 1; i++) days[new Date(Date.now() + i * 86400000).toISOString().slice(0, 10)] = { q: 5, c: 3, secs: 600, rw: [2, 1], math: [3, 2], est: { rw: 400, math: 420 } };
  await db.query("insert into public.progress (user_id, key, value) values ($1, '_digest', $2)", [us, JSON.stringify({ v: 1, test: { key: "psat89", name: "PSAT 8/9", min: 120, max: 720 }, days })]);
  await db.query("update public.profiles set report_enabled = false where id = $1", [us]);
  const n0 = mails.length;
  await report("?force=1&user=" + us);
  const sent0 = mails.slice(n0).map(m => m.to);
  check(sent0.includes("us-mum@example.com") && !sent0.includes("tutor-us@example.com"), "bug 2: the student's reports off: the consenting parent still gets theirs, the tutor doesn't", sent0);
  const pr0 = mails.slice(n0).find(m => m.to === "us-mum@example.com");
  check(/Nobody else gets this report/.test(pr0.text) && tokenIn(pr0.text, "manage") && tokenIn(pr0.text, "revoke") && pr0.headers["List-Unsubscribe"], "R4: the parent's report says who else gets it and has the manage, withdraw and one-click unsubscribe links", pr0.text.slice(0, 300));
  check(/Estimated score \(120–720 scale\)/.test(pr0.text) && !/Estimated practice|practice \(120–720 scale\) (Reading|Math)/.test(pr0.text) && /Reading and Writing: 2 answered/.test(pr0.text) && !/8\/9/.test(pr0.text) && pr0.text.includes("not affiliated with any exam body") && pr0.text.includes("https://examstdy.com/trademarks/"), "B6: the report carries the notice; a digest synced on PSAT 8/9's scale reads 'Reading and Writing' and 'Estimated score (120–720 scale)', never the retired mark");
  await db.query("update public.profiles set report_enabled = true where id = $1", [us]);
  await db.query("delete from public.report_log where user_id = $1", [us]);
  const n1 = mails.length;
  await report("?force=1&user=" + us);
  const pr1 = mails.slice(n1).find(m => m.to === "us-mum@example.com"), tr1 = mails.slice(n1).find(m => m.to === "tutor-us@example.com");
  check(pr1 && tr1 && /also goes to: tutor-us@example\.com/.test(pr1.text) && !/a=manage|a=revoke|also goes to/.test(tr1.text), "R4: with reports on, the parent's report lists the tutor; the tutor's has no parent links", { p: !!pr1, t: !!tr1 });
  check(tokenIn(pr1.text, "manage") !== tokenIn(pr0.text, "manage") && tokenIn(pr1.text, "revoke") !== tokenIn(pr0.text, "revoke") && tokenIn(pr1.text, "unsubscribe") !== tokenIn(pr0.text, "unsubscribe"),
    "H1: every report carries freshly minted links");
  {
    const sha = (t) => crypto.createHash("sha256").update(t).digest("hex");
    const lt = await q1("select kind, purpose, expires_at, used_at from public.link_tokens where token_hash = $1", [sha(tokenIn(pr1.text, "manage"))]);
    const days = (Date.parse(lt.expires_at) - Date.now()) / 86400000;
    const un = await q1("select expires_at from public.link_tokens where token_hash = $1", [sha(tokenIn(pr1.text, "unsubscribe"))]);
    check(lt.kind === "link" && lt.purpose === "manage" && !lt.used_at && days > 6.9 && days <= 7 && (Date.parse(un.expires_at) - Date.now()) / 86400000 > 59,
      "H1: a manage link expires 7 days after it is sent; the unsubscribe link lasts 60 (RFC 8058, CAN-SPAM)", { lt, un });
  }

  // ── The parent's manage page (links "manage") ──
  const mLink = tokenIn(pr1.text, "manage");
  {
    const sha = (t) => crypto.createHash("sha256").update(t).digest("hex");
    const sessions0 = (await q1("select count(*)::int n from public.link_tokens where kind = 'session'")).n;
    const chk = [];
    for (let i = 0; i < 3; i++) chk.push(await links({ action: "check", token: mLink, purpose: "manage" }));
    const row = await q1("select used_at from public.link_tokens where token_hash = $1", [sha(mLink)]);
    check(chk.every(c => c.ok === true && c.state === "ready" && Object.keys(c).sort().join() === "ok,state") && !row.used_at && (await q1("select count(*)::int n from public.link_tokens where kind = 'session'")).n === sessions0,
      "decision (a): page load alone (check, 3 times: a mail scanner, then the parent) doesn't use the manage link up, starts no session, reveals only its state", chk);
    check((await links({ action: "check", token: mLink, purpose: "revoke" })).state === "invalid" && (await links({ action: "check", token: mLink, purpose: "bogus" })).state === "invalid", "check: only for the page the link was made for");
  }
  const mTok = await sessionFor(mLink, "manage");
  check((await links({ action: "check", token: mLink, purpose: "manage" })).state === "used", "decision (a): the button press (open) is what uses the manage link up");
  check((await opened(mLink, "manage")).state === "used" && (await links({ action: "manage", token: mLink, preview: true })).state === "invalid", "H1: a used manage link (from history) opens nothing");
  const view = await links({ action: "manage", token: mTok, preview: true, op: "sharing-off" });
  check(view.state === "ready" && view.done === "view" && view.shareAllowed === true && view.reports === true && view.contacts.length === 1 && view.contacts[0].status === "active", "R4: the manage page (a preview never changes anything)", view);
  check((await opened(tokenIn(tr1.text, "unsubscribe"), "manage")).state === "invalid" && (await links({ action: "manage", token: apS, preview: true })).state === "invalid" && (await links({ action: "manage", token: await sessionFor(tokenIn(tr1.text, "unsubscribe"), "unsubscribe"), preview: true })).state === "invalid", "R4: the tutor's link and the approval page don't open it");
  check((await links({ action: "manage", token: mTok, op: "reports-off" })).reports === false, "R2: the parent stops their own reports");
  await db.query("delete from public.report_log where user_id = $1", [us]);
  const n2 = mails.length;
  await report("?force=1&user=" + us);
  check(!mails.slice(n2).some(m => m.to === "us-mum@example.com") && mails.slice(n2).some(m => m.to === "tutor-us@example.com"), "R2: ... and gets none (the tutor still does)");
  check((await links({ action: "manage", token: mTok, op: "reports-on" })).reports === true, "R2: ... and turns them back on");
  const rm = await links({ action: "manage", token: mTok, op: "remove", contact: view.contacts[0].id });
  check(rm.contacts.length === 0 && rm.shareAllowed === true && (await q1("select count(*)::int n from public.parent_contacts where user_id = $1 and kind = 'contact'", [us])).n === 0, "R4: the parent removes the tutor; the account and sharing stay", rm);
  await account(us, { action: "set-contacts", emails: ["tutor2@example.com"] });
  {
    const v2 = await links({ action: "manage", token: mTok, preview: true });
    const t2 = v2.contacts.find(c => c.email === "tutor2@example.com");
    const nA = mails.length;
    const a2 = await links({ action: "manage", token: mTok, op: "approve", contact: t2.id });
    const inv2 = mails.slice(nA).find(m => m.to === "tutor2@example.com");
    check(t2.status === "awaiting-parent" && a2.contacts.find(c => c.id === t2.id).status === "invited" && inv2 && tokenIn(inv2.text, "contact"),
      "H1: an approval link that was used up isn't needed: the parent approves from the manage page and the adult gets their invite", a2);
    // R5-1: the manage page's approval sends "You approved" too; its link removes with one press.
    const ya2 = mails.slice(nA).filter(m => m.to === "us-mum@example.com" && /^You approved tutor2@example\.com/.test(m.subject));
    const rm2 = ya2[0] && tokenIn(ya2[0].text, "remove");
    check(ya2.length === 1 && rm2, "R5-1: approving on the manage page also emails the parent 'You approved' with a remove link", mails.slice(nA).map(m => m.to + ": " + m.subject));
    const rmS = await sessionFor(rm2, "remove");
    check(rmS && (await links({ action: "check", token: rm2, purpose: "remove" })).state === "used" && (await opened(rm2, "remove")).state === "used", "R5-1: the press spends the remove link (once)");
    check((await links({ action: "manage", token: rmS, preview: true })).state === "invalid" && (await links({ action: "revoke", token: rmS, preview: true })).state === "invalid" && (await links({ action: "approve", token: rmS, preview: true })).state === "invalid",
      "R5-1: a remove page session can't manage, withdraw or approve");
    const pv2 = await links({ action: "remove", token: rmS, preview: true });
    check(pv2.state === "ready" && pv2.contactEmail === "tutor2@example.com" && (await q1("select count(*)::int n from public.parent_contacts where id = $1", [t2.id])).n === 1, "R5-1: the remove preview changes nothing", pv2);
    const done2 = await links({ action: "remove", token: rmS });
    const left = await q1("select count(*) filter (where kind = 'contact')::int c, count(*) filter (where kind = 'parent')::int p from public.parent_contacts where user_id = $1", [us]);
    const prof = await q1("select share_allowed, consent_status from public.profiles where id = $1", [us]);
    check(done2.state === "confirmed" && left.c === 0 && left.p === 1 && prof.share_allowed === true && prof.consent_status === "confirmed", "R5-1: one press removes that adult; the parent, consent and sharing stay", { done2, left, prof });
    const again = [await links({ action: "remove", token: rmS, preview: true }), await links({ action: "remove", token: rmS })];
    check(again.every(a => a.ok === true && a.state === "done"), "R5-1: the remove page afterwards says done (nothing left to remove)", again);
  }
  const off = await links({ action: "manage", token: mTok, op: "sharing-off" });
  r = await account(us, { action: "set-contacts", emails: ["tutor3@example.com"] });
  check(off.shareAllowed === false && off.contacts.length === 0 && r.status === 403 && r.body.error.code === "sharing-off" && (await q1("select share_withdrawn_at from public.consent_records where subject_hash = public.consent_subject($1)", [us])).share_withdrawn_at,
    "R4: sharing off: the request goes, new ones are refused, the consent record notes it", { off, r: r.body });

  // ── Unsubscribe, then resume; the one-click header ──
  const unsubTok = tokenIn(pr1.text, "unsubscribe");
  const uChk = await links({ action: "check", token: unsubTok, purpose: "unsubscribe" });
  check(uChk.state === "ready" && uChk.parent === true && (await links({ action: "manage", token: mTok, preview: true })).reports === true, "decision (a): page load of the unsubscribe link (check) stops nothing", uChk);
  // One-click unsubscribe (List-Unsubscribe-Post) needs no button press and no check: unchanged by decision (a).
  const oneClick = await post("links", { query: "?action=unsubscribe&token=" + unsubTok, raw: "List-Unsubscribe=One-Click", headers: { "Content-Type": "application/x-www-form-urlencoded" } });
  check(oneClick.status === 200 && oneClick.body.state === "confirmed", "RFC 8058: one-click unsubscribe (form POST with the email's token) works", oneClick.body);
  check((await links({ action: "manage", token: mTok, preview: true })).reports === false, "RFC 8058: ... and stopped the parent's reports");
  const again = await post("links", { query: "?action=unsubscribe&token=" + unsubTok, raw: "List-Unsubscribe=One-Click", headers: { "Content-Type": "application/x-www-form-urlencoded" } });
  check(again.status === 200 && again.body.state === "confirmed", "RFC 8058: a repeated one-click POST still answers OK");
  const uS = await sessionFor(unsubTok, "unsubscribe");
  const uPv = await links({ action: "unsubscribe", token: uS, preview: true });
  check(uPv.state === "done" && uPv.parent === true, "R2: the unsubscribe page says it was the parent (so it offers a way back)", uPv);
  check((await links({ action: "contact", token: uS })).state === "confirmed" && (await links({ action: "manage", token: mTok, preview: true })).reports === true,
    "R2: the parent resumes from the unsubscribe page; the manage page worked throughout");
  check((await links({ action: "revoke", token: uS, preview: true })).ok === false && (await links({ action: "manage", token: uS, preview: true })).ok === false && (await opened(unsubTok, "revoke")).ok === false,
    "RFC 8058: the unsubscribe link and its page can't withdraw or manage (never delete anything)");

  // ── "Email me my links" (R2: reports pause after a week, emails get lost) ──
  const n3 = mails.length;
  let t0 = Date.now();
  const acc = await links({ action: "parent-access", email: " US-Mum@Example.com " });
  const tKnown = Date.now() - t0;
  const accMail = mails.slice(n3).find(m => m.to === "us-mum@example.com");
  check(acc.state === "sent" && accMail && tokenIn(accMail.text, "manage") && tokenIn(accMail.text, "manage") !== mLink && accMail.text.includes("us-kid@example.com") && (await opened(tokenIn(accMail.text, "manage"), "manage")).state === "ready",
    "R2/H1: a parent gets freshly minted manage and withdraw links by email, which work", acc);
  const n4 = mails.length;
  t0 = Date.now();
  const nobody = await links({ action: "parent-access", email: "tutor-us@example.com" });
  const tUnknown = Date.now() - t0;
  check(JSON.stringify(nobody) === JSON.stringify(acc) && mails.length === n4, "R2: a non-parent address gets the same answer and no email");
  check(tKnown >= 250 && tUnknown >= 250, "H2: known and unknown addresses both answer no sooner than LINKS_ACCESS_MIN_MS", { tKnown, tUnknown });
  {
    // H2: link_requests holds an HMAC of the address (TOKEN_SECRET), not a plain hash.
    const plain = crypto.createHash("sha256").update("satprep-access:tutor-us@example.com").digest("hex");
    const plain2 = crypto.createHash("sha256").update("tutor-us@example.com").digest("hex");
    const keyed = crypto.createHmac("sha256", ENV.TOKEN_SECRET).update("access:tutor-us@example.com").digest("hex");
    const hs = (await db.query("select email_hash from public.link_requests")).rows.map(x => x.email_hash);
    check(hs.includes(keyed) && !hs.includes(plain) && !hs.includes(plain2), "H2: link_requests store a keyed HMAC of the address, which hashing a guessed address doesn't match", hs.length);
    // With the Edge Runtime, the email goes out after the answer (waitUntil).
    const waited = [];
    globalThis.EdgeRuntime = { waitUntil: (p) => waited.push(p) };
    const n5 = mails.length;
    const bg = await links({ action: "parent-access", email: "us-mum@example.com" });
    await Promise.all(waited);
    delete globalThis.EdgeRuntime;
    check(bg.state === "sent" && waited.length === 1 && mails.slice(n5).some(m => m.to === "us-mum@example.com"), "H2: on the Edge Runtime the links email is sent in the background (EdgeRuntime.waitUntil)", { waited: waited.length });
  }
  for (let i = 0; i < 2; i++) await links({ action: "parent-access", email: "us-mum@example.com" });
  check(mails.slice(n3).filter(m => /Your links/.test(m.subject)).length === 3, "R2: at most 3 link emails per address a day");

  // ── N3 / H1: emailed tokens are not stored, only their SHA-256 ──
  {
    const cols = (await db.query("select column_name from information_schema.columns where table_schema = 'public' and table_name = 'parent_contacts'")).rows.map(x => x.column_name);
    check(!cols.some(c => /token/.test(c)), "H1: parent_contacts has no token columns (no derived, never-expiring links)", cols);
    const sha = (t) => crypto.createHash("sha256").update(t).digest("hex");
    const dump = JSON.stringify((await db.query("select * from public.link_tokens")).rows) + JSON.stringify((await db.query("select * from public.parent_contacts")).rows);
    const row = await q1("select purpose from public.link_tokens where token_hash = $1", [sha(mLink)]);
    check(row && row.purpose === "manage" && !dump.includes(mLink) && !dump.includes(unsubTok) && !dump.includes(mTok), "N3: link_tokens holds the SHA-256 of emailed tokens and sessions, never the tokens", row);
    // Without TOKEN_SECRET "email me my links" fails closed (the address hash needs it).
    const sec = ENV.TOKEN_SECRET; ENV.TOKEN_SECRET = "";
    const n7 = mails.length;
    const noSec = await post("links", { body: { action: "parent-access", email: "us-mum@example.com" } }).catch(e => ({ status: 500, body: String(e) }));
    ENV.TOKEN_SECRET = sec;
    check(noSec.status === 500 && /TOKEN_SECRET is not set/.test(noSec.body) && mails.length === n7, "N3: without TOKEN_SECRET the functions fail and send no links", noSec);
    // H1: a page session times out.
    const tS = await sessionFor(tokenIn(accMail.text, "revoke"), "revoke");
    await db.query("update public.link_tokens set expires_at = now() - interval '1 second' where token_hash = $1", [sha(tS)]);
    check((await links({ action: "revoke", token: tS, preview: true })).state === "timeout", "H1: a page session times out (30 minutes after its last use)");
    const ex = tokenIn(mails.filter(m => m.to === "us-mum@example.com" && /Your links/.test(m.subject)).pop().text, "manage");
    await db.query("update public.link_tokens set expires_at = now() - interval '1 second' where token_hash = $1", [sha(ex)]);
    check((await opened(ex, "manage")).state === "expired", "H1: an emailed link expires");
  }

  // ── Withdraw ──
  const rvTok = tokenIn(pr1.text, "revoke");
  check((await links({ action: "revoke", token: unsubTok })).ok === false && (await q1("select count(*)::int n from auth.users where id = $1", [us])).n === 1, "the unsubscribe token can't withdraw");
  const rvChk = await links({ action: "check", token: rvTok, purpose: "revoke" });
  check(rvChk.state === "ready" && rvChk.studentEmail === "us-kid@example.com" && (await q1("select count(*)::int n from auth.users where id = $1", [us])).n === 1 && (await links({ action: "check", token: rvTok, purpose: "revoke" })).state === "ready",
    "decision (a): page load of the withdraw link (check) shows what it would delete, deletes nothing, uses nothing up", rvChk);
  const rvS = await sessionFor(rvTok, "revoke");
  check((await links({ action: "revoke", token: rvS, preview: true })).state === "ready" && (await links({ action: "manage", token: rvS, preview: true })).ok === false, "a withdraw page can withdraw, not manage");
  check((await links({ action: "revoke", token: mTok, preview: true })).state === "ready", "H1: the manage page's own Withdraw button works with its session (no token in the address)");
  const wd = await links({ action: "revoke", token: rvS });
  const rec = await q1("select withdrawn_at, deleted_at, share_withdrawn_at from public.consent_records where subject_hash = public.consent_subject($1)", [us]);
  check(wd.state === "confirmed" && (await q1("select count(*)::int n from auth.users where id = $1", [us])).n === 0 && rec.withdrawn_at && rec.deleted_at, "withdraw: the account is deleted, the pseudonymised record stays, marked", rec);
  check((await links({ action: "manage", token: mTok, preview: true })).state === "invalid", "after withdrawal the manage page is dead");
  const late = await opened(tokenIn(mails.filter(m => m.to === "us-mum@example.com" && /Your links/.test(m.subject))[1].text, "revoke"), "revoke");
  check(late.state === "gone", "a withdraw link opened after the account was deleted says so (gone)", late);

  // H2: the owner's rotation invalidates a contact's old links; the next email carries new ones.
  {
    const rk = await mkUser("rot-kid@example.com", { birth_year: Y - 12, country: "US", timezone: "UTC" });
    await account(rk, { action: "request-consent", parent_email: "rot-mum@example.com" });
    const rTok = tokenIn(mailsTo("rot-mum@example.com")[0].text, "consent");
    const rc = await links({ action: "consent-card", token: await sessionFor(rTok, "consent"), share: false });
    const rs = pay([...stripe.sessions.values()].find(s => s.url === rc.url));
    await webhook(rs);
    const conf = mailsTo("rot-mum@example.com").find(m => /You confirmed/.test(m.subject));
    const oldM = tokenIn(conf.text, "manage"), oldR = tokenIn(conf.text, "revoke");
    const oldS = await sessionFor(oldM, "manage");
    check((await links({ action: "manage", token: oldS, preview: true })).state === "ready", "rotation: the confirmation email's manage link works");
    const pcId = (await q1("select id from public.parent_contacts where user_id = $1 and kind = 'parent'", [rk])).id;
    await db.query("select public.rotate_contact_tokens($1)", [pcId]);
    check((await links({ action: "manage", token: oldS, preview: true })).state === "invalid" && (await opened(oldR, "revoke")).state === "invalid", "rotation: rotate_contact_tokens() kills the open page and the unused withdraw link");
    const n6 = mails.length;
    await links({ action: "parent-access", email: "rot-mum@example.com" });
    const newM = tokenIn(mails.slice(n6).find(m => m.to === "rot-mum@example.com").text, "manage");
    check(newM && newM !== oldM && (await opened(newM, "manage")).state === "ready", "rotation: the next email carries a new link that works");
  }

  // N3: CORS never answers "*", also without SITE_ORIGINS.
  const cors = async (origin) => (await handlers.links(new Request("https://proj.test/functions/v1/links", { method: "OPTIONS", headers: { Origin: origin } }))).headers.get("Access-Control-Allow-Origin");
  const withList = await cors("https://evil.test");
  const saved = ENV.SITE_ORIGINS; delete ENV.SITE_ORIGINS;
  const noList = await cors("https://evil.test"), own = await cors("https://app.test");
  ENV.SITE_ORIGINS = saved;
  check(withList === "https://app.test" && noList === "https://app.test" && own === "https://app.test", "N3: CORS allows only the site (SITE_ORIGINS, else SITE_URL's origin), never *", { withList, noList, own });

  info("emails sent by the functions: " + mails.length);
  process.exit(summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
