#!/usr/bin/env node
/*
 * Phase 4a exploratory checks (tester's own, independent of p4a-test.js).
 *   prompt    old profile: grade prompt Switch / Keep; target score across the switch
 *   label     explicit Mixed (saved by this version) set label in the quiz header
 *   settings  grade note + "Use the … scale" + Save goal keeps other fields
 *   toast     level up after 3 strong Math sets, down after 3 weak; no immediate flip back
 *   cards     Auto label on each section card for each grade
 *   focus     navigator focus across 1280 → 900 → 700 → 1280 resizes
 *   wide      dashboard 1600 / 1920 / 2560: column widths, margins, wrapping
 *   phone     360 / 390 / 430: grade prompt + practice dialog fit
 *   node tests/p4a-explore-test.js [scenario...]
 */
const L = require("./lib");
const { check, info, sleep } = L;

async function fresh(seed, viewport) {
  const { browser } = await L.launch({ viewport: viewport || { width: 1440, height: 900 } });
  const page = await browser.newPage();
  const log = L.instrument(page);
  await page.goto(L.BASE + "x", { waitUntil: "domcontentloaded" }).catch(() => {});
  await page.evaluate((s) => { localStorage.clear(); for (const [k, v] of Object.entries(s || {})) localStorage.setItem(k, v); }, seed || {});
  await page.goto(L.BASE, { waitUntil: "networkidle0" });
  await sleep(300);
  return { browser, page, log };
}
const real = (log) => log.errors.concat(log.failed.filter(f => !/\/x$|favicon\.ico/.test(f)));
const clip = (ov) => ov.clipped.filter(c => !/sr-only/.test(c));
const prof = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("sat-prep-profile")));

// What 4fe45e4 writes for an onboarded user who practised with defaults. Its test, PSAT 8/9, left the
// site on 2026-11-29: the profile opens on PSAT/NMSQT & PSAT 10 with the target moved by position
// (1200 of 240–1440 → 1280 of 320–1520).
const oldUser = (extra = {}) => ({
  "sat-prep-profile": JSON.stringify({ test: "psat89", testDate: "2027-03-01", targetScore: 1200, onboarded: true, ...extra }),
  "sat-prep-practice": JSON.stringify({ math: { topics: [], difficulty: "mixed", length: 10 } }),
});

async function playSet(page, section, right) {
  await page.click(`.section-card[data-section=${section}]`); await L.waitScreen(page, "quiz", 60000);
  await page.evaluate(() => { if (!window.__spy) { window.__spy = 1; const o = celebrate; window.celebrate = (...a) => { (window.__toasts = window.__toasts || []).push(a[1]); return o(...a); }; } window.__toasts = []; });
  await page.evaluate((right) => { currentQuestions.forEach((q, i) => { goToQuestion(i); if (q._spr) { const inp = document.getElementById("sprInput"); inp.value = right ? q.answers[0] : "99999"; inp.dispatchEvent(new Event("input", { bubbles: true })); } else selectOption(typeof right === "number" ? (i < right ? q.correct : (q.correct + 1) % 4) : right ? q.correct : (q.correct + 1) % 4); handleSubmit(); }); }, right);
  await page.evaluate(() => showResults()); await L.waitScreen(page, "results");
  const toast = await page.evaluate(() => (window.__toasts || []).join(" | "));
  await page.click("#menuBtn"); await L.waitScreen(page, "landing");
  return toast;
}

const scen = {};

scen.prompt = async () => {
  for (const choice of ["switch", "keep"]) {
    const { browser, page, log } = await fresh(oldUser());
    check(await L.visible(page, "#gradePrompt"), `${choice}: prompt shows for an old profile`);
    await L.shot(page, "p4a-x-prompt-1440", false);
    await page.click('.gp-grade[data-grade="11"]'); await sleep(200);
    const offer = await page.$eval("#gradeOfferText", e => e.textContent);
    info("offer: " + offer);
    check(await L.visible(page, "#gradeOffer"), `${choice}: grade 11 on PSAT/NMSQT & PSAT 10 offers the SAT scale`);
    await page.click(choice === "switch" ? "#gradeOfferSwitch" : "#gradeOfferKeep"); await sleep(300);
    const p = await prof(page);
    check(p.grade === 11 && p.gradeAsked === true, `${choice}: grade saved, asked`, p);
    check(p.test === (choice === "switch" ? "sat" : "psat"), `${choice}: test ${choice === "switch" ? "switched" : "kept"}`, p.test);
    // Fix round: the target moves with the scale (PSAT/NMSQT 1280 → SAT 1360, same place in the range).
    check(p.targetScore === (choice === "switch" ? 1360 : 1280) && p.testDate === "2027-03-01", `${choice}: target ${choice === "switch" ? "converted" : "kept"}, date kept`, p);
    if (choice === "switch") {
      const gn = await page.evaluate(() => ({ hidden: document.getElementById("goalNote").hidden, t: document.getElementById("goalNote").textContent.trim() }));
      check(!gn.hidden && /1360 on the SAT scale/.test(gn.t), "switch: goal card says the target changed", gn);
    }
    check(!(await L.visible(page, "#gradePrompt")), `${choice}: prompt closed`);
    const cards = await page.$$eval("[data-setup-for]", els => els.map(e => e.dataset.setupFor + "=" + e.textContent));
    info("cards: " + cards.join(" / "));
    check(cards.every(c => /Auto · Hard/.test(c)), `${choice}: legacy mixed reads Auto · Hard at grade 11`, cards);
    const goalTxt = await page.evaluate(() => document.querySelector(".goal-card, #goalCard, [id*=goal]")?.innerText || "");
    info("goal: " + goalTxt.replace(/\s+/g, " ").slice(0, 160));
    await page.reload({ waitUntil: "networkidle0" }); await sleep(300);
    check(!(await L.visible(page, "#gradePrompt")), `${choice}: prompt doesn't come back after reload`);
    check(real(log).length === 0, `${choice}: no errors`, real(log));
    await browser.close();
  }
  // Target out of range on the new scale (PSAT 8/9 300 → SAT min 400).
  {
    const { browser, page } = await fresh(oldUser({ targetScore: 300 }));
    await page.click('.gp-grade[data-grade="12"]'); await sleep(200);
    await page.click("#gradeOfferSwitch"); await sleep(300);
    const p = await page.evaluate(() => loadProfile());
    const shown = await page.evaluate(() => document.body.innerText.match(/target[^\n]*/i)?.[0] || "");
    info("after switch with 300 target: loadProfile=" + JSON.stringify(p) + " shown: " + shown);
    check(p.targetScore === 460, "target 300 (PSAT 8/9, so 380 on PSAT/NMSQT) converts to 460 (SAT)", p);
    await browser.close();
  }
  // Not now
  {
    const { browser, page } = await fresh(oldUser());
    await page.click("#gradeNotNow"); await sleep(200);
    const p = await prof(page);
    check(p.gradeAsked === true && !p.grade, "Not now stores gradeAsked without a grade", p);
    await page.reload({ waitUntil: "networkidle0" });
    check(!(await L.visible(page, "#gradePrompt")), "Not now: prompt gone after reload");
    await browser.close();
  }
};

scen.label = async () => {
  const { browser, page, log } = await fresh({ ...oldUser({ gradeAsked: true }),
    "sat-prep-practice": JSON.stringify({ math: { topics: [], difficulty: "mixed", length: 10, v: 2 } }) });
  const card = await page.$eval('[data-setup-for="math"]', e => e.textContent);
  info("card: " + card);
  check(/Mixed difficulty/.test(card), "explicit Mixed (v:2) stays Mixed", card);
  await page.click(".section-card[data-section=math]"); await L.waitScreen(page, "quiz", 60000);
  const label = await page.evaluate(() => document.querySelector(".quiz-meta, #quizSection, .quiz-section")?.textContent.trim());
  const setLabel = await page.evaluate(() => typeof currentSetLabel !== "undefined" ? currentSetLabel : null);
  info("quiz header: " + JSON.stringify(label) + " setLabel: " + JSON.stringify(setLabel));
  check(!/·\s*$/.test(String(label).trim()) && !/·\s*$/.test(String(setLabel || "").trim()), "set label has no dangling ' · '", { label, setLabel });
  await L.shot(page, "p4a-x-mixed-label", false);
  check(real(log).length === 0, "no errors", real(log));
  await browser.close();
};

scen.settings = async () => {
  const { browser, page, log } = await fresh(oldUser({ gradeAsked: true, test: "sat", targetScore: 1360 }));
  await page.click("#settingsBtn"); await sleep(300);
  await page.select("#settingsGrade", "10"); await sleep(150);
  const note = await page.$eval("#settingsForm [data-grade-note]", e => ({ hidden: e.hidden, t: e.textContent }));
  check(!note.hidden && /PSAT\/NMSQT/.test(note.t), "Settings grade 10 note offers PSAT/NMSQT", note);
  await L.shot(page, "p4a-x-settings-note", false);
  await page.click("#settingsForm [data-grade-switch]"); await sleep(150);
  const st = await page.evaluate(() => ({ test: settingsTest.value, focus: document.activeElement.id, noteHidden: document.querySelector("#settingsForm [data-grade-note]").hidden, target: settingsTarget.value, hint: document.querySelector("#settingsForm [data-target-hint]")?.textContent }));
  check(st.test === "psat" && st.noteHidden && st.focus === "settingsTest", "switch button sets test, hides note, focuses test", st);
  await page.click("#settingsForm button[type=submit]"); await sleep(300);
  const p = await prof(page);
  check(st.target === "1280", "switch converts the typed target 1360 (SAT) to 1280 (PSAT/NMSQT)", st);
  check(p.grade === 10 && p.test === "psat" && p.targetScore === 1280 && p.testDate === "2027-03-01", "Save goal stores grade + test + converted target, keeps date", p);
  // Grade 12 but keep PSAT/NMSQT (manual): note shows, save without switching.
  await page.select("#settingsGrade", "12"); await sleep(100);
  await page.click("#settingsForm button[type=submit]"); await sleep(300);
  const p2 = await prof(page);
  check(p2.grade === 12 && p2.test === "psat", "grade 12 saved without forcing SAT", p2);
  // Clear grade
  await page.select("#settingsGrade", ""); await page.click("#settingsForm button[type=submit]"); await sleep(300);
  const p3 = await prof(page);
  check(p3.grade === null && p3.gradeAsked === true, "grade cleared to Not set; prompt stays away", p3);
  await page.keyboard.press("Escape"); await sleep(300);
  check(!(await L.visible(page, "#gradePrompt")), "no prompt after clearing grade in Settings");
  const lvl = await page.$eval("#skillLevel", e => e.textContent);
  info("skill line no grade: " + lvl);
  check(real(log).length === 0, "no errors", real(log));
  await browser.close();
};

scen.toast = async () => {
  // Fix round: a move needs the newest sets since the last move holding >= 40 answers (4 x 10, 8 x 5, 2 x 20).
  const { browser, page, log } = await fresh(oldUser({ gradeAsked: true }));
  const toasts = [];
  for (let i = 0; i < 4; i++) toasts.push(await playSet(page, "math", true));
  let lv = await page.evaluate(() => JSON.parse(localStorage.getItem("sat-prep-level")));
  info("after 4 strong: " + JSON.stringify(lv.math) + " toasts: " + JSON.stringify(toasts));
  check(lv.math.tier === "medium-hard", "4 strong 10-question math sets: medium → medium-hard", lv.math);
  check(toasts.slice(0, 3).every(t => !/level/i.test(t)) && /level up/i.test(toasts[3]), "level-up toast only on the fourth set", toasts);
  const line = await page.$eval("#skillLevel", e => e.textContent);
  check(/Math level: Medium–hard/.test(line), "dashboard shows Math Medium–hard", line);
  const card = await page.$eval('[data-setup-for="math"]', e => e.textContent);
  check(/Auto · Medium–hard/.test(card), "math card follows", card);
  const weak = [];
  for (let i = 0; i < 3; i++) weak.push(await playSet(page, "math", false));
  lv = await page.evaluate(() => JSON.parse(localStorage.getItem("sat-prep-level")));
  check(lv.math.tier === "medium-hard" && weak.every(t => !/level/i.test(t)), "three weak sets after a move: no flip back yet", lv.math);
  const t4 = await playSet(page, "math", false);
  lv = await page.evaluate(() => JSON.parse(localStorage.getItem("sat-prep-level")));
  check(lv.math.tier === "medium" && /level: Medium/.test(t4), "fourth weak set: back down to Medium with a toast", { lv: lv.math, t4 });
  info("down toast: " + t4);
  // 5-question sets: 8 of them make a window; 7 don't.
  await page.evaluate(() => savePractice("math", { topics: [], difficulty: "auto", length: 5 }));
  await page.reload({ waitUntil: "networkidle0" });
  const five = [];
  for (let i = 0; i < 8; i++) five.push(await playSet(page, "math", true));
  lv = await page.evaluate(() => JSON.parse(localStorage.getItem("sat-prep-level")));
  check(five.slice(0, 7).every(t => !/level/i.test(t)) && lv.math.tier === "medium-hard" && /level up/i.test(five[7]), "eight strong 5-question sets move up; seven don't", { lv: lv.math, five });
  check(real(log).length === 0, "no errors", real(log));
  await browser.close();
  {
    const { browser, page } = await fresh(oldUser({ grade: 12, gradeAsked: true }));
    for (let i = 0; i < 4; i++) await playSet(page, "math", true);
    const line = await page.$eval("#skillLevel", e => e.textContent);
    info("grade 12 strong: " + line);
    check(/Math level: Hard.*top level for now/.test(line), "hard + strong shows 'top level for now'", line);
    check(!/SAT[- ]level/i.test(await page.evaluate(() => document.body.innerText)), "no claim of SAT-level content");
    await browser.close();
  }
};

// Target conversion at the ends of the ranges, empty target, cancel, goal-note Edit.
scen.convert = async () => {
  const cases = [["psat89", 240, "sat", 400], ["psat89", 1440, "sat", 1600], ["sat", 1600, "psat89", 1440], ["sat", 400, "psat89", 240],
    ["psat", 1520, "psat89", 1440], ["psat", 320, "sat", 400], ["sat", 1590, "psat", 1510]];
  const { browser, page, log } = await fresh(oldUser({ gradeAsked: true }));
  const unit = await page.evaluate((cases) => cases.map(([f, n, t]) => convertTarget(n, f, t)), cases);
  check(unit.every((v, i) => v === cases[i][3]), "convertTarget at the range ends", { got: unit, want: cases.map(c => c[3]) });
  const rt = await page.evaluate(() => { const bad = []; for (const [a, b] of [["psat89", "sat"], ["psat89", "psat"], ["psat", "sat"]]) for (let n = 0; n < 2000; n += 10) { const lo = { psat89: 240, psat: 320, sat: 400 }[a], hi = lo + 1200; if (n < lo || n > hi) continue; const m = convertTarget(n, a, b); if (convertTarget(m, b, a) !== n || m % 10) bad.push([a, b, n, m]); } return bad; });
  check(rt.length === 0, "conversion round-trips for every valid target", rt.slice(0, 5));
  // Settings: manual test change converts with a note; empty target stays empty with no note; cancel resets.
  await page.click("#settingsBtn"); await sleep(300);
  await page.select("#settingsTest", "sat"); await sleep(100);
  let st = await page.evaluate(() => ({ v: settingsTarget.value, note: document.querySelector("#settingsForm [data-target-note]"), }));
  st = await page.evaluate(() => { const n = document.querySelector("#settingsForm [data-target-note]"); return { v: settingsTarget.value, hidden: n.hidden, t: n.textContent }; });
  check(st.v === "1360" && !st.hidden && /1280 \(PSAT\/NMSQT & PSAT 10 scale\) to 1360/.test(st.t), "Settings manual test change converts with a note", st);
  await page.select("#settingsTest", "psat"); await sleep(100);
  st = await page.evaluate(() => ({ v: settingsTarget.value, t: document.querySelector("#settingsForm [data-target-note]").textContent }));
  check(st.v === "1280", "switching back restores 1280", st);
  await page.select("#settingsTest", "sat"); await sleep(100);
  await page.click("#settingsClose"); await sleep(300);
  await page.click("#settingsBtn"); await sleep(300);
  st = await page.evaluate(() => { const n = document.querySelector("#settingsForm [data-target-note]"); return { test: settingsTest.value, v: settingsTarget.value, hidden: n.hidden }; });
  check(st.test === "psat" && st.v === "1280" && st.hidden, "closing without saving: reopen shows saved values, no stale note", st);
  await page.$eval("#settingsTarget", el => { el.value = ""; });
  await page.select("#settingsTest", "sat"); await sleep(100);
  st = await page.evaluate(() => { const n = document.querySelector("#settingsForm [data-target-note]"); return { v: settingsTarget.value, hidden: n.hidden }; });
  check(st.v === "" && st.hidden, "empty target: stays empty, no note", st);
  await page.$eval("#settingsTarget", el => { el.value = "1500"; });
  await page.select("#settingsTest", "psat"); await sleep(100);
  st = await page.evaluate(() => ({ v: settingsTarget.value }));
  check(st.v === "1420", "a target typed after the change converts on the next change (1500 SAT → 1420)", st);
  await page.click("#settingsClose"); await sleep(300);
  // Dashboard switch → goal note → Edit opens Settings and clears the note.
  await page.evaluate(() => { const p = loadProfile(); saveProfile({ ...p, grade: null, gradeAsked: false }); });
  await page.reload({ waitUntil: "networkidle0" }); await sleep(300);
  await page.click('.gp-grade[data-grade="12"]'); await sleep(200);
  await page.click("#gradeOfferSwitch"); await sleep(300);
  let gn = await page.evaluate(() => ({ hidden: document.getElementById("goalNote").hidden, t: document.getElementById("goalNote").textContent.trim(), card: document.body.innerText.match(/Target[^\n]*/)?.[0] }));
  check(!gn.hidden && /1360 on the SAT scale/.test(gn.t), "goal note after the prompt switch", gn);
  await L.shot(page, "p4a-x-goal-note", false);
  const ov = await L.overflowReport(page);
  check(clip(ov).length === 0 && ov.offenders.length === 0, "goal note fits", ov.offenders.slice(0, 5));
  await page.click("#goalNoteEdit"); await sleep(300);
  const ed = await page.evaluate(() => ({ open: settingsDialog.open, target: settingsTarget.value, test: settingsTest.value }));
  check(ed.open && ed.target === "1360" && ed.test === "sat", "Edit opens Settings with the converted target", ed);
  await page.keyboard.press("Escape"); await sleep(300);
  gn = await page.evaluate(() => document.getElementById("goalNote").hidden);
  check(gn, "the goal note is gone after Edit", gn);
  // and gone after reload
  await page.click("#settingsBtn"); await sleep(200); await page.keyboard.press("Escape");
  check(real(log).length === 0, "no errors", real(log));
  await browser.close();
  // prompt Switch with no target: no note
  {
    const { browser, page } = await fresh(oldUser({ targetScore: undefined }));
    await page.click('.gp-grade[data-grade="11"]'); await sleep(200); await page.click("#gradeOfferSwitch"); await sleep(300);
    const r = await page.evaluate(() => ({ note: document.getElementById("goalNote").hidden, p: loadProfile() }));
    check(r.note && r.p.targetScore === null && r.p.test === "sat", "no target: switch without a note", r);
    await page.reload({ waitUntil: "networkidle0" });
    await browser.close();
  }
  // goal note gone after reload
  {
    const { browser, page } = await fresh(oldUser());
    await page.click('.gp-grade[data-grade="11"]'); await sleep(200); await page.click("#gradeOfferSwitch"); await sleep(300);
    await page.reload({ waitUntil: "networkidle0" }); await sleep(300);
    check(await page.evaluate(() => document.getElementById("goalNote").hidden), "goal note gone after reload");
    await browser.close();
  }
  // Onboarding: target typed, then grade 11 → SAT converts with a note.
  {
    const { browser, page } = await fresh({}, { width: 390, height: 844 });
    await page.type("#onboardTarget", "1200"); await page.select("#onboardGrade", "11"); await sleep(150);
    const r = await page.evaluate(() => { const n = document.querySelector("#onboardForm [data-target-note]"); return { test: onboardTest.value, v: document.getElementById("onboardTarget").value, hidden: n.hidden, t: n.textContent }; });
    check(r.test === "sat" && r.v === "1280" && !r.hidden, "onboarding: grade 11 converts a typed target with a note (1200 on the default PSAT/NMSQT & PSAT 10 → 1280 SAT)", r);
    await L.shot(page, "p4a-x-onboard-note-390", true);
    await browser.close();
  }
};

// Set labels on the quiz badge and the results screen.
scen.labels = async () => {
  const want = [
    [{ topics: [], difficulty: "auto", length: 10 }, "Math"],
    [{ topics: [], difficulty: "mixed", length: 10 }, "Math · Mixed difficulty"],
    [{ topics: [], difficulty: "hard", length: 10 }, "Math · Hard"],
    [{ topics: ["geometry"], difficulty: "auto", length: 10 }, "Math · Geometry"],
    [{ topics: ["geometry"], difficulty: "mixed", length: 10 }, "Math · Geometry · Mixed difficulty"],
  ];
  const { browser, page, log } = await fresh(oldUser({ gradeAsked: true }));
  for (const [opts, label] of want) {
    await page.evaluate((o) => savePractice("math", o), opts);
    await page.reload({ waitUntil: "networkidle0" });
    await page.click(".section-card[data-section=math]"); await L.waitScreen(page, "quiz", 60000);
    const badge = await page.$eval("#sectionLabel", e => e.textContent.trim());
    await page.evaluate(() => { currentQuestions.forEach((q, i) => { goToQuestion(i); if (q._spr) { const inp = document.getElementById("sprInput"); inp.value = q.answers[0]; inp.dispatchEvent(new Event("input", { bubbles: true })); } else selectOption(q.correct); handleSubmit(); }); showResults(); });
    await L.waitScreen(page, "results");
    const res = await page.evaluate(() => document.getElementById("results").innerText);
    check(badge === label, `badge for ${JSON.stringify(opts)}`, { badge, label });
    check(!/·\s*(\n|$)/.test(res), `results text has no dangling separator (${label})`, res.slice(0, 200));
    await page.click("#menuBtn"); await L.waitScreen(page, "landing");
  }
  check(real(log).length === 0, "no errors", real(log));
  await browser.close();
};

scen.cards = async () => {
  for (const g of [null, 8, 9, 10, 11, 12]) {
    const { browser, page } = await fresh({ "sat-prep-profile": JSON.stringify({ onboarded: true, gradeAsked: true, ...(g ? { grade: g } : {}) }) });
    const cards = await page.$$eval("[data-setup-for]", els => els.map(e => e.dataset.setupFor + ": " + e.textContent));
    const lvl = await page.$eval("#skillLevel", e => e.textContent);
    info(`grade ${g}: ${cards.join(" | ")} || ${lvl}`);
    const want = { null: "Medium", 8: "Easy", 9: "Medium", 10: "Medium–hard", 11: "Hard", 12: "Hard" }[g];
    check(cards.every(c => c.includes("Auto · " + want)), `grade ${g}: all cards Auto · ${want}`, cards);
    await browser.close();
  }
};

scen.focus = async () => {
  const { browser, page, log } = await fresh(oldUser({ gradeAsked: true }), { width: 1280, height: 800 });
  await page.click(".section-card[data-section=math]"); await L.waitScreen(page, "quiz", 60000);
  await page.focus("#navToggle");
  const seq = [];
  for (const w of [1000, 900, 700, 1100, 1280]) {
    await page.setViewport({ width: w, height: 800 }); await sleep(300);
    seq.push(w + ":" + await page.evaluate(() => document.activeElement.id || document.activeElement.tagName));
  }
  check(seq.every(s => s.endsWith("navToggle")), "navToggle keeps focus across resizes", seq);
  // Results buttons across 1024
  await page.evaluate(() => { currentQuestions.forEach((q, i) => { goToQuestion(i); if (q._spr) { const inp = document.getElementById("sprInput"); inp.value = q.answers[0]; inp.dispatchEvent(new Event("input", { bubbles: true })); } else selectOption(q.correct); handleSubmit(); }); showResults(); });
  await L.waitScreen(page, "results"); await sleep(300);
  await page.focus("#menuBtn");
  const r = [];
  for (const w of [900, 1280, 800]) { await page.setViewport({ width: w, height: 800 }); await sleep(300); r.push(w + ":" + await page.evaluate(() => document.activeElement.id || document.activeElement.tagName)); }
  check(r.every(s => s.endsWith("menuBtn")), "result button keeps focus across 1024", r);
  check(real(log).length === 0, "no errors", real(log));
  await browser.close();
};

scen.wide = async () => {
  for (const [w, h] of [[1599, 900], [1600, 900], [1920, 1080], [2047, 1152], [2048, 1152], [2560, 1440]]) {
    for (const fresh_ of [true, false]) {
      const seed = fresh_ ? { "sat-prep-profile": JSON.stringify({ onboarded: true }) } : oldUser({ gradeAsked: true });
      const { browser, page, log } = await fresh(seed, { width: w, height: h });
      const m = await page.evaluate(() => {
        const r = (s) => document.querySelector(s)?.getBoundingClientRect();
        const app = r(".app"), dash = r(".dash");
        const cols = getComputedStyle(document.querySelector(".dash")).gridTemplateColumns;
        const cards = [...document.querySelectorAll(".section-card")].map(e => Math.round(e.getBoundingClientRect().height));
        const summaries = [...document.querySelectorAll("[data-setup-for]")].map(e => Math.round(e.getBoundingClientRect().height));
        return { appL: Math.round(app.left), appW: Math.round(app.width), cols, scrollW: document.documentElement.scrollWidth, vw: innerWidth, cards, summaries,
          docH: document.documentElement.scrollHeight, skill: Math.round(r("#skillLevel").height),
          plan: (({ left, top, width }) => [Math.round(left), Math.round(top), Math.round(width)])(r("#planTasks")?.width ? document.getElementById("planTasks").closest("section").getBoundingClientRect() : null || r(".dash")),
          chart: (({ left, top, width, height }) => [Math.round(left), Math.round(top), Math.round(width), Math.round(height)])(r("#progressChart")),
          timerLabel: (() => { const e = document.querySelector(".study-timer-label"); return e ? Math.round(e.getBoundingClientRect().height) : null; })() };
      });
      const ov = await L.overflowReport(page);
      info(`${w} ${fresh_ ? "fresh" : "used"}: ${JSON.stringify(m)}`);
      check(m.scrollW <= m.vw && ov.offenders.length === 0, `${w} ${fresh_ ? "fresh" : "used"}: no horizontal overflow`, ov.offenders.slice(0, 5));
      check(clip(ov).length === 0, `${w}: no clipped text`, clip(ov).slice(0, 5));
      check(m.appL <= Math.max(160, w * 0.06), `${w}: side margin ≤ max(160px, 6vw)`, m.appL);
      check(new Set(m.cards).size === 1 || Math.max(...m.cards) - Math.min(...m.cards) < 4, `${w}: practice cards equal height`, m.cards);
      await L.shot(page, `p4a-x-dash-${w}-${fresh_ ? "fresh" : "used"}`, true);
      check(real(log).length === 0, "no errors", real(log));
      await browser.close();
    }
  }
};

// Wide dashboards with real progress (chart drawn): plan and chart side by side from 2048.
scen.widedata = async () => {
  const { browser, page, log } = await fresh(oldUser({ gradeAsked: true }), { width: 1440, height: 900 });
  await playSet(page, "math", 7); await playSet(page, "rw", 6);
  await page.evaluate(() => { const s = loadScores(); const d = new Date(); for (let i = 1; i < 10; i++) { const k = new Date(d - i * 864e5).toISOString().slice(0, 10); s[k] = JSON.parse(JSON.stringify(s[Object.keys(s)[0]])); } localStorage.setItem("sat-prep-scores", JSON.stringify(s)); });
  for (const [w, h] of [[1599, 900], [1600, 900], [1920, 1080], [2048, 1152], [2560, 1440], [390, 844], [360, 640]]) {
    await page.setViewport({ width: w, height: h }); await page.reload({ waitUntil: "networkidle0" }); await sleep(400);
    const m = await page.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); const c = r("#progressChart"), p = document.getElementById("planTasks").closest("section").getBoundingClientRect(); const svg = r("#progressSvg");
      return { chart: [Math.round(c.left), Math.round(c.top), Math.round(c.width), Math.round(c.height)], plan: [Math.round(p.left), Math.round(p.top), Math.round(p.width), Math.round(p.height)], svg: [Math.round(svg.width), Math.round(svg.height)], empty: document.getElementById("progressChart").classList.contains("is-empty") }; });
    const ov = await L.overflowReport(page);
    info(`${w} data: ${JSON.stringify(m)}`);
    check(ov.scrollWidth <= ov.vw && ov.offenders.length === 0 && clip(ov).length === 0, `${w} with data: no overflow or clipping`, { off: ov.offenders.slice(0, 5), clip: clip(ov).slice(0, 5) });
    check(!m.empty && m.svg[0] >= Math.min(300, w - 80), `${w}: chart drawn at a usable width`, m);
    await L.shot(page, `p4a-x-data-${w}`, w < 1000);
  }
  check(real(log).length === 0, "no errors", real(log));
  await browser.close();
};

scen.phone = async () => {
  for (const [w, h] of [[360, 640], [390, 844], [430, 900]]) {
    const { browser, page, log } = await fresh(oldUser(), { width: w, height: h });
    let ov = await L.overflowReport(page);
    check(ov.scrollWidth <= ov.vw && ov.offenders.length === 0 && clip(ov).length === 0, `${w}: prompt fits`, { off: ov.offenders.slice(0, 5), clip: clip(ov).slice(0, 5) });
    const tgt = ov.smallTargets.filter(s => /gp-|grade/i.test(s));
    check(tgt.length === 0, `${w}: prompt buttons ≥ 44px`, tgt);
    await L.shot(page, `p4a-x-prompt-${w}`, false);
    // Grade 11 on PSAT/NMSQT & PSAT 10 (the old profile's test since PSAT 8/9 left) brings up the offer.
    await page.click('.gp-grade[data-grade="11"]'); await sleep(200);
    ov = await L.overflowReport(page);
    check(ov.offenders.length === 0 && clip(ov).length === 0, `${w}: offer fits`, ov.offenders.slice(0, 5));
    await L.shot(page, `p4a-x-offer-${w}`, false);
    await page.click("#gradeOfferKeep"); await sleep(200);
    await page.click('[data-options-for="math"]'); await sleep(800);
    ov = await L.overflowReport(page);
    const dlg = await page.evaluate(() => { const d = document.querySelector("dialog[open]"); const r = d.getBoundingClientRect(); const segs = [...d.querySelectorAll(".seg-wrap label")].map(l => { const b = l.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width)]; }); return { w: Math.round(r.width), l: Math.round(r.left), segs, note: document.getElementById("practiceLevelNote").textContent }; });
    info(`${w} dialog: ${JSON.stringify(dlg)}`);
    check(ov.offenders.length === 0 && clip(ov).length === 0, `${w}: practice dialog fits`, { off: ov.offenders.slice(0, 5), clip: clip(ov).slice(0, 5) });
    await L.shot(page, `p4a-x-dialog-${w}`, false);
    check(real(log).length === 0, "no errors", real(log));
    await browser.close();
  }
  // onboarding at 360
  const { browser, page } = await fresh({}, { width: 360, height: 640 });
  await page.select("#onboardGrade", "11"); await sleep(100);
  const t = await page.$eval("#onboardTest", e => e.value);
  check(t === "sat", "onboarding grade 11 picks SAT", t);
  await page.select("#onboardTest", "sat"); await page.select("#onboardGrade", "10"); await sleep(100);
  const t2 = await page.evaluate(() => ({ v: onboardTest.value, note: document.querySelector("#onboardForm [data-grade-note]").textContent }));
  check(t2.v === "sat" && /PSAT\/NMSQT/.test(t2.note), "after a manual test pick, grade doesn't force it; note offers", t2);
  const ov = await L.overflowReport(page);
  check(ov.offenders.length === 0 && clip(ov).length === 0, "360 onboarding fits", ov.offenders.slice(0, 5));
  await L.shot(page, "p4a-x-onboard-360", true);
  await browser.close();
};

(async () => {
  const which = process.argv.slice(2);
  for (const [name, fn] of Object.entries(scen)) {
    if (which.length && !which.includes(name)) continue;
    console.log("\n## " + name);
    try { await fn(); } catch (e) { check(false, name + " threw", String(e && e.stack || e)); }
  }
  process.exit(L.summary() ? 1 : 0);
})();
