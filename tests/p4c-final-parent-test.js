#!/usr/bin/env node
/*
 * Tester's final Phase 4c check: the parent flows end to end (mock backend)
 * under the production Content-Security-Policy (tests/csp-server.js serves the
 * repo with render.yaml's headers plus a report-uri), in Chrome, Firefox and
 * WebKit (Playwright; system Chrome through channel "chrome").
 *   PLAYWRIGHT=/path/to/node_modules/playwright node tests/p4c-final-parent-test.js [chrome] [firefox] [webkit] [--only card|plus]
 *   card  US student aged 12: sign-up through the UI, consent request, the parent
 *         opens the link (token out of the address bar), Continue to the card
 *         check, browser Back and Forward around the fake checkout, pay, Thank
 *         you, reload of the Thank-you page, the consent link opened again,
 *         the card-consent confirmation email (manage + withdraw links), the
 *         manage page (stop / restart reports, reload, Back / Forward, a second
 *         tab), the student turning their own reports off (the parent still
 *         gets reports), the parent's "Stop these emails" and turning them back
 *         on, the get-links page (neutral answer, 3 a day), then withdrawal
 *         (tick required, deleted, the links afterwards, the student's device)
 *         Decisions (a) and (b): a "mail scanner" tab loads the consent, approve
 *         and manage links first (page load alone uses nothing up); the manage
 *         page waits for "Open my settings"; the consent link works in a second
 *         tab until consent is confirmed; used links reopened in the same tab work
 *   plus  student in the UK aged 12: email plus, the follow-up email with manage
 *         and withdraw links, manage page without sharing, sharing refused
 *   (card and plus: the student-consent path, which only accounts made before
 *   the family picker go through; the mock runs its earlier rules for them,
 *   SATPREP_TEST_HOOK.legacyMinorRules)
 *   picker the family picker (20261125000001), desktop and phone: a parent in
 *         India signs up in the UI, sets the parent PIN and adds a child (name and
 *         PIN), "Who's practising?", the child's PIN opens child mode (the app
 *         with a practice set and the Desmos calculator), leaving needs the
 *         parent PIN
 *   Every page of every flow, plus the app with a practice set, the Desmos
 *   calculator, results, Settings and the full-test intro, must cause no CSP
 *   violation (report-uri reports and securitypolicyviolation events).
 */
const path = require("path");
const fs = require("fs");
const { start } = require("./csp-server");
const PW = require("./lib").playwright(); // PLAYWRIGHT, else tests/ or SATPREP_TOOLS
const SHOTS = path.join(__dirname, "screenshots");
const PORT = Number(process.env.CSP_PORT || 5530);
const BASE = `http://127.0.0.1:${PORT}/`;
const YEAR = new Date().getFullYear();
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

let pass = 0, fail = 0; const failures = [];
function check(c, name, detail) { if (c) { pass++; console.log("  PASS " + name); } else { fail++; failures.push(name + (detail !== undefined ? " :: " + JSON.stringify(detail).slice(0, 600) : "")); console.log("  FAIL " + name + (detail !== undefined ? "  " + JSON.stringify(detail).slice(0, 600) : "")); } return c; }
const info = (m) => console.log("  info " + m);

const args = process.argv.slice(2);
const only = args.includes("--only") ? args[args.indexOf("--only") + 1] : null;
const ENGINES = args.filter(a => ["chrome", "firefox", "webkit"].includes(a));
if (!ENGINES.length) ENGINES.push("chrome", "firefox", "webkit");

const VIOLATION_HOOK = `window.addEventListener("securitypolicyviolation", (e) => { console.error("CSPV " + JSON.stringify({ page: location.pathname + location.search, dir: e.effectiveDirective || e.violatedDirective, blocked: e.blockedURI, sample: e.sample })); });`;

// Adults first: FEATURES.minorAccounts is off in config.js, so these parental
// consent flows turn it on through the test hook (the mock backend, account.js
// and the router all read SATPREP_TEST_HOOK.features).
// legacy: the mock's rules from before the family picker (backend.js legacyMinors),
// for the student-consent flows (card, plus) that accounts made before still use.
function minorsHook(ctx, legacy = true) {
  return ctx.addInitScript((legacy) => { window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { legacyMinorRules: legacy, features: Object.assign({}, (window.SATPREP_TEST_HOOK || {}).features, { minorAccounts: true }) }); }, legacy);
}

async function launch(engine) {
  if (engine === "chrome") return PW.chromium.launch({ channel: "chrome", headless: true });
  return PW[engine].launch({ headless: true });
}

function attach(page, bag, tag) {
  page.on("console", (m) => {
    const t = m.text();
    if (t.startsWith("CSPV ")) bag.csp.push(tag + " " + t);
    else if (/Content Security Policy|Content-Security-Policy|CSP/i.test(t) && m.type() !== "log") bag.csp.push(tag + " console: " + t);
  });
  page.on("pageerror", (e) => bag.errors.push(tag + " " + String(e && e.message || e)));
}

const waitPanel = (page, name, timeout = 15000) => page.waitForFunction((n) => {
  const auth = document.getElementById("authScreen");
  if (!auth) return false;
  if (n === "app") return auth.hidden && !document.getElementById("appMain").hidden && typeof showScreen === "function";
  const p = document.querySelector(`#authScreen [data-panel="${n}"]`);
  return !auth.hidden && p && !p.hidden;
}, name, { timeout }).then(() => true).catch(() => false);
const fill = async (page, panel, values) => {
  for (const [name, v] of Object.entries(values)) {
    // One-step sign-up (landing release, 2026-11-29): the sign-up panel has no birth year, country or grade.
    if (panel === "signup" && ["birthYear", "country", "grade"].includes(name)) continue;
    await page.$eval(`[data-panel="${panel}"] [name="${name}"]`, (el, val) => { el.value = val; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); }, String(v));
  }
};
const outbox = (page) => page.evaluate(() => SATPREP_ACCOUNT.backend.outbox());
async function mail(page, to, re, tries = 30) {
  for (let i = 0; i < tries; i++) {
    const m = (await outbox(page)).filter(x => x.to === to && re.test(x.subject));
    if (m.length) return m[m.length - 1];
    await sleep(200);
  }
  return null;
}
const title = (p) => p.$eval("#cfTitle", e => e.textContent).catch(() => "");
const waitTitle = (p, re, timeout = 10000) => p.waitForFunction((src) => new RegExp(src).test(document.getElementById("cfTitle").textContent), re.source, { timeout }).then(() => true).catch(() => false);
const hrefOf = (p) => p.evaluate(() => location.href);
const tokenOf = (url) => new URLSearchParams(new URL(url).hash.slice(1)).get("t") || new URL(url).searchParams.get("t");
const overflow = (p) => p.evaluate(() => ({ vw: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth }));
// Decision (a): a manage link's page only checks the link on loading and
// waits for "Open my settings", which is what uses the link up.
async function openManage(p, url) {
  await p.goto(url, { waitUntil: "load" });
  if (await waitTitle(p, /Your consent settings|Manage your consent/) && /Your consent settings/.test(await title(p))) await p.click("#cfGo");
  return waitTitle(p, /Manage your consent/);
}
// A mail scanner that opens a link and runs the page's JavaScript (same
// browser profile, so the same mock server), then leaves. A real scanner runs
// in its own browser, so what it leaves in localStorage (confirm.html's
// opened-links record, fix round 6, R5-1) is put back as it was.
async function scanner(ctx, bag, tag, url) {
  const s = await ctx.newPage(); attach(s, bag, tag + "[scanner]");
  await s.goto(BASE + "privacy.html", { waitUntil: "load" });
  const before = await s.evaluate(() => localStorage.getItem("satprep:opened-links"));
  await s.goto(url, { waitUntil: "load" });
  await s.waitForSelector("#cfGo:not([hidden])", { timeout: 10000 }).catch(() => {});
  await sleep(500);
  const seen = await title(s);
  await s.evaluate((b) => { if (b === null) localStorage.removeItem("satprep:opened-links"); else localStorage.setItem("satprep:opened-links", b); }, before);
  await s.close();
  return seen;
}

async function student(ctx, bag, tag, { email, birthYear, country, parentEmail }) {
  const page = await ctx.newPage();
  attach(page, bag, tag + "[student]");
  await page.goto(BASE, { waitUntil: "load" });
  // Guest mode (P2): the site opens on practice; sign-in is one click away.
  if (!(await waitPanel(page, "signin", 5000))) await page.evaluate(() => window.SATPREP_GUEST && SATPREP_GUEST.signIn());
  check(await waitPanel(page, "signin", 20000), `${tag} sign-in screen`);
  // The sign-up form no longer takes a student under their country's consent
  // age (the age step sends them to a parent, P2), so the student's account
  // is made through the backend as before that change; the consent pages and
  // emails are what this suite checks.
  const made = await page.evaluate(async (a) => { try { return await SATPREP_ACCOUNT.backend.signUp(a); } catch (e) { return { error: e.code }; } },
    { email, password: "correct-horse-1", grade: 8, birthYear: Number(birthYear), country });
  check(made && made.needsVerification === true, `${tag} sign-up: check your email`, made);
  const conf = await mail(page, email, /Confirm/);
  await page.goto(conf.links[0].url, { waitUntil: "load" });
  check(await waitPanel(page, "consent", 20000), `${tag} asked for a parent's email`);
  await fill(page, "consent", { parentEmail });
  await page.click('[data-panel="consent"] .auth-submit');
  check(await waitPanel(page, "consent-sent"), `${tag} we've emailed your parent`);
  await page.click('[data-panel="consent-sent"] [data-act="enter"]');
  check(await waitPanel(page, "app", 20000), `${tag} student can practise while waiting`);
  if (await page.evaluate(() => !document.getElementById("onboarding").hidden)) await require("./lib").skipOnboarding(page);
  return page;
}

async function practiceWithDesmos(page, tag) {
  await page.click(".section-card[data-section=math]");
  await page.waitForFunction(() => !document.getElementById("quiz").hidden, null, { timeout: 60000 });
  await page.click("#calcBtn");
  const desmos = await page.waitForFunction(() => typeof calculator !== "undefined" && calculator, null, { timeout: 40000 }).then(() => true).catch(() => false);
  check(desmos, `${tag} Desmos calculator loads under the CSP`);
  if (desmos) { await page.evaluate(() => calculator.setExpression({ id: "csp", latex: "y=x^2+3" })); await sleep(1500); }
  await page.screenshot({ path: path.join(SHOTS, `p4c-final-csp-${tag.replace(/\W+/g, "")}-desmos.png`) });
  await page.click("#calcClose").catch(() => {});
  for (let i = 0; i < 12; i++) {
    if (await page.evaluate(() => !document.getElementById("results").hidden)) break;
    await page.evaluate((i) => { const q = currentQuestions[currentIndex];
      if (q._spr) { const inp = document.getElementById("sprInput"); inp.value = i % 2 ? "99999" : q.answers[0]; inp.dispatchEvent(new Event("input", { bubbles: true })); }
      else selectOption(i % 2 ? (q.correct + 1) % 4 : q.correct);
      document.getElementById("submitBtn").click(); }, i);
    await sleep(250);
    await page.evaluate(() => document.getElementById("nextBtn").click());
    await sleep(150);
  }
  const res = await page.evaluate(() => !document.getElementById("results").hidden);
  check(res, `${tag} practice set reaches the results`);
  await page.click("#menuBtn").catch(() => {});
  await page.waitForFunction(() => !document.getElementById("landing").hidden, null, { timeout: 10000 }).catch(() => {});
  await page.click("#ftStart"); await page.waitForFunction(() => !document.getElementById("testIntro").hidden, null, { timeout: 10000 }).catch(() => {});
  await page.click("#tiStart").catch(() => {});
  await page.waitForFunction(() => !document.getElementById("quiz").hidden, null, { timeout: 60000 }).catch(() => {});
  await sleep(500);
  await page.evaluate(() => { window.confirm = () => true; document.getElementById("backBtn").click(); });
  await sleep(500);
  await page.evaluate(() => showScreen("landing"));
}

async function cardFlow(engine, browser, bag) {
  const tag = `[${engine} card]`;
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await require("./lib").satHook(ctx); // E1.8: SAT at the root
  await minorsHook(ctx); // parent and child accounts and consent: on for these flows
  await ctx.addInitScript(VIOLATION_HOOK);
  const kid = `kid-card-${engine}@example.com`, mum = `mum-card-${engine}@example.com`, tutor = `tutor-${engine}@example.com`;
  const sp = await student(ctx, bag, tag, { email: kid, birthYear: YEAR - 12, country: "US", parentEmail: mum });
  if (engine !== "webkit" || true) await practiceWithDesmos(sp, tag);
  const req = await mail(sp, mum, /confirm your child/i);
  check(!!req, `${tag} consent request email to the parent`);
  const link = req.links[0].url;
  check(/#t=/.test(link) && !/[?&]t=/.test(link), `${tag} the consent link carries its token in the fragment`, link);

  // A mail scanner opens the consent link first (decision (b): it stays usable anyway).
  info(`${tag} scanner on the consent link saw: ${await scanner(ctx, bag, tag, link)}`);
  // Parent tab
  const pp = await ctx.newPage(); attach(pp, bag, tag + "[parent]");
  await pp.goto(link, { waitUntil: "load" });
  await pp.waitForSelector("#cfGo:not([hidden])", { timeout: 15000 });
  const h1 = await hrefOf(pp);
  check(!h1.includes("#") && !h1.includes(tokenOf(link)), `${tag} token taken out of the address bar`, h1);
  check(/card check/i.test(await pp.$eval("#cfGo", e => e.textContent)) && await pp.$eval("#cfShareRow", e => !e.hidden), `${tag} consent page: card check button and the sharing choice`);
  const notice = await pp.$eval("#cfPoints", e => e.textContent);
  check(/withdraw/i.test(notice), `${tag} consent notice mentions withdrawing`);
  check(/can't be turned on again/.test(await pp.$eval("#cfShareNote", e => e.textContent)), `${tag} M1: the sharing choice says it is final`);
  {
    // Decision (b): the consent link works again in another tab until consent is confirmed.
    const p0 = await ctx.newPage(); attach(p0, bag, tag + "[parent-tab2]");
    await p0.goto(link, { waitUntil: "load" });
    await p0.waitForSelector("#cfGo:not([hidden])", { timeout: 15000 }).catch(() => {});
    const r0 = { title: await title(p0), go: await p0.$eval("#cfGo", e => e.hidden ? "" : e.textContent).catch(() => "") };
    check(/consent/i.test(r0.title) && /card check/i.test(r0.go), `${tag} decision (b): the consent link opened again in a new tab (before confirming) shows the consent step again`, r0);
    await p0.close();
  }
  for (const w of [360, 390, 1280]) { await pp.setViewportSize({ width: w, height: 800 }); await sleep(200); const o = await overflow(pp); check(o.sw <= o.vw, `${tag} consent page at ${w}px: no horizontal scroll`, o); }
  await pp.screenshot({ path: path.join(SHOTS, `p4c-final-parent-${engine}-consent-1280.png`), fullPage: true });
  await pp.click("#cfShareRow"); // sharing on
  await Promise.all([pp.waitForURL(/a=card-checkout/, { timeout: 15000 }), pp.click("#cfGo")]);
  await pp.waitForSelector("#cfGo:not([hidden])", { timeout: 10000 });
  check(/Pay/.test(await pp.$eval("#cfGo", e => e.textContent)), `${tag} fake checkout page`);
  // Back to the consent page, then Forward to the checkout
  await pp.goBack({ waitUntil: "load" }).catch(() => {});
  await sleep(800);
  const back1 = { href: await hrefOf(pp), title: await title(pp), go: await pp.$eval("#cfGo", e => !e.hidden ? e.textContent : null).catch(() => null) };
  info(`${tag} Back from the checkout: ${JSON.stringify(back1)}`);
  check(/consent/i.test(back1.title) && /card check/i.test(back1.go || "") && !back1.href.includes("#t="), `${tag} Back from the checkout shows the consent page again (token from this tab's storage)`, back1);
  await pp.goForward({ waitUntil: "load" }).catch(() => {});
  await sleep(800);
  const fwd = { href: await hrefOf(pp), title: await title(pp) };
  check(/card-checkout/.test(fwd.href) && /Card check/.test(fwd.title), `${tag} Forward returns to the checkout`, fwd);
  // Decline once, then pay
  await Promise.all([pp.waitForURL(/a=(card-return|consent)/, { timeout: 15000 }), pp.click("#cfAlt")]);
  await sleep(800);
  const dec = { title: await title(pp), err: await pp.$eval("#cfError", e => e.hidden ? "" : e.textContent), go: await pp.$eval("#cfGo", e => !e.hidden).catch(() => false) };
  check(/declined|didn't go through/i.test(dec.err) && dec.go, `${tag} declined card: nothing confirmed, can try again`, dec);
  await pp.click("#cfShareRow");
  await Promise.all([pp.waitForURL(/a=card-checkout/, { timeout: 15000 }), pp.click("#cfGo")]);
  await pp.waitForSelector("#cfGo:not([hidden])", { timeout: 10000 });
  await Promise.all([pp.waitForURL(/a=card-return/, { timeout: 15000 }), pp.click("#cfGo")]);
  const thanks = await waitTitle(pp, /Thank you/);
  check(thanks, `${tag} card paid: Thank you`, await title(pp));
  const thanksText = await pp.$eval("#cfText", e => e.textContent);
  check(/allowed sharing/.test(thanksText), `${tag} Thank-you text says sharing was allowed`, thanksText);
  const hThanks = await hrefOf(pp);
  check(!/session=/.test(hThanks), `${tag} the Thank-you address has no session id`, hThanks);
  await pp.screenshot({ path: path.join(SHOTS, `p4c-final-parent-${engine}-thanks.png`), fullPage: true });
  // Reload the Thank-you page
  await pp.reload({ waitUntil: "load" }); await sleep(1200);
  const re = { title: await title(pp), text: await pp.$eval("#cfText", e => e.textContent) };
  info(`${tag} Thank-you page reloaded: ${JSON.stringify(re)}`);
  check(!/Nothing was confirmed|cancelled/i.test(re.title + re.text) && /Thank you/.test(re.title), `${tag} reloading the Thank-you page still says Thank you (not cancelled / nothing confirmed)`, re);
  await pp.screenshot({ path: path.join(SHOTS, `p4c-final-parent-${engine}-thanks-reloaded.png`), fullPage: true });
  // Back after paying
  await pp.goBack({ waitUntil: "load" }).catch(() => {}); await sleep(1000);
  const back2 = { href: await hrefOf(pp), title: await title(pp), text: await pp.$eval("#cfText", e => e.textContent).catch(() => "") };
  info(`${tag} Back after paying: ${JSON.stringify(back2)}`);
  check(!/Pay USD/.test(await pp.$eval("#cfGo", e => e.hidden ? "" : e.textContent).catch(() => "")) || /card-checkout/.test(back2.href), `${tag} Back after paying: no second payment offered on the consent page`, back2);
  await pp.goForward({ waitUntil: "load" }).catch(() => {}); await sleep(1200);
  const fwd2 = { href: await hrefOf(pp), title: await title(pp) };
  check(!/card-return/.test(fwd2.href) || /Thank you/.test(fwd2.title), `${tag} Forward to the Thank-you page: still Thank you`, fwd2);
  // The consent link opened again (same tab, then a new tab)
  await pp.goto(link, { waitUntil: "load" }); await sleep(800);
  check(await waitTitle(pp, /Already confirmed/), `${tag} consent link opened again (same tab): Already confirmed`, await title(pp));
  const pp2 = await ctx.newPage(); attach(pp2, bag, tag + "[parent2]");
  await pp2.goto(link, { waitUntil: "load" });
  check(await waitTitle(pp2, /Already confirmed/), `${tag} consent link opened again (new tab): Already confirmed`, await title(pp2));
  await pp2.close();
  // Confirmation email (card): manage + withdraw links
  const confMail = await mail(sp, mum, /./, 5).then(() => sp.evaluate((to) => SATPREP_ACCOUNT.backend.outbox().then(ob => ob.filter(m => m.to === to)), mum));
  const cm = confMail.find(m => m.links.some(l => /a=revoke/.test(l.url)) && m.links.some(l => /a=manage/.test(l.url)));
  check(!!cm, `${tag} card consent: confirmation email with manage and withdraw links`, confMail.map(m => m.subject));
  check(confMail.every(m => /Manage your consent|consent/i.test(m.text) || /confirm your child/i.test(m.subject)), `${tag} every parent email has the manage-consent text`, confMail.map(m => m.subject));
  const manageUrl = cm.links.find(l => /a=manage/.test(l.url)).url, revokeUrl = cm.links.find(l => /a=revoke/.test(l.url)).url;
  // Student side: consent noticed, synced
  await sp.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await sp.waitForFunction(() => document.getElementById("accountBanner").hidden, null, { timeout: 15000 }).catch(() => {});
  check(await sp.$eval("#accountBanner", e => e.hidden), `${tag} student: waiting banner gone`);
  // Student asks for a tutor (sharing allowed)
  await sp.click("#settingsBtn"); await sleep(300);
  await sp.fill("#acctAddEmail", tutor); await sp.press("#acctAddEmail", "Enter"); await sleep(800);
  const ap = await mail(sp, mum, /Approve a tutor/);
  check(!!ap, `${tag} parent asked to approve the tutor`);
  if (ap) {
    const apUrl = ap.links.find(l => /a=approve/.test(l.url)).url;
    const scanSaw = await scanner(ctx, bag, tag, apUrl);
    check(/^Approve /.test(scanSaw), `${tag} decision (a): a scanner loading the one-time approve link sees the question, nothing more`, scanSaw);
    const t = await ctx.newPage(); attach(t, bag, tag + "[approve]");
    await t.goto(apUrl, { waitUntil: "load" });
    await t.waitForSelector("#cfGo:not([hidden])", { timeout: 10000 });
    check(/^Approve /.test(await title(t)) && /^Approve$/.test(await t.$eval("#cfGo", e => e.textContent)), `${tag} decision (a): after the scanner the approve link still works for the parent`, await title(t));
    {
      // R5-1: the same unpressed link in another tab of this browser opens nothing.
      const t2 = await ctx.newPage(); attach(t2, bag, tag + "[approve-tab2]");
      await t2.goto(apUrl, { waitUntil: "load" });
      check(await waitTitle(t2, /opened before/) && !(await t2.$eval("#cfGo", e => !e.hidden)), `${tag} R5-1: the unpressed approve link in a second tab: "opened before", no Approve button`, await title(t2));
      await t2.close();
    }
    await t.click("#cfGo");
    check(await waitTitle(t, /Approved/), `${tag} parent approves the tutor`);
    const ya = await mail(sp, mum, /^You approved /);
    check(!!ya && ya.links.some(l => /a=remove/.test(l.url)), `${tag} R5-1: the parent gets "You approved" with a remove link`, ya && ya.subject);
    const inv = await mail(sp, tutor, /./);
    if (inv) { await t.goto(inv.links[0].url, { waitUntil: "load" }); await t.waitForSelector("#cfGo:not([hidden])", { timeout: 10000 }).catch(() => {}); await t.click("#cfGo").catch(() => {}); await sleep(800); info(`${tag} tutor confirms: ${await title(t)}`); }
    await t.close();
  }
  await sp.keyboard.press("Escape");
  // Manage page. Decision (a): a scanner loads the link first; page load alone uses nothing up.
  const scanM = await scanner(ctx, bag, tag, manageUrl);
  check(/Your consent settings/.test(scanM), `${tag} decision (a): a scanner loading the manage link sees only the "Open my settings" step`, scanM);
  const mp = await ctx.newPage(); attach(mp, bag, tag + "[manage]");
  await mp.goto(manageUrl, { waitUntil: "load" });
  const land = { title: await waitTitle(mp, /Your consent settings/).then(() => title(mp)), go: await mp.$eval("#cfGo", e => e.hidden ? "" : e.textContent).catch(() => ""), extra: await mp.$eval("#cfExtra", e => e.hidden ? "" : e.textContent) };
  check(/Your consent settings/.test(land.title) && /Open my settings/.test(land.go) && !/Stop my daily reports/.test(land.extra), `${tag} decision (a): page load alone does not consume the manage link: after the scanner it still works, and it shows "Open my settings" with no controls yet`, land);
  const mh = await hrefOf(mp);
  check(!mh.includes("#") && !mh.includes(tokenOf(manageUrl)), `${tag} manage: token out of the address bar`, mh);
  await mp.setViewportSize({ width: 360, height: 740 }); await sleep(200);
  { const o = await overflow(mp); check(o.sw <= o.vw, `${tag} "Open my settings" step at 360px: no horizontal scroll`, o); }
  await mp.screenshot({ path: path.join(SHOTS, `p4c-final-parent-${engine}-manage-open-360.png`), fullPage: true });
  await mp.setViewportSize({ width: 1280, height: 800 });
  await mp.reload({ waitUntil: "load" });
  check(await waitTitle(mp, /Your consent settings/) && !(await hrefOf(mp)).includes("#"), `${tag} decision (a): reload before pressing: still "Open my settings" (the link waits in this tab), address still clean`, await title(mp));
  await mp.click("#cfGo");
  check(await waitTitle(mp, /Manage your consent/), `${tag} manage page opens after "Open my settings"`, await title(mp));
  const m1 = await mp.$eval("#cfExtra", e => e.textContent);
  check(/On: you get a short report/.test(m1) && /Turn sharing off/.test(m1) && m1.includes(tutor), `${tag} manage page: reports on, sharing on, the tutor listed`, m1.slice(0, 400));
  for (const w of [360, 390, 1280]) { await mp.setViewportSize({ width: w, height: 800 }); await sleep(200); const o = await overflow(mp); check(o.sw <= o.vw, `${tag} manage page at ${w}px: no horizontal scroll`, o); if (w === 360) await mp.screenshot({ path: path.join(SHOTS, `p4c-final-parent-${engine}-manage-360.png`), fullPage: true }); }
  await mp.setViewportSize({ width: 1280, height: 800 });
  await mp.click("text=Stop my daily reports"); await sleep(800);
  check(/stopped/.test(await mp.$eval("#cfSaved", e => e.textContent)) && /Off: you don't get daily reports/.test(await mp.$eval("#cfExtra", e => e.textContent)), `${tag} manage: stop my reports`);
  await mp.reload({ waitUntil: "load" }); await sleep(800);
  check(await waitTitle(mp, /Manage your consent/) && /Off: you don't get/.test(await mp.$eval("#cfExtra", e => e.textContent)), `${tag} manage: reload keeps the page (token in this tab) and shows reports off`);
  // Same address plus #t=: a fragment change, which the page turns into a reload (hashchange).
  await mp.goto(manageUrl, { waitUntil: "load" }); await sleep(1500); await mp.waitForLoadState("load");
  check(await waitTitle(mp, /Manage your consent/) && /Off: you don't get/.test(await mp.$eval("#cfExtra", e => e.textContent)) && !(await hrefOf(mp)).includes("#"), `${tag} the used manage link reopened in the same tab still works (this tab's session)`, await title(mp));
  // the daily report with the parent's reports off: no report to the parent, the tutor still
  await sp.evaluate(async () => { await SATPREP_ACCOUNT.engine.syncNow(); await SATPREP_ACCOUNT.backend.clearOutbox(); await SATPREP_ACCOUNT.backend.runDailyReport({ force: true, now: new Date(Date.now() + 86400000) }); });
  let ob = await outbox(sp);
  check(!ob.some(m => m.to === mum && /report/i.test(m.subject)), `${tag} parent stopped reports: no report to the parent`, ob.map(m => m.to + " " + m.subject));
  await mp.click("text=Turn my daily reports back on"); await sleep(800);
  check(/on again/.test(await mp.$eval("#cfSaved", e => e.textContent)), `${tag} manage: turn reports back on`);
  // Student turns their own reports off: parent still gets reports (with the manage + withdraw links)
  await sp.click("#settingsBtn"); await sleep(300);
  const repOn = await sp.$eval("#acctReport", e => e.checked);
  if (repOn) await sp.click("label:has(#acctReport)");
  await sleep(800);
  await sp.keyboard.press("Escape");
  await sp.evaluate(async () => { await SATPREP_ACCOUNT.backend.clearOutbox(); await SATPREP_ACCOUNT.backend.runDailyReport({ force: true, now: new Date(Date.now() + 86400000) }); });
  ob = await outbox(sp);
  const rep = ob.find(m => m.to === mum);
  check(!!rep && rep.links.some(l => /a=revoke/.test(l.url)) && rep.links.some(l => /a=manage/.test(l.url)), `${tag} the student's reports switch off: the parent still gets the report with manage and withdraw links`, ob.map(m => [m.to, m.subject]));
  info(`${tag} with the student's switch off, reports went to: ${JSON.stringify(ob.map(m => m.to))}`);
  // Parent: Stop these emails from the report, then back on
  const unsub = rep && rep.links.find(l => /a=unsubscribe/.test(l.url));
  if (unsub) {
    const up = await ctx.newPage(); attach(up, bag, tag + "[unsub]");
    await up.goto(unsub.url, { waitUntil: "load" });
    await up.waitForSelector("#cfGo:not([hidden])", { timeout: 10000 }); await up.click("#cfGo");
    check(await waitTitle(up, /Done/), `${tag} parent: Stop these emails`);
    const txt = await up.$eval("#cfText", e => e.textContent);
    check(/still the parent who gave consent/.test(txt), `${tag} the parent is told they can still manage / withdraw`, txt);
    await up.click("text=Turn the reports back on");
    check(await waitTitle(up, /back on/), `${tag} parent turns reports back on (resume)`, await title(up));
    await up.goto(unsub.url, { waitUntil: "load" }); await sleep(800);
    info(`${tag} unsubscribe link opened again after resuming: ${await title(up)}`);
    await up.close();
  } else check(false, `${tag} report has an unsubscribe link`);
  // Manage: Back / Forward through a navigation to the withdraw page
  await mp.click("text=Withdraw consent and delete the account");
  await mp.waitForURL(/a=revoke/, { timeout: 10000 }).catch(() => {});
  check(await waitTitle(mp, /Withdraw consent/), `${tag} manage -> withdraw page`, await title(mp));
  check(!(await hrefOf(mp)).includes("#"), `${tag} withdraw page: token out of the address bar`, await hrefOf(mp));
  await mp.goBack({ waitUntil: "load" }); await sleep(1000);
  check(await waitTitle(mp, /Manage your consent/), `${tag} Back from withdraw: manage page again`, await title(mp));
  await mp.goForward({ waitUntil: "load" }); await sleep(1000);
  check(await waitTitle(mp, /Withdraw consent/), `${tag} Forward: withdraw page again`, await title(mp));
  // H1 (fix round 5): the used manage link opened again in another tab (as from history) opens nothing.
  const mpH = await ctx.newPage(); attach(mpH, bag, tag + "[manage-used]");
  await mpH.goto(manageUrl, { waitUntil: "load" });
  check(await waitTitle(mpH, /This link has been used/) && !!(await mpH.$('#cfExtra a[href*="a=parent"]')), `${tag} H1: the used manage link in a new tab says used, with the way to new links`, await title(mpH));
  await mpH.close();
  // Manage in a second tab (a fresh link from the latest report), sharing off there; first tab acts on stale data
  const mp2 = await ctx.newPage(); attach(mp2, bag, tag + "[manage2]");
  await openManage(mp2, rep.links.find(l => /a=manage/.test(l.url)).url);
  await mp2.click("text=Turn sharing off"); await mp2.click("text=Yes, turn sharing off"); await sleep(800);
  check(/Sharing is off/.test(await mp2.$eval("#cfSaved", e => e.textContent)) && !(await mp2.$eval("#cfExtra", e => e.textContent)).includes(tutor), `${tag} manage (second tab): sharing off removes the tutor`);
  const tutorDb = await sp.evaluate((tu) => new Promise(r => { const q = indexedDB.open("satprep-mock"); q.onsuccess = () => { const g = q.result.transaction("kv").objectStore("kv").get("db"); g.onsuccess = () => r(Object.values(g.result.contacts).flat().filter(c => c.email === tu).length); }; }), tutor);
  check(tutorDb === 0, `${tag} the tutor's contact row is gone`, tutorDb);
  await mp2.close();
  // Get-links page
  const gl = await ctx.newPage(); attach(gl, bag, tag + "[getlinks]");
  await sp.evaluate(() => SATPREP_ACCOUNT.backend.clearOutbox());
  const ask = async (email) => { await gl.goto(BASE + "confirm.html?a=parent&backend=mock", { waitUntil: "load" }); await gl.fill("#cfExtra input[type=email]", email); await gl.click("#cfExtra button[type=submit]"); await waitTitle(gl, /Check your email/); return gl.$eval("#cfText", e => e.textContent); };
  const r1 = await ask(mum), r2 = await ask("stranger@example.com");
  check(r1.replace(mum, "X") === r2.replace("stranger@example.com", "X"), `${tag} get-links: the same answer for a parent and a stranger`, [r1, r2]);
  ob = await outbox(sp);
  check(ob.filter(m => m.to === mum).length === 1 && ob.filter(m => m.to === "stranger@example.com").length === 0, `${tag} get-links: only the real parent gets an email`, ob.map(m => m.to));
  await ask(mum); await ask(mum); await ask(mum);
  ob = await outbox(sp);
  check(ob.filter(m => m.to === mum).length === 3, `${tag} get-links: at most 3 a day`, ob.filter(m => m.to === mum).length);
  await gl.screenshot({ path: path.join(SHOTS, `p4c-final-parent-${engine}-getlinks.png`), fullPage: true });
  await gl.close();
  // Withdraw (in the manage tab, now on the withdraw page)
  const goDisabled = await mp.$eval("#cfGo", e => e.disabled);
  check(goDisabled, `${tag} withdraw: button disabled until the tick`);
  await mp.click("#cfSureRow"); await mp.click("#cfGo");
  check(await waitTitle(mp, /Account deleted/), `${tag} withdrawal deletes the account`, await title(mp));
  await mp.reload({ waitUntil: "load" }); await sleep(800);
  info(`${tag} withdraw page reloaded after deleting: ${await title(mp)}`);
  check(/Nothing to delete|Account deleted|doesn't work/.test(await title(mp)) && !(await mp.$eval("#cfGo", e => !e.hidden).catch(() => false)), `${tag} withdraw page reload: no delete button any more`, await title(mp));
  await mp.goBack({ waitUntil: "load" }).catch(() => {}); await sleep(1000);
  const afterBack = await title(mp);
  check(!/Manage your consent/.test(afterBack) || !(await mp.$eval("#cfExtra", e => e.textContent).catch(() => "")).includes("Stop my"), `${tag} Back to manage after deleting: no live manage controls`, afterBack);
  await mp.goto(manageUrl, { waitUntil: "load" }); await sleep(800);
  check(/doesn't work|expired|been used/.test(await title(mp)), `${tag} manage link after withdrawal: doesn't work`, await title(mp));
  await mp.goto(revokeUrl, { waitUntil: "load" }); await sleep(800);
  check(/Nothing to delete|doesn't work/.test(await title(mp)) && !(await mp.$eval("#cfGo", e => !e.hidden).catch(() => false)), `${tag} withdraw link opened again: no delete button`, await title(mp));
  // Student device
  await sp.reload({ waitUntil: "load" });
  const del = await sp.waitForFunction(() => { const p = document.querySelector('#authScreen [data-panel="notice"]'); return p && !p.hidden && /deleted/i.test(p.textContent); }, null, { timeout: 20000 }).then(() => true).catch(() => false);
  check(del, `${tag} student device: "This account was deleted"`);
  const left = await sp.evaluate(() => Object.keys(localStorage).filter(k => /^sat-prep-(?!settings|layout)|^satprep:stash/.test(k)));
  check(left.length === 0, `${tag} student device cleared`, left);
  await ctx.close();
}

async function plusFlow(engine, browser, bag) {
  const tag = `[${engine} plus]`;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await require("./lib").satHook(ctx); // E1.8: SAT at the root
  await minorsHook(ctx); // parent and child accounts and consent: on for these flows
  await ctx.addInitScript(VIOLATION_HOOK);
  const kid = `kid-plus-${engine}@example.com`, dad = `dad-plus-${engine}@example.com`;
  const sp = await student(ctx, bag, tag, { email: kid, birthYear: YEAR - 12, country: "GB", parentEmail: dad });
  const req = await mail(sp, dad, /confirm your child/i);
  const pp = await ctx.newPage(); attach(pp, bag, tag + "[parent]");
  await pp.goto(req.links[0].url, { waitUntil: "load" });
  await pp.waitForSelector("#cfGo:not([hidden])", { timeout: 15000 });
  check(await pp.$eval("#cfShareRow", e => e.hidden), `${tag} email plus: no sharing choice`);
  check(/agree/.test(await pp.$eval("#cfGo", e => e.textContent)), `${tag} email plus: agree button`);
  const o = await overflow(pp); check(o.sw <= o.vw, `${tag} consent page at 390px: no horizontal scroll`, o);
  await pp.screenshot({ path: path.join(SHOTS, `p4c-final-parent-${engine}-plus-consent-390.png`), fullPage: true });
  // Double-click the agree button
  await pp.dblclick("#cfGo").catch(() => {});
  check(await waitTitle(pp, /Thank you/), `${tag} parent agrees (double-click)`, await title(pp));
  const recs = await sp.evaluate(() => SATPREP_ACCOUNT.backend.consentRecords ? SATPREP_ACCOUNT.backend.consentRecords() : null).catch(() => null);
  if (recs) check(recs.filter(r => r.method === "email_plus").length === 1, `${tag} one consent record after a double-click`, recs.length);
  // Sharing can never be on: forged share:true
  const forged = await sp.evaluate(async (t) => { try { return await SATPREP_ACCOUNT.backend.confirmLink("consent", t, false, { share: true }); } catch (e) { return { err: String(e) }; } }, tokenOf(req.links[0].url));
  info(`${tag} forged consent with share:true after confirming: ${JSON.stringify(forged)}`);
  const prof = await sp.evaluate(() => new Promise(r => { const q = indexedDB.open("satprep-mock"); q.onsuccess = () => { const g = q.result.transaction("kv").objectStore("kv").get("db"); g.onsuccess = () => r(Object.values(g.result.profiles).map(p => ({ s: p.consentStatus, m: p.consentMethod, share: p.shareAllowed }))); }; }));
  check(prof.some(p => p.m === "email_plus" && p.share !== true), `${tag} email plus: sharing not allowed`, prof);
  // Student asks for a tutor: refused
  await sp.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); await sleep(1500);
  const add = await sp.evaluate(async () => { try { return await SATPREP_ACCOUNT.backend.setParentContacts(["tutor-plus@example.com"]).then(r => ({ ok: true, r })); } catch (e) { return { ok: false, code: e && e.code, msg: String(e && e.message || e) }; } });
  info(`${tag} student adds a tutor under email plus: ${JSON.stringify(add).slice(0, 200)}`);
  const tutorMail = (await outbox(sp)).filter(m => m.to === "tutor-plus@example.com" || /Approve a tutor/.test(m.subject));
  check(tutorMail.length === 0, `${tag} no tutor or approval emails under email plus`, tutorMail.map(m => m.subject));
  // Follow-up with manage + withdraw
  await sp.evaluate((n) => SATPREP_ACCOUNT.backend.runConsentFollowUps({ now: n }), Date.now() + 2 * 86400000);
  const fu = (await outbox(sp)).filter(m => m.to === dad && m.links.some(l => /a=manage/.test(l.url)) && m.links.some(l => /a=revoke/.test(l.url)));
  check(fu.length >= 1, `${tag} follow-up email with manage and withdraw links`, (await outbox(sp)).filter(m => m.to === dad).map(m => m.subject));
  if (fu.length) {
    check(await openManage(pp, fu[0].links.find(l => /a=manage/.test(l.url)).url), `${tag} manage page opens`);
    const t = await pp.$eval("#cfExtra", e => e.textContent);
    check(/can't share/.test(t) && !/Turn sharing off/.test(t), `${tag} manage page: no sharing under email plus`, t.slice(0, 300));
    const o2 = await overflow(pp); check(o2.sw <= o2.vw, `${tag} manage page at 390px: no horizontal scroll`, o2);
    await pp.screenshot({ path: path.join(SHOTS, `p4c-final-parent-${engine}-plus-manage-390.png`), fullPage: true });
  }
  await ctx.close();
}

// The family picker, end to end in the UI (mock), under the production CSP.
async function pickerFlow(engine, browser, bag) {
  for (const vp of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
    const tag = `[${engine} picker ${vp.width}]`;
    const ctx = await browser.newContext({ viewport: vp });
    await require("./lib").satHook(ctx);
    await minorsHook(ctx, false);
    await ctx.addInitScript(VIOLATION_HOOK);
    const page = await ctx.newPage();
    attach(page, bag, tag);
    const mum = `mum-picker-${engine}-${vp.width}@example.com`;
    await page.goto(BASE, { waitUntil: "load" });
    if (!(await waitPanel(page, "signin", 5000))) await page.evaluate(() => window.SATPREP_GUEST && SATPREP_GUEST.signIn());
    await waitPanel(page, "signin", 20000);
    await page.click('[data-panel="signin"] [data-go="signup"]');
    if (await waitPanel(page, "signup", 5000)) {
      await fill(page, "signup", { birthYear: YEAR - 15, country: "IN" });
      await page.click('[data-panel="signup"] .auth-submit');
      check(await waitPanel(page, "parent-needed"), `${tag} a 15-year-old in India is sent to a parent (13 to 17)`);
      await page.click('[data-panel="parent-needed"] [data-go="parent-signup"]');
    } else await page.evaluate(() => document.querySelector('[data-go="parent-signup"]') && document.querySelector('[data-go="parent-signup"]').click());
    check(await waitPanel(page, "parent-signup"), `${tag} parent sign-up`);
    await fill(page, "parent-signup", { email: mum, password: "parent-pass-1", birthYear: YEAR - 40, country: "IN" });
    await page.$eval('[data-panel="parent-signup"] [name=agree]', el => { el.checked = true; });
    await page.click('[data-panel="parent-signup"] .auth-submit');
    check(await waitPanel(page, "check-email"), `${tag} confirm your email`);
    const conf = await mail(page, mum, /Confirm/);
    await page.goto(conf.links[0].url, { waitUntil: "load" });
    const onParent = await page.waitForFunction(() => !document.getElementById("parentMain").hidden && !!document.getElementById("phAdd"), null, { timeout: 20000 }).then(() => true).catch(() => false);
    check(onParent, `${tag} the parent page, with the add-a-child form`);
    await page.evaluate(() => {
      const f = document.getElementById("phAdd");
      f.elements.ppin.value = "3691"; f.elements.ppin2.value = "3691";
      f.elements.name.value = "Asha";
      for (const c of f.querySelectorAll("input[name=exam]")) c.checked = c.value === "sat";
      f.elements.pin.value = "2580"; f.elements.pin2.value = "2580"; f.elements.agree.checked = true; f.elements.age1317.checked = true;
    });
    await page.click("#phAdd button[type=submit]");
    check(await page.waitForSelector(".parent-added", { timeout: 15000 }).then(() => true).catch(() => false), `${tag} Asha is added`);
    const o1 = await overflow(page);
    check(o1.sw <= o1.vw + 1, `${tag} the parent page fits`, o1);
    await Promise.all([page.waitForNavigation({ waitUntil: "load", timeout: 15000 }).catch(() => {}), page.click("#parentPicker")]);
    check(await waitPanel(page, "picker", 20000), `${tag} "Who's practising?"`);
    const o2 = await overflow(page);
    check(o2.sw <= o2.vw + 1, `${tag} the picker fits`, o2);
    await page.screenshot({ path: path.join(SHOTS, `p4c-final-picker-${engine}-${vp.width}.png`) });
    const kid = await page.$eval('[data-panel="picker"] [data-pick]:not([data-pick="parent"])', b => b.dataset.pick);
    await page.click(`[data-panel="picker"] [data-pick="${kid}"]`);
    await page.fill('[data-picker-pin] [name=pin]', "2580");
    await Promise.all([page.waitForNavigation({ waitUntil: "load", timeout: 15000 }).catch(() => {}), page.click('[data-picker-pin] button[type=submit]')]);
    check(await waitPanel(page, "app", 30000), `${tag} Asha's PIN opens child mode`);
    check(await page.evaluate(() => document.body.dataset.childMode === "1" && SATPREP_ACCOUNT.user().displayName === "Asha"), `${tag} child mode as Asha`);
    if (vp.width > 400) {
      await page.waitForFunction(() => typeof showScreen === "function", null, { timeout: 20000 }).catch(() => {});
      await page.evaluate(() => showScreen("landing"));
      await practiceWithDesmos(page, tag);
    }
    await page.evaluate(() => { const b = document.getElementById("acctSignOut"); b.click(); });
    await page.waitForFunction(() => document.getElementById("pinDialog").open, null, { timeout: 10000 }).catch(() => {});
    await page.fill("#pinDialogInput", "3691");
    await Promise.all([page.waitForNavigation({ waitUntil: "load", timeout: 15000 }).catch(() => {}), page.click('#pinDialogForm button[type=submit]')]);
    check(await waitPanel(page, "picker", 20000), `${tag} the parent PIN ends child mode: back to "Who's practising?"`);
    await ctx.close();
  }
}

async function privacyAndSignin(engine, browser, bag) {
  const tag = `[${engine} pages]`;
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await require("./lib").satHook(ctx); // E1.8: SAT at the root
  await minorsHook(ctx); // parent and child accounts and consent: on for these flows
  await ctx.addInitScript(VIOLATION_HOOK);
  const p = await ctx.newPage(); attach(p, bag, tag);
  await p.goto(BASE + "privacy.html", { waitUntil: "load" }); await sleep(500);
  check(await p.evaluate(() => !!document.querySelector("[data-tm-short]") && document.querySelector("[data-tm-short]").textContent.length > 20), `${tag} privacy.html renders (brand + footnote)`);
  await p.goto(BASE + "confirm.html?a=manage&backend=mock#t=" + "ab".repeat(24), { waitUntil: "load" }); await sleep(800);
  check(/doesn't work/.test(await title(p)), `${tag} confirm.html with an unknown manage token: doesn't work`, await title(p));
  await p.goto(BASE + "confirm.html", { waitUntil: "load" }); await sleep(500);
  check(/doesn't work/.test(await title(p)), `${tag} confirm.html with no action`, await title(p));
  await ctx.close();
}

(async () => {
  const { server, reports } = await start(PORT, { quiet: true });
  try {
    for (const engine of ENGINES) {
      console.log(`\n=== ${engine} ===`);
      const bag = { csp: [], errors: [] };
      const browser = await launch(engine);
      const r0 = reports.length;
      try {
        if (!only || only === "picker") await pickerFlow(engine, browser, bag);
        if (!only || only === "card") await cardFlow(engine, browser, bag);
        if (!only || only === "plus") await plusFlow(engine, browser, bag);
        await privacyAndSignin(engine, browser, bag);
      } catch (e) { check(false, `${engine} crashed`, String(e && e.stack || e)); }
      await sleep(800);
      const rep = reports.slice(r0).map(r => ({ page: r["document-uri"], dir: r["violated-directive"] || r["effective-directive"], blocked: r["blocked-uri"] }));
      check(rep.length === 0 && bag.csp.length === 0, `[${engine}] no CSP violation on any page (report-uri and securitypolicyviolation)`, { reports: rep.slice(0, 8), events: bag.csp.slice(0, 8) });
      check(bag.errors.length === 0, `[${engine}] no page errors`, bag.errors.slice(0, 8));
      await browser.close();
    }
  } finally { server.close(); }
  console.log(`\n${pass} passed, ${fail} failed`);
  failures.forEach(f => console.log("  - " + f));
  process.exit(fail ? 1 : 0);
})();
