#!/usr/bin/env node
/*
 * Content audit: an independent recompute of math keys from the question text
 * alone (no generator code, no explanation). Written for the 2026-10 content
 * audit; it shares nothing with validate-bank.js except the decoder shape.
 *
 *   node tests/audit-math-recompute.js            summary
 *   node tests/audit-math-recompute.js --json F   also write per-item results (id -> ok|wrong|skip)
 *   node tests/audit-math-recompute.js --show N   print N mismatches
 *
 * Each solver matches one family of stems, computes the answer, and the stored
 * key (choice text or typed answers) is parsed and compared by value.
 */
const fs = require("fs");
const { loadSection } = require("./audit-lib");
const args = process.argv.slice(2);
const show = args.includes("--show") ? +args[args.indexOf("--show") + 1] : 10;
const jsonOut = args.includes("--json") ? args[args.indexOf("--json") + 1] : null;

// ── Exact rationals ──
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }
function R(n, d = 1) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; }
const add = (a, b) => R(a.n * b.d + b.n * a.d, a.d * b.d), sub = (a, b) => R(a.n * b.d - b.n * a.d, a.d * b.d);
const mul = (a, b) => R(a.n * b.n, a.d * b.d), div = (a, b) => R(a.n * b.d, a.d * b.n);
const num = (x) => x.n / x.d;

// ── A small expression parser: + - * / ^ unary minus, |abs|, parentheses, implicit multiplication ──
function norm(s) {
  return String(s).replace(/[−–]/g, "-").replace(/×|·/g, "*").replace(/÷/g, "/").replace(/²/g, "^2").replace(/³/g, "^3").replace(/\s+/g, " ").trim();
}
function evalExpr(src, vars = {}) {
  const s = norm(src).replace(/ /g, "");
  let i = 0;
  const peek = () => s[i];
  function primary() {
    let c = peek();
    if (c === "(") { i++; const v = expr(); if (s[i] !== ")") throw Error("paren"); i++; return v; }
    if (c === "|") { i++; const v = expr(); if (s[i] !== "|") throw Error("abs"); i++; return Math.abs(v); }
    if (c === "π") { i++; return Math.PI; }
    if (c === "√") { i++; return Math.sqrt(power()); }
    const m = /^\d+(\.\d+)?/.exec(s.slice(i));
    if (m) { i += m[0].length; return +m[0]; }
    if (/[a-z]/.test(c || "")) { i++; if (!(c in vars)) throw Error("var " + c); return vars[c]; }
    throw Error("unexpected " + c + " in " + s);
  }
  function power() { const b = primary(); if (peek() === "^") { i++; return Math.pow(b, unary()); } return b; }
  function unary() { if (peek() === "-") { i++; return -unary(); } if (peek() === "+") { i++; return unary(); } return power(); }
  function term() {
    let v = unary();
    for (;;) {
      const c = peek();
      if (c === "*") { i++; v *= unary(); }
      else if (c === "/") { i++; v /= unary(); }
      else if (c && (c === "(" || c === "π" || c === "√" || /[a-z0-9]/.test(c)) && s[i - 1] !== "|") { v *= unary(); }
      else return v;
    }
  }
  function expr() { let v = term(); for (;;) { const c = peek(); if (c === "+") { i++; v += term(); } else if (c === "-") { i++; v -= term(); } else return v; } }
  const v = expr();
  if (i !== s.length) throw Error("trailing " + s.slice(i));
  return v;
}
// Value of a choice / typed answer: numbers, $, %, °, π, fractions, a × 10^n, a^b.
function valueOf(t) {
  let s = norm(t).replace(/^\$/, "").replace(/(%|°| ?(dollars|cm|inches|feet|miles|meters|units|square units|degrees))$/, "").replace(/,(?=\d{3}\b)/g, "").trim();
  if (/^x ?= ?/.test(s) && !/or|,/.test(s)) s = s.replace(/^x ?= ?/, "");
  try { const v = evalExpr(s); return Number.isFinite(v) ? v : null; } catch (e) { return null; }
}
const close = (a, b) => a !== null && b !== null && Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
// Polynomial-ish expressions: compare at random points
function sameExpr(a, b, vars) {
  try {
    for (let k = 0; k < 6; k++) {
      const env = {}; for (const v of vars) env[v] = 0.37 + 1.3 * k + vars.indexOf(v) * 0.71;
      const x = evalExpr(a, env), y = evalExpr(b, env);
      if (!close(x, y)) return false;
    }
    return true;
  } catch (e) { return null; }
}

// ── Helpers on the stem ──
const N = String.raw`(-?\d+(?:\.\d+)?)`;
const nums = (s) => (norm(s).match(/-?\d+(\.\d+)?/g) || []).map(Number);
const lcm = (a, b) => a / gcd(a, b) * b;
const isPrime = (n) => { if (n < 2 || n !== Math.floor(n)) return false; for (let k = 2; k * k <= n; k++) if (n % k === 0) return false; return true; };
const median = (a) => { const s = a.slice().sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const mode = (a) => { const c = {}; a.forEach(x => c[x] = (c[x] || 0) + 1); const mx = Math.max(...Object.values(c)); const ms = Object.keys(c).filter(k => c[k] === mx); return ms.length === 1 ? +ms[0] : NaN; };

// Each solver: (q normalized) -> {kind:"num", v} | {kind:"expr", e, vars} | {kind:"pick", test(optText)} | {kind:"sys", x, y} | {kind:"roots", r:[...]} | {kind:"point", x, y} | null
const SOLVERS = [
  ["lin ax+b=c", q => { const m = new RegExp(String.raw`^(?:If|Solve for x:) +${N}x ([+-]) (\d+(?:\.\d+)?) = ${N}`).exec(q); if (!m || /x/.test(q.split("=")[1].replace(/what is( the value of)? x\??$/, ""))) return null; const a = +m[1], b = (m[2] === "-" ? -1 : 1) * m[3], c = +m[4]; return { v: (c - b) / a }; }],
  ["lin ax+b=cx+d", q => { const m = /Solve for x: +(.+?) = (.+)$/.exec(q); if (!m || !/x/.test(m[2])) return null; const f = x => evalExpr(m[1], { x }) - evalExpr(m[2], { x }); const b = f(0), a = f(1) - b; return { v: -b / a }; }],
  ["lin a(x±b)=c", q => { const m = new RegExp(String.raw`(?:Solve for x:|satisfies the equation) +${N}\(x ([+-]) (\d+)\) = ${N}`).exec(q); if (!m) return null; const a = +m[1], b = (m[2] === "-" ? -1 : 1) * m[3], c = +m[4]; return { v: c / a - b }; }],
  ["lin x/a±b=c", q => { const m = new RegExp(String.raw`If +x/(\d+) ([+-]) (\d+) = ${N}`).exec(q); if (!m) return null; const a = +m[1], b = (m[2] === "-" ? -1 : 1) * m[3], c = +m[4]; return { v: (c - b) * a }; }],
  ["slope 2pts", q => { if (/perpendicular|parallel|shown/.test(q)) return null; const m = new RegExp(String.raw`points +\(${N}, ${N}\) +and +\(${N}, ${N}\)`).exec(q); if (!m || !/slope/.test(q)) return null; return { v: (m[4] - m[2]) / (m[3] - m[1]) }; }],
  ["distance 2pts", q => { const m = new RegExp(String.raw`distance between the points \(${N}, ${N}\) and \(${N}, ${N}\)`).exec(q); if (!m) return null; return { v: Math.hypot(m[3] - m[1], m[4] - m[2]) }; }],
  ["y-int ax+by=c", q => { const m = new RegExp(String.raw`line is +${N}x ([+-]) (\d+)y = ${N}\. +What is its y-intercept`).exec(q); if (!m) return null; const b = (m[2] === "-" ? -1 : 1) * m[3]; return { v: +m[4] / b }; }],
  ["perp through origin", q => { const m = new RegExp(String.raw`Line ℓ has slope ${N}\. What is the equation of the line through the origin perpendicular`).exec(q); if (!m) return null; const k = -1 / +m[1]; return { kind: "expr", e: String(k) + "*x", vars: ["x"], lhs: "y" }; }],
  ["x-int y=mx+b", q => { const m = new RegExp(String.raw`graph of +y = (.+?) +crosses the x-axis at the point \(a, 0\)`).exec(q); if (!m) return null; const f = (x) => evalExpr(m[1], { x }); const b = f(0), s = f(1) - b; return { v: -b / s }; }],
  ["rect area", q => { const m = new RegExp(String.raw`rectangle has length ${N} and width ${N}\. What is its area`).exec(q); return m && { v: m[1] * m[2] }; }],
  ["rect perim", q => { const m = new RegExp(String.raw`rectangle has length ${N} and width ${N}\. What is its perimeter`).exec(q); return m && { v: 2 * (+m[1] + +m[2]) }; }],
  ["rect width", q => { const m = new RegExp(String.raw`rectangle has a perimeter of ${N} and a length of ${N}\. What is its width`).exec(q); return m && { v: m[1] / 2 - m[2] }; }],
  ["tri area", q => { const m = new RegExp(String.raw`triangle has base ${N} and height ${N}\. What is its area`).exec(q); return m && { v: m[1] * m[2] / 2 }; }],
  ["trapezoid", q => { const m = new RegExp(String.raw`trapezoid has parallel sides of lengths ${N} and ${N} and a height of ${N}`).exec(q); return m && { v: (+m[1] + +m[2]) * m[3] / 2 }; }],
  ["circle circ", q => { const m = new RegExp(String.raw`circle has radius ${N}\. What is its circumference, in terms of π`).exec(q); return m && { v: 2 * Math.PI * m[1] }; }],
  ["circle area", q => { const m = new RegExp(String.raw`circle has radius ${N}\. What is its area, in terms of π`).exec(q); return m && { v: Math.PI * m[1] * m[1] }; }],
  ["cube SA", q => { const m = new RegExp(String.raw`cube has side length ${N}\. What is its total surface area`).exec(q); return m && { v: 6 * m[1] * m[1] }; }],
  ["cube vol", q => { const m = new RegExp(String.raw`cube has side length ${N}\. What is its volume`).exec(q); return m && { v: m[1] ** 3 }; }],
  ["box vol", q => { const m = new RegExp(String.raw`box is ${N} \w+ long, ${N} \w+ wide and ${N} \w+ tall`).exec(q); return m && { v: m[1] * m[2] * m[3] }; }],
  ["cyl vol", q => { const m = new RegExp(String.raw`cylinder has a radius of ${N} \w+ and a height of ${N}`).exec(q); return m && /volume/.test(q) && { v: Math.PI * m[1] * m[1] * m[2] }; }],
  ["hyp", q => { const m = new RegExp(String.raw`right triangle has legs of length ${N} and ${N}\. What is the length of the hypotenuse`).exec(q); return m && { v: Math.hypot(+m[1], +m[2]) }; }],
  ["supp", q => { const m = new RegExp(String.raw`supplementary\. If one measures ${N}°`).exec(q); return m && { v: 180 - m[1] }; }],
  ["comp", q => { const m = new RegExp(String.raw`complementary\. If one measures ${N}°`).exec(q); return m && { v: 90 - m[1] }; }],
  ["sq perim", q => { const m = new RegExp(String.raw`square has side length ${N}\. What is its perimeter`).exec(q); return m && { v: 4 * m[1] }; }],
  ["sq area from perim", q => { const m = new RegExp(String.raw`square has perimeter ${N}\. What is its area`).exec(q); return m && { v: (m[1] / 4) ** 2 }; }],
  ["tri third angle", q => { const m = new RegExp(String.raw`triangle has two angles measuring ${N}° and ${N}°`).exec(q) || new RegExp(String.raw`angle A is ${N}° and the measure of angle B is ${N}°`).exec(q); return m && /third angle|angle C/.test(q) && { v: 180 - m[1] - m[2] }; }],
  ["similar rect area", q => { const m = new RegExp(String.raw`similar rectangles have corresponding sides of lengths ${N} and ${N}\. The area of the smaller one is ${N}`).exec(q); return m && { v: m[3] * (m[2] / m[1]) ** 2 }; }],
  ["pct of", q => { const m = new RegExp(String.raw`^What is ${N}% of ${N}\?`).exec(q); return m && { v: m[1] * m[2] / 100 }; }],
  ["pct what", q => { const m = new RegExp(String.raw`^${N} is what percent of ${N}\?`).exec(q); return m && { v: 100 * m[1] / m[2] }; }],
  ["pct of what", q => { const m = new RegExp(String.raw`^${N} is ${N}% of what number`).exec(q); return m && { v: m[1] / (m[2] / 100) }; }],
  ["sale", q => { const m = new RegExp(String.raw`\$${N} (?:item )?is on sale for ${N}% off`).exec(q) || new RegExp(String.raw`costs \$${N} is on sale for ${N}% off`).exec(q); return m && { v: m[1] * (1 - m[2] / 100) }; }],
  ["tax", q => { const m = new RegExp(String.raw`costs \$${N} before tax\. If the tax rate is ${N}%`).exec(q); return m && { v: m[1] * (1 + m[2] / 100) }; }],
  ["pct change", q => { const m = new RegExp(String.raw`(?:value|price of a ticket) (?:increases|decreases|rose) from \$?${N} to \$?${N}`).exec(q); return m && { v: 100 * Math.abs(m[2] - m[1]) / m[1] }; }],
  ["compound", q => { const m = new RegExp(String.raw`investment of \$${N} grows by ${N}% each year\. What is its value after ${N} years`).exec(q); return m && { v: m[1] * (1 + m[2] / 100) ** m[3] }; }],
  ["evaluate", q => { const m = /^(?:Evaluate:|What is the value of|What is) +(.+?)\??$/.exec(q); if (!m || /[a-z]/.test(m[1].replace(/^the expression/, "")) || /[=<>]/.test(m[1])) return null; return { v: evalExpr(m[1].replace(/^the expression/, "")) }; }],
  ["sub vals", q => { const m = /^What is the value of +(.+?) +when (\w) = (-?\d+) and (\w) = (-?\d+)\?/.exec(q); if (!m) return null; return { v: evalExpr(m[1], { [m[2]]: +m[3], [m[4]]: +m[5] }) }; }],
  ["fn eval", q => { const m = /^If +(\w)\(x\) = (.+?),? +what is(?: the value of)? +\1\((-?[\d.]+)\)\?/.exec(q); if (!m) return null; return { v: evalExpr(m[2], { x: +m[3] }) }; }],
  ["fn comp", q => { const m = /^If +(\w)\(x\) = (.+?) +and +(\w)\(x\) = (.+?),? +what is +(\w)\((\w)\((-?\d+)\)\)\?/.exec(q); if (!m) return null; const F = { [m[1]]: m[2], [m[3]]: m[4] }; return { v: evalExpr(F[m[5]], { x: evalExpr(F[m[6]], { x: +m[7] }) }) }; }],
  ["fn solve", q => { const m = /^If +(\w)\(x\) = (.+?) +and +\1\((\w)\) = (-?\d+),? +what is \3\?/.exec(q); if (!m) return null; const f = (x) => evalExpr(m[2], { x }); const b = f(0), s = f(1) - b; return { v: (+m[4] - b) / s }; }],
  ["linear fn 2pts", q => { const m = /linear function (\w), \1\((-?\d+)\) = (-?\d+) and \1\((-?\d+)\) = (-?\d+)\. What is the value of \1\((-?\d+)\)/.exec(q); if (!m) return null; const s = (m[5] - m[3]) / (m[4] - m[2]); return { v: +m[3] + s * (m[6] - m[2]) }; }],
  ["prime", q => /^Which of the following is a prime number\?$/.test(q) ? { kind: "pick", test: o => isPrime(valueOf(o)) } : null],
  ["lcm", q => { const m = /(?:least common multiple \(LCM\) of|least positive integer that is divisible by both) (\d+) and (\d+)/.exec(q); return m && { v: lcm(+m[1], +m[2]) }; }],
  ["gcf", q => { const m = /greatest common factor(?: \(GCF\))? of (\d+) and (\d+)/.exec(q); return m && { v: gcd(+m[1], +m[2]) }; }],
  ["remainder", q => { const m = /^What is the remainder when (\d+) is divided by (\d+)/.exec(q); return m && { v: m[1] % m[2] }; }],
  ["rem n", q => { const m = /divided by (\d+), the remainder is (\d+)\. What is the remainder when (\d+)n ([+-]) (\d+) is divided by (\d+)/.exec(q); if (!m || m[1] !== m[6]) return null; const d = +m[1]; return { v: (((+m[3] * +m[2] + (m[4] === "-" ? -1 : 1) * m[5]) % d) + d) % d }; }],
  ["units digit", q => { const m = /units digit of (\d+)\^(\d+)/.exec(q); if (!m) return null; let r = 1; for (let k = 0; k < +m[2]; k++) r = (r * (+m[1] % 10)) % 10; return { v: r }; }],
  ["multiples count", q => { const m = /How many integers from (\d+) to (\d+), inclusive, are multiples of (\d+)/.exec(q); return m && { v: Math.floor(m[2] / m[3]) - Math.floor((m[1] - 1) / m[3]) }; }],
  ["ratio exceeds", q => { const m = /ratio (\d+) : (\d+)\. If the larger exceeds the smaller by (\d+), what is the (\w+)/.exec(q); if (!m) return null; const a = +m[1], b = +m[2]; if (a === b) return { v: NaN, note: "equal ratio parts" }; const u = m[3] / Math.abs(a - b); return { v: m[4] === "total" ? u * (a + b) : m[4] === "smaller" ? u * Math.min(a, b) : u * Math.max(a, b) }; }],
  ["ratio total", q => { const m = /ratio (\d+) : (\d+)\. If the total is (\d+), what is the (smaller|larger)/.exec(q); if (!m) return null; const a = +m[1], b = +m[2]; if (a === b) return { v: NaN, note: "equal ratio parts" }; const u = m[3] / (a + b); return { v: u * (m[4] === "smaller" ? Math.min(a, b) : Math.max(a, b)) }; }],
  ["unit rate", q => { const m = new RegExp(String.raw`If ${N} pounds of apples cost \$${N}, what is the cost of ${N} pounds`).exec(q); return m && { v: m[2] / m[1] * m[3] }; }],
  ["proportion", q => { const m = /^If +x\/(\d+) = (\d+)\/(\d+),/.exec(q); return m && { v: m[1] * m[2] / m[3] }; }],
  ["cats dogs", q => { const m = /ratio of (\w+) to (\w+) at a shelter is (\d+) to (\d+)\. There are (\d+) .* How many (\w+)/.exec(q); if (!m) return null; const u = m[5] / (+m[3] + +m[4]); return { v: u * (m[6] === m[1] ? +m[3] : +m[4]) }; }],
  ["map", q => { const m = new RegExp(String.raw`${N} inch represents ${N} miles\. Two towns are ${N} inches apart`).exec(q); return m && { v: m[2] / m[1] * m[3] }; }],
  ["speed", q => { const m = new RegExp(String.raw`travels ${N} miles in ${N} hours`).exec(q); return m && { v: m[1] / m[2] }; }],
  ["pow of pow", q => { const m = /^Simplify: +\((\w)\^(\d+)\)\^(\d+)$/.exec(q); return m && { kind: "expr", e: `${m[1]}^${m[2] * m[3]}`, vars: [m[1]] }; }],
  ["pow product num", q => { const m = /^Simplify: +(\d+)\^(\d+) \* (\d+)\^(\d+)$/.exec(q); return m && m[1] === m[3] && { v: Math.pow(+m[1], +m[2] + +m[4]) }; }],
  ["pow quotient num", q => { const m = /^Simplify: +(\d+)\^(\d+) \/ (\d+)\^(\d+)$/.exec(q); return m && m[1] === m[3] && { v: Math.pow(+m[1], m[2] - m[4]) }; }],
  ["pow quotient var", q => { const m = /^Simplify: +(\w)\^(\d+) \/ \1\^(\d+)$/.exec(q); return m && { kind: "expr", e: `${m[1]}^${m[2] - m[3]}`, vars: [m[1]] }; }],
  ["solve a^x=n", q => { const m = /^Solve for x: +(\d+)\^x = (\d+)$/.exec(q); return m && { v: Math.log(+m[2]) / Math.log(+m[1]) }; }],
  ["a^(x+b)=n", q => { const m = /^If +(\d+)\^\(x ([+-]) (\d+)\) = (\d+),/.exec(q); return m && { v: Math.log(+m[4]) / Math.log(+m[1]) - (m[2] === "-" ? -1 : 1) * m[3] }; }],
  ["a^(x+b)=c^(x-d)", q => { const m = /^If +(\d+)\^\(x ([+-]) (\d+)\) = (\d+)\^\(x ([+-]) (\d+)\),/.exec(q); if (!m) return null; const la = Math.log(+m[1]), lc = Math.log(+m[4]); const b = (m[2] === "-" ? -1 : 1) * m[3], d = (m[5] === "-" ? -1 : 1) * m[6]; return { v: (lc * d - la * b) / (la - lc) }; }],
  ["pow n", q => { const m = /^If +(\d+)\^(\d+) \* \1\^(\d+) = \1\^n,/.exec(q); return m && { v: +m[2] + +m[3] }; }],
  ["pow k", q => { const m = /\(x\^(\d+)\)\(x\^(\d+)\) \/ x\^(\d+) = x\^k/.exec(q); return m && { v: +m[1] + +m[2] - m[3] }; }],
  ["sci product", q => { const m = new RegExp(String.raw`product +\(${N} \* 10\^(-?\d+)\)\(${N} \* 10\^(-?\d+)\) +written in scientific notation`).exec(q); return m && { v: m[1] * m[3] * Math.pow(10, +m[2] + +m[4]), sci: true }; }],
  ["equiv expr", q => { const m = /^(?:Which expression is equivalent to|Simplify:|Expand and simplify:|Expand:) +(.+?)\??$/.exec(q); if (!m || /\d\^\d+ ·|\d\^\d+ \/ \d/.test(m[1])) return null; const vars = [...new Set(m[1].match(/[a-z]/g) || [])]; if (!vars.length) return null; return { kind: "expr", e: m[1], vars }; }],
  ["mode", q => { const m = /mode of the data set +\{(.+)\}/.exec(q); return m && { v: mode(nums(m[1])) }; }],
  ["median", q => { const m = /median of (?:the numbers|the data set) +\{?(.+?)\}?\?$/.exec(q); return m && { v: median(nums(m[1])) }; }],
  ["mean", q => { const m = /mean of the numbers +(.+?)\?$/.exec(q); if (!m) return null; const a = nums(m[1]); return { v: a.reduce((x, y) => x + y, 0) / a.length }; }],
  ["range", q => { const m = /range of (?:the numbers|the data set) +\{?(.+?)\}?\?$/.exec(q); if (!m) return null; const a = nums(m[1]); return { v: Math.max(...a) - Math.min(...a) }; }],
  ["fifth", q => { const m = /mean of five numbers is (-?\d+)\. Four of the numbers are (.+?)\. What/.exec(q); if (!m) return null; const a = nums(m[2]); return { v: 5 * m[1] - a.reduce((x, y) => x + y, 0) }; }],
  ["sum diff", q => { const m = /sum of two numbers is (-?\d+) and their difference is (-?\d+)\. What is the (larger|smaller) number/.exec(q); if (!m) return null; const L = (+m[1] + +m[2]) / 2, S = (m[1] - m[2]) / 2; return { v: m[3] === "larger" ? L : S }; }],
  ["system", q => { const m = /Solve the system: +(.+?) = (-?\d+) +and +(.+?) = (-?\d+)$/.exec(q); if (!m) return null; const f1 = (x, y) => evalExpr(m[1], { x, y }), f2 = (x, y) => evalExpr(m[3], { x, y }); const a1 = f1(1, 0) - f1(0, 0), b1 = f1(0, 1) - f1(0, 0), a2 = f2(1, 0) - f2(0, 0), b2 = f2(0, 1) - f2(0, 0); const D = a1 * b2 - a2 * b1; return { kind: "sys", x: (m[2] * b2 - m[4] * b1) / D, y: (a1 * m[4] - a2 * m[2]) / D }; }],
  ["system x+y", q => { const m = /^If +(.+?) = (-?\d+) +and +(.+?) = (-?\d+),? +what is the value of +x \+ y\?/.exec(q); if (!m) return null; const f1 = (x, y) => evalExpr(m[1], { x, y }), f2 = (x, y) => evalExpr(m[3], { x, y }); const a1 = f1(1, 0), b1 = f1(0, 1), a2 = f2(1, 0), b2 = f2(0, 1); const D = a1 * b2 - a2 * b1; return { v: (m[2] * b2 - m[4] * b1) / D + (a1 * m[4] - a2 * m[2]) / D }; }],
  ["tickets", q => { const m = /sold (\d+) tickets for a total of \$(\d+)\. Adult tickets cost \$(\d+) and child tickets cost \$(\d+)\. How many (adult|child)/.exec(q); if (!m) return null; const A = (m[2] - m[1] * m[4]) / (m[3] - m[4]); return { v: m[5] === "adult" ? A : m[1] - A }; }],
  ["x^2=n", q => { const m = /^Solve: +x\^2 = (\d+)$/.exec(q); return m && { kind: "roots", r: [Math.sqrt(+m[1]), -Math.sqrt(+m[1])] }; }],
  ["quad solve", q => { const m = /^Solve: +(.+?) = 0$/.exec(q); if (!m || !/x\^2/.test(m[1])) return null; const f = x => evalExpr(m[1], { x }); const c = f(0), a = (f(1) + f(-1)) / 2 - c, b = (f(1) - f(-1)) / 2; const D = b * b - 4 * a * c; if (D < 0) return null; return { kind: "roots", r: [(-b + Math.sqrt(D)) / (2 * a), (-b - Math.sqrt(D)) / (2 * a)] }; }],
  ["quad sum roots", q => { const m = /sum of the roots of +(.+?) = 0\?/.exec(q); if (!m) return null; const f = x => evalExpr(m[1], { x }); const c = f(0), a = (f(1) + f(-1)) / 2 - c, b = (f(1) - f(-1)) / 2; return { v: -b / a }; }],
  ["quad pos sol", q => { const m = /positive solution of the equation +(.+?) = 0\?/.exec(q); if (!m) return null; const f = x => evalExpr(m[1], { x }); const c = f(0), a = (f(1) + f(-1)) / 2 - c, b = (f(1) - f(-1)) / 2; const D = b * b - 4 * a * c; return { v: Math.max((-b + Math.sqrt(D)) / (2 * a), (-b - Math.sqrt(D)) / (2 * a)) }; }],
  ["vertex", q => { const m = /vertex of the parabola +y = (.+?)\?/.exec(q); if (!m) return null; const f = x => evalExpr(m[1], { x }); const c = f(0), a = (f(1) + f(-1)) / 2 - c, b = (f(1) - f(-1)) / 2; const h = -b / (2 * a); return { kind: "point", x: h, y: f(h) }; }],
  ["bag red/blue", q => { const m = /bag contains (\d+) red and (\d+) blue marbles\. What is the probability of drawing a (red|blue) marble/.exec(q); return m && { v: (m[3] === "red" ? +m[1] : +m[2]) / (+m[1] + +m[2]) }; }],
  ["tiles", q => { const m = /bag contains (\d+) red, (\d+) green and (\d+) blue tiles\. One tile is chosen at random\. What is the probability that it is (red|green|blue)\?/.exec(q); if (!m) return null; const c = { red: +m[1], green: +m[2], blue: +m[3] }; return { v: c[m[4]] / (+m[1] + +m[2] + +m[3]) }; }],
  ["walk", q => { const m = /survey of (\d+) students, (\d+) said they walk to school\. .* probability that the student (does not walk|walks)/.exec(q); return m && { v: (m[3] === "walks" ? +m[2] : m[1] - m[2]) / m[1] }; }],
  ["coin all heads", q => { const m = /fair coin is flipped (\d+) times\. What is the probability that all flips come up heads/.exec(q); return m && { v: Math.pow(0.5, +m[1]) }; }],
  ["no replace", q => { const m = /bag contains (\d+) red marbles and (\d+) blue marbles\. Two marbles are drawn at random, one after the other, without replacement\. What is the probability that both marbles are (red|blue)/.exec(q); if (!m) return null; const r = +m[1], b = +m[2], k = m[3] === "red" ? r : b; return { v: k / (r + b) * (k - 1) / (r + b - 1) }; }],
  ["die", q => { const m = /six-sided die is rolled once\. What is the probability of rolling a number (greater than|less than) (\d)/.exec(q); if (!m) return null; return { v: (m[1] === "greater than" ? 6 - m[2] : m[2] - 1) / 6 }; }],
  ["die parity", q => { const m = /six-sided die is rolled once\. What is the probability of rolling (?:a number )?(?:an? )?(?:number )?(odd|even)/.exec(q); return m && { v: 0.5 }; }],
  ["spinner die", q => { const m = /spinner has (\d+) equal sections, (\d+) of which are red\. .* die shows a number (less than|greater than) (\d)/.exec(q); if (!m) return null; const pd = (m[3] === "less than" ? m[4] - 1 : 6 - m[4]) / 6; return { v: m[2] / m[1] * pd }; }],
  ["grade club", q => { const m = /survey of (\d+) students, (\d+) are in grade (\d+) and the rest are in grade (\d+)\. Of the grade \3 students, (\d+) are [^.]+\. Of the grade \4 students, (\d+) are [^.]+\. One student who is [^.]+ is chosen at random\. What is the probability that (?:this|the) student is in grade (\d+)/.exec(q); if (!m) return null; const a = +m[5], b = +m[6]; return { v: (m[7] === m[3] ? a : b) / (a + b) }; }],
  ["card", q => { const m = /standard 52-card deck\. What is the probability of drawing (?:a |an )?(.+?)\?/.exec(q); if (!m) return null; const T = { "heart": 13, "spade": 13, "club": 13, "diamond": 13, "red card": 26, "black card": 26, "face card": 12, "king": 4, "queen": 4, "jack": 4, "ace": 4 }; const k = Object.keys(T).find(t => m[1].replace(/s$/, "") === t || m[1] === t); return k ? { v: T[k] / 52 } : null; }],
];


// ── xy-plane figures: answers from the figure's own curve data ──
function figSolve(q) {
  const f = q.fig; if (!f || f.type !== "xy") return null;
  const t = norm(q.question), c = f.curves;
  const L = c[0], line = (x) => L.m * x + L.b, quad = (x) => L.a * (x - L.h) ** 2 + L.v;
  let m;
  if (c.length === 2 && /solution \(x, y\) of the system/.test(t)) { const x = (c[1].b - c[0].b) / (c[0].m - c[1].m); return { kind: "point", x, y: c[0].m * x + c[0].b }; }
  if (c.length === 2 && (m = /If \(x, y\) is the solution .* what is the value of (x \+ y|x - y|x|y)\?/.exec(t))) { const x = (c[1].b - c[0].b) / (c[0].m - c[1].m), y = c[0].m * x + c[0].b; return { v: { "x": x, "y": y, "x + y": x + y, "x - y": x - y }[m[1]] }; }
  if (c.length !== 1) return null;
  if (L.k === "line") {
    if (/^What is the slope of the line shown/.test(t)) return { v: L.m };
    if (/^What is the y-intercept of the line shown/.test(t)) return { kind: "point", x: 0, y: L.b };
    if (/crosses the y-axis at the point \(0, b\)/.test(t)) return { v: L.b };
    if (/crosses the x-axis at the point \(c, 0\)/.test(t)) return { v: -L.b / L.m };
    if ((m = /What is the value of f\((-?\d+)\)/.exec(t))) return { v: line(+m[1]) };
    if (/perpendicular to the line shown and passes through point P\. What is the y-coordinate of the y-intercept/.test(t)) { const P = (f.pts || []).find(p => p[2] === "P"); if (!P) return null; const k = -1 / L.m; return { v: P[1] - k * P[0] }; }
    if ((m = /g\(x\) = f\(x\) ([+-]) (\d+)\. Which equation defines g/.exec(t))) { const k = (m[1] === "-" ? -1 : 1) * m[2]; return { kind: "expr", e: `${L.m}*x + ${L.b + k}`, vars: ["x"], lhs: "g\\(x\\)" }; }
    if (/^Which equation could define the line shown/.test(t)) return { kind: "expr", e: `${L.m}*x + ${L.b}`, vars: ["x"], lhs: "y" };
  }
  if (L.k === "quad") {
    if (/coordinates of the vertex of the parabola shown/.test(t)) return { kind: "point", x: L.h, y: L.v };
    if (/maximum value of f/.test(t)) return { v: L.a < 0 ? L.v : NaN };
    if (/minimum value of f/.test(t)) return { v: L.a > 0 ? L.v : NaN };
    if ((m = /What is the value of f\((-?\d+)\)/.exec(t))) return { v: quad(+m[1]) };
    if ((m = /How many solutions does the equation f\(x\) = (-?\d+) have/.exec(t))) { const k = +m[1], d = (k - L.v) / L.a; return { kind: "count", v: d > 0 ? 2 : d === 0 ? 1 : 0 }; }
    if (/^Which equation could define the parabola shown/.test(t)) return { kind: "expr", e: `${L.a}*(x - ${L.h})^2 + ${L.v}`, vars: ["x"], lhs: "y" };
    if ((m = /g\(x\) = f\(x ([+-]) (\d+)\)(?: ([+-]) (\d+))?\. The vertex of the graph of y = g\(x\) is \(r, s\)\. What is the value of (r|s)/.exec(t))) { const sh = (m[1] === "-" ? 1 : -1) * m[2], up = m[3] ? (m[3] === "-" ? -1 : 1) * m[4] : 0; return { v: m[5] === "r" ? L.h + sh : L.v + up }; }
  }
  return null;
}
// Is the figure readable on its grid? Lines need 2 lattice points in the window; parabolas a lattice vertex plus one more lattice point.
function figReadable(q) {
  const f = q.fig; if (!f || f.type !== "xy") return null;
  for (const c of f.curves) {
    let pts = 0;
    for (let x = Math.ceil(f.x[0]); x <= f.x[1]; x++) { const y = c.k === "line" ? c.m * x + c.b : c.a * (x - c.h) ** 2 + c.v; if (Math.abs(y - Math.round(y)) < 1e-9 && y >= f.y[0] && y <= f.y[1]) pts++; }
    if (pts < 2) return false;
    if (c.k === "quad" && !(Number.isInteger(c.h) && Number.isInteger(c.v) && c.h >= f.x[0] && c.h <= f.x[1] && c.v >= f.y[0] && c.v <= f.y[1])) return false;
  }
  return true;
}

function compare(q, sol) {
  const keyTexts = q.spr ? q.answers : [q.options[q.correct]];
  const kind = sol.kind || "num";
  if (kind === "num") {
    if (!Number.isFinite(sol.v)) return { r: "wrong", why: sol.note || "no finite answer" };
    const vals = keyTexts.map(valueOf);
    if (vals.some(v => v === null)) return { r: "skip", why: "key unparsed: " + keyTexts.join("|") };
    if (!vals.some(v => close(v, sol.v) || (Math.abs(sol.v) > 1 && Math.abs(v - sol.v) < 0.006))) return { r: "wrong", why: "computed " + sol.v + " key " + keyTexts.join("|") };
    // MC: is another choice also equal to the answer?
    if (!q.spr) { const others = q.options.filter((o, i) => i !== q.correct && close(valueOf(o), sol.v)); if (others.length) return { r: "wrong", why: "another choice equals answer: " + others.join("|") }; }
    return { r: "ok" };
  }
  if (kind === "count") {
    const keyT = q.spr ? q.answers[0] : q.options[q.correct];
    return String(valueOf(keyT)) === String(sol.v) ? { r: "ok" } : { r: "wrong", why: "count " + sol.v + " key " + keyT };
  }
  if (kind === "pick") {
    if (q.spr) return { r: "skip" };
    const hits = q.options.map((o, i) => sol.test(o) ? i : -1).filter(i => i >= 0);
    return hits.length === 1 && hits[0] === q.correct ? { r: "ok" } : { r: "wrong", why: "pick hits " + hits.join(",") };
  }
  if (kind === "expr") {
    const ok = (t) => { let s = norm(t); if (sol.lhs) { if (!new RegExp("^" + sol.lhs + " ?= ?").test(s)) return false; s = s.replace(/^\w ?= ?/, ""); } return sameExpr(s, sol.e, sol.vars); };
    if (q.spr) return { r: "skip" };
    const res = q.options.map(ok);
    if (res[q.correct] === null) return { r: "skip", why: "key unparsed" };
    if (!res[q.correct]) return { r: "wrong", why: "key not equivalent to " + sol.e };
    if (res.filter(x => x === true).length > 1) return { r: "wrong", why: "two choices equivalent to answer" };
    return { r: "ok" };
  }
  if (kind === "sys") {
    if (q.spr) return { r: "skip" };
    const p = (t) => { const m = /x = (-?[\d./]+), y = (-?[\d./]+)/.exec(norm(t)); return m ? [valueOf(m[1]), valueOf(m[2])] : null; };
    const hits = q.options.map(p).map(v => v && close(v[0], sol.x) && close(v[1], sol.y));
    return hits[q.correct] && hits.filter(Boolean).length === 1 ? { r: "ok" } : { r: "wrong", why: "sys " + sol.x + "," + sol.y };
  }
  if (kind === "roots") {
    if (q.spr) return { r: "skip" };
    const p = (t) => { const s = norm(t); if (/only/.test(s)) return null; const xs = (s.match(/x = (-?[\d./]+)/g) || []).map(z => valueOf(z.slice(4))); return xs; };
    const want = [...new Set(sol.r.map(v => Math.round(v * 1e6) / 1e6))].sort((a, b) => a - b);
    const hits = q.options.map(t => { const xs = p(t); if (!xs) return false; const got = [...new Set(xs.map(v => Math.round(v * 1e6) / 1e6))].sort((a, b) => a - b); return got.length === want.length && got.every((v, i) => close(v, want[i])); });
    return hits[q.correct] && hits.filter(Boolean).length === 1 ? { r: "ok" } : { r: "wrong", why: "roots " + want };
  }
  if (kind === "point") {
    if (q.spr) return { r: "skip" };
    const p = (t) => { const m = /\((-?[\d./]+), (-?[\d./]+)\)/.exec(norm(t)); return m ? [valueOf(m[1]), valueOf(m[2])] : null; };
    const hits = q.options.map(p).map(v => v && close(v[0], sol.x) && close(v[1], sol.y));
    return hits[q.correct] && hits.filter(Boolean).length === 1 ? { r: "ok" } : { r: "wrong", why: "point " + sol.x + "," + sol.y };
  }
  return { r: "skip" };
}

function recompute(q) {
  if (q.fig) {
    let sol; try { sol = figSolve(q); } catch (e) { sol = null; }
    if (!sol) return { r: "skip", why: "figure" };
    try { return Object.assign({ solver: "fig-" + q.topic }, compare(q, sol)); } catch (e) { return { r: "skip", why: e.message }; }
  }
  const text = norm(q.question);
  for (const [name, f] of SOLVERS) {
    let sol;
    try { sol = f(text); } catch (e) { continue; }
    if (!sol) continue;
    try { return Object.assign({ solver: name }, compare(q, sol)); } catch (e) { return { solver: name, r: "skip", why: String(e.message) }; }
  }
  return { r: "skip", why: "no solver" };
}

module.exports = { recompute, valueOf, evalExpr, norm, sameExpr, figReadable };

if (require.main === module) {
  const math = loadSection("math");
  const res = {}, tally = { ok: 0, wrong: 0, skip: 0 }, bySolver = {}, wrong = [];
  for (const q of math) {
    const r = recompute(q);
    res[q.id] = r.r;
    tally[r.r]++;
    if (r.solver) { bySolver[r.solver] = bySolver[r.solver] || { ok: 0, wrong: 0, skip: 0 }; bySolver[r.solver][r.r]++; }
    if (r.r === "wrong") wrong.push([q.id, q.topic, q.difficulty, r.solver, r.why, q.question.replace(/\n/g, " / ")]);
  }
  const unread = math.filter(q => figReadable(q) === false);
  console.log("xy figures not readable from the grid:", unread.length, unread.slice(0, 10).map(q => q.id).join(" "));
  console.log("math items", math.length, "recomputed", tally.ok + tally.wrong, "ok", tally.ok, "mismatch", tally.wrong, "skipped", tally.skip);
  console.log("by solver:"); for (const [k, v] of Object.entries(bySolver)) console.log("  " + k.padEnd(20), JSON.stringify(v));
  wrong.slice(0, show).forEach(w => console.log("MISMATCH", w.join(" | ")));
  if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify({ tally, bySolver, wrong, res }, null, 1));
}
