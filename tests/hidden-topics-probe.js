#!/usr/bin/env node
/* Probe (content-release-1, 2026-11-21): with the difficulty floor, a topic with no medium or hard
   question (script.js HIDDEN_TOPICS, from the content manifest's levels; SAT: Foundations, arithmetic
   and numbers) is hidden from the practice dialog, the landing page and the plan; a saved practice
   choice or a planned set naming one drops it, with no page error. At 1280 and 360 wide.
   BASE_URL=http://127.0.0.1:5541/ node tests/hidden-topics-probe.js */
const L = require("./lib"); const { check, info, sleep, BASE } = L;
const NAMES = /\b(Arithmetic|Number Sense)\b/;
(async () => {
  const { browser } = await L.launch({ autologin: "8", viewport: { width: 1280, height: 900 } });
  const page = await browser.newPage(); const log = L.instrument(page);
  await page.goto(BASE, { waitUntil: "load" });
  await page.waitForFunction(() => ["onboarding", "landing"].some(id => { const e = document.getElementById(id); return e && !e.hidden; }), { timeout: 30000 });
  // A returning student (the no-easy fixture's saved progress, without its test and plan).
  const old = JSON.parse(require("fs").readFileSync(require("path").join(__dirname, "fixtures", "no-easy-old-state.json"), "utf8"));
  await page.evaluate((st) => { for (const [k, v] of Object.entries(st)) if (k !== "sat-prep-fulltest" && k !== "sat-prep-plan") localStorage.setItem(k, v); }, old);
  await page.reload({ waitUntil: "load" });
  await L.waitScreen(page, "landing"); await sleep(1200);

  const hidden = await page.evaluate(() => ({ hidden: [...HIDDEN_TOPICS].sort(), math: SECTION_TOPICS.math.slice(), domains: MATH_DOMAINS.map(d => d.key),
    manifestHasLevels: LOADER.forPack("sat").manifest.chunks.every(c => c.levels && typeof c.levels === "object") }));
  info(JSON.stringify(hidden));
  check(hidden.manifestHasLevels, "the content manifest gives each chunk's questions per topic and difficulty (levels)");
  check(hidden.hidden.join() === "arithmetic,numbers", "hidden: exactly arithmetic and numbers (no medium or hard questions)", hidden.hidden);
  check(!hidden.math.includes("arithmetic") && !hidden.math.includes("numbers") && hidden.math.length > 10, "Math topic list without them", hidden.math);
  check(!hidden.domains.includes("foundations"), "the Foundations domain (left with no topic) is not listed", hidden.domains);

  // A saved choice naming a hidden topic, and a plan with sets on them.
  await page.evaluate(() => {
    // Results on Arithmetic from before (a set chosen when it was still served).
    const stats = JSON.parse(localStorage.getItem("sat-prep-stats") || "{}");
    if (stats.topics) { stats.topics.arithmetic = { n: 5, c: 2, r: "10100" }; localStorage.setItem("sat-prep-stats", JSON.stringify(stats)); }
    localStorage.setItem("sat-prep-practice", JSON.stringify({ math: { topics: ["arithmetic", "geometry"], difficulty: "medium", length: 10, v: 2 } }));
    const { store } = currentPlan();
    store.tasks.push({ id: "probe-hidden", kind: "set", section: "math", topics: ["arithmetic"], difficulty: "medium", length: 10, label: "10-question Math set: Arithmetic, medium" });
    store.tasks.push({ id: "probe-mixed", kind: "set", section: "math", topics: ["numbers", "geometry"], difficulty: "medium", length: 10, label: "10-question Math set: Geometry, medium" });
    localStorage.setItem("sat-prep-plan", JSON.stringify(store));
  });
  for (const [w, h] of [[1280, 900], [360, 740]]) {
    await page.setViewport({ width: w, height: h });
    await page.reload({ waitUntil: "load" });
    await L.waitScreen(page, "landing");
    await page.waitForFunction(() => typeof openPractice === "function" && !!document.querySelector("#planTasks li"), { timeout: 30000 });
    await sleep(1500);
    const land = await page.evaluate(() => ({ text: document.getElementById("landing").innerText, tasks: JSON.parse(localStorage.getItem("sat-prep-plan") || "{}").tasks || [],
      over: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
    const ids = land.tasks.map(t => t.id);
    const mixed = land.tasks.find(t => t.id === "probe-mixed");
    check(!NAMES.test(land.text), `${w}px: the landing page names neither Arithmetic nor Number Sense`, (land.text.match(new RegExp(".{0,60}" + NAMES.source + ".{0,40}")) || [""])[0]);
    check(!ids.includes("probe-hidden") && mixed && mixed.topics.join() === "geometry", `${w}px: a planned set on a hidden topic goes; a set with a hidden and a shown topic keeps the shown one`, { ids, mixed });
    check(land.over <= 0, `${w}px: no horizontal scroll`, land.over);

    await page.evaluate(() => openPractice("math"));
    await page.waitForSelector("#practiceDialog[open]");
    const dlg = await page.evaluate(() => ({ chips: [...document.querySelectorAll('#practiceForm input[name="topic"]')].map(i => i.value),
      checked: [...document.querySelectorAll('#practiceForm input[name="topic"]:checked')].map(i => i.value), text: document.getElementById("practiceDialog").innerText }));
    check(!dlg.chips.includes("arithmetic") && !dlg.chips.includes("numbers") && !NAMES.test(dlg.text), `${w}px: the Math practice dialog has no Arithmetic or Number Sense chip`, dlg.chips);
    check(dlg.checked.join() === "geometry", `${w}px: the saved choice keeps Geometry and drops the hidden Arithmetic`, dlg.checked);
    await page.click("#practiceStart"); await L.waitScreen(page, "quiz");
    const q = await page.evaluate(() => ({ n: currentQuestions.length, topics: [...new Set(currentQuestions.map(x => x._topic))], easy: currentQuestions.filter(x => difficultyFor(x) === "easy").length }));
    check(q.n === 10 && q.topics.join() === "geometry" && q.easy === 0, `${w}px: the set starts: 10 Geometry questions, none easy`, q);
    await page.evaluate(() => { if (typeof goHome === "function") goHome(); });
    await page.reload({ waitUntil: "load" }); await L.waitScreen(page, "landing");
    await page.waitForFunction(() => typeof openPractice === "function", { timeout: 30000 });
  }
  // The rw dialog and the Mixed dialog still work.
  await page.evaluate(() => openPractice("rw")); await page.waitForSelector("#practiceDialog[open]");
  const rw = await page.evaluate(() => document.querySelectorAll('#practiceForm input[name="topic"]').length);
  check(rw > 10, "Reading and Writing dialog lists its topics", rw);
  await page.evaluate(() => closePractice());
  check(log.errors.length === 0, "no page errors", log.errors.slice(0, 3));
  await browser.close(); process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
