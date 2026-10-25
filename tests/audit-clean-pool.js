#!/usr/bin/env node
// Content audit: size of the pool with no detected template fault (by the
// audit scripts' rules), after removing exact duplicates and untagged items,
// per section and difficulty. Read-only. Use as the starting set for the
// launch subset; it is NOT a pass list (items still need review).
//   node tests/audit-clean-pool.js BANK.json TEMPLATES.json [--ids OUT.json]
const fs = require("fs");
const { loadAll } = require("./audit-lib");
const bank = JSON.parse(fs.readFileSync(process.argv[2], "utf8")), tpl = JSON.parse(fs.readFileSync(process.argv[3], "utf8"));
const bad = new Set();
const BANK_KEYS = ["dup-exact-writing", "dup-exact-math", "no-difficulty-tag", "choices-equivalent-math", "math-plain-text-fraction-division", "rdA-main-idea-key-ungrammatical-splice", "rdC-invented-history-about-real-custom", "rdA-vocab-term-defined-verbatim-in-passage", "rdA-inference-same-key-every-item", "rdB-embarrassed-inference-unsupported-no-laugh", "rdA-purpose-same-key-every-item", "math-recompute-mismatch"];
for (const k of BANK_KEYS) for (const id of bank.ids[k] || []) bad.add(id);
for (const [k, ids] of Object.entries(tpl.ids)) if (!/M-scatter|A-ADOPTION|xt-subject-verb|distractor-missing-comparative/.test(k)) for (const id of ids) bad.add(id);
const d = loadAll();
const out = {}; const keep = [];
for (const s of ["reading", "writing", "math"]) {
  for (const q of d[s]) {
    const k = s + "|" + q.difficulty;
    out[k] = out[k] || { items: 0, clean: 0 };
    out[k].items++;
    if (!bad.has(q.id) && !(q.section === "writing" && q.hint === "parallel") && !/\ba (8\d|18\d\d|11|8)\b/.test((q.passage || "") + q.question)) { out[k].clean++; keep.push(q.id); }
  }
}
const tot = {}; for (const [k, v] of Object.entries(out)) { const s = k.split("|")[0]; tot[s] = tot[s] || { items: 0, clean: 0 }; tot[s].items += v.items; tot[s].clean += v.clean; }
console.log(JSON.stringify({ bySectionDifficulty: out, bySection: tot, total: keep.length }, null, 1));
if (process.argv.includes("--ids")) fs.writeFileSync(process.argv[process.argv.indexOf("--ids") + 1], JSON.stringify(keep));
