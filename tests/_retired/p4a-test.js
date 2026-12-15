#!/usr/bin/env node
/*
 * Phase 4a in Chrome (working tree served at BASE_URL, default http://127.0.0.1:5500/):
 *   heading   no "Grade 8 & 9" title/heading, the dashboard starts higher
 *   onboard   grade in onboarding sets the test scale until the test is picked by hand
 *   prompt    a user with no grade gets a one-time, non-blocking question; the scale switch is offered, not forced
 *   settings  grade editable in Settings, offer to switch scale, other profile fields kept
 *   practice  Auto difficulty is the default; legacy "mixed" reads Auto; explicit choices kept;
 *             Auto sets follow the level's difficulty mix
 *   adapt     three strong Math sets move the level up, three weak ones down; reviews don't count
 *   plan      the plan's suggested difficulty follows the level
 *   focus     focus stays on the navigator button / result buttons across breakpoints
 *   wide      wider content and a 3-column dashboard at 1920; compact empty chart card
 *   phone     360px: grade prompt, practice dialog and onboarding fit
 *   node tests/p4a-test.js [scenario...]
 */
const L = require("./lib");
const { check, info, sleep } = L;

async function fresh(seed, viewport) {
  const { browser } = await L.launch({ viewport: viewport || { width: 1440, height: 900 } });
  const page = await browser.newPage();
  const log = L.instrument(page);
  page._dialogAction = "accept";
  await page.goto(L.BASE + "x", { waitUntil: "domcontentloaded" }).catch(() => {});
  await page.evaluate((s) => { localStorage.clear(); for (const [k, v] of Object.entries(s || {})) localStorage.setItem(k, v); }, seed || {});
  await page.goto(L.BASE, { waitUntil: "networkidle0" });
  await sleep(300);
  return { browser, page, log };
}
// A user from before grades, on PSAT 8/9 (which left the site on 2026-11-29): the profile opens on
// PSAT/NMSQT & PSAT 10, the target 1000 moved by position to 1080.
const OLD_USER = { "sat-prep-profile": JSON.stringify({ test: "psat89", testDate: null, targetScore: 1000, onboarded: true }) };
const profile = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("sat-prep-profile") || "{}"));
async function playSet(page, section, right) {
  await page.click(`.section-card[data-section=${section}]`); await L.waitScreen(page, "quiz", 60000);
  await page.evaluate((right) => { currentQuestions.forEach((q, i) => { goToQuestion(i); if (q._spr) { const v = right ? q.answers[0] : "99999"; const inp = document.getElementById("sprInput"); inp.value = v; inp.dispatchEvent(new Event("input", { bubbles: true })); } else selectOption(right ? q.correct : (q.correct + 1) % 4); handleSubmit(); }); }, right);
  await page.evaluate(() => showResults()); await L.waitScreen(page, "results");
  await page.click("#menuBtn"); await L.waitScreen(page, "landing");
}

const scen = {};

scen.heading = async () => {
  const { browser, page, log } = await fresh(OLD_USER);
  const r = await page.evaluate(() => ({
    title: document.title, desc: document.querySelector('meta[name="description"]').content,
    heroTitle: !!document.querySelector(".hero-title"), grade89: /Grade\s*8\s*(&|&amp;|and)\s*9/i.test(document.body.innerText),
    h1: [...document.querySelectorAll("#landing h1")].map(h => h.textContent),
    dashTop: Math.round(document.querySelector(".dash").getBoundingClientRect().top),
  }));
  // The tab title is the brand, then the site's own words since 2026-12-08 ("ExamStdy · शिष्यवृत्ती परीक्षा सराव · Scholarship exam practice").
  check(/^ExamStdy( · |$)/.test(r.title) && !/Grade 8/.test(r.title + " " + r.desc), "title and description no longer say Grade 8 & 9", r);
  check(!r.heroTitle && !r.grade89, "the hero heading is gone from the page", r);
  check(r.h1.length === 1, "the dashboard keeps one (visually hidden) h1 for screen readers", r.h1);
  // grade prompt (~80px) is above it for this user; dismiss and measure again
  await page.click("#gradeNotNow"); await sleep(200);
  const top = await page.evaluate(() => Math.round(document.querySelector(".dash").getBoundingClientRect().top));
  check(top < 160, "the dashboard starts right under the header (was ~230px with the hero at 1440)", top);
  check(log.errors.length === 0, "no page errors", log.errors);
  await browser.close();
};

scen.onboard = async () => {
  const { browser, page, log } = await fresh({});
  check((await L.screen(page)).includes("onboarding"), "a new user sees onboarding");
  const options = await page.$$eval("#onboardGrade option", os => os.map(o => o.value));
  check(options.join() === ",10,11,12", "grade choices 10–12 (grades 8 and 9 left with PSAT 8/9)", options);
  const follow = [];
  for (const g of ["10", "11", "12"]) { await page.select("#onboardGrade", g); follow.push(await page.$eval("#onboardTest", s => s.value)); }
  check(follow.join() === "psat,sat,sat", "the test follows the grade (10 PSAT/NMSQT, 11–12 SAT)", follow);
  await page.select("#onboardTest", "psat");
  await page.select("#onboardGrade", "11");
  const kept = await page.evaluate(() => ({ test: document.getElementById("onboardTest").value, note: document.querySelector("#onboardForm [data-grade-note]").hidden ? null : document.querySelector("#onboardForm [data-grade-note]").textContent }));
  check(kept.test === "psat" && /usually take the SAT test/.test(kept.note || ""), "a test picked by hand stays; the grade only offers its scale", kept);
  await L.shot(page, "p4a-onboard-1440", false);
  await page.click("#onboardForm [data-grade-switch]");
  check(await page.$eval("#onboardTest", s => s.value) === "sat", "the offer's button switches the test");
  await page.click("#onboardForm button[type=submit]"); await L.waitScreen(page, "landing");
  const p = await profile(page);
  check(p.grade === 11 && p.test === "sat" && p.gradeAsked === true && p.onboarded === true, "grade, test and gradeAsked saved", p);
  const ui = await page.evaluate(() => ({ prompt: !document.getElementById("gradePrompt").hidden, level: document.getElementById("skillLevel").textContent }));
  check(!ui.prompt && /Math level:\s*Hard/.test(ui.level) && /from your grade/.test(ui.level), "no grade prompt after onboarding; grade 11 starts at Hard", ui);
  check(!/SAT-level/i.test(await page.evaluate(() => document.body.innerText)), "the UI doesn't claim SAT-level content");
  // Skip with a grade keeps it
  const s2 = await fresh({});
  await s2.page.select("#onboardGrade", "10");
  await s2.page.click("#onboardSkip"); await L.waitScreen(s2.page, "landing");
  const p2 = await profile(s2.page);
  check(p2.grade === 10 && p2.test === "psat", "Skip keeps the grade and the test it set", p2);
  await s2.browser.close();
  check(log.errors.length === 0, "no page errors", log.errors);
  await browser.close();
};

scen.prompt = async () => {
  // keep: grade saved, test unchanged
  let { browser, page, log } = await fresh(OLD_USER);
  check(await L.visible(page, "#gradePrompt"), "a user from before grades is asked for a grade on the dashboard");
  check(await L.visible(page, ".section-card[data-section=math]"), "…without blocking the dashboard");
  await L.shot(page, "p4a-prompt-1440", false);
  await page.click('.gp-grade[data-grade="11"]'); await sleep(200);
  const offer = await page.evaluate(() => ({ text: document.getElementById("gradeOfferText").textContent, sw: document.getElementById("gradeOfferSwitch").textContent, keep: document.getElementById("gradeOfferKeep").textContent, focus: document.activeElement.id }));
  check(/grade 11 usually take the SAT test/.test(offer.text) && offer.sw === "Switch to the SAT scale" && offer.keep === "Keep the PSAT/NMSQT & PSAT 10 scale", "grade 11 on PSAT/NMSQT & PSAT 10: the SAT scale is offered", offer);
  check(offer.focus === "gradeOfferText", "focus moves to the offer");
  let p = await profile(page);
  check(p.grade === 11 && p.test === "psat" && p.targetScore === 1080, "the grade is saved before any switch; test and target unchanged (the PSAT 8/9 profile already on PSAT/NMSQT & PSAT 10, 1000 → 1080)", p);
  await page.click("#gradeOfferKeep"); await sleep(200);
  check(!(await L.visible(page, "#gradePrompt")) && (await profile(page)).test === "psat", "Keep closes the prompt and keeps PSAT/NMSQT & PSAT 10");
  await page.reload({ waitUntil: "networkidle0" });
  check(!(await L.visible(page, "#gradePrompt")), "asked once: not shown again after reload");
  await browser.close();
  // switch
  ({ browser, page, log } = await fresh(OLD_USER));
  await page.click('.gp-grade[data-grade="12"]'); await sleep(200);
  await page.click("#gradeOfferSwitch"); await sleep(300);
  p = await profile(page);
  const badge = await page.$eval("#heroBadge", e => e.textContent);
  check(p.test === "sat" && p.grade === 12 && /SAT® practice/.test(badge) && !/PSAT/.test(badge), "Switch changes the scale to the SAT and the labels follow", { p, badge });
  await browser.close();
  // same scale: no offer
  ({ browser, page, log } = await fresh(OLD_USER));
  await page.click('.gp-grade[data-grade="10"]'); await sleep(200);
  check(!(await L.visible(page, "#gradePrompt")) && (await profile(page)).grade === 10, "grade 10 on PSAT/NMSQT & PSAT 10: saved, nothing to offer, prompt closes");
  await browser.close();
  // not now
  ({ browser, page, log } = await fresh(OLD_USER));
  await page.click("#gradeNotNow"); await sleep(200);
  p = await profile(page);
  check(p.gradeAsked === true && p.grade == null && !(await L.visible(page, "#gradePrompt")), "Not now: no grade, not asked again", p);
  const lv = await page.$eval("#skillLevel", e => e.textContent);
  check(/Math level:\s*Medium\b/.test(lv), "no grade: Medium level", lv);
  check(log.errors.length === 0, "no page errors", log.errors);
  await browser.close();
};

scen.settings = async () => {
  const { browser, page, log } = await fresh({ "sat-prep-profile": JSON.stringify({ test: "sat", testDate: "2027-05-01", targetScore: 1300, onboarded: true, grade: 11, gradeAsked: true }) });
  await page.click("#settingsBtn"); await sleep(200);
  check(await page.$eval("#settingsGrade", s => s.value) === "11", "Settings shows the saved grade");
  await page.select("#settingsGrade", "10"); await sleep(100);
  const note = await page.evaluate(() => { const n = document.querySelector("#settingsForm [data-grade-note]"); return n.hidden ? null : n.textContent; });
  check(/grade 10 usually take the PSAT\/NMSQT & PSAT 10 test/.test(note || "") && await page.$eval("#settingsTest", s => s.value) === "sat", "changing the grade offers PSAT/NMSQT & PSAT 10 but doesn't switch", note);
  await L.shot(page, "p4a-settings-1440", false);
  // save without switching
  await page.click("#settingsForm button[type=submit]"); await sleep(200);
  let p = await profile(page);
  check(p.grade === 10 && p.test === "sat" && p.testDate === "2027-05-01" && p.targetScore === 1300 && p.gradeAsked === true, "Save goal keeps grade 10 with SAT and the date and target", p);
  // now take the offer
  await page.click("#settingsForm [data-grade-switch]"); await sleep(100);
  await page.$eval("#settingsTarget", i => { i.value = "1000"; });
  await page.click("#settingsForm button[type=submit]"); await sleep(200);
  p = await profile(page);
  check(p.test === "psat" && p.grade === 10 && p.targetScore === 1000, "taking the offer and saving switches to PSAT/NMSQT & PSAT 10", p);
  await page.keyboard.press("Escape"); await sleep(200);
  const lv = await page.$eval("#skillLevel", e => e.textContent);
  check(/Math level:\s*Medium–hard/.test(lv), "the level follows the new grade (10: Medium–hard)", lv);
  // clearing the grade
  await page.click("#settingsBtn"); await sleep(200);
  await page.select("#settingsGrade", ""); await page.click("#settingsForm button[type=submit]"); await sleep(200);
  p = await profile(page);
  check(p.grade === null && p.gradeAsked === true, "grade can be cleared (not asked again)", p);
  check(log.errors.length === 0, "no page errors", log.errors);
  await browser.close();
};

scen.practice = async () => {
  const seed = { ...OLD_USER, "sat-prep-practice": JSON.stringify({ rw: { topics: [], difficulty: "mixed", length: 10 }, math: { topics: [], difficulty: "hard", length: 5 }, mixed: { topics: [], difficulty: "mixed", length: 20, v: 2 } }) };
  const { browser, page, log } = await fresh(seed);
  const r = await page.evaluate(() => ["rw", "math", "mixed"].map(s => loadPractice(s).difficulty));
  check(r.join() === "auto,hard,mixed", "legacy 'mixed' (the old default) reads Auto; an explicit Hard stays; Mixed saved by this version stays", r);
  const sums = await page.$$eval("[data-setup-for]", els => els.map(e => e.textContent));
  check(/Auto · Medium/.test(sums[0]) && /Hard/.test(sums[1]) && /Mixed difficulty/.test(sums[2]), "card summaries name the difficulty", sums);
  check(await page.evaluate(() => localStorage.getItem("sat-prep-practice")) === seed["sat-prep-practice"], "reading options doesn't rewrite them");
  await page.click('[data-options-for="rw"]'); await sleep(400);
  const dlg = await page.evaluate(() => ({ checked: practiceForm.elements.difficulty.value, note: document.getElementById("practiceLevelNote").textContent }));
  check(dlg.checked === "auto" && /around your level \(Reading and Writing: Medium\)/.test(dlg.note), "the dialog selects Auto and explains it", dlg);
  await L.shot(page, "p4a-practice-dialog-1440", false);
  check(!(await page.$('#practiceForm input[name="difficulty"][value="easy"]')), "no Easy choice (difficulty floor)");
  await page.click('#practiceForm input[name="difficulty"][value="medium"]'); await sleep(100);
  check(/stays as you set it/.test(await page.$eval("#practiceLevelNote", e => e.textContent)), "an explicit difficulty says it stays");
  await page.click("#practiceCancel");
  // Auto mix: grade 8 vs grade 12 math, 300 picks each
  const mix = await page.evaluate(async () => {
    await ensureSections(["math", "reading", "writing"]);
    const out = {};
    for (const g of [8, 12]) {
      saveProfile({ ...loadProfile(), grade: g });
      const c = { easy: 0, medium: 0, hard: 0 }, cr = { easy: 0, medium: 0, hard: 0 };
      for (let i = 0; i < 15; i++) {
        pickPracticeSet(practicePool("math", { topics: [], difficulty: "auto" }), 20, "math", true).forEach(q => c[difficultyFor(q)]++);
        pickPracticeSet(practicePool("rw", { topics: [], difficulty: "auto" }), 20, "rw", true).forEach(q => cr[difficultyFor(q)]++);
      }
      out[g] = { math: c, rw: cr };
    }
    // explicit hard stays all hard
    const hard = pickPracticeSet(practicePool("math", { topics: [], difficulty: "hard" }), 10, "math", false).every(q => difficultyFor(q) === "hard");
    // a mixed (all-section) auto set keeps math share roughly as before
    const m = pickPracticeSet(practicePool("mixed", { topics: [], difficulty: "auto" }), 20, "mixed", true);
    return { out, hard, mixedMath: m.filter(q => q._section === "math").length, mixedLen: m.length };
  });
  info(JSON.stringify(mix));
  const share = (c, d) => c[d] / (c.easy + c.medium + c.hard);
  check(mix.out[8].math.easy === 0 && mix.out[8].rw.easy === 0 && share(mix.out[8].math, "medium") >= 0.6, "grade 8 Auto sets are mostly medium, never easy (difficulty floor)", mix.out[8]);
  check(mix.out[12].math.easy === 0 && mix.out[12].rw.easy === 0, "grade 12 Auto sets have no easy questions", mix.out[12]);
  check(share(mix.out[12].math, "hard") >= 0.55 && share(mix.out[12].rw, "hard") >= 0.55, "grade 12 Auto sets are mostly hard (Math and R&W)", mix.out[12]);
  check(mix.hard, "an explicit Hard set is all hard");
  // Math is about 46% of the served (medium and hard) pool since the difficulty floor, so about 9 of 20.
  check(mix.mixedLen === 20 && mix.mixedMath >= 2 && mix.mixedMath <= 12, "an Auto Mixed set still mixes sections", mix);
  check(log.errors.length === 0, "no page errors", log.errors);
  await browser.close();
};

scen.adapt = async () => {
  const { browser, page, log } = await fresh({ "sat-prep-profile": JSON.stringify({ test: "psat", onboarded: true, gradeAsked: true }) });
  for (let k = 0; k < 3; k++) await playSet(page, "math", true);
  let st = await page.evaluate(() => ({ lv: skillLevels().math, text: document.getElementById("skillLevel").textContent }));
  check(st.lv.id === "medium" && st.lv.trend === "rising" && /Math level:\s*Medium\s*↗\s*rising/.test(st.text), "three strong Math sets (30 answers): still Medium, shown as rising", st);
  await L.shot(page, "p4a-level-rising-1440", false);
  await playSet(page, "math", true);
  st = await page.evaluate(() => ({ lv: skillLevels().math, rw: skillLevels().rw.id, store: JSON.parse(localStorage.getItem("sat-prep-level")), sum: document.querySelector("[data-setup-for=math]").textContent }));
  check(st.lv.id === "medium-hard" && st.rw === "medium" && /Medium–hard/.test(st.sum), "four strong Math sets (40 answers): Math moves up to Medium–hard (R&W unchanged)", st);
  // a review of missed questions doesn't count
  const before = await page.evaluate(() => localStorage.getItem("sat-prep-level"));
  await page.evaluate(() => { currentSection = "due"; recordLevelSets(); currentSection = "bank:linear-equations"; recordLevelSets(); currentSection = "test"; recordLevelSets(); });
  check(await page.evaluate(() => localStorage.getItem("sat-prep-level")) === before, "reviews and full tests don't move the level");
  for (let k = 0; k < 3; k++) await playSet(page, "math", false);
  check(await page.evaluate(() => skillLevels().math.id) === "medium-hard", "three weak sets right after: no move back yet");
  await playSet(page, "math", false);
  st = await page.evaluate(() => ({ lv: skillLevels().math, text: document.getElementById("skillLevel").textContent }));
  check(st.lv.id === "medium" && st.lv.from === "progress", "four weak sets: back down to Medium", st);
  check(log.errors.length === 0, "no page errors", log.errors);
  await browser.close();
};

scen.plan = async () => {
  const res = {};
  for (const g of [11, 12, null]) {
    const p = { test: "psat", onboarded: true, gradeAsked: true };
    if (g) p.grade = g;
    const { browser, page } = await fresh({ "sat-prep-profile": JSON.stringify(p) });
    res[g] = await page.evaluate(() => currentPlan().store.tasks.filter(t => t.kind === "set").map(t => t.difficulty).join());
    await browser.close();
  }
  info(JSON.stringify(res));
  check(res[11].split(",").every(d => d === "hard") && res[12].split(",").every(d => d === "hard") && res.null.split(",").every(d => d === "medium"), "plan sets for new topics: grades 11 and 12 hard, no grade medium (the floor)", res);
};

scen.focus = async () => {
  const { browser, page, log } = await fresh(OLD_USER, { width: 1024, height: 800 });
  await page.click("#gradeNotNow");
  await page.click(".section-card[data-section=math]"); await L.waitScreen(page, "quiz", 60000);
  await page.focus("#navToggle");
  const r = [];
  for (const w of [700, 1024, 500, 900]) {
    await page.setViewport({ width: w, height: 800 }); await sleep(250);
    r.push(await page.evaluate(() => ({ id: document.activeElement.id, inBottom: !!document.activeElement.closest("#quizBottom") })));
  }
  check(r.every(x => x.id === "navToggle") && r[0].inBottom === false && r[1].inBottom === true, "the navigator button keeps focus as it moves between header and bottom bar", r);
  // the open navigator panel: focus on a question button inside it survives too
  await page.click("#navToggle"); await sleep(150);
  await page.focus("#navGrid button");
  await page.setViewport({ width: 600, height: 800 }); await sleep(250);
  check(await page.evaluate(() => !!document.activeElement.closest("#navGrid")), "focus inside the open navigator survives the move");
  // results actions across 1024
  await page.setViewport({ width: 1280, height: 800 }); await sleep(200);
  await page.evaluate(() => { currentQuestions.forEach((q, i) => { goToQuestion(i); if (!q._spr) selectOption(q.correct); else { const inp = document.getElementById("sprInput"); inp.value = q.answers[0]; inp.dispatchEvent(new Event("input", { bubbles: true })); } handleSubmit(); }); showResults(); });
  await L.waitScreen(page, "results");
  await page.focus("#againBtn");
  await page.setViewport({ width: 900, height: 800 }); await sleep(250);
  const a = await page.evaluate(() => document.activeElement.id);
  await page.setViewport({ width: 1280, height: 800 }); await sleep(250);
  const b = await page.evaluate(() => document.activeElement.id);
  check(a === "againBtn" && b === "againBtn", "a focused result button keeps focus as the buttons move at 1024px", { a, b });
  check(log.errors.length === 0, "no page errors", log.errors);
  await browser.close();
};

scen.wide = async () => {
  const { browser, page, log } = await fresh({ "sat-prep-profile": JSON.stringify({ test: "psat", onboarded: true, gradeAsked: true }) }, { width: 1599, height: 1000 });
  const measure = () => page.evaluate(() => {
    const r = (s) => document.querySelector(s).getBoundingClientRect();
    const app = r("#landing");
    const lines = (el) => { const cs = getComputedStyle(el); const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.3; return Math.round(el.getBoundingClientRect().height / lh); };
    return { cols: getComputedStyle(document.querySelector(".dash")).gridTemplateColumns.split(" ").length, main: Math.round(r(".dash-main").width),
      width: Math.round(app.width), left: Math.round(app.left), right: Math.round(innerWidth - app.right),
      statusLines: [".study-timer-label", ".study-timer-reset", ".dash-status .dash-title", "#goalText"].map(s => lines(document.querySelector(s))) };
  });
  let prev = await measure();
  info("1599: " + JSON.stringify(prev));
  for (const w of [1600, 1700, 1920, 2047, 2048, 2560]) {
    await page.setViewport({ width: w, height: 1000 }); await sleep(250);
    const m = await measure();
    info(w + ": " + JSON.stringify(m));
    check(m.main >= prev.main, w + "px: the main column is at least as wide as at the previous width (" + prev.main + "px)", m);
    check(m.statusLines.every(n => n <= 1), w + "px: status labels on one line (study time, resets, Today, goal)", m.statusLines);
    check(m.cols === 2, w + "px: two dashboard columns", m.cols);
    if (w >= 2048) {
      const inner = await page.evaluate(() => { const a = document.getElementById("todayCard").getBoundingClientRect(), b = document.getElementById("progressChart").getBoundingClientRect(), c = document.querySelector(".practice-block").getBoundingClientRect(); return { side: Math.abs(a.top - b.top) < 2 && b.left > a.right, practiceBelow: c.top >= Math.max(a.bottom, b.bottom) - 1 }; });
      check(inner.side && inner.practiceBelow, w + "px: plan and progress side by side, Practice below across both", inner);
    }
    prev = m;
    const o = await L.overflowReport(page);
    check(o.offenders.length === 0 && o.scrollWidth <= o.vw, w + "px: no horizontal overflow", o.offenders);
    if (w === 2560) check(m.left <= w * 0.12 && m.right <= w * 0.12, "2560: side margins at most 12% each", m);
    if (w === 1920) await L.shot(page, "p4a-landing-1920", false);
    if (w === 2560) await L.shot(page, "p4a-landing-2560", false);
  }
  const chart = await page.evaluate(() => { const c = document.getElementById("progressChart"); return { empty: c.classList.contains("is-empty"), h: Math.round(c.getBoundingClientRect().height) }; });
  check(chart.empty && chart.h <= 90, "fresh profile: the Daily progress card is one compact line", chart);
  // with data the chart is full size again
  await page.setViewport({ width: 1440, height: 900 });
  await playSet(page, "math", true);
  const c = await page.evaluate(() => ({ empty: document.getElementById("progressChart").classList.contains("is-empty"), h: Math.round(document.getElementById("progressChart").getBoundingClientRect().height) }));
  check(!c.empty && c.h > 200, "after a set the chart shows at full size", c);
  check(log.errors.length === 0, "no page errors", log.errors);
  await browser.close();
};

scen.label = async () => {
  const { browser, page, log } = await fresh({ ...OLD_USER, "sat-prep-profile": JSON.stringify({ test: "psat", onboarded: true, gradeAsked: true }) });
  const labels = {};
  for (const [section, diff] of [["math", "mixed"], ["math", "auto"], ["math", "hard"], ["rw", "mixed"], ["mixed", "mixed"], ["mixed", "auto"]]) {
    await page.click(`[data-options-for="${section}"]`); await sleep(300);
    await page.click(`#practiceForm input[name="difficulty"][value="${diff}"]`);
    await page.click("#practiceStart"); await L.waitScreen(page, "quiz", 60000);
    labels[section + ":" + diff] = await page.$eval("#sectionLabel", e => e.textContent);
    await page.evaluate(() => leaveQuiz()); await L.waitScreen(page, "landing");
  }
  info(JSON.stringify(labels));
  check(Object.values(labels).every(l => !/·\s*$/.test(l) && !/·\s*·/.test(l)), "no set label ends with (or doubles) a separator", labels);
  check(/Mixed difficulty/.test(labels["math:mixed"]) && /Mixed difficulty/.test(labels["mixed:mixed"]) && /Hard/.test(labels["math:hard"]), "an explicit Mixed or Hard is named in the label", labels);
  check(!/·/.test(labels["math:auto"]) && !/·/.test(labels["mixed:auto"]), "Auto (the default) adds nothing to the label", labels);
  check(log.errors.length === 0, "no page errors", log.errors);
  await browser.close();
};

scen.target = async () => {
  // dashboard prompt: the PSAT 8/9 profile's 1000 is 1080 on PSAT/NMSQT & PSAT 10 (320–1520) → SAT (400–1600): 63.3% → 1160
  let { browser, page, log } = await fresh(OLD_USER);
  check(await page.evaluate(() => [convertTarget(1080, "psat", "sat"), convertTarget(1520, "psat", "sat"), convertTarget(400, "sat", "psat"), convertTarget(1600, "sat", "psat"), convertTarget(1000, "psat89", "psat")].join()) === "1160,1600,320,1520,1080",
    "convertTarget keeps the position in the range, rounds to 10, stays in range");
  await page.click('.gp-grade[data-grade="11"]'); await sleep(200);
  await page.click("#gradeOfferSwitch"); await sleep(300);
  let p = await profile(page);
  const note = await page.evaluate(() => ({ shown: !document.getElementById("goalNote").hidden, text: document.getElementById("goalNote").textContent.replace(/\s+/g, " ").trim(), target: document.getElementById("goalTarget").textContent }));
  check(p.test === "sat" && p.targetScore === 1160, "switching from the dashboard converts the target (1080 → 1160)", p);
  check(note.shown && /Target changed to 1160 on the SAT scale\. Edit/.test(note.text) && /1160/.test(note.target), "the goal card says so, with Edit", note);
  await L.shot(page, "p4a-target-note-1440", false);
  await page.click("#goalNoteEdit"); await sleep(250);
  check(await page.evaluate(() => settingsDialog.open && document.getElementById("settingsTarget").value === "1160" && document.getElementById("goalNote").hidden), "Edit opens Settings at the new target and clears the note");
  // Settings: the grade note's switch converts the typed target before saving
  await page.select("#settingsGrade", "10"); await sleep(100);
  await page.click("#settingsForm [data-grade-switch]"); await sleep(100);
  const st = await page.evaluate(() => ({ v: document.getElementById("settingsTarget").value, note: document.querySelector("#settingsForm [data-target-note]").textContent, hidden: document.querySelector("#settingsForm [data-target-note]").hidden }));
  check(st.v === "1080" && !st.hidden && /from 1160 \(SAT scale\) to 1080 on the PSAT\/NMSQT & PSAT 10 scale/.test(st.note), "Settings: taking the grade's scale converts the target in the form, with a note", st);
  // choosing a test by hand converts too
  await page.select("#settingsTest", "sat"); await sleep(100);
  check(await page.$eval("#settingsTarget", i => i.value) === "1160", "Settings: picking another test by hand converts the target");
  await page.click("#settingsForm button[type=submit]"); await sleep(200);
  p = await profile(page);
  check(p.test === "sat" && p.targetScore === 1160 && p.grade === 10, "saved on the new scale", p);
  await browser.close();
  // onboarding: target typed, then the grade moves the test
  ({ browser, page, log } = await fresh({}));
  await page.type("#onboardTarget", "1000");
  await page.select("#onboardGrade", "11"); await sleep(100);
  const ob = await page.evaluate(() => ({ test: document.getElementById("onboardTest").value, v: document.getElementById("onboardTarget").value, note: document.querySelector("#onboardForm [data-target-note]").textContent }));
  check(ob.test === "sat" && ob.v === "1080" && /to 1080 on the SAT scale/.test(ob.note), "onboarding: a typed target follows the grade's test (1000 on PSAT/NMSQT & PSAT 10 → 1080), with a note", ob);
  await page.click("#onboardForm button[type=submit]"); await L.waitScreen(page, "landing");
  p = await profile(page);
  check(p.targetScore === 1080 && p.test === "sat", "onboarding saves the converted target", p);
  check(log.errors.length === 0, "no page errors", log.errors);
  await browser.close();
};

scen.phone = async () => {
  const { browser, page, log } = await fresh(OLD_USER, { width: 360, height: 740 });
  const o1 = await L.overflowReport(page);
  check(o1.offenders.length === 0 && o1.smallTargets.length === 0, "360: grade prompt fits, targets ≥ 44px", { off: o1.offenders, small: o1.smallTargets });
  await L.shot(page, "p4a-prompt-360", true);
  await page.click('.gp-grade[data-grade="12"]'); await sleep(200);
  const o2 = await L.overflowReport(page);
  check(o2.offenders.length === 0, "360: the scale offer fits", o2.offenders);
  await L.shot(page, "p4a-offer-360", false);
  await page.click("#gradeOfferKeep");
  await page.click('[data-options-for="math"]'); await sleep(400);
  const o3 = await L.overflowReport(page);
  check(o3.offenders.length === 0 && o3.smallTargets.length === 0, "360: practice dialog with four difficulty choices fits", { off: o3.offenders, small: o3.smallTargets });
  await L.shot(page, "p4a-practice-360", false);
  await page.click("#practiceCancel");
  await page.click("#settingsBtn"); await sleep(200);
  const o4 = await L.overflowReport(page);
  check(o4.offenders.length === 0, "360: settings with grade fits", o4.offenders);
  await page.keyboard.press("Escape");
  const s2 = await fresh({}, { width: 360, height: 740 });
  const o5 = await L.overflowReport(s2.page);
  check(o5.offenders.length === 0, "360: onboarding with grade fits", o5.offenders);
  await L.shot(s2.page, "p4a-onboard-360", true);
  await s2.browser.close();
  check(log.errors.length === 0, "no page errors", log.errors);
  await browser.close();
};

(async () => {
  const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(scen);
  for (const n of names) {
    console.log("\n=== " + n + " ===");
    try { await scen[n](); } catch (e) { check(false, n + " crashed", String(e.stack || e).slice(0, 600)); }
  }
  process.exit(L.summary() ? 1 : 0);
})();
