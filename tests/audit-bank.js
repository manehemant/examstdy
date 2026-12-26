#!/usr/bin/env node
/*
 * Content audit, layer 1: whole-bank automated checks that validate-bank.js
 * does not make. Read-only over data/v4/*.json; prints a report and, with
 * --json FILE, writes the counts and the affected ids.
 *
 *   node tests/audit-bank.js [--json reports/content/<date>-bank-checks.json]
 *
 * Checks: duplicate / near-duplicate items, difficulty mix, key-position
 * balance, duplicate or equivalent choices (text, numbers, root sets, points,
 * expressions), giveaway cues (longest choice, key copied from the passage,
 * hint containing the key), rationale on the keyed choice, explanation that
 * never states the key, text lint, and the known template faults (reading
 * shapes A/B/C, exponent equal choices, plain-text fraction division, ^ shown
 * as a caret, "+ 0" in stems, unreduced ratios, writing prompt diversity).
 */
const fs = require("fs");
const { loadAll } = require("./audit-lib");
const { valueOf, sameExpr, norm, recompute } = require("./audit-math-recompute");
const COACH = require("../coach.js");
const args = process.argv.slice(2);
const jsonOut = args.includes("--json") ? args[args.indexOf("--json") + 1] : null;

const d = loadAll();
const all = [...d.reading, ...d.writing, ...d.math];
const out = { counts: {}, ids: {} };
function hit(name, q, cap = 400) {
  out.counts[name] = (out.counts[name] || 0) + 1;
  const l = (out.ids[name] = out.ids[name] || []);
  if (l.length < cap) l.push(q.id);
}
const tnorm = (s) => String(s).toLowerCase().replace(/[−–]/g, "-").replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, " ").replace(/[.,;:!?]+$/, "").trim();

// ── 1. Duplicates ──
const dup = {};
for (const s of ["reading", "writing", "math"]) {
  const exact = new Map(), stem = new Map();
  for (const q of d[s]) {
    const opts = (q.options || q.answers || []).map(tnorm).sort().join("|");
    const k1 = (q.passage || "") + "#" + q.question + "#" + opts;
    const k2 = (q.passage || "") + "#" + q.question;
    (exact.get(k1) || exact.set(k1, []).get(k1)).push(q);
    (stem.get(k2) || stem.set(k2, []).get(k2)).push(q);
  }
  const eg = [...exact.values()].filter(g => g.length > 1), sg = [...stem.values()].filter(g => g.length > 1);
  const crossDiff = eg.filter(g => new Set(g.map(q => q.difficulty)).size > 1).length;
  dup[s] = {
    items: d[s].length, distinctContent: exact.size, redundantCopies: eg.reduce((a, g) => a + g.length - 1, 0),
    groups: eg.length, largestGroup: Math.max(0, ...eg.map(g => g.length)), groupsTaggedTwoDifficulties: crossDiff,
    distinctPassageStem: stem.size, itemsSharingPassageStem: sg.reduce((a, g) => a + g.length, 0),
  };
  for (const g of eg) for (const q of g.slice(1)) hit("dup-exact-" + s, q, 20000);
  // per cell distinct
  const cell = {};
  for (const g of exact.values()) { const k = g[0].topic + "|" + g[0].difficulty; cell[k] = cell[k] || { distinct: 0, items: 0 }; cell[k].distinct++; cell[k].items += g.length; }
  dup[s].cells = cell;
}
out.duplicates = dup;

// ── 2. Difficulty mix, key position ──
const mix = {}, pos = {};
for (const q of all) {
  const k = q.section + "|" + q.topic;
  (mix[k] = mix[k] || { easy: 0, medium: 0, hard: 0, "(none)": 0 })[q.difficulty]++;
  if (!q.spr) { (pos[q.section] = pos[q.section] || [0, 0, 0, 0])[q.correct]++; }
  if (q.difficulty === "(none)") hit("no-difficulty-tag", q, 1000);
}
out.difficultyMix = mix; out.keyPosition = pos;

// ── 3. Choices: duplicates and equivalence ──
function rootSet(t) { const s = norm(t); if (!/^x = /.test(s) || /only|y/.test(s)) return null; const xs = (s.match(/x = (-?[\d./√]+)/g) || []).map(z => valueOf(z.slice(4))); if (xs.some(v => v === null)) return null; return [...new Set(xs.map(v => Math.round(v * 1e6) / 1e6))].sort((a, b) => a - b).join(","); }
for (const q of all) {
  if (q.spr) continue;
  const o = q.options;
  if (o.length !== 4) hit("not-four-choices", q);
  const tn = o.map(tnorm), strict = o.map(t => String(t).replace(/\s+/g, " ").trim().toLowerCase());
  if (new Set(strict).size < o.length) hit("choices-identical-text", q);
  if (q.section !== "math") continue;
  const vals = o.map(t => /\d–\d/.test(t) ? null : valueOf(t));
  let eq = false;
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
    if (vals[i] !== null && vals[j] !== null && Math.abs(vals[i] - vals[j]) < 1e-9 * Math.max(1, Math.abs(vals[i])) && tn[i] !== tn[j]) eq = true;
    const ri = rootSet(o[i]), rj = rootSet(o[j]);
    if (ri && rj && ri === rj) { eq = true; if (i === q.correct || j === q.correct) hit("CRITICAL-key-root-set-equals-another-choice", q); else hit("root-set-distractors-equal", q); }
    const vars = [...new Set((norm(o[i]) + norm(o[j])).match(/\b[a-z]\b/g) || [])];
    if (vals[i] === null && vals[j] === null && vars.length && !/=|or|,|only/.test(o[i] + o[j]) && sameExpr(norm(o[i]), norm(o[j]), vars) === true) eq = true;
  }
  if (eq) { hit("choices-equivalent-math", q); const kv = vals[q.correct]; if (kv !== null && vals.some((v, i) => i !== q.correct && v !== null && Math.abs(v - kv) < 1e-9 * Math.max(1, Math.abs(kv)))) hit("CRITICAL-key-value-equals-another-choice", q); }
  // duplicated root inside one choice ("x = -1 or x = -1")
  if (o.some(t => { const m = norm(t).match(/^x = (-?[\d./]+) or x = (-?[\d./]+)$/); return m && m[1] === m[2]; })) hit("choice-repeats-same-root", q);
}

// ── 4. Giveaway cues and coaching ──
const words = (s) => String(s).toLowerCase().match(/[a-z0-9']+/g) || [];
const cue = {};
for (const q of all) {
  if (q.spr) continue;
  const k = q.section + "|" + q.topic;
  const c = (cue[k] = cue[k] || { n: 0, longestUnique: 0, keyInPassage: 0, keyOnlyInPassage: 0 });
  c.n++;
  const L = q.options.map(o => String(o).length), mx = Math.max(...L);
  if (L[q.correct] === mx && L.filter(x => x === mx).length === 1 && mx > 1.3 * Math.max(...L.filter((x, i) => i !== q.correct))) { c.longestUnique++; if (q.section !== "math") hit("key-much-longer-than-others-" + q.section, q, 30000); }
  if (q.passage && q.section === "reading") {
    const P = tnorm(q.passage), inP = q.options.map(o => words(o).length >= 4 && P.includes(tnorm(o)));
    if (inP[q.correct]) { c.keyInPassage++; if (inP.filter(Boolean).length === 1) { c.keyOnlyInPassage++; hit("reading-key-copied-verbatim-from-passage", q, 30000); } }
  }
  // rationale on keyed choice
  if (q.why && q.why[q.correct]) hit("rationale-on-keyed-choice", q);
  // hint leaks the key
  const hint = COACH.hintText(q.hint, q.topic);
  const key = String(q.options[q.correct]);
  if (hint && key.length >= 3 && words(key).length >= 1) {
    if (q.section === "math") { const re = new RegExp("(^|[^\\d.])" + key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|[^\\d.])"); if (re.test(hint) && /\d/.test(key)) hit("hint-contains-key", q); }
    else if (words(key).length >= 2 && tnorm(hint).includes(tnorm(key))) hit("hint-contains-key", q);
  }
}
out.cues = cue;

// ── 5. Explanation states the key (math) ──
for (const q of d.math) {
  const keys = q.spr ? q.answers : [q.options[q.correct]];
  const E = norm(q.explanation).replace(/\s/g, "");
  const enums = (norm(q.explanation).match(/-?\d+(\.\d+)?(\/\d+)?/g) || []).map(valueOf);
  const ok = keys.some(k => { const t = norm(k).replace(/\s/g, "").replace(/^\$/, "").replace(/[%°]$/, ""); if (E.includes(t)) return true; const kn = (norm(k).match(/-?\d+(\.\d+)?(\/\d+)?/g) || []).map(valueOf); if (!kn.length) return true; return kn.every(v => enums.some(x => x !== null && Math.abs(x - v) < 1e-6) || enums.some(x => x !== null && Math.abs(x + v) < 1e-6)); });
  if (!ok) hit("math-explanation-never-states-key", q);
}

// ── 6. Text lint ──
const LINT = [
  ["lint-a-before-vowel", /\ba (?!one\b|uni|use|usu|eu|u\.)[aeiou]\w/i],
  ["lint-an-before-consonant", /\ban (?!hour|honest|honor|heir|x\b|f\b|m\b|n\b|s\b|r\b|l\b|h\b)[bcdfgjklmnpqstvwxyz]\w/i],
  ["lint-doubled-word", /\b(\w{2,}) \1\b/i],
  ["lint-space-before-punct", /\w ,|\w \.(?!\d)/],
  ["lint-plus-zero", /[+−-] 0(?![\d.])(?!\))/],
  ["lint-unbalanced-paren", null],
];
for (const q of all) {
  const texts = [q.passage || "", q.question, ...(q.options || []), q.explanation];
  const joined = texts.join(" \n ");
  for (const [name, re] of LINT) {
    if (name === "lint-unbalanced-paren") { if (texts.some(t => (t.match(/\(/g) || []).length !== (t.match(/\)/g) || []).length)) hit(name, q); continue; }
    if (name === "lint-doubled-word") { const m = re.exec(joined); if (m && !/^(that|had|is|\d+)$/i.test(m[1])) hit(name, q); continue; }
    if (re.test(name === "lint-plus-zero" ? q.question : joined)) hit(name, q);
  }
  if (q.section === "math" && /\^/.test(q.question + (q.options || []).join(" "))) hit("math-caret-exponent-shown-raw", q, 100);
  if (q.section === "math" && /\d\/\d+ ÷ \d+\/\d/.test(q.question)) hit("math-plain-text-fraction-division", q);
  if (q.section === "math" && /\^-\d/.test((q.options || []).join(" ") + q.question)) hit("math-negative-exponent-unparenthesized", q);
  if (q.section === "math") { const m = /ratio (\d+) ?: ?(\d+)/.exec(q.question); if (m) { const a = +m[1], b = +m[2]; if (a === b) hit("ratio-equal-parts", q); else { let x = a, y = b; while (y) [x, y] = [y, x % y]; if (x > 1) hit("ratio-not-in-lowest-terms", q); } } }
}

// ── 7. Reading templates (build-bank.js shapes A, B, C) ──
const SHAPE_C_MODERN_ERAS = ["the nineteenth century", "the years following the Industrial Revolution", "the early twentieth century", "the early days of the telegraph", "the earliest days of the postal service"];
const shape = (q) => /has undergone a notable change over the past/.test(q.passage || "") ? "A" : /began, most historians agree, in /.test(q.passage || "") ? "C" : null;
const shapeCount = {};
const EMO_TONES = ["nervous but determined", "quiet and resigned", "quietly hopeful", "quietly proud", "quietly curious", "relieved", "wistful and nostalgic", "sheepish and self-conscious"];
for (const q of d.reading) {
  let sh = shape(q);
  if (!sh && q.options && (q.topic === "tone" && EMO_TONES.includes(q.options[q.correct]) || (/^(The passage most strongly suggests that|According to the passage,) [A-Z][a-z]+$/.test(q.question) && (q.passage || "").split(/[.!?]/).length <= 5))) sh = "B";
  const k = (sh || "other") + "|" + q.topic; shapeCount[k] = (shapeCount[k] || 0) + 1;
  if (sh === "A" && q.topic === "main-idea") hit("rdA-main-idea-key-ungrammatical-splice", q, 30000);
  if (sh === "A" && q.topic === "vocabulary") hit("rdA-vocab-term-defined-verbatim-in-passage", q, 30000);
  if (sh === "A" && q.topic === "purpose") hit("rdA-purpose-same-key-every-item", q, 30000);
  if (sh === "A" && q.topic === "inference") hit("rdA-inference-same-key-every-item", q, 30000);
  if (sh === "A") { const m = /^(.+?), once /.exec(q.passage); if (m) out.counts["rdA-subjects"] = out.counts["rdA-subjects"] || {}, out.counts["rdA-subjects"][m[1]] = (out.counts["rdA-subjects"][m[1]] || 0) + 1; }
  if (sh === "C") {
    hit("rdC-invented-history-about-real-custom", q, 30000);
    if (q.topic === "main-idea") hit("rdC-main-idea-key-overgeneralizes-one-custom", q, 30000);
    if (q.topic === "main-idea" && SHAPE_C_MODERN_ERAS.some(e => q.passage.includes("agree, in " + e))) hit("rdC-modern-invention-distractor-arguably-true", q, 30000);
    if (/(grew|became|turned) (apparent|enduring)\b/.test(q.passage)) hit("rdC-passage-self-contradicts-(apparent|enduring)", q, 30000);
  }
  if (sh === "B" && q.topic === "inference" && q.options[q.correct] === "feels embarrassed but is able to laugh at the situation" && !/laugh|joke/.test(q.passage)) hit("rdB-embarrassed-inference-unsupported-no-laugh", q, 30000);
}
out.readingShapes = shapeCount;
// key text reused across many items
const keyReuse = {};
for (const q of [...d.reading, ...d.writing]) { if (q.spr) continue; const k = q.section + "|" + q.topic + "|" + q.options[q.correct]; keyReuse[k] = (keyReuse[k] || 0) + 1; }
out.topReusedKeys = Object.entries(keyReuse).sort((a, b) => b[1] - a[1]).slice(0, 25);

// ── 8. Writing prompt diversity (backlog) ──
const wdiv = {};
for (const q of d.writing) { const k = q.topic + "|" + q.difficulty; (wdiv[k] = wdiv[k] || { items: 0, prompts: new Set() }).items++; wdiv[k].prompts.add((q.passage || "") + "#" + q.question); }
out.writingPromptDiversity = Object.fromEntries(Object.entries(wdiv).map(([k, v]) => [k, { items: v.items, distinctPrompts: v.prompts.size }]));
const wlev = { easy: new Set(), medium: new Set(), hard: new Set() };
for (const q of d.writing) if (wlev[q.difficulty]) wlev[q.difficulty].add((q.passage || "") + "#" + q.question);
out.writingDistinctPromptsByLevel = Object.fromEntries(Object.entries(wlev).map(([k, v]) => [k, v.size]));

// ── 9. Math recompute summary ──
const mr = { ok: 0, wrong: 0, skip: 0 };
for (const q of d.math) { const r = recompute(q); mr[r.r]++; if (r.r === "wrong") hit("math-recompute-mismatch", q); }
out.mathRecompute = mr;

// ── Print ──
console.log("== Duplicates ==");
for (const [s, v] of Object.entries(dup)) { const { cells, ...rest } = v; console.log(s, JSON.stringify(rest)); }
console.log("\n== Key position (A,B,C,D) ==", JSON.stringify(pos));
console.log("\n== Writing distinct prompts by level ==", JSON.stringify(out.writingDistinctPromptsByLevel));
console.log("\n== Reading shapes ==", JSON.stringify(shapeCount));
console.log("\n== Math recompute ==", JSON.stringify(mr));
console.log("\n== Cues (per section|topic: n, key longest by >30%, key verbatim in passage, only key verbatim) ==");
for (const [k, v] of Object.entries(cue)) console.log("  " + k.padEnd(28), v.n, v.longestUnique, (100 * v.longestUnique / v.n).toFixed(1) + "%", v.keyInPassage, v.keyOnlyInPassage);
console.log("\n== Fault counters ==");
for (const [k, v] of Object.entries(out.counts)) if (typeof v === "number") console.log("  " + k.padEnd(52), v, (out.ids[k] || []).slice(0, 4).join(" "));
console.log("\n== Top reused keys ==");
for (const [k, n] of out.topReusedKeys.slice(0, 12)) console.log("  " + n, k.slice(0, 140));
if (jsonOut) { fs.writeFileSync(jsonOut, JSON.stringify(out, null, 1)); console.log("\nwrote", jsonOut); }
