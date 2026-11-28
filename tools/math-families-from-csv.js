#!/usr/bin/env node
/*
 * tools/math-families.json from the SAT Math quality audit's family table
 * (reports/content/2026-11-20-math-quality-audit.families.csv): per family
 * (topic|hint) its verdict, skill, domain and toughness (1 below SAT level,
 * 2 SAT easy, 3 SAT medium, 4 SAT medium-hard, 5 SAT hard; one number, or one
 * per stored difficulty, "easy:1 medium:2 hard:3"). build-bank.js
 * mathQualityPass reads the JSON (retire, retag, explanation methods).
 *   node tools/math-families-from-csv.js
 */
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const SRC = path.join(ROOT, "reports", "content", "2026-11-20-math-quality-audit.families.csv");
function parseCsv(text) {
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; continue; }
    if (ch === '"') q = true; else if (ch === ",") { row.push(cell); cell = ""; } else if (ch === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; } else if (ch !== "\r") cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
const [head, ...body] = parseCsv(fs.readFileSync(SRC, "utf8")).filter(r => r.length > 1);
const out = {};
for (const r of body) {
  const o = Object.fromEntries(head.map((h, i) => [h, r[i]]));
  const t = String(o.my_toughness).trim();
  const toughness = /^\d$/.test(t) ? Number(t) : Object.fromEntries(t.split(/\s+/).map(x => x.split(":")).map(([d, v]) => [d, Number(v)]));
  out[o.family] = { verdict: o.verdict, skill: o.skill, domain: o.domain, toughness, keep: Number(o.keep_after) || 0 };
}
fs.writeFileSync(path.join(ROOT, "tools", "math-families.json"), JSON.stringify({ format: 1, source: "reports/content/2026-11-20-math-quality-audit.families.csv", families: out }, null, 1) + "\n");
console.log("tools/math-families.json: " + Object.keys(out).length + " families");
