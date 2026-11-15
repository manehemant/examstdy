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
 * Over many draws a rule that picks the key far more often than a guess is a
 * fault: in 60% or more of all valid draws, or in 90% or more of the draws it
 * applies to when it applies to a quarter of them or more.
 *
 *   optionTerms(text)                     Map slot -> coefficient, or null (not a sum of terms)
 *   structureRules(options)               [{ rule, pick }] for one draw
 *   structureSweep(rows, bankDir, bank, { seeds })
 *                                         { "<name>/<template>": { n, skipped, rules: { rule: { applies, hits } } } }
 *                                         over the generated templates with text options
 *   structureFaults(stat)                 [{ rule, applies, hits, n }] for one template
 *   STRUCT                                the thresholds
 */
"use strict";
const S = require("./content-schema.js");

const STRUCT = { minSamples: 50, share: 0.6, precision: 0.9, minApplies: 0.25 };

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
  if (feats.some(f => !f)) return null;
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

// For every generator template with text (not numeric) options among the bank's
// items, how often each rule applies and picks the key over seeds 1..seeds.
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
    if (S.numericChoices(it.content.en.options)) continue;   // sorted numbers: cue-rank's job
    const fam = it.generator.name + "/" + (it.generator.template || "*");
    if (!seen.has(fam)) seen.set(fam, it.generator);
  }
  for (const [fam, g] of seen) {
    const res = { n: 0, skipped: 0, rules: {} };
    for (let seed = 1; seed <= seeds; seed++) {
      let s;
      try { s = sample(g.name, g.template, seed); } catch (_) { s = null; }
      const key = s && (Array.isArray(s.correct) ? s.correct[0] : s.correct);
      if (!s || !Array.isArray(s.options) || !Number.isInteger(key) || (s.template !== undefined && g.template !== undefined && s.template !== g.template)) { res.skipped++; continue; }
      const rules = structureRules(s.options);
      if (!rules) { res.skipped++; continue; }
      res.n++;
      for (const { rule, pick } of rules) {
        const x = res.rules[rule] = res.rules[rule] || { applies: 0, hits: 0 };
        x.applies++;
        if (pick === key) x.hits++;
      }
    }
    out[fam] = res;
  }
  return out;
}

// The rules that give one template's key away (see the header), strongest first.
function structureFaults(stat) {
  if (!stat || stat.n < STRUCT.minSamples) return [];
  const n = stat.n;
  return Object.entries(stat.rules)
    .filter(([, x]) => x.hits / n >= STRUCT.share || (x.applies >= STRUCT.minApplies * n && x.hits / x.applies >= STRUCT.precision))
    .map(([rule, x]) => ({ rule, applies: x.applies, hits: x.hits, n }))
    .sort((a, b) => b.hits - a.hits);
}

module.exports = { optionTerms, structureRules, structureSweep, structureFaults, STRUCT };
