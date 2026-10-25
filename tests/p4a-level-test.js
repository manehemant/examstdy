#!/usr/bin/env node
/*
 * Phase 4a skill levels (coach.js), independently of the page:
 *   grade → starting level, level ladder shape, moving up after sustained strong
 *   sets and down after sustained weak ones, no move on fewer than 3 sets, a fresh
 *   window after each move (no oscillation), small sets ignored, stale sets dropped,
 *   bad stored data, plan difficulty per level (medium = the pre-4a plan exactly),
 *   and a simulation on the real question bank (irt.js parameters).
 *   node tests/p4a-level-test.js
 */
const path = require("path");
const fs = require("fs");
const C = require(path.join(__dirname, "..", "coach.js"));
const IRT = require(path.join(__dirname, "..", "irt.js"));
const { check, info, summary } = require("./lib");

const D0 = "2026-10-05";
const strong = { n: 10, c: 10, th: 1.8 };
const weak = { n: 10, c: 1, th: -1.6 };
const middling = { n: 10, c: 6, th: 0.1 };

// ── Ladder and grades ──
check(C.LEVELS.map(l => l.id).join() === "easy,medium,medium-hard,hard", "levels in order: easy, medium, medium-hard, hard");
check(C.LEVELS.every(l => Math.abs(l.mix.easy + l.mix.medium + l.mix.hard - 1) < 1e-9), "every level's mix sums to 1");
check(C.LEVELS.every((l, i) => i === 0 || l.mix.hard > C.LEVELS[i - 1].mix.hard), "each level has a larger share of hard questions than the one below");
check(C.LEVELS.every((l, i) => i === 0 || l.down < C.LEVELS[i - 1].up), "hysteresis: a level's down threshold is below the up threshold of the level under it");
check(JSON.stringify([8, 9, 10, 11, 12, null, 7, "9"].map(C.gradeLevel)) === JSON.stringify(["easy", "medium", "medium-hard", "hard", "hard", "medium", "medium", "medium"]), "grade → starting level (8 easy, 9 medium, 10 medium–hard, 11–12 hard, none medium)");
for (const g of [8, 9, 10, 11, 12]) {
  const st = C.levelState(undefined, g, D0);
  check(st.id === C.gradeLevel(g) && st.from === "grade" && st.trend === "new", "grade " + g + ": a fresh profile starts at " + st.id, st);
}
check(C.levelState({}, null, D0).from === "default", "no grade: level is the default");
const l8 = C.LEVELS[0].mix, l12 = C.LEVELS[3].mix;
check(l8.easy + l8.medium >= 0.85, "grade 8 level is mostly easy/medium", l8);
check(l12.hard >= 0.6, "grade 11–12 level is mostly hard", l12);

// ── Moving up and down (evidence: the newest sets since the last move holding ≥ 40 answers) ──
check(C.LEVEL_RULES.window === 40, "a move needs 40 answers of evidence", C.LEVEL_RULES);
{
  let r;
  for (let k = 1; k <= 3; k++) {
    r = C.recordLevelSet(r && r.rec, 9, strong, D0);
    check(!r.moved, k + " strong set(s) of 10: no move (only " + k * 10 + " answers)");
  }
  check(C.levelState(r.rec, 9, D0).trend === "rising", "three strong sets: trend rising");
  r = C.recordLevelSet(r.rec, 9, strong, D0);
  check(r.moved === "up" && r.to === "medium-hard" && r.rec.tier === "medium-hard" && r.rec.sets.length === 0, "four strong sets of 10 (40 answers): up one level, fresh window", r);
  const st = C.levelState(r.rec, 9, D0);
  check(st.from === "progress" && st.trend === "new", "after the move the level comes from progress", st);
  let w = r;
  for (let k = 0; k < 3; k++) w = C.recordLevelSet(w.rec, 9, weak, D0);
  check(!w.moved && C.levelState(w.rec, 9, D0).id === "medium-hard", "three weak sets right after a move: no move back yet");
  w = C.recordLevelSet(w.rec, 9, weak, D0);
  check(w.moved === "down" && w.to === "medium", "four weak sets: down one level", w);
}
{
  // the evidence is counted in answers, not sets
  let r;
  for (let k = 0; k < 7; k++) r = C.recordLevelSet(r && r.rec, 9, { n: 5, c: 5, th: 1.8 }, D0);
  check(!r.moved, "seven strong 5-question sets (35 answers): no move");
  r = C.recordLevelSet(r.rec, 9, { n: 5, c: 5, th: 1.8 }, D0);
  check(r.moved === "up", "the eighth (40 answers): up");
  let r20 = C.recordLevelSet(undefined, 9, { n: 20, c: 20, th: 1.8 }, D0);
  check(!r20.moved, "one strong 20-question set: no move");
  r20 = C.recordLevelSet(r20.rec, 9, { n: 20, c: 20, th: 1.8 }, D0);
  check(r20.moved === "up", "two strong 20-question sets: up");
}
{
  // mixed results don't move
  let rec;
  const seq = [strong, weak, strong, weak, middling, strong, weak, middling, strong, weak];
  let moves = 0;
  for (const s of seq) { const r = C.recordLevelSet(rec, 9, s, D0); rec = r.rec; if (r.moved) moves++; }
  check(moves === 0, "strong sets broken up by weak ones never move the level (each window has a set pointing the other way)", rec);
  check(C.levelState(rec, 9, D0).trend !== "new", "trend shown after sets");
  // strong, middling, strong is sustained good work: that does move up
  let r2;
  for (const s of [strong, middling, strong, strong]) r2 = C.recordLevelSet(r2 && r2.rec, 9, s, D0);
  check(r2.moved === "up", "strong, middling, strong, strong: up (no set pointed down)");
}
{
  // top and bottom
  let rec;
  for (let i = 0; i < 6; i++) rec = C.recordLevelSet(rec, 12, strong, D0).rec;
  const st = C.levelState(rec, 12, D0);
  check(st.id === "hard" && st.trend === "top", "grade 12 strong: stays at hard (the highest level for now), trend 'top'", st);
  rec = undefined;
  for (let i = 0; i < 6; i++) rec = C.recordLevelSet(rec, 8, weak, D0).rec;
  check(C.levelState(rec, 8, D0).id === "easy" && C.levelState(rec, 8, D0).trend === "steady", "grade 8 weak: stays at easy, the lowest level");
}
{
  // strong accuracy on easy-only questions (θ held near the easy items) doesn't push past medium
  let rec;
  const easyOnly = { n: 10, c: 10, th: 0.05 };
  for (let i = 0; i < 6; i++) rec = C.recordLevelSet(rec, 9, easyOnly, D0).rec;
  check(C.levelState(rec, 9, D0).id === "medium", "10/10 on easy-only sets (θ ≈ 0) keeps a grade 9 at medium");
  rec = undefined;
  for (let i = 0; i < 4; i++) rec = C.recordLevelSet(rec, 8, easyOnly, D0).rec;
  check(C.levelState(rec, 8, D0).id === "medium", "…but moves a grade 8 up from easy to medium");
}
{
  // high θ but low accuracy (lucky hard items) doesn't move up
  let rec;
  for (let i = 0; i < 4; i++) rec = C.recordLevelSet(rec, 9, { n: 10, c: 5, th: 0.9 }, D0).rec;
  check(C.levelState(rec, 9, D0).id === "medium", "θ high but only 50% right: no move up");
}
{
  // small sets ignored; old sets drop out
  const r = C.recordLevelSet(undefined, 9, { n: 4, c: 4, th: 2 }, D0);
  check(r.rec.sets.length === 0 && !r.moved, "a set with fewer than 5 answers in the section doesn't count");
  let rec;
  rec = C.recordLevelSet(rec, 9, strong, C.addDays(D0, -40)).rec;
  rec = C.recordLevelSet(rec, 9, strong, C.addDays(D0, -36)).rec;
  rec = C.recordLevelSet(rec, 9, strong, C.addDays(D0, -35)).rec;
  const r2 = C.recordLevelSet(rec, 9, strong, D0);
  check(!r2.moved && r2.rec.sets.length === 1, "sets older than 30 days don't count toward a move", r2.rec);
}
{
  // a grade set (or changed) later moves a level results haven't moved yet, not one they have
  let rec = C.recordLevelSet(undefined, null, middling, D0).rec;
  check(C.levelState(rec, null, D0).id === "medium" && C.levelState(rec, 11, D0).id === "hard", "unmoved level follows the grade");
  for (let i = 0; i < 4; i++) rec = C.recordLevelSet(rec, 8, strong, D0).rec;
  check(C.levelState(rec, 8, D0).id === "medium" && C.levelState(rec, 12, D0).id === "medium", "moved level stays when the grade changes");
}
{
  // junk in storage
  const junk = [null, 5, "x", [], { tier: "ultra", sets: "no" }, { tier: "hard", sets: [{ d: "nope", n: 1, c: 1, th: 0 }, { d: D0, n: 10, c: 11, th: 0 }, { d: D0, n: 10, c: 5, th: NaN }, null] }];
  let ok = true;
  for (const j of junk) { try { const st = C.levelState(j, 9, D0); const r = C.recordLevelSet(j, 9, strong, D0); if (!st.id || !r.rec) ok = false; } catch (e) { ok = false; info(String(e)); } }
  check(ok, "malformed stored level data loads without errors");
  check(C.levelState({ tier: "hard", sets: [{ d: D0, n: 10, c: 11, th: 0 }] }, 9, D0).id === "hard" && C.cleanLevelRec({ sets: [{ d: D0, n: 10, c: 11, th: 0 }] }, D0).sets.length === 0, "a valid tier is kept; invalid sets are dropped");
}

// ── Plan difficulty ──
{
  const med = C.LEVELS[1];
  let same = true;
  for (const [acc, n] of [[null, 0], [0.3, 3], [0.2, 10], [0.49, 10], [0.5, 10], [0.79, 10], [0.8, 10], [1, 20]]) {
    // difficultyForAcc isn't exported; its rule: < 5 answers medium, < 50% easy, < 80% medium, else hard
    const old = n < 5 || acc === null ? "medium" : acc < 0.5 ? "easy" : acc < 0.8 ? "medium" : "hard";
    if (C.planDifficulty(med, acc, n) !== old) same = false;
  }
  check(same, "medium level plans exactly like the pre-4a plan");
  check(C.planDifficulty(C.LEVELS[0], null, 0) === "easy" && C.planDifficulty(C.LEVELS[3], null, 0) === "hard", "no topic data: easy level suggests easy, hard level suggests hard");
  const base = {
    today: D0, testDate: null, daysLeft: null, targetScore: null, schedule: [{ from: "2026-01-01", days: [0, 1, 2, 3, 4, 5, 6] }],
    goal: { type: "questions", amount: 20 }, due: 0, lastTestDate: D0, testInProgress: false, setsTotal: 3, topics: {},
    sectionTopics: { rw: ["grammar"], math: ["linear-equations"] }, sectionNames: { rw: "Reading and Writing", math: "Math" },
    topicNames: { grammar: "Grammar", "linear-equations": "Linear Equations" }, gapSection: null, gapWhy: "", level: {},
  };
  const diffs = (skill) => C.buildPlan({ ...base, skill }).tasks.filter(t => t.kind === "set").map(t => t.difficulty).join();
  const at = (id) => ({ rw: C.levelState({ tier: id }, null, D0), math: C.levelState({ tier: id }, null, D0) });
  check(diffs(undefined) === "medium,medium" && diffs(at("medium")) === "medium,medium", "plan without levels and at medium: medium sets (as before)", diffs(at("medium")));
  check(diffs(at("easy")) === "easy,easy" && diffs(at("hard")) === "hard,hard", "plan follows the level: easy → easy sets, hard → hard sets", [diffs(at("easy")), diffs(at("hard"))]);
}

// ── Simulation on the real bank: students of fixed ability play 15 Auto sets of 10 ──
{
  const DATA = path.join(__dirname, "..", "data", "v4");
  const load = (s) => { const raw = JSON.parse(fs.readFileSync(path.join(DATA, s + ".json"), "utf8")); return raw.questions.map(r => ({ _id: r.id, _topic: r.t, _section: s, _difficulty: r.d, _spr: Array.isArray(r.a), passage: r.p !== undefined ? raw.passages[r.p] : null, question: raw.strings[r.q] })); };
  const pools = { math: load("math"), rw: load("reading").concat(load("writing")) };
  const by = {};
  for (const s in pools) { by[s] = { easy: [], medium: [], hard: [] }; for (const q of pools[s]) by[s][q._difficulty || "medium"].push(IRT.itemParams(q)); }
  let seed = 12345;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const play = (sec, mix, theta) => {
    const out = [];
    for (let i = 0; i < 10; i++) {
      const r = rnd(); const d = r < mix.easy ? "easy" : r < mix.easy + mix.medium ? "medium" : "hard";
      const a = by[sec][d]; const it = a[Math.floor(rnd() * a.length)];
      out.push({ ...it, u: rnd() < IRT.prob(theta, it) ? 1 : 0 });
    }
    return { n: 10, c: out.filter(x => x.u).length, th: IRT.practiceEstimate(out).theta };
  };
  const N = 200;
  const run = (sec, grade, theta, sets) => {
    const end = {}; let flips = 0;
    for (let k = 0; k < N; k++) {
      let rec, last = null;
      for (let j = 0; j < sets; j++) {
        const r = C.recordLevelSet(rec, grade, play(sec, C.levelState(rec, grade, D0).mix, theta), D0);
        rec = r.rec;
        if (r.moved) { if (last && last !== r.moved) flips++; last = r.moved; }
      }
      const id = C.levelState(rec, grade, D0).id; end[id] = (end[id] || 0) + 1;
    }
    return { end, flips: flips / N };
  };
  for (const sec of ["math", "rw"]) {
    const strongKid = run(sec, 8, 1.5, 15), weakKid = run(sec, 11, -1.25, 15);
    info(sec + " 15 sets: grade 8 θ 1.5 → " + JSON.stringify(strongKid.end) + "; grade 11 θ −1.25 → " + JSON.stringify(weakKid.end));
    check((strongKid.end.hard || 0) / N >= 0.9, sec + ": a strong grade 8 student reaches hard within 15 sets of 10 (≥ 90%)", strongKid.end);
    check((weakKid.end.easy || 0) / N >= 0.9, sec + ": a struggling grade 11 student reaches easy within 15 sets of 10 (≥ 90%)", weakKid.end);
    const rev = {};
    for (const t of [-0.6, -0.3, 0, 0.3]) {
      const r = run(sec, 9, t, 30);
      rev[t] = r.flips;
      if (t === 0) check((r.end.medium || 0) / N >= 0.95, sec + ": an average grade 9 student (θ 0) ends 30 sets at medium (≥ 95%)", r.end);
    }
    info(sec + " reversals per 30 sets by θ: " + JSON.stringify(rev));
    check(Object.values(rev).every(v => v <= 0.5), sec + ": students between θ −0.6 and 0.3 reverse direction ≤ 0.5 times per 30 sets", rev);
  }
}

process.exit(summary() ? 1 : 0);
