#!/usr/bin/env node
/*
 * Screenshots of every main screen, for comparing layouts (not a test: no checks).
 *   node tests/desktop-shots.js <prefix> [WxH ...] [--dark] [--large]
 * e.g. node tests/desktop-shots.js desktop-after 1440x900 390x844
 * Saves tests/screenshots/<prefix>-<W>x<H>[-dark][-l]-<screen>.png
 * Desmos is loaded live (needs the internet); without it the calculator shows its error.
 */
const L = require("./lib");
const { sleep, BASE } = L;

const args = process.argv.slice(2);
const prefix = args[0] || "shots";
const sizes = args.slice(1).filter(a => /^\d+x\d+$/.test(a)).map(a => a.split("x").map(Number));
const VIEWPORTS = sizes.length ? sizes : [[1440, 900], [1280, 800], [1024, 768], [390, 844]];
const theme = args.includes("--dark") ? "dark" : "light";
const fontSize = args.includes("--large") ? "l" : "m";

const day = (off) => { const x = new Date(); x.setDate(x.getDate() + off); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };

async function run([w, h]) {
  const tag = `${prefix}-${w}x${h}${theme === "dark" ? "-dark" : ""}${fontSize === "l" ? "-l" : ""}`;
  const { browser } = await L.launch();
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, isMobile: w < 800, hasTouch: w < 800 });
  const log = L.instrument(page);
  page.on("pageerror", e => console.log("  page error: " + (e.stack || e.message).split("\n").slice(0, 4).join(" | ")));
  page._dialogAction = "accept";
  const shot = async (name, full = false) => { await sleep(450); await L.shot(page, `${tag}-${name}`, full); console.log("  " + tag + "-" + name); };

  await page.goto(BASE + "x", { waitUntil: "domcontentloaded" }).catch(() => {});
  await page.evaluate((theme, fontSize) => { localStorage.clear(); localStorage.setItem("sat-prep-settings", JSON.stringify({ theme, fontSize })); }, theme, fontSize);
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await L.waitScreen(page, "onboarding");
  await shot("onboarding");
  await page.evaluate((d) => { document.getElementById("onboardDate").value = d; }, day(60));
  await page.type("#onboardTarget", "1100");
  await page.click("#onboardForm button[type=submit]");
  await L.waitScreen(page, "landing");
  await shot("landing-new", true);

  // Dialogs
  await page.click('[data-options-for="math"]');
  await page.waitForFunction(() => /match/.test(document.getElementById("practiceAvail").textContent), { timeout: 30000 }).catch(() => {});
  await shot("practice-options");
  await page.keyboard.press("Escape");
  await page.click("#settingsBtn"); await shot("settings"); await page.keyboard.press("Escape");
  await page.click("#goalEditPlan"); await shot("daily-goal"); await page.keyboard.press("Escape");

  // Reading and Writing: the longest passage, then feedback
  await page.click(".section-card[data-section=rw]");
  await L.waitScreen(page, "quiz", 60000);
  await page.evaluate(() => {
    const qs = sectionData.reading.questions;
    let best = qs[0]; for (const q of qs) if ((q.passage || "").length > (best.passage || "").length) best = q;
    currentQuestions[0] = { ...best }; qStates[0] = newQState(best); renderQuestion();
  });
  await shot("quiz-rw-long");
  await L.answer(page, false);
  await shot("quiz-rw-feedback");
  await L.next(page);
  for (let i = 1; i < 10; i++) { await L.answer(page, i % 3 !== 0); await L.next(page); }
  await L.waitScreen(page, "results");
  await shot("results");
  await page.evaluate(() => { document.querySelector("#results .review-details").open = true; const d = document.querySelector("#reviewList .review-inline-details"); if (d) d.open = true; });
  await shot("results-review", true);
  await page.click("#menuBtn");
  await L.waitScreen(page, "landing");

  // Math with a figure, the calculator and the reference sheet
  await page.click(".section-card[data-section=math]");
  await L.waitScreen(page, "quiz", 60000);
  await page.evaluate(() => {
    const q = sectionData.math.questions.find(x => x.fig && x.fig.type === "xy" && !x._spr) || sectionData.math.questions.find(x => x.fig);
    currentQuestions[0] = { ...q }; qStates[0] = newQState(q); currentIndex = 0; renderQuestion();
  });
  await shot("quiz-math-figure");
  await page.evaluate(() => {
    const q = sectionData.math.questions.find(x => !x.fig && !x._spr && x.question.length > 120);
    currentQuestions[1] = { ...q }; qStates[1] = newQState(q); goToQuestion(1);
  });
  await shot("quiz-math-plain");
  await page.evaluate(() => goToQuestion(0));
  await page.click("#calcBtn");
  await page.waitForFunction(() => (calculator && document.getElementById("calcStatus").hidden) || document.getElementById("calcStatus").classList.contains("error"), { timeout: 25000 }).catch(() => {});
  await shot("quiz-desmos");
  await page.click("#calcClose");
  await page.click("#refBtn");
  await shot("quiz-reference");
  await page.keyboard.press("Escape");
  await page.click("#backBtn");
  await L.waitScreen(page, "landing");

  // Weak-spot review
  const topic = await page.$(".mb-topic");
  if (topic) {
    await topic.click();
    await L.waitScreen(page, "quiz", 60000);
    await shot("weak-spot-review");
    await page.click("#backBtn");
    await L.waitScreen(page, "landing");
  }

  // Full practice test: intro, a module, its review page, the break, the report
  await page.click("#ftStart");
  await L.waitScreen(page, "testIntro");
  await shot("test-intro");
  const answerModule = () => page.evaluate(() => {
    qStates.forEach((st, i) => {
      const q = currentQuestions[i];
      if (i % 9 === 4) return; // leave a few unanswered
      if (q._spr) st.response = i % 3 ? q.answers[0] : "1";
      else st.selected = i % 4 ? q.correct : (q.correct + 1) % 4;
      if (i % 7 === 2) st.flagged = true;
    });
    saveTestProgress(); renderQuestion();
  });
  for (let k = 0; k < 4; k++) {
    if (k > 0) await page.evaluate(() => beginModule());
    else await page.click("#tiStart");
    await L.waitScreen(page, "quiz", 60000);
    await answerModule();
    if (k === 0) {
      await page.evaluate(() => goToQuestion(3));
      await shot("test-module");
      await page.evaluate(() => showModuleReview());
      await shot("test-module-review");
    }
    if (k === 2) { await page.evaluate(() => goToQuestion(5)); await shot("test-module-math"); }
    await page.evaluate(() => submitModule(false));
    if (k === 1) { await L.waitScreen(page, "testBreak"); await shot("test-break"); await page.evaluate(() => endBreak()); }
    if (k < 3) await L.waitScreen(page, "testIntro");
  }
  await L.waitScreen(page, "testReport", 60000);
  await shot("score-report");
  await page.evaluate(() => { const d = document.querySelector("#trReview details"); if (d) d.open = true; });
  await sleep(1500);
  await page.evaluate(() => { const d = document.querySelector("#trReview .review-inline-details"); if (d) d.open = true; });
  await shot("score-report-review", true);
  await page.click("#trMenu");
  await L.waitScreen(page, "landing");

  // A dashboard with two weeks of history
  await page.evaluate((days) => {
    const s = JSON.parse(localStorage.getItem("sat-prep-scores") || "{}");
    days.forEach((d, i) => { if (!s[d]) s[d] = { reading: [], writing: [], math: [], irt: { rw: [0.35 + i * 0.02], math: [0.3 + i * 0.025] } }; });
    localStorage.setItem("sat-prep-scores", JSON.stringify(s));
    showScreen("landing");
  }, Array.from({ length: 12 }, (_, i) => day(i - 13)));
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot("landing", false);
  await shot("landing-full", true);
  await page.click("#badgesBtn"); await shot("badges"); await page.keyboard.press("Escape");

  if (log.errors.length) console.log("  page errors: " + log.errors.join(" | "));
  await browser.close();
}

(async () => {
  for (const vp of VIEWPORTS) {
    try { await run(vp); } catch (e) { console.log("  FAILED at " + vp.join("x") + ": " + e.message); }
  }
})();
