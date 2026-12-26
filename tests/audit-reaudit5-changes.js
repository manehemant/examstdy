#!/usr/bin/env node
/*
 * Content re-audit 5 (2026-10-26): change map of the working-tree bank
 * (data/v4) against a committed baseline bank (read with `git show`, nothing is
 * written outside reports/). Each current item is unchanged, retag (same id,
 * topic/difficulty changed) or changed (new id). Changed items are paired with
 * the baseline item they replace through renames.json (or by position), and
 * given a fix family. Retired = baseline ids that are gone and not renamed.
 * Read-only.
 *
 *   node tests/audit-reaudit5-changes.js [--base REV] [--out FILE]
 *
 * --base defaults to HEAD. Re-audit 5 used the pre-round-4 bank: the round-4
 * bank was committed as 36850dd during the audit, so reproduce with
 * --base 59f6c43 (same data/v4 as 286eaf6).
 */
const fs = require("fs"), path = require("path"), cp = require("child_process");
const { loadSection, ROOT } = require("./audit-lib");
const argv = process.argv.slice(2);
const outF = argv.includes("--out") ? argv[argv.indexOf("--out") + 1] : null;
const BASE = argv.includes("--base") ? argv[argv.indexOf("--base") + 1] : "HEAD";
function gitJson(rel) { return JSON.parse(cp.execSync("git show " + BASE + ":" + rel, { cwd: ROOT, maxBuffer: 1 << 30 }).toString()); }
function decode(raw, section) {
  const S = raw.strings, P = raw.passages;
  return raw.questions.map((r, i) => ({ idx: i, section, id: r.id, topic: r.t, difficulty: r.d || "(none)", question: S[r.q], options: (r.o || []).map(k => S[k]), correct: r.c, answers: r.a, passage: r.p !== undefined ? P[r.p] : undefined, fig: r.fig, explanation: S[r.e] }));
}
const REN = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "legacy", "renames.json"), "utf8")).ids;
const RET = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, "data", "legacy", "retired-v4.json"), "utf8")).ids || []);
function family(q, b) {
  const p = q.passage || "", bp = (b && b.passage) || "";
  if (q.section === "reading") {
    if (/Susan B\. Anthony/.test(p)) return "R.anthony";
    if (/^Text 1/.test(p)) return "R.crosstext-blooms";
    if (/guessed what the answer would be/.test(q.options.join("|")) || (b && /had already guessed the answer/.test(bp))) return "R.shapeB-guessed";
    if (b && /later, not yet/.test(bp) && !/later, not yet/.test(p)) return "R.shapeB-laugh-later";
    if (/stood still a little longer before moving on|let out a slow breath and went on with the day/.test(p)) return "R.shapeB-wistful-closing";
    return "R.other";
  }
  if (q.section === "writing") {
    if (/to take at least a week/.test(p)) return "W.week-frame";
    if (/the weather rarely cooperated/.test(p)) return "W.weather-outdoor";
    return "W.other";
  }
  if (/music service/.test(q.question)) return "M.library-percent";
  if (q.fig && q.fig.type === "scatter") return "M.scatter-new";
  return "M.other";
}
const items = {}, summary = {}, retired = [];
for (const section of ["reading", "writing", "math"]) {
  const old = decode(gitJson("data/v4/" + section + ".json"), section), cur = loadSection(section);
  const om = new Map(old.map(q => [q.id, q])), cm = new Map(cur.map(q => [q.id, q]));
  const inv = {};
  for (const q of old) if (!cm.has(q.id)) { if (REN[q.id] && cm.has(REN[q.id])) inv[REN[q.id]] = q.id; else retired.push({ id: q.id, section, inRetiredList: RET.has(q.id) }); }
  for (const q of cur) {
    const p = om.get(q.id); let st, from = null;
    if (p) st = (p.topic !== q.topic || p.difficulty !== q.difficulty) ? "retag" : "unchanged";
    else { st = "changed"; from = inv[q.id] || (old[q.idx] && !cm.has(old[q.idx].id) ? old[q.idx].id : null); }
    const v = { st, section, topic: q.topic, d: q.difficulty };
    if (st === "changed") { v.fam = family(q, from ? om.get(from) : null); if (from) { v.from = from; if (!inv[q.id]) v.pairedBy = "position"; } else v.fam += "(new)"; }
    if (st === "retag") { v.was = p.topic + "/" + p.difficulty; v.fam = "retag"; }
    items[q.id] = v;
    const k = section + " " + st + (v.fam ? " " + v.fam : "");
    summary[k] = (summary[k] || 0) + 1;
  }
}
{ const used = new Set(Object.values(items).map(v => v.from).filter(Boolean)); for (let i = retired.length - 1; i >= 0; i--) if (used.has(retired[i].id)) retired.splice(i, 1); }
console.log("baseline", BASE);
for (const [k, n] of Object.entries(summary).sort()) console.log(String(n).padStart(6), k);
console.log("retired (baseline ids gone, not renamed):", retired.length, "in retired-v4.json:", retired.filter(r => r.inRetiredList).length);
console.log(retired.map(r => r.id).join(" "));
if (outF) fs.writeFileSync(outF, JSON.stringify({ note: "re-audit 5 change tags vs git " + BASE + " data/v4: st = unchanged | retag | changed; fam = fix family; from = baseline id replaced", base: BASE, retired, items }));
