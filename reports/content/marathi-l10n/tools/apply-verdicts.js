#!/usr/bin/env node
// Applies reviewer verdicts (verdicts/<bank>__<file>.verdict.jsonl) to content/<bank>/<file>.jsonl:
// "fix" values replace content.mr fields; "pass" and "fix" set content.mr.tr to reviewed at the item's rev;
// "flag" leaves the draft alone. Only changed lines are rewritten (compact JSON, as tools/review.js writes).
// usage: node apply-verdicts.js <repo> <verdict file...> [--dry-run] [--sheets <dir>]
"use strict";
const fs = require("fs"), path = require("path");
const args = process.argv.slice(2);
const dry = args.includes("--dry-run");
const si = args.indexOf("--sheets"), sheets = si >= 0 ? args[si + 1] : null;
const [repo, ...files] = args.filter((a, i) => !a.startsWith("--") && !(si >= 0 && i === si + 1));
const DEV = /[ऀ-ॿ]/;
// Some lines were written by Python (", " and ": " separators): keep each line's own style so the diff is the change only.
const py = v => v === null || typeof v !== "object" ? JSON.stringify(v) : Array.isArray(v) ? "[" + v.map(py).join(", ") + "]" : "{" + Object.entries(v).map(([k, x]) => JSON.stringify(k) + ": " + py(x)).join(", ") + "}";
let bad = 0;
const total = { pass: 0, fix: 0, flag: 0, promoted: 0, already: 0 };
const flagged = [];
for (const vf of files) {
  const name = path.basename(vf).replace(".verdict.jsonl", "");
  const [bank, stem] = name.split("__");
  const cf = path.join(repo, "content", bank, stem + ".jsonl");
  const text = fs.readFileSync(cf, "utf8");
  const lines = text.split("\n");
  const byId = new Map();
  lines.forEach((l, i) => { if (l.trim()) byId.set(JSON.parse(l).id, i); });
  // resolutions.jsonl (next to the verdict files) overrides a reviewer's verdict for an id; its note carries the evidence.
  const resFile = path.join(path.dirname(vf), "resolutions.jsonl");
  const res = new Map(fs.existsSync(resFile) ? fs.readFileSync(resFile, "utf8").split(/\r?\n/).filter(l => l.trim()).map(l => { const r = JSON.parse(l); return [r.id, r]; }) : []);
  const verdicts = fs.readFileSync(vf, "utf8").split(/\r?\n/).filter(l => l.trim()).map(l => JSON.parse(l)).map(v => res.get(v.id) || v);
  const err = (m) => { bad++; console.error("  REFUSED " + name + ": " + m); };
  // Every item on the sheet needs exactly one verdict.
  if (sheets) {
    const want = fs.readFileSync(path.join(sheets, name + ".sheet.jsonl"), "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l).id);
    const got = verdicts.map(v => v.id);
    const missing = want.filter(id => !got.includes(id)), extra = got.filter(id => !want.includes(id));
    const dup = got.filter((id, i) => got.indexOf(id) !== i);
    if (missing.length || extra.length || dup.length) { err(`verdicts don't match the sheet: missing ${missing.join(",")} extra ${extra.join(",")} dup ${dup.join(",")}`); continue; }
  }
  let changed = 0;
  for (const v of verdicts) {
    if (!["pass", "fix", "flag"].includes(v.verdict)) { err(v.id + " unknown verdict " + v.verdict); continue; }
    total[v.verdict]++;
    if (!byId.has(v.id)) { err(v.id + " not in " + cf); continue; }
    if (v.verdict === "flag") { flagged.push({ id: v.id, file: path.relative(repo, cf).replace(/\\/g, "/"), note: v.note }); continue; }
    const li = byId.get(v.id), it = JSON.parse(lines[li]), m = it.content.mr, en = it.content.en;
    if (!m) { err(v.id + " has no content.mr"); continue; }
    if (v.verdict === "fix") {
      const fx = v.fix || {};
      if (!Object.keys(fx).length) { err(v.id + " fix with nothing to fix"); continue; }
      let ok = true;
      for (const [k, val] of Object.entries(fx)) {
        if (k === "tr" || !(k in en)) { err(`${v.id} fix field ${k} is not an English field`); ok = false; continue; }
        if (Array.isArray(en[k]) && (!Array.isArray(val) || val.length !== en[k].length)) { err(`${v.id} fix ${k}: needs an array of ${en[k].length}`); ok = false; continue; }
        if (typeof en[k] === "string" && typeof val !== "string") { err(`${v.id} fix ${k}: needs a string`); ok = false; continue; }
        // A JSON-escape slip turns \frac, \times, \right into control characters: refuse them outright.
        if ([].concat(val).some(s => typeof s === "string" && /[\t\f\x08\r\v]/.test(s))) { err(`${v.id} fix ${k}: control character (lost TeX backslash?)`); ok = false; continue; }
        // A dropped backslash leaves a bare TeX command name inside $...$ that the English writes as \name.
        const bare = [].concat(val).filter(s => typeof s === "string").flatMap(s => s.match(/\$[^$]*\$/g) || []).join(" ").match(/(?<![\\a-zA-Z])(frac|dfrac|times|pi|pm|left|right|sqrt|div|cdot|angle|triangle|circ|theta|text|le|ge|neq|overline)(?![a-zA-Z])/g);
        if (bare && bare.some(c => JSON.stringify(en[k]).includes("\\\\" + c))) { err(`${v.id} fix ${k}: bare TeX command ${bare.join(",")} (lost backslash?)`); ok = false; continue; }
        if (["explanation", "hint", "stem"].includes(k) && typeof val === "string" && val && !DEV.test(val) && DEV.test(m[k] || "")) { err(`${v.id} fix ${k}: the new text has no Marathi script`); ok = false; }
      }
      if (!ok) continue;
      Object.assign(m, fx);
    }
    // An item already reviewed is rewritten only when a fix changed its text (e.g. a later resolution).
    if (m.tr.status === "reviewed" && m.tr.rev === it.rev && JSON.stringify(it) === JSON.stringify(JSON.parse(lines[li]))) { total.already++; continue; }
    m.tr = { status: "reviewed", rev: it.rev };
    lines[li] = lines[li].startsWith('{"id": ') ? py(it) : JSON.stringify(it); changed++; total.promoted++;
  }
  if (changed && !dry) fs.writeFileSync(cf, lines.join("\n"));
  console.log(`${name}: ${verdicts.length} verdicts, ${changed} item(s) written${dry ? " (dry run)" : ""}`);
}
console.log(JSON.stringify(total));
if (flagged.length) console.log("flagged:\n" + flagged.map(f => `  ${f.id} (${f.file}): ${f.note}`).join("\n"));
process.exit(bad ? 1 : 0);
