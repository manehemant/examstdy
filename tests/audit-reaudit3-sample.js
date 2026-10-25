#!/usr/bin/env node
/*
 * Content re-audit 3 (2026-10-26): draw the review sample, in the same file
 * format as tests/audit-sample.js (so its blind / grade / review commands work).
 *
 *   node tests/audit-reaudit3-sample.js --seed 20261026 --min 20 \
 *        --gen reports/content/2026-10-26-reaudit3.generators.json --out FILE
 *
 * --gen: { items: { id: { g, st, topic, d, retag } } } where g is the build
 * stream that made the item ("legacy" if none) and st is new | renamed |
 * unchanged against the previously audited bank.
 *
 * 1. Stratified: every section x topic x difficulty cell gets min(MIN, size)
 *    items (mulberry32 Fisher-Yates over the sorted ids).
 * 2. Change audit: for every stream with new or renamed items, all of them if
 *    there are at most 200, else 200; legacy renamed items 200 per section
 *    (writing word choice and other writing separately); math renamed 60;
 *    100 writing, 50 reading and 50 math items that were only re-tagged.
 * Read-only over data/.
 */
const fs = require("fs");
const { loadAll, rng } = require("./audit-lib");
const argv = process.argv.slice(2);
const opt = (k, d) => (argv.includes("--" + k) ? argv[argv.indexOf("--" + k) + 1] : d);
const seed = +opt("seed", 20261026), MIN = +opt("min", 20), outF = opt("out");
const G = JSON.parse(fs.readFileSync(opt("gen"), "utf8")).items;
const d = loadAll();
const r = rng(seed);
const shuffle = (ids) => { ids = ids.slice().sort(); for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; } return ids; };

const cells = {};
for (const s of Object.keys(d)) for (const q of d[s]) (cells[s + "|" + q.topic + "|" + q.difficulty] = cells[s + "|" + q.topic + "|" + q.difficulty] || []).push(q.id);
const keys = Object.keys(cells).sort();
const picked = [], have = new Set();
for (const k of keys) for (const id of shuffle(cells[k]).slice(0, Math.min(MIN, cells[k].length))) { picked.push({ id, cell: k, part: "strat" }); have.add(id); }

const focus = {};
const add = (name, ids, cap) => { focus[name] = { ids, cap }; };
const all = Object.entries(G);
const streams = [...new Set(all.map(([, v]) => v.g))].filter(g => g !== "legacy").sort();
for (const g of streams) { const ids = all.filter(([, v]) => v.g === g && v.st !== "unchanged").map(([id]) => id); if (ids.length) add(g, ids, 200); }
add("legacy-renamed-reading", all.filter(([id, v]) => v.g === "legacy" && v.st === "renamed" && id[0] === "r").map(([id]) => id), 200);
add("legacy-renamed-writing-wordchoice", all.filter(([id, v]) => v.g === "legacy" && v.st === "renamed" && id[0] === "w" && v.topic === "word-choice").map(([id]) => id), 200);
add("legacy-renamed-writing-other", all.filter(([id, v]) => v.g === "legacy" && v.st === "renamed" && id[0] === "w" && v.topic !== "word-choice").map(([id]) => id), 200);
add("legacy-renamed-math", all.filter(([id, v]) => v.g === "legacy" && v.st === "renamed" && id[0] === "m").map(([id]) => id), 60);
for (const [s, n] of [["r", 50], ["w", 100], ["m", 50]]) add("retag-only-" + s, all.filter(([id, v]) => v.retag && id[0] === s).map(([id]) => id), n);
const focusDrawn = {};
for (const [name, f] of Object.entries(focus)) {
  const take = f.ids.length <= f.cap ? f.ids.slice().sort() : shuffle(f.ids).slice(0, f.cap);
  focusDrawn[name] = { size: f.ids.length, drawn: take.length, alsoInStrat: take.filter(id => have.has(id)).length };
  for (const id of take) if (!have.has(id)) { picked.push({ id, cell: "focus:" + name, part: "focus" }); have.add(id); }
}
for (const it of picked) { const v = G[it.id]; it.gen = v.g; it.st = v.st; if (v.retag) it.retag = true; }
const sample = { seed, total: picked.length, method: `stratified by section x topic x difficulty, min(${MIN}, size) per cell, plus a change audit (every new/renamed item of each stream up to 200, else 200; 200 legacy renamed per section/group; 60 math renamed; 200 re-tag-only); mulberry32 Fisher-Yates over sorted ids`,
  cells: Object.fromEntries(keys.map(k => [k, { size: cells[k].length, drawn: Math.min(MIN, cells[k].length) }])), focus: focusDrawn, items: picked };
fs.writeFileSync(outF, JSON.stringify(sample, null, 1));
console.log("drew", picked.length, "items (", picked.filter(i => i.part === "strat").length, "stratified,", picked.filter(i => i.part === "focus").length, "focus ), seed", seed);
console.log(JSON.stringify(focusDrawn, null, 1));
