#!/usr/bin/env node
/*
 * Tester's independent check for equivalent answer choices across ALL math
 * multiple-choice questions (existing and Phase 2C).
 *
 * Each choice is parsed as a numeric value, an expression, or an equation in
 * one or more single-letter variables. Two choices are flagged when
 *   - both are numbers (or numeric expressions like "3/4", "√16") with equal value;
 *   - both are expressions in the same variables and agree at 7 random points;
 *   - both are equations in the same variables whose (lhs − rhs) are
 *     proportional at 7 random points (same solution set);
 *   - both are points "(a, b)" with equal coordinates.
 * Choices that don't parse (words, inequalities, units) are counted and skipped.
 *
 * Usage: node tests/equiv-choices-check.js [--show N] [--file math.json]
 */
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const fileArg = process.argv.indexOf("--file");
const raw = JSON.parse(fs.readFileSync(fileArg > 0 ? process.argv[fileArg + 1] : path.join(ROOT, "data", "v4", "math.json"), "utf8"));
const show = +(process.argv[process.argv.indexOf("--show") + 1] || 10);
const S = raw.strings;
const qs = raw.questions.filter(r => Array.isArray(r.o)).map(r => ({ id: r.id, t: r.t, q: S[r.q], o: r.o.map(k => S[k]), c: r.c }));

const FUNCS = { sqrt: Math.sqrt };
// Text → JS source in variables, or null.
function toJs(t) {
  let s = String(t).trim().replace(/\.$/, "");
  if (!s || /[a-z]{2,}/i.test(s.replace(/\b(sqrt)\b/g, ""))) return null; // words
  if (/[<>≤≥≠%°$,:;!?]/.test(s)) return null;
  if (/\d\s*–\s*\d/.test(s)) return null; // "10–19" is an interval, not a subtraction
  s = s.replace(/[−–]/g, "-").replace(/×|·/g, "*").replace(/÷/g, "/")
    .replace(/²/g, "^2").replace(/³/g, "^3").replace(/π/g, "(PI)")
    .replace(/√\s*\(/g, "sqrt(").replace(/√(\d+(?:\.\d+)?|[a-z])/g, "sqrt($1)");
  if (/[^0-9a-z+\-*/^().= PI]/i.test(s.replace(/sqrt/g, ""))) return null;
  // implicit multiplication: 2x, 2(, )(, x(, )x, xy
  s = s.replace(/sqrt/g, "§");
  for (let i = 0; i < 3; i++) {
    s = s.replace(/(\d|\))\s*([a-z(§]|PI)/gi, "$1*$2")
      .replace(/([a-z])\s*(\(|§|\d)/g, (m, a, b) => a + "*" + b)
      .replace(/([a-z])([a-z])/g, "$1*$2");
  }
  s = s.replace(/§\*?/g, "sqrt").replace(/\^/g, "**").replace(/P\*I/g, "PI");
  return s;
}
const vars = (js) => [...new Set((js.replace(/sqrt|PI/g, "").match(/[a-z]/g) || []))].sort().join("");
function compile(js, vs) {
  try { return new Function(...vs.split(""), "sqrt", "PI", "return (" + js + ");"); } catch (e) { return null; }
}
let seed = 12345;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function parse(t) {
  const s = String(t).trim();
  let m;
  if ((m = /^\(\s*(-?[\d.\/]+)\s*,\s*(-?[\d.\/]+)\s*\)$/.exec(s.replace(/[−–]/g, "-")))) {
    const ev = (x) => x.includes("/") ? x.split("/").reduce((a, b) => +a / +b) : +x;
    return { kind: "point", v: [ev(m[1]), ev(m[2])] };
  }
  if (/[<>≤≥]/.test(s)) return null;
  const parts = s.split("=");
  if (parts.length > 2) return null;
  const js = parts.map(toJs);
  if (js.some(x => x === null || x === "")) return null;
  const vs = vars(js.join(" "));
  const fs_ = js.map(x => compile(x, vs));
  if (fs_.some(f => !f)) return null;
  const kind = parts.length === 2 ? "eq" : vs ? "expr" : "num";
  const g = kind === "eq" ? (...a) => fs_[0](...a) - fs_[1](...a) : fs_[0];
  try { const v = g(...vs.split("").map(() => 1.3), Math.sqrt, Math.PI); if (typeof v !== "number") return null; } catch (e) { return null; }
  return { kind, vs, g };
}
const close = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
function equivalent(A, B) {
  if (!A || !B || A.kind !== B.kind) return false;
  if (A.kind === "point") return close(A.v[0], B.v[0]) && close(A.v[1], B.v[1]);
  if (A.vs !== B.vs) return false;
  const n = A.vs.length;
  const pts = Array.from({ length: 7 }, () => Array.from({ length: n }, () => Math.round((rnd() * 9 - 4.5) * 1000) / 1000 + 0.137));
  const ev = (P, p) => P.g(...p, Math.sqrt, Math.PI);
  if (A.kind === "num") return close(ev(A, []), ev(B, []));
  if (A.kind === "expr") return pts.every(p => { const a = ev(A, p), b = ev(B, p); return (isNaN(a) && isNaN(b)) || close(a, b); });
  // equations: proportional lhs − rhs
  let ratio = null;
  for (const p of pts) {
    const a = ev(A, p), b = ev(B, p);
    if (!isFinite(a) || !isFinite(b)) return false;
    if (Math.abs(a) < 1e-12 && Math.abs(b) < 1e-12) continue;
    // One side zero and the other not: an identity (every value works) is not
    // the same solution set as an equation with one or no solution (2026-11-20).
    if (Math.abs(b) < 1e-12 || Math.abs(a) < 1e-12) return false;
    const r = a / b;
    if (ratio === null) ratio = r; else if (!close(r, ratio)) return false;
  }
  return ratio !== null;
}

let parsedQs = 0, parsedChoices = 0, totalChoices = 0;
const flagged = [], byTopic = {};
for (const q of qs) {
  const ps = q.o.map(parse);
  totalChoices += ps.length;
  parsedChoices += ps.filter(Boolean).length;
  if (ps.filter(Boolean).length >= 2) parsedQs++;
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
    if (equivalent(ps[i], ps[j])) {
      flagged.push({ id: q.id, t: q.t, pair: [q.o[i], q.o[j]], key: i === q.c || j === q.c, q: q.q.slice(0, 120) });
      byTopic[q.t] = (byTopic[q.t] || 0) + 1;
    }
  }
}
console.log("math multiple-choice questions: " + qs.length + "; choices parsed as math: " + parsedChoices + " of " + totalChoices +
  "; questions with 2+ parsed choices: " + parsedQs);
console.log("equivalent pairs: " + flagged.length + (flagged.length ? " " + JSON.stringify(byTopic) : ""));
for (const f of flagged.slice(0, show)) console.log("  " + f.id + " [" + f.t + "]" + (f.key ? " (involves the key)" : "") + ": " + JSON.stringify(f.pair) + "  — " + f.q);
process.exit(flagged.length ? 1 : 0);
