/*
 * Shared helpers for math-in generators (seeded, deterministic).
 *
 * The RNG is the same 32-bit LCG build-bank.js uses for SAT (seedRandom), so a
 * family + seed always gives the same item. Families return plain data; run.js
 * turns them into schema items. Every family also returns `check`: the
 * parameters and the numeric value of each option (or the answer), which
 * verify.py recomputes independently with sympy.
 */
"use strict";

function seedRandom(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Nearby seeds give correlated first draws from a bare LCG, so the seed is
// scrambled first (a 32-bit integer hash) and then fed to seedRandom.
function mixSeed(seed) {
  let h = (seed ^ 0x9e3779b9) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function makeRng(seed) {
  const r = seedRandom(mixSeed(seed));
  const api = {
    next: r,
    int(lo, hi) { return lo + Math.floor(r() * (hi - lo + 1)); },
    pick(list) { return list[Math.floor(r() * list.length)]; },
    intNot(lo, hi, bad) { for (let i = 0; i < 1000; i++) { const v = api.int(lo, hi); if (!bad.includes(v)) return v; } throw new Error("intNot: no value"); },
    shuffle(list) { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  };
  return api;
}

// ---- exact fractions over integers ----
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; }
function frac(n, d = 1) {
  if (!Number.isInteger(n) || !Number.isInteger(d) || d === 0) throw new Error(`bad fraction ${n}/${d}`);
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
}
const fval = (f) => f.n / f.d;
const feq = (a, b) => a.n === b.n && a.d === b.d;
// "\dfrac{3}{4}", "-\dfrac{3}{4}", "5"
function ftex(f, style = "\\dfrac") {
  if (f.d === 1) return String(f.n);
  return (f.n < 0 ? "-" : "") + `${style}{${Math.abs(f.n)}}{${f.d}}`;
}
// "3/4" (typeable)
const fstr = (f) => (f.d === 1 ? String(f.n) : `${f.n}/${f.d}`);

// ---- polynomial text: coefficients high to low, e.g. [1, -7, 12] -> "x^2 - 7x + 12" ----
function poly(coeffs, v = "x") {
  const deg = coeffs.length - 1;
  let out = "";
  coeffs.forEach((c, i) => {
    if (c === 0) return;
    const p = deg - i;
    const mono = p === 0 ? "" : p === 1 ? v : `${v}^${p}`;
    const abs = Math.abs(c);
    const body = p === 0 ? String(abs) : (abs === 1 ? "" : String(abs)) + mono;
    if (!out) out = (c < 0 ? "-" : "") + body;
    else out += (c < 0 ? " - " : " + ") + body;
  });
  return out || "0";
}
// signed term for use after another term: " + 3", " - 3"
const sgn = (c) => (c < 0 ? ` - ${-c}` : ` + ${c}`);
// a parenthesised number when negative: "(-3)"
const par = (c) => (c < 0 ? `(${c})` : String(c));

const allDistinct = (vals, key = (x) => JSON.stringify(x)) => new Set(vals.map(key)).size === vals.length;

// ---- distractor choice for numeric options (sorted ascending when shipped) ----
// The batch 1 audit (reports/content/2026-11-13-math-in-batch1-audit.md) found keys
// a student could pick without the maths: the option whose double is also an
// option, or a key that is never the largest. cleanOptions rejects four values with
// any such relation: one a multiple (x2, x3, x4, negative or not) of another, two
// summing to 0, 1, 2, -1 or -2, three in arithmetic or geometric progression, one the sum of
// two others, a zero, mixed signs, integers mixed with fractions, or denominators
// that set a lone option or a lone pair apart (all equal, or two pairs; with
// sameDen, all equal).
const RATIOS = [2, 3, 4, -1, -2, -3, -4];
function cleanOptions(fs, sameDen = false, sameSign = false) {
  const v = fs.map(fval), n = v.length, near = (x, y) => Math.abs(x - y) < 1e-9;
  if (v.some((x) => x === 0)) return false;
  const neg = v.filter((x) => x < 0).length;
  if (neg !== 0 && neg !== n && (sameSign || neg !== 2)) return false;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    if (i === j) continue;
    if (RATIOS.some((m) => near(v[i], m * v[j]))) return false;
    if (i < j && [1, 2, -1, -2].some((s) => near(v[i] + v[j], s))) return false;
    for (let m = j + 1; m < n; m++) {
      if (m === i) continue;
      if (near(2 * v[i], v[j] + v[m]) || near(v[i], v[j] + v[m]) || near(v[i] * v[i], v[j] * v[m])) return false;
    }
  }
  const ints = fs.filter((f) => f.d === 1).length;
  if (ints !== 0 && ints !== n) return false;
  const dens = {};
  for (const f of fs) dens[f.d] = (dens[f.d] || 0) + 1;
  if (!(sameDen ? ["4"] : ["4", "22"]).includes(Object.values(dens).sort().join(""))) return false;
  return true;
}
// The key's rank among the four options by value and by distance from the options'
// mean (0 = smallest): [rank, centre].
function keyRanks(key, set) {
  const all = [key, ...set], mean = all.reduce((s, f) => s + fval(f), 0) / all.length;
  const below = (g) => set.filter((f) => g(f) < g(key)).length;
  return [below(fval), below((f) => Math.abs(fval(f) - mean))];
}
// Targets for pickDistractors: [rank, centre, sign], each about equally likely. Of
// four values, the smallest and the largest are always the two farthest from the
// mean (deviations sum to zero), so the centre rank is drawn given the value rank:
// 2 or 3 for the smallest or largest key, 0 or 1 for a middle one. The sign (+1 or
// -1) is the sign all four options share; drawn apart from the rank, it keeps "the
// biggest number" (by size) as uninformative as "the largest".
function drawTargets(R) {
  const rank = R.int(0, 3), extreme = rank === 0 || rank === 3;
  const centre = (extreme ? 2 : 0) + R.int(0, 1);
  return [rank, centre, R.next() < 0.5 ? -1 : 1];
}
// Three distractors from `pool` ([{ f, why }], entries with f null are skipped) that
// pass cleanOptions and put the key at the ranks `targets` (drawTargets, keyRanks).
// The value rank always has to match. `level` says what else must: 2, the key's
// sign (when opts.signs: families whose key can have either sign) and the centre
// rank; 1, the sign only (the centre rank is then preferred); 0, neither. Callers
// lower the level after many parameter draws (strictness(tries)), so targets out of
// reach can't loop for ever. opts.sameDen and opts.sameSign go to cleanOptions.
// Returns [{ f, why, key? }] (key first) or null when nothing fits these parameters
// (the caller draws new ones). With the targets drawn once per item, before the
// parameters, "the smallest", "the largest", "the biggest number", "the outlier"
// and "the one nearest the middle" are about as good as a blind guess.
function pickDistractors(R, key, pool, targets, level = 0, opts = {}) {
  if (level >= 1 && opts.signs && Math.sign(fval(key)) !== targets[2]) return null;
  const seen = new Set([fstr(key)]);
  const cand = [];
  for (const d of pool) {
    if (!d.f || seen.has(fstr(d.f))) continue;
    seen.add(fstr(d.f));
    cand.push(d);
  }
  const fits = [];
  for (let i = 0; i < cand.length; i++) for (let j = i + 1; j < cand.length; j++) for (let m = j + 1; m < cand.length; m++) {
    const set = [cand[i], cand[j], cand[m]];
    const r = keyRanks(key, set.map((d) => d.f));
    if (r[0] !== targets[0] || !cleanOptions([key, ...set.map((d) => d.f)], opts.sameDen, opts.sameSign)) continue;
    fits.push({ set, score: r[1] === targets[1] ? 1 : 0 });
  }
  if (!fits.length) return null;
  const top = Math.max(...fits.map((x) => x.score));
  if (level >= 2 && top < 1) return null;
  return [{ f: key, key: true }, ...R.pick(fits.filter((x) => x.score === top)).set];
}
// The level for pickDistractors after `tries` parameter draws.
const strictness = (tries) => (tries < 1000 ? 2 : tries < 20000 ? 1 : 0);

module.exports = { seedRandom, mixSeed, makeRng, gcd, frac, fval, feq, ftex, fstr, poly, sgn, par, allDistinct, cleanOptions, keyRanks, drawTargets, pickDistractors, strictness };
