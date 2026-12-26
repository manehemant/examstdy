#!/usr/bin/env node
/*
 * Builds the generated items of content/csat/numeracy.jsonl from plan.json.
 *
 *   node content/csat/generators/build.js           write numeracy.jsonl
 *   node content/csat/generators/build.js --check   exit 1 if the file is out of date
 *   node content/csat/generators/build.js --preview family seed
 *
 * plan.json lists { family, seed, id }: the id is minted once
 * (node tools/validate-content.js csat --mint 1) and never changes. Authored
 * lines in numeracy.jsonl (origin != "generated") are kept as they are, after
 * the generated ones. A generated item that already exists keeps its review
 * log, revisions and notes; if its question text or key would change while it
 * is past "draft", the build stops (bump rev and re-review by hand instead).
 */
"use strict";
const fs = require("fs");
const path = require("path");
const { generate } = require("./numeracy.js");

const DIR = __dirname;
const OUT = path.join(DIR, "..", "numeracy.jsonl");
const TEMPLATE = "v1";

function toItem(entry, old) {
  const g = generate(entry.family, entry.seed);
  const item = {
    id: entry.id, bank: "csat", rev: old ? old.rev : 1, origin: "generated",
    generator: { name: "csat-numeracy/" + entry.family, seed: entry.seed, template: TEMPLATE },
    qtype: "mcq-single", set: null,
    syllabus: { topic: g.topic, alsoIn: [] },
    packs: { "upsc-pre": { level: g.level }, "mpsc-pre": { level: g.level } },
    content: { en: { stem: g.stem, options: g.options, explanation: g.explanation, hint: g.hint, why: g.why } },
    key: { correct: [g.correct] },
    math: "katex", fig: null,
    difficulty: { label: g.level, toughness: g.toughness, irt: { a: null, b: null, c: null, source: "prior", n: 0 } },
    provenance: { sources: [{ kind: "original", ref: "Seeded generator content/csat/generators/numeracy.js; key computed from the parameters" }], pyq: null, asOf: null, validUntil: null },
    review: old ? old.review : { status: "draft", log: [] },
    revisions: old ? old.revisions || [] : [],
    renamedFrom: old ? old.renamedFrom || [] : [],
    retired: old ? old.retired || null : null,
    notes: "params " + JSON.stringify(g.params),
  };
  if (old) {
    const q = (it) => JSON.stringify([it.content.en.stem, it.content.en.options, it.key]);
    if (q(old) !== q(item) && old.review.status !== "draft") throw new Error(`${entry.id}: generated text changed but the item is ${old.review.status}; bump rev and re-review by hand`);
  }
  return item;
}

function main() {
  const args = process.argv.slice(2);
  if (args[0] === "--preview") { console.log(JSON.stringify(generate(args[1], Number(args[2])), null, 2)); return; }
  const plan = JSON.parse(fs.readFileSync(path.join(DIR, "plan.json"), "utf8")).items;
  const lines = fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8").split("\n").filter(Boolean) : [];
  const existing = lines.map(l => JSON.parse(l));
  const byId = new Map(existing.map(it => [it.id, it]));
  const ids = new Set();
  for (const e of plan) { if (ids.has(e.id)) throw new Error("duplicate id in plan: " + e.id); ids.add(e.id); }
  const gen = plan.map(e => toItem(e, byId.get(e.id)));
  const authored = existing.filter(it => it.origin !== "generated");
  const orphans = existing.filter(it => it.origin === "generated" && !ids.has(it.id));
  if (orphans.length) throw new Error("generated items missing from plan.json (retire them instead of deleting): " + orphans.map(o => o.id).join(", "));
  const text = [...gen, ...authored].map(it => JSON.stringify(it)).join("\n") + "\n";
  if (args.includes("--check")) {
    const cur = fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8") : "";
    if (cur !== text) { console.error("numeracy.jsonl is out of date; run node content/csat/generators/build.js"); process.exit(1); }
    console.log("numeracy.jsonl is up to date"); return;
  }
  fs.writeFileSync(OUT, text);
  console.log(`wrote ${gen.length} generated + ${authored.length} authored items to ${path.relative(process.cwd(), OUT)}`);
}

main();
