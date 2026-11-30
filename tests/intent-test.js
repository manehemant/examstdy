#!/usr/bin/env node
/*
 * Sign-in intent (core/intent.js, owner-approved flow 2026-11-21): every route
 * to sign-in or sign-up comes back to what the visitor was doing.
 *
 *   node tests/intent-test.js
 *
 * A Render-like build (tests/route-server.js) on 127.0.0.1:INTENT_PORT
 * (default 5781), the in-browser mock backend, no test autologin. Each
 * scenario starts in a fresh browser:
 *   olympiad   search "Olympiad", Request, "Sign in", sign up; the confirmation
 *              link opens in a NEW TAB (the confirm-email round trip): the
 *              picker with "Olympiad" in the search and the done card, the
 *              request sent with notify (myExamRequests), no exam enrolled
 *   upsc       /upsc-pre/, Sign up free, confirm: the UPSC workspace, UPSC active
 *   home       a plain sign-up from the home page: the picker, not SAT
 *   signin     a password sign-in from /neet/'s sign-in button: NEET opens and is active
 *   mock       /jee-main/, "Start a mock test", sign up: JEE Main's mock start screen
 *   default    an existing account whose active exam is SAT only from the old
 *              silent default (no SAT activity) gets the picker on its next
 *              sign-in; one with SAT activity keeps SAT
 *   unit       core/intent.js: expiry, the email-tied copy, malformed intents
 */
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const { check, info, sleep } = L;

const PORT = Number(process.env.INTENT_PORT || 5781);
const BASE = "http://127.0.0.1:" + PORT + "/";
const year = new Date().getFullYear();
const PASS = "intent-pass-1";

// ── Helpers (as tests/onboarding-test.js) ──
const waitPanel = (page, name, timeout = 20000) => page.waitForFunction((n) => {
  const auth = document.getElementById("authScreen");
  if (!auth) return false;
  if (n === "app") return auth.hidden && !document.getElementById("appMain").hidden && typeof showScreen === "function" && !!self.WORKSPACE;
  const p = document.querySelector(`#authScreen [data-panel="${n}"]`);
  return !auth.hidden && p && !p.hidden;
}, { timeout }, name).then(() => true).catch(() => false);
const fill = async (page, panel, values) => {
  for (const [name, v] of Object.entries(values)) {
    await page.$eval(`[data-panel="${panel}"] [name="${name}"]`, (el, val) => {
      if (el.type === "checkbox") el.checked = val === "true"; else el.value = val;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }, String(v));
  }
};
const submit = (page, panel) => page.click(`[data-panel="${panel}"] button[type=submit]`);
async function mailLink(page, to) {
  for (let i = 0; i < 40; i++) {
    const mails = await page.evaluate(() => SATPREP_ACCOUNT.backend.outbox()).catch(() => []);
    const m = mails.find(x => x.to === to && /Confirm your/.test(x.subject));
    if (m) return m.links[0].url;
    await sleep(150);
  }
  return null;
}
// From the age panel: an adult in India, their own sign-up, the confirmation
// link (in this tab, or in a new one). Resolves to the page the app opened in.
async function signUp(browser, page, email, { newTab = false } = {}) {
  check(await waitPanel(page, "signup"), `${email}: the sign-up form`);
  // One step (landing release, 2026-11-29): email and password only.
  await fill(page, "signup", { email, password: PASS });
  await submit(page, "signup");
  check(await waitPanel(page, "check-email"), `${email}: "check your email"`);
  const url = await mailLink(page, email);
  check(!!url, `${email}: the confirmation email (mock outbox)`);
  let p = page;
  if (newTab) { p = await browser.newPage(); p._log = L.instrument(p); }
  await p.goto(url, { waitUntil: "load" });
  check(await waitPanel(p, "app", 30000), `${email}: signed in, the app opens${newTab ? " (in a new tab)" : ""}`);
  await sleep(800);
  return p;
}
const enrol = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("xp.pf.enrol") || "{}"));
const where = (page) => page.evaluate(() => ({ ws: WORKSPACE.current(), picker: !document.getElementById("examPicker").hidden, home: !document.getElementById("examHome").hidden,
  attr: document.body.dataset.workspace || null, path: location.pathname, title: (document.getElementById("pickerTitle") || {}).textContent }));
async function fresh() {
  const { browser } = await L.launch({ autologin: false, exam: null, viewport: { width: 1280, height: 900 } });
  const page = await browser.newPage();
  page._log = L.instrument(page);
  page._dialogAction = "accept";
  return { browser, page };
}
const errs = (page) => page._log.errors.concat(page._log.console.filter(c => /^error/.test(c) && !/favicon|mock email/.test(c)));

// Signs out (the page reloads) and waits for the visitor's page.
async function signOut(page) {
  await Promise.all([page.waitForNavigation({ waitUntil: "load", timeout: 30000 }), page.evaluate(() => document.getElementById("acctSignOut").click())]);
  await page.waitForFunction(() => { const a = document.getElementById("authScreen"); return !!a && (!a.hidden || document.body.dataset.guest === "1"); }, { timeout: 30000 });
  await sleep(500);
}

const scenarios = {};

scenarios.olympiad = async () => {
  const { browser, page } = await fresh();
  try {
    await page.goto(BASE, { waitUntil: "load" });
    await L.waitScreen(page, "examPicker");
    await page.focus("#examSearch");
    await page.keyboard.type("Olympiad");
    await page.waitForSelector("#examBuildGo", { timeout: 10000 });
    await page.click("#examBuildGo");
    await page.waitForSelector("#examBuildDone .xb-signin", { timeout: 10000 });
    await page.click("#examBuildDone .xb-signin");
    check(await waitPanel(page, "signin"), "olympiad: \"Sign in\" on the done card opens sign-in");
    const saved = await page.evaluate(() => EXAMSTDY_INTENT.peek());
    check(saved && saved.kind === "request" && /olympiad/i.test(saved.name) && saved.query === "Olympiad" && saved.notify === true, "olympiad: the request intent is saved (notify: true)", saved);
    // New here: sign up instead (the intent is the same).
    await page.evaluate(() => SATPREP_GUEST.signUp());
    const p = await signUp(browser, page, "olympiad@example.com", { newTab: true });
    await p.waitForSelector("#examBuildDone", { timeout: 15000 });
    await sleep(500);
    const w = await where(p);
    const card = await p.$eval("#examBuildDone", el => el.textContent);
    const search = await p.$eval("#examSearch", el => el.value);
    const reqs = await p.evaluate(() => SATPREP_ACCOUNT.backend.myExamRequests());
    const e = await enrol(p);
    check(w.picker && !w.ws && search === "Olympiad", "olympiad: after the confirm round trip (new tab) the picker shows with the search \"Olympiad\"", { w, search });
    check(/Request received\./.test(card) && /we'll email you once when it's ready/i.test(card), "olympiad: the done card: \"Request received.\" and \"we'll email you once when it's ready\"", card);
    check(Array.isArray(reqs) && reqs.some(r => /olympiad/i.test(r.name || r.request_name || JSON.stringify(r))), "olympiad: the request is on the account with an email waiting (notify)", reqs);
    check(!e.activeExam && !(e.exams || []).length, "olympiad: no exam enrolled (no active exam, My exams empty)", e);
    check(await p.evaluate(() => !localStorage.getItem("examstdy.intent") && !sessionStorage.getItem("examstdy.intent")), "olympiad: the intent is used once (gone from both stores)");
    check(errs(p).length === 0, "olympiad: no console errors", errs(p));
  } finally { await browser.close(); }
};

scenarios.upsc = async () => {
  const { browser, page } = await fresh();
  try {
    await page.goto(BASE + "upsc-pre/", { waitUntil: "load" });
    // UPSC's signed-out page is the landing (core/landing.js): its sticky bar's Sign up free.
    await page.waitForSelector('#lpSticky [data-guest-act="signup"]', { timeout: 30000 });
    await page.click('#lpSticky [data-guest-act="signup"]');
    const p = await signUp(browser, page, "upsc@example.com");
    // The landing's buttons carry the question on show (core/landing.js): it opens in its one-question set.
    await p.waitForFunction(() => WORKSPACE.current() === "upsc-pre" && (!document.getElementById("examHome").hidden || (window.RUNNER && RUNNER.state() && RUNNER.state().spec.link)), { timeout: 20000 }).catch(() => {});
    const w = await where(p), e = await enrol(p);
    const link = await p.evaluate(() => !!(window.RUNNER && RUNNER.state() && RUNNER.state().spec.link && !document.getElementById("pfQuiz").hidden));
    check(w.ws === "upsc-pre" && (w.home || link) && w.path === "/upsc-pre/" && e.activeExam === "upsc-pre" && (e.exams || []).includes("upsc-pre"), "upsc: after signing up from /upsc-pre/'s landing, UPSC opens (on the landing's question) and UPSC is the active exam", { w, e, link });
    check(errs(p).length === 0, "upsc: no console errors", errs(p));
  } finally { await browser.close(); }
};

scenarios.home = async () => {
  const { browser, page } = await fresh();
  try {
    await page.goto(BASE, { waitUntil: "load" });
    await L.waitScreen(page, "examPicker");
    await L.clickVisible(page, '#examPicker [data-guest-act="signup"]');
    const p = await signUp(browser, page, "home@example.com", { newTab: true });
    await L.waitScreen(p, "examPicker").catch(() => {});
    const w = await where(p), e = await enrol(p);
    check(w.picker && !w.ws && w.attr === "picker" && w.title === "Which exam are you preparing for?" && !e.activeExam, "home: a plain sign-up from the home page lands on the picker (\"Which exam are you preparing for?\"), not PSAT/SAT", { w, e });
    check(errs(p).length === 0, "home: no console errors", errs(p));
  } finally { await browser.close(); }
};

scenarios.signin = async () => {
  const { browser, page } = await fresh();
  try {
    // An account, made and signed out first.
    await page.goto(BASE, { waitUntil: "load" });
    await L.waitScreen(page, "examPicker");
    await L.clickVisible(page, '#examPicker [data-guest-act="signup"]');
    await signUp(browser, page, "signin@example.com");
    await signOut(page);
    // A visitor again: /neet/'s Sign in.
    await page.goto(BASE + "neet/", { waitUntil: "load" });
    await page.waitForSelector('#pfGuest [data-guest-act="signin"]', { timeout: 30000 });
    await page.click('#pfGuest [data-guest-act="signin"]');
    check(await waitPanel(page, "signin"), "signin: /neet/'s Sign in opens sign-in");
    await fill(page, "signin", { email: "signin@example.com", password: PASS });
    await submit(page, "signin");
    check(await waitPanel(page, "app", 30000), "signin: password sign-in opens the app");
    await page.waitForFunction(() => WORKSPACE.current() === "neet", { timeout: 20000 }).catch(() => {});
    const w = await where(page), e = await enrol(page);
    check(w.ws === "neet" && w.home && e.activeExam === "neet", "signin: password sign-in with an exam intent opens that exam (NEET) and makes it active", { w, e });
    // Returning sign-in with no intent: the last-used exam.
    await signOut(page);
    await page.goto(BASE, { waitUntil: "load" });
    await L.waitScreen(page, "examPicker");
    await L.clickVisible(page, '#examPicker [data-guest-act="signin"]');
    await waitPanel(page, "signin");
    await fill(page, "signin", { email: "signin@example.com", password: PASS });
    await submit(page, "signin");
    await waitPanel(page, "app", 30000);
    await page.waitForFunction(() => WORKSPACE.current() === "neet", { timeout: 20000 }).catch(() => {});
    check((await where(page)).ws === "neet", "signin: a returning sign-in from the home page (no intent) opens the last-used exam", await where(page));
    check(errs(page).length === 0, "signin: no console errors", errs(page));
  } finally { await browser.close(); }
};

scenarios.mock = async () => {
  const { browser, page } = await fresh();
  try {
    await page.goto(BASE + "jee-main/", { waitUntil: "load" });
    await page.waitForSelector("#pfGuestMock", { timeout: 30000 });
    await page.click("#pfGuestMock");
    const p = await signUp(browser, page, "mock@example.com");
    await p.waitForFunction(() => { const i = document.getElementById("mkIntro"); return i && !i.hidden && self.MOCK && MOCK.intro(); }, { timeout: 30000 }).catch(() => {});
    const m = await p.evaluate(() => ({ intro: !document.getElementById("mkIntro").hidden, pack: self.MOCK && MOCK.pack() && MOCK.pack().id, ws: WORKSPACE.current(), active: JSON.parse(localStorage.getItem("xp.pf.enrol") || "{}").activeExam }));
    check(m.intro && m.pack === "jee-main" && m.ws === "jee-main" && m.active === "jee-main", "mock: \"Start a mock test\" then sign-up opens JEE Main at the mock start screen", m);
    check(errs(p).length === 0, "mock: no console errors", errs(p));
  } finally { await browser.close(); }
};

scenarios.default = async () => {
  const { browser, page } = await fresh();
  try {
    await page.goto(BASE, { waitUntil: "load" });
    await L.waitScreen(page, "examPicker");
    await L.clickVisible(page, '#examPicker [data-guest-act="signup"]');
    await signUp(browser, page, "default@example.com");
    const uid = await page.evaluate(() => SATPREP_ACCOUNT.user().id);
    // As an account from before: SAT stored silently, never practised, not checked on this device yet.
    const silent = async (activity) => {
      await page.evaluate((u, act) => {
        const e = JSON.parse(localStorage.getItem("xp.pf.enrol") || "{}");
        e.activeExam = "sat";
        localStorage.setItem("xp.pf.enrol", JSON.stringify(e));
        if (act) localStorage.setItem("sat-prep-scores", JSON.stringify({ "2026-11-20": { reading: { correct: 3, total: 5 } } }));
        localStorage.removeItem("satprep:sat-default-checked:" + u);
      }, uid, activity);
      await sleep(1500); // the sync engine sends it
      await page.reload({ waitUntil: "load" });
      await waitPanel(page, "app", 30000);
      await sleep(1200);
    };
    await silent(false);
    let w = await where(page), e = await enrol(page);
    check(w.picker && !w.ws && !e.activeExam, "default: an account whose SAT is only the old silent default (no SAT activity) gets the picker on its next sign-in", { w, e });
    await page.reload({ waitUntil: "load" });
    await waitPanel(page, "app", 30000);
    await sleep(800);
    check((await where(page)).picker, "default: and keeps getting it (no SAT came back)");
    await silent(true);
    w = await where(page); e = await enrol(page);
    check(w.ws === "sat" && !w.picker && e.activeExam === "sat", "default: an account with SAT activity keeps SAT", { w, e });
    check(errs(page).length === 0, "default: no console errors", errs(page));
  } finally { await browser.close(); }
};

scenarios.unit = async () => {
  const { browser, page } = await fresh();
  try {
    await page.goto(BASE + "privacy.html", { waitUntil: "load" });
    await page.addScriptTag({ url: BASE + "core/intent.js" });
    const r = await page.evaluate(() => {
      const I = EXAMSTDY_INTENT, out = {};
      I.clear();
      out.bad = [I.save({ kind: "exam", id: "../x" }), I.save({ kind: "request", name: "  " }), I.save({ kind: "nope" })].every(x => x === null) && I.peek() === null;
      I.save({ kind: "exam", id: "neet", mode: "mock" });
      out.peek = I.peek();
      I.forEmail("A@Example.com");
      sessionStorage.removeItem(I.KEY);                 // a new tab
      out.other = I.take("b@example.com");              // another person: nothing
      I.save({ kind: "exam", id: "neet" }); I.forEmail("a@example.com"); sessionStorage.removeItem(I.KEY);
      out.mine = I.take("a@example.com");
      out.once = I.take("a@example.com");
      sessionStorage.setItem(I.KEY, JSON.stringify({ kind: "exam", id: "neet", at: Date.now() - I.TTL_MS - 1000 }));
      out.old = I.take("a@example.com");
      return out;
    });
    check(r.bad, "unit: malformed intents aren't saved");
    check(r.peek && r.peek.id === "neet" && r.peek.mode === "mock", "unit: an exam intent with its mode", r.peek);
    check(r.other === null && r.mine && r.mine.id === "neet" && r.once === null && r.old === null,
      "unit: the email-tied copy goes only to that email, once; an expired intent is dropped", r);
  } finally { await browser.close(); }
};

(async () => {
  const RS = require("./route-server");
  const { server } = await RS.start({ port: PORT });
  const want = process.argv.slice(2);
  for (const [name, fn] of Object.entries(scenarios)) {
    if (want.length && !want.includes(name)) continue;
    console.log("== " + name);
    try { await fn(); } catch (e) { check(false, name + " scenario ran to the end", String(e && e.stack || e).split("\n").slice(0, 3).join(" | ")); }
  }
  server.close();
  process.exit(L.summary() ? 1 : 0);
})();
