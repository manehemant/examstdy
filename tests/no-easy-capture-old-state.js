#!/usr/bin/env node
/* Tester helper (no-easy, 25bbcb7): builds a realistic pre-floor saved state on the
   PRODUCTION build (9b31e0e) through its UI: Easy coach levels, today's plan (with
   easy sets), a saved "easy" practice choice, a Math Easy set answered all wrong
   (missed easy weak spots), and a full test left in Module 1. Writes the sat-prep-*
   localStorage keys to tests/fixtures/no-easy-old-state.json.
   BASE_URL=http://127.0.0.1:5542/ node tests/no-easy-capture-old-state.js */
const fs = require("fs"); const path = require("path");
const L = require("./lib"); const { sleep } = L;
(async () => {
  const { browser } = await L.launch({ autologin: "8", viewport: { width: 1280, height: 900 } });
  const page = await browser.newPage(); const log = L.instrument(page);
  await page.goto(L.BASE, { waitUntil: "load" });
  await L.skipOnboarding(page);
  await L.waitScreen(page, "landing");
  await page.evaluate(() => localStorage.setItem("sat-prep-level", JSON.stringify({ rw: { tier: "easy", sets: [] }, math: { tier: "easy", sets: [] } })));
  await page.reload({ waitUntil: "load" }); await L.waitScreen(page, "landing"); await sleep(800);
  const planBefore = await page.evaluate(() => localStorage.getItem("sat-prep-plan"));
  // Options -> Math, Easy, 10.
  await page.click('[data-options-for="math"]');
  await page.waitForSelector("#practiceDialog[open]");
  await page.click('#practiceForm input[name="difficulty"][value="easy"] + span');
  await page.click('#practiceForm input[name="setLength"][value="10"] + span');
  await page.click("#practiceStart");
  await L.waitScreen(page, "quiz");
  const diffs = [];
  for (let i = 0; i < 10; i++) {
    diffs.push(await page.evaluate(() => difficultyFor(currentQuestions[currentIndex])));
    await L.answer(page, false); await sleep(150);
    const last = await page.evaluate(() => currentIndex === currentQuestions.length - 1);
    await page.click("#nextBtn"); await sleep(250);
    if (last) break;
  }
  await L.waitScreen(page, "results");
  await page.evaluate(() => showScreen("landing")); await sleep(500);
  // Full test, answer 3 in Module 1, then leave.
  await page.click("#ftStart"); await sleep(500);
  if (await L.visible(page, "#tiStart")) await page.click("#tiStart");
  await L.waitScreen(page, "quiz"); await sleep(500);
  for (let i = 0; i < 3; i++) {
    await page.evaluate(() => { const q = currentQuestions[currentIndex]; if (!q._spr) { const o = document.querySelectorAll("#options .option"); o[(q.correct + 1) % o.length].click(); } });
    await sleep(150); await page.click("#testNextBtn"); await sleep(200);
  }
  await page.reload({ waitUntil: "load" }); await sleep(1500);
  const state = await page.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^sat-prep-/.test(k)) o[k] = localStorage.getItem(k); } return o; });
  const ft = JSON.parse(state["sat-prep-fulltest"] || "null");
  const out = path.join(__dirname, "fixtures", "no-easy-old-state.json");
  fs.writeFileSync(out, JSON.stringify(state, null, 1));
  console.log(JSON.stringify({ out, planBefore: planBefore && JSON.parse(planBefore).tasks.map(t => t.id + " | " + t.label), setDiffs: diffs, ftModule: ft && { mod: ft.mod, n: ft.modules[0].ids.length, answered: ft.modules[0].answers.filter(a => a !== null).length },
    mistakes: Object.fromEntries(Object.entries(JSON.parse(state["sat-prep-mistakes"] || "{}")).map(([k, v]) => [k, v.length])), errors: log.errors }, null, 1));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
