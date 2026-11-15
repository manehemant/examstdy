/*
 * Structural answer cue in generator templates whose options are equations or
 * expressions (tools/validate-content.js --sweep; content/SCHEMA.md "Answer
 * cues", code cue-structure). The math-in batch 1 audit
 * (reports/content/2026-11-13-math-in-batch1-audit.md) found quad-shift-roots
 * giving the key away in every draw: exactly two of the four equations shared
 * the x-coefficient (the key and the dropped-h^2 distractor), and the key was
 * the one with the larger constant term. cue-rank can't see this: text options
 * ship shuffled, so their rank means nothing.
 *
 * Each option is read as a sum of terms (both sides of an "=" kept apart):
 * "$x^2 - 5x + 6 = 0$" -> { "x^2": 1, "x": -5, "1": 6, "=1": 0 }. A slot is a
 * monomial ("x", "x^2", the constant "1"), its value the signed coefficient
 * (0 when the term is missing). For each draw, rules that a student could apply
 * without the maths pick one option:
 *   within(s, t, max|min)  the options sharing slot s's value form one largest
 *                          group (2 to k-1 options); pick the one in it with the
 *                          largest (smallest) value of slot t
 *   odd(s)                 all options but one share slot s's value; pick the
 *                          one that differs
 *   extreme(t, max|min)    the one option with the largest (smallest) slot t
 *
 * Numeric options (sorted by the build, so cue-rank sees their rank) have cues
 * of their own, found by the math-in fix 2 blind solve
 * (reports/content/2026-11-15-mathin-fix2-solve.md). Each option is read as a
 * fraction, and the stem's numbers (stemNumbers: signed coefficients and the
 * like, not exponents) are what a student can read without the maths:
 *   readable              an option that is a stem number, minus one, half one,
 *                         or the ratio of a like term's coefficients in two of the
 *                         stem's polynomials, e.g. the x-coefficients of a
 *                         fraction's numerator and denominator (pick it)
 *   grid                  the options' sizes of numerator and denominator form a
 *                         full 2 x 2 grid and exactly one corner is readable: pick
 *                         the corner diagonal to it (lim-factor v2: 414 of 414)
 *   hub                   the option(s) differing from the most others by a stem
 *                         number divided by 1 to 6, or by m or 2m for an m^2 on the
 *                         page (lim-sqrt-diff v2: 62% with halves; v3: 61% with /m)
 *   residue(m)            exactly one numerator has another remainder mod m (2 to
 *                         5), whatever the denominators: pick it (quad-sum-squares v2,
 *                         lim-factor v3: almost never the key)
 *   double                the one option whose double is also an option
 *   chain                 the option(s) linked to the most others by x2, x3 or x3/2
 *                         (sau94ba2sh: 1/6, 1/3, 1)
 *   share                 the option(s) that, scaled by some k from 1 to 9, share a
 *                         numerator or denominator with the most others (lim-factor
 *                         v4: 5/3 as 15/9 beside 15/16, 15/7 and 1/9)
 *   lone numerator        three options share a numerator size, the fourth doesn't
 *   only integer          the one integer among fractions
 * A rule may pick several options (a tie); it is then right 1/t of the time
 * when the key is among the t.
 *
 * Over many draws a rule is a fault when it picks the key in 60% or more of all
 * valid draws; or, among the draws it applies to, in 90% or more (applying to a
 * quarter of the draws or more), or 15 points above a guess (applying to half
 * or more), or almost never, at a fifth of a guess or less (applying to a
 * quarter or more: then it rules an option out). A guess is 1/k.
 *
 *   optionTerms(text)                     Map slot -> coefficient, or null (not a sum of terms)
 *   structureRules(options)               [{ rule, pick }] for one draw (text options)
 *   optionFraction(text)                  { n, d } for "$-\dfrac{3}{4}$", "$5$"; else null
 *   stemNumbers(stem)                     the signed numbers in a stem's maths (no exponents, no zeros)
 *   stemInfo(stem)                        { nums, readable: Set of "n/d" } a student can read off the stem
 *   numericRules(fracs, info)             [{ rule, picks }] for one draw (numeric options; info = stemInfo(stem))
 *   structureSweep(rows, bankDir, bank, { seeds })
 *                                         { "<name>/<template>": { n, skipped, k, rules: { rule: { applies, hits } } } }
 *                                         over the generated templates with choices
 *   structureFaults(stat)                 [{ rule, applies, hits, n, why }] for one template
 *   STRUCT                                the thresholds
 */
"use strict";
const S = require("./content-schema.js");

const STRUCT = { minSamples: 50, share: 0.6, precision: 0.9, minApplies: 0.25, lift: 0.15, liftApplies: 0.5, never: 0.2 };

// "\dfrac{3}{4}" -> 0.75, "12" -> 12, "2.5" -> 2.5 at the start of a term: [value, rest] or [1, term].
function leadingNumber(term) {
  let m = /^\\[dt]?frac\{(\d+(?:\.\d+)?)\}\{(\d+(?:\.\d+)?)\}/.exec(term);
  if (m) return [Number(m[1]) / Number(m[2]), term.slice(m[0].length)];
  m = /^(\d+(?:\.\d+)?)/.exec(term);
  if (m) return [Number(m[1]), term.slice(m[0].length)];
  return [1, term];
}

function optionTerms(text) {
  if (typeof text !== "string") return null;
  let t = text.trim();
  if (!/^\$[^$]+\$$/.test(t)) return null;   // one maths expression, nothing else
  t = t.slice(1, -1).replace(/\\displaystyle|\\left|\\right|\\,|\\;|\\!|\s+/g, "");
  const sides = t.split("=");
  if (sides.length > 2 || sides.some(s => !s)) return null;
  const out = new Map();
  sides.forEach((side, si) => {
    // split at + and - outside braces and brackets (a leading sign starts the first term)
    const terms = [];
    let depth = 0, cur = "", sign = 1;
    for (let i = 0; i < side.length; i++) {
      const ch = side[i];
      if (ch === "{" || ch === "(" || ch === "[") depth++;
      if (ch === "}" || ch === ")" || ch === "]") depth--;
      const prev = side[i - 1];
      if (depth === 0 && (ch === "+" || ch === "-") && prev !== "^" && prev !== "_") {
        if (cur) terms.push([sign, cur]);
        sign = ch === "-" ? -1 : 1;
        cur = "";
      } else cur += ch;
    }
    if (cur) terms.push([sign, cur]);
    for (const [sg, term] of terms) {
      const [v, rest0] = leadingNumber(term);
      const rest = rest0.replace(/^\\cdot|^\*/, "");
      const slot = (si ? "=" : "") + (rest || "1");
      out.set(slot, (out.get(slot) || 0) + sg * v);
    }
  });
  return out.size ? out : null;
}

function slotName(slot) {
  const right = slot.startsWith("="), m = right ? slot.slice(1) : slot;
  return (m === "1" ? "constant term" : `coefficient of ${m}`) + (right ? " on the right" : "");
}

// Rules for one draw: [{ rule, pick }] (a rule that picks no single option is left out).
function structureRules(options) {
  const feats = options.map(optionTerms);
  if (feats.some(f => !f || f.size < 2)) return null;   // single terms (e^{2}, 1) have no parts to share
  const k = options.length;
  const slots = [...new Set(feats.flatMap(f => [...f.keys()]))].sort();
  const val = (i, s) => feats[i].get(s) || 0;
  const one = (list) => (list.length === 1 ? list[0] : -1);
  const out = [];
  const argExt = (idx, t, dir) => {
    const vals = idx.map(i => val(i, t)), best = dir > 0 ? Math.max(...vals) : Math.min(...vals);
    return one(idx.filter(i => val(i, t) === best));
  };
  const all = options.map((_, i) => i);
  for (const s of slots) {
    const groups = new Map();
    for (const i of all) { const v = val(i, s); if (!groups.has(v)) groups.set(v, []); groups.get(v).push(i); }
    const sizes = [...groups.values()].map(g => g.length), top = Math.max(...sizes);
    const largest = [...groups.values()].filter(g => g.length === top);
    if (largest.length === 1 && top >= 2 && top <= k - 1) {
      const G = largest[0];
      for (const t of slots) if (t !== s) for (const dir of [1, -1]) {
        const p = argExt(G, t, dir);
        if (p >= 0) out.push({ rule: `the ${dir > 0 ? "largest" : "smallest"} ${slotName(t)} among the options that share the ${slotName(s)}`, pick: p });
      }
      if (top === k - 1) out.push({ rule: `the one option whose ${slotName(s)} differs`, pick: all.find(i => !G.includes(i)) });
    }
    for (const dir of [1, -1]) {
      const p = argExt(all, s, dir);
      if (p >= 0 && new Set(all.map(i => val(i, s))).size > 1) out.push({ rule: `the ${dir > 0 ? "largest" : "smallest"} ${slotName(s)}`, pick: p });
    }
  }
  return out;
}

// ---- numeric options ----
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; }
function fracOf(n, d) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; }
const fkey = (f) => f.n + "/" + f.d;

// "$-\dfrac{3}{4}$" -> { n: -3, d: 4 }, "$5$" -> { n: 5, d: 1 }; anything else -> null.
function optionFraction(text) {
  const t = String(text || "").trim().replace(/^\$|\$$/g, "").replace(/\s+/g, "");
  let m = /^(-?)\\[dt]?frac\{(\d+)\}\{(\d+)\}$/.exec(t);
  if (m) return fracOf((m[1] ? -1 : 1) * Number(m[2]), Number(m[3]));
  m = /^(-?\d+)$/.exec(t);
  if (m) return fracOf(Number(m[1]), 1);
  return null;
}

// The signed numbers a student sees in a stem's maths: "x^2 - 13x + 40" -> -13, 40;
// a bare "+ x" or "- x" term counts as 1 or -1. Exponents, subscripts and zeros are left out.
function stemNumbers(stem) {
  const out = [];
  for (const m of String(stem || "").matchAll(/\$([^$]*)\$/g)) {
    const t = m[1];
    for (const x of t.matchAll(/(\^|_)?(\{)?([+-]?)\s*(\d+(?:\.\d+)?)(?![\d.])/g)) {
      if (x[1]) continue;                       // x^2, a_1
      const prev = t.slice(0, x.index).replace(/\s+$/, "");
      let v = Number(x[4]);
      if (!Number.isInteger(v) || v === 0) continue;
      const sign = x[3] === "-" || (!x[3] && /-$/.test(prev)) ? -1 : 1;
      out.push(sign * v);
    }
    for (const x of t.matchAll(/([+-])\s*([a-z])(?![\w^{])/g)) out.push(x[1] === "-" ? -1 : 1);
  }
  return out;
}

// The polynomials a stem shows: the bodies of \frac{..}{..} and \sqrt{..} (braces balanced),
// each read with optionTerms as { slot -> coefficient }.
function stemPolys(stem) {
  const out = [];
  for (const m of String(stem || "").matchAll(/\$([^$]*)\$/g)) {
    const t = m[1];
    for (const cmd of t.matchAll(/\\(?:[dt]?frac|sqrt)\{/g)) {
      let i = cmd.index + cmd[0].length, depth = 1;
      const bodies = [];
      for (let part = 0; part < (/sqrt/.test(cmd[0]) ? 1 : 2); part++) {
        if (part === 1) { if (t[i] !== "{") break; i++; depth = 1; }
        const start = i;
        while (i < t.length && depth) { if (t[i] === "{") depth++; else if (t[i] === "}") depth--; i++; }
        bodies.push(t.slice(start, i - 1));
      }
      for (const b of bodies) { const terms = optionTerms("$" + b + "$"); if (terms && terms.size >= 2) out.push(terms); }
    }
  }
  return out;
}

// What a student can read off a stem without the maths: { nums, readable }. nums are
// its numbers (stemNumbers); readable (a Set of "n/d") holds each number, minus it,
// half of either, and the ratio (and minus it) of the coefficients of a like term in
// two of its polynomials (a fraction's numerator and denominator, two roots), such
// as the ratio of the x-coefficients.
function stemInfo(stem) {
  const nums = stemNumbers(stem), readable = new Set();
  const add = (n, d) => {
    if (!n || !d) return;
    if (!Number.isInteger(n) || !Number.isInteger(d)) return;
    readable.add(fkey(fracOf(n, d))); readable.add(fkey(fracOf(-n, d)));
  };
  for (const a of nums) { add(a, 1); add(a, 2); }
  const polys = stemPolys(stem);
  polys.forEach((A, i) => polys.forEach((B, j) => {
    if (i === j) return;
    for (const [slot, v] of A) if (B.has(slot)) add(v, B.get(slot));
  }));
  // what a step between options may be divided by: 1 to 6, and m and 2m for every
  // perfect square m^2 on the page (sqrt(4x^2 + ...) is about 2x)
  const divisors = new Set([1, 2, 3, 4, 5, 6]);
  for (const a of nums) { const r = Math.round(Math.sqrt(Math.abs(a))); if (r > 1 && r * r === Math.abs(a)) { divisors.add(r); divisors.add(2 * r); } }
  return { nums, readable, divisors: [...divisors].sort((x, y) => x - y) };
}

// Rules for one draw of numeric options, given stemInfo(stem): [{ rule, picks }] (see the header).
// opts.v3: the rules as of fix 3 (hub steps: stem numbers and halves; residues mod 2 and 4
// only when all denominators agree), for generator templates frozen at v3.
function numericRules(fracs, info, opts = {}) {
  const k = fracs.length, val = (f) => f.n / f.d, near = (x, y) => Math.abs(x - y) < 1e-9;
  const all = fracs.map((_, i) => i);
  const out = [];
  const nums = info.nums, read = info.readable;
  const isRead = (f) => read.has(fkey(f));
  const readable = all.filter(i => isRead(fracs[i]));
  if (readable.length && readable.length < k) out.push({ rule: "the option readable from the stem (a stem number, its half, or the ratio of a like term's coefficients)", picks: readable });
  // 2 x 2 grid of numerator size by denominator
  const ns = [...new Set(fracs.map(f => Math.abs(f.n)))], ds = [...new Set(fracs.map(f => f.d))];
  if (k === 4 && ns.length === 2 && ds.length === 2 && new Set(fracs.map(f => Math.abs(f.n) + "/" + f.d)).size === 4) {
    const corners = all.filter(i => isRead(fracs[i]) || isRead({ n: -fracs[i].n, d: fracs[i].d }));
    if (corners.length === 1) {
      const c = fracs[corners[0]];
      out.push({ rule: "the corner diagonal to the stem-readable corner of the numerator-by-denominator grid", picks: all.filter(i => Math.abs(fracs[i].n) !== Math.abs(c.n) && fracs[i].d !== c.d) });
    }
  }
  // difference hub: steps are stem numbers divided by 1 or 2 (v3), or by any of
  // info.divisors (1 to 6, m, 2m: the fix 3 solve found the hub rescaled by m)
  const divs = opts.v3 ? [1, 2] : (info.divisors || [1, 2]);
  const steps = [...new Set(nums.flatMap(a => divs.map(k => Math.abs(a) / k)))];
  const counts = all.map(i => all.filter(j => j !== i && steps.some(st => near(Math.abs(val(fracs[i]) - val(fracs[j])), st))).length);
  const top = Math.max(...counts);
  if (top > 0) out.push({ rule: opts.v3 ? "the option that differs from the most others by a stem number or half of one" : "the option that differs from the most others by a stem number divided by 1 to 6, m or 2m", picks: all.filter(i => counts[i] === top) });
  // numerator residues: the one numerator with another remainder (v3: mod 2 and 4 when
  // all denominators agree; now mod 2 to 5 whatever the denominators)
  if (!opts.v3 || new Set(fracs.map(f => f.d)).size === 1) for (const m of opts.v3 ? [2, 4] : [2, 3, 4, 5]) {
    const r = fracs.map(f => ((f.n % m) + m) % m);
    const odd = all.filter(i => r.filter(x => x === r[i]).length === 1);
    if (odd.length === 1 && new Set(r).size === 2) out.push({ rule: `the one numerator with another remainder mod ${m}`, picks: odd });
  }
  const dbl = all.filter(i => fracs.some((g, j) => j !== i && near(val(g), 2 * val(fracs[i]))));
  if (dbl.length === 1) out.push({ rule: "the one option whose double is also an option", picks: dbl });
  if (!opts.v3) {
    // chain hub: the option linked to the most others by x2, x3 or x3/2 (either way)
    const link = (x, y) => [2, 3, 1.5].some(m => near(x, m * y) || near(y, m * x));
    const lc = all.map(i => all.filter(j => j !== i && link(val(fracs[i]), val(fracs[j]))).length);
    const lt = Math.max(...lc);
    if (lt > 0) out.push({ rule: "the option linked to the most others by doubling, tripling or x3/2", picks: all.filter(i => lc[i] === lt) });
    // scaled share hub (fix 4 solve: 5/3 written as 15/9 shares 15 with 15/16 and 15/7 and
    // 9 with 1/9): for each option the most others whose numerator or denominator it
    // matches after scaling it by some k from 1 to 9
    const sc = all.map(i => Math.max(...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => all.filter(j => j !== i &&
      (Math.abs(fracs[j].n) === k * Math.abs(fracs[i].n) || fracs[j].d === k * fracs[i].d)).length)));
    const st = Math.max(...sc);
    if (st > 0) out.push({ rule: "the option that, scaled by some k from 1 to 9, shares a numerator or denominator with the most others", picks: all.filter(i => sc[i] === st) });
    // the odd numerator out: three options share a numerator size and the fourth doesn't
    const nn = fracs.map(f => Math.abs(f.n));
    const lone = all.filter(i => nn.filter(x => x === nn[i]).length === 1);
    if (k === 4 && lone.length === 1 && new Set(nn).size === 2) out.push({ rule: "the one option whose numerator differs from the other three's", picks: lone });
    // the only integer among fractions
    const ints = all.filter(i => fracs[i].d === 1);
    if (ints.length === 1) out.push({ rule: "the only integer option", picks: ints });
  }
  return out;
}

// For every generator template with choices among the bank's items, how often each
// rule applies and picks the key over seeds 1..seeds (text options: structureRules;
// numeric ones: numericRules with the stem's numbers).
function structureSweep(rows, bankDir, bank, opts = {}) {
  const sample = require("./generator-sweep.js").samplerFor(bankDir, bank);
  const out = {};
  if (!sample) return out;
  const seeds = opts.seeds || 500;
  const seen = new Map();
  for (const r of rows) {
    const it = r.item;
    if (!it || it.origin !== "generated" || !it.generator || !S.choiceKind(it.qtype) || !it.content || !it.content.en || !Array.isArray(it.content.en.options)) continue;
    if (it.review && (it.review.status === "retired" || it.review.status === "rejected")) continue;
    const fam = it.generator.name + "/" + (it.generator.template || "*");
    if (!seen.has(fam)) seen.set(fam, it.generator);
  }
  for (const [fam, g] of seen) {
    const res = { n: 0, skipped: 0, k: 0, rules: {} };
    for (let seed = 1; seed <= seeds; seed++) {
      let s;
      try { s = sample(g.name, g.template, seed); } catch (_) { s = null; }
      const key = s && (Array.isArray(s.correct) ? s.correct[0] : s.correct);
      if (!s || !Array.isArray(s.options) || !Number.isInteger(key) || (s.template !== undefined && g.template !== undefined && s.template !== g.template)) { res.skipped++; continue; }
      const fracs = s.options.map(optionFraction);
      const rules = fracs.every(Boolean) ? (s.stem ? numericRules(fracs, stemInfo(s.stem)) : null) : structureRules(s.options);
      if (!rules) { res.skipped++; continue; }
      res.n++;
      res.k = s.options.length;
      for (const r of rules) {
        const picks = r.picks || [r.pick];
        const x = res.rules[r.rule] = res.rules[r.rule] || { applies: 0, hits: 0 };
        x.applies++;
        if (picks.includes(key)) x.hits += 1 / picks.length;
      }
    }
    out[fam] = res;
  }
  return out;
}

// The rules that give one template's key away (see the header), strongest first.
function structureFaults(stat) {
  if (!stat || stat.n < STRUCT.minSamples) return [];
  const n = stat.n, guess = 1 / (stat.k || 4), out = [];
  for (const [rule, x] of Object.entries(stat.rules)) {
    const prec = x.applies ? x.hits / x.applies : 0;
    let why = null;
    if (x.hits / n >= STRUCT.share) why = "picks the key";
    else if (x.applies >= STRUCT.minApplies * n && prec >= STRUCT.precision) why = "picks the key";
    else if (x.applies >= STRUCT.liftApplies * n && prec >= guess + STRUCT.lift) why = "picks the key";
    else if (x.applies >= STRUCT.minApplies * n && prec <= STRUCT.never * guess) why = "rules out an option";
    if (why) out.push({ rule, applies: x.applies, hits: Math.round(x.hits * 10) / 10, n, why });
  }
  return out.sort((a, b) => Math.abs(b.hits / b.applies - guess) - Math.abs(a.hits / a.applies - guess));
}

module.exports = { optionTerms, structureRules, optionFraction, stemNumbers, stemInfo, numericRules, structureSweep, structureFaults, STRUCT };
