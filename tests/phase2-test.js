#!/usr/bin/env node
/*
 * Phase 2A: test/score scale choice, score history (per-set, scale-independent,
 * migration), practice options (topics, difficulty, length, small pools, seen
 * tracking per filtered pool), quiz tools (eliminator, mark for review,
 * navigator, keyboard), calculator (blocked + real load) and the reference sheet.
 *   node tests/phase2-test.js [scale history practice tools calculator]
 */
const L = require("./lib");
const { check, info, sleep, BASE } = L;

const day = (off) => { const x = new Date(); x.setDate(x.getDate() + off); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };

async function fresh(seed = {}, viewport) {
  const { browser } = await L.launch(viewport ? { viewport } : {});
  const page = await browser.newPage();
  const log = L.instrument(page);
  await page.goto(BASE + "probe-404", { waitUntil: "domcontentloaded" }).catch(() => {});
  await page.evaluate((v) => { localStorage.clear(); for (const [k, x] of Object.entries(v)) localStorage.setItem(k, x); }, seed);
  log.failed.length = 0; log.console.length = 0; log.requests.length = 0;
  await page.goto(BASE, { waitUntil: "networkidle0" });
  return { browser, page, log };
}

async function playAll(page, rightFn) {
  for (let i = 0; i < 40; i++) {
    if ((await L.screen(page)).join() !== "quiz") break;
    await L.answer(page, rightFn(i));
    await L.next(page);
  }
  await L.waitScreen(page, "results", 5000);
}

const scenarios = {};

// ── Test choice: onboarding + settings validation, labels, results block, chart ──
scenarios.scale = async () => {
  const { browser, page, log } = await fresh();
  check((await L.screen(page)).join() === "onboarding", "fresh profile shows onboarding");
  check(await page.$eval("#onboardTest", e => e.value) === "psat89", "onboarding defaults to PSAT 8/9");
  await page.select("#onboardTest", "sat");
  const hint = await page.evaluate(() => ({ hint: document.querySelector("#onboardForm [data-target-hint]").textContent, max: document.getElementById("onboardTarget").max, note: !!document.querySelector("#onboardForm [data-level-note]") }));
  check(hint.hint === "(400–1600)" && hint.max === "1600" && !hint.note, "SAT: target hint/max follow the scale, no level note", hint);
  for (const bad of [390, 1610, 1455]) {
    await page.$eval("#onboardTarget", (el, v) => { el.value = v; }, String(bad));
    await page.click("#onboardForm button[type=submit]");
    const err = await page.$eval("#onboardError", e => e.hidden ? null : e.textContent);
    check(err && /400 to 1600/.test(err), `SAT rejects target ${bad}`, err);
  }
  await page.$eval("#onboardTarget", el => { el.value = "1500"; });
  await page.click("#onboardForm button[type=submit]");
  await L.waitScreen(page, "landing");
  const land = await page.evaluate(() => ({ badge: document.getElementById("heroBadge").textContent, note: !!document.getElementById("levelNote") || /8\/9-level/.test(document.body.innerText), goal: document.getElementById("goalTarget").textContent, chart: document.getElementById("chartTitle").textContent, profile: JSON.parse(localStorage.getItem("sat-prep-profile")) }));
  check(land.profile.test === "sat" && land.profile.targetScore === 1500, "profile stores test + target", land.profile);
  check(land.badge === "🎯 SAT® practice" && !land.note, "landing names the SAT (with its mark, as an adjective) with no PSAT 8/9-level note", land);
  check(/1500\/1600/.test(land.goal.replace(/\s/g, "")) && /SAT score estimate/.test(land.chart), "goal and chart title use the SAT scale", land);

  // Results block on the SAT scale: 10/10 math -> 800. Phase 2B: with only one section
  // practiced the block shows that section's score on its own scale (800/800, not /1600).
  await page.click(".section-card[data-section=math]");
  await L.waitScreen(page, "quiz");
  await playAll(page, () => true);
  const res = await page.evaluate(() => ({ title: document.getElementById("psatTitle").textContent, total: document.getElementById("psatTotal").textContent, range: document.getElementById("psatTotalRange").textContent, math: document.getElementById("psatMath").textContent, parts: [...document.querySelectorAll("[data-section-range]")].map(e => e.textContent), note: document.getElementById("psatNote").textContent }));
  // Phase 2C: 10/10 is an IRT estimate (high, but a short set can't reach the top), not 800.
  check(res.title.includes("SAT® Math score estimate") && +res.total >= 600 && +res.total < 800 && res.range === "/800" && res.parts.every(p => p === "/800"), "results score block on SAT scale (single section on its own scale)", res);
  check(!/8\/9-level/.test(res.note) && /estimate/.test(res.note) && /official SAT score/.test(res.note), "results note calls the score an estimate, not an official SAT score", res.note);
  await page.click("#menuBtn");
  const axisSat = await page.$$eval("#progressSvg text", t => t.map(x => x.textContent).filter(s => /^\d+$/.test(s)));
  check(axisSat[axisSat.length - 1] === "800" && axisSat[0] === "320", "chart axis 320–800 on SAT", axisSat);
  const dotSat = await page.$eval("#progressSvg circle", c => +c.getAttribute("cy"));
  // Switch to PSAT 8/9 in Settings: target 1500 is now invalid, 1400 is fine
  await page.click("#settingsBtn");
  await page.select("#settingsTest", "psat89");
  check(await page.$eval("#settingsForm [data-target-hint]", e => e.textContent) === "(240–1440)", "settings hint follows the test picked");
  // Phase 4a: the target moves with the scale (SAT 1500 → PSAT 8/9 1340) instead of failing validation.
  const conv = await page.evaluate(() => ({ v: document.getElementById("settingsTarget").value, note: document.querySelector("#settingsForm [data-target-note]").textContent }));
  check(conv.v === "1340" && /to 1340 on the PSAT 8\/9 scale/.test(conv.note), "switching to PSAT 8/9 converts target 1500 to 1340, with a note", conv);
  await page.$eval("#settingsTarget", el => { el.value = "1500"; });
  await page.click("#settingsForm button[type=submit]");
  const err = await page.$eval("#settingsError", e => e.hidden ? null : e.textContent);
  check(err && /240 to 1440/.test(err), "a typed target outside PSAT 8/9's range still asks for a valid target", err);
  await page.$eval("#settingsTarget", el => { el.value = "1400"; });
  await page.click("#settingsForm button[type=submit]");
  check(await page.$eval("#settingsSaved", e => !e.hidden), "PSAT 8/9 + 1400 saved");
  await page.click("#settingsClose");
  const axis89 = await page.$$eval("#progressSvg text", t => t.map(x => x.textContent).filter(s => /^\d+$/.test(s)));
  const dot89 = await page.$eval("#progressSvg circle", c => +c.getAttribute("cy"));
  check(axis89[axis89.length - 1] === "720" && axis89[0] === "240", "chart re-renders on PSAT 8/9 scale", axis89);
  check(Math.abs(dotSat - dot89) < 0.01, "same stored result sits at the top of either scale (scale-independent history)", { dotSat, dot89 });
  check(await page.$eval("#heroBadge", e => e.textContent) === "🎯 PSAT™ 8/9 practice", "PSAT 8/9 labels restored");
  // PSAT/NMSQT range
  await page.click("#settingsBtn");
  await page.select("#settingsTest", "psat");
  check(await page.$eval("#settingsForm [data-target-hint]", e => e.textContent) === "(320–1520)", "PSAT/NMSQT hint 320–1520");
  await page.keyboard.press("Escape");
  // Returning user without a test field stays on PSAT 8/9
  await page.evaluate(() => localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true, targetScore: 1200 })));
  await page.reload({ waitUntil: "networkidle0" });
  check(await page.$eval("#goalTarget", e => e.textContent).then(t => /1200\s*\/1440/.test(t)), "existing profile (no test) stays on PSAT 8/9");
  check(log.errors.length === 0 && log.console.filter(c => !c.includes("404")).length === 0, "no errors in scale scenario", log.errors.concat(log.console));
  await browser.close();
};

// ── History: migration of old scaled scores, and each set records its own score ──
scenarios.history = async () => {
  const old = { [day(-2)]: { reading: [480, 720], writing: [], math: [120, "x", null] }, [day(-1)]: null, [day(0)]: { math: [600] } };
  const { browser, page, log } = await fresh({ "sat-prep-history": JSON.stringify(old), "sat-prep-schema": "3", "sat-prep-profile": JSON.stringify({ onboarded: true }) });
  check((await L.screen(page)).join() === "landing", "user with only old history is a returning user");
  const st = await page.evaluate(() => ({ old: localStorage.getItem("sat-prep-history"), scores: JSON.parse(localStorage.getItem("sat-prep-scores")) }));
  check(st.old === null, "old history key removed after migration");
  const d2 = st.scores[day(-2)], d0 = st.scores[day(0)];
  check(JSON.stringify(d2.reading) === "[0.6,1]" && JSON.stringify(d2.math) === "[0]" && JSON.stringify(d0.math) === "[0.8]", "old scaled scores converted to fractions (120→0, 480→0.6, 600→0.8, 720→1; junk dropped)", st.scores);
  const dots = await page.$$eval("#progressSvg circle", c => c.length);
  check(dots === 3, "chart shows migrated points (reading+math on day -2, math today)", dots);
  // Two math sets: 10/10 then 3/10 -> today's math list gets 1 and 0.3 (not the session total 0.65)
  await page.click(".section-card[data-section=math]");
  await L.waitScreen(page, "quiz");
  await playAll(page, () => true);
  await page.click("#againBtn");
  await L.waitScreen(page, "quiz");
  await playAll(page, (i) => i < 3);
  const rec0 = await page.evaluate(() => JSON.parse(localStorage.getItem("sat-prep-scores"))[localDateString()]);
  // Phase 2C: a set is recorded as its practice estimate's place on the scale (0–1) under day.irt;
  // the migrated old value (fraction right) stays where it was.
  const math = rec0.irt.math;
  check(JSON.stringify(rec0.math) === "[0.8]" && math.length === 2 && math[0] > 0.5 && math[0] < 1 && math[1] < 0.5, "each set records its own score under irt (10/10 high but not 1, 3/10 low); the old value is kept", rec0);
  const sess = await page.$eval("#sessionCorrect", e => e.textContent);
  check(sess === "13", "session block still shows the running session total", sess);
  // Mixed set records one fraction per section it contained
  await page.click("#menuBtn");
  await page.click(".section-card[data-section=mixed]");
  await L.waitScreen(page, "quiz");
  const secs = await page.evaluate(() => { const c = {}; currentQuestions.forEach(q => { c[q._section] = (c[q._section] || 0) + 1; }); return c; });
  await playAll(page, () => true);
  const today = await page.evaluate(() => JSON.parse(localStorage.getItem("sat-prep-scores"))[localDateString()]);
  // Phase 2B: Reading and Writing is one test section, recorded under "rw".
  const keyOf = (s) => (s === "math" ? "math" : "rw");
  check(Object.keys(secs).every(s => { const a = today.irt[keyOf(s)]; const v = a[a.length - 1]; return v > 0.5 && v < 1; }), "mixed set (all right) adds a high estimate to each test section it covered", { secs, today });
  // Reload: migration doesn't run again / nothing duplicated
  await page.reload({ waitUntil: "networkidle0" });
  const again = await page.evaluate(() => JSON.parse(localStorage.getItem("sat-prep-scores"))[localDateString()].irt.math.length);
  check(again === today.irt.math.length, "reload doesn't duplicate history");
  check(log.errors.length === 0, "no errors in history scenario", log.errors);
  await browser.close();
};

// ── Practice options ──
scenarios.practice = async () => {
  const { browser, page, log } = await fresh({ "sat-prep-profile": JSON.stringify({ onboarded: true }) });
  check(await page.$eval('[data-setup-for="math"]', e => e.textContent) === "10 questions · All topics · Auto · Medium", "card shows default options (Phase 4a: Auto at the Medium level)");
  // Options dialog (data not loaded yet → counted after a quiet fetch, no loading screen)
  // Phase 2B: Reading and Writing is one card; writing topics are picked in its dialog.
  await page.click('[data-options-for="rw"]');
  check((await L.screen(page)).join() === "landing", "opening options doesn't leave the landing screen");
  await page.waitForFunction(() => /\d.* match/.test(document.getElementById("practiceAvail").textContent), { timeout: 15000 });
  info("writing avail: " + await page.$eval("#practiceAvail", e => e.textContent));
  await page.click('#topicList input[value="punctuation"]');
  await page.click('#topicList input[value="grammar"]');
  check(await page.$eval('#topicList input[value="all"]', e => !e.checked), "picking topics unticks All topics");
  await page.click('.practice-dialog input[name=difficulty][value=hard] + span');
  await page.click('.practice-dialog input[name=setLength][value="20"] + span');
  await page.click("#practiceStart");
  await L.waitScreen(page, "quiz");
  let set = await page.evaluate(() => currentQuestions.map(q => ({ t: q._topic, d: difficultyFor(q), s: q._section })));
  check(set.length === 20 && set.every(q => ["punctuation", "grammar"].includes(q.t) && q.d === "hard"), "20-question set limited to chosen topics + hard", set.slice(0, 3));
  check(await page.$eval("#qTotal", e => e.textContent) === "20", "Question x of 20");
  check(/2 topics · Hard/.test(await page.$eval("#sectionLabel", e => e.textContent)), "quiz label shows the filters");
  await page.click("#backBtn");
  const summary = await page.$eval('[data-setup-for="rw"]', e => e.textContent);
  check(summary === "20 questions · 2 topics · Hard", "card summary updated", summary);
  // Quick start uses the saved options (one tap)
  await page.click(".section-card[data-section=rw]");
  await L.waitScreen(page, "quiz");
  set = await page.evaluate(() => currentQuestions.map(q => q._topic + "/" + difficultyFor(q)));
  check(set.length === 20 && set.every(x => /^(punctuation|grammar)\/hard$/.test(x)), "one-tap quick start reuses the saved options");
  await page.click("#backBtn");
  // "All topics" again clears specific topics
  await page.click('[data-options-for="rw"]');
  await page.click('#topicList input[value="all"]');
  check(await page.$$eval('#topicList input:checked', a => a.map(x => x.value).join()) === "all", "ticking All topics clears specific topics");
  await page.click("#practiceCancel");
  check(await page.$eval('[data-setup-for="rw"]', e => e.textContent) === "20 questions · 2 topics · Hard", "Cancel keeps saved options");

  // Small pool: seed a stored option set whose pool is tiny, then quick start
  let tiny = await page.evaluate(() => {
    // find a topic/difficulty pair with 1–9 questions
    for (const s of ["reading", "writing"]) {
      if (!sectionData[s]) continue;
      for (const t of SECTION_TOPICS[s]) for (const d of ["medium", "hard"]) {
        const n = practicePool(s, { topics: [t], difficulty: d, length: 10 }).length;
        if (n > 0 && n < 10) return { s, t, d, n };
      }
    }
    return null;
  });
  info("natural tiny pool candidate: " + JSON.stringify(tiny));
  if (!tiny) {
    // No real topic/difficulty pair is that small: shrink one topic in memory to exercise the path.
    tiny = await page.evaluate(() => {
      sectionData.writing.byTopic.style = sectionData.writing.byTopic.style.filter(q => difficultyFor(q) === "medium").slice(0, 4);
      return { s: "writing", t: "style", d: "medium", n: 4 };
    });
  }
  if (tiny) {
    // Reading and writing topics live on the one Reading and Writing card.
    await page.evaluate((x) => localStorage.setItem("sat-prep-practice", JSON.stringify({ rw: { topics: [x.t], difficulty: x.d, length: 10 } })), tiny);
    await page.click(".section-card[data-section=rw]");
    await page.waitForFunction(() => practiceDialog.open, { timeout: 10000 });
    const msg = await page.evaluate(() => ({ avail: document.getElementById("practiceAvail").textContent, start: document.getElementById("practiceStart").textContent, screen: ["landing", "quiz"].filter(i => !document.getElementById(i).hidden)[0] }));
    check(msg.screen === "landing" && new RegExp("Only " + tiny.n).test(msg.avail) && msg.start === `Start ${tiny.n} question${tiny.n === 1 ? "" : "s"}`, "quick start with too-small pool opens options and offers what's available", msg);
    await page.click("#practiceStart");
    await L.waitScreen(page, "quiz");
    check(await page.evaluate(() => currentQuestions.length) === tiny.n, "accepting starts a shorter set");
    await page.click("#backBtn").catch(() => {});
    await page.evaluate(() => { if (!document.getElementById("quiz").hidden) showScreen("landing"); });
  }
  // Zero pool: start disabled with an explanation
  const zero = await page.evaluate(() => {
    for (const s of ["reading", "writing", "math"]) {
      if (!sectionData[s]) continue;
      for (const t of SECTION_TOPICS[s]) for (const d of ["medium", "hard"]) {
        if (practicePool(s, { topics: [t], difficulty: d, length: 10 }).length === 0) return { s, t, d };
      }
    }
    return null;
  });
  if (zero) {
    await page.click(`[data-options-for="${zero.s === "math" ? "math" : "rw"}"]`);
    await page.waitForFunction(() => practiceDialog.open);
    await page.evaluate((z) => { document.querySelectorAll('#topicList input').forEach(i => { i.checked = i.value === z.t; }); practiceForm.elements.difficulty.value = z.d; updatePracticeAvail(); }, zero);
    const z = await page.evaluate(() => ({ dis: document.getElementById("practiceStart").disabled, avail: document.getElementById("practiceAvail").textContent }));
    check(z.dis && /No questions match/.test(z.avail), "zero matching questions: Start disabled + explanation", { zero, z });
    await page.keyboard.press("Escape");
  }

  // Seen tracking per filtered pool: exhaust a filtered pool; only its IDs are reset
  await page.evaluate(() => localStorage.removeItem("sat-prep-practice"));
  await page.click('[data-options-for="math"]');
  await page.waitForFunction(() => sectionData.math && /\d.* match/.test(document.getElementById("practiceAvail").textContent), { timeout: 15000 });
  const plan = await page.evaluate(() => {
    const pool = practicePool("math", { topics: ["systems"], difficulty: "medium", length: 10 });
    const other = sectionData.math.byTopic.geometry.slice(0, 50).map(q => q._id);
    return { pool: pool.map(q => q._id), other };
  });
  info(`systems/medium pool: ${plan.pool.length}`);
  const keep = plan.pool.slice(0, 3);
  await page.evaluate((p, keep) => {
    seenIds.math = new Set([...p.other, ...p.pool.filter(id => !keep.includes(id))]);
    saveSeen();
  }, plan, keep);
  await page.evaluate(() => { document.querySelectorAll('#topicList input').forEach(i => { i.checked = i.value === "systems"; }); practiceForm.elements.difficulty.value = "medium"; practiceForm.elements.setLength.value = "10"; updatePracticeAvail(); });
  await page.click("#practiceStart");
  await L.waitScreen(page, "quiz");
  const after = await page.evaluate((p) => ({ picked: currentQuestions.map(q => q._id), seen: [...seenIds.math] }), plan);
  check(keep.every(id => after.picked.includes(id)), "the 3 unseen questions of the filtered pool are in the set", { keep, picked: after.picked });
  check(plan.other.every(id => after.seen.includes(id)), "other topics' seen history kept when the filtered pool resets");
  const poolSeen = after.seen.filter(id => plan.pool.includes(id));
  check(poolSeen.length === 10 && poolSeen.every(id => after.picked.includes(id)), "filtered pool's seen list restarted with just this set", poolSeen.length);

  // Mixed: no topic list, difficulty applies across sections
  await page.click("#backBtn");
  await page.click('[data-options-for="mixed"]');
  check(await page.$eval("#topicGroup", e => e.hidden), "Mixed options have no topic list");
  check(!(await page.$('.practice-dialog input[name=difficulty][value=easy]')), "no Easy choice (difficulty floor)");
  await page.click('.practice-dialog input[name=difficulty][value=medium] + span');
  await page.click('.practice-dialog input[name=setLength][value="5"] + span');
  await page.click("#practiceStart");
  await L.waitScreen(page, "quiz", 30000);
  set = await page.evaluate(() => currentQuestions.map(q => difficultyFor(q)));
  check(set.length === 5 && set.every(d => d === "medium"), "Mixed: 5 medium questions", set);
  check(log.errors.length === 0, "no errors in practice scenario", log.errors);
  await browser.close();
};

// ── Quiz tools: eliminator, mark for review, navigator, keyboard ──
scenarios.tools = async () => {
  const { browser, page, log } = await fresh({ "sat-prep-profile": JSON.stringify({ onboarded: true }) }, { width: 360, height: 740 });
  await page.click(".section-card[data-section=rw]");
  await L.waitScreen(page, "quiz");
  // Phase 2C: at phone widths an opaque bar holds Submit at the bottom edge while the real
  // button is off-screen. Puppeteer only scrolls a target to the edge of the viewport, under
  // the bar, so targets are scrolled to the middle first, as a person scrolls to what they tap.
  const click = async (sel) => { await page.$eval(sel, e => e.scrollIntoView({ block: "center" })); await page.click(sel); };
  check(await page.$eval("#calcBtn", e => e.hidden) && await page.$eval("#refBtn", e => e.hidden), "no calculator/reference on reading and writing questions");
  check(await page.$$eval(".strike-btn", b => b.every(x => getComputedStyle(x).display === "none")), "cross-out buttons hidden until the eliminator is on");
  // Eliminator via toolbar
  await page.click("#strikeModeBtn");
  check(await page.$eval("#strikeModeBtn", e => e.getAttribute("aria-pressed")) === "true", "eliminator toggles on");
  const c = await page.evaluate(() => currentQuestions[currentIndex].correct);
  const w = (c + 1) % 4;
  await click(`#options .option-row:nth-child(${w + 1}) .option`);
  check(await page.evaluate(() => selectedIdx) === w, "option selected");
  await click(`#options .option-row:nth-child(${w + 1}) .strike-btn`);
  let st = await page.evaluate((w) => ({ sel: selectedIdx, struck: document.querySelectorAll("#options .option")[w].classList.contains("struck"), dis: document.getElementById("submitBtn").disabled, label: document.querySelectorAll(".strike-btn")[w].getAttribute("aria-label") }), w);
  check(st.sel === null && st.struck && st.dis && /Undo/.test(st.label), "striking the selected answer deselects it; Submit disabled", st);
  await page.focus("#questionCard");
  await page.keyboard.press("Enter");
  check(await page.evaluate(() => answerHistory.length) === 0, "Enter can't submit a struck answer");
  // Undo
  await click(`#options .option-row:nth-child(${w + 1}) .strike-btn`);
  check(!(await page.evaluate((w) => document.querySelectorAll("#options .option")[w].classList.contains("struck"), w)), "Undo restores the choice");
  // Keyboard: Shift+letter strikes, plain letter on a struck option restores + selects
  const letter = "abcd"[w];
  await page.keyboard.down("Shift"); await page.keyboard.press(letter.toUpperCase()); await page.keyboard.up("Shift");
  check(await page.evaluate((w) => qStates[currentIndex].struck[w], w), "Shift+" + letter.toUpperCase() + " crosses out");
  await page.keyboard.press(letter);
  st = await page.evaluate((w) => ({ struck: qStates[currentIndex].struck[w], sel: selectedIdx }), w);
  check(!st.struck && st.sel === w, "choosing a crossed-out answer restores and selects it (Bluebook)", st);
  // Flag with F
  await page.keyboard.press("f");
  check(await page.evaluate(() => qStates[0].flagged) && await page.$eval("#flagBtn", e => e.getAttribute("aria-pressed")) === "true", "F marks for review");
  // Navigator: skip to question 3 without answering
  await page.click("#navToggle");
  check(!(await page.$eval("#navPanel", e => e.hidden)), "navigator opens");
  const nav0 = await page.$$eval("#navGrid .nav-q", b => b.map(x => x.className));
  check(nav0[0].includes("current") && nav0[0].includes("flagged") && nav0.slice(1).every(x => x.includes("open")), "navigator shows current + marked + unanswered", nav0.slice(0, 3));
  await page.click('#navGrid [data-nav="2"]');
  check(await page.$eval("#qNum", e => e.textContent) === "3" && await page.$eval("#navPanel", e => e.hidden), "jumped to question 3");
  await L.answer(page, true);
  check(await page.$eval("#nextBtn", e => e.textContent) === "Next →", "Next after Q3");
  await L.next(page);
  check(await page.$eval("#qNum", e => e.textContent) === "4", "Next goes to the next unanswered question (4)");
  // Back to Q1: its selection and flag were kept
  await page.click("#navToggle");
  await page.click('#navGrid [data-nav="0"]');
  st = await page.evaluate(() => ({ sel: selectedIdx, flag: document.getElementById("flagBtn").getAttribute("aria-pressed"), submit: !document.getElementById("submitBtn").hidden }));
  check(st.sel === w && st.flag === "true" && st.submit, "returning to Q1 restores its selection and mark", st);
  // Answered question opens in reviewed state
  await page.click("#navToggle");
  await page.click('#navGrid [data-nav="2"]');
  st = await page.evaluate(() => ({ fb: !document.getElementById("feedback").hidden, dis: [...document.querySelectorAll("#options .option")].every(b => b.disabled), next: !document.getElementById("nextBtn").hidden, submit: document.getElementById("submitBtn").hidden, n: answerHistory.length }));
  check(st.fb && st.dis && st.next && st.submit && st.n === 1, "answered question opens in its reviewed state", st);
  await page.keyboard.press("b");
  check(await page.evaluate(() => answerHistory.length === 1 && answerHistory[0].picked !== undefined), "keys on a reviewed question change nothing");
  // Finish the rest in navigator order: Next from Q3 → Q1 (first unanswered after 3 wrapping is 4 → … )
  await page.focus("#questionCard");
  for (let i = 0; i < 40; i++) {
    if ((await L.screen(page)).join() !== "quiz") break;
    if (await page.$eval("#submitBtn", e => e.hidden)) { await L.next(page); continue; }
    await L.answer(page, i % 2 === 0);
  }
  if ((await L.screen(page)).join() === "quiz") await L.next(page);
  await L.waitScreen(page, "results", 5000).catch(() => {});
  check((await L.screen(page)).join() === "results", "set completes after answering every question");
  // Phase 2B: a digital-style question (text with a blank) is titled by its text in the review.
  const rev = await page.evaluate(() => { const q = currentQuestions[0]; return { items: document.querySelectorAll("#reviewList > li").length, flags: document.querySelectorAll("#reviewList .review-flag").length, first: document.querySelector("#reviewList > li .review-q").textContent, q1: (q.passage && q.passage.includes("______") ? q.passage : q.question).slice(0, 40) }; });
  check(rev.items === 10 && rev.flags === 1 && rev.first.startsWith(rev.q1.slice(0, 30)), "review list is in question order and shows the marked question", rev);
  // Layout at 360: no overflow, 44px targets in quiz with tools on
  await page.click("#againBtn");
  await L.waitScreen(page, "quiz");
  check(await page.$eval("#strikeModeBtn", e => e.getAttribute("aria-pressed")) === "true", "eliminator stays on for the next set");
  await page.click("#navToggle");
  const o = await L.overflowReport(page);
  check(o.offenders.length === 0 && o.scrollWidth <= o.vw, "360px quiz with navigator + eliminator: no horizontal overflow", o.offenders);
  check(o.smallTargets.length === 0, "360px quiz: all targets ≥ 44px", o.smallTargets);
  await L.shot(page, "phase2-tools-360");
  const hint = await page.$eval(".kbd-hint", e => e.textContent);
  check(/Shift/.test(hint) && /F/.test(hint) && /cross out/.test(hint), "shortcut hint lists cross out and mark keys", hint);
  check(log.errors.length === 0, "no errors in tools scenario", log.errors);
  await browser.close();
};

// ── Calculator + reference sheet ──
scenarios.calculator = async () => {
  // 1) Desmos blocked: friendly message, quiz keeps working
  {
    const { browser, page, log } = await fresh({ "sat-prep-profile": JSON.stringify({ onboarded: true }) });
    await page.setRequestInterception(true);
    page.on("request", r => (r.url().includes("desmos.com") ? r.abort() : r.continue()));
    await page.click(".section-card[data-section=math]");
    await L.waitScreen(page, "quiz");
    check(!(await page.$eval("#calcBtn", e => e.hidden)), "Calculator button on math questions");
    await page.click("#calcBtn");
    await page.waitForFunction(() => document.getElementById("calcStatus").classList.contains("error"), { timeout: 25000 }).catch(() => {});
    const st = await page.evaluate(() => ({ text: document.getElementById("calcStatus").textContent, retry: !!document.getElementById("calcRetry"), open: !document.getElementById("calcPanel").hidden }));
    check(st.open && /couldn't load/.test(st.text) && st.retry, "blocked Desmos shows a friendly message + retry", st);
    await page.click("#calcClose");
    await L.answer(page, true);
    check(await page.evaluate(() => answerHistory.length) === 1, "quiz still works after calculator failure");
    // Reference sheet
    await L.next(page);
    await page.click("#refBtn");
    const ref = await page.evaluate(() => ({ open: !document.getElementById("refPanel").hidden, text: document.getElementById("refPanel").textContent.replace(/\s+/g, " "), imgs: document.querySelectorAll("#refPanel img").length, focus: document.activeElement.id }));
    for (const f of ["A = πr2", "C = 2πr", "A = ℓw", "c2 = a2 + b2", "V = ℓwh", "V = πr2h", "360", "2π", "180", "30°-60°-90°", "45°-45°-90°"]) {
      if (!ref.text.includes(f)) check(false, "reference contains " + f);
    }
    check(ref.open && ref.imgs === 0 && /Sphere/.test(ref.text) && /Cone/.test(ref.text) && /pyramid/.test(ref.text), "reference sheet opens with the formulas (no external images)", ref.text.slice(0, 120));
    check(ref.focus === "refClose", "focus moves into the reference panel");
    await page.keyboard.press("Escape");
    check(await page.evaluate(() => document.getElementById("refPanel").hidden && document.activeElement.id === "refBtn" && !document.getElementById("quiz").hidden), "Esc closes the panel (not the quiz) and returns focus");
    const desmosReqs = log.requests.filter(u => u.includes("desmos")).length;
    check(desmosReqs >= 1, "Desmos requested only after opening the calculator", desmosReqs);
    check(log.errors.length === 0, "no page errors with Desmos blocked", log.errors);
    await browser.close();
  }
  // 2) Real Desmos (needs internet): lazy load, state kept within a set, reset on a new set
  {
    const { browser, page, log } = await fresh({ "sat-prep-profile": JSON.stringify({ onboarded: true }) });
    check(log.requests.filter(u => u.includes("desmos")).length === 0, "Desmos not loaded on landing");
    await page.click(".section-card[data-section=math]");
    await L.waitScreen(page, "quiz");
    check(log.requests.filter(u => u.includes("desmos")).length === 0, "Desmos not loaded on quiz start");
    await page.click("#calcBtn");
    const ok = await page.waitForFunction(() => calculator || document.getElementById("calcStatus").classList.contains("error"), { timeout: 25000 }).then(() => page.evaluate(() => !!calculator)).catch(() => false);
    if (!ok) {
      info("Desmos did not load (no internet?) — skipping live calculator checks");
    } else {
      check(true, "Desmos calculator loads lazily on first open");
      await page.evaluate(() => calculator.setExpression({ id: "t", latex: "y=2x+1" }));
      await page.click("#calcClose");
      await L.answer(page, true); await L.next(page);
      await page.click("#calcBtn");
      check(await page.evaluate(() => calculator.getExpressions().some(e => e.latex === "y=2x+1")), "calculator keeps its state within the set");
      const scripts = await page.$$eval('script[src*="desmos"]', s => s.length);
      check(scripts === 1, "Desmos script added once", scripts);
      await page.click("#calcClose");
      page._dialogAction = "accept";
      await page.click("#backBtn");
      await L.waitScreen(page, "landing");
      await page.click(".section-card[data-section=math]");
      await L.waitScreen(page, "quiz");
      check(await page.evaluate(() => !calculator.getExpressions().some(e => e.latex === "y=2x+1")), "new set starts with a blank calculator");
      // Mixed: calculator only offered on math questions
      await page.click("#backBtn").catch(() => {});
      await page.click(".section-card[data-section=mixed]");
      await L.waitScreen(page, "quiz", 30000);
      const vis = await page.evaluate(() => { const out = []; for (let i = 0; i < currentQuestions.length; i++) { currentIndex = i; renderQuestion(); out.push([currentQuestions[i]._section, !document.getElementById("calcBtn").hidden]); } return out; });
      check(vis.every(([s, v]) => (s === "math") === v), "Mixed: calculator button only on math questions", vis);
      await L.shot(page, "phase2-calculator");
    }
    check(log.errors.length === 0, "no page errors with live Desmos", log.errors);
    await browser.close();
  }
};

if (require.main === module) {
  (async () => {
    const wanted = process.argv.slice(2);
    const names = wanted.length ? wanted : Object.keys(scenarios);
    for (const n of names) {
      if (!scenarios[n]) { console.log("unknown scenario " + n); continue; }
      console.log("\n=== " + n + " ===");
      try { await scenarios[n](); } catch (e) { check(false, n + " crashed", String(e.stack || e)); }
    }
    process.exit(L.summary() ? 1 : 0);
  })();
}
