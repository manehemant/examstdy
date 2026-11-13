#!/usr/bin/env node
/*
 * gre-q generated items: regenerate from manifest.json and check or write.
 *
 *   node content/gre-q/generators/build.js            check: every manifest entry
 *        regenerates to the stored item (question, options, key) and its
 *        independent check passes; exit 1 otherwise
 *   node content/gre-q/generators/build.js --write    insert new entries into their
 *        chapter file (appended) and refresh stored drafts in place
 *   node content/gre-q/generators/build.js --sample <family> <seed>   print one item
 *
 * manifest.json: [{ "id": "gre-q:...", "family": "remainder", "seed": 101, "chapter": "arithmetic" }]
 * IDs are minted with tools/validate-content.js gre-q --mint and never reused.
 * Only items still in review.status "draft" are rewritten; any other stored
 * item that no longer matches its generator is reported, never overwritten.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const FAMILIES = require("./families.js");

const BANK_DIR = path.join(__dirname, "..");
const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "manifest.json"), "utf8"));
const args = process.argv.slice(2);

if (args[0] === "--sample") {
  const out = FAMILIES[args[1]](Number(args[2]));
  console.log(JSON.stringify(out.item, null, 2));
  const probs = out.check();
  console.log(probs.length ? "CHECK FAILED: " + probs.join("; ") : "check ok");
  process.exit(probs.length ? 1 : 0);
}

const write = args.includes("--write");
const questionPart = (it) => JSON.stringify({ q: it.qtype, t: it.syllabus.topic, c: Object.fromEntries(Object.entries(it.content.en).filter(([k]) => k !== "explanation" && k !== "hint" && k !== "why")), k: it.key, g: it.generator });
const fullPart = (it) => JSON.stringify({ c: it.content.en, k: it.key, d: it.difficulty, p: it.packs, g: it.generator, s: it.syllabus });

let problems = 0, written = 0;
const files = {};
const load = (ch) => {
  if (!files[ch]) {
    const f = path.join(BANK_DIR, ch + ".jsonl");
    const lines = fs.existsSync(f) ? fs.readFileSync(f, "utf8").split("\n").filter(l => l.trim()) : [];
    files[ch] = { f, lines, items: lines.map(l => JSON.parse(l)), dirty: false };
  }
  return files[ch];
};

const seenIds = new Set();
for (const e of manifest) {
  if (seenIds.has(e.id)) { console.error(`${e.id}: listed twice in manifest`); problems++; continue; }
  seenIds.add(e.id);
  const fam = FAMILIES[e.family];
  if (!fam) { console.error(`${e.id}: unknown family ${e.family}`); problems++; continue; }
  const { item, check } = fam(e.seed);
  item.id = e.id;
  const probs = check();
  if (probs.length) { console.error(`${e.id} (${e.family} ${e.seed}): independent check failed: ${probs.join("; ")}`); problems++; continue; }
  const F = load(e.chapter);
  const i = F.items.findIndex(x => x.id === e.id);
  if (i < 0) {
    if (write) { F.items.push(item); F.lines.push(JSON.stringify(item)); F.dirty = true; written++; }
    else { console.error(`${e.id}: in manifest but not in ${e.chapter}.jsonl (run with --write)`); problems++; }
    continue;
  }
  const stored = F.items[i];
  if (questionPart(stored) === questionPart(item) && fullPart(stored) === fullPart(item)) continue;
  if (write && stored.review && stored.review.status === "draft" && stored.rev === 1) {
    item.notes = stored.notes || "";
    F.items[i] = item; F.lines[i] = JSON.stringify(item); F.dirty = true; written++;
  } else {
    console.error(`${e.id}: stored item differs from generator ${e.family} seed ${e.seed}${questionPart(stored) === questionPart(item) ? " (explanation/level only)" : " (question or key)"}`);
    problems++;
  }
}

if (write) for (const F of Object.values(files)) if (F.dirty) fs.writeFileSync(F.f, F.lines.join("\n") + "\n");
console.log(`${manifest.length} manifest entries, ${written} written, ${problems} problem(s)`);
process.exit(problems ? 1 : 0);
