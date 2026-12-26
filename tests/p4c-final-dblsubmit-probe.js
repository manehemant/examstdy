#!/usr/bin/env node
// Tester's probe: double-click on a full-test module's "Submit module" (and on
// "Start" of the next module): exactly one module is submitted, Module 2 opens
// unanswered.   node tests/p4c-final-dblsubmit-probe.js   (BASE_URL)
const L = require("./lib");
const { check, info, sleep } = L;
(async () => {
  const { browser } = await L.launch();
  const page = await browser.newPage();
  const log = L.instrument(page);
  page._dialogAction = "accept";
  await page.goto(L.BASE + "x").catch(() => {});
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true, test: "psat89", grade: 9 })); });
  await page.goto(L.BASE, { waitUntil: "networkidle0" });
  await page.click("#ftStart"); await L.waitScreen(page, "testIntro");
  await page.click("#tiStart", { clickCount: 2 }); await L.waitScreen(page, "quiz", 60000);
  await page.evaluate(() => { currentQuestions.forEach((q, i) => { goToQuestion(i); selectOption(q.correct); }); showModuleReview(); });
  await sleep(300);
  await page.click("#mrSubmit", { clickCount: 2 });
  await sleep(1500);
  const st = await page.evaluate(() => { const t = JSON.parse(localStorage.getItem("sat-prep-fulltest")); return { mod: t.mod, stage: t.stage, sub: t.modules.map(m => m.submitted), ids2: t.modules[1].ids.length, screen: ["testIntro", "quiz", "testBreak", "testReport"].find(i => !document.getElementById(i).hidden) }; });
  info(JSON.stringify(st));
  check(st.mod === 1 && st.sub[0] === true && st.sub[1] === false && st.screen === "testIntro", "double-click on Submit module: one module submitted, Module 2 intro shows", st);
  await page.click("#tiStart", { clickCount: 2 }); await L.waitScreen(page, "quiz", 60000); await sleep(500);
  const st2 = await page.evaluate(() => { const t = JSON.parse(localStorage.getItem("sat-prep-fulltest")); return { mod: t.mod, n: currentQuestions.length, answered: qStates.filter(s => s.selected !== null).length, tier: t.modules[1].tier }; });
  check(st2.mod === 1 && st2.n === 27 && st2.answered === 0, "double-click on Start: Module 2 opens once, unanswered", st2);
  check(log.errors.length === 0, "no page errors", log.errors);
  await browser.close();
  process.exit(L.summary() ? 1 : 0);
})();
