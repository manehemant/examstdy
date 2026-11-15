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
// summing to 0, 1, 2, -1 or -2, three in arithmetic or geometric progression, one the
// sum of two others, a zero, mixed signs, integers mixed with fractions, denominators
// that set a lone option or a lone pair apart (all equal, or two pairs; with
// sameDen, all equal; with sameDen "distinct", all different, integers allowed among
// fractions, and the key's rank by denominator is a target instead), or numerator sizes and denominators that form a full 2 x 2
// grid (the fix 2 blind solve, reports/content/2026-11-15-mathin-fix2-solve.md: one
// corner was the ratio of the stem's coefficients and the key sat diagonal to it).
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
  if (sameDen !== "distinct" && ints !== 0 && ints !== n) return false;
  const dens = {};
  for (const f of fs) dens[f.d] = (dens[f.d] || 0) + 1;
  if (!(sameDen === true ? ["4"] : sameDen === "distinct" ? ["1111"] : ["4", "22"]).includes(Object.values(dens).sort().join(""))) return false;
  const nums = new Set(fs.map((f) => Math.abs(f.n)));
  if (n === 4 && nums.size === 2 && Object.keys(dens).length === 2 && new Set(fs.map((f) => Math.abs(f.n) + "/" + f.d)).size === 4) return false;
  return true;
}
// The key's rank among the four options by value and by distance from the options'
// mean (0 = smallest): [rank, centre].
function keyRanks(key, set) {
  const all = [key, ...set], mean = all.reduce((s, f) => s + fval(f), 0) / all.length;
  const below = (g) => set.filter((f) => g(f) < g(key)).length;
  return [below(fval), below((f) => Math.abs(fval(f) - mean))];
}
// Targets for pickDistractors: [rank, centre, sign, hub, den], each about equally likely.
// Of four values, the smallest and the largest are always the two farthest from the
// mean (deviations sum to zero), so the centre rank is drawn given the value rank:
// 2 or 3 for the smallest or largest key, 0 or 1 for a middle one. The sign (+1 or
// -1) is the sign all four options share; drawn apart from the rank, it keeps "the
// biggest number" (by size) as uninformative as "the largest". The fifth target is
// the key's rank by denominator (sameDen "distinct" only). hub is for the
// difference-hub rule (tools/structure-cue.js numericRules: the option that differs
// from the most others by a stem number or half of one): "off" (the rule doesn't
// fire) half the time, "key" (the key alone is the hub) an eighth, "other" (a
// distractor is) three eighths, so when it fires it is right a quarter of the time.
function drawTargets(R) {
  const rank = R.int(0, 3), extreme = rank === 0 || rank === 3;
  const centre = (extreme ? 2 : 0) + R.int(0, 1);
  const sign = R.next() < 0.5 ? -1 : 1;
  const h = R.next();
  return [rank, centre, sign, h < 0.5 ? "off" : h < 0.625 ? "key" : "other", R.int(0, 3)];
}
// Three distractors from `pool` ([{ f, why }], entries with f null are skipped) that
// pass cleanOptions and put the key at the ranks `targets` (drawTargets, keyRanks).
// The value rank always has to match. `level` says what else must: 3, the key's
// sign (when opts.signs: families whose key can have either sign), the hub target,
// the denominator target (sameDen "distinct": the key's rank by denominator;
// opts.denShape: all denominators equal, or two pairs with the key in the larger or
// the smaller) and the centre rank; 2, all but the centre rank (then only preferred);
// 1, the sign and the hub; 0, none of these. Callers lower the level after many parameter draws
// (strictness(tries)), so targets out of reach can't loop for ever. opts.sameDen and
// opts.sameSign go to cleanOptions. opts.stem: the item's stem; with it
// (structure-cue.js stemInfo), no option may be readable from the stem (a stem
// number, its half, the ratio of a like term's coefficients), no numerator may be the odd one out by
// its remainder (mod 2 and 4 with equal denominators under opts.rules "v3", the rules
// of fix 3, kept for frozen templates; else mod 2 to 5 whatever the denominators, and
// no chain of x2, x3 or x3/2 links), and the hub target applies (opts.hub "never": the
// hub rule must not fire at all, for families where the key can't be the hub a
// quarter of the time; "even": it may fire only as a tie of all four options).
// opts.noCentre: the centre rank follows from the shape (no target). opts.readable "never": no option, key included, may be readable
// from the stem (families whose slips used to be). Returns [{ f, why, key? }]
// (key first) or null when nothing fits these parameters (the caller draws new ones).
// With the targets drawn once per item, before the parameters, "the smallest", "the
// largest", "the biggest number", "the outlier", "the one nearest the middle" and
// "the hub" are about as good as a blind guess.
let SC = null;
function pickDistractors(R, key, pool, targets, level = 0, opts = {}) {
  if (level >= 1 && opts.signs && Math.sign(fval(key)) !== targets[2]) return null;
  let info = null;
  const stemInfo = () => {
    SC = SC || require("../../../tools/structure-cue.js");
    return info || (info = SC.stemInfo(opts.stem));
  };
  if (opts.stem && opts.readable === "never" && stemInfo().readable.has(key.n + "/" + key.d)) return null;
  const seen = new Set([fstr(key)]);
  const cand = [];
  for (const d of pool) {
    if (!d.f || seen.has(fstr(d.f))) continue;
    if (opts.stem && opts.readable === "never" && stemInfo().readable.has(d.f.n + "/" + d.f.d)) continue;
    seen.add(fstr(d.f));
    cand.push(d);
  }
  const kv = fval(key);
  const fits = [];
  for (let i = 0; i < cand.length; i++) for (let j = i + 1; j < cand.length; j++) for (let m = j + 1; m < cand.length; m++) {
    const set = [cand[i], cand[j], cand[m]];
    const four = [key, set[0].f, set[1].f, set[2].f];
    // cheap tests first: the value rank, then the denominator targets
    if (set.filter((d) => fval(d.f) < kv).length !== targets[0]) continue;
    if (level >= 2 && opts.sameDen === "distinct" && four.filter((f) => f.d < key.d).length !== targets[4]) continue;
    if (level >= 2 && opts.denShape) {
      // the fifth target picks the shape: 0 or 1, all denominators equal; 2, two pairs
      // with the key in the larger-denominator pair; 3, two pairs with the key in the
      // other, so the pair gives nothing away
      const ds = [...new Set(four.map((f) => f.d))];
      const shape = ds.length === 1 ? 0 : key.d === Math.max(...ds) ? 2 : 3;
      if (shape === 0 ? targets[4] > 1 : shape !== targets[4]) continue;
    }
    if (!cleanOptions(four, opts.sameDen, opts.sameSign)) continue;
    if (opts.stem) {
      const si = stemInfo(), rules = SC.numericRules(four, si, { v3: opts.rules === "v3" });
      if (rules.some((x) => /remainder mod [24]$/.test(x.rule))) continue; // parity and mod 4 (mod 3 and 5 are checked, not avoided)
      if (opts.rules !== "v3" && rules.some((x) => /linked to the most/.test(x.rule))) continue;
      const hub = rules.find((x) => /differs from the most/.test(x.rule));
      if (opts.hub === "even") {
        // the hub rule may only fire as a four-way tie (it then picks the key a quarter of the time)
        if (hub && hub.picks.length !== four.length) continue;
      } else if (level >= 1) {
        const got = !hub ? "off" : hub.picks.length === 1 && hub.picks[0] === 0 ? "key" : hub.picks.includes(0) ? "tie" : "other";
        if (got !== (opts.hub === "never" ? "off" : targets[3])) continue;
      }
      if (opts.v5) {
        // fix 4 solve: no lone numerator beside three shared ones, no lone integer, and no
        // single option holding the scaled share hub (structure-cue.js): unchecked, a lone
        // hub was the key 61% of the time, and avoiding it only on the key would leave "rule
        // the lone hub out". Ties are allowed (see the fix 5 report: a two-way tie leaves the
        // key out most of the time, as in v4; every slip of this family shares a numerator or
        // a denominator with the key, which a later template has to change).
        if (rules.some((x) => /numerator differs from the other three/.test(x.rule) || /only integer option/.test(x.rule))) continue;
        if (level >= 1) {
          const sh = rules.find((x) => /shares a numerator or denominator/.test(x.rule));
          if (sh && sh.picks.length === 1) continue;
        }
      }
    }
    // scored, not required below level 3: the centre rank, and with opts.numRank the key's
    // rank by the size of its numerator (families whose denominators all differ, where
    // "the smallest numerator" would otherwise point at it)
    const centreOk = opts.noCentre || keyRanks(key, set.map((d) => d.f))[1] === targets[1];
    const numOk = opts.numRank === undefined || set.filter((d) => Math.abs(d.f.n) < Math.abs(key.n)).length === opts.numRank;
    fits.push({ set, score: (centreOk ? 1 : 0) + (numOk ? 1 : 0) });
  }
  if (!fits.length) return null;
  const top = Math.max(...fits.map((x) => x.score));
  if (level >= 3 && top < 2) return null;
  return [{ f: key, key: true }, ...R.pick(fits.filter((x) => x.score === top)).set];
}
// The level for pickDistractors after `tries` parameter draws (scale: more draws per level, for families whose targets are rarer).
const strictness = (tries, scale = 1) => (tries < 600 * scale ? 3 : tries < 2500 * scale ? 2 : tries < 6000 * scale ? 1 : 0);

module.exports = { seedRandom, mixSeed, makeRng, gcd, frac, fval, feq, ftex, fstr, poly, sgn, par, allDistinct, cleanOptions, keyRanks, drawTargets, pickDistractors, strictness };
