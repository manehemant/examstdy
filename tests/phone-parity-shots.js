#!/usr/bin/env node
/*
 * Deterministic phone screenshots of two builds for a pixel comparison (phones should be unchanged).
 *   OLD_URL=… NEW_URL=… node tests/phone-parity-shots.js
 * Saves tests/screenshots/phone-parity/<old|new>-<W>-<screen>.png; compare with
 *   python3 tests/phone-parity-diff.py
 * Same localStorage, same questions (picked by ID), Desmos blocked, animations off.
 */
const L = require("./lib");
const OLD = process.env.OLD_URL || "http://127.0.0.1:5730/";
const NEW = process.env.NEW_URL || "http://127.0.0.1:5600/";
const DIR = require("path").join(L.SHOTS, "phone-parity");
const NOANIM = "*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}";
async function shots(base, tag, w, h) {
  const { browser } = await L.launch(); const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await page.setRequestInterception(true); page.on("request", r => (r.url().includes("desmos.com") ? r.abort() : r.continue()));
  page._dialogAction = "accept"; L.instrument(page);
  await page.goto(base + "x").catch(() => {});
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true, test: "sat", targetScore: 1200, testDate: "2027-03-01" })); localStorage.setItem("sat-prep-scores", JSON.stringify({ "2026-09-30": { reading: [], writing: [], math: [0.7], irt: { rw: [0.5], math: [0.55] } } })); });
  await page.goto(base, { waitUntil: "networkidle0" });
  const freeze = () => page.addStyleTag({ content: NOANIM }).then(() => page.evaluate(() => { for (const id of ["setTimer", "studyTimerValue"]) { const e = document.getElementById(id); if (e) e.textContent = "0:00"; } }));
  const snap = async (name, full) => { await freeze(); await L.sleep(250); await page.screenshot({ path: `${DIR}/${tag}-${w}-${name}.png`, fullPage: !!full }); };
  await page.evaluate(() => scrollTo(0, 0)); await snap("landing", true);
  await page.click(".section-card[data-section=rw]"); await L.waitScreen(page, "quiz", 60000);
  await page.evaluate(() => { let q = sectionData.reading.questions[0]; for (const x of sectionData.reading.questions) if ((x.passage || "").length > (q.passage || "").length) q = x; currentQuestions[0] = { ...q }; qStates[0] = newQState(q); currentIndex = 0; renderQuestion(); scrollTo(0, 0); });
  await snap("rw", true);
  await page.evaluate(() => { selectOption((currentQuestions[0].correct + 1) % 4); });
  await snap("rw-selected-viewport", false);
  await page.evaluate(() => handleSubmit()); await page.evaluate(() => scrollTo(0, 0));
  await snap("rw-feedback", true);
  await page.evaluate(() => showScreen("landing"));
  await page.click(".section-card[data-section=math]"); await L.waitScreen(page, "quiz", 60000);
  await page.evaluate(() => { const q = sectionData.math.questions.find(x => x.fig && x.fig.type === "xy" && !x._spr); currentQuestions[0] = { ...q }; qStates[0] = newQState(q); currentIndex = 0; renderQuestion(); scrollTo(0, 0); });
  await snap("math-fig", true);
  await page.click("#refBtn"); await L.sleep(300); await snap("math-ref", false);
  await page.keyboard.press("Escape").catch(() => {}); await page.evaluate(() => closePanels && closePanels());
  await page.click("#calcBtn"); await L.sleep(800); await snap("math-calc", false);
  await browser.close();
}
(async () => {
  for (const [w, h] of [[360, 640], [390, 844]]) { await shots(OLD, "old", w, h); await shots(NEW, "new", w, h); }
  console.log("saved in " + DIR);
})();
