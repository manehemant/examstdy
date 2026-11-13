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

module.exports = { seedRandom, mixSeed, makeRng, gcd, frac, fval, feq, ftex, fstr, poly, sgn, par, allDistinct };
