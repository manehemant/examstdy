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
 *                              ladders: { pack: [levels] }, checkMath, bankDir }
 *   readSyllabus(json)         { chapters: [{ id, topics: [ids] }], topicChapter: Map, topicPacks: Map }
 *   checkTex(text)             { errors: [msg], warnings: [msg] } for one string's maths
 *   parseNumber(text)          number or NaN for a numeric answer ("12", "-3.5", ".5", "7/2")
 *   fingerprint(item)          the text that makes two items the same question
 *   choiceKind(qtype)          "single" | "multi" | null (which key.correct shape)
 *   mintId(bank, taken)        a fresh ID: "<bank>:" + 10 random base36 characters
 *   constants: QTYPES, STATUSES, TRANSITIONS, SHIP_STATUSES, PREVIEW_STATUSES,
 *              TR_STATUSES, TR_SHIP, ORIGINS, LEVELS, SOURCE_KINDS, FIG_KINDS,
 *              BANK_RULES, ID_RE(bank), BANK_RE, PACK_RE, QC_OPTIONS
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

const ORIGINS = ["generated", "authored", "ai-drafted"];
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
const SOURCE_KINDS = ["ncert", "textbook", "govt", "primary", "standard", "web", "original", "pyq-inspired"];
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
  "multi-blank": { options: null, fields: { blanks: "b" }, key: "blanks", stem: true, explanation: true },
  "matrix-match": { options: null, fields: { rows: "a", cols: "a" }, key: "matrix", stem: true, explanation: true },
  "numeric": { options: null, fields: {}, key: "numeric", stem: true, explanation: true },
  "set": { options: null, fields: { stimulus: "s" }, key: null, stem: false, explanation: false },
  "written": { options: null, fields: {}, key: "rubric", stem: true, explanation: false },
};
const ITEM_KEYS = ["id", "bank", "rev", "origin", "generator", "qtype", "set", "syllabus", "packs", "content", "key", "math", "fig",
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

// ── One item ──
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
  } else if (!isObj(key)) err("key", "key", "key is required");
  else {
    const allowed = { single: ["correct", "statementsTrue", "match"], multi: ["correct"], two: ["correct"], blanks: ["correct"],
      numeric: ["answers", "range", "tolerance", "integer", "decimals", "unit"], matrix: ["matrix"], rubric: ["rubric", "wordLimit", "modelAnswer"] }[spec.key];
    for (const k of Object.keys(key)) if (!allowed.includes(k)) err("key", "key." + k, `not a ${item.qtype} key field`);
    if (spec.key === "single") choiceList(key.correct, nOpt, "key.correct", 1, 1);
    if (spec.key === "multi") choiceList(key.correct, nOpt, "key.correct", 1, nOpt);
    if (spec.key === "two") choiceList(key.correct, nOpt, "key.correct", 2, 2);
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
      if (prov.pyq !== undefined && prov.pyq !== null && (!isObj(prov.pyq) || !isStr(prov.pyq.exam) || !isInt(prov.pyq.year, 1950, 2100))) err("provenance", "provenance.pyq", "pyq is null or { exam, year } (metadata only: never the paper's wording)");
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
  TR_STATUSES, TR_SHIP, SOURCE_KINDS, FIG_KINDS, QC_OPTIONS, BANK_RULES, QTYPES, ITEM_KEYS, CONTENT_KEYS,
  choiceKind, katex, checkTex, parseNumber, fingerprint, readSyllabus, mintId, validateItem, parseMatchOption,
};
