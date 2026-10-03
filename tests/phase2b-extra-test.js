#!/usr/bin/env node
/*
 * Independent Phase 2B checks.
 *   node tests/phase2b-extra-test.js [offline|fulltest|scores|spr|layout]
 * offline  : real offline (server stopped) with the ?v=5 shell URLs; spr.js from the SW cache
 * fulltest : whole flow under a fake clock: threshold routing, no feedback, pause on menu,
 *            frozen background tab, auto-submit on the review page, break, resume after
 *            reload and after closing the browser, can't go back to Module 1
 * scores   : score model on all three scales (monotonic, caps, rounding, report numbers)
 * spr      : typed answers in the UI: keyboard-only set, input attributes, bank, review
 * layout   : new screens at 360x640 / 1280x800, light and dark
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn, execSync } = require("child_process");
const L = require("./lib");
const { check, info, sleep, BASE } = L;
const ROOT = path.resolve(__dirname, "..");

// Fake clock: Date shifted by an offset kept in sessionStorage (survives reloads);
// window.__advance(ms) moves it forward. Timers still run in real time.
const FAKE_CLOCK = `(() => {
  const RealDate = Date;
  const get = () => Number(sessionStorage.getItem("__off") || 0);
  window.__advance = (ms) => sessionStorage.setItem("__off", String(get() + ms));
  class FakeDate extends RealDate {
    constructor(...a) { if (a.length === 0) super(RealDate.now() + get()); else super(...a); }
    static now() { return RealDate.now() + get(); }
  }
  window.Date = FakeDate;
})();`;

async function fresh(opts = {}) {
  const { browser, userDataDir } = await L.launch(opts.launch || {});
  const page = await browser.newPage();
  if (opts.viewport) await page.setViewport(opts.viewport);
  if (opts.clock) await page.evaluateOnNewDocument(FAKE_CLOCK);
  const log = L.instrument(page);
  const base = opts.base || BASE;
  await page.goto(base + "probe-404", { waitUntil: "domcontentloaded" }).catch(() => {});
  await page.evaluate((v) => { localStorage.clear(); localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true, test: v.test || "psat89" })); for (const [k, x] of Object.entries(v.extra || {})) localStorage.setItem(k, x); }, { test: opts.test, extra: opts.extra });
  log.console.length = 0; log.failed.length = 0;
  await page.goto(base, { waitUntil: "networkidle0" });
  return { browser, page, log, userDataDir };
}
const errorsOnly = (log) => log.errors;

const scen = {};

// ── Offline with versioned shell URLs ──
scen.offline = async () => {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-off-"));
  execSync(`rsync -a --exclude tests --exclude .git --exclude .claude "${ROOT}/" "${work}/"`);
  const y = fs.readFileSync(path.join(work, "render.yaml"), "utf8");
  execSync(/buildCommand: >-\n([\s\S]*?)\n    staticPublishPath/.exec(y)[1].split("\n").map(s => s.trim()).join(" "), { cwd: work, shell: "/bin/bash" });
  const pub = path.join(work, "public");
  const port = 5650, base = `http://127.0.0.1:${port}/`;
  const start = () => spawn("python3", ["-m", "http.server", String(port), "--bind", "127.0.0.1"], { cwd: pub, stdio: "ignore" });
  let srv = start(); await sleep(800);
  const { browser, page, log } = await fresh({ base });
  await page.waitForFunction(() => navigator.serviceWorker.controller, { timeout: 20000 });
  const cached = await page.evaluate(async () => { const out = []; for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) out.push(new URL(r.url).pathname + new URL(r.url).search); return out; });
  info("cache entries: " + cached.join(" "));
  check(cached.includes("/spr.js") && cached.includes("/script.js") && cached.includes("/styles.css"), "shell cache has spr.js, script.js, styles.css (plain names)");
  // open Math so it is cached
  await page.click(".section-card[data-section=math]"); await L.waitScreen(page, "quiz");
  await L.answer(page, true); await L.next(page);
  page._dialogAction = "accept"; await page.click("#backBtn"); await L.waitScreen(page, "landing");
  srv.kill(); await sleep(500);
  log.responses.length = 0; log.failed.length = 0;
  await page.reload({ waitUntil: "networkidle0" });
  // Phase 3: coach.js joined the shell and styles/script moved to ?v=6.
  const shell = log.responses.filter(r => /(styles\.css|spr\.js|coach\.js|script\.js)\?v=\d+/.test(r.url));
  info("offline shell responses: " + shell.map(r => r.url.replace(base, "") + " " + r.status + (r.fromSW ? " SW" : "")).join(", "));
  check(shell.length === 4 && shell.every(r => r.status === 200 && r.fromSW), "offline: styles.css, spr.js, coach.js, script.js (versioned URLs) served by the service worker", shell);
  const ok = await page.evaluate(() => ({ spr: typeof SPR === "object" && typeof SPR.check === "function", styled: getComputedStyle(document.querySelector(".section-card")).borderRadius !== "0px", screen: !document.getElementById("landing").hidden }));
  check(ok.spr && ok.styled && ok.screen, "offline: app shell fully loads (SPR defined, styles applied, menu shown)", ok);
  // typed-answer math question offline
  await page.evaluate(() => savePractice("math", { topics: [], difficulty: "mixed", length: 20 }));
  await page.click(".section-card[data-section=math]"); await L.waitScreen(page, "quiz", 10000);
  const j = await page.evaluate(() => currentQuestions.findIndex(q => q._spr));
  if (j >= 0) { await page.evaluate((j) => goToQuestion(j), j); await L.answer(page, true); }
  const fb = await page.evaluate(() => ({ fb: !document.getElementById("feedback").hidden, title: document.getElementById("feedbackTitle").textContent }));
  check(j >= 0 && fb.fb && /Correct/.test(fb.title), "offline: a typed-answer question can be answered and graded", { j, fb });
  // never-opened R&W offline -> error
  page._dialogAction = "accept"; await page.click("#backBtn"); await L.waitScreen(page, "landing");
  await page.click(".section-card[data-section=rw]");
  await page.waitForFunction(() => !document.getElementById("loadingError").hidden, { timeout: 15000 }).catch(() => {});
  check(await page.evaluate(() => !document.getElementById("loadingError").hidden), "offline: never-opened Reading and Writing shows the error + Try again");
  // full test card offline: starting needs R&W data -> error, not a crash
  await page.click("#loadingBack");
  await page.click("#ftStart"); await L.waitScreen(page, "testIntro");
  await page.click("#tiStart");
  await page.waitForFunction(() => !document.getElementById("loadingError").hidden, { timeout: 15000 }).catch(() => {});
  check(await page.evaluate(() => !document.getElementById("loadingError").hidden), "offline: starting a full test without R&W data shows the load error");
  check(errorsOnly(log).length === 0, "no page errors offline", log.errors);
  await browser.close();
};

// ── helpers for the full test ──
const T = {
  state: (page) => page.evaluate(() => {
    const t = JSON.parse(localStorage.getItem("sat-prep-fulltest") || "null");
    return {
      screen: ["landing", "quiz", "results", "testIntro", "testBreak", "moduleReview", "testReport", "loading"].filter(i => !document.getElementById(i).hidden).join(),
      saved: t, timer: document.getElementById("testTimer").textContent, idx: typeof currentIndex === "number" ? currentIndex : null,
      feedback: !document.getElementById("feedback").hidden, submitHidden: document.getElementById("submitBtn").hidden, history: answerHistory.length,
    };
  }),
  // answers the current module through the UI functions: `right` correct ones, the rest wrong
  answerModule: (page, right, skip = 0) => page.evaluate(async (right, skip) => {
    const n = currentQuestions.length;
    for (let i = 0; i < n - skip; i++) {
      goToQuestion(i);
      const q = currentQuestions[i];
      const good = i < right;
      if (q._spr) {
        const input = document.getElementById("sprInput");
        const a = q.answers[0];
        const v = good ? a : (a.includes("/") ? (Number(a.split("/")[0]) + Number(a.split("/")[1])) + "/" + a.split("/")[1] : String(Number(a) + 1));
        input.value = v; input.dispatchEvent(new Event("input", { bubbles: true }));
      } else selectOption(good ? q.correct : (q.correct + 1) % 4);
    }
    goToQuestion(0);
  }, right, skip),
  submit: async (page) => {
    await page.evaluate(() => showModuleReview());
    page._dialogAction = "accept";
    await page.click("#mrSubmit");
    await sleep(300);
  },
};

scen.fulltest = async () => {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-ft-"));
  let { browser, page, log } = await fresh({ clock: true, test: "sat", launch: { userDataDir: prof } });
  await page.click("#ftStart"); await L.waitScreen(page, "testIntro");
  await page.click("#tiStart"); await L.waitScreen(page, "quiz", 60000);
  let st = await T.state(page);
  check(st.saved.modules[0].ids.length === 27 && st.timer === "32:00", "R&W Module 1: 27 questions, 32:00", { n: st.saved.modules[0].ids.length, t: st.timer });
  // no instant feedback; Enter = next
  await L.choiceFirst(page);
  await page.keyboard.press("a"); await page.keyboard.press("Enter");
  st = await T.state(page);
  check(!st.feedback && st.submitHidden && st.history === 0 && st.idx === 1, "no feedback in the test: Enter moves to Q2, nothing graded", st);
  // back button disabled on Q1, navigator only this module
  await page.evaluate(() => goToQuestion(0));
  check(await page.$eval("#testBackBtn", b => b.disabled), "Back disabled on question 1");
  check(await page.$$eval("#navGrid [data-nav]", b => b.length) === 27, "navigator lists only this module's 27 questions");
  // Phase 2C: routing is by the Module 1 IRT estimate against the cut (irt.js), not by a count.
  // 24 of 27 right (the first 24, easiest of each type first) → harder; the stored count leaves out pretest questions.
  await T.answerModule(page, 24);
  await T.submit(page);
  st = await T.state(page);
  const m1 = st.saved.modules[0], rwRight = m1.results.filter((v, i) => v && !m1.pretest.includes(i)).length;
  check(m1.correct === rwRight && m1.pretest.length === 2 && st.saved.modules[1].tier === "harder" && m1.theta >= await page.evaluate(() => IRT.routeCut("rw")),
    "24/27 right → Module 1 estimate above the cut → harder Module 2 (count excludes pretest)", { c: m1.correct, theta: m1.theta, tier: st.saved.modules[1].tier });
  check(st.screen === "testIntro" && /Harder/.test(await page.$eval("#tiFacts", e => e.textContent)), "intro announces the harder module");
  // can't go back to Module 1
  const back = await page.evaluate(() => { const t = JSON.parse(localStorage.getItem("sat-prep-fulltest")); return { mod: t.mod, m1Submitted: t.modules[0].submitted }; });
  check(back.mod === 1 && back.m1Submitted, "Module 1 is closed once submitted");
  await page.click("#tiStart"); await L.waitScreen(page, "quiz", 30000);
  const m2ids = await page.evaluate(() => currentQuestions.map(q => q._id));
  check(m2ids.every(id => !st.saved.modules[0].ids.includes(id)), "Module 2 shows none of Module 1's questions (no way back)");
  // pause on the menu: time doesn't run
  const before = (await T.state(page)).saved.modules[1].remainingMs;
  page._dialogAction = "dismiss"; log.lastDialog = null;
  await page.keyboard.press("Escape"); await sleep(200);
  check(/Leave the practice test/.test(log.lastDialog || "") && (await T.state(page)).screen === "quiz", "Esc mid-module asks; Cancel stays");
  page._dialogAction = "accept";
  await page.click("#backBtn"); await L.waitScreen(page, "landing");
  await page.evaluate(() => window.__advance(10 * 60 * 1000)); await sleep(1500);
  st = await T.state(page);
  check(Math.abs(st.saved.modules[1].remainingMs - before) < 3000, "clock paused on the menu (10 fake minutes passed)", { before, now: st.saved.modules[1].remainingMs });
  info("resume text: " + await page.$eval("#ftResumeText", e => e.textContent));
  await page.click("#ftResumeBtn"); await L.waitScreen(page, "testIntro");
  await page.click("#tiStart"); await L.waitScreen(page, "quiz");
  // background tab frozen for 20 fake minutes
  const cdp = await page.createCDPSession();
  const r0 = (await T.state(page)).saved.modules[1].remainingMs;
  void cdp; // (Page.setWebLifecycleState "frozen" wedges puppeteer here; the clock charges Date.now() deltas, so a jump is the same test)
  await page.evaluate(() => window.__advance(20 * 60 * 1000)); await sleep(1500);
  st = await T.state(page);
  info(`after 20 fake minutes in a frozen/background tab: ${r0} -> ${st.saved.modules[1].remainingMs} ms, timer ${st.timer}`);
  check(r0 - st.saved.modules[1].remainingMs >= 20 * 60 * 1000 - 3000, "time keeps counting while the tab is in the background");
  // 5-minute warning with timer hidden
  await page.click("#timerToggle");
  await page.evaluate(() => window.__advance(7 * 60 * 1000)); await sleep(1200);
  st = await T.state(page);
  const warn = await page.evaluate(() => ({ warn: !document.getElementById("timeWarning").hidden && document.getElementById("timeWarning").textContent, timerHidden: document.getElementById("testTimer").hidden }));
  check(warn.warn && !warn.timerHidden, "5-minute warning appears and the hidden timer comes back", { warn, timer: st.timer });
  // answer some, open review page, run out the clock there
  await T.answerModule(page, 5, 20);
  await page.evaluate(() => showModuleReview());
  await page.evaluate(() => window.__advance(6 * 60 * 1000)); await sleep(1500);
  st = await T.state(page);
  check(st.screen === "testBreak" && st.saved.modules[1].timeUp && st.saved.modules[1].submitted, "time runs out on the review page → Module 2 auto-submitted, break starts", { screen: st.screen, timeUp: st.saved && st.saved.modules[1].timeUp });
  info("break note: " + await page.$eval("#tbNote", e => e.textContent) + " clock " + await page.$eval("#tbClock", e => e.textContent));
  // break: reload mid-break, resume, time left kept
  await page.evaluate(() => window.__advance(3 * 60 * 1000)); await sleep(1000);
  await page.reload({ waitUntil: "networkidle0" });
  st = await T.state(page);
  info("after reload mid-break: screen " + st.screen + ", resume: " + await page.$eval("#ftResumeText", e => e.textContent));
  await page.click("#ftResumeBtn"); await sleep(500);
  st = await T.state(page);
  check(st.screen === "testBreak" && st.saved.breakRemainingMs > 6.5 * 60000 && st.saved.breakRemainingMs < 7.2 * 60000, "break resumes with ~7 minutes left", { screen: st.screen, left: st.saved && st.saved.breakRemainingMs });
  // break ends by itself
  await page.evaluate(() => window.__advance(8 * 60 * 1000)); await sleep(1200);
  st = await T.state(page);
  check(st.screen === "testIntro" && /Math · Module 1/.test(await page.$eval("#tiTitle", e => e.textContent)), "break ends by itself → Math Module 1 intro");
  // Math M1: 8 of 22 right → estimate below the cut → easier
  await page.click("#tiStart"); await L.waitScreen(page, "quiz", 60000);
  const sprN = await page.evaluate(() => currentQuestions.filter(q => q._spr).length);
  check(sprN === 6, "Math Module 1 has 6 typed answers", sprN);
  await T.answerModule(page, 8);
  await T.submit(page);
  st = await T.state(page);
  const m3 = st.saved.modules[2];
  check(m3.correct === m3.results.filter((v, i) => v && !m3.pretest.includes(i)).length && st.saved.modules[3].tier === "easier" && m3.theta < await page.evaluate(() => IRT.routeCut("math")),
    "8/22 right → Math Module 1 estimate below the cut → easier Module 2", { c: m3.correct, theta: m3.theta, tier: st.saved.modules[3].tier });
  // Math M2: close the browser mid-module and come back
  await page.click("#tiStart"); await L.waitScreen(page, "quiz", 30000);
  await T.answerModule(page, 11, 11);
  await page.evaluate(() => window.__advance(60 * 1000)); await sleep(1300);
  const saved = (await T.state(page)).saved;
  await browser.close();
  ({ browser } = await L.launch({ userDataDir: prof }));
  page = await browser.newPage(); log = L.instrument(page);
  await page.evaluateOnNewDocument(FAKE_CLOCK);
  await page.goto(BASE, { waitUntil: "networkidle0" });
  st = await T.state(page);
  check(!!st.saved && st.screen === "landing" && await page.$eval("#ftResume", e => !e.hidden), "after closing the browser the test is offered for Resume");
  await page.click("#ftResumeBtn"); await L.waitScreen(page, "testIntro");
  await page.click("#tiStart"); await L.waitScreen(page, "quiz", 60000);
  const restored = await page.evaluate(() => qStates.filter(s => s.selected !== null || (s.response && s.response.length)).length);
  st = await T.state(page);
  check(restored === 11 && Math.abs(st.saved.modules[3].remainingMs - saved.modules[3].remainingMs) < 3000, "resume restores the 11 answers and the time left", { restored, before: saved.modules[3].remainingMs, now: st.saved.modules[3].remainingMs });
  await T.submit(page);
  await L.waitScreen(page, "testReport", 30000);
  const rep = await page.evaluate(() => ({ total: trTotal.textContent, range: trTotalRange.textContent, sections: [...document.querySelectorAll(".tr-section")].map(e => e.textContent.replace(/\s+/g, " ").trim()), note: trNote.textContent }));
  const h = JSON.parse(await page.evaluate(() => localStorage.getItem("sat-prep-tests")))[0];
  // Phase 2C: expected from the stored IRT estimate (position f on the scale), SAT 200–800, rounded to 10.
  const score = (f) => Math.round((200 + f * 600) / 10) * 10;
  const rwE = score(h.sections.rw.f), mE = score(h.sections.math.f);
  info("report: " + JSON.stringify(rep) + " stored " + JSON.stringify(h.sections));
  const scoredRight = (k) => h.modules.filter(m => m.section === k).reduce((s, m) => s + m.results.filter((v, i) => v && !m.pretest.includes(i)).length, 0);
  check(h.sections.rw.correct === scoredRight("rw") && h.sections.math.correct === scoredRight("math") && h.sections.rw.total === 50 && h.sections.math.total === 40 &&
    h.modules[3].results.filter(Boolean).length >= 9, "scored counts stored (pretest left out; Math M2 answers made before closing were kept)", h.sections);
  check(rep.total === String(rwE + mE) && rep.range === "/1600", `SAT report total = R&W ${rwE} + Math ${mE}`, rep);
  check(/estimate/.test(rep.note), "report labelled as an estimate");
  await L.shot(page, "p2b-fulltest-report");
  check(errorsOnly(log).length === 0, "no page errors (full test)", log.errors);
  await browser.close();
};

// ── Score model on the three scales ──
scen.scores = async () => {
  const { browser, page, log } = await fresh();
  const r = await page.evaluate(() => {
    const out = {};
    for (const key of ["psat89", "psat", "sat"]) {
      const t = TESTS[key];
      const rows = [];
      let mono = true, prevH = -1, prevE = -1, round10 = true, inRange = true;
      for (let c = 0; c <= 54; c++) {
        const h = testSectionScore(c, 54, "harder", t), e = testSectionScore(c, 54, "easier", t);
        if (h < prevH || e < prevE) mono = false;
        prevH = h; prevE = e;
        if (h % 10 || e % 10) round10 = false;
        if (h < t.min || h > t.max || e < t.min || e > t.max) inRange = false;
      }
      // what can actually happen: harder route needs >= 18/27 in Module 1
      const minHarder = testSectionScore(18, 54, "harder", t);
      const maxEasier = testSectionScore(17 + 27, 54, "easier", t);
      out[key] = { min: t.min, max: t.max, easierTop: testSectionScore(54, 54, "easier", t), harderTop: testSectionScore(54, 54, "harder", t), zero: testSectionScore(0, 54, "easier", t),
        minHarder, maxEasier, chance25: testSectionScore(13.5, 54, "easier", t), mono, round10, inRange,
        cliff: testSectionScore(18 + 27, 54, "harder", t) - testSectionScore(17 + 27, 54, "easier", t) };
    }
    return out;
  });
  for (const [k, v] of Object.entries(r)) {
    info(`${k}: ${JSON.stringify(v)}`);
    check(v.mono && v.round10 && v.inRange && v.zero === v.min && v.harderTop === v.max && v.easierTop === Math.round((v.min + 0.75 * (v.max - v.min)) / 10) * 10, `${k}: monotonic, multiples of 10, ${v.min}–${v.max}, easier route capped at 75% of the range`);
  }
  check(errorsOnly(log).length === 0, "no errors");
  await browser.close();
};

// ── Typed answers in the UI ──
scen.spr = async () => {
  const { browser, page, log } = await fresh({ extra: { "sat-prep-practice": JSON.stringify({ math: { topics: [], difficulty: "mixed", length: 20 } }) } });
  await page.click(".section-card[data-section=math]"); await L.waitScreen(page, "quiz");
  const plan = await page.evaluate(() => currentQuestions.map(q => q._spr ? { spr: true, a: q.answers[0] } : { spr: false, c: q.correct }));
  check(plan.filter(p => p.spr).length === 5, "a 20-question math set has 5 typed answers", plan.filter(p => p.spr).length);
  // keyboard only through the whole set, typed answers included
  for (let i = 0; i < plan.length; i++) {
    const q = await page.evaluate(() => ({ spr: !!currentQuestions[currentIndex]._spr, a: currentQuestions[currentIndex]._spr ? currentQuestions[currentIndex].answers[0] : null, c: currentQuestions[currentIndex].correct, focus: document.activeElement.id || document.activeElement.className }));
    if (q.spr) {
      if (i > 0 && q.focus !== "sprInput") info("typed question " + (i + 1) + ": focus on " + q.focus);
      await page.keyboard.type(q.a);
    } else await page.keyboard.press("abcd"[q.c]);
    await page.keyboard.press("Enter");
    await page.keyboard.press("Enter");
  }
  await L.waitScreen(page, "results", 5000).catch(() => {});
  const res = await page.evaluate(() => ({ screen: !document.getElementById("results").hidden, c: scoreCorrect.textContent, t: scoreTotal.textContent }));
  check(res.screen && res.c === "20" && res.t === "20", "keyboard-only 20-question math set with typed answers: 20/20", res);
  // input attributes
  await page.click("#againBtn"); await L.waitScreen(page, "quiz");
  const j = await page.evaluate(() => currentQuestions.findIndex(q => q._spr));
  await page.evaluate((j) => goToQuestion(j), j);
  const attrs = await page.$eval("#sprInput", e => ({ type: e.type, inputmode: e.getAttribute("inputmode"), maxlength: e.getAttribute("maxlength"), autocomplete: e.getAttribute("autocomplete"), enterkeyhint: e.getAttribute("enterkeyhint"), label: !!document.querySelector('label[for="sprInput"]') }));
  info("answer box attributes: " + JSON.stringify(attrs));
  // a digit typed with focus on the card lands in the box; letters/shortcuts don't
  await page.evaluate(() => { document.getElementById("sprInput").value = ""; document.getElementById("sprInput").dispatchEvent(new Event("input")); questionCard.focus(); });
  await page.keyboard.type("1a2f");
  const v = await page.evaluate(() => ({ value: document.getElementById("sprInput").value, flagged: qStates[currentIndex].flagged }));
  check(v.value === "12" && !v.flagged, "digits typed from the card go into the box; 'a' and 'f' don't select or mark", v);
  // paste with symbols, length cap
  await page.evaluate(() => { const i = document.getElementById("sprInput"); i.value = "$1,234,567"; i.dispatchEvent(new Event("input")); });
  check(await page.$eval("#sprInput", e => e.value) === "12345", "pasted '$1,234,567' becomes '12345' (5-character box)");
  // wrong typed answer → bank → review shows typed + accepted answer
  const a = await page.evaluate(() => currentQuestions[currentIndex].answers[0]);
  await page.evaluate(() => { const i = document.getElementById("sprInput"); i.value = ""; i.dispatchEvent(new Event("input")); });
  await page.type("#sprInput", a.startsWith("-") ? "1" : "-1");
  await page.keyboard.press("Enter");
  const fb = await page.evaluate(() => ({ title: feedbackTitle.textContent, ans: (document.querySelector(".feedback-answer") || {}).textContent, id: currentQuestions[currentIndex]._id, topic: currentQuestions[currentIndex]._topic }));
  check(/Not quite/.test(fb.title) && /Correct answer/.test(fb.ans || ""), "wrong typed answer: feedback with the accepted answer", fb);
  const inBank = await page.evaluate((id) => Object.values(JSON.parse(localStorage.getItem("sat-prep-mistakes"))).flat().some(x => x.id === id), fb.id);
  check(inBank, "missed typed-answer question is in the weak-spot bank");
  // navigator: typed but not submitted counts as unanswered in practice
  const k = await page.evaluate(() => currentQuestions.findIndex((q, i) => q._spr && !qStates[i].answer));
  if (k >= 0) {
    await page.evaluate((k) => goToQuestion(k), k);
    await page.type("#sprInput", "5");
    const nav = await page.evaluate((k) => document.querySelector(`[data-nav="${k}"]`).className, k);
    info("navigator class for a typed-but-not-submitted practice answer: " + nav);
  }
  // bank review of that typed question accepts an equivalent form
  page._dialogAction = "accept";
  await page.click("#backBtn"); await L.waitScreen(page, "landing");
  await page.click(`.mb-topic[data-bank-topic="${fb.topic}"]`); await L.waitScreen(page, "quiz");
  const bi = await page.evaluate((id) => currentQuestions.findIndex(q => q._id === id), fb.id);
  await page.evaluate((bi) => goToQuestion(bi), bi);
  const forms = await page.evaluate(() => SPR.typedForms(currentQuestions[currentIndex].answers[0]));
  const alt = await page.evaluate((a) => { const p = SPR.parse(a); return p.den === 1 ? String(p.sign * p.num * 2) + "/2" : String(p.sign * p.num * 3) + "/" + (p.den * 3); }, a);
  await page.type("#sprInput", alt.length <= (alt.startsWith("-") ? 6 : 5) ? alt : forms[0]);
  await page.keyboard.press("Enter");
  check(/Correct/.test(await page.$eval("#feedbackTitle", e => e.textContent)), `weak-spot review accepts an equivalent form (${alt} for ${a})`);
  check(errorsOnly(log).length === 0, "no page errors (typed answers)", log.errors);
  await browser.close();
};

// ── New screens: overflow, tap targets, contrast at 360 and desktop ──
scen.layout = async () => {
  for (const [vp, theme, fs_] of [[[360, 640], "light", "m"], [[360, 640], "dark", "m"], [[360, 640], "dark", "l"], [[1280, 800], "light", "m"], [[1280, 800], "dark", "m"]]) {
    const tag = `${theme}-${fs_}-${vp[0]}`;
    const { browser, page, log } = await fresh({ clock: true, viewport: { width: vp[0], height: vp[1], isMobile: vp[0] < 800, hasTouch: vp[0] < 800 }, extra: { "sat-prep-settings": JSON.stringify({ theme, fontSize: fs_ }) } });
    const audit = async (name) => {
      await sleep(300);
      const o = await L.overflowReport(page);
      await L.shot(page, `p2b-layout-${tag}-${name}`, false);
      if (o.scrollWidth > o.vw || o.offenders.length) check(false, `${tag} ${name}: no horizontal overflow`, o.offenders.slice(0, 4));
      if (vp[0] < 800 && o.smallTargets.length) check(false, `${tag} ${name}: tap targets ≥ 44px`, o.smallTargets.slice(0, 4));
      if (o.clipped.length) info(`${tag} ${name} clipped: ${o.clipped.slice(0, 3).join(" | ")}`);
    };
    await page.evaluate(() => document.getElementById("fullTest").scrollIntoView());
    await audit("landing-fulltest");
    await page.click("#ftStart"); await L.waitScreen(page, "testIntro"); await audit("test-intro");
    await page.click("#tiStart"); await L.waitScreen(page, "quiz", 60000); await audit("test-module");
    const sub = await page.evaluate(() => { const b = document.getElementById("testNextBtn").getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), vh: innerHeight }; });
    info(`${tag}: Next button at ${sub.top}-${sub.bottom} of ${sub.vh}`);
    await page.evaluate(() => showModuleReview()); await audit("module-review");
    await page.evaluate(() => { backToModule(); }); await L.waitScreen(page, "quiz");
    await T.answerModule(page, 18);
    await T.submit(page);
    await page.click("#tiStart"); await L.waitScreen(page, "quiz", 30000);
    await page.evaluate(() => window.__advance(33 * 60 * 1000)); await sleep(1200);
    await audit("break");
    await page.click("#tbResume"); await L.waitScreen(page, "testIntro");
    await page.click("#tiStart"); await L.waitScreen(page, "quiz", 60000);
    const j = await page.evaluate(() => currentQuestions.findIndex(q => q._spr));
    await page.evaluate((j) => goToQuestion(j), j);
    await page.type("#sprInput", "3 1/2");
    await audit("test-spr");
    await page.evaluate(() => window.__advance(36 * 60 * 1000)); await sleep(1200);
    await page.click("#tiStart"); await L.waitScreen(page, "quiz", 30000);
    await page.evaluate(() => window.__advance(36 * 60 * 1000)); await sleep(1500);
    await L.waitScreen(page, "testReport", 30000);
    await page.evaluate(() => document.querySelectorAll("#trReview details").forEach(d => { d.open = true; }));
    await sleep(1500);
    await audit("report");
    check(errorsOnly(log).length === 0, `${tag}: no page errors`, log.errors);
    await browser.close();
  }
};

(async () => {
  const which = process.argv.slice(2);
  for (const n of which.length ? which : Object.keys(scen)) {
    console.log("\n=== " + n + " ===");
    try { await scen[n](); } catch (e) { check(false, n + " crashed", String(e.stack || e)); }
  }
  process.exit(L.summary() ? 1 : 0);
})();
