#!/usr/bin/env node
/*
 * Writes the generated phy items listed in content/phy/generators/batch*.json into
 * the chapter files (content/phy/<chapter>.jsonl).
 *
 *   node content/phy/generators/emit.js            add items whose id is not in the file yet
 *   node content/phy/generators/emit.js --check    regenerate every listed item and report any
 *                                                  whose question, options or key differ from the file
 *   node content/phy/generators/emit.js --force    also rewrite listed items that are still
 *                                                  "draft" at rev 1 (never touches reviewed items)
 *   node content/phy/generators/emit.js --print <gen> <template> <seed>   show one draw
 *
 * A batch entry: { "id", "gen", "template", "seed", "packs": { pack: level }, "label",
 * "toughness", "notes"? }. IDs are minted with tools/validate-content.js --mint and
 * recorded with --update-lock; a seed's item is stable because the generators are
 * deterministic (lib.js rng). Changing a template changes its items: bump "template"
 * in the batch entry and treat it as an edit (rev + 1) for anything past draft.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const { generate } = require("./lib.js");

const DIR = __dirname;
const BANK_DIR = path.resolve(DIR, "..");
const GENS = {};
for (const f of fs.readdirSync(DIR)) {
  if (!f.endsWith(".js") || f === "lib.js" || f === "emit.js") continue;
  const g = require(path.join(DIR, f));
  if (g && g.name && g.templates) GENS[g.name] = g;
}

function build(entry) {
  const gen = GENS[entry.gen];
  if (!gen) throw new Error(`${entry.id}: unknown generator ${entry.gen}`);
  const d = generate(gen, entry.template, entry.seed);
  const en = { stem: d.stem };
  if (d.options) en.options = d.options;
  en.explanation = d.explanation;
  if (d.hint) en.hint = d.hint;
  if (d.why) en.why = d.why;
  const packs = {};
  for (const [p, level] of Object.entries(entry.packs)) packs[p] = { level };
  return {
    id: entry.id, bank: "phy", rev: 1, origin: "generated",
    generator: { name: entry.gen, seed: entry.seed, template: entry.template },
    qtype: d.qtype, set: null,
    syllabus: { topic: d.topic, alsoIn: entry.alsoIn || [] },
    packs,
    content: { en },
    key: d.key || { correct: d.correct },
    math: "katex", fig: null,
    difficulty: { label: entry.label, toughness: entry.toughness, irt: { a: null, b: null, c: null, source: "prior", n: 0 } },
    provenance: { sources: [{ kind: "original", ref: `Generated: content/phy/generators/${entry.gen}.js, template ${entry.template}, seed ${entry.seed}` }], pyq: null, asOf: null, validUntil: null },
    review: { status: "draft", log: [] },
    renamedFrom: [], retired: null,
    notes: entry.notes || "Batch 1 (2026-11-13), generated; key computed and units-checked by the generator.",
  };
}

const chapterFile = (topic) => path.join(BANK_DIR, topic.split(".")[1] + ".jsonl");
const sameQuestion = (a, b) => JSON.stringify([a.qtype, a.content.en, a.key, a.syllabus]) === JSON.stringify([b.qtype, b.content.en, b.key, b.syllabus]);

function main() {
  const args = process.argv.slice(2);
  if (args[0] === "--print") {
    const [, g, t, s] = args;
    console.log(JSON.stringify(generate(GENS[g], t, Number(s)), null, 1));
    return;
  }
  const check = args.includes("--check"), force = args.includes("--force");
  const entries = fs.readdirSync(DIR).filter(f => /^batch.*\.json$/.test(f)).sort()
    .flatMap(f => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")));
  const files = new Map();   // path -> lines
  const load = (p) => {
    if (!files.has(p)) files.set(p, fs.existsSync(p) ? fs.readFileSync(p, "utf8").split("\n").filter(l => l.trim()) : []);
    return files.get(p);
  };
  let added = 0, rewritten = 0, differ = 0, same = 0;
  const seen = new Set();
  for (const e of entries) {
    if (seen.has(e.id)) throw new Error("duplicate id in batch files: " + e.id);
    seen.add(e.id);
    const item = build(e);
    const lines = load(chapterFile(item.syllabus.topic));
    const idx = lines.findIndex(l => JSON.parse(l).id === e.id);
    if (idx < 0) {
      if (check) { console.log(`missing: ${e.id} (${e.gen}/${e.template}/${e.seed})`); differ++; continue; }
      lines.push(JSON.stringify(item)); added++;
      continue;
    }
    const cur = JSON.parse(lines[idx]);
    if (sameQuestion(cur, item)) { same++; continue; }
    if (check) { console.log(`differs: ${e.id} (${e.gen}/${e.template}/${e.seed})`); differ++; continue; }
    if (force && cur.review.status === "draft" && cur.rev === 1) { lines[idx] = JSON.stringify(item); rewritten++; }
    else { console.log(`kept (not draft rev 1, or no --force): ${e.id}`); differ++; }
  }
  if (!check) for (const [p, lines] of files) fs.writeFileSync(p, lines.join("\n") + "\n");
  console.log(`${entries.length} listed: ${same} unchanged, ${added} added, ${rewritten} rewritten, ${differ} ${check ? "missing or different" : "kept"}`);
  if (check && differ) process.exit(1);
}

if (require.main === module) main();
module.exports = { build, GENS };
