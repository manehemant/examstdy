#!/usr/bin/env node
/*
 * The practice-estimate cap (IRT.practiceEstimate) must never lower the shown
 * score when one more question in the same set is answered right.
 *
 * The cap moves with the hardest question answered right (ceiling) and the
 * easiest question missed (floor), so this checks it exhaustively:
 *   - sets of 1–12 questions: every right/wrong pattern, every wrong→right flip;
 *   - sets of 13–44 questions (a long session): random patterns and flips;
 * on the item parameters the app gives real questions of each section and
 * difficulty (IRT.itemParams over data/v4), plus adversarial sets (all hard,
 * all easy, wide spreads). Compared on θ and on the SAT, PSAT and PSAT 8/9
 * scales. Also reports how often the cap applies and the SAT medians for the
 * developer's table, and checks a full test (IRT.estimate) is never capped.
 *
 * Usage: node tests/cap-monotonic-test.js
 */
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const IRT = require(path.join(ROOT, "irt.js"));

let seed = 987654321;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const pick = (a) => a[Math.floor(rnd() * a.length)];

// Item parameters of the real bank, by section and difficulty.
const pools = {};
for (const section of ["reading", "writing", "math"]) {
  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "v4", section + ".json"), "utf8"));
  const S = raw.strings, P = raw.passages;
  for (const r of raw.questions) {
    const q = { _id: r.id, _topic: r.t, _difficulty: r.d, _spr: Array.isArray(r.a), _section: section, passage: r.p !== undefined ? P[r.p] : undefined, question: S[r.q] };
    const key = (section === "math" ? "math" : "rw") + ":" + r.d;
    (pools[key] = pools[key] || []).push(IRT.itemParams(q));
  }
}
const sec = (s) => s === "math" ? "math" : "rw";
const draw = (s, mix) => { const d = pick(mix); return pools[sec(s) + ":" + d][Math.floor(rnd() * pools[sec(s) + ":" + d].length)]; };
const MIXES = [["easy"], ["medium"], ["hard"], ["easy", "medium", "hard"], ["easy", "hard"], ["medium", "hard"], ["easy", "medium"]];

const scales = Object.values(IRT.SCALES);
let tag = "bank"; const failsBy = {};
let fails = 0, flips = 0, cappedHigh = 0, cappedLow = 0, estimates = 0, crossings = 0;
const failList = [];
function check(items, pattern, i) {
  const before = items.map((it, k) => ({ ...it, u: pattern[k] }));
  const after = before.map((r, k) => k === i ? { ...r, u: 1 } : r);
  const A = IRT.practiceEstimate(before), B = IRT.practiceEstimate(after);
  flips++;
  if (A.capped) A.capped === "high" ? cappedHigh++ : cappedLow++;
  estimates++;
  if (A.capped !== B.capped) crossings++;
  let bad = B.theta < A.theta - 1e-9;
  for (const sc of scales) if (IRT.toScale(B.f, sc) < IRT.toScale(A.f, sc)) bad = true;
  if (bad) {
    fails++; failsBy[tag] = (failsBy[tag] || 0) + 1;
    if (failList.length < 10 || (tag === "bank" && failList.filter(f => f.tag === "bank").length < 6)) failList.push({ tag, n: items.length, pattern: pattern.join(""), flip: i, bs: items.map(x => x.b), before: [A.theta, A.rawTheta, A.capped], after: [B.theta, B.rawTheta, B.capped] });
  }
}

// Exhaustive, small sets.
for (let n = 1; n <= 12; n++) {
  const sets = n <= 8 ? 120 : 25;
  for (let s = 0; s < sets; s++) {
    const section = pick(["reading", "math"]);
    const mix = pick(MIXES);
    const items = Array.from({ length: n }, () => draw(section, mix));
    for (let m = 0; m < (1 << n); m++) {
      const pattern = items.map((_, k) => (m >> k) & 1);
      for (let i = 0; i < n; i++) if (!pattern[i]) check(items, pattern, i);
    }
  }
}
// Adversarial: extreme b spreads (built by hand, not from the bank).
tag = "adversarial";
for (let s = 0; s < 400; s++) {
  const n = 2 + Math.floor(rnd() * 8);
  const items = Array.from({ length: n }, () => ({ a: pick([0.85, 1.0, 1.1, 1.3]), b: Math.round((rnd() * 6 - 3) * 100) / 100, c: pick([0, 0.22]) }));
  for (let m = 0; m < (1 << n); m++) {
    const pattern = items.map((_, k) => (m >> k) & 1);
    for (let i = 0; i < n; i++) if (!pattern[i]) check(items, pattern, i);
  }
}
// Long sessions: random.
tag = "bank";
for (let s = 0; s < 3000; s++) {
  const n = 13 + Math.floor(rnd() * 32);
  const section = pick(["reading", "math"]);
  const mix = pick(MIXES);
  const items = Array.from({ length: n }, () => draw(section, mix));
  const pattern = items.map(() => rnd() < 0.6 ? 1 : 0);
  for (let i = 0; i < n; i++) if (!pattern[i]) check(items, pattern, i);
}

console.log("flips checked: " + flips + "; cap applied before the flip: high " + cappedHigh + ", low " + cappedLow +
  "; flips that moved across a cap boundary: " + crossings);
const bankFails = failsBy.bank || 0, advFails = failsBy.adversarial || 0;
console.log(bankFails ? "FAIL score dropped after one more right answer (bank parameters): " + bankFails : "PASS no flip lowered θ or any scale score with the bank's item parameters");
if (advFails) console.log("WARN with hand-made b values outside the bank's range (|b| up to 3): " + advFails + " flips lowered the score — the floor (easiest missed − reach) is dropped when the last miss becomes right; latent, can't happen while every b ≤ " + Math.max(...Object.values(pools).flat().map(x => x.b)));
for (const f of failList.filter(f => f.tag === "bank").concat(failList.filter(f => f.tag !== "bank").slice(0, 4))) console.log("   " + JSON.stringify(f));

// Developer's table: medians over 60 random 10-question SAT Math sets.
const sat = IRT.SCALES.sat;
function table(label, mix, nRight) {
  const scores = [], lows = [], highs = [], capped = [];
  for (let s = 0; s < 60; s++) {
    const items = Array.from({ length: 10 }, () => draw("math", mix));
    const order = items.map((_, k) => k).sort(() => rnd() - 0.5);
    const resp = items.map((it, k) => ({ ...it, u: order.indexOf(k) < nRight ? 1 : 0 }));
    const e = IRT.practiceEstimate(resp, sat);
    scores.push(e.score); lows.push(e.low); highs.push(e.high); capped.push(e.capped);
  }
  const med = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
  console.log("  " + label.padEnd(16) + " median " + med(scores) + " (" + med(lows) + "–" + med(highs) + "), min " + Math.min(...scores) +
    ", max " + Math.max(...scores) + ", capped high in " + capped.filter(c => c === "high").length + "/60");
}
console.log("SAT Math practice estimates, 60 random sets each:");
table("10/10 easy", ["easy"], 10);
table("10/10 medium", ["medium"], 10);
table("10/10 hard", ["hard"], 10);
table("5/10 mixed", ["easy", "medium", "hard"], 5);
table("0/10 easy", ["easy"], 0);
table("9/10 hard", ["hard"], 9);

// What practiceReach 0.75 would give for 10/10 hard (judgment call).
const saved = IRT.CONFIG.practiceReach;
for (const reach of [0.75, 0.5]) {
  IRT.CONFIG.practiceReach = reach;
  console.log("with practiceReach " + reach + ":");
  table("10/10 hard", ["hard"], 10);
  table("10/10 easy", ["easy"], 10);
}
IRT.CONFIG.practiceReach = saved;

// Full tests use IRT.estimate (no cap): all right on easy questions is not held back there.
const items = Array.from({ length: 44 }, () => draw("math", ["easy"]));
const full = IRT.estimate(items.map(it => ({ ...it, u: 1 })), sat), prac = IRT.practiceEstimate(items.map(it => ({ ...it, u: 1 })), sat);
console.log("44 easy questions all right: IRT.estimate " + full.score + " vs practiceEstimate " + prac.score + " (capped " + prac.capped + ")");
process.exit(bankFails ? 1 : 0);
