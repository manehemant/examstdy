#!/usr/bin/env node
/*
 * Tester, fix round 5: the links Edge Function (real code, Node + PGlite, same
 * harness as p4c-edge-test.js) under a "mail scanner" and other edge cases the
 * developer's suite doesn't cover:
 *  - a scanner preloads every link type (check, repeatedly, also with the wrong
 *    purpose and with preview): nothing in the database changes
 *  - after the scan every link still works once (consent: reusable until
 *    confirmed); a session token is never accepted as a link
 *  - two opens of a one-time link at the same moment: one session
 *  - the tutor's contact link (check, open, used)
 *  - expired links (consent, manage, approve) and gone links (after decline,
 *    after withdrawal), for check and open
 *  - one-click unsubscribe (List-Unsubscribe POST): works before and after a
 *    check/open, repeated, with a manage/revoke token (must stop nothing and
 *    spend nothing), with an expired token, and after the account is deleted
 *   node tests/r5-edge-links-test.js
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
const STUBS = /const STUBS = `([\s\S]*?)`;/.exec(fs.readFileSync(path.join(__dirname, "phase4c-sql-test.js"), "utf8"))[1];
const ENV = {
  SITE_URL: "https://app.test/", SITE_ORIGINS: "https://app.test", SUPABASE_URL: "https://proj.test", SUPABASE_SERVICE_ROLE_KEY: "service",
  RESEND_API_KEY: "re_test", EMAIL_FROM: "App <reports@mail.test>", CRON_SECRET: "cron-secret",
  STRIPE_SECRET_KEY: "sk_test_x", STRIPE_WEBHOOK_SECRET: "whsec_test", REPORT_LOCAL_HOUR: "7",
  OPS_ALERT_EMAIL: "owner@ops.test", TOKEN_SECRET: "token-secret-test", LINKS_ACCESS_MIN_MS: "10",
};
const handlers = {};
globalThis.Deno = { env: { get: (k) => ENV[k] }, serve: (h) => { handlers.current = h; } };
const mails = [];
const stripe = { sessions: new Map(), refunds: [], n: 0 };
const jsonRes = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
globalThis.fetch = async (url, init = {}) => {
  const u = String(url);
  if (u === "https://api.resend.com/emails") { const b = JSON.parse(init.body); mails.push({ to: b.to[0], subject: b.subject, text: b.text, headers: b.headers || {} }); return jsonRes({ id: "em_" + mails.length }); }
  if (u.startsWith("https://api.stripe.com/v1/")) {
    const p = u.slice("https://api.stripe.com/v1/".length);
    const form = init.body ? Object.fromEntries(new URLSearchParams(String(init.body))) : {};
    if (p === "checkout/sessions" && init.method === "POST") {
      const id = "cs_test_" + (++stripe.n);
      const s = { id, url: "https://checkout.stripe.test/" + id, mode: form.mode, payment_status: "unpaid", payment_intent: null, metadata: { consent_id: form["metadata[consent_id]"], share_allowed: form["metadata[share_allowed]"], notice_version: form["metadata[notice_version]"] } };
      stripe.sessions.set(id, s); return jsonRes(s);
    }
    if (p.startsWith("checkout/sessions/")) { const s = stripe.sessions.get(p.split("/")[2]); return s ? jsonRes(s) : jsonRes({ error: { message: "No such" } }, 404); }
    if (p === "refunds") { stripe.refunds.push(form.payment_intent); return jsonRes({ id: "re_" + stripe.refunds.length, status: "succeeded" }); }
  }
  throw new Error("unexpected fetch " + u);
};
const pay = (s) => { s.payment_status = "paid"; s.payment_intent = "pi_" + s.id; return s; };
async function load(name) { handlers.current = null; await import(pathToFileURL(path.join(FN, name, "index.ts")).href); handlers[name] = handlers.current; }
const post = async (name, { body, query = "", headers = {}, raw } = {}) => {
  const res = await handlers[name](new Request("https://proj.test/functions/v1/" + name + query, {
    method: "POST", headers: { "Content-Type": raw ? "text/plain" : "application/json", Origin: "https://app.test", ...headers }, body: raw !== undefined ? raw : JSON.stringify(body || {}),
  }));
  return { status: res.status, body: await res.json().catch(() => null) };
};
const links = (body) => post("links", { body }).then(r => r.body);
const account = (uid, body) => post("account", { body, headers: { Authorization: "Bearer " + uid } });
const report = (q) => post("daily-report", { query: q, headers: { "x-cron-secret": ENV.CRON_SECRET } });
const oneClick = (tok) => post("links", { query: "?action=unsubscribe&token=" + tok, raw: "List-Unsubscribe=One-Click", headers: { "Content-Type": "application/x-www-form-urlencoded" } });
const mailsTo = (to) => mails.filter(m => m.to === to);
const tokenIn = (text, a) => (new RegExp("a=" + a + "(?:&backend=mock)?[&#]t=([0-9a-f]{48})").exec(text) || [])[1];
const sha = (t) => crypto.createHash("sha256").update(t).digest("hex");
const open = (token, purpose) => links({ action: "open", token, purpose });
const chk = (token, purpose, extra = {}) => links({ action: "check", token, purpose, ...extra });

(async () => {
  const PG = pgliteDir();
  const { PGlite } = await import(pathToFileURL(path.join(PG, "dist", "index.js")).href);
  const { pgcrypto } = await import(pathToFileURL(path.join(PG, "dist", "contrib", "pgcrypto.js")).href);
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(STUBS);
  for (const f of fs.readdirSync(path.join(ROOT, "supabase", "migrations")).filter(f => f.endsWith(".sql") && !/_switch_on_/.test(f)).sort())
    await db.exec(fs.readFileSync(path.join(ROOT, "supabase", "migrations", f), "utf8").replace(/create extension if not exists (pg_cron|pg_net)[^;]*;/g, ""));
  // Written for the student-consent path (a 12-year-old's own account): what accounts made before it ended
  // still go through (tests/lib.js minorAccountsOn, legacyMinorRules).
  await require("./lib").minorAccountsOn(db);
  await require("./lib").legacyMinorRules(db);
  globalThis.__EDGE_DB = db;
  for (const n of ["account", "links", "daily-report", "stripe-webhook"]) await load(n);
  const q1 = async (sql, p) => (await db.query(sql, p)).rows[0];
  const Y = new Date().getFullYear();
  const mkUser = async (email, meta) => (await db.query("insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id", [email, JSON.stringify(meta)])).rows[0].id;
  // Everything a scanner could change.
  const snapshot = async () => JSON.stringify({
    lt: (await db.query("select token_hash, kind, purpose, used_at, expires_at from public.link_tokens order by token_hash")).rows,
    pc: (await db.query("select id, approval, confirmed_at, unsubscribed_at, approved_at from public.parent_contacts order by id")).rows,
    co: (await db.query("select id, token_used_at, confirmed_at, card_session_id from public.consents order by id")).rows,
    pr: (await db.query("select id, consent_status, share_allowed, report_enabled from public.profiles order by id")).rows,
    us: (await db.query("select id from auth.users order by id")).rows, mails: mails.length,
  });

  // Setup: US kid aged 12, card consent with sharing, a tutor requested.
  const kid = await mkUser("r5-kid@example.com", { birth_year: Y - 12, country: "US", timezone: "UTC" });
  await account(kid, { action: "request-consent", parent_email: "r5-mum@example.com" });
  const cTok = tokenIn(mailsTo("r5-mum@example.com")[0].text, "consent");
  check(!!cTok, "setup: consent request email with a token");

  // ── 1. Scanner preloads the consent link, many times, any purpose ──
  let s0 = await snapshot();
  const scans = [];
  for (const p of ["consent", "consent", "manage", "revoke", "approve", "decline", "contact", "unsubscribe", "card-return", "", "bogus"]) scans.push(await chk(cTok, p));
  scans.push(await links({ action: "check", token: cTok, purpose: "consent", preview: false }));
  check(await snapshot() === s0, "scanner: 12 checks of the consent link (right, wrong and empty purposes, preview false) change nothing in the database and send no email");
  check(scans[0].state === "ready" && scans.slice(2, 11).every(r => r.state === "invalid" && !r.ok), "scanner: the consent link checked under another page's purpose is invalid", scans.map(r => r.state));
  check(scans.every(r => !("session" in r)), "check never returns a session");
  // Consent reusable: two browsers.
  const sA = (await open(cTok, "consent")).session, sB = (await open(cTok, "consent")).session;
  check(sA && sB && sA !== sB, "consent link opened in two browsers: two sessions");
  check((await chk(sA, "consent")).state === "invalid", "a page session is not accepted as an emailed link (check)");
  check((await open(sA, "consent")).state === "invalid", "a page session is not accepted as an emailed link (open)");
  const firstUsed = (await q1("select token_used_at from public.consents where user_id = $1", [kid])).token_used_at;
  await open(cTok, "consent");
  check(String((await q1("select token_used_at from public.consents where user_id = $1", [kid])).token_used_at) === String(firstUsed), "token_used_at keeps the first opening");
  const ckA = await links({ action: "consent-card", token: sA, share: true });
  const ckB = await links({ action: "consent-card", token: sB, share: false });
  const stA = [...stripe.sessions.values()].find(s => s.url === ckA.url), stB = [...stripe.sessions.values()].find(s => s.url === ckB.url);
  // Browser A (started first) pays; B's checkout was started later.
  pay(stA);
  const ret = await links({ action: "card-return", session: stA.id });
  check(ret.state === "confirmed" && ret.shared === true, "browser A pays the earlier checkout after browser B started another: confirmed with A's choice", ret);
  check((await chk(cTok, "consent")).state === "done" && (await open(cTok, "consent")).state === "done", "after confirming, the consent link says done (check and open)");
  check((await links({ action: "consent-card", token: sB, share: false })).state === "done", "browser B's open page then says done");
  pay(stB);
  const retB = await links({ action: "card-return", session: stB.id });
  check(retB.state === "done" && (await q1("select share_allowed from public.profiles where id = $1", [kid])).share_allowed === true && stripe.refunds.includes(stB.payment_intent), "browser B paying afterwards changes nothing and is refunded", retB);

  const conf = mailsTo("r5-mum@example.com").find(m => /You confirmed/.test(m.subject));
  const mLink = tokenIn(conf.text, "manage"), rLink = tokenIn(conf.text, "revoke");
  await account(kid, { action: "set-contacts", emails: ["r5-tutor@example.com"] });
  const ap = mailsTo("r5-mum@example.com").find(m => /Approve a tutor/.test(m.subject));
  const apTok = tokenIn(ap.text, "approve"), deTok = tokenIn(ap.text, "decline");
  // Digest so the daily report goes out (unsubscribe link).
  const days = {}; for (let i = -2; i <= 1; i++) days[new Date(Date.now() + i * 86400000).toISOString().slice(0, 10)] = { q: 5, c: 3, secs: 600, rw: [2, 1], math: [3, 2], est: { rw: 400, math: 420 } };
  await db.query("insert into public.progress (user_id, key, value) values ($1, '_digest', $2)", [kid, JSON.stringify({ v: 1, test: { key: "psat89", name: "PSAT 8/9", min: 120, max: 720 }, days })]);
  await report("?force=1&user=" + kid);
  const rep = mailsTo("r5-mum@example.com").filter(m => tokenIn(m.text, "unsubscribe")).pop();
  const uTok = tokenIn(rep.text, "unsubscribe"), mLink2 = tokenIn(rep.text, "manage"), rLink2 = tokenIn(rep.text, "revoke");
  check(uTok && mLink2 && rLink2 && rep.headers["List-Unsubscribe"] && /One-Click/.test(rep.headers["List-Unsubscribe-Post"] || ""), "setup: the parent's report has manage, withdraw, unsubscribe links and the one-click headers", rep.headers);

  // ── 2. Scanner preloads every link type ──
  s0 = await snapshot();
  const all = { manage: mLink, revoke: rLink, approve: apTok, decline: deTok, unsubscribe: uTok };
  const seen = {};
  for (let round = 0; round < 3; round++) for (const [p, t] of Object.entries(all)) {
    seen[p] = await chk(t, p);
    await chk(t, p, { preview: false, op: "sharing-off", share: true });
    for (const other of Object.keys(all)) if (other !== p && !(p === "approve" && other === "decline") && !(p === "decline" && other === "approve")) await chk(t, other);
  }
  check(await snapshot() === s0, "scanner: 3 rounds of checks of manage, withdraw, approve, decline and unsubscribe links (also with op/share and wrong purposes) change nothing and send nothing");
  check(Object.keys(seen.manage).sort().join() === "ok,state" && seen.revoke.studentEmail === "r5-kid@example.com" && seen.approve.contactEmail === "r5-tutor@example.com" && seen.unsubscribe.parent === true,
    "check answers: manage only its state; withdraw, approve, unsubscribe their preview", seen);
  info("decline link checked under 'approve' purpose: " + JSON.stringify(await chk(deTok, "approve")) + "; approve under 'decline': " + JSON.stringify(await chk(apTok, "decline")));

  // ── 3. Two opens at the same moment (two tabs / a scanner that clicks) ──
  const both = await Promise.all([open(mLink, "manage"), open(mLink, "manage")]);
  check(both.filter(r => r.state === "ready").length === 1 && both.filter(r => r.state === "used").length === 1, "two opens of one manage link at the same moment: one session, one 'used'", both.map(r => r.state));
  const mS = both.find(r => r.session).session;
  check((await chk(mLink, "manage")).state === "used", "the manage link is used after the press");

  // ── 4. Approve on the manage page, then the emailed approve/decline links ──
  const v = await links({ action: "manage", token: mS, preview: true });
  const tutorRow = v.contacts.find(c => c.email === "r5-tutor@example.com");
  const appr = await links({ action: "manage", token: mS, op: "approve", contact: tutorRow.id });
  check(appr.contacts.find(c => c.id === tutorRow.id).status === "invited", "manage page: Approve the tutor");
  const apAfter = await chk(apTok, "approve"), deAfter = await chk(deTok, "decline");
  check(apAfter.state === "done" && deAfter.state === "done", "after approving on the manage page, the emailed approve and decline links say already decided (check)", { apAfter, deAfter });
  const deS = (await open(deTok, "decline")).session;
  const deRes = await links({ action: "decline", token: deS });
  check(deRes.state === "done" && (await q1("select approval from public.parent_contacts where id = $1", [tutorRow.id])).approval === "approved", "pressing Decline on the old decline link after approving deletes nothing", deRes);
  // Tutor's contact link: check, open, used.
  const inv = mailsTo("r5-tutor@example.com").pop();
  const ctTok = tokenIn(inv.text, "contact");
  s0 = await snapshot();
  const ct1 = await chk(ctTok, "contact"); await chk(ctTok, "contact");
  check(await snapshot() === s0 && ct1.state === "ready", "tutor's contact link: check (twice) changes nothing and shows the question", ct1);
  const ctS = (await open(ctTok, "contact")).session;
  check((await links({ action: "contact", token: ctS })).state === "confirmed" && (await chk(ctTok, "contact")).state === "used", "tutor confirms; the contact link is then used");
  // Decline from the manage page (a second tutor), then that tutor's emailed links.
  await account(kid, { action: "set-contacts", emails: ["r5-tutor@example.com", "r5-tutor2@example.com"] });
  const ap2 = mailsTo("r5-mum@example.com").filter(m => /Approve a tutor/.test(m.subject)).pop();
  const ap2Tok = tokenIn(ap2.text, "approve"), de2Tok = tokenIn(ap2.text, "decline");
  const v2 = await links({ action: "manage", token: mS, preview: true });
  const t2 = v2.contacts.find(c => c.email === "r5-tutor2@example.com");
  await links({ action: "manage", token: mS, op: "decline", contact: t2.id });
  const ap2c = await chk(ap2Tok, "approve"), de2c = await chk(de2Tok, "decline");
  info("after declining on the manage page: approve link check " + JSON.stringify(ap2c) + ", decline link check " + JSON.stringify(de2c));
  check(ap2c.state === "gone" && de2c.state === "gone", "after declining on the manage page the emailed approve/decline links are gone (page shows 'Nothing to decline' / 'doesn't work')", { ap2c, de2c });

  // ── 5. One-click unsubscribe ──
  const reports = async () => (await links({ action: "manage", token: mS, preview: true })).reports;
  s0 = await snapshot();
  const wrong = [await oneClick(mLink2), await oneClick(rLink2), await oneClick(ap2Tok), await oneClick(ctTok), await oneClick(cTok), await oneClick("x".repeat(48)), await oneClick("")];
  check(await snapshot() === s0 && await reports() === true, "one-click POST with a manage, withdraw, approve, contact, consent or bad token stops nothing and spends nothing", wrong.map(w => w.status + ":" + (w.body && w.body.state)));
  info("one-click with a non-unsubscribe token answers: " + JSON.stringify(wrong.map(w => w.body && w.body.state)));
  await chk(uTok, "unsubscribe");
  let oc = await oneClick(uTok);
  check(oc.status === 200 && oc.body.state === "confirmed" && await reports() === false, "one-click after a scanner's check: reports stop", oc.body);
  oc = await oneClick(uTok);
  check(oc.status === 200 && await reports() === false, "one-click repeated: still ok, still stopped");
  const uS = (await open(uTok, "unsubscribe")).session;
  check((await links({ action: "contact", token: uS })).state === "confirmed" && await reports() === true, "resume from the unsubscribe page");
  oc = await oneClick(uTok);
  check(oc.status === 200 && await reports() === false, "one-click after the unsubscribe page was opened and used: still works (reusable)");
  await links({ action: "contact", token: uS });
  // GET (a mail client prefetching the List-Unsubscribe URL) must not unsubscribe.
  const g = await handlers.links(new Request("https://proj.test/functions/v1/links?action=unsubscribe&token=" + uTok, { method: "GET" }));
  check(g.status === 405 && await reports() === true, "a GET of the List-Unsubscribe URL (prefetch) stops nothing", g.status);
  await db.query("update public.link_tokens set expires_at = now() - interval '1 second' where token_hash = $1", [sha(uTok)]);
  oc = await oneClick(uTok);
  check(oc.status === 200 && await reports() === true, "one-click with an expired unsubscribe token: answers ok, stops nothing", oc.body);
  check((await chk(uTok, "unsubscribe")).state === "expired" && (await open(uTok, "unsubscribe")).state === "expired", "expired unsubscribe link: check and open say expired");

  // ── 6. Expired one-time links ──
  await db.query("update public.link_tokens set expires_at = now() - interval '1 second' where token_hash = $1", [sha(rLink)]);
  check((await chk(rLink, "revoke")).state === "expired" && (await open(rLink, "revoke")).state === "expired", "expired withdraw link: check and open say expired");
  // Timed-out session.
  const rS = (await open(rLink2, "revoke")).session;
  await db.query("update public.link_tokens set expires_at = now() - interval '1 second' where token_hash = $1", [sha(rS)]);
  check((await links({ action: "revoke", token: rS })).state === "timeout" && (await q1("select count(*)::int n from auth.users where id = $1", [kid])).n === 1, "timed-out withdraw page: pressing Withdraw says timeout, deletes nothing");
  // Expired consent request (another kid).
  const kid2 = await mkUser("r5-kid2@example.com", { birth_year: Y - 12, country: "GB", timezone: "UTC" });
  await account(kid2, { action: "request-consent", parent_email: "r5-dad@example.com" });
  const c2 = tokenIn(mailsTo("r5-dad@example.com")[0].text, "consent");
  const c2S = (await open(c2, "consent")).session;
  await db.query("update public.consents set expires_at = now() - interval '1 second' where user_id = $1", [kid2]);
  check((await chk(c2, "consent")).state === "expired" && (await open(c2, "consent")).state === "expired", "expired consent request: check and open say expired");
  const late = await links({ action: "consent", token: c2S });
  check(late.state === "expired" && (await q1("select consent_status from public.profiles where id = $1", [kid2])).consent_status !== "confirmed", "a consent page opened before the request expired can't confirm after it", late);

  // ── 7. Withdraw with the manage page's session, then every link ──
  const wd = await links({ action: "revoke", token: mS });
  check(wd.state === "confirmed" && (await q1("select count(*)::int n from auth.users where id = $1", [kid])).n === 0, "withdraw from the manage page deletes the account");
  const afterDel = { manage: await chk(mLink2, "manage"), revoke: await chk(rLink2, "revoke"), unsubscribe: await chk(tokenIn(rep.text, "unsubscribe"), "unsubscribe"), consent: await chk(cTok, "consent") };
  info("links checked after the account was deleted: " + JSON.stringify(afterDel));
  check(Object.values(afterDel).every(r => r.ok === false || r.state === "done"), "after deletion no link previews anything", afterDel);
  const ocDel = await oneClick(tokenIn(mailsTo("r5-mum@example.com").filter(m => tokenIn(m.text, "unsubscribe")).pop().text, "unsubscribe"));
  check(ocDel.status === 200, "one-click after the account was deleted: answers 200 (no error)", ocDel);
  check((await links({ action: "revoke", token: mS })).state === "done", "the manage page's Withdraw pressed again (Back, then press): 'Nothing to delete'");
  process.exit(summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
