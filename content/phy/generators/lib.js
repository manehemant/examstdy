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
 *   Retry                throw it from a template to make the driver redraw
 *
 * A template is (r) => { topic, qtype, stem, explanation, hint, options?, why?,
 * correct?, key? }; generate(gen, template, seed) runs it with redraws.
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

function generate(gen, template, seed) {
  const t = gen.templates[template];
  if (!t) throw new Error(`${gen.name}: no template ${template}`);
  const r = rng(seed);
  for (let tries = 0; tries < 200; tries++) {
    try { return t(r); } catch (e) { if (!(e instanceof Retry)) throw e; }
  }
  throw new Error(`${gen.name}/${template} seed ${seed}: no valid draw in 200 tries`);
}

module.exports = { rng, pick, Retry, Q, q, G, DIM, nice, num, round, u, UNITS, mcq, generate };
