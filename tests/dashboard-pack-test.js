#!/usr/bin/env node
/*
 * Pack-driven dashboard (platform plan E1.6): the progress chart, its legend,
 * the estimate card, score history, skill levels, the level estimate and the
 * plan come from the exam pack (pack.dashboard), and for SAT they are exactly
 * what script.js did before (git DASH_BASE_REF, default 6d06eb5, the last
 * commit with them written for rw and math).
 *
 *   node tests/dashboard-pack-test.js         Node checks, then old page vs new page
 *   node tests/dashboard-pack-test.js node    Node checks only
 *
 * Node: COACH.seriesGap equals the old two-section gap rule (target / 2) on
 * random levels and targets; the SAT prior gives the old grade levels; the
 * plan's set order with 2 series is the old one and rotates over 3 series;
 * packs/sat/pack.json's dashboard block.
 *
 * Browser, SAT identity: the old tree (git archive of the ref, served on
 * DASH_OLD_PORT, default 5653) and the working tree (BASE_URL, default :5500)
 * get the same seeded saved progress (score history with old and IRT values,
 * full tests scored both ways, level records, profiles on all three tests,
 * grades, targets, test dates) and session answers, and every capture must be
 * byte-identical: chart SVG, its table, legend markup, the estimate card's
 * markup, skillLevels, levelEstimate, planState, planSig, the plan built from
 * it, the plan card's level line and tasks, the skill-level line, setResponses,
 * and what recordDailyScores / recordLevelSets save. Also the chart colours
 * (computed, light and dark) and screenshots of the chart card in both themes.
 *
 * Browser, a synthetic pack: 3 series (colour slots s1, s3, s4) on a 0–100
 * marks scale with a dashed cut-off line, en-IN dates, a stage-based level
 * prior, a marks estimate card with a percentile band (estimateCard total
 * "sum"), a second pack whose total is one series with a qualifying-only paper
 * (passChip and its threshold) and a third with no total ("none"): the chart,
 * legend, card, levels and plan render from them with no page errors, and SAT
 * renders as before afterwards. Then packs/jee-main/pack.json exactly as the
 * exam-pattern lane wrote it renders the same way.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const L = require("./lib");
const { check, info, BASE } = L;

const ROOT = L.ROOT;
const REF = process.env.DASH_BASE_REF || "6d06eb5";
const OLD_PORT = Number(process.env.DASH_OLD_PORT || 5653);
const NODE_ONLY = process.argv[2] === "node";
const C = require(path.join(ROOT, "coach.js"));

// Seeded random numbers (mulberry32), so every run sees the same scenarios.
function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ── Node ──
function nodeChecks() {
  // The old rule (script.js planState before E1.6), verbatim in effect.
  const oldGap = (level, target) => {
    const names = { rw: "Reading and Writing", math: "Math" };
    if (level.rw === null || level.math === null) return { gapSection: null, gapWhy: "" };
    const half = target !== null ? target / 2 : null;
    const gap = (k) => (half !== null ? half - level[k] : -level[k]);
    const g = gap("math") > gap("rw") ? "math" : gap("rw") > gap("math") ? "rw" : null;
    return { gapSection: g, gapWhy: !g ? "" : half !== null
      ? names[g] + " is furthest below your target (about " + level[g] + " of " + Math.round(half / 10) * 10 + ")."
      : names[g] + " is your lower section right now (about " + level[g] + ")." };
  };
  const R = rng(61);
  const series = [{ key: "rw", name: "Reading and Writing", weight: 0.5 }, { key: "math", name: "Math", weight: 0.5 }];
  let same = 0, n = 0, bad = null;
  const pick = (a) => a[Math.floor(R() * a.length)];
  for (let i = 0; i < 20000; i++) {
    const v = () => (R() < 0.1 ? null : 120 + 10 * Math.floor(R() * 69));
    const level = { rw: v(), math: R() < 0.2 ? null : 120 + 10 * Math.floor(R() * 69) };
    if (R() < 0.15) level.math = level.rw; // ties
    level.total = level.rw !== null && level.math !== null ? level.rw + level.math : null;
    const target = R() < 0.3 ? null : pick([240, 250, 1000, 1010, 1200, 1440, 1600, 1590, 330, 1390]);
    const a = JSON.stringify(oldGap(level, target)), b = JSON.stringify(C.seriesGap(level, target, series, 10));
    n++; if (a === b) same++; else if (!bad) bad = { level, target, a, b };
  }
  check(same === n, `seriesGap with SAT's two halves = the old target / 2 rule (${same}/${n} random cases)`, bad || undefined);

  // Three series with unequal weights: the furthest below its share wins.
  const g3 = C.seriesGap({ phy: 40, chem: 50, mth: 20, total: 110 }, 200,
    [{ key: "phy", name: "Physics", weight: 0.25 }, { key: "chem", name: "Chemistry", weight: 0.25 }, { key: "mth", name: "Maths", weight: 0.5 }], 1);
  check(g3.gapSection === "mth" && g3.gapWhy === "Maths is furthest below your target (about 20 of 100).", "seriesGap: 3 series against target × weight", g3);
  check(C.seriesGap({ a: 50, b: null }, 100, [{ key: "a", name: "A", weight: 0.5 }, { key: "b", name: "B", weight: 0.5 }], 1).gapSection === null, "seriesGap: no gap until every series has an estimate");

  // The SAT pack's prior gives the old grade levels.
  const sat = JSON.parse(fs.readFileSync(path.join(ROOT, "packs/sat/pack.json"), "utf8"));
  const g = sat.onboarding.grade;
  const prior = { options: g.options, levels: g.levelPrior };
  const inputs = [8, 9, 10, 11, 12, null, undefined, 7, 13, "9", "8", 0, NaN, {}, []];
  // Grades 8 and 9 left with PSAT 8/9 (owner, 2026-11-29): the prior no longer accepts them (they
  // start at the default level, like no grade); every other input is as the old table.
  const kept = inputs.filter(x => x !== 8 && x !== 9);
  check(kept.every(x => C.gradeLevel(x, prior) === C.gradeLevel(x) && C.isGrade(x, prior) === C.isGrade(x)) && [8, 9].every(x => !C.isGrade(x, prior) && C.gradeLevel(x, prior) === C.gradeLevel(null, prior)),
    "SAT levelPrior = the old grade → level table for grades 10-12 (and the same grades accepted); 8 and 9 no longer accepted");
  const rec = { tier: null, sets: [{ d: "2026-10-01", n: 10, c: 9, th: 1.2 }] };
  check(kept.every(x => JSON.stringify(C.levelState(rec, x, "2026-10-05", prior)) === JSON.stringify(C.levelState(rec, x, "2026-10-05"))), "levelState with the SAT prior = without (grades 10-12 and the rest)");
  const stage = { options: ["class11", "class12", "dropper"], levels: { class11: "easy", class12: "medium", dropper: "medium-hard" } };
  check(C.gradeLevel("dropper", stage) === "medium-hard" && C.levelState(undefined, "class11", "2026-10-05", stage).from === "grade" && C.levelState(undefined, "x", "2026-10-05", stage).from === "default", "a stage prior (class11 / class12 / dropper) sets the starting level");

  // Plan order: with SAT's series it is the old one; with 3 series it rotates.
  const names = { linear: "Linear", grammar: "Grammar", kin: "Kinematics", mole: "Mole concept" };
  const base = (today, o) => ({ today, testDate: null, daysLeft: null, targetScore: null, schedule: [], goal: { type: "questions", amount: 40 }, due: 0,
    lastTestDate: today, testInProgress: false, setsTotal: 10, topics: {}, topicNames: names, gapSection: null, gapWhy: "", level: {}, ...o });
  const sat2 = { sectionTopics: { rw: ["grammar"], math: ["linear"] }, sectionNames: { rw: "Reading and Writing", math: "Math" } };
  let orderSame = true;
  for (let d = 1; d <= 28; d++) {
    const today = "2026-11-" + String(d).padStart(2, "0");
    const withSkill = C.buildPlan(base(today, { ...sat2, skill: { rw: C.levelState(undefined, null, today), math: C.levelState(undefined, null, today) } }));
    const without = C.buildPlan(base(today, sat2));
    if (JSON.stringify(withSkill.tasks.map(t => t.section)) !== JSON.stringify(without.tasks.map(t => t.section))) orderSame = false;
  }
  check(orderSame, "plan set order with series rw, math = the old order (28 days)");
  const three = { sectionTopics: { phy: ["kin"], chem: ["mole"], mth: ["linear"] }, sectionNames: { phy: "Physics", chem: "Chemistry", mth: "Maths" } };
  const sk = (today) => ({ phy: C.levelState(undefined, null, today), chem: C.levelState(undefined, null, today), mth: C.levelState(undefined, null, today) });
  const seen = new Set();
  for (let d = 1; d <= 28; d++) {
    const today = "2026-11-" + String(d).padStart(2, "0");
    const p = C.buildPlan(base(today, { ...three, skill: sk(today), goal: { type: "questions", amount: 40 } }));
    seen.add(p.tasks.filter(t => t.kind === "set").map(t => t.section).join(","));
  }
  check([...seen].some(s => s.startsWith("phy")) && [...seen].some(s => s.startsWith("chem")) && [...seen].some(s => s.startsWith("mth")), "3 series: the first set rotates over all three from day to day", [...seen]);
  const gp = C.buildPlan(base("2026-11-03", { ...three, skill: sk("2026-11-03"), gapSection: "chem", gapWhy: "Chemistry is furthest below your target." }));
  check(gp.tasks[0].section === "chem" && /Chemistry is furthest/.test(gp.tasks[0].why), "3 series: the gap series goes first, with its reason", gp.tasks);

  // The SAT pack's dashboard block.
  const D = sat.dashboard;
  check(JSON.stringify(D.series.map(s => [s.key, s.color, s.classKey, s.weight])) === JSON.stringify([["rw", "s1", "rw", 0.5], ["math", "s2", "math", 0.5]]) &&
    D.chartScale === "variant" && D.estimateCard.total === "sum" && D.estimateCard.showBand === false && D.thresholds.length === 0 && D.locale === "en-US",
    "packs/sat/pack.json dashboard: rw (s1) and math (s2), half each, variant scale, sum card, no thresholds, en-US");
}

// ── Browser ──

// One SAT scenario of saved progress and session answers, from a seed.
function scenario(seed) {
  const R = rng(1000 + seed);
  const pick = (a) => a[Math.floor(R() * a.length)];
  const fr = () => Math.round(R() * 10000) / 10000;
  const list = (n) => Array.from({ length: n }, fr);
  const test = pick(["psat", "sat"]);
  const scale = { psat: [160, 760], sat: [200, 800] }[test];
  const days = [];
  const nDays = seed % 7 === 0 ? 0 : Math.floor(R() * 20);
  for (let i = 0; i < nDays; i++) {
    const back = Math.floor(R() * 24);
    const rec = {};
    const kind = R();
    if (kind < 0.25) { rec.reading = list(Math.floor(R() * 3)); rec.writing = list(Math.floor(R() * 3)); rec.math = list(Math.floor(R() * 3)); }
    else if (kind < 0.45) { rec.reading = []; rec.writing = []; rec.math = list(1 + Math.floor(R() * 2)); rec.rw = list(Math.floor(R() * 3)); }
    else { rec.reading = []; rec.writing = []; rec.math = []; rec.irt = { rw: list(Math.floor(R() * 3)), math: list(Math.floor(R() * 3)) }; if (R() < 0.2) rec.rw = list(1); }
    if (R() < 0.05) rec.junk = "x";
    days.push([back, rec]);
  }
  const tests = [];
  const nTests = R() < 0.5 ? 0 : 1 + Math.floor(R() * 3);
  for (let i = 0; i < nTests; i++) {
    const back = Math.floor(R() * 35);
    const sec = () => {
      const s = { correct: Math.floor(R() * 40), total: 44, route: pick(["harder", "easier"]) };
      if (R() < 0.7) { s.f = fr(); s.lo = Math.max(0, s.f - 0.08); s.hi = Math.min(1, s.f + 0.08); }
      return s;
    };
    const rw = sec(), math = sec();
    if (rw.f === undefined || math.f === undefined) { delete rw.f; delete math.f; }
    tests.push([back, { test: pick(["psat", "sat"]), sections: { rw, math } }]);
  }
  const lvRec = () => {
    if (R() < 0.4) return undefined;
    const sets = Array.from({ length: Math.floor(R() * 8) }, () => ({ back: Math.floor(R() * 20), n: 5 + Math.floor(R() * 16), cf: R(), th: Math.round((R() * 4 - 2) * 1000) / 1000 }));
    return { tier: R() < 0.5 ? null : pick(["easy", "medium", "medium-hard", "hard"]), sets, moved: null, dir: null };
  };
  const target = R() < 0.35 ? null : scale[0] * 2 + 10 * Math.floor(R() * ((scale[1] - scale[0]) * 2 / 10 + 1));
  const resp = (n) => Array.from({ length: n }, () => ({ a: Math.round((0.6 + R()) * 100) / 100, b: Math.round((R() * 4 - 2) * 100) / 100, c: pick([0, 0.22]), u: R() < 0.6 ? 1 : 0 }));
  const rwN = pick([0, 0, 3, 10, 27, 40]), mathN = pick([0, 5, 12, 31]);
  const topicsRw = ["main-idea", "grammar", "transitions", "inference"], topicsM = ["linear-equations", "quadratics", "geometry"];
  const answers = Array.from({ length: pick([0, 4, 10, 20]) }, (_, i) => {
    const m = R() < 0.45;
    return { id: "zz" + seed + "x" + i, topic: m ? pick(topicsM) : pick(topicsRw), section: m ? "math" : pick(["reading", "writing"]),
      difficulty: pick(["easy", "medium", "hard"]), spr: m && R() < 0.25, isCorrect: R() < 0.6, index: i };
  });
  return {
    profile: { test, onboarded: true, grade: pick([null, 10, 11, 12, "11"]), targetScore: target, testDate: R() < 0.5 ? null : { ahead: Math.floor(R() * 90) - 10 } },
    days, tests, level: { rw: lvRec(), math: lvRec() },
    responses: { rw: resp(rwN), math: resp(mathN) }, answers, inProgress: R() < 0.15,
  };
}

// In the page (stringified; old and new page alike): set the scenario, then capture.
function pageScenario(sc) {
  const today = localDateString();
  const ymd = (back) => { const d = new Date(today + "T12:00:00"); d.setDate(d.getDate() - back); return localDateString(d); };
  for (const k of ["sat-prep-scores", "sat-prep-tests", "sat-prep-level", "sat-prep-plan", "sat-prep-profile", "sat-prep-stats", "sat-prep-goal", "sat-prep-mistakes", "sat-prep-daily"]) localStorage.removeItem(k);
  const scores = {};
  for (const [back, rec] of sc.days) scores[ymd(back)] = rec;
  localStorage.setItem("sat-prep-scores", JSON.stringify(scores));
  localStorage.setItem("sat-prep-tests", JSON.stringify(sc.tests.map(([back, t]) => ({ date: ymd(back), ...t })).sort((a, b) => (a.date < b.date ? -1 : 1))));
  const level = {};
  for (const k of ["rw", "math"]) {
    const r = sc.level[k];
    if (r) level[k] = { tier: r.tier, sets: r.sets.map(s => ({ d: ymd(s.back), n: s.n, c: Math.round(s.cf * s.n), th: s.th })), moved: null, dir: null };
  }
  localStorage.setItem("sat-prep-level", JSON.stringify(level));
  const p = { ...sc.profile, testDate: sc.profile.testDate ? ymd(-sc.profile.testDate.ahead) : null };
  localStorage.setItem("sat-prep-profile", JSON.stringify(p));
  fullTest = sc.inProgress ? { stage: "module", mod: 0, modules: [] } : null;
  const norm = (h) => (h || "").replace(/>\s+</g, "><").replace(/\s+/g, " ").trim();
  const out = {};
  const safe = (k, f) => { try { out[k] = f(); } catch (e) { out[k] = "<error " + e.message + ">"; } };
  safe("chart", () => {
    renderProgressChart();
    const svg = document.getElementById("progressSvg"), block = document.getElementById("progressChart");
    return { svg: svg.innerHTML, viewBox: svg.getAttribute("viewBox"), table: document.getElementById("chartTable").innerHTML,
      legend: norm(document.querySelector("#progressChart .chart-legend").innerHTML), legendOld: document.getElementById("legendOld").hidden,
      empty: block.classList.contains("is-empty"), hidden: block.hidden, emptyMsg: document.getElementById("chartEmpty").hidden };
  });
  safe("skill", () => JSON.stringify(skillLevels()));
  safe("estimate", () => JSON.stringify(levelEstimate()));
  safe("state", () => JSON.stringify(planState()));
  safe("sig", () => planSig(planState()));
  safe("plan", () => JSON.stringify(COACH.buildPlan(planState())));
  safe("skillLine", () => { renderSkillLevel(); const el = document.getElementById("skillLevel"); return el.innerHTML + "|" + el.title; });
  safe("today", () => { renderToday(); return document.getElementById("planLevel").innerHTML + "|" + document.getElementById("planTasks").innerHTML; });
  safe("card", () => {
    sessionStats.responses.rw = sc.responses.rw.slice();
    sessionStats.responses.math = sc.responses.math.slice();
    renderPsatScores();
    const b = document.getElementById("psatBlock");
    return { hidden: b.hidden, html: b.hidden ? null : norm(b.innerHTML), text: b.hidden ? null : b.innerText };
  });
  safe("setResponses", () => { answerHistory = sc.answers.slice(); return JSON.stringify(setResponses()); });
  safe("record", () => {
    answerHistory = sc.answers.slice();
    currentSection = "mixed";
    recordDailyScores();
    recordLevelSets();
    return localStorage.getItem("sat-prep-scores") + "|" + localStorage.getItem("sat-prep-level");
  });
  safe("chartAfter", () => { renderProgressChart(); return document.getElementById("progressSvg").innerHTML; });
  sessionStats.responses.rw = []; sessionStats.responses.math = [];
  answerHistory = [];
  fullTest = null;
  return out;
}

// Computed chart colours (light and dark) on the page's current chart.
function pageColours() {
  const out = {};
  for (const theme of ["light", "dark"]) {
    document.documentElement.dataset.theme = theme;
    const css = (sel, prop) => { const el = document.querySelector(sel); return el ? getComputedStyle(el)[prop] : null; };
    out[theme] = {
      rwDot: css("#progressSvg .chart-dot.chart-rw", "fill"), mathDot: css("#progressSvg .chart-dot.chart-math", "fill"),
      rwLine: css("#progressSvg .chart-line.chart-rw", "stroke"), mathLine: css("#progressSvg .chart-line.chart-math", "stroke"),
      dotStroke: css("#progressSvg .chart-dot", "stroke"), grid: css("#progressSvg .chart-grid", "stroke"), axis: css("#progressSvg .chart-axis", "fill"),
      legendRw: css(".legend-rw", "backgroundColor"), legendMath: css(".legend-math", "backgroundColor"),
      cardRw: css(".section-card.rw .section-emoji", "color"), cardMath: css(".section-card.math .section-emoji", "color"),
    };
  }
  document.documentElement.dataset.theme = "light";
  return out;
}

// The synthetic packs (registered in the page).
function synthPacks() {
  const topic = (id, subject, name) => ({ id, subject, name, icon: "•", tip: name + " tip", difficulty: "medium" });
  const subj = (id, name, topics) => ({ id, name, topics: topics.map(t => t[0]) });
  const sec = (id, name, topics) => ({ id, name, subjects: [id], domains: [{ id: id + "-all", name, topics: topics.map(t => topic(t[0], id, t[1])) }] });
  const P = [["kin", "Kinematics"], ["em", "Electrostatics"]], Ch = [["mole", "Mole concept"], ["bond", "Chemical bonding"]], M = [["calc", "Calculus"], ["alg", "Algebra"]];
  const xtest = {
    id: "xtest", version: "0", status: "hidden", names: { en: "Test Exam" },
    onboarding: { stage: { options: ["class11", "class12", "dropper"], levelPrior: { class11: "easy", class12: "medium", dropper: "medium-hard" } } },
    syllabus: { subjects: [subj("phy", "Physics", P), subj("chem", "Chemistry", Ch), subj("mth", "Maths", M)],
      sections: [sec("phy", "Physics", P), sec("chem", "Chemistry", Ch), sec("mth", "Maths", M)] },
    variants: [{ id: "2027", name: "Test Exam 2027", default: true, sectionScale: { min: 0, max: 100 } }],
    levels: { ladder: ["easy", "medium", "medium-hard", "hard"], default: "medium" },
    dashboard: {
      series: [{ key: "phy", color: "s1" }, { key: "chem", color: "s3" }, { key: "mth", color: "s4", label: { en: "Mathematics" } }],
      chartScale: { min: 0, max: 100, unit: "marks", round: 1, name: "Test Exam" },
      thresholds: [{ value: 35, label: "Cut-off" }],
      estimateCard: { total: "sum", showBand: true, band: [[0, 0], [30, 50], [60, 90], [100, 100]] },
      locale: "en-IN",
    },
    keys: { prefix: "xp.xtest." },
  };
  const G = [["polity", "Polity"]], Cs = [["numeracy", "Numeracy"]];
  const xqual = {
    id: "xqual", version: "0", status: "hidden", names: { en: "Qualifier Exam" },
    syllabus: { subjects: [subj("gs", "General Studies", G), subj("csat", "CSAT", Cs)], sections: [sec("gs", "General Studies", G), sec("csat", "CSAT", Cs)] },
    variants: [{ id: "2026", name: "Qualifier 2026", default: true, sectionScale: { min: 0, max: 200 } }],
    dashboard: {
      series: [{ key: "gs", color: "s1" }, { key: "csat", color: "s2" }],
      chartScale: { min: 0, max: 200, unit: "marks" }, thresholds: [{ series: "csat", value: 66, label: "CSAT qualifying mark (66)" }],
      estimateCard: { total: "gs", showBand: true, passChip: "csat" },
    },
    keys: { prefix: "xp.xqual." },
  };
  // No total (GRE-like: two scores reported apart).
  const xnone = { ...JSON.parse(JSON.stringify(xtest)), id: "xnone", keys: { prefix: "xp.xnone." } };
  xnone.dashboard.estimateCard = { total: "none", showBand: false };
  xnone.dashboard.chartScale = { min: 130, max: 170, unit: "scaled" };
  return { xtest, xqual, xnone };
}

// In the new page: register the synthetic packs, render from them, read back.
function pageSynthetic(packs) {
  const errors = [];
  const out = {};
  const step = (k, f) => { try { out[k] = f(); } catch (e) { errors.push(k + ": " + e.message); } };
  const xt = EXAM_PACKS.register(packs.xtest, {});
  const xq = EXAM_PACKS.register(packs.xqual, {});
  const xn = EXAM_PACKS.register(packs.xnone, {});
  const today = localDateString();
  const ymd = (back) => { const d = new Date(today + "T12:00:00"); d.setDate(d.getDate() - back); return localDateString(d); };
  // Saved progress of the synthetic pack (fractions of the 0–100 scale).
  const sc = {};
  sc[ymd(3)] = { phy: [], chem: [], mth: [], irt: { phy: [0.42], chem: [0.55], mth: [0.2] } };
  sc[ymd(2)] = { phy: [], chem: [], mth: [], irt: { phy: [0.5, 0.48], chem: [], mth: [0.25] } };
  sc[ymd(1)] = { phy: [], chem: [], mth: [], irt: { phy: [0.61], chem: [0.58], mth: [0.3] } };
  localStorage.setItem("xp.xtest.scores", JSON.stringify(sc));
  localStorage.setItem("xp.xtest.profile", JSON.stringify({ stage: "dropper", targetScore: 210, testDate: ymd(-40) }));
  localStorage.removeItem("xp.xtest.level");
  step("keys", () => [packStoreKey(xt, "scores"), packStoreKey(xt, "level"), packStoreKey(EXAM_PACKS.get("sat"), "scores")]);
  step("chart", () => {
    renderProgressChart(xt);
    const svg = document.getElementById("progressSvg");
    const legend = document.querySelector("#progressChart .chart-legend");
    const lines = [...svg.querySelectorAll("path.chart-line")].map(p => p.getAttribute("class"));
    const th = svg.querySelector("line.chart-threshold");
    const yLabels = [...svg.querySelectorAll("text.chart-axis[text-anchor=end]")].map(t => t.textContent);
    const xLabels = [...svg.querySelectorAll("text.chart-axis[text-anchor=middle]")].map(t => t.textContent);
    const colour = (sel) => { const el = svg.querySelector(sel); return el ? getComputedStyle(el).stroke : null; };
    const root = getComputedStyle(document.documentElement);
    return {
      lines, threshold: th ? { y: th.getAttribute("y1"), dash: th.getAttribute("stroke-dasharray") } : null,
      thresholdLabel: (svg.querySelector(".chart-threshold-label") || {}).textContent || null,
      yLabels, xLabels, desc: document.getElementById("chartDesc").textContent,
      legend: [...legend.querySelectorAll(".legend-item")].map(e => (e.querySelector(".legend-dot") || {}).className + "|" + e.textContent.trim()),
      legendOld: !!document.getElementById("legendOld"),
      table: document.getElementById("chartTable").innerHTML,
      colours: { s1: colour(".chart-line.chart-s1"), s3: colour(".chart-line.chart-s3"), s4: colour(".chart-line.chart-s4"),
        want: ["--chart-s1", "--chart-s3", "--chart-s4"].map(v => root.getPropertyValue(v).trim()) },
      dateLong: dashDates(xt).day("2026-11-13"), dateAxis: dashDates(xt).axis("2026-11-13"),
    };
  });
  step("dark", () => {
    document.documentElement.dataset.theme = "dark";
    const svg = document.getElementById("progressSvg");
    const card = getComputedStyle(document.getElementById("progressChart")).backgroundColor;
    const r = { s3: getComputedStyle(svg.querySelector(".chart-line.chart-s3")).stroke, s4: getComputedStyle(svg.querySelector(".chart-line.chart-s4")).stroke, card };
    document.documentElement.dataset.theme = "light";
    r.lightCard = getComputedStyle(document.getElementById("progressChart")).backgroundColor;
    r.lightS3 = getComputedStyle(svg.querySelector(".chart-line.chart-s3")).stroke;
    r.lightS4 = getComputedStyle(svg.querySelector(".chart-line.chart-s4")).stroke;
    return r;
  });
  const resp = (n, u) => Array.from({ length: n }, (_, i) => ({ a: 1, b: (i % 5) / 2 - 1, c: 0.25, u: i % u === 0 ? 0 : 1 }));
  step("card", () => {
    renderEstimateCard(xt, { phy: resp(12, 3), chem: resp(10, 2), mth: resp(8, 4) });
    const b = document.getElementById("psatBlock");
    return { hidden: b.hidden, title: document.getElementById("psatTitle").textContent, totalRange: document.getElementById("psatTotalRange").textContent,
      total: document.getElementById("psatTotal").textContent, parts: [...b.querySelectorAll(".psat-part")].map(p => p.innerText.replace(/\s+/g, " ").trim()),
      ids: [...b.querySelectorAll(".psat-part-score span:first-child")].map(s => s.id), note: document.getElementById("psatRangeNote").textContent,
      official: document.getElementById("psatNote").textContent, chip: !!document.getElementById("psatChip"), breakdownHidden: b.querySelector(".psat-breakdown").hidden };
  });
  step("cardSingle", () => {
    renderEstimateCard(xt, { chem: resp(6, 2) });
    // Plan gap with no total: every series against an equal share of the target.
    localStorage.setItem("xp.xnone.scores", JSON.stringify({ [ymd(1)]: { irt: { phy: [0.5], chem: [0.4], mth: [0.6] } } }));
    localStorage.setItem("xp.xnone.profile", JSON.stringify({ targetScore: 480 }));
    const gap = planState(xn).gapSection;
    localStorage.removeItem("xp.xnone.profile");
    return { gap, title: document.getElementById("psatTitle").textContent, totalRange: document.getElementById("psatTotalRange").textContent, breakdownHidden: document.querySelector("#psatBlock .psat-breakdown").hidden };
  });
  step("qual", () => {
    renderEstimateCard(xq, { gs: resp(20, 3), csat: resp(15, 15) }); // one wrong of 15
    const chip = document.getElementById("psatChip");
    const a = { chip: chip ? chip.textContent : null, cls: chip ? chip.className : null, totalRange: document.getElementById("psatTotalRange").textContent, title: document.getElementById("psatTitle").textContent };
    renderEstimateCard(xq, { gs: resp(20, 3), csat: resp(15, 1) }); // every answer wrong
    a.chipLow = document.getElementById("psatChip").className;
    renderProgressChart(xq);
    a.legend = [...document.querySelectorAll("#progressChart .chart-legend .legend-item")].map(e => e.textContent.trim());
    return a;
  });
  step("none", () => {
    renderEstimateCard(xn, { phy: resp(12, 3), chem: resp(10, 2) });
    const b = document.getElementById("psatBlock");
    const st = planState(xn);
    // Plan gap with no total: every series against an equal share of the target.
    localStorage.setItem("xp.xnone.scores", JSON.stringify({ [ymd(1)]: { irt: { phy: [0.5], chem: [0.4], mth: [0.6] } } }));
    localStorage.setItem("xp.xnone.profile", JSON.stringify({ targetScore: 480 }));
    const gap = planState(xn).gapSection;
    localStorage.removeItem("xp.xnone.profile");
    return { gap, title: document.getElementById("psatTitle").textContent, totalRange: document.getElementById("psatTotalRange").textContent,
      breakdownHidden: b.querySelector(".psat-breakdown").hidden, phy: document.getElementById("psatPart-phy").textContent,
      chem: document.getElementById("psatPart-chem").textContent, total: levelEstimate(xn).total, weights: dashSeries(xn).map(x => x.weight), levelLine: planLevelHtml(st, xn) };
  });
  step("levels", () => {
    const lv = skillLevels(xt);
    renderSkillLevel(xt);
    return { keys: Object.keys(lv), ids: Object.values(lv).map(l => l.id + "/" + l.from), line: document.getElementById("skillLevel").innerText.replace(/\s+/g, " ").trim() };
  });
  step("estimate", () => levelEstimate(xt));
  step("plan", () => {
    const st = planState(xt);
    const plan = COACH.buildPlan(st);
    return { gapSection: st.gapSection, gapWhy: st.gapWhy, level: st.level, sectionTopics: st.sectionTopics, sectionNames: st.sectionNames,
      testInProgress: st.testInProgress, lastTestDate: st.lastTestDate, daysLeft: st.daysLeft,
      tasks: plan.tasks.map(t => t.kind + ":" + (t.section || "") + ":" + t.label), levelLine: planLevelHtml(st, xt), sig: planSig(st) };
  });
  step("record", () => {
    answerHistory = [
      { id: "phy:1", topic: "kin", section: "phy", difficulty: "medium", spr: false, isCorrect: true, index: 0 },
      { id: "phy:2", topic: "em", section: "phy", difficulty: "hard", spr: false, isCorrect: false, index: 1 },
      { id: "chem:1", topic: "mole", section: "chem", difficulty: "easy", spr: false, isCorrect: true, index: 2 },
      { id: "x:1", topic: "unknown", section: "nowhere", difficulty: "easy", spr: false, isCorrect: true, index: 3 },
    ];
    const groups = Object.keys(setResponses(xt));
    recordDailyScores(xt);
    const saved = JSON.parse(localStorage.getItem("xp.xtest.scores"))[today];
    answerHistory = [];
    return { groups, saved: { keys: Object.keys(saved), irt: Object.keys(saved.irt), phy: saved.irt.phy.length, chem: saved.irt.chem.length, mth: saved.irt.mth.length } };
  });
  // A real pack from the exam-pattern lane (packs/jee-main/pack.json, as written).
  if (packs.jeeMain) step("jeeMain", () => {
    const jm = EXAM_PACKS.register(packs.jeeMain, {});
    const days = {};
    days[ymd(2)] = { irt: { phy: [0.4], chem: [0.5], math: [0.3] } };
    days[ymd(1)] = { irt: { phy: [0.45], chem: [0.52], math: [0.36] } };
    localStorage.setItem("xp.jee-main.scores", JSON.stringify(days));
    renderProgressChart(jm);
    const svg = document.getElementById("progressSvg");
    const r = { lines: [...svg.querySelectorAll("path.chart-line")].map(p => p.getAttribute("class")),
      legend: [...document.querySelectorAll("#progressChart .chart-legend .legend-item")].map(e => e.textContent.trim()) };
    renderEstimateCard(jm, { phy: resp(10, 3), chem: resp(10, 2), math: resp(10, 4) });
    r.title = document.getElementById("psatTitle").textContent;
    r.totalRange = document.getElementById("psatTotalRange").textContent;
    const st = planState(jm);
    r.plan = COACH.buildPlan(st).tasks.map(t => t.section || t.kind);
    r.level = st.level;
    localStorage.removeItem("xp.jee-main.scores");
    return r;
  });
  // Back to SAT: the legend, card boxes and chart are SAT's again.
  step("back", () => {
    renderProgressChart();
    renderSkillLevel();
    renderEstimateCard(EXAM_PACKS.get("sat"), { rw: resp(5, 2), math: [] });
    return { legend: [...document.querySelectorAll("#progressChart .chart-legend .legend-item")].map(e => e.textContent.trim()),
      ids: [...document.querySelectorAll("#psatBlock .psat-part-score span:first-child")].map(s => s.id), chip: !!document.getElementById("psatChip"),
      title: document.getElementById("psatTitle").textContent };
  });
  for (const k of ["xp.xtest.scores", "xp.xtest.profile", "xp.xtest.level", "xp.xqual.scores", "xp.xnone.scores", "xp.xnone.profile"]) localStorage.removeItem(k);
  document.getElementById("psatBlock").hidden = true;
  return { out, errors };
}

function contrast(a, b) {
  const lum = (s) => {
    const [r, g, bl] = s.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

// The difficulty floor (owner, 2026-11-20; core/variety.js) changed SAT's
// levels on purpose: no easy level, no easy share, medium the bottom, and the
// estimate card's wording. The old tree gets the same change (and only it), so
// the comparison still shows the pack-driven dashboard is the old one otherwise.
function floorOldTree(dir) {
  const edit = (file, pairs) => {
    const f = path.join(dir, file);
    let s = fs.readFileSync(f, "utf8");
    for (const [a, b] of pairs) {
      const n = s.split(a).length - 1;
      check(n > 0, "old tree " + file + ": difficulty-floor edit applies (" + a.slice(0, 50).trim() + "…)", n);
      s = s.split(a).join(b);
    }
    fs.writeFileSync(f, s);
  };
  edit("coach.js", [
    ['    if (acc < 0.5) return "easy";\n', ""],
    ['    { id: "easy", label: "Easy", ready: true, mix: { easy: 0.5, medium: 0.4, hard: 0.1 },\n      plan: { none: "easy", weak: "easy", mid: "easy", strong: "medium" }, up: -0.1, down: null },\n', ""],
    ['mix: { easy: 0.25, medium: 0.5, hard: 0.25 },\n      plan: { none: "medium", weak: "easy", mid: "medium", strong: "hard" }, up: 0.6, down: -0.75 },',
      'mix: { medium: 0.75, hard: 0.25 },\n      plan: { none: "medium", weak: "medium", mid: "medium", strong: "hard" }, up: 0.6, down: null },'],
    ["mix: { easy: 0.1, medium: 0.45, hard: 0.45 },", "mix: { medium: 0.55, hard: 0.45 },"],
    ["mix: { easy: 0.05, medium: 0.3, hard: 0.65 },", "mix: { medium: 0.35, hard: 0.65 },"],
    ['const GRADE_LEVEL = { 8: "easy",', 'const GRADE_LEVEL = { 8: "medium",'],
  ]);
  edit("index.html", [
    ["A right answer to a hard question raises your estimate more than a right answer to an easy one, and missing an easy question lowers it more than missing a hard one.",
      "A right answer to a hard question raises your estimate more than a right answer to a medium one, and missing a medium question lowers it more than missing a hard one."],
    ["In a full test, Module 2 is easier or harder depending on how you did in Module 1.",
      "In a full test, Module 1 mixes medium and hard questions, and Module 2 stays mostly medium or moves up to mostly hard depending on how you did in Module 1."],
  ]);
  edit("script.js", [["Auto sets ease off a little for now, so you can build back up.", "Auto sets have more medium questions for now, so you can build back up."]]);
}

async function browserChecks() {
  const oldDir = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-dash-old-"));
  L.gitArchive(REF, oldDir);
  floorOldTree(oldDir);
  L.serveStatic(oldDir, OLD_PORT);
  const OLD = `http://127.0.0.1:${OLD_PORT}/`;
  check(await L.waitServer(OLD), "old tree served (" + REF + " on " + OLD_PORT + ")");
  const browsers = [];
  try {
    const open = async (url) => {
      const { browser } = await L.launch({ viewport: { width: 1280, height: 900 } });
      browsers.push(browser);
      const page = await browser.newPage();
      const errors = [];
      page.on("pageerror", e => errors.push(String(e)));
      await page.goto(url, { waitUntil: "networkidle0" });
      await page.waitForFunction(() => typeof renderProgressChart === "function" && typeof planState === "function", { timeout: 30000 });
      await page.evaluate(() => { if (typeof showScreen === "function") showScreen("landing"); });
      return { page, errors };
    };
    const oldP = await open(OLD), newP = await open(BASE);
    check(await newP.page.evaluate(() => typeof renderEstimateCard === "function" && typeof dashSeries === "function") && await oldP.page.evaluate(() => typeof renderEstimateCard === "undefined"),
      "the new page has the pack dashboard; the old one doesn't (two different builds compared)");

    // SAT identity over seeded scenarios.
    const N = Number(process.env.DASH_SCENARIOS || 160);
    const run = new Function("sc", "return (" + pageScenario.toString() + ")(sc);");
    let same = 0, diffs = [], nonEmpty = 0;
    const fields = {};
    for (let i = 0; i < N; i++) {
      const sc = scenario(i);
      const [a, b] = await Promise.all([oldP.page.evaluate(run, sc), newP.page.evaluate(run, sc)]);
      if (!a.chart.empty) nonEmpty++;
      let ok = true;
      for (const k of Object.keys(a)) {
        const x = JSON.stringify(a[k]), y = JSON.stringify(b[k]);
        if (x !== y) { ok = false; fields[k] = (fields[k] || 0) + 1; if (diffs.length < 4) { let j = 0; while (x[j] === y[j]) j++; diffs.push({ i, k, old: x.slice(Math.max(0, j - 80), j + 120), now: y.slice(Math.max(0, j - 80), j + 120) }); } }
      }
      if (JSON.stringify(a).includes("<error")) { ok = false; diffs.push({ i, error: JSON.stringify(a).match(/<error[^>]*>/)[0] }); }
      if (ok) same++;
    }
    info(`${N} scenarios, ${nonEmpty} with a drawn chart`);
    check(same === N, `SAT: chart SVG, table, legend, estimate card, levels, level estimate, plan state and plan, plan card, skill line, setResponses and saved scores/levels identical to ${REF} (${same}/${N} scenarios)`, same === N ? undefined : { fields, diffs });

    // Demo deployments (origin b48d6a9): with no history the chart draws a labelled
    // week of sample scores. Compared when the reference build has that path
    // (DASH_BASE_REF=origin/phase-4c); SATPREP_BACKEND.isDemo is stubbed on.
    const demo = () => {
      for (const k of ["sat-prep-scores", "sat-prep-tests"]) localStorage.removeItem(k);
      const B = self.SATPREP_BACKEND, was = B.isDemo;
      B.isDemo = () => true;
      try { renderProgressChart(); } finally { if (was) B.isDemo = was; else delete B.isDemo; }
      const out = { svg: document.getElementById("progressSvg").innerHTML, table: document.getElementById("chartTable").innerHTML };
      renderProgressChart();
      return out;
    };
    if (await oldP.page.evaluate(() => String(renderProgressChart).includes("Sample data"))) {
      const [da, db0] = await Promise.all([oldP.page.evaluate(demo), newP.page.evaluate(demo)]);
      // E1.8 (compliance F6): the sample's description and table caption now say
      // "Sample data, not your scores"; the chart itself is unchanged.
      check(db0.svg.includes("<desc id=\"chartDesc\">Sample data, not your scores. ") && db0.table.includes("<caption>Sample data, not your scores: daily progress"),
        "demo mode: the sample chart's screen-reader text says it is sample data, not your scores");
      const db = { svg: db0.svg.replace("Sample data, not your scores. ", ""), table: db0.table.replace("Sample data, not your scores: daily progress", "Daily progress") };
      check(da.svg === db.svg && da.table === db.table && /Sample data: finish a set to see yours/.test(db.svg), `demo mode: the sample-data chart is identical to ${REF}`, da.svg === db.svg ? undefined : { old: da.svg.slice(0, 300), now: db.svg.slice(0, 300) });
    } else info(REF + " has no demo sample chart; demo comparison skipped");

    // Colours and pixels of the chart card (a scenario with both lines and diamonds).
    let k = 0;
    for (let i = 0; i < 400; i++) { const sc = scenario(i); if (sc.days.length > 6 && sc.tests.length) { k = i; break; } }
    await Promise.all([oldP.page.evaluate(run, scenario(k)), newP.page.evaluate(run, scenario(k))]);
    const [ca, cb] = await Promise.all([oldP.page.evaluate(pageColours), newP.page.evaluate(pageColours)]);
    check(JSON.stringify(ca) === JSON.stringify(cb) && ca.light.rwDot && ca.dark.mathLine, "SAT chart colours (series dots, lines, legend, grid, axis, section cards) identical in light and dark", { old: ca, now: cb });
    for (const theme of ["light", "dark"]) {
      const shots = [];
      for (const P of [oldP, newP]) {
        // Level-move toasts (recordLevelSets) float over the top of the page,
        // where the chart sits since the dashboard put it first: hide them.
        await P.page.evaluate((t) => { document.documentElement.dataset.theme = t; window.scrollTo(0, 0); for (const el of document.querySelectorAll(".toast")) el.hidden = true; }, theme);
        const el = await P.page.$("#progressChart");
        await P.page.evaluate(() => document.getElementById("progressChart").scrollIntoView());
        shots.push(await el.screenshot());
      }
      check(Buffer.compare(shots[0], shots[1]) === 0, `SAT chart card screenshot identical to ${REF} (${theme})`);
      if (Buffer.compare(shots[0], shots[1]) !== 0) for (const [j, s] of shots.entries()) fs.writeFileSync(path.join(os.tmpdir(), `dash-${theme}-${j ? "new" : "old"}.png`), s);
    }
    await newP.page.evaluate(() => { document.documentElement.dataset.theme = "light"; });

    // The synthetic packs.
    const syn = await newP.page.evaluate(pageSynthetic, { ...synthPacks(), jeeMain: JSON.parse(fs.readFileSync(path.join(ROOT, "packs/jee-main/pack.json"), "utf8")) });
    const o = syn.out;
    check(syn.errors.length === 0, "synthetic packs: every step ran without an error", syn.errors);
    if (o.keys) check(JSON.stringify(o.keys) === JSON.stringify(["xp.xtest.scores", "xp.xtest.level", "sat-prep-scores"]), "storage: a new pack's keys are xp.<pack>.<kind>; SAT keeps sat-prep-*", o.keys);
    if (o.chart) {
      const c = o.chart;
      check(JSON.stringify(c.lines) === JSON.stringify(["chart-line chart-s1", "chart-line chart-s3", "chart-line chart-s4"]), "chart: one line per series, coloured by slot (s1, s3, s4)", c.lines);
      check(c.threshold && c.threshold.dash === "4 3" && Math.abs(Number(c.threshold.y) - (12 + 160 * 0.65)) < 0.06 && c.thresholdLabel === "Cut-off", "chart: dashed threshold line at 35 of 0–100, labelled", c.threshold);
      check(JSON.stringify(c.yLabels.filter(x => x !== "Cut-off")) === JSON.stringify(["20", "40", "60", "80", "100"]), "chart: y-axis from the pack's 0–100 marks scale", c.yLabels);
      check(c.dateLong === "13 Nov" && c.dateAxis === "13/11" && c.xLabels.every(x => /^\d\d\/\d\d$/.test(x)), "chart: dates in the pack's locale (en-IN: 13 Nov, 13/11)", { long: c.dateLong, axis: c.dateAxis, x: c.xLabels });
      check(JSON.stringify(c.legend) === JSON.stringify(["legend-dot legend-s1|Physics", "legend-dot legend-s3|Chemistry", "legend-dot legend-s4|Mathematics", "undefined|Old scoring (share right, before the update)"]),
        "legend: from the pack's series (labels from the syllabus or the series), no full-test item", c.legend);
      check(/Physics.*Chemistry.*Mathematics/.test(c.table) && !/Full test/.test(c.table) && /0–100 scale/.test(c.desc), "chart table and description: the pack's series and scale", { desc: c.desc });
      const [w1, w3, w4] = c.colours.want;
      check(c.colours.s1 === "rgb(219, 39, 119)" && c.colours.s3 === "rgb(37, 99, 235)" && c.colours.s4 === "rgb(194, 65, 12)" && w3 === "#2563eb" && w4 === "#c2410c" && /^(var\(--chart-rw\)|#db2777)$/.test(w1),
        "colour slots s3/s4 resolve from --chart-s3/--chart-s4 (s1 = --chart-rw)", c.colours);
    }
    if (o.dark) {
      const ratios = { lightS3: contrast(o.dark.lightS3, o.dark.lightCard), lightS4: contrast(o.dark.lightS4, o.dark.lightCard), darkS3: contrast(o.dark.s3, o.dark.card), darkS4: contrast(o.dark.s4, o.dark.card) };
      check(Object.values(ratios).every(r => r >= 4.5), "colour slots s3 and s4: at least 4.5:1 on the chart card in light and dark", Object.fromEntries(Object.entries(ratios).map(([k2, v]) => [k2, v.toFixed(2)])));
    }
    if (o.card) {
      const c = o.card;
      check(!c.hidden && c.title === "📋 Test Exam marks estimate" && c.totalRange === "/300" && !c.breakdownHidden, "estimate card: marks estimate, total out of 3 × 100", c);
      check(JSON.stringify(c.ids) === JSON.stringify(["psatPart-phy", "psatPart-chem", "psatPart-mth"]) && c.parts.length === 3 && /^Physics \d+\/100 \d+–\d+$/.test(c.parts[0]) && /^Mathematics/.test(c.parts[2]), "estimate card: a box per series with its score and range", c.parts);
      check(/percentile band \(estimate\)\./.test(c.note) && /About the \d+–\d+ percentile/.test(c.note), "estimate card: percentile band from the pack's table, labelled an estimate", c.note);
      check(c.official === "An estimate from this session's answers, weighted by question difficulty. Not an official Test Exam score." && !c.chip, "estimate card: not-official note; no chip without a qualifying paper", c.official);
    }
    if (o.cardSingle) check(o.cardSingle.title === "📋 Test Exam Chemistry marks estimate" && o.cardSingle.totalRange === "/100" && o.cardSingle.breakdownHidden, "estimate card: one series practised shows that series alone", o.cardSingle);
    if (o.qual) {
      check(/^CSAT qualifying mark \(66\): likely to qualify \(about \d+\)$/.test(o.qual.chip) && /psat-chip-ok/.test(o.qual.cls) && /psat-chip-low/.test(o.qual.chipLow), "qualifying chip: passes, then below the mark when every answer is wrong", o.qual);
      check(o.qual.totalRange === "/200" && o.qual.title === "📋 Qualifier Exam General Studies marks estimate", "qualifying paper is left out of the total (General Studies alone, /200)", o.qual);
    }
    if (o.none) check(o.none.title === "📋 Test Exam Physics score estimate" && o.none.totalRange === "/170" && !o.none.breakdownHidden && /^\d+$/.test(o.none.phy) && /^\d+$/.test(o.none.chem) &&
      o.none.total === null && o.none.weights.every(w => Math.abs(w - 1 / 3) < 1e-12) && o.none.levelLine === "Estimated Physics <b>150</b>/170",
      "estimate card with total \"none\": every series in its box, no total; equal target shares; level line names the first series", o.none);
    if (o.none) check(o.none.gap === "chem", "plan with total \"none\": the gap is still found over every series (chem, 146 of 160)", o.none.gap);
    if (o.levels) check(JSON.stringify(o.levels.keys) === JSON.stringify(["phy", "chem", "mth"]) && o.levels.ids.every(x => x === "medium-hard/grade") && /^Physics level: Medium–hard · starting point from your stage/.test(o.levels.line),
      "skill levels: one per series, from the stage prior (dropper: medium–hard)", o.levels);
    // The mean of each series' saved values on 0–100, rounded to the step (1).
    const mean = (a) => Math.round(a.reduce((x, y) => x + y, 0) / a.length * 100);
    const want = { phy: mean([0.42, 0.5, 0.48, 0.61]), chem: mean([0.55, 0.58]), mth: mean([0.2, 0.25, 0.3]) };
    want.total = want.phy + want.chem + want.mth;
    if (o.estimate) check(JSON.stringify(o.estimate) === JSON.stringify(want), "level estimate: per series on the marks scale (step 1), total of the three", { got: o.estimate, want });
    if (o.plan) {
      const p = o.plan;
      check(p.gapSection === "mth" && p.gapWhy === "Mathematics is furthest below your target (about 25 of 70).", "plan: gap per series against target × weight (210 × 1/3)", p);
      check(JSON.stringify(Object.keys(p.sectionTopics)) === JSON.stringify(["phy", "chem", "mth"]) && p.sectionTopics.chem.join() === "mole,bond" && !p.testInProgress && p.lastTestDate === null && p.daysLeft === 40, "plan state: the pack's series, topics and profile (no SAT full tests)", p);
      check(p.tasks.some(t => /^set:mth:/.test(t)) && p.tasks.filter(t => t.startsWith("set:"))[0].startsWith("set:mth:") && /Mathematics set: Calculus|Mathematics set: Algebra/.test(p.tasks.join()), "plan: tasks for the pack's series, the gap series first", p.tasks);
      check(p.levelLine === "Estimated level <b>" + want.total + "</b>/300 · target <b>210</b> · <b>40</b> days to go", "plan card level line: total out of 300", p.levelLine);
    }
    if (o.record) check(JSON.stringify(o.record.groups) === JSON.stringify(["phy", "chem"]) && o.record.saved.irt.join() === "phy,chem,mth" && o.record.saved.phy === 1 && o.record.saved.chem === 1 && o.record.saved.mth === 0,
      "score history: answers grouped by the syllabus (unknown subject skipped), saved under xp.xtest.scores", o.record);
    if (o.jeeMain) check(JSON.stringify(o.jeeMain.lines) === JSON.stringify(["chart-line chart-s1", "chart-line chart-s2", "chart-line chart-s3"]) &&
      JSON.stringify(o.jeeMain.legend.slice(0, 3)) === JSON.stringify(["Physics", "Chemistry", "Mathematics"]) && o.jeeMain.totalRange === "/300" && /^📋 JEE Main marks estimate$/.test(o.jeeMain.title) &&
      o.jeeMain.level.total !== null && o.jeeMain.plan.length > 0,
      "packs/jee-main/pack.json as written: chart (3 series, s1–s3), legend, marks card /300, level and plan render", o.jeeMain);
    if (o.back) check(JSON.stringify(o.back.legend) === JSON.stringify(["Reading and Writing", "Math", "Full test", "Old scoring (share right, before the update)"]) && o.back.ids.join() === "psatEbrw,psatMath" && !o.back.chip && /Reading and Writing score estimate$/.test(o.back.title),
      "back to SAT: legend, card boxes (psatEbrw, psatMath) and title are SAT's again", o.back);
    check(newP.errors.length === 0, "new page: no page errors", newP.errors);
    check(oldP.errors.length === 0, "old page: no page errors", oldP.errors);
  } finally {
    for (const b of browsers) await b.close().catch(() => {});
  }
}

(async () => {
  nodeChecks();
  if (!NODE_ONLY) await browserChecks();
  process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
