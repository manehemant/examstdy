#!/usr/bin/env node
/*
 * Content re-audit 6 (2026-10-26): change-audit sample = every changed or
 * re-tagged item in the change map (tests/audit-reaudit6-changes.js), in a
 * seeded random order (mulberry32 Fisher-Yates over sorted ids), in the format
 * tests/audit-sample.js reads (blind / grade / review).
 *
 *   node tests/audit-reaudit6-sample.js --changes FILE --seed 20261026 --out FILE
 */
const fs = require("fs");
const { rng } = require("./audit-lib");
const argv = process.argv.slice(2);
const opt = (k, d) => (argv.includes("--" + k) ? argv[argv.indexOf("--" + k) + 1] : d);
const ch = JSON.parse(fs.readFileSync(opt("changes"), "utf8")).items, seed = +opt("seed", 20261026);
const ids = Object.keys(ch).sort(), r = rng(seed);
for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
const items = ids.map(id => ({ id, cell: ch[id].section + "|" + ch[id].topic + "|" + ch[id].d, part: "change", fam: ch[id].fam }));
const cells = {};
for (const it of items) cells[it.cell] = (cells[it.cell] || 0) + 1;
fs.writeFileSync(opt("out"), JSON.stringify({ seed, total: items.length, method: "change audit: every changed or re-tagged item vs 50ee7d1~1; seeded order", cells, items }, null, 1));
console.log("sample", items.length, JSON.stringify(cells));
