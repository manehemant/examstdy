#!/usr/bin/env node
/*
 * Tester, fix round 5: confirm.html with the REAL (Supabase) client in
 * backend.js, against a fake links function (requests to
 * https://fakeproj.supabase.co intercepted). Checks the exact request bodies:
 * every page load sends only "check" with purpose = the page's a=, the button
 * press sends "open" with that purpose, and the action then uses the page
 * session; nothing is sent with an empty purpose. Covers consent (email plus
 * and card, card-return reload), manage (Open my settings, Approve/Decline,
 * Withdraw via the manage session, Back/Reload), revoke, approve, decline,
 * contact, unsubscribe (+ resume), parent-access, and a used link in a new tab.
 * Needs the fake-project copy on SB_BASE_URL (default http://127.0.0.1:5510/),
 * or, with FAKE_CONFIG=1, any server of the plain repo: the page's config.js
 * is then answered with the fake project by request interception (the repo's
 * config.js is never changed).
 *   node tests/r5-real-client-test.js
 *   node tests/r5-env.js FAKE_CONFIG=1 SB_BASE_URL=http://127.0.0.1:5500/ -- r5-real-client-test
 */
const L = require("./lib");
const { check, info, sleep } = L;
const SB = process.env.SB_BASE_URL || "http://127.0.0.1:5510/";
const FAKE = "https://fakeproj.supabase.co";
const FAKE_CONFIG = process.env.FAKE_CONFIG === "1";
const CONFIG_JS = `self.SATPREP_CONFIG = { SUPABASE_URL: "${FAKE}", SUPABASE_ANON_KEY: "anon-test-key", SITE_URL: "", STRIPE_PUBLISHABLE_KEY: "" };`;
const hex = (c) => c.repeat(48).slice(0, 48);

const calls = [];
const srv = { links: {}, sessions: {}, n: 0, contactsDecided: {} };
function mint(purpose) { const t = (++srv.n).toString(16).padStart(2, "0").repeat(24); srv.links[t] = { purpose, used: false }; return t; }
const PURPOSE = { consent: "consent", manage: "manage", revoke: "revoke", approve: "approve", decline: "approve", contact: "contact", unsubscribe: "unsubscribe" };
function preview(a, extra = {}) {
  if (a === "consent") return { ok: true, state: "ready", studentEmail: "k•••@example.com", method: extra.method || "email_plus", sharing: extra.method === "card", notice: [{ title: "What we collect", text: "Email, birth year." }], noticeVersion: "2026-10-c" };
  if (a === "approve" || a === "decline") return { ok: true, state: "ready", studentEmail: "kid@example.com", contactEmail: "tutor@example.com" };
  if (a === "revoke") return { ok: true, state: "ready", studentEmail: "kid@example.com" };
  return { ok: true, state: "ready", studentEmail: "kid@example.com", parent: true };
}
const manageView = (done = "view") => ({ ok: true, state: "ready", done, studentEmail: "kid@example.com", method: "card", reports: true, shareAllowed: true,
  contacts: srv.contactsDecided.t1 ? [] : [{ id: "11111111-1111-4111-8111-111111111111", email: "tutor@example.com", status: "awaiting-parent" }] });
let cardMethod = "email_plus";
function answer(b) {
  const a = b.action;
  if (a === "check" || a === "open") {
    const l = srv.links[b.token];
    if (!PURPOSE[b.purpose] || !l || l.purpose !== PURPOSE[b.purpose]) return { ok: false, state: "invalid" };
    if (l.used) return { ok: false, state: "used" };
    if (a === "check") return b.purpose === "manage" ? { ok: true, state: "ready" } : preview(b.purpose, { method: cardMethod });
    if (l.purpose !== "consent" && l.purpose !== "unsubscribe") l.used = true;
    const s = "5e" + (++srv.n).toString(16).padStart(2, "0").repeat(23);
    srv.sessions[s] = { purpose: l.purpose };
    return { ok: true, state: "ready", session: s };
  }
  if (a === "card-return") return b.session === "cs_test_1" ? { ok: true, state: "confirmed", method: "card", shared: false } : { ok: false, state: "card-failed" };
  if (a === "parent-access") return { ok: true, state: "sent" };
  const s = srv.sessions[b.token];
  if (!s) return { ok: false, state: "invalid" };
  if (a === "consent-card") return { ok: true, state: "redirect", url: SB + "confirm.html?a=card-return&session=cs_test_1" };
  if (a === "manage") {
    if (b.op === "approve" || b.op === "decline") srv.contactsDecided.t1 = b.op;
    return manageView(b.op);
  }
  if (b.preview) return preview(a, { method: cardMethod });
  if (a === "consent") return { ok: true, state: "confirmed", method: "email_plus", shared: false };
  return { ok: true, state: "confirmed", studentEmail: "kid@example.com", contactEmail: "tutor@example.com", parent: true };
}

async function attach(page) {
  await page.setRequestInterception(true);
  page.on("request", (r) => {
    const u = r.url();
    if (FAKE_CONFIG && u.startsWith(SB) && new URL(u).pathname.endsWith("/config.js")) return r.respond({ status: 200, contentType: "application/javascript", body: CONFIG_JS });
    if (!u.startsWith(FAKE)) return r.continue();
    const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
    if (r.method() === "OPTIONS") return r.respond({ status: 204, headers: cors });
    if (new URL(u).pathname === "/functions/v1/links") {
      let b = {}; try { b = JSON.parse(r.postData() || "{}"); } catch (_) {}
      calls.push({ ...b, _apikey: r.headers().apikey, _method: r.method() });
      return r.respond({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify(answer(b)) });
    }
    return r.respond({ status: 401, contentType: "application/json", headers: cors, body: "{}" });
  });
}
const title = (p) => p.$eval("#cfTitle", e => e.textContent).catch(() => "");
const waitTitle = (p, re, timeout = 10000) => p.waitForFunction((src) => new RegExp(src).test(document.getElementById("cfTitle").textContent), { timeout }, re.source).then(() => true).catch(() => false);
const since = (n) => calls.slice(n).map(c => ({ action: c.action, purpose: c.purpose, token: c.token, preview: c.preview, op: c.op, session: c.session, email: c.email }));

(async () => {
  const { browser } = await L.launch({ autologin: false });
  const pages = [];
  const newPage = async () => { const p = await browser.newPage(); await attach(p); const lg = L.instrument(p); pages.push(lg); return p; };
  let p = await newPage();
  // ── consent, email plus ──
  cardMethod = "email_plus";
  let t = mint("consent"), n = calls.length;
  await p.goto(SB + "confirm.html?a=consent#t=" + t, { waitUntil: "networkidle0" });
  check(await p.evaluate(() => SATPREP_BACKEND.create().isMock === false), "real (Supabase) client in use on " + SB);
  await p.waitForSelector("#cfGo:not([hidden])", { timeout: 10000 });
  let c = since(n);
  check(c.length === 1 && c[0].action === "check" && c[0].purpose === "consent" && c[0].token === t && c[0].preview === true, "[consent] page load sends only check, purpose consent", c);
  check(calls[n]._apikey === "anon-test-key" && calls[n]._method === "POST", "[consent] POST with the anon apikey");
  check(!(await p.evaluate(() => location.href)).includes(t), "[consent] token out of the address");
  n = calls.length; await p.click("#cfGo");
  check(await waitTitle(p, /Thank you/), "[consent] email plus: Thank you", await title(p));
  c = since(n);
  check(c.length === 2 && c[0].action === "open" && c[0].purpose === "consent" && c[0].token === t && c[1].action === "consent" && srv.sessions[c[1].token] && c[1].preview === false, "[consent] the press sends open (purpose consent) then consent with the session", c);
  // ── consent, card, card-return, reload ──
  cardMethod = "card";
  p = await newPage();
  t = mint("consent"); n = calls.length;
  await p.goto(SB + "confirm.html?a=consent#t=" + t, { waitUntil: "networkidle0" });
  await p.waitForSelector("#cfGo:not([hidden])", { timeout: 10000 });
  check(/card check/.test(await p.$eval("#cfGo", e => e.textContent)), "[card] card check button");
  await Promise.all([p.waitForNavigation({ waitUntil: "networkidle0" }).catch(() => {}), p.click("#cfGo")]);
  check(await waitTitle(p, /Thank you/), "[card] back from checkout: Thank you", await title(p));
  c = since(n);
  check(c.map(x => x.action).join() === "check,open,consent-card,card-return" && c[0].purpose === "consent" && c[1].purpose === "consent" && c[3].session === "cs_test_1", "[card] check → open → consent-card → card-return (with the Checkout session)", c);
  n = calls.length; await p.reload({ waitUntil: "networkidle0" });
  check(await waitTitle(p, /Thank you/), "[card] reload of Thank you: still Thank you", await title(p));
  c = since(n);
  check(c.length === 1 && c[0].action === "card-return" && c[0].session === "cs_test_1", "[card] the reload asks card-return again with the kept session", c);
  cardMethod = "email_plus";
  // ── manage ──
  p = await newPage();
  const mT = mint("manage"); n = calls.length;
  await p.goto(SB + "confirm.html?a=manage#t=" + mT, { waitUntil: "networkidle0" });
  check(await waitTitle(p, /Your consent settings/), "[manage] Open my settings step");
  c = since(n);
  check(c.length === 1 && c[0].action === "check" && c[0].purpose === "manage", "[manage] page load: only check, purpose manage", c);
  n = calls.length; await p.reload({ waitUntil: "networkidle0" });
  c = since(n);
  check(await waitTitle(p, /Your consent settings/) && c.length === 1 && c[0].action === "check" && c[0].token === mT, "[manage] reload before pressing: check again with the kept link", c);
  n = calls.length; await p.click("#cfGo");
  check(await waitTitle(p, /Manage your consent/), "[manage] manage page after the press");
  c = since(n);
  const mS = c[0] && c[0].action === "open" && c[0].purpose === "manage" ? srv.sessions && Object.keys(srv.sessions).pop() : null;
  check(c.length === 2 && c[0].action === "open" && c[0].purpose === "manage" && c[1].action === "manage" && c[1].preview === true && c[1].token === mS, "[manage] press: open (purpose manage), then manage view with the session", c);
  n = calls.length;
  await p.evaluate(() => [...document.querySelectorAll("#cfExtra button")].find(b => b.textContent === "Approve").click());
  await sleep(600);
  c = since(n);
  check(c.length === 1 && c[0].action === "manage" && c[0].op === "approve" && c[0].token === mS && /Approved/.test(await p.$eval("#cfSaved", e => e.textContent)), "[manage] Approve on the manage page: manage op approve with the session", c);
  n = calls.length; await p.reload({ waitUntil: "networkidle0" });
  c = since(n);
  check(await waitTitle(p, /Manage your consent/) && c.length === 1 && c[0].action === "manage" && c[0].token === mS, "[manage] reload after pressing: manage view with the session, no check/open", c);
  n = calls.length;
  // A button since fix round 6 (bug 4: a link could be opened in a new tab, where the session isn't).
  check(await p.evaluate(() => [...document.querySelectorAll("#cfExtra button")].some(b => /Withdraw/.test(b.textContent)) && ![...document.querySelectorAll("#cfExtra a")].some(a => /Withdraw/.test(a.textContent))), "[manage] Withdraw is a button, not a link");
  await Promise.all([p.waitForNavigation({ waitUntil: "networkidle0" }), p.evaluate(() => [...document.querySelectorAll("#cfExtra button")].find(b => /Withdraw/.test(b.textContent)).click())]);
  check(await waitTitle(p, /Withdraw consent/), "[manage] → withdraw page", await title(p));
  c = since(n);
  check(c.length === 1 && c[0].action === "revoke" && c[0].preview === true && c[0].token === mS, "[manage → withdraw] the withdraw page uses the manage session (no check/open)", c);
  n = calls.length; await p.goBack({ waitUntil: "networkidle0" });
  c = since(n);
  check(await waitTitle(p, /Manage your consent/) && c.every(x => x.action === "manage" && x.token === mS), "[withdraw → Back] manage page again with the session", c);
  n = calls.length; await p.goForward({ waitUntil: "networkidle0" }); await p.reload({ waitUntil: "networkidle0" });
  c = since(n);
  check(await waitTitle(p, /Withdraw consent/) && c.every(x => x.action === "revoke" && x.token === mS && x.preview === true), "[withdraw] Forward and Reload: withdraw page with the session, nothing sent but previews", c);
  await p.click("#cfSureRow"); n = calls.length; await p.click("#cfGo");
  check(await waitTitle(p, /Account deleted/), "[withdraw] deleted");
  c = since(n);
  check(c.length === 1 && c[0].action === "revoke" && c[0].preview === false && c[0].token === mS, "[withdraw] the press sends revoke with the manage session", c);
  // ── the one-time links ──
  for (const [a, done, setup] of [["revoke", /Account deleted/, async (pg) => pg.click("#cfSureRow")], ["approve", /Approved/], ["decline", /Declined/], ["contact", /all set/], ["unsubscribe", /^Done$/]]) {
    p = await newPage();
    const tk = mint(PURPOSE[a]); n = calls.length;
    await p.goto(SB + "confirm.html?a=" + a + "#t=" + tk, { waitUntil: "networkidle0" });
    await p.waitForSelector("#cfGo:not([hidden])", { timeout: 10000 });
    c = since(n);
    check(c.length === 1 && c[0].action === "check" && c[0].purpose === a && c[0].token === tk, `[${a}] page load: only check, purpose ${a}`, c);
    if (setup) await setup(p);
    n = calls.length; await p.click("#cfGo");
    check(await waitTitle(p, done), `[${a}] press: ${done}`, await title(p));
    c = since(n);
    check(c.length === 2 && c[0].action === "open" && c[0].purpose === a && c[0].token === tk && c[1].action === a && c[1].preview === false && srv.sessions[c[1].token], `[${a}] press: open (purpose ${a}) then ${a} with the session`, c);
    if (a === "unsubscribe") {
      n = calls.length;
      await p.evaluate(() => [...document.querySelectorAll("#cfExtra button")].find(b => /back on/.test(b.textContent)).click());
      check(await waitTitle(p, /back on/), "[unsubscribe] resume");
      c = since(n);
      check(c.length === 1 && c[0].action === "contact" && srv.sessions[c[0].token], "[unsubscribe] resume uses the page session (no second open)", c);
    }
    if (a !== "unsubscribe") {
      // The used link opened again in a NEW tab (as from global history).
      const p2 = await newPage(); n = calls.length;
      await p2.goto(SB + "confirm.html?a=" + a + "#t=" + tk, { waitUntil: "networkidle0" });
      check(await waitTitle(p2, /been used/), `[${a}] the used link in a new tab: "This link has been used"`, await title(p2));
      c = since(n);
      check(c.length === 1 && c[0].action === "check", `[${a}] ... and only a check was sent`, c);
      await p2.close();
    }
    await p.close();
  }
  // ── R5-1 (fix round 6): Decline on the approve page spends the approve link once ──
  {
    p = await newPage();
    const tk = mint("approve"); n = calls.length;
    await p.goto(SB + "confirm.html?a=approve#t=" + tk, { waitUntil: "networkidle0" });
    await p.waitForSelector("#cfAlt:not([hidden])", { timeout: 10000 });
    check(await p.$eval("#cfAlt", e => e.textContent) === "Decline" && since(n).length === 1 && since(n)[0].action === "check", "[approve] the page shows Decline next to Approve; load sent only check", since(n));
    n = calls.length; await p.click("#cfAlt");
    check(await waitTitle(p, /^Declined$/), "[approve → Decline] Declined", await title(p));
    c = since(n);
    check(c.length === 2 && c[0].action === "open" && c[0].purpose === "approve" && c[0].token === tk && c[1].action === "decline" && c[1].preview === false && srv.sessions[c[1].token], "[approve → Decline] press: open (purpose approve) then decline with the session", c);
    const p2 = await newPage(); n = calls.length;
    await p2.goto(SB + "confirm.html?a=approve#t=" + tk, { waitUntil: "networkidle0" });
    check(await waitTitle(p2, /been used/) && since(n).length === 1, "[approve → Decline] the link is used up: a new tab says used, after one check", await title(p2));
    await p2.close(); await p.close();
  }
  // ── parent-access ──
  p = await newPage(); n = calls.length;
  await p.goto(SB + "confirm.html?a=parent", { waitUntil: "networkidle0" });
  await p.type("#cfExtra input[type=email]", "Mum@Example.com");
  await p.click("#cfExtra button[type=submit]");
  check(await waitTitle(p, /Check your email/), "[parent] get links: check your email");
  c = since(n);
  check(c.length === 1 && c[0].action === "parent-access" && c[0].email === "mum@example.com", "[parent] parent-access with the email", c);
  // No request ever had an empty purpose for check/open.
  check(calls.filter(x => x.action === "check" || x.action === "open").every(x => x.purpose), "no check/open was sent without a purpose", calls.filter(x => (x.action === "check" || x.action === "open") && !x.purpose));
  const errs = pages.flatMap(l => l.errors);
  check(errs.length === 0, "no page errors", errs);
  info("links calls: " + calls.length);
  await browser.close();
  process.exit(L.summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
