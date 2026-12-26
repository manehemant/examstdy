#!/usr/bin/env node
/*
 * Plan and scoring parity between two builds (e.g. the live d99ff18 and the
 * working tree): the same localStorage must give the same "Estimated level",
 * plan tasks, score estimates and stored data.
 *
 * 1. On OLD_URL, play a deterministic history (onboarding, two practice sets,
 *    a full test with a fixed answer pattern) and snapshot localStorage.
 * 2. Load that exact snapshot into fresh profiles on OLD_URL and NEW_URL, and
 *    compare the landing page's level line, plan tasks, plan level object and
 *    the scores the app computes from storage.
 * 3. Also a hand-built seed (practice irt values + an IRT-scored test).
 *
 * Usage: OLD_URL=http://127.0.0.1:5730/ NEW_URL=http://127.0.0.1:5600/ node tests/level-parity-test.js
 */
const L = require("./lib");
const { check, info, sleep } = L;
// A comparison of two builds served by hand: with no addresses given there is nothing to compare.
if (!process.env.OLD_URL || !process.env.NEW_URL) { console.log("  SKIP level-parity-test: set OLD_URL and NEW_URL to two served builds (it compares them; SAT workspace only)"); process.exit(0); }
const OLD = process.env.OLD_URL;
const NEW = process.env.NEW_URL;
const day = (off) => { const x = new Date(); x.setDate(x.getDate() + off); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };

async function open(base, seed, viewport) {
  const { browser } = await L.launch();
  const page = await browser.newPage();
  await page.setViewport(viewport || { width: 1440, height: 900 });
  const log = L.instrument(page);
  page._dialogAction = "accept";
  await page.goto(base + "x", { waitUntil: "domcontentloaded" }).catch(() => {});
  await page.evaluate((s) => { localStorage.clear(); for (const [k, v] of Object.entries(s || {})) localStorage.setItem(k, v); }, seed);
  await page.goto(base, { waitUntil: "networkidle0" });
  return { browser, page, log };
}
const snap = (page) => page.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; });
const read = (page) => page.evaluate(() => ({
  level: document.getElementById("planLevel").textContent.replace(/\s+/g, " ").trim(),
  tasks: [...document.querySelectorAll("#planList li, .plan-task")].map(e => e.textContent.replace(/\s+/g, " ").trim()).filter(Boolean),
  levelObj: typeof levelEstimate === "function" ? levelEstimate() : null,
  tests: loadTestHistory().map(e => [testSectionScaled(e, "rw"), testSectionScaled(e, "math")]),
  goal: (document.getElementById("todayGoalText") || document.getElementById("planGoal") || { textContent: "" }).textContent.replace(/\s+/g, " ").trim(),
}));

(async () => {
  // 1. Deterministic history on the old build.
  const { browser, page } = await open(OLD, { "sat-prep-profile": JSON.stringify({ onboarded: true, test: "psat89", targetScore: 1100, testDate: day(60) }) });
  const playSet = async (section, rights) => {
    await page.click(`.section-card[data-section=${section}]`); await L.waitScreen(page, "quiz", 60000);
    for (let i = 0; i < 10; i++) { await L.answer(page, rights(i)); await L.next(page); }
    await L.waitScreen(page, "results"); await page.click("#menuBtn"); await L.waitScreen(page, "landing");
  };
  await playSet("rw", i => i % 3 !== 0);
  await playSet("math", i => i % 4 !== 0);
  await page.click("#ftStart"); await L.waitScreen(page, "testIntro");
  for (let k = 0; k < 4; k++) {
    if (k > 0) await page.evaluate(() => beginModule()); else await page.click("#tiStart");
    await L.waitScreen(page, "quiz", 60000);
    await page.evaluate(() => { qStates.forEach((st, i) => { const q = currentQuestions[i]; if (i % 9 === 4) return; if (q._spr) st.response = i % 3 ? q.answers[0] : "1"; else st.selected = i % 4 ? q.correct : (q.correct + 1) % 4; }); saveTestProgress(); });
    await page.evaluate(() => submitModule(false));
    if (k === 1) { await L.waitScreen(page, "testBreak"); await page.evaluate(() => endBreak()); }
    if (k < 3) await L.waitScreen(page, "testIntro");
  }
  await L.waitScreen(page, "testReport", 60000); await page.click("#trMenu"); await L.waitScreen(page, "landing");
  const played = await snap(page);
  await browser.close();
  info("played history keys: " + Object.keys(played).sort().join(", "));

  // 3. Hand-built seed.
  const scores = {};
  for (let i = 0; i < 12; i++) scores[day(i - 13)] = { reading: [], writing: [], math: [], irt: { rw: [0.35 + i * 0.02], math: [0.3 + i * 0.025] } };
  scores[day(-20)] = { reading: [0.9], writing: [], math: [1] };
  const built = { ...played, "sat-prep-scores": JSON.stringify(scores) };

  for (const [name, seed] of [["played history", played], ["played + 2 weeks of practice", built]]) {
    for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
      const a = await open(OLD, seed, vp), b = await open(NEW, seed, vp);
      const ra = await read(a.page), rb = await read(b.page);
      info(`${name} @${vp.width}: old ${JSON.stringify(ra)}`);
      info(`${name} @${vp.width}: new ${JSON.stringify(rb)}`);
      check(ra.level === rb.level && ra.level.length > 0, `${name} @${vp.width}: same estimated-level line`, [ra.level, rb.level]);
      check(JSON.stringify(ra.levelObj) === JSON.stringify(rb.levelObj), `${name} @${vp.width}: same levelEstimate()`, [ra.levelObj, rb.levelObj]);
      check(JSON.stringify(ra.tasks) === JSON.stringify(rb.tasks) && ra.tasks.length > 0, `${name} @${vp.width}: same plan tasks`, [ra.tasks, rb.tasks]);
      check(JSON.stringify(ra.tests) === JSON.stringify(rb.tests), `${name} @${vp.width}: same full-test scores`, [ra.tests, rb.tests]);
      const sa = await snap(a.page), sb = await snap(b.page);
      const diff = [...new Set(Object.keys(sa).concat(Object.keys(sb)))].filter(k => sa[k] !== sb[k] && !/sat-prep-layout|sat-prep-studytime|sat-prep-session/.test(k));
      check(diff.length === 0, `${name} @${vp.width}: loading changes stored data identically`, diff.map(k => [k, (sa[k] || "").slice(0, 100), (sb[k] || "").slice(0, 100)]));
      await a.browser.close(); await b.browser.close();
    }
  }
  process.exit(L.summary() ? 1 : 0);
})();
