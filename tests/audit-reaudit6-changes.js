#!/usr/bin/env node
/*
 * Content re-audit 6 (2026-10-26): change map of the bank (data/v4) against a
 * committed baseline (default 50ee7d1~1, the bank before fix round 6), with a
 * fix family and the list of fields that differ for every changed item.
 * Read-only over data/; writes only --out.
 *
 *   node tests/audit-reaudit6-changes.js [--base REV] [--out FILE]
 */
const fs = require("fs"), path = require("path"), cp = require("child_process");
const { loadSection, ROOT } = require("./audit-lib");
const argv = process.argv.slice(2);
const opt = (k, d) => (argv.includes("--" + k) ? argv[argv.indexOf("--" + k) + 1] : d);
const BASE = opt("base", "50ee7d1~1"), outF = opt("out", null);
function gitSection(section) {
  const raw = JSON.parse(cp.execSync("git show " + BASE + ":data/v4/" + section + ".json", { cwd: ROOT, maxBuffer: 1 << 30 }).toString());
  // decoded in memory with the same field mapping as audit-lib loadSection
  const S = raw.strings, P = raw.passages;
  return raw.questions.map((r, i) => {
    const q = { idx: i, section, id: r.id, topic: r.t, difficulty: r.d || "(none)", question: S[r.q], explanation: S[r.e] };
    if (Array.isArray(r.a)) { q.spr = true; q.answers = r.a; q.tol = r.tol; } else { q.options = (r.o || []).map(k => S[k]); q.correct = r.c; }
    if (r.p !== undefined) q.passage = P[r.p];
    if (r.fig !== undefined) q.fig = r.fig;
    if (r.k !== undefined) { const kit = (raw.kits || [])[r.k]; if (kit) { q.hint = raw.codes[kit[0]] || null; if (kit.length > 1) q.why = kit.slice(1).map(c => raw.codes[c]); } }
    return q;
  });
}
const REN = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "legacy", "renames.json"), "utf8")).ids;
const J = (x) => JSON.stringify(x === undefined ? null : x);
function family(q) {
  const p = q.passage || "", o = (q.options || []).join("|");
  if (q.section === "reading") {
    if (q.fig && /Average reading score/.test(J(q.fig))) return "R.score-title";
    if (/^According to the passage/.test(q.question)) return "R.shapeB-detail";
    return "R.other";
  }
  if (q.section === "writing") {
    if (/^The trip involved/.test(p) || /The trip involved/.test(o)) return "W.trip";
    if (/^The (dog|cat|bird|hamster) /.test(p) || /"The (dog|cat|bird|hamster) /.test(q.question)) return "W.its";
    if (/Rather than ______ the old factory/.test(p)) return "W.rather-than";
    return "W.other";
  }
  if (q.fig && q.fig.type === "scatter" && /trend shown by the line of best fit continues/.test(q.question)) return "M.scatter-extrapolation";
  return "M.other";
}
const items = {}, summary = {};
for (const section of ["reading", "writing", "math"]) {
  const old = gitSection(section), cur = loadSection(section);
  const om = new Map(old.map(q => [q.id, q])), cm = new Map(cur.map(q => [q.id, q]));
  const inv = {};
  for (const q of old) if (!cm.has(q.id) && REN[q.id] && cm.has(REN[q.id])) inv[REN[q.id]] = q.id;
  for (const q of cur) {
    const p = om.get(q.id);
    let st, from = null, b = null;
    if (p) st = (p.topic !== q.topic || p.difficulty !== q.difficulty) ? "retag" : "unchanged";
    else { st = "changed"; from = inv[q.id] || (old[q.idx] && !cm.has(old[q.idx].id) ? old[q.idx].id : null); b = from ? om.get(from) : null; }
    if (st === "unchanged") continue;
    const v = { st, section, topic: q.topic, d: q.difficulty };
    if (st === "retag") { v.was = p.topic + "/" + p.difficulty; v.fam = "retag"; }
    else {
      v.fam = family(q); v.from = from; v.pairedBy = inv[q.id] ? "renames" : "position";
      if (b) v.fields = ["question", "passage", "options", "correct", "answers", "explanation", "fig", "hint", "why", "topic", "difficulty"].filter(f => J(q[f]) !== J(b[f]));
      if (b && b.options && q.options) v.optChanges = q.options.map((o, i) => o === b.options[i] ? null : [b.options[i], o]).filter(Boolean);
    }
    items[q.id] = v;
    const k = section + " " + st + " " + v.fam + (v.fields ? " [" + v.fields.join(",") + "]" : "");
    summary[k] = (summary[k] || 0) + 1;
  }
}
console.log("baseline", BASE);
for (const [k, n] of Object.entries(summary).sort()) console.log(String(n).padStart(6), k);
if (outF) fs.writeFileSync(outF, JSON.stringify({ note: "re-audit 6 change map vs git " + BASE + " data/v4", base: BASE, items }, null, 0));
