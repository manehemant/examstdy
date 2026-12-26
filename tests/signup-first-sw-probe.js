#!/usr/bin/env node
/* Tester probe (signup-first r2, 93ff197): the service worker update from production 39e19c9 to 93ff197 on
   Render-like builds. Before: script.js?v=41, runner v22, account v39, pyq v5. After: script v42, runner v24,
   workspace v27, mock v15, account v41, consent v13, backend v47, pyq v6; one shell cache; the signed-in test
   account (autologin, US, made "before") still opens SAT; a visitor (new context) on /neet/ gets the
   sign-up card and no "Try" button.
   node tests/signup-first-sw-probe.js <base public dir> <head public dir>   (SW_PORT, default 6381) */
const L = require("./lib"); const RS = require("./route-server"); const { check, sleep } = L;
(async () => {
  const [A, B] = process.argv.slice(2); const PORT = Number(process.env.SW_PORT || 6381), BASE = "http://127.0.0.1:" + PORT + "/";
  const { browser } = await L.launch({ exam: null });
  const page = await browser.newPage(); const log = L.instrument(page);
  let { server } = await RS.start({ port: PORT, dir: A });
  await page.goto(BASE, { waitUntil: "load" });
  await page.waitForFunction(async () => { const r = await navigator.serviceWorker.getRegistration(); return !!(r && r.active); }, { timeout: 30000 }).catch(() => {});
  await page.reload({ waitUntil: "load" }); await sleep(2000);
  const info = () => page.evaluate(() => {
    const src = (re) => [...document.scripts].map(s => s.getAttribute("src") || s.getAttribute("data-app-src")).filter(s => re.test(s || "")).join();
    return { script: src(/^script\.js/), runner: src(/^core\/runner\.js/), ws: src(/^core\/workspace\.js/), mock: src(/^core\/mock\.js/), account: src(/^account\.js/), pyq: src(/^core\/pyq\.js/), consent: src(/^consent\.js/), backend: src(/^backend\.js/),
      signupOpen: !!(window.CONSENT && CONSENT.signupOpen) };
  });
  const before = await page.evaluate(async () => ({ caches: (await caches.keys()).filter(k => /shell/.test(k)), ctl: !!navigator.serviceWorker.controller }));
  const a0 = await info();
  check(before.ctl && before.caches.length === 1 && /v=41/.test(a0.script) && /v=22/.test(a0.runner) && /v=39/.test(a0.account) && /v=5/.test(a0.pyq), "base 39e19c9: worker in control, script v41, runner v22, account v39, pyq v5", { before, a0 });
  server.closeAllConnections(); server.close(); await sleep(300);
  ({ server } = await RS.start({ port: PORT, dir: B }));
  await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); await r.update(); });
  await page.waitForFunction(async () => { const r = await navigator.serviceWorker.getRegistration(); return !!r.waiting; }, { timeout: 60000 }).catch(() => {});
  const mid = await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); return { waiting: !!r.waiting }; });
  check(mid.waiting, "the new worker installs and waits", mid);
  await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); if (r.waiting) r.waiting.postMessage("skipWaiting"); });
  await page.waitForFunction(async () => (await caches.keys()).filter(k => /shell/.test(k)).length === 1, { timeout: 30000 }).catch(() => {});
  await page.reload({ waitUntil: "load" }); await sleep(3000);
  const after = await page.evaluate(async () => ({ shell: (await caches.keys()).filter(k => /shell/.test(k)), ctl: !!navigator.serviceWorker.controller }));
  const a1 = await info();
  check(after.ctl && after.shell.length === 1 && before.caches[0] !== after.shell[0], "after the update: one new shell cache, worker in control", { before, after });
  check(/v=42/.test(a1.script) && /v=24/.test(a1.runner) && /v=27/.test(a1.ws) && /v=15/.test(a1.mock) && /v=41/.test(a1.account) && /v=6/.test(a1.pyq) && /v=13/.test(a1.consent) && /v=47/.test(a1.backend) && a1.signupOpen,
    "after the update: script v42, runner v24, workspace v27, mock v15, account v41, pyq v6, consent v13, backend v47, CONSENT.signupOpen", a1);
  // The signed-in test account (US, made before) still opens SAT practice.
  await page.evaluate(() => { const o = document.querySelector('.exam-option[data-exam="sat"]'); if (o) o.click(); });
  await page.waitForFunction(() => ["onboarding", "landing"].some(id => { const e = document.getElementById(id); return e && !e.hidden; }), { timeout: 30000 }).catch(() => {});
  const sat = await page.evaluate(() => ({ guest: !!window.SATPREP_GUEST, scr: ["onboarding", "landing"].filter(id => !document.getElementById(id).hidden), card: !!document.getElementById("pfGuest") && !document.getElementById("examHome").hidden,
    country: window.SATPREP_ACCOUNT && SATPREP_ACCOUNT.user && SATPREP_ACCOUNT.user() ? (SATPREP_ACCOUNT.user().profile || {}).country : "?" }));
  check(!sat.guest && sat.scr.length === 1 && !sat.card, "after the update, signed in (test account): SAT opens, no sign-up card", sat);
  const errs = log.errors.concat(log.console.filter(c => /^error/.test(c)), log.failed.filter(f => !/favicon/.test(f)));
  check(errs.length === 0, "no page errors or failed requests through the update", errs.slice(0, 5));
  // A visitor (fresh context, same server): NEET's sign-up card, no Try button.
  const ctx = await browser.createBrowserContext(); const v = await ctx.newPage(); const vlog = L.instrument(v);
  await v.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = { backend: "mock", features: { firstVisit: true } }; });
  await v.goto(BASE + "neet/", { waitUntil: "networkidle0" }); await v.waitForSelector("#pfGuest", { timeout: 30000 }).catch(() => {});
  const vis = await v.evaluate(() => ({ card: !!document.getElementById("pfGuest"), tryBtn: !!document.querySelector("[data-pf-guest-try]") }));
  check(vis.card && !vis.tryBtn, "visitor on the new build: NEET sign-up card, no Try button", vis);
  await ctx.close();
  await browser.close(); server.close();
  process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
