#!/usr/bin/env node
/*
 * Content re-audit (2026-10-25): draw the review sample, in the same file
 * format as tests/audit-sample.js (so its blind / grade / review commands work).
 *
 *   node tests/audit-reaudit-sample.js --seed 20261025 --min 20 --changes CHANGES.json --out FILE
 *
 * 1. Stratified: every section x topic x difficulty cell gets min(MIN, size)
 *    items (mulberry32 Fisher-Yates over the sorted ids, as before).
 * 2. Change audit: every item of each new generator with at most 200 items,
 *    200 of each larger one, and 200 of the legacy items that a fix changed
 *    or renamed. Generators are found by their position at the end of each
 *    section file (the build appends them; see REPLACEMENT_STREAMS in
 *    build-bank.js) and checked against their stem text.
 * CHANGES.json: { section: { added: [ids], changed: [ids] } } relative to HEAD.
 * Read-only over data/.
 */
const fs = require("fs");
const { loadAll, rng } = require("./audit-lib");
const argv = process.argv.slice(2);
const opt = (k, d) => (argv.includes("--" + k) ? argv[argv.indexOf("--" + k) + 1] : d);
const seed = +opt("seed", 20261025), MIN = +opt("min", 20), outF = opt("out");
const changes = JSON.parse(fs.readFileSync(opt("changes"), "utf8"));
const d = loadAll();
const r = rng(seed);
const shuffle = (ids) => { ids = ids.slice().sort(); for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; } return ids; };

// 1. stratified
const cells = {};
for (const s of Object.keys(d)) for (const q of d[s]) (cells[s + "|" + q.topic + "|" + q.difficulty] = cells[s + "|" + q.topic + "|" + q.difficulty] || []).push(q.id);
const keys = Object.keys(cells).sort();
const picked = [], have = new Set();
for (const k of keys) for (const id of shuffle(cells[k]).slice(0, Math.min(MIN, cells[k].length))) { picked.push({ id, cell: k, part: "strat" }); have.add(id); }

// 2. change audit: generator ranges (first index, last index, stem check)
const RANGES = {
  reading: [["study+wic", /^(Which choice best (states the main idea|describes the (overall structure|function))|According to the text|Which choice most logically completes|As used in the text)/, 10214, 10548],
    ["criticTone", /overall attitude toward/, 10549, 10740], ["argumentMainIdea", /main idea of the text/, 10741, 10804],
    ["hypothesisData", /hypothesis\?$/, 10805, 11684], ["quantEvidence", /data from the (graph|table)/, 11685, 11762]],
  writing: [["negativeWordChoice", /logical and precise word/, 17044, 17185], ["alongWith", /conventions of Standard English/, 17186, 17209],
    ["concise", /most concise/, 17210, 17247], ["concession", /logical transition/, 17248, 17447], ["fictionalAnimal", /logical transition/, 17448, 17567],
    ["hardAgreement", /conventions of Standard English/, 17568, 17613], ["hardWordChoice", /logical and precise word/, 17614, 17636],
    ["hardRedundancy", /without repeating information/, 17637, 17658]],
  math: [["hardPercent", /%/, 15186, 15305]],
};
const genOf = {};
const focus = {};
for (const [s, list] of Object.entries(RANGES)) for (const [name, re, a, b] of list) {
  const items = d[s].slice(a, b + 1);
  const bad = items.filter(q => !re.test(q.question));
  if (bad.length) throw new Error(name + ": " + bad.length + " items outside the expected stem, e.g. " + bad[0].id + " " + bad[0].question);
  // the study passages and words in context share one range; words in context explain "In this sentence"
  const split = name === "study+wic" ? [["studyPassage", items.filter(q => !/^In this sentence "/.test(q.explanation))], ["wordInContext", items.filter(q => /^In this sentence "/.test(q.explanation))]] : [[name, items]];
  for (const [nm, its] of split) { for (const q of its) genOf[q.id] = nm; focus[nm] = { section: s, size: its.length, ids: its.map(q => q.id) }; }
}
// legacy items changed or renamed by a fix (not in a new generator's range)
const legacy = [];
for (const s of Object.keys(changes)) for (const id of changes[s].added.concat(changes[s].changed)) if (!genOf[id]) legacy.push(id);
focus["legacy-changed"] = { section: "all", size: legacy.length, ids: legacy };
const focusDrawn = {};
for (const [name, f] of Object.entries(focus)) {
  const take = f.size <= 200 ? f.ids.slice() : shuffle(f.ids).slice(0, 200);
  focusDrawn[name] = { size: f.size, drawn: take.length, alsoInStrat: take.filter(id => have.has(id)).length };
  for (const id of take) if (!have.has(id)) { picked.push({ id, cell: "focus:" + name, part: "focus" }); have.add(id); }
}
// tag every picked item with its generator (if new) for reporting
for (const it of picked) it.gen = genOf[it.id] || (legacy.includes(it.id) ? "legacy-changed" : "legacy");
const sample = { seed, total: picked.length, method: `stratified by section x topic x difficulty, min(${MIN}, size) per cell, plus a change audit (all items of each new generator up to 200, else 200; 200 changed legacy items); mulberry32 Fisher-Yates over sorted ids`,
  cells: Object.fromEntries(keys.map(k => [k, { size: cells[k].length, drawn: Math.min(MIN, cells[k].length) }])), focus: focusDrawn, items: picked };
fs.writeFileSync(outF, JSON.stringify(sample, null, 1));
console.log("drew", picked.length, "items (", picked.filter(i => i.part === "strat").length, "stratified,", picked.filter(i => i.part === "focus").length, "focus ), seed", seed);
console.log(JSON.stringify(focusDrawn, null, 1));
