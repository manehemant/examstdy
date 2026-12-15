#!/usr/bin/env node
/*
 * Tester's Phase 4c cross-browser check (Playwright Firefox + WebKit, mock backend):
 * sign-in screen layout, sign-up with email + password, email confirmation from
 * the mock inbox, practice, sync to the (mock) server, a report contact, sign-out
 * and sign-in again, and an under-age sign-up confirmed by the parent on
 * confirm.html. Also the plain sign-in screen at 390x844.
 *   PLAYWRIGHT=/path/to/node_modules/playwright node tests/p4c-xbrowser-test.js
 */
const path = require("path");
const pw = require("./lib").playwright(); // PLAYWRIGHT, else tests/ or SATPREP_TOOLS
const BASE = process.env.BASE_URL || "http://127.0.0.1:5500/";
const SHOTS = path.join(__dirname, "screenshots");
const YEAR = new Date().getFullYear();
let pass = 0, fail = 0; const fails = [];
const check = (c, n, d) => { if (c) { pass++; console.log("  PASS " + n); } else { fail++; fails.push(n); console.log("  FAIL " + n + (d !== undefined ? "  " + JSON.stringify(d).slice(0, 600) : "")); } };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const panelOf = (page) => page.evaluate(() => {
  if (document.getElementById("authScreen").hidden) return "app";
  const p = [...document.querySelectorAll("#authScreen [data-panel]")].find(x => !x.hidden);
  return p ? p.dataset.panel : null;
});
const waitPanel = (page, name, timeout = 20000) => page.waitForFunction((n) => {
  if (n === "app") return document.getElementById("authScreen").hidden && !document.getElementById("appMain").hidden && typeof showScreen === "function";
  const p = document.querySelector(`#authScreen [data-panel="${n}"]`);
  return !document.getElementById("authScreen").hidden && p && !p.hidden;
}, name, { timeout }).then(() => true).catch(() => false);
const mail = async (page, to, re) => {
  for (let i = 0; i < 30; i++) {
    const m = (await page.evaluate(() => SATPREP_ACCOUNT.backend.outbox())).find(x => x.to === to && new RegExp(re, "i").test(x.subject));
    if (m) return m.links[0].url;
    await sleep(200);
  }
  return null;
};
const noScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);

async function run(name) {
  const browser = await pw[name].launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await require("./lib").satHook(ctx); // E1.8: SAT at the root
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(String(e.message || e)));
  page.on("console", m => { if (m.type() === "error" && !/favicon|desmos/i.test(m.text())) errors.push("console: " + m.text()); });
  page.on("dialog", d => d.accept());
  await page.route(/desmos\.com/, r => r.abort());
  await page.goto(BASE, { waitUntil: "networkidle" });
  const t = `[${name}]`;
  check(await panelOf(page) === "signin", `${t} sign-in screen first`, await panelOf(page));
  check(await noScroll(page), `${t} 1280x800 sign-in: no horizontal scroll`);
  // Sign up, adult, email + password.
  await page.click('[data-panel="signin"] [data-go="signup"]');
  await waitPanel(page, "signup");
  const email = name + "-adult@example.com";
  await page.fill('[data-panel="signup"] [name=email]', email);
  await page.fill('[data-panel="signup"] [name=password]', "correct-horse-1");
  await page.selectOption('[data-panel="signup"] [name=birthYear]', String(YEAR - 30));
  await page.selectOption('[data-panel="signup"] [name=country]', "US");
  await page.selectOption('[data-panel="signup"] [name=grade]', "10").catch(() => {});
  await page.click('[data-panel="signup"] .auth-submit');
  check(await waitPanel(page, "check-email"), `${t} sign-up -> check your email`, await panelOf(page));
  const verify = await mail(page, email, "Confirm your ExamStdy email");
  check(!!verify, `${t} verification email in the mock inbox`);
  await page.goto(verify, { waitUntil: "networkidle" });
  check(await waitPanel(page, "app"), `${t} confirmed -> app`, await panelOf(page));
  if (await page.evaluate(() => !document.getElementById("onboarding").hidden)) await require("./lib").skipOnboarding(page);
  await page.click(".section-card[data-section=math]");
  await page.waitForFunction(() => !document.getElementById("quiz").hidden);
  for (let i = 0; i < 3; i++) {
    const { correct, spr, ans } = await page.evaluate(() => { const q = currentQuestions[currentIndex]; return { correct: q.correct, spr: !!q._spr, ans: q.answers && q.answers[0] }; });
    if (spr) { await page.fill("#sprInput", i ? "99999" : String(ans)); }
    else { const opts = await page.$$("#options .option"); await opts[i ? (correct + 1) % opts.length : correct].click(); }
    await page.click("#submitBtn");
    await sleep(300);
    if (i < 2) { await page.click("#nextBtn"); await sleep(150); }
  }
  await page.click("#backBtn").catch(() => {});
  await sleep(400);
  const r = await page.evaluate(() => SATPREP_ACCOUNT.engine.syncNow().then(x => ({ ok: x.ok, pushed: x.pushed })));
  check(r.ok && r.pushed.includes("sat-prep-stats"), `${t} sync pushes progress`, r);
  // Report contact from Settings.
  await page.click("#settingsBtn");
  await page.fill("#acctAddEmail", "tutor-" + name + "@example.com");
  await page.press("#acctAddEmail", "Enter");
  check(await page.waitForFunction(() => document.querySelectorAll("#acctContacts li").length === 1, null, { timeout: 8000 }).then(() => true).catch(() => false), `${t} contact added`);
  await page.screenshot({ path: path.join(SHOTS, `p4c-xb-${name}-settings.png`) });
  // Sign out and back in.
  await page.click("#acctSignOut");
  check(await waitPanel(page, "signin"), `${t} signed out`);
  check(await page.evaluate(() => !Object.keys(localStorage).some(k => k.startsWith("sat-prep-") && k !== "sat-prep-settings" && k !== "sat-prep-layout")), `${t} progress cleared from the device`);
  await page.fill('[data-panel="signin"] [name=email]', email);
  await page.fill('[data-panel="signin"] [name=password]', "correct-horse-1");
  await page.click('[data-panel="signin"] .auth-submit');
  check(await waitPanel(page, "app"), `${t} signed in again`);
  check(await page.evaluate(() => loadStats().total) === 3, `${t} progress back from the server`, await page.evaluate(() => loadStats().total));
  await page.click("#settingsBtn");
  await page.click("#acctSignOut");
  await waitPanel(page, "signin");

  // Under-age (US, born YEAR-13): parent confirms on confirm.html.
  await page.click('[data-panel="signin"] [data-go="signup"]');
  await waitPanel(page, "signup");
  const kid = name + "-kid@example.com";
  await page.fill('[data-panel="signup"] [name=email]', kid);
  await page.fill('[data-panel="signup"] [name=password]', "correct-horse-1");
  await page.selectOption('[data-panel="signup"] [name=birthYear]', String(YEAR - 13));
  await page.selectOption('[data-panel="signup"] [name=country]', "US");
  // Fix round 3 (F2): no parent field on the sign-up form; asked after the birth year is saved.
  check(!(await page.isVisible('[data-panel="signup"] [name=parentEmail]')), `${t} under-age: no parent field on the sign-up form (neutral age screen)`);
  await page.click('[data-panel="signup"] .auth-submit');
  await waitPanel(page, "check-email");
  await page.goto(await mail(page, kid, "Confirm your ExamStdy email"), { waitUntil: "networkidle" });
  check(await waitPanel(page, "consent"), `${t} under-age: asked for a parent once the account exists`, await panelOf(page));
  await page.fill('[data-panel="consent"] [name=parentEmail]', "parent-" + name + "@example.com");
  await page.click('[data-panel="consent"] .auth-submit');
  check(await waitPanel(page, "consent-sent"), `${t} under-age: consent requested`, await panelOf(page));
  const consentUrl = await mail(page, "parent-" + name + "@example.com", "confirm your child");
  const pp = await ctx.newPage();
  await pp.goto(consentUrl, { waitUntil: "networkidle" });
  await pp.waitForSelector("#cfGo", { state: "visible" });
  // Fix round 2: a US parent consents by the card check (the mock's fake checkout).
  await pp.click("#cfGo");
  await pp.waitForURL(/a=card-checkout/);
  await pp.waitForSelector("#cfGo", { state: "visible" });
  await Promise.all([pp.waitForNavigation({ waitUntil: "networkidle" }), pp.click("#cfGo")]);
  check(await pp.waitForFunction(() => /Thank you/.test(document.getElementById("cfTitle").textContent)).then(() => true).catch(() => false), `${t} parent confirms on confirm.html`);
  await pp.screenshot({ path: path.join(SHOTS, `p4c-xb-${name}-confirm.png`) });
  await pp.close();
  await page.click('[data-panel="consent-sent"] [data-act="enter"]');
  check(await waitPanel(page, "app"), `${t} student enters the app`);
  const status = await page.evaluate(async () => (await SATPREP_ACCOUNT.backend.currentUser()).profile.consentStatus);
  check(status === "confirmed", `${t} consent confirmed`, status);
  check(errors.length === 0, `${t} no page errors`, errors);
  await browser.close();

  // Phone: sign-up form at 390x844.
  const b2 = await pw[name].launch();
  const c2 = await b2.newContext({ viewport: { width: 390, height: 844 }, isMobile: name !== "firefox", hasTouch: true });
  await require("./lib").satHook(c2); // E1.8: SAT at the root
  const p2 = await c2.newPage();
  await p2.goto(BASE, { waitUntil: "networkidle" });
  await p2.click('[data-panel="signin"] [data-go="signup"]');
  await waitPanel(p2, "signup");
  await p2.selectOption('[data-panel="signup"] [name=birthYear]', String(YEAR - 14));
  await p2.selectOption('[data-panel="signup"] [name=country]', "IN");
  check(await noScroll(p2), `${t} 390x844 sign-up (with parent field): no horizontal scroll`);
  await p2.screenshot({ path: path.join(SHOTS, `p4c-xb-${name}-390-signup.png`), fullPage: true });
  await b2.close();

  // Retest 1: cross-tab account change (storage events, focus) in this engine.
  const b3 = await pw[name].launch();
  const c3 = await b3.newContext({ viewport: { width: 1280, height: 800 } });
  await require("./lib").satHook(c3); // E1.8: SAT at the root
  await c3.route(/desmos\.com/, r => r.abort());
  const errs3 = [];
  const t1 = await c3.newPage();
  t1.on("pageerror", e => errs3.push(String(e.message || e)));
  t1.on("dialog", d => d.accept());
  await t1.goto(BASE, { waitUntil: "networkidle" });
  await t1.evaluate(async (y) => { const b = SATPREP_ACCOUNT.backend; await b.signInWithGoogle({ email: "xt-a@example.com" }); await b.completeProfile({ birthYear: y, country: "US", grade: 9 }); }, YEAR - 30);
  await t1.goto(BASE, { waitUntil: "networkidle" });
  check(await waitPanel(t1, "app"), `${t} tabs: A in tab 1`);
  if (await t1.evaluate(() => !document.getElementById("onboarding").hidden)) await require("./lib").skipOnboarding(t1);
  const wroteOk = await t1.evaluate(() => { localStorage.setItem("sat-prep-goal", JSON.stringify({ type: "questions", amount: 12 })); return localStorage.getItem("sat-prep-goal"); });
  check(/12/.test(wroteOk || ""), `${t} tabs: single tab writes go through`, wroteOk);
  const t2 = await c3.newPage();
  t2.on("pageerror", e => errs3.push(String(e.message || e)));
  t2.on("dialog", d => d.accept());
  await t2.goto(BASE, { waitUntil: "networkidle" });
  check(await waitPanel(t2, "app"), `${t} tabs: tab 2 opens as A`);
  check(await t1.evaluate(() => document.body.dataset.locked !== "1"), `${t} tabs: tab 1 not locked by a second tab of the same account`);
  await t2.evaluate(() => SATPREP_ACCOUNT.backend.signOut());
  await t2.evaluate(() => localStorage.setItem("satprep:owner", "-")); // what a sign-out in tab 2 leaves
  await t2.evaluate(async () => { await SATPREP_ACCOUNT.backend.signInWithGoogle({ email: "xt-b@example.com" }); });
  await t2.goto(BASE, { waitUntil: "networkidle" });
  await t2.evaluate(async (y) => { try { await SATPREP_ACCOUNT.backend.completeProfile({ birthYear: y, country: "US", grade: 9 }); } catch (_) {} }, YEAR - 30);
  await t2.goto(BASE, { waitUntil: "networkidle" });
  check(await waitPanel(t2, "app"), `${t} tabs: B signed in in tab 2`);
  await t1.bringToFront();
  const locked = await t1.waitForFunction(() => document.body.dataset.locked === "1", null, { timeout: 10000 }).then(() => true).catch(() => false);
  check(locked, `${t} tabs: tab 1 locks once tab 2 has B`);
  const w = await t1.evaluate(() => { localStorage.setItem("sat-prep-goal", JSON.stringify({ type: "questions", amount: 77 })); return localStorage.getItem("sat-prep-goal"); });
  check(!/77/.test(w || ""), `${t} tabs: locked tab's write refused`, w);
  await t1.screenshot({ path: path.join(SHOTS, `p4c-xb-${name}-tab-locked.png`) });
  check(errs3.length === 0, `${t} tabs: no page errors`, errs3);
  await b3.close();
}

(async () => {
  for (const name of ["firefox", "webkit"]) {
    console.log("\n== " + name + " ==");
    try { await run(name); } catch (e) { check(false, name + " crashed", String(e && e.stack || e)); }
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  fails.forEach(f => console.log("  - " + f));
  process.exit(fail ? 1 : 0);
})();
