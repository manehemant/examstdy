/*
 * Shared helpers for the phy item generators (content/phy/generators/*.js).
 *
 *   rng(seed)            build-bank.js's LCG on a mixed seed (deterministic per seed)
 *   pick(r, list)        one element
 *   Q, q(v, dim)         a quantity with SI dimensions [L, M, T]; arithmetic checks
 *                        units (add/sub need equal dimensions) and .as(dim) asserts
 *                        the final dimension before a key is written
 *   num(x)               a number as KaTeX-safe text (up to 4 dp, no trailing zeros)
 *   nice(x, dp)          true when x has at most dp decimals (keys must be exact)
 *   u(x, unit)           "$x\ \text{unit}$"
 *   mcq(cands)           [{ v, text, why, key }] -> sorted options, why, correct index;
 *                        throws Retry when two options would read the same
 *   targetRank(r, ctx, n, weights?)  how many of the 3 distractors sit below the key
 *                        (0-3), drawn once per item: redraws of the parameters keep
 *                        it, so every sorted position of the key is equally likely
 *                        (or as likely as `weights` say)
 *   keep(ctx, name, fn)  a value drawn once per item, like targetRank (the question asked)
 *   straddle(r, key, slips, rank, n, opts)  the key plus `rank` slips below it and
 *                        3 - rank above it, drawn from the slips that are exact to
 *                        2 dp, not negative, distinct and inside opts.min/opts.max,
 *                        with at most opts.maxOut slips marked `out`;
 *                        `weak` slips only fill a short side; throws Retry when a
 *                        side is still short, or the options are evenly spaced with the key at an end
 *   Retry                throw it from a template to make the driver redraw
 *
 * A template is (r, ctx) => { topic, qtype, stem, explanation, hint, options?, why?,
 * correct?, key?, variant? }; generate(gen, template, seed) runs it with redraws (ctx
 * is kept across them). `variant` names the question asked (range, height, ...) so
 * tools/generator-sweep.js can check the key's position per question.
 */
"use strict";

function rng(seed) {
  // Mix the seed first (murmur3 finaliser): the bare LCG gives nearly the same
  // first draws for nearby small seeds.
  let s = seed >>> 0;
  s = Math.imul(s ^ (s >>> 16), 0x85ebca6b) >>> 0;
  s = Math.imul(s ^ (s >>> 13), 0xc2b2ae35) >>> 0;
  s = (s ^ (s >>> 16)) >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const pick = (r, list) => list[Math.floor(r() * list.length)];

class Retry extends Error {}

// ── Quantities with dimensions [L, M, T] ──
const DIM = {
  none: [0, 0, 0], m: [1, 0, 0], kg: [0, 1, 0], s: [0, 0, 1],
  mps: [1, 0, -1], mps2: [1, 0, -2], N: [1, 1, -2],
};
class Q {
  constructor(v, d) { this.v = v; this.d = d; }
  static dims(d) { return typeof d === "string" ? DIM[d] : d; }
  mul(o) { o = asQ(o); return new Q(this.v * o.v, this.d.map((x, i) => x + o.d[i])); }
  div(o) { o = asQ(o); return new Q(this.v / o.v, this.d.map((x, i) => x - o.d[i])); }
  add(o) { o = asQ(o); sameDim(this, o, "add"); return new Q(this.v + o.v, this.d); }
  sub(o) { o = asQ(o); sameDim(this, o, "sub"); return new Q(this.v - o.v, this.d); }
  sqrt() {
    if (this.d.some(x => x % 2 !== 0)) throw new Error("sqrt of odd dimension " + this.d);
    return new Q(Math.sqrt(this.v), this.d.map(x => x / 2));
  }
  pow2() { return this.mul(this); }
  as(dim) {
    const want = Q.dims(dim);
    if (JSON.stringify(want) !== JSON.stringify(this.d)) throw new Error(`units: expected ${dim} ${JSON.stringify(want)}, got ${JSON.stringify(this.d)}`);
    if (!Number.isFinite(this.v)) throw new Error("not finite");
    return this.v;
  }
}
function asQ(o) { return o instanceof Q ? o : new Q(o, DIM.none); }
function sameDim(a, b, op) {
  if (JSON.stringify(a.d) !== JSON.stringify(b.d)) throw new Error(`units: ${op} of ${JSON.stringify(a.d)} and ${JSON.stringify(b.d)}`);
}
const q = (v, dim) => new Q(v, Q.dims(dim));
const G = q(10, "mps2");

// ── Formatting ──
const round = (x, dp) => Math.round(x * 10 ** dp) / 10 ** dp;
function nice(x, dp) { return Math.abs(round(x, dp) - x) < 1e-9; }
function num(x) {
  const r = round(x, 4);
  let s = String(Math.abs(r) < 1e-12 ? 0 : r);
  if (/e/.test(s)) throw new Error("number out of range: " + x);
  return s;
}
const UNITS = { m: "\\text{m}", s: "\\text{s}", kg: "\\text{kg}", N: "\\text{N}", mps: "\\text{m s}^{-1}", mps2: "\\text{m s}^{-2}", kmh: "\\text{km h}^{-1}" };
function u(x, unit) { return "$" + (typeof x === "number" ? num(x) : x) + "\\ " + UNITS[unit] + "$"; }

// Options from candidates: ascending by value, each text distinct.
function mcq(cands, order) {
  const list = cands.slice();
  if (order !== "keep") list.sort((a, b) => a.v - b.v);
  const texts = list.map(c => c.text.replace(/\s+/g, " "));
  if (new Set(texts).size !== texts.length) throw new Retry("two options read the same");
  if (order !== "keep") for (let i = 1; i < list.length; i++) if (Math.abs(list[i].v - list[i - 1].v) < 1e-9) throw new Retry("two options have the same value");
  const keys = list.map((c, i) => c.key ? i : -1).filter(i => i >= 0);
  if (keys.length !== 1) throw new Error("exactly one key expected");
  return { options: list.map(c => c.text), why: list.map(c => c.key ? "" : c.why), correct: [keys[0]] };
}

// The key's sorted position: drawn once and kept across redraws, so a target
// that some parameters can't meet doesn't make the other positions commoner.
// Uniform over 0..n, or by `weights` (one per rank) for a question whose natural
// slips mostly lie on one side of the key; keep every weight well above the
// sweep's 2% floor (tools/validate-content.js SWEEP).
function targetRank(r, ctx, n = 3, weights = null) {
  if (ctx.rank === undefined) {
    if (!weights) ctx.rank = Math.floor(r() * (n + 1));
    else {
      let x = r() * weights.reduce((a, b) => a + b, 0), k = 0;
      while (k < weights.length - 1 && x >= weights[k]) { x -= weights[k]; k++; }
      ctx.rank = k;
    }
  }
  return ctx.rank;
}
// A choice kept across redraws like the rank (the question asked), so each
// question gets every rank equally often too.
function keep(ctx, name, draw) {
  if (ctx[name] === undefined) ctx[name] = draw();
  return ctx[name];
}
// The key and n distractors with `rank` of them below the key. Slips are taken
// in order, so where two give the same value the first (list the likelier slip
// first) is kept. A slip marked `weak: true` (a less common error) is used only
// when a side has too few of the others. opts.max / opts.min drop slips above /
// below those values (implausible magnitudes, or values a student can rule out
// without solving).
function straddle(r, key, slips, rank, n = 3, opts = {}) {
  const seen = [key.v], below = [], above = [];
  for (const s of slips) {
    if (!Number.isFinite(s.v) || s.v < 0 || !nice(s.v, 2)) continue;
    if (opts.max !== undefined && s.v > opts.max) continue;
    if (opts.min !== undefined && s.v < opts.min) continue;
    if (seen.some(v => Math.abs(v - s.v) < 1e-9)) continue;
    seen.push(s.v);
    (s.v < key.v ? below : above).push(s);
  }
  if (below.length < rank || above.length < n - rank) throw new Retry("too few slips on one side of the key");
  const pickFrom = (list, k) => { const l = list.slice(), out = []; while (out.length < k && l.length) out.push(l.splice(Math.floor(r() * l.length), 1)[0]); return out; };
  const draw = (list, k) => {
    const strong = pickFrom(list.filter(s => !s.weak), k);
    return strong.concat(pickFrom(list.filter(s => s.weak), k - strong.length));
  };
  // opts.maxOut: at most that many slips marked `out` (outside a bound the student
  // can apply without solving); redrawn a few times before giving up.
  let out;
  for (let i = 0; ; i++) {
    out = [key, ...draw(below, rank), ...draw(above, n - rank)];
    if (opts.maxOut === undefined || out.filter(c => c.out).length <= opts.maxOut) break;
    if (i >= 30) throw new Retry("too many options outside the bound");
  }
  // Evenly spaced options with the key at one end (H/4, H/2, 3H/4, H) read as
  // fractions of the key, which points to it.
  const v = out.map(c => c.v).sort((a, b) => a - b), gaps = v.slice(1).map((x, i) => x - v[i]);
  const even = gaps.every(g => Math.abs(g - gaps[0]) < 1e-9 * Math.max(1, v[v.length - 1]));
  if (even && (rank === 0 || rank === n)) throw new Retry("evenly spaced options with the key at one end");
  return out;
}

function generate(gen, template, seed) {
  const t = gen.templates[template];
  if (!t) throw new Error(`${gen.name}: no template ${template}`);
  const r = rng(seed), ctx = {};
  for (let tries = 0; tries < 1000; tries++) {
    try { return t(r, ctx); } catch (e) { if (!(e instanceof Retry)) throw e; }
  }
  throw new Error(`${gen.name}/${template} seed ${seed}: no valid draw in 1000 tries`);
}

module.exports = { rng, pick, Retry, Q, q, G, DIM, nice, num, round, u, UNITS, mcq, targetRank, keep, straddle, generate };
