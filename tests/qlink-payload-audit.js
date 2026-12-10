#!/usr/bin/env node
/*
 * Tester audit of the question-link payloads (content-dist/q/<id>.json),
 * independent of tests/question-link-test.js:
 *  - every file maps to a source item in content/<bank>/*.jsonl that is
 *    origin "pyq", not dropped, not key_disputed, no validUntil, no
 *    optionMarks, not in a set, qtype mcq-single / statement-count / match-list;
 *  - no text of the item's explanation, hint, why (or the correct option
 *    marked as such) appears anywhere in the file, except the teaser (the
 *    explanation's first words, at most 140 characters, under half of it;
 *    landing release 2026-11-29); only allowed fields (answer and keySource
 *    since 2026-11-27, topic and teaser since 2026-11-29, tr since 2026-12-07);
 *  - no option marks itself as the right one (a tick, a star, "(correct)");
 *  - tr (r28): each language is a reviewed translation at the item's rev, with
 *    only stem, options, statements, listI, listII and teaser, copied exactly
 *    from it (options in the English order, so answer names the same option);
 *    its teaser is the same short start of its own explanation, and no text of
 *    its explanation, hint or why, nor a marked option, appears;
 *  - stem and options equal the shipped chunk's (same order), for every file;
 *  - eligible source items missing a file are listed;
 *  - prints counts and one sample ID per fallback category for the browser probe.
 *   node tests/qlink-payload-audit.js
 */
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const QDIR = path.join(ROOT, "content-dist", "q");
let fail = 0;
const bad = (msg, x) => { fail++; console.log("FAIL " + msg + (x !== undefined ? " " + JSON.stringify(x).slice(0, 300) : "")); };

// Source items.
const items = new Map();   // full id -> item
for (const bank of fs.readdirSync(path.join(ROOT, "content"))) {
  const d = path.join(ROOT, "content", bank);
  if (!fs.statSync(d).isDirectory() || bank.startsWith("_")) continue;
  for (const f of fs.readdirSync(d).filter(f => f.endsWith(".jsonl") && f !== "history.jsonl")) {
    for (const line of fs.readFileSync(path.join(d, f), "utf8").split("\n")) {
      if (!line.trim()) continue;
      let it; try { it = JSON.parse(line); } catch (_) { continue; }
      if (it && it.id) items.set(it.id, Object.assign(it, { _file: bank + "/" + f }));
    }
  }
}

// Shipped chunks: id -> { stem, options } via each pack manifest.
const shipped = new Map();
for (const p of fs.readdirSync(path.join(ROOT, "packs"))) {
  const mf = path.join(ROOT, "packs", p, "manifest.json");
  if (!fs.existsSync(mf)) continue;
  const m = JSON.parse(fs.readFileSync(mf, "utf8"));
  if (!Array.isArray(m.chunks)) continue;
  for (const c of m.chunks) {
    const file = path.join(ROOT, "content-dist", c.file);
    if (!fs.existsSync(file)) continue;
    const ch = JSON.parse(fs.readFileSync(file, "utf8"));
    for (const r of ch.questions || []) {
      const e = shipped.get(r.id) || { packs: new Set() };
      e.stem = ch.strings[r.q]; e.options = (r.o || []).map(i => ch.strings[i]); e.c = r.c; e.packs.add(p);
      shipped.set(r.id, e);
    }
  }
}

// toughness and levels since r18 (2026-12-10): the practice floor's inputs, checked against the item below.
// tr since 2026-12-07 (tester B3: the landing in Marathi): { <lang>: { stem, options, statements..., teaser } },
// checked per language below (r28: the audit failed every file that had it).
const ALLOWED = new Set(["format", "kind", "id", "bank", "rev", "packs", "qtype", "stem", "options", "statements", "listI", "listII", "math", "fig", "pyq", "answer", "keySource", "topic", "teaser", "toughness", "levels", "tr"]);
const TR_ALLOWED = new Set(["stem", "options", "statements", "listI", "listII", "teaser"]);
const TR_SHIP = require(path.join(ROOT, "tools", "content-schema.js")).TR_SHIP;
// An option that marks itself as the right one (a tick, a star, "(correct)", "(बरोबर)", "(सही)").
const MARKED = /[✓✔✅]|^\s*\*|\*\s*$|\((correct|right|ans(wer)?|बरोबर|योग्य|सही|उत्तर)\)/i;
// The teaser rule (tools/build-content.js teaserOf): at most 140 characters, under half of the explanation, its start.
function teaserBad(teaser, explanation) {
  const ex = String(explanation || "").replace(/\s+/g, " ").trim();
  return typeof teaser !== "string" || teaser.length > 140 || !ex.startsWith(teaser) || teaser.length > ex.length / 2;
}
// The strings that would give the answer away before answering: an explanation, hint or why of the
// content, other than a text the student sees anyway.
function secretsOf(c) {
  const visible = new Set([c.stem].concat(c.options || [], c.statements || [], c.listI || [], c.listII || []));
  return [c.explanation, c.hint].concat(Array.isArray(c.why) ? c.why : []).filter(s => typeof s === "string" && s.trim().length > 12 && !visible.has(s));
}
const QT = ["mcq-single", "statement-count", "match-list"];
const files = fs.readdirSync(QDIR).filter(f => f.endsWith(".json"));
const byQt = {}, byPack = {}, byExam = {};
const samples = {};
const fileIds = new Set();
for (const f of files) {
  const text = fs.readFileSync(path.join(QDIR, f), "utf8");
  const j = JSON.parse(text);
  fileIds.add(j.id);
  const it = items.get(j.id);
  if (!it) { bad("no source item for " + f); continue; }
  for (const k of Object.keys(j)) if (!ALLOWED.has(k)) bad(f + ": unexpected field " + k);
  if (j.pyq) for (const k of Object.keys(j.pyq)) if (!["exam", "year", "paper", "n", "shift", "section"].includes(k)) bad(f + ": unexpected pyq field " + k);
  const pq = it.provenance && it.provenance.pyq;
  if (it.origin !== "pyq" || !pq) bad(f + ": not a past paper");
  else {
    if (pq.dropped === true) bad(f + ": dropped");
    if (pq.key_disputed) bad(f + ": key disputed");
    if (it.provenance.validUntil) bad(f + ": validUntil");
    if (Array.isArray(pq.optionMarks)) bad(f + ": optionMarks");
  }
  if (it.set) bad(f + ": in a set");
  if (!QT.includes(it.qtype)) bad(f + ": qtype " + it.qtype);
  if (it.review && it.review.status && !/approved/.test(it.review.status)) bad(f + ": review status " + it.review.status);
  const c = (it.content && it.content.en) || {};
  // Every string in the payload is one of the item's visible fields (stem, options, statements, lists), copied exactly.
  for (const f of ["stem", "options", "statements", "listI", "listII"]) {
    if (JSON.stringify(j[f]) !== JSON.stringify(c[f])) bad(f + ": field " + f + " differs from the source item's visible text");
  }
  for (const s of secretsOf(c)) if (text.includes(JSON.stringify(s).slice(1, -1))) bad(f + ": whole explanation/hint/why string present");
  if (/"(correct|key|explanation|hint|why|statementsTrue|match|answers|key_source)"\s*:/.test(text)) bad(f + ": key-like field");
  // The answer is the key's one option (since 2026-11-27); the teaser only the explanation's opening words.
  if (!Number.isInteger(j.answer) || !it.key || !Array.isArray(it.key.correct) || it.key.correct.length !== 1) bad(f + ": answer missing or the key isn't one option");
  if (!["official", "provisional", "solved"].includes(j.keySource)) bad(f + ": keySource " + j.keySource);
  if (j.topic !== (it.syllabus && it.syllabus.topic)) bad(f + ": topic differs from the item's");
  if (j.toughness !== (it.difficulty && it.difficulty.toughness)) bad(f + ": toughness missing or differs from the item's", j.toughness);
  if (!j.levels || JSON.stringify(Object.keys(j.levels).sort()) !== JSON.stringify([...j.packs].sort()) || j.packs.some(p => j.levels[p] !== (it.packs[p] && it.packs[p].level))) bad(f + ": levels don't match the item's levels in its packs", j.levels);
  if (j.teaser !== undefined && teaserBad(j.teaser, c.explanation)) bad(f + ": teaser isn't a short start of the explanation", String(j.teaser).slice(0, 60));
  if (/\b(answer|ans)\s*[:\-(]\s*\(?[a-d1-4]\)?/i.test(j.stem + " " + j.options.join(" "))) bad(f + ": answer-like text in stem/options", j.stem.slice(0, 80));
  if (j.options.some(o => MARKED.test(String(o)))) bad(f + ": an option marked as the right one", j.options);
  // tr: each language a reviewed translation of this rev, its visible fields copied exactly (options
  // in the English order, so "answer" names the same option), its teaser the same short start of its
  // own explanation, and nothing of its explanation, hint or why, nor a marked option.
  if (j.tr !== undefined) {
    if (!j.tr || typeof j.tr !== "object" || Array.isArray(j.tr) || !Object.keys(j.tr).length) bad(f + ": tr isn't an object of languages", j.tr);
    else for (const lang of Object.keys(j.tr)) {
      const t = j.tr[lang], m = it.content && it.content[lang];
      const at = f + ": tr." + lang;
      if (lang === "en" || !m) { bad(at + ": no such translation in the source item"); continue; }
      if (!m.tr || !TR_SHIP.includes(m.tr.status) || m.tr.rev !== it.rev) bad(at + ": the source translation isn't reviewed at this rev", m.tr);
      if (!t || typeof t !== "object") { bad(at + ": not an object"); continue; }
      for (const k of Object.keys(t)) if (!TR_ALLOWED.has(k)) bad(at + ": unexpected field " + k);
      for (const k of ["stem", "options", "statements", "listI", "listII"]) {
        if (JSON.stringify(t[k]) !== JSON.stringify(m[k])) bad(at + ": field " + k + " differs from the source translation's visible text");
        if ((j[k] === undefined) !== (t[k] === undefined)) bad(at + ": field " + k + " is in one of the English and the translation only");
      }
      if (!Array.isArray(t.options) || t.options.length !== 4 || new Set(t.options).size !== 4 || t.options.some(o => !String(o).trim())) bad(at + ": options not 4 distinct non-empty", t.options);
      else if (t.options.some(o => MARKED.test(String(o)))) bad(at + ": an option marked as the right one", t.options);
      if (typeof t.stem !== "string" || !t.stem.trim()) bad(at + ": no stem");
      else if (/\b(answer|ans)\s*[:\-(]\s*\(?[a-d1-4]\)?|उत्तर\s*[:\-]\s*\(?[a-d1-4१-४अ-ड]\)?/i.test(t.stem + " " + (t.options || []).join(" "))) bad(at + ": answer-like text in stem/options", t.stem.slice(0, 80));
      if (t.teaser !== undefined && teaserBad(t.teaser, m.explanation)) bad(at + ": teaser isn't a short start of its explanation", String(t.teaser).slice(0, 60));
      for (const s of secretsOf(m)) if (text.includes(JSON.stringify(s).slice(1, -1))) bad(at + ": whole explanation/hint/why string present");
    }
  }
  const sh = shipped.get(j.id);
  if (!sh) bad(f + ": not in any shipped chunk");
  else {
    if (sh.stem !== j.stem) bad(f + ": stem differs from chunk");
    if (JSON.stringify(sh.options) !== JSON.stringify(j.options)) bad(f + ": options differ from chunk (order?)");
    const jp = [...j.packs].sort().join(","), cp = Object.keys(it.packs || {}).filter(p => sh.packs.has(p)).sort().join(",");
    if (jp !== cp) bad(f + ": packs " + jp + " vs item packs shipped " + cp);
  }
  if (new Set(j.options).size !== 4 || j.options.some(o => !String(o).trim())) bad(f + ": options not 4 distinct non-empty");
  if (/undefined|NaN|\[object Object\]/.test(text)) bad(f + ": undefined/NaN/[object Object]");
  byQt[j.qtype] = (byQt[j.qtype] || 0) + 1;
  for (const p of j.packs) byPack[p] = (byPack[p] || 0) + 1;
  byExam[j.pyq.exam] = (byExam[j.pyq.exam] || 0) + 1;
  const sk = "ok:" + j.qtype + ":" + j.packs.join("+");
  if (!samples[sk]) samples[sk] = f.replace(".json", "");
}

// Eligible but no file; and samples of each exclusion category.
const short = (id) => id.slice(id.indexOf(":") + 1);
let missing = [];
for (const [id, it] of items) {
  const pq = it.provenance && it.provenance.pyq;
  const sh = shipped.get(id);
  let cat = null;
  if (!sh) cat = it.origin === "pyq" ? "pyq-not-shipped" : null;
  else if (it.origin !== "pyq") cat = "original";
  else if (pq && pq.dropped === true) cat = "dropped";
  else if (pq && pq.key_disputed) cat = "disputed";
  else if (it.provenance.validUntil) cat = "outdated";
  else if (pq && Array.isArray(pq.optionMarks)) cat = "graded";
  else if (it.set) cat = "set";
  else if (!QT.includes(it.qtype)) cat = "qtype-" + it.qtype;
  if (cat) { if (!samples[cat]) samples[cat] = short(id) + " (" + [...(sh ? sh.packs : [])].join("+") + ")"; continue; }
  if (sh && it.origin === "pyq" && !fileIds.has(id)) missing.push(id);
}
console.log("files:", files.length);
console.log("by qtype:", JSON.stringify(byQt));
console.log("by pack:", JSON.stringify(byPack));
console.log("by exam:", JSON.stringify(byExam));
console.log("eligible shipped past-paper items with no file:", missing.length, missing.slice(0, 10));
console.log("samples:", JSON.stringify(samples, null, 1));
console.log(fail ? fail + " FAILED" : "all checks passed");
process.exit(fail ? 1 : 0);
