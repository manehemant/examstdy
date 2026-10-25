#!/usr/bin/env node
/*
 * Content re-audit 5 (2026-10-26): draw the review sample in the format of
 * tests/audit-sample.js (so its blind / grade / review commands work).
 *
 *   node tests/audit-reaudit5-sample.js --seed 20261026 --min 20 \
 *        --changes reports/content/2026-10-26-reaudit5.changes.json --out FILE
 *
 * 1. Stratified: every section x topic x difficulty cell gets min(MIN, size)
 *    items (mulberry32 Fisher-Yates over the sorted ids).
 * 2. Change audit: for every fix family of changed or re-tagged items, all of
 *    them up to CAP (200), else a seeded draw of 200.
 * Read-only over data/.
 */
const fs = require("fs");
const { loadAll, rng } = require("./audit-lib");
const argv = process.argv.slice(2);
const opt = (k, d) => (argv.includes("--" + k) ? argv[argv.indexOf("--" + k) + 1] : d);
const seed = +opt("seed", 20261026), MIN = +opt("min", 20), CAP = +opt("cap", 200), outF = opt("out");
const C = JSON.parse(fs.readFileSync(opt("changes"), "utf8")).items;
const d = loadAll();
const r = rng(seed);
const shuffle = (ids) => { ids = ids.slice().sort(); for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; } return ids; };
const cells = {};
for (const s of Object.keys(d)) for (const q of d[s]) (cells[s + "|" + q.topic + "|" + q.difficulty] = cells[s + "|" + q.topic + "|" + q.difficulty] || []).push(q.id);
const keys = Object.keys(cells).sort();
const picked = [], have = new Set();
for (const k of keys) for (const id of shuffle(cells[k]).slice(0, Math.min(MIN, cells[k].length))) { picked.push({ id, cell: k, part: "strat" }); have.add(id); }
const groups = {};
for (const [id, v] of Object.entries(C)) if (v.st !== "unchanged") { const g = v.st + ":" + v.fam; (groups[g] = groups[g] || []).push(id); }
const focus = {};
for (const g of Object.keys(groups).sort()) {
  const ids = groups[g]; const take = ids.length <= CAP ? ids.slice().sort() : shuffle(ids).slice(0, CAP);
  focus[g] = { size: ids.length, drawn: take.length, alsoInStrat: take.filter(id => have.has(id)).length };
  for (const id of take) if (!have.has(id)) { picked.push({ id, cell: "focus:" + g, part: "focus" }); have.add(id); }
}
for (const it of picked) { const v = C[it.id]; it.st = v.st; if (v.fam) it.fam = v.fam; }
const sample = { seed, total: picked.length, method: `stratified by section x topic x difficulty, min(${MIN}, size) per cell, plus a change audit (every changed or re-tagged item of each fix family up to ${CAP}, else a seeded draw of ${CAP}); mulberry32 Fisher-Yates over sorted ids`,
  cells: Object.fromEntries(keys.map(k => [k, { size: cells[k].length, drawn: Math.min(MIN, cells[k].length) }])), focus, items: picked };
fs.writeFileSync(outF, JSON.stringify(sample, null, 1));
console.log("drew", picked.length, "items (", picked.filter(i => i.part === "strat").length, "stratified,", picked.filter(i => i.part === "focus").length, "focus ), seed", seed, "cells", keys.length);
console.log(JSON.stringify(focus, null, 1));
