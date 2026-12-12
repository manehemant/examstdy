#!/usr/bin/env node
// Adds content.mr to English-medium-only items: the translator's `mr` (english-medium.translations.jsonl),
// replaced by the independent reviewer's `mr` on "fix", written as reviewed only when the review is pass/fix.
// keep-english rows and flagged rows are left without Marathi.
// usage: node apply-english-medium.js <repo> [--dry-run] [--translations <file>] [--review <file>] [--class <class>]
//   defaults: the first round (english-medium.translations.jsonl / .review.jsonl, class "translate").
//   The keep-english round (instruction lines translated, English puzzle text kept) passes its own two files and --class keep-english.
"use strict";
const fs = require("fs"), path = require("path");
const argv = process.argv.slice(2);
const opt = (name, dflt) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : dflt; };
const [repo] = argv.filter((a, i) => !a.startsWith("--") && !(i > 0 && ["--translations", "--review", "--class"].includes(argv[i - 1])));
const dry = argv.includes("--dry-run");
const CLASS = opt("--class", "translate");
const V = path.join(repo, "reports/content/marathi-l10n/verdicts");
const read = f => fs.readFileSync(f, "utf8").split(/\r?\n/).filter(l => l.trim()).map(l => JSON.parse(l));
const tr = read(path.join(V, opt("--translations", "english-medium.translations.jsonl")));
const rv = new Map(read(path.join(V, opt("--review", "english-medium.review.jsonl"))).map(r => [r.id, r]));
const py = v => v === null || typeof v !== "object" ? JSON.stringify(v) : Array.isArray(v) ? "[" + v.map(py).join(", ") + "]" : "{" + Object.entries(v).map(([k, x]) => JSON.stringify(k) + ": " + py(x)).join(", ") + "}";
const files = new Map();
const out = { added: 0, keep: 0, flagged: [], refused: [] };
for (const t of tr) {
  const r = rv.get(t.id);
  if (!r) { out.refused.push(t.id + ": no review row"); continue; }
  if (r.verdict === "flag") { out.flagged.push(t.id + ": " + r.note); continue; }
  if (t.class !== CLASS) { out.keep++; continue; }
  const mr = r.verdict === "fix" ? r.mr : t.mr;
  const bank = t.id.split(":")[0];
  for (const f of fs.readdirSync(path.join(repo, "content", bank)).filter(f => f.endsWith(".jsonl"))) {
    const p = path.join(repo, "content", bank, f);
    if (!files.has(p)) files.set(p, fs.readFileSync(p, "utf8").split("\n"));
    const lines = files.get(p);
    const i = lines.findIndex(l => l.includes('"' + t.id + '"') && JSON.parse(l).id === t.id);
    if (i < 0) continue;
    const it = JSON.parse(lines[i]), en = it.content.en;
    const bad = Object.keys(en).filter(k => en[k] !== "" && en[k] != null && !(k in mr))
      .concat(Object.keys(mr).filter(k => !(k in en)))
      .concat(Object.keys(en).filter(k => Array.isArray(en[k]) && (!Array.isArray(mr[k]) || mr[k].length !== en[k].length)));
    if (bad.length || it.content.mr) { out.refused.push(t.id + ": shape " + bad.join(",") + (it.content.mr ? " (already has mr)" : "")); break; }
    it.content.mr = { ...mr, tr: { status: "reviewed", rev: it.rev } };
    lines[i] = lines[i].startsWith('{"id": ') ? py(it) : JSON.stringify(it);
    out.added++;
    break;
  }
}
if (!dry) for (const [p, lines] of files) fs.writeFileSync(p, lines.join("\n"));
console.log(JSON.stringify(out, null, 1));
process.exit(out.refused.length ? 1 : 0);
