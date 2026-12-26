#!/usr/bin/env node
/*
 * Content re-audit 4 (2026-10-27): tag every item in data/v4 as unchanged,
 * retag (same content, topic/difficulty changed) or changed (new id: new or
 * edited content) against a baseline copy of the previously audited bank, and
 * give each changed or re-tagged item a content family (the fix stream that
 * made it). Read-only.
 *
 *   node tests/audit-reaudit4-changes.js --base DIR --out FILE
 *
 * DIR holds reading.json, writing.json and math.json of the baseline (here the
 * 2026-10-26 re-audit 3 bank). Changed items are paired with the baseline item
 * they replace by renames.json, else by position (the build keeps order).
 */
const fs = require("fs"), path = require("path");
const { loadSection, ROOT } = require("./audit-lib");
const argv = process.argv.slice(2);
const opt = (k, d) => (argv.includes("--" + k) ? argv[argv.indexOf("--" + k) + 1] : d);
const BASE = opt("base"), outF = opt("out");
function loadDir(dir, section) {
  const raw = JSON.parse(fs.readFileSync(path.join(dir, section + ".json"), "utf8")); const S = raw.strings, P = raw.passages;
  return raw.questions.map((r, i) => ({ idx: i, id: r.id, topic: r.t, difficulty: r.d || "(none)", question: S[r.q], options: (r.o || []).map(k => S[k]), correct: r.c, answers: r.a, passage: r.p !== undefined ? P[r.p] : undefined, fig: r.fig }));
}
const REN = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "legacy", "renames.json"), "utf8")).ids;
const NEG = new Set("obstinate superfluous arduous impulsive callous pretentious monotonous frivolous trivial tedious duplicitous belligerent erratic abrasive lethargic".split(" "));
function family(q) {
  const p = q.passage || "", s = q.question, k = q.options ? q.options[q.correct] : "";
  if (q.section === "reading") {
    if (/^According to the passage, [A-Z][a-z]+$/.test(s)) return "R.shapeB-detail";
    if (/function of the \w+ sentence/.test(s)) return "R.study-function";
    if (/^Text 1/.test(p)) return "R.cross-text";
    if (/von Neumann|Susan B\. Anthony|bicycle/.test(p)) return "R.real-world-rewrite";
    if (/most logically completes/.test(s)) return "R.study-inference";
    if (/main idea/.test(s)) return "R.main-idea";
    if (/As used in the text/.test(s)) return "R.vocab";
    return "R.other";
  }
  if (q.section === "writing") {
    if (/logical and precise word/.test(s)) {
      if (NEG.has(k)) return /: /.test(p) && /manner made the meeting|Critics called|disappointingly/.test(p) ? "W.wc-neg-clue-frame" : "W.wc-neg-bound-frame";
      if (/described (him|her|the \w+) as ______/.test(p)) return "W.wc-pos-person-frame";
      if (/: /.test(p)) return "W.wc-pos-clue-frame";
      return "W.wc-other";
    }
    if (/places the modifier/.test(s)) return "W.structure-modifier";
    if (q.topic === "synthesis") return "W.synthesis";
    if (/logical transition/.test(s)) return "W.transitions";
    if (q.topic === "grammar") return "W.grammar";
    if (q.topic === "punctuation") return "W.punctuation";
    return "W." + q.topic;
  }
  if (/association/.test(s) && q.fig && q.fig.type === "scatter") return "M.scatter-assoc";
  if (/histogram/.test(s)) return "M.histogram";
  return "M." + q.topic;
}
const items = {}, summary = {};
for (const section of ["reading", "writing", "math"]) {
  const old = loadDir(BASE, section), cur = loadSection(section);
  const om = new Map(old.map(q => [q.id, q])), cm = new Set(cur.map(q => q.id));
  const inv = {}; for (const q of old) if (!cm.has(q.id) && REN[q.id] && cm.has(REN[q.id])) inv[REN[q.id]] = q.id;
  for (const q of cur) {
    const p = om.get(q.id); let st, from = null;
    if (p) st = (p.topic !== q.topic || p.difficulty !== q.difficulty) ? "retag" : "unchanged";
    else { st = "changed"; const b = inv[q.id] ? om.get(inv[q.id]) : (old[q.idx] && !cm.has(old[q.idx].id) ? old[q.idx] : null); from = b ? b.id : null; }
    const v = { st, topic: q.topic, d: q.difficulty };
    if (st !== "unchanged") v.fam = family(q);
    if (st === "retag") v.was = p.topic + "/" + p.difficulty;
    if (from) v.from = from;
    items[q.id] = v;
    const k = section + " " + st + (v.fam ? " " + v.fam : "");
    summary[k] = (summary[k] || 0) + 1;
  }
}
for (const [k, n] of Object.entries(summary).sort()) console.log(String(n).padStart(6), k);
if (outF) fs.writeFileSync(outF, JSON.stringify({ note: "re-audit 4 change tags: st = unchanged | retag | changed vs the 2026-10-26 re-audit 3 bank; fam = content family; from = baseline id replaced", items }));
