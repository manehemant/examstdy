#!/usr/bin/env node
/*
 * Unit tests of the generic scoring engine (core/scoring.js, platform E1.5) on
 * made-up packs, apart from the SAT (tests/scoring-identity-test.js checks
 * that): guessing floors by question type, item parameters from priors and
 * calibrated ones, routing by paper.adaptivity, the estimator on its own
 * settings, and the raw-marks helper (expected marks through the test
 * characteristic curve under a marking scheme, and its inverse).
 *   node tests/scoring-test.js
 */
const path = require("path");
const S = require(path.join(__dirname, "..", "core", "scoring.js"));

let passCount = 0, failCount = 0;
function check(cond, name, detail) {
  if (cond) { passCount++; console.log("  PASS " + name); }
  else { failCount++; console.log("  FAIL " + name + (detail !== undefined ? "  " + JSON.stringify(detail) : "")); }
  return cond;
}
const near = (x, y, eps) => Math.abs(x - y) < (eps || 1e-12);

console.log("Guessing floor");
check(near(S.guessFloor("mcq-single", 4), 0.22), "auto: 4 choices give 0.22", S.guessFloor("mcq-single", 4));
check(near(S.guessFloor("mcq-single", 5), 0.176), "auto: 5 choices give 0.176");
check(near(S.guessFloor("mcq-single", 5, "auto", 1), 0.2), "auto with no adjustment: 1/k");
check(S.guessFloor("numeric", 0) === 0, "numeric (typed) answers: 0");
check(S.guessFloor("mcq-single", 4, 0.25) === 0.25 && S.guessFloor("numeric", 0, 0.05) === 0.05, "a number in cByQtype is used as it is");
check(S.qtypeOf({ _spr: true }) === "numeric" && S.qtypeOf({ qtype: "mcq-multi" }) === "mcq-multi" && S.qtypeOf({}) === "mcq-single", "qtypeOf: typed → numeric, own qtype, else mcq-single");

console.log("Item parameters");
const priors = { bByDifficulty: { easy: -1, medium: 0, hard: 1 }, aByQtype: { "mcq-single": 1.2, numeric: 1.4 }, cByQtype: { "mcq-single": "auto" } };
const five = { _id: "g1", _difficulty: "hard", options: ["a", "b", "c", "d", "e"] };
let p = S.itemParams(five, priors);
check(p.b === 1 && p.a === 1.2 && near(p.c, 0.176), "no hooks: b by label, a by qtype, c auto for 5 choices", p);
p = S.itemParams({ _id: "n1", _spr: true, _difficulty: "easy" }, priors);
check(p.b === -1 && p.a === 1.4 && p.c === 0, "numeric: c 0, its own a", p);
p = S.itemParams({ _id: "u1", _difficulty: "nope" }, { bByDifficulty: { medium: 0.5 } });
check(p.b === 0.5 && p.a === 1 && near(p.c, 0.22), "unknown label → medium; default a 1; 4 choices assumed", p);
const j1 = S.itemParams({ _id: "j1" }, { bByDifficulty: { medium: 0 }, bJitter: 0.15 }).b, j2 = S.itemParams({ _id: "j1" }, { bByDifficulty: { medium: 0 }, bJitter: 0.15 }).b;
check(j1 === j2 && Math.abs(j1) <= 0.15, "jitter: deterministic and within ±bJitter", j1);
const cal = { _id: "c1", _difficulty: "easy", difficulty: { label: "easy", irt: { a: 0.8, b: 0.33, c: 0.1, source: "calibrated", n: 900 } } };
p = S.itemParams(cal, priors);
check(p.a === 0.8 && p.b === 0.33 && p.c === 0.1, "calibrated parameters win over priors", p);
p = S.itemParams({ ...cal, difficulty: { irt: { a: 0.8, b: 0.33, c: 0.1, source: "prior" } } }, priors);
check(p.b === -1, "parameters marked prior are ignored (priors apply)", p);
p = S.itemParams({ ...cal, difficulty: { irt: { a: null, b: 0.33, c: 0.1, source: "calibrated" } } }, priors);
check(p.b === -1, "incomplete calibrated parameters are ignored", p);

console.log("Routing");
const mod = { kind: "module", cut: { a: 0.2, b: -0.3 }, fallback: "a" };
check(S.route(0.2, "a", mod) === "harder" && S.route(0.19, "a", mod) === "easier", "module: at the cut → harder, below → easier");
check(S.route(-0.3, "b", mod) === "harder" && S.route(0, "zzz", mod) === "easier" && S.routeCut("zzz", mod) === 0.2, "other sections use the fallback's cut");
check(S.routeCut("toString", mod) === 0.2, "inherited names aren't sections");
check(S.route(3, "a", { kind: "none" }) === null && S.route(3, "a", undefined) === null, "no adaptivity: no route");

console.log("Estimator");
const settings = { grid: { min: -3, max: 3, step: 0.1 }, thetaSpan: 2, practiceReach: 0.5 };
const M = S.model(settings);
check(M.GRID.length === 61 && M.GRID[0] === -3 && M.GRID[60] === 3, "grid from the settings", M.GRID.length);
const e0 = M.estimate([]);
check(near(e0.theta, 0, 1e-9) && e0.se > 0.9 && e0.f === 0.5, "no answers: the prior", e0);
const easyRight = Array.from({ length: 10 }, () => ({ a: 1.1, b: -1, c: 0.2, u: 1 }));
const pe = M.practiceEstimate(easyRight, { min: 0, max: 100 });
check(pe.capped === "high" && pe.theta === -0.5, "practice cap at hardest right b + practiceReach", pe);
settings.practiceReach = 1;
check(M.practiceEstimate(easyRight).theta === 0, "settings are read at call time");
check(M.scaleFraction(2) === 1 && M.scaleFraction(-2) === 0 && M.scaleFraction(1) === 0.75, "scaleFraction over ±thetaSpan");
check(S.toScale(0.5, { min: 120, max: 720 }) === 420, "toScale rounds to 10");

console.log("Raw marks (test characteristic curve)");
const jee = { correct: 4, wrong: -1, blank: 0 };
const at0 = Array.from({ length: 4 }, () => ({ a: 1, b: 0, c: 0 }));
let m = S.expectedMarks(0, at0, jee);
check(near(m.marks, 4 * 1.5) && m.attempted === 4 && m.max === 16 && m.min === -4, "P 0.5 each: 4 × (0.5·4 − 0.5·1) = 6; max 16, min −4", m);
m = S.expectedMarks(0, at0, jee, { minP: 0.6 });
check(m.marks === 0 && m.attempted === 0, "attempt policy minP: below it every item is left blank", m);
const mixed = [{ a: 1, b: -2, c: 0 }, { a: 1, b: 2, c: 0 }];
m = S.expectedMarks(0, mixed, jee, { minP: 0.5 });
const pEasy = S.prob(0, mixed[0]);
check(m.attempted === 1 && near(m.marks, pEasy * 4 - (1 - pEasy)), "minP attempts only the likely-right item", m);
m = S.expectedMarks(0, [{ a: 1, b: 0, c: 0.25 }, { a: 1, b: 0, c: 0, marking: { correct: 3, wrong: 0 } }], jee);
check(near(m.marks, (0.625 * 4 - 0.375) + 1.5) && m.max === 7, "guessing floor counts; per-item marking overrides the scheme", m);
const paper = Array.from({ length: 30 }, (_, i) => ({ a: 0.8 + (i % 5) * 0.2, b: -2 + i * 0.14, c: i % 4 ? 0.22 : 0 }));
let mono = true, prev = -Infinity;
for (let t = -4; t <= 4; t += 0.25) { const v = S.expectedMarks(t, paper, jee).marks; if (v < prev) mono = false; prev = v; }
check(mono, "expected marks never fall as θ rises");
const target = S.expectedMarks(0.7, paper, jee).marks;
const back = S.thetaForMarks(target, paper, jee);
check(near(back, 0.7, 1e-6), "thetaForMarks inverts expectedMarks", back);
check(S.thetaForMarks(-1000, paper, jee) === -4 && S.thetaForMarks(1000, paper, jee) === 4, "thetaForMarks clamps to the range");

console.log(`\n${passCount} passed, ${failCount} failed`);
process.exit(failCount ? 1 : 0);
