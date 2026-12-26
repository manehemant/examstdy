/*
 * The canonical question schema for the platform's item banks (platform plan,
 * section 1 "Question schema", and content/SCHEMA.md, which is the readable
 * version of this file: change both together).
 *
 * Used from Node by tools/validate-content.js, tools/build-content.js and
 * tools/content-status.js; no dependencies beyond Node and the vendored KaTeX.
 *
 *   validateItem(item, ctx)    issues for one item: [{ level: "error"|"warning", code, path, msg }]
 *                              ctx: { bank, topics: Map topic -> chapter, chapter (of
 *                              the file), topicPacks: Map topic -> [packs] (optional),
 *                              ladders: { pack: [levels] }, bands: { pack: { default, byChapter } }
 *                              (optional, toughness bands from pack.json), checkMath, bankDir }
 *   readSyllabus(json)         { chapters: [{ id, topics: [ids] }], topicChapter: Map, topicPacks: Map }
 *   checkTex(text)             { errors: [msg], warnings: [msg] } for one string's maths
 *   parseNumber(text)          number or NaN for a numeric answer ("12", "-3.5", ".5", "7/2")
 *   fingerprint(item)          the text that makes two items the same question
 *   choiceKind(qtype)          "single" | "multi" | null (which key.correct shape)
 *   mintId(bank, taken)        a fresh ID: "<bank>:" + 10 random base36 characters
 *   optionOrder(item)          how the build orders the choices: { mode, options, blanks } (perms)
 *   shuffleItem(item)          a copy in shipped order: options, why, blanks and keys remapped
 *   choiceValue(text), numericChoices(list)   a choice's numeric value (auto-ascending order)
 *   letterRefs(text, qtype, exclude)   "(B)", "option C", "A:", "C is wrong" ... references
 *                              that break when options move (exclude: the item's statement labels)
 *   statementLabels(item)      labels in the item that name statements, not options
 *   parseCombination(text, all), comboUniverse(item)   "1 and 3 only" -> ["1", "3"]; an item's statement labels
 *   subsetCue(sets, k), matchConsensus(maps, k)        the cue-subset and cue-consensus tests
 *   constants: QTYPES, STATUSES, TRANSITIONS, SHIP_STATUSES, PREVIEW_STATUSES,
 *              TR_STATUSES, TR_SHIP, ORIGINS, LEVELS, SOURCE_KINDS, FIG_KINDS,
 *              BANK_RULES, ID_RE(bank), BANK_RE, PACK_RE, QC_OPTIONS, LONG_KEY, CUE_CODES
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const crypto = require("crypto");
const MATH_RENDER = require("../core/math-render.js");

const ROOT = path.resolve(__dirname, "..");

const BANK_RE = /^[a-z][a-z0-9-]{0,19}$/;
const PACK_RE = /^[a-z0-9-]{2,20}$/;   // the same rule as the xp.<pack>. storage keys
const ID_RE = (bank) => new RegExp("^" + bank.replace(/[-]/g, "\\-") + ":[0-9a-z]{10}$");
const LANG_RE = /^[a-z]{2,3}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})?)?$/;

const ORIGINS = ["generated", "authored", "ai-drafted", "pyq"];   // pyq: a real previous-year exam question (provenance.pyq)
const LEVELS = ["easy", "medium", "medium-hard", "hard"];
const STATUSES = ["draft", "auto-checked", "solved-agree", "reviewed", "approved", "flagged", "rejected", "retired"];
// Review pipeline (content/_templates/REVIEW.md): author -> validator -> blind
// solver -> pack reviewer -> approved. Any stage can flag or reject; an edit
// sends an item back to draft; retired is final.
const TRANSITIONS = {
  "draft": ["auto-checked", "flagged", "rejected", "retired"],
  "auto-checked": ["solved-agree", "draft", "flagged", "rejected"],
  "solved-agree": ["reviewed", "draft", "flagged", "rejected"],
  "reviewed": ["approved", "draft", "flagged", "rejected"],
  "approved": ["draft", "flagged", "retired"],
  "flagged": ["draft", "rejected", "retired"],
  "rejected": ["draft", "retired"],
  "retired": [],
};
// Items with no key to solve blind (a set's stimulus, a written prompt) go
// from auto-checked straight to the reviewer.
const NO_SOLVER = ["set", "written"];
const SHIP_STATUSES = ["approved"];
const PREVIEW_STATUSES = ["draft", "auto-checked", "solved-agree", "reviewed", "approved", "flagged"];
const TR_STATUSES = ["machine", "draft", "reviewed", "approved"];
const TR_SHIP = ["reviewed", "approved"];
const SOURCE_KINDS = ["ncert", "textbook", "govt", "primary", "standard", "web", "original", "pyq-inspired", "pyq"];
// provenance.pyq fields (content/PYQ.md). exam and year always; a pyq-origin item also needs paper and
// question_number (its place in the real paper), source_url and key_source.
const PYQ_KEYS = ["exam", "year", "paper", "shift", "section", "question_number", "series", "source_url", "key_url", "key_source", "key_note", "dropped", "factCheck", "dispute", "optionMarks", "noNegative", "key_disputed", "key_dispute"];
const PYQ_KEY_SOURCES = ["official", "official-copy", "official-provisional", "solved"];   // official-copy: the examiner's own key PDF from a mirror (the examiner no longer hosts it)
const FIG_KINDS = ["img", "svg", "chem", "circuit", "sat"];
// Quant comparison: the four fixed answers (the page shows them in the UI language).
const QC_OPTIONS = ["Quantity A is greater", "Quantity B is greater", "The two quantities are equal", "The relationship cannot be determined from the information given"];
// Per-bank rules the plan sets (section 6): factual banks cite sources;
// current affairs also dates every fact.
const BANK_RULES = {
  "bio": { sources: true },
  "gs": { sources: true },
  "mh-gs": { sources: true },
  "ca": { sources: true, asOf: true, validUntil: true },
};

// Question types (plan section 1, "Question types"). For each:
//   options   [min, max] choices in content.<lang>.options, or null (none allowed)
//   fields    structured stem parts: "s" string, "a" list of strings, "b" list of string lists
//   key       "single" | "multi" | "two" | "blanks" | "numeric" | "matrix" | "rubric" | null
//   stem      whether content.<lang>.stem is required
//   explanation  whether content.<lang>.explanation is required
const QTYPES = {
  "mcq-single": { options: [2, 26], fields: {}, key: "single", stem: true, explanation: true },
  "mcq-multi": { options: [2, 26], fields: {}, key: "multi", stem: true, explanation: true },
  "select-two": { options: [3, 26], fields: {}, key: "two", stem: true, explanation: true },
  "assertion-reason": { options: [2, 26], fields: { assertion: "s", reason: "s" }, key: "single", stem: false, explanation: true },
  "statement-count": { options: [2, 26], fields: { statements: "a" }, key: "single", stem: true, explanation: true },
  "match-list": { options: [2, 26], fields: { listI: "a", listII: "a" }, key: "single", stem: true, explanation: true },
  "quant-comparison": { options: null, fields: { quantityA: "s", quantityB: "s" }, key: "single", stem: false, explanation: true },
  // GRE select-in-passage: the passage's sentences, in passage order, are the
  // options (fixedOrder: true, so the build never moves them); one key.
  "select-sentence": { options: [2, 26], fields: {}, key: "single", stem: true, explanation: true },
  "multi-blank": { options: null, fields: { blanks: "b" }, key: "blanks", stem: true, explanation: true },
  "matrix-match": { options: null, fields: { rows: "a", cols: "a" }, key: "matrix", stem: true, explanation: true },
  "numeric": { options: null, fields: {}, key: "numeric", stem: true, explanation: true },
  "set": { options: null, fields: { stimulus: "s" }, key: null, stem: false, explanation: false },
  "written": { options: null, fields: {}, key: "rubric", stem: true, explanation: false },
};
const ITEM_KEYS = ["id", "bank", "rev", "origin", "generator", "qtype", "set", "syllabus", "packs", "content", "key", "fixedOrder", "math", "fig",
  "difficulty", "provenance", "review", "revisions", "renamedFrom", "retired", "notes"];
const CONTENT_KEYS = ["stem", "options", "explanation", "hint", "why", "assertion", "reason", "statements", "listI", "listII",
  "quantityA", "quantityB", "blanks", "rows", "cols", "stimulus", "tr"];

function choiceKind(qtype) {
  const k = QTYPES[qtype] && QTYPES[qtype].key;
  return k === "single" ? "single" : (k === "multi" || k === "two" || k === "blanks") ? "multi" : null;
}

// ── KaTeX + mhchem under Node (the same vendored files the page loads) ──
let katexCache = null;
function katex() {
  if (katexCache) return katexCache;
  const V = MATH_RENDER.VENDOR;
  const ctx = {};
  ctx.self = ctx;
  vm.createContext(ctx);
  for (const f of [V.js.file, V.mhchem.file]) {
    const file = path.join(ROOT, V.base, f);
    vm.runInContext(fs.readFileSync(file, "utf8"), ctx, { filename: file });
  }
  if (!ctx.katex || typeof ctx.katex.renderToString !== "function") throw new Error("vendored KaTeX did not load");
  return (katexCache = ctx.katex);
}

function errText(e) {
  if (e && e.message) return e.message;
  if (e && typeof e === "object") return (e.type || "error") + (e.message ? ": " + e.message : "");
  return String(e);
}

// Maths in one string: delimiters balance, each piece parses (KaTeX, with
// mhchem's \ce), no \ce or TeX commands left outside $...$, and no $ that is
// probably a price (write \$).
function checkTex(text) {
  const errors = [], warnings = [];
  const seg = MATH_RENDER.segments(text);
  if (seg.error) return { errors: [seg.error + " (write \\$ for a literal dollar sign)"], warnings };
  const k = katex();
  for (const p of seg.parts) {
    if (!p.math) {
      if (/\\ce\s*\{/.test(p.text)) errors.push("\\ce{...} outside $...$: " + JSON.stringify(p.text.slice(0, 40)));
      else if (/\\(frac|sqrt|text|mathrm|times|cdot|alpha|beta|theta|pi|Delta|lambda|mu|omega|sum|int|vec|hat|left|right|le|ge|ne)\b/.test(p.text)) warnings.push("TeX command outside $...$: " + JSON.stringify(p.text.slice(0, 40)));
      continue;
    }
    if (/^\s*\d[\d,.]*\s+[A-Za-z]{3,}/.test(p.tex)) warnings.push("$" + p.tex.slice(0, 30) + "... looks like a price, not maths (write \\$ for a dollar sign)");
    try {
      k.renderToString(p.tex, {
        displayMode: p.display, throwOnError: true,
        strict: (code, msg) => { warnings.push("KaTeX strict (" + code + "): " + msg); return "ignore"; },
      });
    } catch (e) {
      errors.push((/\\ce\b/.test(p.tex) ? "mhchem/KaTeX: " : "KaTeX: ") + errText(e));
    }
  }
  return { errors, warnings };
}

// Numeric answers as students type them: integers, decimals, fractions.
function parseNumber(text) {
  if (typeof text !== "string") return NaN;
  const s = text.trim();
  let m = /^(-?)(\d+(?:\.\d*)?|\.\d+)$/.exec(s);
  if (m) return Number(m[1] + m[2]);
  m = /^(-?)(\d+)\/(\d+)$/.exec(s);
  if (m && Number(m[3]) !== 0) return (m[1] ? -1 : 1) * Number(m[2]) / Number(m[3]);
  return NaN;
}

const norm = (s) => String(s).replace(/\s+/g, " ").trim().toLowerCase();

// What makes two items the same question: the English stem and structured
// stem parts, the set, and the options as a set (order-free). Explanations,
// hints and translations don't count.
function fingerprint(item) {
  const en = (item.content && item.content.en) || {};
  const parts = { qtype: item.qtype, set: item.set || null };
  for (const k of CONTENT_KEYS) {
    if (k === "explanation" || k === "hint" || k === "why" || k === "tr" || en[k] === undefined) continue;
    parts[k] = k === "options" && Array.isArray(en[k]) ? en[k].map(norm).sort() : JSON.parse(JSON.stringify(en[k]), (_, v) => typeof v === "string" ? norm(v) : v);
  }
  return JSON.stringify(parts);
}

// Syllabus files are written by the exam-pattern analysts; the reader takes any
// JSON where chapters are objects with an id and a topics list (topic ids, or
// objects with an id), found under "chapters" keys at any depth (content/SCHEMA.md).
// A topic object's "in" (pack ids whose official syllabus covers it) is kept too.
function readSyllabus(json) {
  const chapters = [];
  const topicPacks = new Map();   // topic -> the packs whose syllabus covers it (a topic's "in" list), when given
  const topicId = (t) => typeof t === "string" ? t : (t && typeof t.id === "string" ? t.id : null);
  const walk = (v) => {
    if (Array.isArray(v)) { v.forEach(walk); return; }
    if (!v || typeof v !== "object") return;
    if (Array.isArray(v.chapters)) {
      for (const c of v.chapters) {
        if (c && typeof c.id === "string" && Array.isArray(c.topics)) {
          chapters.push({ id: c.id, topics: c.topics.map(topicId).filter(Boolean) });
          for (const t of c.topics) if (t && typeof t.id === "string" && Array.isArray(t.in)) topicPacks.set(t.id, t.in.filter(p => typeof p === "string"));
        }
      }
    }
    for (const [k, x] of Object.entries(v)) if (k !== "chapters" && x && typeof x === "object") walk(x);
  };
  walk(json);
  const topicChapter = new Map();
  for (const c of chapters) for (const t of c.topics) if (!topicChapter.has(t)) topicChapter.set(t, c.id);
  return { chapters, topicChapter, topicPacks };
}

function mintId(bank, taken) {
  const A = "0123456789abcdefghijklmnopqrstuvwxyz";
  for (;;) {
    const bytes = crypto.randomBytes(10);
    let s = bank + ":";
    for (const b of bytes) s += A[b % 36];
    if (!taken || !taken.has(s)) return s;
  }
}

// ── Option order: the build shuffles answer choices (content/SCHEMA.md, "Option order") ──
// Authors write options in any order; the build permutes each item's options
// (and each blank's choices) with a PRNG seeded by the item id (+ blank
// index), so the stored order never reaches students. The permutation depends
// only on the id and the number of choices: a revision that keeps the count
// keeps the order. `fixedOrder` overrides: true keeps the written order,
// "ascending" sorts by value, false always shuffles. Without it, assertion-reason
// and statement-count keep their conventional order, and choices that all read
// as numbers (same unit) are sorted ascending, as GRE and Indian papers list them.
const SHUFFLE_SALT = "option-order-v1";
const DEFAULT_FIXED = ["assertion-reason", "statement-count"];
const NUMERIC_ENTRY = ["number", "fraction"];
// Cue thresholds (validator): a key more than `margin` longer than every
// distractor of at least `minChars` is an item warning; a bank or file where
// the key is the longest option in more than `rate` of single-answer items is
// a warning (with at least `minItems` such items).
const LONG_KEY = { margin: 0.3, minChars: 12, rate: 0.4, minItems: 5 };
const CUE_CODES = ["cue-position", "cue-balance", "cue-count", "cue-rank", "cue-match", "cue-longest", "cue-letter", "cue-consensus", "cue-subset"];
const ORDER_QTYPES = ["mcq-single", "mcq-multi", "select-two", "assertion-reason", "statement-count", "match-list", "multi-blank", "select-sentence"];

// mulberry32 seeded from sha256(salt|seed): deterministic on every platform.
function seededRandom(seed) {
  let a = crypto.createHash("sha256").update(SHUFFLE_SALT + "|" + seed).digest().readUInt32LE(0);
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// perm[i] = the written index shown at position i (Fisher-Yates).
function permutation(n, seed) {
  const p = Array.from({ length: n }, (_, i) => i);
  const rnd = seededRandom(seed);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = p[i]; p[i] = p[j]; p[j] = t; }
  return p;
}

// The value of a choice that is a number or a small expression ("$12$",
// "$-\frac{3}{4}$", "$2\sqrt{3}$ cm", "\$1,200", "$3{,}050\ \text{mL}$", "35\%"):
// { pre, v, suf } or null. Thousands separators "1,200" and TeX's "1{,}200" are dropped.
// The parser reads + - × · / ^, juxtaposition, \frac, \sqrt, \pi, () and {};
// whatever follows the expression is the unit (suf).
function choiceValue(text) {
  let s = String(text).replace(/\\\$/g, "¤").replace(/\$/g, "").replace(/−/g, "-").replace(/(\d)(?:,|\{,\})(?=\d)/g, "$1")
    .replace(/\\left|\\right/g, "").replace(/\\[,;:! ]|~/g, " ").replace(/\\[dt]frac/g, "\\frac")
    .replace(/\^\s*\{\s*\\circ\s*\}|\^\s*\\circ(?![A-Za-z])|\\degree(?![A-Za-z])/g, "°").trim();   // degrees: a unit, so 120° reads as 120
  const pm = /^(¤|₹|Rs\.?)\s*/.exec(s);
  const pre = pm ? pm[1] : "";
  s = s.slice(pre.length);
  let i = 0;
  const ws = () => { while (s[i] === " ") i++; };
  const peek = (str) => { ws(); return s.startsWith(str, i); };
  const eat = (str) => { if (peek(str)) { i += str.length; return true; } return false; };
  const cmd = (name) => { ws(); if (s.startsWith("\\" + name, i) && !/[A-Za-z]/.test(s[i + name.length + 1] || "")) { i += name.length + 1; return true; } return false; };
  function group() { const save = i; if (!eat("{")) return null; const v = sum(); if (v === null || !eat("}")) { i = save; return null; } return v; }
  function atom() {
    ws();
    const m = /^(\d+(?:\.\d*)?|\.\d+)/.exec(s.slice(i));
    if (m) { i += m[0].length; return Number(m[0]); }
    if (cmd("pi")) return Math.PI;
    if (cmd("frac")) { const a = group(), b = group(); return a === null || b === null ? null : a / b; }
    if (cmd("sqrt")) {
      let n = 2;
      if (eat("[")) { const k = sum(); if (k === null || !eat("]")) return null; n = k; }
      const v = group();
      return v === null ? null : Math.pow(v, 1 / n);
    }
    if (peek("{")) return group();
    if (eat("(")) { const v = sum(); return v === null || !eat(")") ? null : v; }
    return null;
  }
  function power() {
    const b = atom();
    if (b === null) return null;
    const save = i;
    if (eat("^")) { const e = peek("{") ? group() : atom(); if (e === null) { i = save; return b; } return Math.pow(b, e); }
    return b;
  }
  function product() {
    let v = power();
    if (v === null) return null;
    for (;;) {
      const save = i;
      if (eat("\\times") || eat("\\cdot") || eat("*") || eat("×")) { const r = power(); if (r === null) { i = save; return v; } v *= r; continue; }
      if (eat("/")) { const r = power(); if (r === null) { i = save; return v; } v /= r; continue; }
      const r = power();   // juxtaposition: 2\sqrt{3}, 3\pi
      if (r === null) { i = save; return v; }
      v *= r;
    }
  }
  function unary() { if (eat("-")) { const v = product(); return v === null ? null : -v; } eat("+"); return product(); }
  function sum() {
    let v = unary();
    if (v === null) return null;
    for (;;) {
      const save = i;
      const op = eat("+") ? 1 : eat("-") ? -1 : 0;
      if (!op) return v;
      const r = product();
      if (r === null) { i = save; return v; }
      v += op * r;
    }
  }
  const v = sum();
  if (v === null || !Number.isFinite(v)) return null;
  const suf = s.slice(i).replace(/\\(?:text|mathrm)\{([^{}]*)\}/g, "$1").replace(/\s+/g, " ").trim();
  if (/^[\d.]/.test(suf) || /^[+\-*/^×]/.test(suf)) return null;   // an expression the parser couldn't finish
  return { pre, v, suf };
}
// Values of a list of choices when every one reads as a number with the same
// prefix and unit; else null.
function numericChoices(list) {
  if (!Array.isArray(list) || list.length < 2) return null;
  const vals = list.map(choiceValue);
  if (vals.some(x => !x) || vals.some(x => x.pre !== vals[0].pre || x.suf !== vals[0].suf)) return null;
  return vals.map(x => x.v);
}
function ascendingOrder(values) {
  return values.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[1]);
}

// How the build orders an item's choices:
//   { mode: "shuffle" | "fixed" | "ascending" | "none", options: perm | null, blanks: [perm] | null }
// perm[i] is the written index shown at position i (from content.en).
function optionOrder(item) {
  const en = (item && item.content && item.content.en) || {};
  const q = item && item.qtype;
  const fo = item ? item.fixedOrder : undefined;
  const identity = (n) => Array.from({ length: n }, (_, i) => i);
  const orderOf = (list, seed) => {
    const n = list.length;
    if (fo === true) return { mode: "fixed", p: identity(n) };
    const vals = numericChoices(list);
    if (fo === "ascending") return { mode: "ascending", p: vals ? ascendingOrder(vals) : identity(n) };
    if (fo === false) return { mode: "shuffle", p: permutation(n, seed) };
    if (DEFAULT_FIXED.includes(q)) return { mode: "fixed", p: identity(n) };
    if (vals) return { mode: "ascending", p: ascendingOrder(vals) };
    return { mode: "shuffle", p: permutation(n, seed) };
  };
  if (q === "multi-blank" && Array.isArray(en.blanks)) {
    const os = en.blanks.map((b, j) => orderOf(Array.isArray(b) ? b : [], item.id + "#" + j));
    const modes = [...new Set(os.map(o => o.mode))];
    return { mode: modes.length === 1 ? modes[0] : "mixed", modes: os.map(o => o.mode), options: null, blanks: os.map(o => o.p) };
  }
  if (ORDER_QTYPES.includes(q) && Array.isArray(en.options)) {
    const o = orderOf(en.options, item.id);
    return { mode: o.mode, options: o.p, blanks: null };
  }
  return { mode: q === "quant-comparison" ? "fixed" : "none", options: null, blanks: null };
}

// The item as it ships: options, why and blank choices of every language put
// in the build's order and every key shape remapped (key.correct for single,
// multi, select-two and blanks, and key.acceptSets with it; key.match is about
// List I/II, which don't move).
// Returns a copy; the input is not changed.
function shuffleItem(item) {
  const ord = optionOrder(item);
  if (!ord.options && !ord.blanks) return item;
  const out = JSON.parse(JSON.stringify(item));
  const apply = (list, p) => Array.isArray(list) && list.length === p.length ? p.map(i => list[i]) : list;
  const inverse = (p) => { const inv = []; p.forEach((w, i) => { inv[w] = i; }); return inv; };
  for (const c of Object.values(out.content || {})) {
    if (!c || typeof c !== "object") continue;
    if (ord.options) { c.options = apply(c.options, ord.options); if (c.why !== undefined) c.why = apply(c.why, ord.options); }
    if (ord.blanks && Array.isArray(c.blanks)) c.blanks = c.blanks.map((b, j) => ord.blanks[j] ? apply(b, ord.blanks[j]) : b);
  }
  const key = out.key;
  if (key && Array.isArray(key.correct)) {
    if (ord.options) {
      const inv = inverse(ord.options);
      key.correct = key.correct.map(i => inv[i]).sort((a, b) => a - b);
      if (Array.isArray(key.acceptSets)) key.acceptSets = key.acceptSets.map(s => Array.isArray(s) ? s.map(i => inv[i]).sort((a, b) => a - b) : s);
    } else if (ord.blanks) key.correct = key.correct.map((i, j) => ord.blanks[j] ? inverse(ord.blanks[j])[i] : i);
  }
  return out;
}

// Text that refers to an option by its letter or number ("(B)", "option C",
// "choice 2", "the answer is D", "A: ...", "C is wrong", "(ii) is correct"):
// such text goes wrong once options move. Maths is ignored. `exclude` lists
// the item's own labels that are not options (statement labels "1", "A",
// "(ii)" written in the stem or the statements list): bare forms naming them
// are fine. List I entries are lettered in match-list items, and A / R name
// the assertion and the reason, so there only the explicit "option X" forms
// count; multi-blank's blanks are (i), (ii), (iii), so roman forms don't count there.
function letterRefs(text, qtype, exclude) {
  if (typeof text !== "string" || !text) return [];
  let plain = text;
  try { const seg = MATH_RENDER.segments(text); if (!seg.error) plain = seg.parts.filter(p => !p.math).map(p => p.text).join(" "); } catch (_) { /* keep the raw text */ }
  const skip = new Set((exclude || []).map(l => String(l).replace(/[()]/g, "")));
  const hits = [];
  const add = (m, label) => { if (label === undefined || !skip.has(label)) hits.push(m.replace(/^[^\w(]+/, "").trim()); };
  for (const m of plain.matchAll(/\b(?:options?|choices?|answers?)\s*\(?(?:[A-Fa-f1-5]|i{1,3}|iv|v)\)?(?![\w-])/gi)) add(m[0]);
  for (const m of plain.matchAll(/\b(?:the\s+)?(?:correct\s+)?answer\s+is\s+\(?[A-F]\)?(?![\w-])/g)) add(m[0]);
  if (qtype === "match-list" || qtype === "assertion-reason") return [...new Set(hits)];
  const roman = qtype === "multi-blank" ? "" : "|\\((?:i{1,3}|iv|v|vi)\\)";
  const label = "(\\([A-F]\\)|[A-F]|\\([1-6]\\)" + roman + ")";
  const lab = (x) => x.replace(/[()]/g, "");
  // "(B)" anywhere in prose.
  for (const m of plain.matchAll(/(^|[^\w$])\(([A-F])\)(?!\w)/g)) add(m[0], m[2]);
  // "A: ..." opening a sentence, a line or a list ("A: true. B: false.").
  const lead = "(?:^|[.;!?]\\s+|\\n\\s*|[(\\[]\\s*)";
  for (const m of plain.matchAll(new RegExp(lead + label + ":\\s", "g"))) add(m[0], lab(m[1]));
  // "C is wrong", "so (ii) is correct": a bare label opening a clause.
  const clause = "(?:^|[.;:,!?]\\s+|\\n\\s*|[(\\[]\\s*|\\b(?:[Ss]o|[Aa]nd|[Bb]ut|[Tt]hus|[Hh]ence|[Tt]herefore|[Tt]hen|[Ww]hile|[Ww]hereas|[Oo]nly)\\s+)";
  const verdict = "\\s+(?:is|was)\\s+(?:(?:also|not|therefore|thus)\\s+)?(?:(?:in)?correct|wrong|right|true|false|the\\s+(?:key|answer)|supported|unsupported)\\b";
  for (const m of plain.matchAll(new RegExp(clause + label + verdict, "g"))) add(m[0], lab(m[1]));
  return [...new Set(hits)];
}
// Labels in an item that name statements, not options: the statements list
// (statement-count; numbered 1, 2, 3 ..., or lettered by older items) and
// lines of the stem that open with a label ("1. ...", "(ii) ...", "B. ...").
function statementLabels(item) {
  const en = (item && item.content && item.content.en) || {};
  const out = [];
  if (Array.isArray(en.statements)) en.statements.forEach((_, i) => out.push(String(i + 1), String.fromCharCode(65 + i)));
  if (typeof en.stem === "string") for (const m of en.stem.matchAll(/^[ \t]*\(?(\d{1,2}|[A-H]|[a-h]|[ivx]{1,4}|[IVX]{1,4})[.)][ \t]+\S/gm)) out.push(m[1]);
  return [...new Set(out)];
}
// Option text that only makes sense in a fixed order ("all of the above",
// "both A and B", "option 2").
function orderDependent(text) {
  return /\b(?:all|none|both|neither|either)\s+of\s+the\s+(?:above|below|preceding|following|options|choices)\b/i.test(text) ||
    /\b(?:[Bb]oth|[Ee]ither|[Nn]either)\s+\(?[A-E]\)?\s+(?:and|or|nor)\s+\(?[A-E]\)?(?!\w)/.test(text) ||
    /\b(?:options?|choices?)\s+\(?[A-E1-5]\)?(?![\w-])/i.test(text);
}
// Visible length of a choice, roughly (TeX command names count as one letter).
function visibleLength(text) {
  return String(text).replace(/\\[a-zA-Z]+/g, "x").replace(/[${}\\]/g, "").replace(/\s+/g, " ").trim().length;
}

// ── Structural answer cues (content/SCHEMA.md, "Answer cues") ──
// A statement-combination option ("1 and 3 only", "A, C and D only", "Only 2",
// "1, 2 and 3", "Both 1 and 2", "Neither 1 nor 2", "None", "All of them"):
// the statement labels it names, in written order, or null. `all` is the full
// list of labels ("All of them" names every one; without it that form is null).
const COMBO_LABEL = "\\(?(\\d{1,2}|[A-H]|[ivx]{1,4}|[IVX]{1,4})\\)?";
const COMBO_LABEL_NC = "\\(?(?:\\d{1,2}|[A-H]|[ivx]{1,4}|[IVX]{1,4})\\)?";
function parseCombination(text, all) {
  const t = String(text).replace(/\s+/g, " ").trim().replace(/[.]$/, "");
  const L = COMBO_LABEL;
  const list = new RegExp("^(?:only )?" + L + "((?: ?, ?" + COMBO_LABEL_NC + ")*)(?:,? and " + L + ")?(?: only)?$", "i");
  let m;
  if ((m = new RegExp("^both " + L + " and " + L + "$", "i").exec(t))) return [m[1], m[2]];
  if ((m = new RegExp("^neither " + L + " nor " + L + "$", "i").exec(t))) return [];
  if (/^none(?: of (?:them|these|the above|the statements))?$/i.test(t)) return [];
  if (/^all (?:of )?(?:them|these|the above|the statements|three|four|five|six)$/i.test(t)) return all ? all.slice() : null;
  if ((m = list.exec(t))) {
    if (/^only /i.test(t) && / only$/i.test(t)) return null;
    const out = [m[1]];
    if (m[2]) for (const x of m[2].matchAll(new RegExp(L, "g"))) out.push(x[1]);
    if (m[3]) out.push(m[3]);
    return out;
  }
  return null;
}
// The labels a combination item's statements carry, in order: numbered
// "1".."n" for statement-count (the renderer's convention), or the labels of
// stem lines that open with one ("1. ...", "(ii) ...", "B. ..."). null if none.
function comboUniverse(item) {
  const en = (item && item.content && item.content.en) || {};
  if (Array.isArray(en.statements)) return en.statements.map((_, i) => String(i + 1));
  if (typeof en.stem !== "string") return null;
  const ls = [...en.stem.matchAll(/^[ \t]*\(?(\d{1,2}|[A-H]|[ivx]{1,4}|[IVX]{1,4})[.)][ \t]+\S/gm)].map(m => m[1]);
  return ls.length >= 2 ? ls : null;
}
// cue-subset: take every statement named by more than half the options; if
// that set is the key's set, a student finds the key by counting. Ties at
// exactly half count as "not in" but only matter when some label is decided
// (the balanced "1 only / 2 only / Both / Neither" list gives nothing away).
// Returns { counts, majority } when the cue fires, else null.
function subsetCue(sets, k) {
  if (!Array.isArray(sets) || sets.length < 3 || !sets.every(Array.isArray) || !sets[k]) return null;
  const n = sets.length, counts = {};
  for (const s of sets) for (const l of new Set(s)) counts[l] = (counts[l] || 0) + 1;
  const labels = Object.keys(counts);
  if (labels.every(l => counts[l] * 2 === n)) return null;
  const majority = labels.filter(l => counts[l] * 2 > n);
  const key = [...new Set(sets[k])];
  const same = majority.length === key.length && key.every(l => majority.includes(l));
  return same ? { counts, majority } : null;
}
// cue-consensus (match-list): maps[i][e] = the List II index option i pairs
// with List I entry e; k = the key's option. Fires when, for every List I
// entry, the key's pairing is chosen by strictly more options than any other
// pairing (the key is the modal option), or when every distractor is the key
// with one pair changed or swapped (2 entries or fewer differ). Returns
// { modal, oneSwap } when either holds, else null.
function matchConsensus(maps, k) {
  if (!Array.isArray(maps) || maps.length < 3 || !maps.every(Array.isArray) || !maps[k]) return null;
  const key = maps[k];
  const modal = key.every((v, e) => {
    const c = {};
    for (const m of maps) c[m[e]] = (c[m[e]] || 0) + 1;
    return Object.entries(c).every(([w, n]) => Number(w) === v || n < c[v]);
  });
  const oneSwap = maps.every((m, i) => i === k || m.filter((v, e) => v !== key[e]).length <= 2);
  return modal || oneSwap ? { modal, oneSwap } : null;
}

// ── One item ──
// A previous-year question's options that differ only in letter case (a
// spelling item: "jULy", "jUly") are distinct as printed.
function pyqDistinct(item, p) {
  const m = /^content\.(\w+)\.options\[(\d+)\]$/.exec(p);
  const c = m && item.content && item.content[m[1]];
  if (!c || !Array.isArray(c.options)) return false;
  const o = c.options[Number(m[2])];
  return c.options.filter(x => x === o).length === 1;
}

function validateItem(item, ctx) {
  const issues = [];
  const err = (code, p, msg) => issues.push({ level: "error", code, path: p, msg });
  const warn = (code, p, msg) => issues.push({ level: "warning", code, path: p, msg });
  const isStr = (v) => typeof v === "string" && v.trim() !== "";
  const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);
  const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && (hi === undefined || v <= hi);
  const bank = ctx.bank;

  if (!isObj(item)) { err("schema", "", "an item must be a JSON object"); return issues; }
  for (const k of Object.keys(item)) if (!ITEM_KEYS.includes(k)) err("schema", k, "unknown field " + JSON.stringify(k));

  // Identity
  if (typeof item.id !== "string" || !ID_RE(bank).test(item.id)) err("id-format", "id", `id must be "${bank}:" + 10 lowercase base36 characters, got ${JSON.stringify(item.id)}`);
  if (item.bank !== bank) err("schema", "bank", `bank must be ${JSON.stringify(bank)} (the folder), got ${JSON.stringify(item.bank)}`);
  if (!isInt(item.rev, 1)) err("schema", "rev", "rev must be an integer >= 1");
  if (!ORIGINS.includes(item.origin)) err("schema", "origin", "origin must be one of " + ORIGINS.join(", "));
  if (item.origin === "generated") {
    const g = item.generator;
    if (!isObj(g) || !isStr(g.name) || !Number.isInteger(g.seed) || (g.template !== undefined && typeof g.template !== "string")) err("schema", "generator", "generated items need generator { name, seed (integer), template }");
  } else if (item.generator !== undefined && item.generator !== null) err("schema", "generator", "only generated items have a generator");

  const spec = QTYPES[item.qtype];
  if (!spec) { err("qtype", "qtype", "qtype must be one of " + Object.keys(QTYPES).join(", ")); return issues; }
  const isSet = item.qtype === "set";

  if (item.set !== undefined && item.set !== null) {
    if (isSet) err("set", "set", "a set can't belong to another set");
    else if (typeof item.set !== "string" || !ID_RE(bank).test(item.set)) err("set", "set", "set must be null or the id of a set item in this bank");
  }

  // Syllabus
  const syl = item.syllabus;
  if (!isObj(syl) || !isStr(syl.topic)) err("topic", "syllabus.topic", "syllabus.topic is required");
  else {
    if (!ctx.topics.has(syl.topic)) err("topic", "syllabus.topic", `topic ${syl.topic} is not in content/${bank}/syllabus.json`);
    else if (ctx.chapter && ctx.topics.get(syl.topic) !== ctx.chapter) err("topic", "syllabus.topic", `topic ${syl.topic} belongs to chapter ${ctx.topics.get(syl.topic)}, but the item is in ${ctx.chapter}'s file`);
    if (syl.alsoIn !== undefined) {
      if (!Array.isArray(syl.alsoIn)) err("topic", "syllabus.alsoIn", "alsoIn must be a list of topic ids");
      else for (const t of syl.alsoIn) if (!ctx.topics.has(t)) err("topic", "syllabus.alsoIn", `topic ${t} is not in the syllabus`);
    }
    for (const k of Object.keys(syl)) if (k !== "topic" && k !== "alsoIn") err("schema", "syllabus." + k, "unknown field");
  }

  // Packs and level bands
  if (item.packs !== undefined || !isSet) {
    if (!isObj(item.packs) || (!isSet && Object.keys(item.packs).length === 0)) err("packs", "packs", "packs must map at least one pack id to { level }");
    else for (const [p, v] of Object.entries(item.packs)) {
      if (!PACK_RE.test(p)) err("packs", "packs." + p, "pack ids are 2-20 of a-z, 0-9, -");
      const ladder = (ctx.ladders && ctx.ladders[p]) || LEVELS;
      if (!isObj(v) || !ladder.includes(v.level)) err("packs", "packs." + p + ".level", "level must be one of " + ladder.join(", "));
      const cover = ctx.topicPacks && syl && ctx.topicPacks.get(syl.topic);
      if (cover && !cover.includes(p)) err("packs", "packs." + p, `topic ${syl.topic} is not in pack ${p}'s syllabus (the syllabus lists ${cover.join(", ") || "no packs"})`);
    }
  }

  // Difficulty
  if (!isSet) {
    const d = item.difficulty;
    if (!isObj(d) || !LEVELS.includes(d.label) || !isInt(d.toughness, 1, 5)) err("difficulty", "difficulty", "difficulty needs label (" + LEVELS.join(", ") + ") and toughness 1-5");
    else if (d.irt !== undefined && d.irt !== null) {
      const irt = d.irt;
      const num = (v) => v === null || (typeof v === "number" && Number.isFinite(v));
      if (!isObj(irt) || !num(irt.a) || !num(irt.b) || !num(irt.c)) err("difficulty", "difficulty.irt", "irt { a, b, c } are numbers or null");
      else {
        if (irt.a !== null && irt.a <= 0) err("difficulty", "difficulty.irt.a", "a must be > 0");
        if (irt.c !== null && (irt.c < 0 || irt.c >= 1)) err("difficulty", "difficulty.irt.c", "c must be in [0, 1)");
        if (irt.source !== undefined && irt.source !== "prior" && irt.source !== "calibrated") err("difficulty", "difficulty.irt.source", "source is prior or calibrated");
        if (irt.n !== undefined && !isInt(irt.n, 0)) err("difficulty", "difficulty.irt.n", "n is a count >= 0");
        if (irt.source === "calibrated" && !(irt.n > 0)) err("difficulty", "difficulty.irt.n", "calibrated parameters need n > 0 responses");
      }
    }
    // Each pack's toughness band for the item's chapter (packs/<id>/pack.json
    // syllabus: a chapter entry's band, else bands.default) is the source of truth.
    if (isObj(d) && isInt(d.toughness, 1, 5) && ctx.bands && isObj(item.packs) && isObj(syl) && ctx.topics.has(syl.topic)) {
      const chapter = ctx.topics.get(syl.topic);
      for (const p of Object.keys(item.packs)) {
        const b = ctx.bands[p];
        const band = b && (b.byChapter.get(chapter) || b.byChapter.get(syl.topic) || b.default);
        if (band && (d.toughness < band[0] || d.toughness > band[1])) warn("toughness", "difficulty.toughness", `toughness ${d.toughness} is outside pack ${p}'s band [${band[0]}, ${band[1]}] for ${chapter} (packs/${p}/pack.json); retag it, or drop the pack if the item doesn't belong at that level`);
      }
    }
  }

  if (item.math !== undefined && item.math !== "katex" && item.math !== "none") err("schema", "math", 'math is "katex" (default) or "none"');
  const mathOn = item.math !== "none" && ctx.checkMath !== false;

  // Content, per language
  const content = item.content;
  if (!isObj(content) || !isObj(content.en)) { err("content", "content.en", "content.en is required (English is the canonical text)"); return issues; }
  const shapeOf = (c) => JSON.stringify({ o: Array.isArray(c.options) ? c.options.length : 0,
    f: Object.keys(spec.fields).map(f => Array.isArray(c[f]) ? c[f].map(x => Array.isArray(x) ? x.length : 1) : c[f] === undefined ? 0 : 1) });
  const enShape = shapeOf(content.en);
  for (const [lang, c] of Object.entries(content)) {
    const P = "content." + lang;
    if (!LANG_RE.test(lang)) { err("content", P, "language codes are ISO 639 (en, hi, mr)"); continue; }
    if (!isObj(c)) { err("content", P, "must be an object"); continue; }
    for (const k of Object.keys(c)) if (!CONTENT_KEYS.includes(k)) err("schema", P + "." + k, "unknown field");
    if (lang !== "en") {
      const tr = c.tr;
      if (!isObj(tr) || !TR_STATUSES.includes(tr.status) || !isInt(tr.rev, 1)) { err("translation", P + ".tr", "translations need tr { status (" + TR_STATUSES.join(", ") + "), rev (the item rev translated) }"); }
      else {
        if (tr.rev > item.rev) err("translation", P + ".tr.rev", "translated from a rev newer than the item");
        else if (tr.rev < item.rev) warn("translation", P + ".tr.rev", `stale: translated from rev ${tr.rev}, item is rev ${item.rev} (not shipped until updated)`);
      }
      if (shapeOf(c) !== enShape) err("translation", P, "must have the same options and structured parts as content.en");
      if (Array.isArray(c.why) !== Array.isArray(content.en.why)) err("translation", P + ".why", "why present in one language only");
    } else if (c.tr !== undefined) err("content", P + ".tr", "English is the source; only translations have tr");

    if (spec.stem ? !isStr(c.stem) : (c.stem !== undefined && typeof c.stem !== "string")) err("content", P + ".stem", spec.stem ? "stem is required" : "stem must be a string");
    if (spec.explanation ? !isStr(c.explanation) : (c.explanation !== undefined && typeof c.explanation !== "string")) err("content", P + ".explanation", spec.explanation ? "explanation is required" : "explanation must be a string");
    if (c.hint !== undefined && !isStr(c.hint)) err("content", P + ".hint", "hint must be a non-empty string");
    // Options
    if (spec.options) {
      const [lo, hi] = spec.options;
      if (!Array.isArray(c.options) || c.options.length < lo || c.options.length > hi || !c.options.every(isStr)) err("options", P + ".options", `${item.qtype} needs ${lo}-${hi} non-empty options`);
      else {
        const seen = new Map();
        c.options.forEach((o, i) => { const n = norm(o); if (seen.has(n)) err("duplicate-option", P + ".options[" + i + "]", `same as option ${seen.get(n)}: ${JSON.stringify(o)}`); else seen.set(n, i); });
      }
      if (c.why !== undefined && (!Array.isArray(c.why) || !Array.isArray(c.options) || c.why.length !== c.options.length || !c.why.every(w => typeof w === "string"))) err("content", P + ".why", "why has one string per option (\"\" where there is nothing to say)");
    } else {
      if (c.options !== undefined) err("options", P + ".options", `${item.qtype} has no options`);
      if (c.why !== undefined) err("content", P + ".why", `${item.qtype} has no options, so no why`);
    }
    // Structured stem parts
    for (const [f, kind] of Object.entries(spec.fields)) {
      const v = c[f];
      const fp = P + "." + f;
      if (kind === "s" && !isStr(v)) err("content", fp, `${item.qtype} needs ${f} (text)`);
      if (kind === "a") {
        if (!Array.isArray(v) || v.length < 2 || !v.every(isStr)) err("content", fp, `${item.qtype} needs ${f}: at least 2 non-empty strings`);
        else { const n = v.map(norm); if (new Set(n).size !== n.length) err("duplicate-option", fp, `${f} has a repeated entry`); }
      }
      if (kind === "b") {
        if (!Array.isArray(v) || v.length < 1 || v.length > 3) err("content", fp, "blanks: 1 to 3 lists of choices");
        else v.forEach((b, i) => {
          if (!Array.isArray(b) || b.length < 2 || !b.every(isStr)) err("content", fp + "[" + i + "]", "each blank needs at least 2 non-empty choices");
          else { const n = b.map(norm); if (new Set(n).size !== n.length) err("duplicate-option", fp + "[" + i + "]", "a blank has a repeated choice"); }
        });
      }
    }
    for (const f of ["assertion", "reason", "statements", "listI", "listII", "quantityA", "quantityB", "blanks", "rows", "cols", "stimulus"]) {
      if (c[f] !== undefined && !spec.fields[f]) err("content", P + "." + f, `${item.qtype} has no ${f}`);
    }
    if (item.qtype === "multi-blank" && isStr(c.stem) && Array.isArray(c.blanks)) {
      const marks = (c.stem.match(/\{\{(\d+)\}\}/g) || []).map(m => Number(m.slice(2, -2)));
      const want = c.blanks.map((_, i) => i + 1);
      if (JSON.stringify(marks) !== JSON.stringify(want)) err("content", P + ".stem", `the stem must mark the blanks {{1}}..{{${c.blanks.length}}} once each, in order (found ${JSON.stringify(marks)})`);
    }
    // Maths: every string in this language
    if (mathOn) {
      const walk = (v, p) => {
        if (typeof v === "string") {
          const r = checkTex(v);
          r.errors.forEach(m => err("katex", p, m));
          r.warnings.forEach(m => warn("katex", p, m));
        } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, p + "[" + i + "]"));
      };
      for (const k of CONTENT_KEYS) if (k !== "tr" && c[k] !== undefined) walk(c[k], P + "." + k);
    }
  }

  // Key
  const en = content.en;
  const key = item.key;
  const nOpt = Array.isArray(en.options) ? en.options.length : item.qtype === "quant-comparison" ? QC_OPTIONS.length : 0;
  const choiceList = (list, n, p, min, max) => {
    if (!Array.isArray(list) || list.length < min || list.length > max || !list.every(i => isInt(i, 0, n - 1))) { err("key", p, `needs ${min === max ? min : min + "+"} choice index(es) in 0..${n - 1}`); return false; }
    for (let i = 1; i < list.length; i++) if (list[i] <= list[i - 1]) { err("key", p, "choice indexes must be unique and ascending"); return false; }
    return true;
  };
  if (spec.key === null) {
    if (key !== undefined && key !== null) err("key", "key", `${item.qtype} has no key`);
  } else if ((key === null || key === undefined) && item.origin === "pyq" && isObj(item.provenance) && isObj(item.provenance.pyq) && item.provenance.pyq.dropped === true) {
    // a previous-year question the exam dropped has no official key (it is retired, never served)
  } else if (!isObj(key)) err("key", "key", "key is required");
  else {
    const allowed = { single: ["correct", "statementsTrue", "match"], multi: ["correct", "acceptSets"], two: ["correct", "acceptSets"], blanks: ["correct"],
      numeric: ["answers", "range", "tolerance", "integer", "decimals", "unit", "entry"], matrix: ["matrix"], rubric: ["rubric", "wordLimit", "modelAnswer"] }[spec.key];
    for (const k of Object.keys(key)) {
      if (allowed.includes(k)) continue;
      if (k === "acceptSets") err("key", "key.acceptSets", `acceptSets is only for items with several answers (mcq-multi, select-two), not ${item.qtype}`);
      else err("key", "key." + k, `not a ${item.qtype} key field`);
    }
    if (spec.key === "single") choiceList(key.correct, nOpt, "key.correct", 1, 1);
    if (spec.key === "multi") choiceList(key.correct, nOpt, "key.correct", 1, nOpt);
    if (spec.key === "two") choiceList(key.correct, nOpt, "key.correct", 2, 2);
    // Other answer sets the exam also accepts (an old MSCE Class 8 key printing "1&3 | 1&4 | 3&4"): each one
    // a key of the same shape as key.correct (mcq-multi sets may differ in size: "3, 1&3, 2&3"), none twice,
    // none equal to key.correct, which stays the primary key the official key row is checked against.
    if ((spec.key === "multi" || spec.key === "two") && key.acceptSets !== undefined) {
      if (!Array.isArray(key.acceptSets) || key.acceptSets.length === 0 || !key.acceptSets.every(Array.isArray)) err("key", "key.acceptSets", "acceptSets is a non-empty list of answer sets, each a list of choice indexes like key.correct");
      else {
        const seen = new Set([Array.isArray(key.correct) ? key.correct.join(",") : ""]);
        key.acceptSets.forEach((set, j) => {
          const p = "key.acceptSets[" + j + "]";
          if (!(spec.key === "two" ? choiceList(set, nOpt, p, 2, 2) : choiceList(set, nOpt, p, 1, nOpt))) return;
          const sig = set.join(",");
          if (Array.isArray(key.correct) && sig === key.correct.join(",")) err("key", p, "repeats key.correct (the primary key); list only the other accepted sets");
          else if (seen.has(sig)) err("key", p, `the set ${JSON.stringify(set)} is listed twice (duplicate)`);
          seen.add(sig);
        });
      }
    }
    if (spec.key === "blanks") {
      const b = Array.isArray(en.blanks) ? en.blanks : [];
      if (!Array.isArray(key.correct) || key.correct.length !== b.length || !key.correct.every((i, j) => isInt(i, 0, (Array.isArray(b[j]) ? b[j].length : 0) - 1))) err("key", "key.correct", "one choice index per blank, each within that blank's choices");
    }
    if (item.qtype === "statement-count" && key.statementsTrue !== undefined) {
      const n = Array.isArray(en.statements) ? en.statements.length : 0;
      if (Array.isArray(key.statementsTrue) && key.statementsTrue.length === 0) { /* none true: allowed */ }
      else choiceList(key.statementsTrue, n, "key.statementsTrue", 1, n);
    } else if (key.statementsTrue !== undefined) err("key", "key.statementsTrue", "only statement-count items have statementsTrue");
    if (item.qtype === "match-list" && key.match !== undefined) {
      const n1 = Array.isArray(en.listI) ? en.listI.length : 0, n2 = Array.isArray(en.listII) ? en.listII.length : 0;
      if (!Array.isArray(key.match) || key.match.length !== n1 || !key.match.every(i => isInt(i, 0, n2 - 1))) err("key", "key.match", "match lists, for each List I entry, its List II index");
      else {
        // Options written "A-IV, B-II, ..." must agree with key.match.
        const maps = (en.options || []).map(o => parseMatchOption(o, n1));
        if (maps.every(Boolean)) {
          const want = JSON.stringify(key.match);
          const hits = maps.map((m, i) => JSON.stringify(m) === want ? i : -1).filter(i => i >= 0);
          if (new Set(maps.map(m => JSON.stringify(m))).size !== maps.length) err("duplicate-option", "content.en.options", "two options give the same matching");
          if (hits.length !== 1 || !Array.isArray(key.correct) || hits[0] !== key.correct[0]) err("key", "key.correct", `key.match ${want} is option ${hits.length ? hits.join(",") : "none"}, but key.correct says ${JSON.stringify(key.correct)}`);
        }
      }
    } else if (key.match !== undefined) err("key", "key.match", "only match-list items have match");
    if (spec.key === "numeric") {
      const hasAns = key.answers !== undefined, hasRange = key.range !== undefined;
      if (!hasAns && !hasRange) err("numeric", "key", "numeric keys need answers (exact values) or range [lo, hi]");
      let values = [];
      if (hasAns) {
        if (!Array.isArray(key.answers) || key.answers.length === 0) err("numeric", "key.answers", "answers is a non-empty list of strings");
        else key.answers.forEach((a, i) => {
          const v = parseNumber(a);
          if (Number.isNaN(v)) err("numeric", "key.answers[" + i + "]", `${JSON.stringify(a)} is not a number a student can type (12, -3.5, .5, 7/2)`);
          else values.push(v);
        });
        if (new Set(values).size !== values.length) warn("numeric", "key.answers", "two answers have the same value");
      }
      if (key.tolerance !== undefined && !(typeof key.tolerance === "number" && key.tolerance >= 0 && Number.isFinite(key.tolerance))) err("numeric", "key.tolerance", "tolerance is an absolute amount >= 0");
      if (hasRange) {
        const r = key.range;
        if (!Array.isArray(r) || r.length !== 2 || !r.every(x => typeof x === "number" && Number.isFinite(x)) || r[0] > r[1]) err("numeric", "key.range", "range is [lo, hi] with lo <= hi");
        else values.forEach((v, i) => { if (v < r[0] || v > r[1]) err("numeric", "key.answers[" + i + "]", "answer outside key.range"); });
      }
      if (key.integer !== undefined && typeof key.integer !== "boolean") err("numeric", "key.integer", "integer is true or false");
      if (key.integer === true) values.forEach((v, i) => { if (!Number.isInteger(v)) err("numeric", "key.answers[" + i + "]", "integer-type answer is not a whole number"); });
      if (key.decimals !== undefined) {
        if (!isInt(key.decimals, 0, 6)) err("numeric", "key.decimals", "decimals is 0-6");
        else (key.answers || []).forEach((a, i) => { const m = /\.(\d+)$/.exec(String(a)); if (m && m[1].length > key.decimals) err("numeric", "key.answers[" + i + "]", `more than ${key.decimals} decimal places`); });
      }
      if (key.unit !== undefined && !isStr(key.unit)) err("numeric", "key.unit", "unit is text");
      // entry: how the answer is typed. "fraction" is the GRE's two-box
      // numerator/denominator entry: answers are integers or a/b, no decimals.
      if (key.entry !== undefined) {
        if (!NUMERIC_ENTRY.includes(key.entry)) err("numeric", "key.entry", "entry is " + NUMERIC_ENTRY.join(" or "));
        else if (key.entry === "fraction") {
          (key.answers || []).forEach((a, i) => { if (!/^-?\d+(\/\d+)?$/.test(String(a).trim())) err("numeric", "key.answers[" + i + "]", `fraction entry takes integers or a/b, not ${JSON.stringify(a)}`); });
          if (!hasAns) err("numeric", "key.answers", "fraction entry needs exact answers (a/b)");
          if (key.decimals !== undefined) err("numeric", "key.decimals", "fraction entry has no decimal places");
        }
      }
    }
    if (spec.key === "matrix") {
      const nr = Array.isArray(en.rows) ? en.rows.length : 0, nc = Array.isArray(en.cols) ? en.cols.length : 0;
      if (!Array.isArray(key.matrix) || key.matrix.length !== nr) err("key", "key.matrix", "matrix has one list of column indexes per row");
      else key.matrix.forEach((row, i) => choiceList(row, nc, "key.matrix[" + i + "]", 1, nc));
    }
    if (spec.key === "rubric") {
      if (!Array.isArray(key.rubric) || key.rubric.length === 0 || !key.rubric.every(r => isObj(r) && isStr(r.criterion) && typeof r.marks === "number" && r.marks > 0)) err("key", "key.rubric", "rubric is a list of { criterion, marks > 0 }");
      if (key.wordLimit !== undefined && !isInt(key.wordLimit, 1)) err("key", "key.wordLimit", "wordLimit is a positive integer");
      if (key.modelAnswer !== undefined && !isStr(key.modelAnswer)) err("key", "key.modelAnswer", "modelAnswer is text");
    }
  }

  // Option order (the build shuffles choices: optionOrder, shuffleItem)
  const fo = item.fixedOrder;
  if (fo !== undefined && fo !== null) {
    if (fo !== true && fo !== false && fo !== "ascending") err("order", "fixedOrder", 'fixedOrder is true (keep the written order), "ascending" (sort by value) or false (always shuffle)');
    else if (item.qtype === "quant-comparison") { if (fo !== true) err("order", "fixedOrder", "quant-comparison's four answers are always in their fixed order (only fixedOrder: true is allowed)"); }
    else if (item.qtype === "select-sentence") { if (fo !== true) err("order", "fixedOrder", "select-sentence's options are the passage's sentences in passage order (only fixedOrder: true is allowed)"); }
    else if (!ORDER_QTYPES.includes(item.qtype)) err("order", "fixedOrder", `${item.qtype} has no answer choices to order`);
    else if (fo === "ascending") {
      const lists = item.qtype === "multi-blank" ? (Array.isArray(en.blanks) ? en.blanks : []) : [en.options];
      lists.forEach((l, j) => { if (Array.isArray(l) && !numericChoices(l)) err("order", item.qtype === "multi-blank" ? "content.en.blanks[" + j + "]" : "content.en.options", 'fixedOrder "ascending" needs every choice to read as a number or expression with the same unit; write them in order and use fixedOrder: true instead'); });
    }
  }
  if (item.qtype === "select-sentence") {
    if (fo === undefined || fo === null) err("order", "fixedOrder", "select-sentence needs fixedOrder: true (its options are the passage's sentences in passage order)");
    // Each option is one sentence of the passage: it ends a sentence (. ? or !,
    // perhaps before a closing quote or bracket) and has no sentence break inside.
    if (Array.isArray(en.options)) en.options.forEach((o, i) => {
      if (typeof o !== "string") return;
      const t = o.trim();
      if (!/[.?!]["'”’)\]]?$/.test(t)) warn("sentence", "content.en.options[" + i + "]", "a select-sentence option is one whole sentence of the passage, ending with . ? or !");
      else if (/[a-z0-9)][.?!]["'”’]?\s+["'“‘]?[A-Z]/.test(t.slice(0, -1))) warn("sentence", "content.en.options[" + i + "]", "this option looks like more than one sentence; each option is a single sentence of the passage");
    });
  }
  if (ORDER_QTYPES.includes(item.qtype) && (Array.isArray(en.options) || Array.isArray(en.blanks))) {
    const ord = optionOrder(item);
    const moves = (p) => Array.isArray(p) && p.some((w, i) => w !== i);
    const moving = ord.options ? (ord.mode === "shuffle" || moves(ord.options)) : (ord.blanks || []).some((p, j) => ord.modes[j] === "shuffle" || moves(p));
    if (moving) {
      if (Array.isArray(en.options)) en.options.forEach((o, i) => { if (typeof o === "string" && orderDependent(o)) err("order-dependent", "content.en.options[" + i + "]", `${JSON.stringify(o.slice(0, 60))} depends on the option order, but the build ${ord.mode === "ascending" ? "sorts" : "shuffles"} the options: rewrite it or set fixedOrder: true`); });
      const labels = statementLabels(item);
      for (const [lang, c] of Object.entries(content)) {
        if (!isObj(c)) continue;
        const fields = [["explanation", c.explanation], ["hint", c.hint]].concat(Array.isArray(c.why) ? c.why.map((w, i) => ["why[" + i + "]", w]) : []);
        for (const [f, t] of fields) {
          const refs = letterRefs(t, item.qtype, labels);
          if (refs.length) warn("cue-letter", "content." + lang + "." + f, `refers to an option by letter or number (${refs.slice(0, 3).map(r => JSON.stringify(r)).join(", ")}); options are ${ord.mode === "ascending" ? "sorted" : "shuffled"} at build time, so refer to the option's content instead`);
        }
      }
    }
  }
  // Key much longer than every distractor (single-answer, text options).
  // (Not select-sentence: its options are the passage's own sentences.)
  if (choiceKind(item.qtype) === "single" && item.qtype !== "select-sentence" && Array.isArray(en.options) && isObj(key) && Array.isArray(key.correct) && isInt(key.correct[0], 0, en.options.length - 1) && !numericChoices(en.options)) {
    const len = en.options.map(visibleLength);
    const k = key.correct[0];
    const rest = len.filter((_, i) => i !== k);
    const longest = Math.max(...rest);
    if (longest >= LONG_KEY.minChars && len[k] > longest * (1 + LONG_KEY.margin)) warn("cue-longest", "content.en.options[" + k + "]", `the key (${len[k]} characters) is more than ${Math.round(LONG_KEY.margin * 100)}% longer than every distractor (longest ${longest}); balance the option lengths`);
  }

  // Statement-combination options: valid labels (statements are numbered
  // 1, 2, 3 ...; the renderer letters the options) and the majority-set cue.
  const keyIdx = isObj(key) && Array.isArray(key.correct) && isInt(key.correct[0], 0, nOpt - 1) ? key.correct[0] : null;
  if ((item.qtype === "mcq-single" || item.qtype === "statement-count") && Array.isArray(en.options) && en.options.length >= 2) {
    const universe = comboUniverse(item);
    const letters = Array.isArray(en.statements) ? en.statements.map((_, i) => String.fromCharCode(65 + i)) : null;
    const sets = en.options.map(o => parseCombination(o, universe));
    // A combination list, not plain answers like "2" or "B": some option names
    // two or more statements or says "only".
    if (sets.every(Boolean) && (sets.some(x => x.length >= 2) || en.options.some(o => /\bonly\b/i.test(o)))) {
      const used = [...new Set(sets.flat())];
      const lettered = letters && used.length && used.every(l => /^[A-Z]$/.test(l));
      if (lettered) warn("statement-label", "content.en.options", `the options name statements by letter (${used.sort().join(", ")}); statements are numbered 1, 2, 3 ... and the options are lettered by the page: write "1, 3 and 4 only"`);
      const valid = lettered ? letters : universe;
      if (valid) {
        const bad = used.filter(l => !valid.includes(l));
        if (bad.length) err("statement-label", "content.en.options", `the options name ${bad.map(l => JSON.stringify(l)).join(", ")}, but the statements are labelled ${valid.join(", ")}`);
      }
      const hit = keyIdx === null ? null : subsetCue(sets, keyIdx);
      if (hit) warn("cue-subset", "content.en.options", `the statements named by more than half the options (${hit.majority.slice().sort().join(", ") || "none"}; counts ${Object.keys(hit.counts).sort().map(l => l + " " + hit.counts[l]).join(", ")}) are exactly the key's: balance how often true and false statements appear across the options`);
    }
  }
  // Match-list: the key is the modal option, or every distractor is one swap from it.
  if (item.qtype === "match-list" && keyIdx !== null && Array.isArray(en.listI) && Array.isArray(en.options)) {
    const maps = en.options.map(o => parseMatchOption(o, en.listI.length));
    const hit = maps.every(Boolean) ? matchConsensus(maps, keyIdx) : null;
    if (hit) warn("cue-consensus", "content.en.options", (hit.modal ? "for every List I entry the key's pairing is the one most options choose, so the key is the consensus of the options" : "") +
      (hit.modal && hit.oneSwap ? "; and " : "") + (hit.oneSwap ? "every distractor is the key with one pair changed or swapped" : "") +
      ": build distractors that share wrong pairings with each other (two swaps from the key, or two distractors with the same wrong pair)");
  }

  // Figure
  if (item.fig !== undefined && item.fig !== null) {
    const f = item.fig;
    if (!isObj(f) || !FIG_KINDS.includes(f.kind)) err("fig", "fig", "fig is null or { kind: " + FIG_KINDS.join("|") + ", ... }");
    else {
      if (f.kind !== "sat" && !isStr(f.alt)) err("fig", "fig.alt", "figures need alt text (read aloud by screen readers)");
      if ((f.kind === "img" || f.kind === "svg") && (!isStr(f.src) || /^(\/|[a-z]+:)|\.\./i.test(f.src))) err("fig", "fig.src", "src is a path inside content/" + bank + "/ (no leading /, no .., no URL)");
      else if ((f.kind === "img" || f.kind === "svg") && ctx.bankDir && !fs.existsSync(path.join(ctx.bankDir, f.src))) err("fig", "fig.src", `content/${bank}/${f.src} does not exist`);
      if (f.kind === "chem" && !isStr(f.smiles) && !isStr(f.molfile)) err("fig", "fig", "chem figures need smiles or molfile");
      if (f.kind === "circuit" && !isObj(f.spec) && !isStr(f.netlist)) err("fig", "fig", "circuit figures need spec or netlist");
    }
  }

  // Provenance
  const prov = item.provenance;
  const rules = BANK_RULES[bank] || {};
  if (prov !== undefined && prov !== null) {
    if (!isObj(prov)) err("provenance", "provenance", "provenance is an object");
    else {
      if (prov.sources !== undefined) {
        if (!Array.isArray(prov.sources)) err("provenance", "provenance.sources", "sources is a list");
        else prov.sources.forEach((s, i) => {
          if (!isObj(s) || !SOURCE_KINDS.includes(s.kind) || !isStr(s.ref)) err("provenance", "provenance.sources[" + i + "]", "each source is { kind: " + SOURCE_KINDS.join("|") + ", ref, url?, quote? }");
          else if (s.url !== undefined && !/^https:\/\//.test(s.url)) err("provenance", "provenance.sources[" + i + "].url", "source urls are https");
        });
      }
      if (prov.pyq !== undefined && prov.pyq !== null) {
        const q = prov.pyq;
        if (!isObj(q) || !isStr(q.exam) || !isInt(q.year, 1950, 2100)) err("provenance", "provenance.pyq", "pyq is null or { exam, year, ... } (content/PYQ.md)");
        else {
          for (const k of Object.keys(q)) if (!PYQ_KEYS.includes(k)) err("provenance", "provenance.pyq." + k, "unknown pyq field (allowed: " + PYQ_KEYS.join(", ") + ")");
          if (item.origin === "pyq") {
            if (!isStr(q.paper)) err("provenance", "provenance.pyq.paper", "a previous-year question names its paper (the pack's pyq.papers id)");
            if (item.qtype !== "set" && !isInt(q.question_number, 1, 1000)) err("provenance", "provenance.pyq.question_number", "a previous-year question gives its number in the paper");
            if (!isStr(q.source_url) || !/^https:\/\//.test(q.source_url)) err("provenance", "provenance.pyq.source_url", "the paper's https url");
            if (!(item.qtype === "set" && q.key_source === undefined) && !PYQ_KEY_SOURCES.includes(q.key_source)) err("provenance", "provenance.pyq.key_source", "key_source is one of " + PYQ_KEY_SOURCES.join(", "));
          }
          for (const k of ["shift", "section", "series", "key_note", "factCheck", "dispute"]) if (q[k] !== undefined && typeof q[k] !== "string") err("provenance", "provenance.pyq." + k, k + " is text");
          if (q.key_url !== undefined && (typeof q.key_url !== "string" || !/^https:\/\//.test(q.key_url))) err("provenance", "provenance.pyq.key_url", "an https url");
          if (q.dropped !== undefined && typeof q.dropped !== "boolean") err("provenance", "provenance.pyq.dropped", "dropped is true or false");
          if (q.dropped === true && !(isObj(item.review) && item.review.status === "retired")) err("provenance", "provenance.pyq.dropped", "a question the exam dropped is retired (never served)");
          // Graded option marks (MPSC decision-making: e.g. [1.5, 1, 2.5, 0], no negative marking) and no-negative questions.
          if (q.optionMarks !== undefined && !(Array.isArray(q.optionMarks) && Array.isArray(content && content.en && content.en.options) && q.optionMarks.length === content.en.options.length && q.optionMarks.every(x => typeof x === "number" && isFinite(x)))) err("provenance", "provenance.pyq.optionMarks", "optionMarks is one number per option, in the printed order");
          if (q.noNegative !== undefined && typeof q.noNegative !== "boolean") err("provenance", "provenance.pyq.noNegative", "noNegative is true or false");
          // The official key looks wrong, or no option is correct: scored by the official key in full papers, left out of practice; disputeNote is shown to students in the review.
          if (q.key_disputed !== undefined && typeof q.key_disputed !== "boolean") err("provenance", "provenance.pyq.key_disputed", "key_disputed is true or false");
          if (q.key_dispute !== undefined && !isStr(q.key_dispute)) err("provenance", "provenance.pyq.key_dispute", "key_dispute is text (shown to students in the review)");
          if (q.key_disputed === true && !isStr(q.key_dispute)) err("provenance", "provenance.pyq.key_dispute", "a disputed key needs key_dispute (the official key and what solvers argue), shown in the review");
        }
      } else if (item.origin === "pyq") err("provenance", "provenance.pyq", "a pyq-origin item needs provenance.pyq");
      for (const k of ["asOf", "validUntil"]) if (prov[k] !== undefined && prov[k] !== null && (typeof prov[k] !== "string" || !DATE_RE.test(prov[k]))) err("provenance", "provenance." + k, "a date, YYYY-MM-DD");
      if (prov.asOf && prov.validUntil && prov.validUntil < prov.asOf) err("provenance", "provenance.validUntil", "validUntil is before asOf");
    }
  }
  const sources = prov && Array.isArray(prov.sources) ? prov.sources : [];
  if (rules.sources && !isSet && sources.length === 0) err("provenance", "provenance.sources", `bank ${bank} requires at least one source per item`);
  if (rules.asOf && !(prov && prov.asOf)) err("provenance", "provenance.asOf", `bank ${bank} requires asOf`);
  if (rules.validUntil && !(prov && prov.validUntil)) err("provenance", "provenance.validUntil", `bank ${bank} requires validUntil`);

  // Review status and its log
  const rv = item.review;
  if (!isObj(rv) || !STATUSES.includes(rv.status)) err("review", "review.status", "review.status must be one of " + STATUSES.join(", "));
  else {
    const log = rv.log === undefined ? [] : rv.log;
    if (!Array.isArray(log)) err("review", "review.log", "log is a list of { from, to, by, at, note? }");
    else {
      let state = "draft", lastAt = "";
      log.forEach((e, i) => {
        const P = "review.log[" + i + "]";
        if (!isObj(e) || !STATUSES.includes(e.to) || !isStr(e.by) || typeof e.at !== "string" || !DATE_RE.test(e.at)) { err("review", P, "each entry is { from, to, by, at (date), note? }"); return; }
        if (e.from !== undefined && e.from !== state) err("review-transition", P, `from is ${JSON.stringify(e.from)} but the item was ${state}`);
        const ok = TRANSITIONS[state].includes(e.to) || (state === "auto-checked" && e.to === "reviewed" && NO_SOLVER.includes(item.qtype));
        if (!ok) err("review-transition", P, `${state} -> ${e.to} is not an allowed transition (allowed: ${TRANSITIONS[state].join(", ") || "none"})`);
        if (e.at < lastAt) err("review", P + ".at", "log dates go forward");
        lastAt = e.at;
        state = e.to;
      });
      if (state !== rv.status) err("review-transition", "review.status", `status is ${rv.status} but the log ends at ${state}`);
    }
    if ((rv.status === "retired") !== (item.retired !== undefined && item.retired !== null)) err("retired", "retired", 'review.status "retired" and a retired { at, reason } go together');
  }
  if (item.retired !== undefined && item.retired !== null) {
    const r = item.retired;
    if (!isObj(r) || typeof r.at !== "string" || !DATE_RE.test(r.at) || !isStr(r.reason)) err("retired", "retired", "retired is null or { at (date), reason, replacedBy? }");
    else if (r.replacedBy !== undefined && (typeof r.replacedBy !== "string" || !ID_RE(bank).test(r.replacedBy))) err("retired", "retired.replacedBy", "replacedBy is an id in this bank");
  }

  // Revisions
  if (item.revisions !== undefined) {
    const rs = item.revisions;
    if (!Array.isArray(rs) || !rs.every(r => isObj(r) && isInt(r.rev, 1) && typeof r.at === "string" && DATE_RE.test(r.at) && isStr(r.note) && (r.resetProgress === undefined || typeof r.resetProgress === "boolean"))) err("revisions", "revisions", "revisions is a list of { rev, at, by?, note, resetProgress? }");
    else {
      for (let i = 1; i < rs.length; i++) if (rs[i].rev <= rs[i - 1].rev) err("revisions", "revisions[" + i + "]", "revs go up");
      if (rs.length && rs[rs.length - 1].rev !== item.rev) err("revisions", "revisions", `the last revision is ${rs[rs.length - 1].rev} but rev is ${item.rev}`);
    }
  }
  if (item.renamedFrom !== undefined) {
    if (!Array.isArray(item.renamedFrom) || !item.renamedFrom.every(x => typeof x === "string" && ID_RE(bank).test(x))) err("rename", "renamedFrom", "renamedFrom is a list of old ids in this bank");
    else if (item.renamedFrom.includes(item.id)) err("rename", "renamedFrom", "an item can't be renamed from itself");
  }
  if (item.notes !== undefined && typeof item.notes !== "string") err("schema", "notes", "notes is text (never shipped)");
  // A previous-year question is shown as the exam printed it (fixed order,
  // its own wording): the answer-cue rules are for authored items, so they
  // don't apply (content/PYQ.md).
  // Nor do the authoring conventions the exam itself doesn't follow: its own
  // statement labels (I, II, III) and a pairs table that repeats a List II entry.
  if (item.origin === "pyq") return issues.filter(x => !CUE_CODES.includes(x.code) && x.code !== "statement-label" && !(x.code === "duplicate-option" && (/\.list(I|II)$/.test(x.path) || pyqDistinct(item, x.path))));
  return issues;
}

// "A-IV, B-II, C-III, D-I" (or "A-4, B-2 ...", "A→IV") -> [3, 1, 2, 0], else null.
function parseMatchOption(text, n) {
  const roman = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10 };
  const parts = String(text).split(/\s*[,;]\s*/);
  if (parts.length !== n) return null;
  const out = [];
  for (let i = 0; i < n; i++) {
    const m = /^\(?([A-Za-z])\)?\s*(?:-|–|→|->|:)\s*\(?([ivxIVX]+|\d+)\)?$/.exec(parts[i].trim());
    if (!m || m[1].toUpperCase().charCodeAt(0) - 65 !== i) return null;
    const v = /^\d+$/.test(m[2]) ? Number(m[2]) : roman[m[2].toLowerCase()];
    if (!v) return null;
    out.push(v - 1);
  }
  return out;
}

module.exports = {
  ROOT, BANK_RE, PACK_RE, ID_RE, LANG_RE, DATE_RE, ORIGINS, LEVELS, STATUSES, TRANSITIONS, NO_SOLVER, SHIP_STATUSES, PREVIEW_STATUSES,
  TR_STATUSES, TR_SHIP, SOURCE_KINDS, PYQ_KEYS, PYQ_KEY_SOURCES, FIG_KINDS, QC_OPTIONS, BANK_RULES, QTYPES, ITEM_KEYS, CONTENT_KEYS,
  choiceKind, katex, checkTex, parseNumber, fingerprint, readSyllabus, mintId, validateItem, parseMatchOption,
  SHUFFLE_SALT, DEFAULT_FIXED, ORDER_QTYPES, NUMERIC_ENTRY, LONG_KEY, CUE_CODES,
  permutation, choiceValue, numericChoices, optionOrder, shuffleItem, letterRefs, orderDependent, visibleLength,
  statementLabels, parseCombination, comboUniverse, subsetCue, matchConsensus,
};
