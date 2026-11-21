/*
 * Shared helpers for the 2026-11-20 SAT Math families (math-new/*.js).
 * Brief: reports/content/2026-11-20-math-quality-audit.md ("Brief for
 * xp-content-author"). Template author: xp-content-author, 2026-11-20.
 *
 * Every item is built with mc() or typed(): the difficulty is set by the
 * family (the audit's rubric, not the generator's position), the hint is a
 * coach.js code, and every wrong choice is a named error with a rationale code
 * (an item whose named errors collide and would need a filler is rejected, so
 * no choice is a bare ±1 or random number).
 */
"use strict";

module.exports = function (H) {
  const { ri, choose, shuf, makeQ, makeSpr, why, dec } = H;
  const SPR = require("../spr.js");

  // ── Numbers as the test prints them ──
  // U+2212 for every minus sign; thousands separators from 1,000 up (never in typed answers).
  function fmt(n, opts) {
    const v = dec(n);
    const neg = v < 0;
    let s = String(Math.abs(v));
    if (!(opts && opts.noComma) && Math.abs(v) >= 1000) {
      const [i, f] = s.split(".");
      s = i.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (f ? "." + f : "");
    }
    return (neg ? "−" : "") + s;
  }
  // Money: "$1,250" or "$12.50" (two decimals only when there are cents).
  function money(n) {
    const v = dec(n);
    const cents = Math.abs(Math.round(v * 100)) % 100 !== 0;
    const body = cents ? Math.abs(v).toFixed(2).replace(/\B(?=(\d{3})+(?!\d)\.)/g, ",") : fmt(Math.abs(v)).replace("−", "");
    return (v < 0 ? "−" : "") + "$" + body;
  }
  // Typed-answer text (ASCII minus, no commas), exact.
  function ans(n) { return String(dec(n)); }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }
  // Exact fraction text with a real minus: "−3/4", "5".
  function fr(n, d) {
    if (d === undefined) d = 1;
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d) || 1;
    n /= g; d /= g;
    return (n < 0 ? "−" : "") + (d === 1 ? String(Math.abs(n)) : Math.abs(n) + "/" + d);
  }
  // Typed-answer fraction: "-3/4".
  function frAns(n, d) { return fr(n, d).replace("−", "-"); }
  // A coefficient in front of a variable: 1 -> "", −1 -> "−", 3 -> "3", 1/2 -> "(1/2)".
  function co(c, d) {
    if (d === undefined || d === 1) return c === 1 ? "" : c === -1 ? "−" : fmt(c);
    const t = fr(c, d);
    if (!t.includes("/")) return co(c / d);
    return t.charAt(0) === "−" ? "−(" + t.slice(1) + ")" : "(" + t + ")";
  }
  // A sum of terms [[coef, "x"], [coef, ""]…] with proper signs: "3x − 2y + 5".
  // A coefficient may be a [num, den] pair for a fraction.
  function terms(list) {
    const out = [];
    for (const [c0, v] of list) {
      const [n, d] = Array.isArray(c0) ? c0 : [c0, 1];
      if (n === 0) continue;
      const neg = n * d < 0, an = Math.abs(n), ad = Math.abs(d);
      let body;
      if (v === "") body = ad === 1 ? fmt(an) : fr(an, ad);
      else body = co(an, ad) + v;
      out.push(out.length === 0 ? (neg ? "−" + body : body) : (neg ? "− " : "+ ") + body);
    }
    return out.length ? out.join(" ") : "0";
  }
  // "+ 5" / "− 5" after a term.
  function sg(n) { return n === 0 ? "" : n < 0 ? "− " + fmt(-n) : "+ " + fmt(n); }
  // A number in parentheses when negative, for substitutions: 3(−2).
  function pn(n) { return n < 0 ? "(" + fmt(n) + ")" : fmt(n); }
  function sq(v) { return v + "²"; }
  // c times a parenthesized value, without a written-out coefficient 1: 3(4), (4), −(4), (−2)(4).
  function tm(c, inner) { return c === 1 ? "(" + inner + ")" : c === -1 ? "−(" + inner + ")" : c < 0 ? "(" + fmt(c) + ")(" + inner + ")" : fmt(c) + "(" + inner + ")"; }

  // ── Explanations: method, worked step, check, trap ──
  function ex(method, step, check, trap) {
    return [method, step, check && ("Check: " + check), trap].filter(Boolean).map(s => s.trim()).join(" ")
      .replace(/ {2,}/g, " ").replace(/ ([.,;)])/g, "$1");
  }
  function words(s) { return String(s).split(/\s+/).filter(Boolean).length; }

  // ── Items ──
  // A named wrong choice: [value, rationale code].
  // mc(spec): spec = { d, topic, hint, stem, key, wrongs: [[v, code]…], ex, fig?, ctx? }
  // Returns null (the draw is skipped) unless three distinct named errors survive.
  // A number written as a choice ("$1,250", "−3/4", "12.5%"), or null.
  // (π multiples and radicals count as numbers too: math-new/cue-lib.js, round 5.)
  const numOf = require("./cue-lib.js").numOf;
  // Numeric choices: when named errors fall on both sides of the key, keep at
  // least one below it and one above it, so the key is not always the largest or
  // the smallest choice (the order is otherwise random).
  function balance(key, wrongs) {
    const kv = numOf(key);
    if (kv === null || wrongs.some(w => numOf(w[0]) === null)) return wrongs;
    const seen = new Set([kv]);
    const uniq = wrongs.filter(w => { const v = numOf(w[0]); if (seen.has(v)) return false; seen.add(v); return true; });
    const lo = shuf(uniq.filter(w => numOf(w[0]) < kv)), hi = shuf(uniq.filter(w => numOf(w[0]) > kv));
    // The key's rank among the four (0 = smallest): uniform over the ranks the errors allow.
    const rMin = Math.max(0, 3 - hi.length), rMax = Math.min(3, lo.length);
    if (rMin > rMax) return shuf(uniq);
    const r = rMin + Math.floor(H.rand() * (rMax - rMin + 1));
    const take = lo.slice(0, r).concat(hi.slice(0, 3 - r));
    return shuf(take).concat(shuf(lo.slice(r).concat(hi.slice(3 - r))));
  }
  function mc(s) {
    if (!s.wrongs || s.wrongs.length < 3) return null;
    for (const w of s.wrongs) if (!w[1]) throw new Error("math-new: wrong choice without a rationale code in " + s.hint);
    // A distractor with more decimal places than the key (3.571429) reads as a throwaway (round 5).
    const places = (t) => Math.max(0, ...(String(t).match(/\d\.(\d+)/g) || []).map(x => x.length - 2));
    const pool = s.wrongs.filter(w => places(w[0]) <= Math.max(2, places(s.key)));
    const wrongs = s.keepOrder ? pool : balance(s.key, pool);
    if (wrongs.length < 3) return null;
    let q;
    try { q = makeQ(s.stem, s.key, wrongs.map(([v, c]) => why(v, c)), s.ex, s.topic); } catch (e) { return null; }
    if (q._retire) return null;
    if (!q._why || q.options.some((o, i) => i !== q.correct && !q._why[i])) return null;
    // Four consecutive whole numbers look like ±1 fillers even when each is a named error.
    const vs = q.options.map(numOf);
    if (vs.every(v => v !== null && Number.isInteger(v)) && Math.max(...vs) - Math.min(...vs) === 3) return null;
    // Evenly spaced numeric choices (15, 20, 25, 30) are a cue and repeat across the bank.
    if (vs.every(v => v !== null)) { const o = vs.slice().sort((a, b) => a - b); const g = o[1] - o[0]; if (Math.abs(o[2] - o[1] - g) < 1e-9 && Math.abs(o[3] - o[2] - g) < 1e-9) return null; }
    // Final seeded shuffle of the choices (with their rationale codes), so the stored key position is uniform.
    const order = shuf([0, 1, 2, 3]);
    q.options = order.map(i => q.options[i]); q._why = order.map(i => q._why[i]); q.correct = order.indexOf(q.correct);
    q._difficulty = s.d;
    q._hint = s.hint;
    if (s.fig) q.fig = s.fig;
    if (s.ctx) q._ctx = s.ctx;
    return q;
  }
  // typed(spec): spec = { d, topic, hint, stem, answer (number or [n, d] fraction), ex, fig?, ctx? }
  // Null when the answer can't be typed in the box.
  function typed(s) {
    const a = Array.isArray(s.answer) ? frAns(s.answer[0], s.answer[1]) : ans(s.answer);
    if (!SPR.parse(a) || (!SPR.fits(a) && SPR.typedForms(a).length === 0)) return null;
    const stem = s.stem.replace(/Which of the following is (the|a) /, "What is $1 ").replace(/which of the following is (the|a) /, "what is $1 ");
    const q = makeSpr(stem, [a], s.ex, s.topic, s.d);
    q._hint = s.hint;
    if (s.fig) q.fig = s.fig;
    if (s.ctx) q._ctx = s.ctx;
    return q;
  }
  // Either form: typed when asked for and possible, else multiple choice.
  function either(wantTyped, s) {
    if (wantTyped) { const q = typed(s); if (q) return q; }
    return mc(s);
  }

  function pick(arr, n) { return shuf(arr.slice()).slice(0, n); }
  function rstep(lo, hi, step) { return lo + step * ri(0, Math.floor((hi - lo) / step)); }
  function isInt(x) { return Math.abs(x - Math.round(x)) < 1e-9; }

  return { numOf, balance, ri, choose, shuf, why, dec, fmt, money, ans, gcd, fr, frAns, co, terms, sg, pn, sq, tm, ex, words, mc, typed, either, pick, rstep, isInt };
};
