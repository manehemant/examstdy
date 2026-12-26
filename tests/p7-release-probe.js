#!/usr/bin/env node
/*
 * P7 plans and payments: release probe beyond tests/payments-test.js.
 *
 *   BASE_URL=http://127.0.0.1:<port>/ SATPREP_TOOLS=... node tests/p7-release-probe.js [parts...]
 *   parts: gate edges again wording keys layout demo parent   (default: all)
 *
 * Updated on p7-payments for the compliance round (2026-11-16): under-18s and
 * child profiles get a neutral limit message with no plans (F5, F7), the
 * parent cancels a child's monthly plan on the child's plan line (F1, tester
 * bug 1), "New set like this" shows the card on the results screen (bug 2),
 * and "Not now" returns focus (bug 3).
 *
 * BASE_URL must be a tests/route-server.js build of this tree on 127.0.0.1,
 * built with SATPREP_MINOR_ACCOUNTS=on (parent and child flows are tested;
 * adults first: FEATURES.minorAccounts is off in the committed config.js)
 * (never localhost: config.js's DEVELOPMENT profile is a real Supabase
 * project). The demo part builds its own demo copy on PORT + 1 and maps
 * demo.examstdy.test to 127.0.0.1. Every page is watched for requests
 * to *.supabase.co / razorpay, CSP violations and console errors.
 *
 * Updated 2026-12-09 for the scholarship-only site: the exams these flows use
 * (NEET, JEE Main, UPSC) are paused, so every page has the test switch
 * (SATPREP_TEST_HOOK.paused === false); children are a name and a PIN behind a
 * parent PIN (no birth year), and a child practises in child mode from the
 * family picker (the child code sign-in is gone).
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const L = require("./lib");
const { check, info, sleep } = L;

const BASE = L.BASE;
const PORT = new URL(BASE).port;
const PARTS = process.argv.slice(2).length ? process.argv.slice(2) : ["gate", "edges", "again", "wording", "keys", "layout", "demo", "parent"];
const Y = new Date().getFullYear();
const pad = (n) => String(n).padStart(2, "0");
const dayOf = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const today = () => dayOf(new Date());
const yesterday = () => dayOf(new Date(Date.now() - 86400000));
const lastMonth = () => { const d = new Date(); const m = new Date(d.getFullYear(), d.getMonth() - 1, 15); return dayOf(m).slice(0, 7); };
const logs = [];

function watch(page) {
  const log = L.instrument(page);
  log.csp = [];
  page.on("console", m => { if (/Content Security Policy|Refused to/.test(m.text())) log.csp.push(m.text()); });
  page.evaluateOnNewDocument(() => {
    document.addEventListener("securitypolicyviolation", (e) => { console.error("CSPV " + e.violatedDirective + " " + e.blockedURI); });
  });
  logs.push(log);
  return log;
}
const errs = (log) => log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|mock email/.test(c)));
const external = (log) => log.requests.filter(u => /supabase\.co|razorpay/.test(u));

async function openExam(page, id) {
  await page.waitForFunction(() => window.WORKSPACE && typeof window.showScreen === "function" && window.RUNNER && ["examPicker", "examHome", "landing", "onboarding"].some(x => !document.getElementById(x).hidden), { timeout: 30000 });
  await page.evaluate((x) => WORKSPACE.openExam(x), id);
  await page.waitForFunction((x) => { const p = document.getElementById("ehPractice"); return p && !p.hidden && window.RUNNER && RUNNER.pack() && RUNNER.pack().id === x && p.querySelector("[data-pf-auto]"); }, { timeout: 30000 }, id);
}
async function answerOne(page) {
  await page.waitForFunction(() => window.RUNNER && RUNNER.state() && !document.getElementById("pfQuiz").hidden, { timeout: 20000 });
  await page.evaluate(() => {
    const st = RUNNER.state(); const q = st.questions[st.index]; const t = QTYPES.of(q);
    const box = document.getElementById("pfOptions");
    if (t.typed) { const inp = box.querySelector("#sprInput"); inp.value = q.answers ? String(q.answers[0]) : "1"; inp.dispatchEvent(new Event("input", { bubbles: true })); }
    else { const opts = [...box.querySelectorAll(".option")]; (opts[Number.isInteger(q.correct) ? q.correct : 0] || opts[0]).click(); }
  });
  await sleep(50);
  await page.evaluate(() => { const b = document.getElementById("pfSubmit"); if (!b.disabled) b.click(); });
  await sleep(60);
}
async function playPf(page, max = 40) {
  for (let i = 0; i < max; i++) {
    if (await page.evaluate(() => !document.getElementById("pfResults").hidden)) return i;
    await answerOne(page);
    await page.click("#pfNext");
    await sleep(60);
  }
  return -1;
}
const usage = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("xp.pf.usage") || "null"));
const setUsage = (page, u) => page.evaluate((x) => localStorage.setItem("xp.pf.usage", JSON.stringify(x)), u);
const qLen = (page) => page.evaluate(() => RUNNER.state() ? RUNNER.state().questions.length : 0);
const card = (page) => page.evaluate(() => { const c = document.getElementById("plUpgrade"); if (!c) return null; const r = c.getBoundingClientRect();
  return { text: c.innerText, buy: !!c.querySelector('[data-pl="pricing"]'), focused: document.activeElement === c, visible: r.height > 0 && !c.closest("[hidden]"), inView: r.top < innerHeight && r.bottom > 0 }; });
const startSet = async (page, n = "10") => { await page.select("#pfLength", n); await page.click("[data-pf-auto]"); };
const waitQuizOrCard = (page) => page.waitForFunction(() => !document.getElementById("pfQuiz").hidden || document.getElementById("plUpgrade"), { timeout: 20000 });

// The family picker (account.js enterFamily, showPicker): a parent with a PIN and children gets
// "Who's practising?" unless the session is still unlocked (then the parent page).
const PPIN = "3691";
const panelNow = (page) => page.evaluate(() => {
  const auth = document.getElementById("authScreen");
  if (auth && !auth.hidden) { const p = [...auth.querySelectorAll("[data-panel]")].find(x => !x.hidden); return p ? p.dataset.panel : "auth"; }
  return !document.getElementById("parentMain").hidden ? "parent" : "app";
});
async function pick(page, who, pin) {
  await page.waitForSelector(`[data-panel="picker"]:not([hidden]) [data-pick="${who}"]`, { timeout: 20000 });
  await page.click(`[data-panel="picker"] [data-pick="${who}"]`);
  await page.$eval("[data-picker-pin] [name=pin]", (el, v) => { el.value = v; }, pin);
  await Promise.all([page.waitForNavigation({ waitUntil: "load", timeout: 8000 }).catch(() => {}), page.click("[data-picker-pin] button[type=submit]")]);
}
async function parentPage(page) {
  await page.waitForFunction(() => document.querySelector('[data-panel="picker"]:not([hidden])') || document.querySelector(".ph-plan"), { timeout: 20000 });
  if ((await panelNow(page)) === "picker") await pick(page, "parent", PPIN);
  await page.waitForSelector(".ph-plan", { timeout: 20000 });
}
async function childMode(page, kidId, pin) {
  await page.waitForFunction(() => document.querySelector('[data-panel="picker"]:not([hidden])') || !document.getElementById("parentMain").hidden, { timeout: 20000 });
  if ((await panelNow(page)) === "parent") await Promise.all([page.waitForNavigation({ waitUntil: "load", timeout: 8000 }).catch(() => {}), page.click("#parentPicker")]);
  await pick(page, kidId, pin);
  await page.waitForFunction(() => window.PLANS && window.SATPREP_ACCOUNT && SATPREP_ACCOUNT.user && SATPREP_ACCOUNT.user() && SATPREP_ACCOUNT.user().role === "child" && window.WORKSPACE && typeof window.showScreen === "function", { timeout: 30000 });
  await page.waitForFunction(() => ["examPicker", "examHome", "landing", "onboarding"].some(x => !document.getElementById(x).hidden), { timeout: 30000 });
}

async function studentBrowser(extraHook) {
  return L.launch({ exam: null, hook: { persist: true, features: { plans: true, paywall: true }, ...(extraHook || {}) }, viewport: { width: 1280, height: 900 } });
}

// ── gate: cap reached mid-day, trimmed sets, new day, mocks per exam/month, SAT, switching exams ──
async function gate() {
  const { browser } = await studentBrowser();
  const page = await browser.newPage(); const log = watch(page); page._dialogAction = "accept";
  try {
    await page.goto(BASE, { waitUntil: "load" });
    await openExam(page, "neet");
    // Trimmed to 1.
    await setUsage(page, { day: today(), q: 19, mocks: {} });
    await startSet(page); await waitQuizOrCard(page);
    check(await qLen(page) === 1 && !(await card(page)), "trim: 19 of 20 used, a 10-question set has 1 question", await qLen(page));
    await playPf(page);
    check((await usage(page)).q === 20, "trim: the 1 answer brings the count to 20", await usage(page));
    await page.click("#pfHome");
    await page.waitForSelector("[data-pf-auto]");
    // Cap reached mid-day: card from every entry point on the practice home.
    await startSet(page); await page.waitForSelector("#plUpgrade", { timeout: 15000 });
    const c1 = await card(page);
    check(c1 && c1.visible && c1.focused && c1.inView, "cap: the upgrade card is visible, in view and focused", c1);
    const chapterBtn = await page.$("[data-pf-start]");
    if (chapterBtn) {
      await page.click('#plUpgrade [data-pl="dismiss"]');
      // Web layout: the chapter row opens from "Choose chapter" first.
      const chooseBtn = await page.$("[data-pf-choose]"); if (chooseBtn) await chooseBtn.click();
      await chapterBtn.click(); await page.waitForSelector("#plUpgrade", { timeout: 15000 });
      check(await page.evaluate(() => document.getElementById("pfQuiz").hidden), "cap: a chapter set (data-pf-start) gets the card too");
    }
    const task = await page.$("[data-pf-task]");
    if (task) {
      await page.click('#plUpgrade [data-pl="dismiss"]').catch(() => {});
      await task.click(); await sleep(1500);
      check(await page.evaluate(() => document.getElementById("pfQuiz").hidden && !!document.getElementById("plUpgrade")), "cap: a plan task (data-pf-task) gets the card too");
    } else info("no plan task button on NEET home");
    // Only one card at a time.
    await page.click("[data-pf-auto]"); await sleep(800);
    await page.click("[data-pf-auto]"); await sleep(800);
    check(await page.evaluate(() => document.querySelectorAll("#plUpgrade").length) === 1, "cap: repeated clicks keep a single card");
    // New day: yesterday's 20 don't count.
    await setUsage(page, { day: yesterday(), q: 20, mocks: {} });
    await page.click('#plUpgrade [data-pl="dismiss"]').catch(() => {});
    await startSet(page, "5"); await waitQuizOrCard(page);
    check(await qLen(page) === 5 && !(await card(page)), "new day: yesterday's 20 don't count; a full 5-question set", await qLen(page));
    await answerOne(page);
    const u2 = await usage(page);
    check(u2.day === today() && u2.q === 1, "new day: the count restarts at 1 for today", u2);
    // Back to the menu mid-set: answered count stays, unanswered don't count.
    await page.evaluate(() => document.getElementById("pfBack").click());
    await sleep(500);
    await page.waitForFunction(() => document.getElementById("pfQuiz").hidden, { timeout: 10000 }).catch(() => {});
    const u3 = await usage(page);
    check(u3.q === 1, "leave mid-set: only the answered question counted", u3);
    // Switching exams: the daily count is shared across exams (design: 20 a day across exams).
    await setUsage(page, { day: today(), q: 17, mocks: {} });
    await openExam(page, "upsc-pre");
    await startSet(page); await waitQuizOrCard(page);
    check(await qLen(page) === 3, "switch exam: UPSC sees the same daily count (3 left of 20 across exams)", await qLen(page));
    await page.evaluate(() => document.getElementById("pfBack").click()); await sleep(500);
    // Mocks per exam per month.
    await setUsage(page, { day: today(), q: 0, mocks: { neet: { month: today().slice(0, 7), n: 1 } } });
    await openExam(page, "upsc-pre");
    await page.click("[data-mk-open]");
    await page.waitForFunction(() => !document.getElementById("mkIntro").hidden || document.getElementById("plUpgrade"), { timeout: 30000 });
    check(await page.evaluate(() => !document.getElementById("mkIntro").hidden && !document.getElementById("plUpgrade")), "mocks: NEET's used mock doesn't block UPSC's");
    await page.evaluate(() => document.getElementById("mkIntroBack").click()); await sleep(500);
    check(!((await usage(page)).mocks["upsc-pre"]), "mocks: opening the start screen and going back doesn't count a mock", await usage(page));
    await openExam(page, "neet");
    await page.click("[data-mk-open]");
    await page.waitForSelector("#plUpgrade", { timeout: 15000 });
    const mc = await card(page);
    check(mc && /mock this month is used/.test(mc.text) && /next one opens on 1 /.test(mc.text) && mc.focused, "mocks: NEET's second mock this month gets the card with next month's date", mc && mc.text.slice(0, 220));
    await setUsage(page, { day: today(), q: 0, mocks: { neet: { month: lastMonth(), n: 1 } } });
    await page.click('#plUpgrade [data-pl="dismiss"]');
    await page.click("[data-mk-open]");
    await page.waitForFunction(() => !document.getElementById("mkIntro").hidden || document.getElementById("plUpgrade"), { timeout: 30000 });
    check(await page.evaluate(() => !document.getElementById("mkIntro").hidden), "mocks: last month's mock doesn't count this month");
    // Double-click Start on the mock start screen counts once.
    await page.waitForFunction(() => !document.getElementById("mkIntroStart").disabled, { timeout: 30000 });
    await page.evaluate(() => { const b = document.getElementById("mkIntroStart"); b.click(); b.click(); });
    await page.waitForFunction(() => !document.getElementById("mkTest").hidden, { timeout: 20000 });
    const um = (await usage(page)).mocks.neet;
    check(um && um.month === today().slice(0, 7) && um.n === 1, "mocks: double-clicking Start counts one mock", um);
    // Leave the mock and resume: resuming isn't gated (the month's mock is used now).
    await page.evaluate(() => { const b = document.getElementById("mkLeave"); if (b) b.click(); });
    await sleep(500);
    await page.evaluate(() => { const b = document.getElementById("mkDlgLeave"); if (b && b.offsetParent) b.click(); });
    await sleep(800);
    const resume = await page.$("[data-mk-resume]");
    if (resume) {
      await resume.click();
      await page.waitForFunction(() => !document.getElementById("mkTest").hidden || document.getElementById("plUpgrade"), { timeout: 20000 });
      check(await page.evaluate(() => !document.getElementById("mkTest").hidden && !document.getElementById("plUpgrade")), "mocks: resuming the started mock isn't blocked by the cap");
    } else info("no Resume button after Leave (layout differs)");
    await page.evaluate(() => { const k = MOCK.keyOf("neet"); const v = JSON.parse(localStorage.getItem(k) || "{}"); v.live = null; localStorage.setItem(k, JSON.stringify(v)); });
    // SAT never capped, never counted.
    await page.goto(BASE, { waitUntil: "load" });
    await page.waitForFunction(() => window.WORKSPACE && window.RUNNER && typeof window.startSatWorkspace === "function", { timeout: 30000 });   // script.js loaded (it defines startSatWorkspace)
    await setUsage(page, { day: today(), q: 20, mocks: { sat: { month: today().slice(0, 7), n: 9 } } });
    await page.evaluate(() => WORKSPACE.choose("sat"));
    await page.waitForFunction(() => ["onboarding", "landing"].some(id => !document.getElementById(id).hidden), { timeout: 20000 });
    if (await page.evaluate(() => !document.getElementById("onboarding").hidden)) await page.click("#onboardSkip");
    await L.waitScreen(page, "landing");
    const cards = await page.$$(".section-card");
    await cards[0].click();
    await L.waitScreen(page, "quiz");
    await L.answer(page, true); await sleep(300);
    const us = await usage(page);
    check(us.q === 20 && !(await page.$("#plUpgrade")), "SAT: a question answered at the cap: no card, nothing counted", us);
    check(await page.evaluate(() => PLANS.gatePractice("sat", 10)).then(g => g.length === 10 && !g.count), "SAT: gatePractice('sat') = full length, not counted");
    check(await page.evaluate(() => PLANS.gateMock("sat")).then(g => g.ok && !g.count), "SAT: gateMock('sat') ok, not counted");
    check(external(log).length === 0, "gate: no request to supabase.co or Razorpay", external(log).slice(0, 3));
    check(errs(log).length === 0 && log.csp.length === 0, "gate: no console errors or CSP violations", errs(log).concat(log.csp).slice(0, 6));
  } finally { await browser.close(); }
}

// ── edges: double-click start, corrupted usage ──
async function edges() {
  const { browser } = await studentBrowser();
  const page = await browser.newPage(); const log = watch(page); page._dialogAction = "accept";
  try {
    await page.goto(BASE, { waitUntil: "load" });
    await openExam(page, "neet");
    // Double-click Start with 15 used.
    await setUsage(page, { day: today(), q: 15, mocks: {} });
    await page.select("#pfLength", "10");
    await page.click("[data-pf-auto]", { count: 2 });
    await page.evaluate(() => document.querySelector("[data-pf-auto]") && document.querySelector("[data-pf-auto]").click());
    await page.waitForFunction(() => !document.getElementById("pfQuiz").hidden, { timeout: 20000 });
    await sleep(1500);
    const n = await qLen(page);
    check(n === 5, "double-click start: one set of the 5 left", n);
    const played = await playPf(page);
    check(played === 5 && (await usage(page)).q === 20, "double-click start: 5 answered, count 20 (not double counted)", { played, u: await usage(page) });
    // Double-click submit counts once.
    await page.click("#pfHome");
    await setUsage(page, { day: today(), q: 10, mocks: {} });
    await startSet(page, "5"); await waitQuizOrCard(page);
    await page.evaluate(() => {
      const st = RUNNER.state(); const q = st.questions[st.index]; const t = QTYPES.of(q);
      const box = document.getElementById("pfOptions");
      if (t.typed) { const inp = box.querySelector("#sprInput"); inp.value = q.answers ? String(q.answers[0]) : "1"; inp.dispatchEvent(new Event("input", { bubbles: true })); }
      else box.querySelector(".option").click();
    });
    await sleep(50);
    await page.evaluate(() => { const b = document.getElementById("pfSubmit"); b.click(); b.click(); });
    await page.keyboard.press("Enter").catch(() => {});
    await sleep(300);
    const u = await usage(page);
    check(u.q === 11, "double submit: one answer counted once", u);
    await page.evaluate(() => document.getElementById("pfBack").click()); await sleep(500);
    // Corrupted values.
    for (const bad of ["{not json", "\"a string\"", "[1,2]", JSON.stringify({ day: today(), q: -5, mocks: [] }), JSON.stringify({ day: today(), q: "20", mocks: null }), JSON.stringify({ day: today(), q: 1e9 })]) {
      await page.evaluate((v) => localStorage.setItem("xp.pf.usage", v), bad);
      await page.reload({ waitUntil: "load" });
      await openExam(page, "neet");
      await startSet(page, "5"); await waitQuizOrCard(page);
      const r = { n: await qLen(page), card: !!(await card(page)), u: await page.evaluate(() => localStorage.getItem("xp.pf.usage")) };
      info("corrupted " + bad + " -> " + JSON.stringify(r));
      check(r.n > 0 || r.card, "corrupted xp.pf.usage " + bad.slice(0, 30) + ": the page still loads and gates", r);
      await page.evaluate(() => { const b = document.getElementById("pfBack"); if (b && !document.getElementById("pfQuiz").hidden) b.click(); });
      await sleep(300);
    }
    check(external(log).length === 0, "edges: no request to supabase.co or Razorpay", external(log).slice(0, 3));
    check(errs(log).length === 0 && log.csp.length === 0, "edges: no console errors or CSP violations", errs(log).concat(log.csp).slice(0, 6));
  } finally { await browser.close(); }
}

// ── again: "Practice again" on the results screen at the cap ──
async function again() {
  const { browser } = await studentBrowser();
  const page = await browser.newPage(); const log = watch(page); page._dialogAction = "accept";
  try {
    await page.goto(BASE, { waitUntil: "load" });
    await openExam(page, "neet");
    await setUsage(page, { day: today(), q: 17, mocks: {} });
    await startSet(page, "10"); await waitQuizOrCard(page);
    await playPf(page);
    await page.waitForFunction(() => !document.getElementById("pfResults").hidden, { timeout: 10000 });
    check((await usage(page)).q === 20, "again: a 3-question set brings the count to 20");
    const hasAgain = await page.$("#pfAgain");
    if (!hasAgain) { info("no #pfAgain"); return; }
    await page.click("#pfAgain");
    await sleep(2000);
    const st = await page.evaluate(() => {
      const vis = (id) => { const e = document.getElementById(id); return !!e && !e.hidden && !e.closest("[hidden]") && e.getClientRects().length > 0; };
      const c = document.getElementById("plUpgrade");
      return { results: vis("pfResults"), quiz: vis("pfQuiz"), ehPractice: vis("ehPractice"), card: !!c, cardVisible: !!c && c.getClientRects().length > 0 && !c.closest("[hidden]"), active: document.activeElement && (document.activeElement.id || document.activeElement.tagName) };
    });
    info("after Practice again at the cap: " + JSON.stringify(st));
    await L.shot(page, "p7r-practice-again-at-cap-1280", false);
    check(st.cardVisible || (!st.results && st.ehPractice), "again: 'Practice again' at the cap shows the upgrade card (or returns to the practice home)", st);
    check(errs(log).length === 0, "again: no console errors", errs(log).slice(0, 4));
  } finally { await browser.close(); }
}

// ── wording: the upgrade card for an adult, an under-18 and a child ──
async function wording() {
  // Adult (the autologin account, born Y-30).
  {
    const { browser } = await studentBrowser();
    const page = await browser.newPage(); const log = watch(page);
    await page.goto(BASE, { waitUntil: "load" });
    await openExam(page, "neet");
    await setUsage(page, { day: today(), q: 20, mocks: {} });
    await page.click("[data-pf-auto]"); await page.waitForSelector("#plUpgrade", { timeout: 15000 });
    const c = await card(page);
    info("adult card: " + c.text.replace(/\n+/g, " | "));
    check(c.buy && !/parent or guardian/.test(c.text), "wording, adult: 'See plans' and no parent wording", c.text);
    await L.shot(page, "p7r-card-adult-1280", false);
    check(errs(log).length === 0, "wording adult: no console errors", errs(log));
    await browser.close();
  }
  // Under-18 and child: real accounts on the mock.
  const { browser } = await L.launch({ exam: null, autologin: false, viewport: { width: 1280, height: 900 } });
  const np = browser.newPage.bind(browser);
  browser.newPage = async () => { const p = await np(); await p.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = { backend: "mock", persist: true, paused: false, legacyMinorRules: true, features: { plans: true, paywall: true, firstVisit: true } }; }); return p; };
  const page = await browser.newPage(); const log = watch(page); page._dialogAction = "accept";
  try {
    await page.goto(BASE + "privacy.html", { waitUntil: "load" });
    await page.goto(BASE, { waitUntil: "load" });
    await page.waitForFunction(() => window.SATPREP_BACKEND && window.SATPREP_ACCOUNT && window.PLANS_CORE, { timeout: 20000 });
    const r = await page.evaluate(async (Y) => {
      const be = SATPREP_BACKEND.create(); await be.init();
      const confirm = async (email) => { const m = (await be.outbox()).find(x => x.to === email && x.links && x.links.length); const u = new URL(m.links[0].url); await be.handleAuthLink(u.searchParams.get("mocklink"), u.searchParams.get("token")); };
      await be.signOut().catch(() => null);
      await be.signUp({ email: "r-teen@example.com", password: "teen-pass-1", birthYear: Y - 16, country: "US", grade: 10 });
      await confirm("r-teen@example.com");
      await be.signOut().catch(() => null);
      await be.signUpParent({ email: "r-parent@example.com", password: "parent-pass-1", birthYear: Y - 40, country: "IN" });
      await confirm("r-parent@example.com");
      await be.signInWithPassword({ email: "r-parent@example.com", password: "parent-pass-1" }).catch(() => null);
      // The family picker: a parent PIN, then a child is a name and a PIN (no birth year, no child sign-in code).
      await be.setParentPin({ pin: "3691" });   // PPIN
      const kid = await be.addChild({ name: "Ravi", exams: ["neet"], pin: "4826", noticeVersion: CONSENT.CONSENT_NOTICE_VERSION, ageBand: "13-17" });
      await be.signOut();
      return { kidId: kid.id };
    }, Y);
    const as = async (fn) => { await page.evaluate(fn); await page.goto(BASE, { waitUntil: "load" }); await page.waitForFunction(() => window.PLANS && SATPREP_ACCOUNT.user && SATPREP_ACCOUNT.user() && window.WORKSPACE, { timeout: 30000 }); };
    // Under-18 student.
    await as(async () => { const be = SATPREP_BACKEND.create(); await be.init(); await be.signOut().catch(() => null); await be.signInWithPassword({ email: "r-teen@example.com", password: "teen-pass-1" }); });
    await openExam(page, "neet");
    await setUsage(page, { day: today(), q: 20, mocks: {} });
    await page.click("[data-pf-auto]"); await page.waitForSelector("#plUpgrade", { timeout: 15000 });
    const t = await card(page);
    info("under-18 card: " + t.text.replace(/\n+/g, " | "));
    const NEUTRAL = /^You've reached today's practice limit\. More tomorrow\./;
    check(!t.buy && NEUTRAL.test(t.text) && !/plan|parent|guardian|₹/i.test(t.text), "wording, under-18: the neutral limit message only (no See plans, no prices, no ask-your-parent)", t.text);
    await L.shot(page, "p7r-card-under18-1280", false);
    // Under-18 billing in Settings.
    await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]");
    await page.waitForFunction(() => { const b = document.getElementById("acctBilling"); return b && !b.hidden && /Current plan/.test(b.textContent); }, { timeout: 15000 });
    const tb = await page.$eval("#acctBilling", e => ({ text: e.innerText, seePlans: !!e.querySelector('[data-pl="pricing"]') }));
    info("under-18 billing: " + tb.text.replace(/\n+/g, " | "));
    check(!tb.seePlans && !/₹/.test(tb.text), "wording, under-18 billing: no 'See plans' and no prices", tb);
    await page.evaluate(() => document.getElementById("settingsDialog").close());
    // Child: child mode from the family picker, in the parent's session.
    await page.evaluate(async () => { const be = SATPREP_BACKEND.create(); await be.init(); await be.signOut().catch(() => null); await be.signInWithPassword({ email: "r-parent@example.com", password: "parent-pass-1" }); });
    await page.goto(BASE, { waitUntil: "load" });
    await childMode(page, r.kidId, "4826");
    const role = await page.evaluate(() => SATPREP_ACCOUNT.user().role);
    await openExam(page, "neet");
    await setUsage(page, { day: today(), q: 20, mocks: {} });
    await page.click("[data-pf-auto]"); await page.waitForSelector("#plUpgrade", { timeout: 15000 });
    const k = await card(page);
    info("child (" + role + ") card: " + k.text.replace(/\n+/g, " | "));
    check(role === "child" && !k.buy && /^You've reached today's practice limit\. More tomorrow\./.test(k.text) && !/plan|parent|guardian|₹/i.test(k.text), "wording, child: the neutral limit message only", k.text);
    await L.shot(page, "p7r-card-child-1280", false);
    await page.evaluate(() => PLANS.openPricing({}));
    await sleep(800);
    const kd = await page.evaluate(() => { const d = document.getElementById("plansDialog"); return { open: !!d && d.open, buy: !!document.getElementById("plBuy") }; });
    check(!kd.open && !kd.buy, "wording, child: the Plans dialog doesn't open for a child profile", kd);
    check(external(log).length === 0, "wording: no request to supabase.co or Razorpay", external(log).slice(0, 3));
    check(errs(log).length === 0 && log.csp.length === 0, "wording: no console errors or CSP violations", errs(log).concat(log.csp).slice(0, 6));
  } finally { await browser.close(); }
}

// ── keys: keyboard access and focus in the Plans dialog and the upgrade card ──
async function keys() {
  const { browser } = await studentBrowser();
  const page = await browser.newPage(); const log = watch(page);
  try {
    await page.goto(BASE, { waitUntil: "load" });
    await openExam(page, "neet");
    await setUsage(page, { day: today(), q: 20, mocks: {} });
    await page.click("[data-pf-auto]"); await page.waitForSelector("#plUpgrade", { timeout: 15000 });
    check(await page.evaluate(() => document.activeElement.id === "plUpgrade"), "keys: focus moves to the upgrade card");
    await page.keyboard.press("Tab");
    const f1 = await page.evaluate(() => document.activeElement.textContent.trim());
    check(f1 === "See plans", "keys: Tab from the card goes to 'See plans'", f1);
    await page.keyboard.press("Enter");
    await page.waitForSelector("#plTable", { timeout: 15000 });
    const d = await page.evaluate(() => ({ open: document.getElementById("plansDialog").open, modal: document.getElementById("plansDialog").matches(":modal"), active: document.activeElement.id, label: document.getElementById("plansDialog").getAttribute("aria-labelledby"), sel: (document.querySelector('#plBuy select[name="pack"]') || {}).value }));
    check(d.open && d.modal && d.active === "plansTitle" && d.label === "plansTitle", "keys: Enter opens the modal Plans dialog with focus on its title", d);
    check(d.sel === "neet", "keys: the dialog preselects the card's exam (NEET)", d.sel);
    // Tab around: focus stays in the dialog.
    const seen = [];
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press("Tab");
      seen.push(await page.evaluate(() => { const a = document.activeElement; return { inDlg: !!a.closest("#plansDialog"), tag: a.tagName, txt: (a.getAttribute("aria-label") || a.textContent || a.value || "").trim().slice(0, 30), name: a.name || "" }; }));
    }
    const outside = seen.filter(s => !s.inDlg && s.tag !== "BODY");
    info("tab order: " + [...new Set(seen.map(s => s.tag + ":" + (s.name || s.txt)))].join(" > "));
    check(outside.length === 0, "keys: Tab never leaves the Plans dialog", outside.slice(0, 3));
    check(seen.some(s => s.name === "plPlan") && seen.some(s => s.tag === "SELECT") && seen.some(s => /Continue to payment/.test(s.txt)) && seen.some(s => s.tag === "SUMMARY"), "keys: plan radios, exam select, Continue and the refund terms are reachable", null);
    // Radio by arrow keys: picking a bundle hides the exam select.
    await page.focus('input[name="plPlan"]:checked');
    await page.keyboard.press("ArrowDown");
    const pick1 = await page.evaluate(() => ({ v: document.querySelector('input[name="plPlan"]:checked').value, exam: !document.getElementById("plExamField").hidden }));
    await page.keyboard.press("ArrowDown");
    const pick2 = await page.evaluate(() => ({ v: document.querySelector('input[name="plPlan"]:checked').value, exam: !document.getElementById("plExamField").hidden, vis: document.getElementById("plExamField").getClientRects().length }));
    check(pick1.v === "all-monthly" && !pick1.exam && pick2.v === "all-yearly" && pick2.vis === 0, "keys: arrow keys change the plan; a bundle hides the exam select", { pick1, pick2 });
    // Esc closes and focus returns.
    await page.keyboard.press("Escape");
    await sleep(200);
    const after = await page.evaluate(() => ({ open: document.getElementById("plansDialog").open, active: document.activeElement && (document.activeElement.textContent || "").trim() }));
    check(!after.open && after.active === "See plans", "keys: Esc closes the dialog and focus returns to 'See plans'", after);
    // Close button by keyboard.
    await page.keyboard.press("Enter");
    await page.waitForSelector("#plTable", { timeout: 15000 });
    await page.focus('#plansDialog [data-pl="close"]');
    await page.keyboard.press("Enter");
    await sleep(200);
    check(!(await page.evaluate(() => document.getElementById("plansDialog").open)), "keys: the ✕ button closes by keyboard");
    // Not now by keyboard.
    await page.focus('#plUpgrade [data-pl="dismiss"]');
    await page.keyboard.press("Enter");
    await sleep(200);
    const gone = await page.evaluate(() => ({ card: !!document.getElementById("plUpgrade"), active: document.activeElement && (document.activeElement.tagName + "#" + document.activeElement.id + "." + document.activeElement.className) }));
    info("after 'Not now' focus is on " + gone.active);
    check(!gone.card, "keys: 'Not now' removes the card");
    check(!/^BODY/.test(gone.active), "keys: after 'Not now' focus isn't dropped to <body>", gone.active);
    // Settings dialog -> See plans -> Esc: back to Settings.
    await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]");
    await page.waitForSelector('#acctBilling [data-pl="pricing"]', { timeout: 15000 });
    await page.focus('#acctBilling [data-pl="pricing"]');
    await page.keyboard.press("Enter");
    await page.waitForSelector("#plTable", { timeout: 15000 });
    await page.keyboard.press("Escape"); await sleep(200);
    const s2 = await page.evaluate(() => ({ plans: document.getElementById("plansDialog").open, settings: document.getElementById("settingsDialog").open, active: (document.activeElement.textContent || "").trim() }));
    check(!s2.plans && s2.settings && s2.active === "See plans", "keys: from Settings, Esc closes only Plans and focus returns to Settings' 'See plans'", s2);
    // Backdrop click closes.
    await page.keyboard.press("Enter"); await page.waitForSelector("#plTable");
    await page.mouse.click(3, 3); await sleep(200);
    check(!(await page.evaluate(() => document.getElementById("plansDialog").open)), "keys: a click on the backdrop closes the Plans dialog");
    check(errs(log).length === 0 && log.csp.length === 0, "keys: no console errors or CSP violations", errs(log).concat(log.csp).slice(0, 6));
  } finally { await browser.close(); }
}

// ── layout: Plans dialog, card and billing at phone and desktop widths ──
async function layout() {
  const { browser } = await studentBrowser();
  const page = await browser.newPage(); const log = watch(page);
  try {
    for (const [w, h] of [[360, 640], [390, 844], [430, 900], [1280, 800]]) {
      await page.setViewport({ width: w, height: h });
      await page.goto(BASE, { waitUntil: "load" });
      await openExam(page, "neet");
      await setUsage(page, { day: today(), q: 20, mocks: {} });
      await page.click("[data-pf-auto]"); await page.waitForSelector("#plUpgrade", { timeout: 15000 });
      const oc = await L.overflowReport(page);
      check(oc.scrollWidth <= w && oc.offenders.length === 0, `layout ${w}: upgrade card, no horizontal scroll`, { sw: oc.scrollWidth, off: oc.offenders.slice(0, 4) });
      await L.shot(page, `p7r-card-${w}`, false);
      await page.click('#plUpgrade [data-pl="pricing"]');
      await page.waitForSelector("#plTable", { timeout: 15000 });
      await sleep(300);
      const r = await page.evaluate(() => {
        const d = document.getElementById("plansDialog"); const vw = document.documentElement.clientWidth; const dr = d.getBoundingClientRect();
        const out = [...d.querySelectorAll("*")].filter(e => e.getClientRects().length && (e.getBoundingClientRect().right > Math.min(vw, dr.right) + 1 || e.getBoundingClientRect().left < Math.max(0, dr.left) - 1)).map(e => e.tagName + "." + e.className + " " + Math.round(e.getBoundingClientRect().left) + "-" + Math.round(e.getBoundingClientRect().right));
        const clipped = [...d.querySelectorAll("th,td,label,p,h2,h3,button,b,span")].filter(e => e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0 && getComputedStyle(e).overflowX !== "visible").map(e => e.tagName + " '" + e.textContent.slice(0, 30) + "'");
        return { vw, docSW: document.documentElement.scrollWidth, dlgSW: d.scrollWidth, dlgCW: d.clientWidth, dl: Math.round(dr.left), dr: Math.round(dr.right), out: out.slice(0, 5), clipped: clipped.slice(0, 5) };
      });
      check(r.docSW <= w && r.dlgSW <= r.dlgCW + 1 && r.out.length === 0, `layout ${w}: Plans dialog fits (no horizontal scroll, nothing outside)`, r);
      check(r.clipped.length === 0, `layout ${w}: Plans dialog text isn't clipped`, r.clipped);
      await L.shot(page, `p7r-plans-${w}`, false);
      // Scroll to the bottom of the dialog and shoot it too.
      await page.evaluate(() => { const d = document.getElementById("plansDialog"); d.scrollTop = d.scrollHeight; const f = d.querySelector(".settings-form"); if (f) f.scrollTop = f.scrollHeight; });
      await L.shot(page, `p7r-plans-${w}-bottom`, false);
      await page.keyboard.press("Escape");
      // Billing in Settings.
      await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]");
      await page.waitForFunction(() => /Current plan/.test((document.getElementById("acctBilling") || {}).textContent || ""), { timeout: 15000 });
      await page.evaluate(() => document.getElementById("acctBilling").scrollIntoView());
      const b = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, el: [...document.querySelectorAll("#acctBilling *")].filter(e => e.getClientRects().length && e.getBoundingClientRect().right > document.documentElement.clientWidth + 1).length }));
      check(b.sw <= w && b.el === 0, `layout ${w}: Plan and billing fits`, b);
      await L.shot(page, `p7r-billing-${w}`, false);
      await page.evaluate(() => document.getElementById("settingsDialog").close());
      // Checkout page (mock).
      await page.goto(BASE + "checkout.html?plan=exam-monthly&pack=neet&backend=mock", { waitUntil: "load" });
      await page.waitForFunction(() => !document.getElementById("coPay").hidden || document.getElementById("coTitle").textContent !== "Checkout", { timeout: 15000 });
      const co = await L.overflowReport(page);
      check(co.scrollWidth <= w && co.offenders.length === 0, `layout ${w}: checkout fits`, { sw: co.scrollWidth, off: co.offenders.slice(0, 3) });
      await L.shot(page, `p7r-checkout-${w}`, true);
    }
    check(external(log).length === 0, "layout: no request to supabase.co or Razorpay", external(log).slice(0, 3));
    check(errs(log).length === 0 && log.csp.length === 0, "layout: no console errors or CSP violations", errs(log).concat(log.csp).slice(0, 6));
  } finally { await browser.close(); }
}

// ── demo: unlocked, ?paywall=preview/off persistence, checkout says off ──
async function demo() {
  // A demo deployment of this tree on PORT + 1 (tests/lib.js configAsDemo: the mock, never the live
  // project), as tests/payments-test.js demo() builds it: BASE's PRODUCTION profile is live now
  // (DEMO_MODE false), so a demo host name on BASE would reach the real Supabase project.
  const RS = require("./route-server");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-p7rdemo-"));
  fs.cpSync(await RS.build(), dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "config.js"), L.configAsDemo(fs.readFileSync(path.join(dir, "config.js"), "utf8")));
  const DPORT = Number(PORT) + 1;
  const { server } = await RS.start({ port: DPORT, dir });
  const pptr = L.requireTool("puppeteer-core");
  const browser = await pptr.launch({ executablePath: L.CHROME, headless: true, userDataDir: fs.mkdtempSync(path.join(os.tmpdir(), "satprep-prof-")),
    args: ["--no-first-run", "--host-resolver-rules=MAP demo.examstdy.test 127.0.0.1"], defaultViewport: { width: 1280, height: 900 } });
  await L.guardDownloads(browser); // downloads into a temp folder, never ~/Downloads
  const U = `http://demo.examstdy.test:${DPORT}/`;
  try {
    const page = await browser.newPage(); const log = watch(page); page._dialogAction = "accept";
    // JEE Main and NEET are paused on the scholarship-only site: the test switch offers them.
    await page.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { paused: false }); });
    await page.goto(U + "privacy.html", { waitUntil: "load" });
    await page.evaluate(() => localStorage.setItem("satprep:account", JSON.stringify({ id: "x", email: "autologin@example.test" })));
    await page.goto(U, { waitUntil: "load" });
    await openExam(page, "jee-main");
    const f = await page.evaluate(() => PLANS.flags());
    // Compliance F15: PRODUCTION has FEATURES.plans false until prices are set.
    check(f.demo && !f.plans && !f.paywall && !f.preview, "demo: demo, plans off (PRODUCTION until prices are set), paywall off", f);
    await setUsage(page, { day: today(), q: 99, mocks: { "jee-main": { month: today().slice(0, 7), n: 3 } } });
    await startSet(page, "5"); await waitQuizOrCard(page);
    check(await qLen(page) === 5 && !(await card(page)), "demo: a full set past the cap (JEE Main)");
    await playPf(page);
    check((await usage(page)).q === 99, "demo: nothing counted", await usage(page));
    await page.click("#pfHome");
    await page.click("[data-mk-open]");
    await page.waitForFunction(() => !document.getElementById("mkIntro").hidden || document.getElementById("plUpgrade"), { timeout: 20000 });
    check(await page.evaluate(() => !document.getElementById("mkIntro").hidden), "demo: mock past the cap opens");
    await page.goto(U, { waitUntil: "load" });
    await openExam(page, "neet");
    await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]");
    await sleep(800);
    check(await page.evaluate(() => document.getElementById("acctBilling").hidden), "demo: no Plan and billing section (Plans off in PRODUCTION)");
    await page.evaluate(() => document.getElementById("settingsDialog").close());
    // Compliance N6: with Plans off (PRODUCTION), ?paywall=preview does nothing.
    await page.goto(U + "?paywall=preview", { waitUntil: "load" });
    await openExam(page, "neet");
    await setUsage(page, { day: today(), q: 20, mocks: {} });
    check(!(await page.evaluate(() => PLANS.flags().paywall)), "preview: no effect while FEATURES.plans is false (N6)");
    await startSet(page, "5"); await waitQuizOrCard(page);
    check(!(await card(page)) && await qLen(page) === 5, "preview with Plans off: no upgrade card, a full set");
    await page.goto(U + "?paywall=off", { waitUntil: "load" });
    // The rest of the preview with Plans on (as once prices are set): a test hook turns plans on in this tab.
    await page.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { features: { plans: true } }); });
    // Preview persistence.
    await page.goto(U + "?paywall=preview", { waitUntil: "load" });
    await page.waitForFunction(() => window.PLANS, { timeout: 20000 });
    const url1 = page.url();
    await page.goto(U, { waitUntil: "load" });
    await page.waitForFunction(() => window.PLANS, { timeout: 20000 });
    const p1 = await page.evaluate(() => PLANS.flags().paywall);
    await page.reload({ waitUntil: "load" }); await page.waitForFunction(() => window.PLANS);
    const p2 = await page.evaluate(() => PLANS.flags().paywall);
    check(p1 && p2, "preview: stays on in this tab across navigation and reload", { p1, p2, url1 });
    const page2 = await browser.newPage(); watch(page2);
    await page2.goto(U, { waitUntil: "load" }); await page2.waitForFunction(() => window.PLANS, { timeout: 20000 });
    check(!(await page2.evaluate(() => PLANS.flags().paywall)), "preview: a new tab isn't in preview (tab only)");
    await page2.close();
    await openExam(page, "neet");
    await setUsage(page, { day: today(), q: 20, mocks: {} });
    await page.click("[data-pf-auto]"); await page.waitForSelector("#plUpgrade", { timeout: 15000 });
    const c = await card(page);
    info("demo preview card: " + c.text.replace(/\n+/g, " | "));
    await page.click('#plUpgrade [data-pl="pricing"]'); await page.waitForSelector("#plBuy", { timeout: 15000 });
    const note = await page.$eval("#plBuy", e => e.innerText);
    check(/Demo: payments are off/.test(note), "demo preview: the buy form says payments are off", note.slice(-160));
    await page.click("#plBuyGo");
    await page.waitForFunction(() => !document.getElementById("plError").hidden, { timeout: 5000 });
    check(/Payments are off in this demo/.test(await page.$eval("#plError", e => e.textContent)) && !/checkout/.test(page.url()), "demo preview: Continue doesn't leave for checkout");
    await page.keyboard.press("Escape");
    await page.goto(U + "?paywall=off", { waitUntil: "load" }); await page.waitForFunction(() => window.PLANS);
    await page.goto(U, { waitUntil: "load" }); await page.waitForFunction(() => window.PLANS);
    check(!(await page.evaluate(() => PLANS.flags().paywall)), "preview: ?paywall=off ends it, and it stays off after navigating");
    // ?paywall=preview in an exam path.
    await page.goto(U + "neet/?paywall=preview", { waitUntil: "load" }); await page.waitForFunction(() => window.PLANS, { timeout: 20000 });
    check(await page.evaluate(() => PLANS.flags().paywall), "preview: works on an exam path (/neet/?paywall=preview)");
    await page.goto(U + "?paywall=off", { waitUntil: "load" });
    // Checkout in demo.
    for (const q of ["plan=exam-yearly&pack=neet", "plan=all-monthly", "", "plan=bogus"]) {
      await page.goto(U + "checkout.html?" + q, { waitUntil: "load" });
      await page.waitForFunction(() => document.getElementById("coText").textContent !== "Loading…", { timeout: 15000 });
      const co = await page.evaluate(() => ({ title: document.getElementById("coTitle").textContent, text: document.getElementById("coText").textContent, pay: !document.getElementById("coPay").hidden, rz: !!document.querySelector('script[src*="razorpay"]'), back: document.getElementById("coBack").getAttribute("href") }));
      check(/off in this demo/.test(co.title) && !co.pay && !co.rz, `demo checkout (${q || "no query"}): payments off, no pay button, no Razorpay`, co);
    }
    await page.setViewport({ width: 360, height: 640 });
    await L.shot(page, "p7r-demo-checkout-360", true);
    check(external(log).length === 0, "demo: no request to supabase.co or Razorpay", external(log).slice(0, 3));
    check(errs(log).length === 0 && log.csp.length === 0, "demo: no console errors or CSP violations", errs(log).concat(log.csp).slice(0, 6));
  } finally { await browser.close(); server.close(); }
}

// ── parent: the parent page's plan lines ──
async function parent() {
  const { browser } = await L.launch({ exam: null, autologin: false, viewport: { width: 1280, height: 900 } });
  const np = browser.newPage.bind(browser);
  browser.newPage = async () => { const p = await np(); await p.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = { backend: "mock", persist: true, paused: false, legacyMinorRules: true, features: { plans: true, paywall: true, firstVisit: true } }; }); return p; };
  const page = await browser.newPage(); const log = watch(page); page._dialogAction = "accept";
  try {
    await page.goto(BASE + "privacy.html", { waitUntil: "load" });
    await page.goto(BASE, { waitUntil: "load" });
    await page.waitForFunction(() => window.SATPREP_BACKEND && window.SATPREP_ACCOUNT && window.PLANS_CORE, { timeout: 20000 });
    await page.evaluate(async (Y) => {
      const be = SATPREP_BACKEND.create(); await be.init();
      const confirm = async (email) => { const m = (await be.outbox()).find(x => x.to === email && x.links && x.links.length); const u = new URL(m.links[0].url); await be.handleAuthLink(u.searchParams.get("mocklink"), u.searchParams.get("token")); };
      await be.signOut().catch(() => null);
      await be.signUpParent({ email: "r2-parent@example.com", password: "parent-pass-1", birthYear: Y - 42, country: "IN" });
      await confirm("r2-parent@example.com");
      await be.signInWithPassword({ email: "r2-parent@example.com", password: "parent-pass-1" }).catch(() => null);
      // The family picker: a parent PIN, then a child is a name and a PIN (no birth year).
      await be.setParentPin({ pin: "3691" });   // PPIN
      const kid = (name, exams, pin) => be.addChild({ name, exams, pin, noticeVersion: CONSENT.CONSENT_NOTICE_VERSION, ageBand: "13-17" });
      const a = await kid("Meera Rao", ["neet"], "1357");
      const b = await kid("Kabir", ["jee-main"], "2468");
      await kid("Zoya", ["upsc-pre"], "9753");
      const o1 = await be.createOrder({ plan: "exam-yearly", pack: "neet", child: a.userId }); await be.mockPayOrder(o1.order_id, true);
      const o2 = await be.createOrder({ plan: "exam-monthly", pack: "jee-main", child: b.userId }); await be.mockPayOrder(o2.subscription_id || o2.order_id, true);
    }, Y);
    await page.goto(BASE, { waitUntil: "load" });
    await parentPage(page);
    await sleep(500);
    const lines = await page.$$eval(".ph-plan", els => els.map(e => ({ text: e.innerText.replace(/\s+/g, " "), btn: (e.querySelector("button") || {}).textContent, html: e.innerHTML })));
    lines.forEach(l => info("plan line: " + l.text));
    check(lines.length === 3, "parent: a plan line for each of three children", lines.length);
    check(lines.some(l => /Plan: One exam, yearly · NEET-UG · until \d+ \w+ \d{4}/.test(l.text) && l.btn === "Plans"), "parent: yearly NEET line with its end date and a 'Plans' button", lines.map(l => l.text));
    check(lines.some(l => /Plan: One exam, monthly · JEE Main · renews \d+ \w+ \d{4}/.test(l.text)), "parent: monthly JEE Main line says 'renews <date>'", lines.map(l => l.text));
    check(lines.some(l => /^Plan: Free/.test(l.text) && l.btn === "Choose a plan"), "parent: a child with no plan: 'Plan: Free' and 'Choose a plan'", lines.map(l => l.text));
    const names = await page.$$eval('.ph-plan [data-pl="pricing"]', els => els.map(e => e.dataset.childName));
    check(names.includes("Meera Rao"), "parent: a child name with markup is kept as text in the button data", names);
    const bill = await page.waitForFunction(() => /Plan and billing/.test((document.getElementById("acctBilling") || {}).textContent || "") && /pay_mock/.test(document.getElementById("acctBilling").textContent), { timeout: 15000 }).then(() => page.$eval("#acctBilling", e => ({ text: e.innerText, cancel: e.querySelectorAll('[data-pl="cancel"]').length, seePlans: !!e.querySelector('[data-pl="pricing"]') })));
    info("parent billing: " + bill.text.replace(/\n+/g, " | "));
    check(bill.cancel === 1 && !bill.seePlans && (bill.text.match(/pay_mock/g) || []).length === 2, "parent billing: two payments, one Cancel for the monthly plan, no 'See plans' of their own", bill);
    // Open for the child with markup in the name.
    const btn = await page.$$('.ph-plan [data-pl="pricing"]');
    for (const b of btn) { const nm = await b.evaluate(e => e.dataset.childName); if (/Meera/.test(nm)) { await b.click(); break; } }
    await page.waitForSelector("#plBuy", { timeout: 15000 });
    const t = await page.evaluate(() => ({ title: document.getElementById("plansTitle").textContent, bTags: document.querySelectorAll("#plansDialog b.injected, #plansTitle b").length }));
    check(/Plans for Meera Rao/.test(t.title) && t.bTags === 0, "parent: the dialog title shows the child's name as text (escaped)", t);
    await page.keyboard.press("Escape");
    for (const w of [360, 1280]) {
      await page.setViewport({ width: w, height: w === 360 ? 640 : 800 });
      await sleep(300);
      const o = await L.overflowReport(page);
      check(o.scrollWidth <= w && o.offenders.length === 0, `parent page ${w}: no horizontal scroll`, { sw: o.scrollWidth, off: o.offenders.slice(0, 3) });
      await page.evaluate(() => document.querySelector(".ph-plan").scrollIntoView({ block: "center" }));
      await L.shot(page, `p7r-parent-${w}`, false);
    }
    // Cancel from the parent page: the Cancel on the child's plan line (compliance F1; tester bug 1).
    const lineCancel = await page.$('.ph-plan [data-pl="cancel"]');
    check(!!lineCancel, "parent: the monthly plan's line has a Cancel button");
    if (lineCancel) {
      await lineCancel.click();
      await page.waitForFunction(() => !document.querySelector('.ph-plan [data-pl="cancel"]') && /won't renew/.test((document.getElementById("plCancelNote") || {}).textContent || ""), { timeout: 15000 });
      check(true, "parent: cancelling from the child's line works; the billing note says it won't renew");
    } else {
      const api = await page.evaluate(async () => {
        const be = SATPREP_ACCOUNT.backend; const pays = await be.loadPayments(); const sub = (pays.find(x => x.rzp_subscription_id) || {}).rzp_subscription_id;
        try { await be.cancelSubscription(sub); return { sub, ok: true }; } catch (e) { return { sub, ok: false, e: e.code + " " + e.message }; }
      });
      info("no Cancel button on the parent page; API cancel by the parent: " + JSON.stringify(api));
      check(false, "parent billing: a Cancel button for the monthly plan bought for a child (the API allows the payer to cancel)", api);
    }
    await page.reload({ waitUntil: "load" });
    await parentPage(page); await sleep(500);
    const after = await page.$$eval(".ph-plan", els => els.map(e => e.innerText.replace(/\s+/g, " ")));
    info("after cancel: " + after.join(" || "));
    check(after.some(l => /JEE Main · until/.test(l)), "parent: after cancelling, the monthly line says 'until', not 'renews'", after);
    check(external(log).length === 0, "parent: no request to supabase.co or Razorpay", external(log).slice(0, 3));
    check(errs(log).length === 0 && log.csp.length === 0, "parent: no console errors or CSP violations", errs(log).concat(log.csp).slice(0, 6));
  } finally { await browser.close(); }
}

// ── signout: what happens to the free tier's count across sign-out and sign-in ──
async function signout() {
  const { browser } = await studentBrowser();
  const page = await browser.newPage(); const log = watch(page); page._dialogAction = "accept";
  try {
    await page.goto(BASE, { waitUntil: "load" });
    await openExam(page, "neet");
    await setUsage(page, { day: today(), q: 20, mocks: { neet: { month: today().slice(0, 7), n: 1 } } });
    await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]");
    await page.waitForSelector("#acctSignOut", { visible: true, timeout: 15000 });
    await page.click("#acctSignOut");
    await sleep(2500);
    const afterOut = await usage(page);
    await page.goto(BASE, { waitUntil: "load" });
    await openExam(page, "neet");
    const afterIn = await usage(page);
    await startSet(page, "10"); await waitQuizOrCard(page);
    const n = await qLen(page);
    info("usage after sign-out: " + JSON.stringify(afterOut) + "; after signing in again: " + JSON.stringify(afterIn) + "; set length " + n);
    check(n === 0 || !!(await card(page)), "signout: signing out and in again keeps today's used free questions (cap still reached)", { afterOut, afterIn, n });
    check(errs(log).length === 0, "signout: no console errors", errs(log).slice(0, 4));
  } finally { await browser.close(); }
}

(async () => {
  const fns = { signout, gate, edges, again, wording, keys, layout, demo, parent };
  for (const p of PARTS) {
    console.log("== " + p);
    try { await fns[p](); } catch (e) { check(false, p + ": threw " + (e && e.message || e)); }
  }
  const allExt = logs.flatMap(external);
  info("requests to supabase.co/razorpay across all pages: " + allExt.length);
  process.exit(L.summary() ? 1 : 0);
})();
