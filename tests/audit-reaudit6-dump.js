#!/usr/bin/env node
/*
 * Content re-audit 6 (2026-10-26): dump every item changed by bank fix round 5
 * next to its HEAD version, so the newly drawn wrong choices can be read.
 * Read-only over data/ (HEAD is read with `git show`).
 *
 *   node tests/audit-reaudit6-dump.js [--base REV] [--out DIR]
 *
 * Writes DIR/changed-reading.txt, changed-writing.txt and changed.json
 * (default DIR reports/content/ra6-work).
 */
const fs = require("fs");
const path = require("path");
const cp = require("child_process");
const { loadAll, ROOT } = require("./audit-lib");

const argv = process.argv.slice(2);
const BASE = argv.includes("--base") ? argv[argv.indexOf("--base") + 1] : "HEAD";
const OUT = argv.includes("--out") ? argv[argv.indexOf("--out") + 1] : path.join(ROOT, "reports", "content", "ra6-work");
fs.mkdirSync(OUT, { recursive: true });

function decode(raw, section) {
  const S = raw.strings, P = raw.passages;
  return raw.questions.map((r) => {
    const q = { id: r.id, section, topic: r.t, difficulty: r.d || "(none)", question: S[r.q], explanation: S[r.e] };
    if (Array.isArray(r.a)) { q.spr = true; q.answers = r.a; }
    else { q.options = (r.o || []).map(k => S[k]); q.correct = r.c; }
    if (r.p !== undefined) q.passage = P[r.p];
    if (r.k !== undefined) { const kit = (raw.kits || [])[r.k]; if (kit) { q.hint = raw.codes[kit[0]]; q.why = kit.slice(1).map(c => raw.codes[c]); } }
    return q;
  });
}
const base = {};
for (const s of ["reading", "writing", "math"]) {
  const raw = JSON.parse(cp.execSync("git show " + BASE + ":data/v4/" + s + ".json", { cwd: ROOT, maxBuffer: 1 << 30 }).toString());
  for (const q of decode(raw, s)) base[q.id] = q;
}
const cur = loadAll();
const byId = {};
for (const s of ["reading", "writing", "math"]) for (const q of cur[s]) byId[q.id] = q;

const ids = JSON.parse(fs.readFileSync(path.join(ROOT, "reports", "content", "2026-10-26-bank-fix-round5.ids.json"), "utf8"));
const list = [];
for (const [fam, arr] of Object.entries(ids.reading_shapeB_detail)) for (const e of arr) list.push({ fam: "R." + fam, id: e.id, from: e.from });
for (const k of ["writing_its", "writing_factory"]) for (const e of ids[k]) list.push(typeof e === "string" ? { fam: k, id: e } : { fam: k, id: e.id, from: e.from });

const fmt = (q, old) => {
  const L = [];
  L.push(q.passage || "");
  L.push("Q: " + q.question);
  q.options.forEach((o, i) => {
    const isNew = old && !old.options.includes(o);
    L.push("  " + "ABCD"[i] + (i === q.correct ? "*" : " ") + (isNew ? "+" : " ") + o + (q.why && q.why[i] ? "   [why: " + q.why[i] + "]" : ""));
  });
  if (old) L.push("  dropped: " + old.options.filter(o => !q.options.includes(o)).join(" | "));
  L.push("E: " + q.explanation);
  if (q.hint) L.push("H: " + q.hint);
  return L.join("\n");
};
const out = { reading: [], writing: [] };
const json = [];
for (const e of list) {
  const q = byId[e.id], old = e.from ? base[e.from] : null;
  if (!q) { console.log("MISSING", e.id); continue; }
  const rec = { fam: e.fam, id: q.id, from: e.from || null, d: q.difficulty, topic: q.topic, passage: q.passage, question: q.question, options: q.options, correct: q.correct, why: q.why, explanation: q.explanation,
    oldOptions: old ? old.options : null, oldCorrect: old ? old.correct : null, newChoices: old ? q.options.filter(o => !old.options.includes(o)) : null,
    passageSame: old ? old.passage === q.passage : null, keySame: old ? old.options[old.correct] === q.options[q.correct] : null, keyPosSame: old ? old.correct === q.correct : null };
  json.push(rec);
  out[q.section].push("### " + e.fam + "  " + q.id + (e.from ? " (from " + e.from + ")" : "") + "  " + q.topic + "/" + q.difficulty + "\n" + fmt(q, old));
}
fs.writeFileSync(path.join(OUT, "changed-reading.txt"), out.reading.join("\n\n") + "\n");
fs.writeFileSync(path.join(OUT, "changed-writing.txt"), out.writing.join("\n\n") + "\n");
fs.writeFileSync(path.join(OUT, "changed.json"), JSON.stringify(json, null, 1));
console.log("dumped", json.length, "items; passage changed:", json.filter(r => r.passageSame === false).length, "key changed:", json.filter(r => r.keySame === false).length, "key position changed:", json.filter(r => r.keyPosSame === false).length);
