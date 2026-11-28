#!/usr/bin/env node
/*
 * Writes the generated phy items listed in content/phy/generators/batch*.json into
 * the chapter files (content/phy/<chapter>.jsonl).
 *
 *   node content/phy/generators/emit.js            add items whose id is not in the file yet
 *   node content/phy/generators/emit.js --check    regenerate every listed item and report any
 *                                                  whose question, options or key differ from the file,
 *                                                  or whose record (seed, levels, rev, notes) is stale
 *   node content/phy/generators/emit.js --force    also rewrite listed items that are still "draft":
 *                                                  a changed question when the file and the entry are
 *                                                  both rev 1 or the entry's rev is higher (an edit
 *                                                  recorded in its "revisions"); a stale record with the
 *                                                  same question (a new seed that draws the identical
 *                                                  item, a level retag) always. A new seed that draws the
 *                                                  identical item (same question and rev) is also
 *                                                  recorded for items up to "reviewed". The review log
 *                                                  is kept; nothing else past draft is touched.
 *   node content/phy/generators/emit.js --print <gen> <template> <seed>   show one draw
 *   node content/phy/generators/emit.js --pick <gen> <template> [--variant v] [--rank k]
 *                                   [--from s] [--count n]   list seeds (from s, default 1)
 *                                                  whose draw asks question v with the key at
 *                                                  sorted position k and is not a duplicate of
 *                                                  any item in the bank (same numbers and same
 *                                                  question; see dupKey). Use it to choose seeds.
 *
 * --check also fails when two listed items, or a listed item and another bank item,
 * are duplicates by dupKey.
 *
 * A batch entry: { "id", "gen", "template", "seed", "packs": { pack: level }, "label",
 * "toughness", "alsoIn"?, "notes"?, "rev"?, "revisions"? }. IDs are minted with
 * tools/validate-content.js --mint and recorded with --update-lock; a seed's item is
 * stable because the generators are deterministic (lib.js rng). Changing a template
 * changes its items: bump "template" in the batch entry and treat it as an edit
 * (rev + 1) for anything past draft. If the reworked template can still draw an
 * item exactly, moving the entry to the seed that does (same question, so no rev
 * bump) keeps the item as reviewed.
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
    id: entry.id, bank: "phy", rev: entry.rev || 1, origin: "generated",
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
    ...(entry.revisions ? { revisions: entry.revisions } : {}),
  };
}

const chapterFile = (topic) => path.join(BANK_DIR, topic.split(".")[1] + ".jsonl");
const sameQuestion = (a, b) => JSON.stringify([a.qtype, a.content.en, a.key, a.syllabus]) === JSON.stringify([b.qtype, b.content.en, b.key, b.syllabus]);
const META = ["rev", "revisions", "generator", "packs", "difficulty", "provenance", "notes"];
const sameRecord = (a, b) => META.every(k => JSON.stringify(a[k]) === JSON.stringify(b[k]));
// Two stems are duplicates when they give the same numbers in the same order and
// end with the same question: "A ball ..." and "A pebble ..." with equal data are
// one item. (Generated templates repeat often, so seeds must be checked.)
function dupKey(stem) {
  const nums = (String(stem).match(/\d+(?:\.\d+)?/g) || []).join(",");
  const parts = String(stem).replace(/\$[^$]*\$/g, "#").split(/(?<=[.?!])\s+/);
  return nums + "|" + (parts.filter(x => x.includes("?")).pop() || "");
}
function bankItems() {
  return fs.readdirSync(BANK_DIR).filter(f => f.endsWith(".jsonl"))
    .flatMap(f => fs.readFileSync(path.join(BANK_DIR, f), "utf8").split("\n").filter(l => l.trim()).map(l => JSON.parse(l)))
    .filter(it => it.content && it.content.en && it.content.en.stem);
}
function rankOf(d) {
  if (!d.options) return null;
  const v = d.options.map(o => { const m = /^\$([-0-9.]+)\\/.exec(o); return m ? Number(m[1]) : NaN; });
  if (v.some(Number.isNaN)) return null;
  return v.slice().sort((a, b) => a - b).indexOf(v[d.correct[0]]);
}
function pickSeeds(args) {
  const [g, t] = args;
  const opt = (n, dflt) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : dflt; };
  const variant = opt("--variant", null), rank = opt("--rank", null), count = Number(opt("--count", 5));
  const taken = new Set(bankItems().map(it => dupKey(it.content.en.stem)));
  const out = [];
  for (let s = Number(opt("--from", 1)); out.length < count && s < 1e6; s++) {
    const d = generate(GENS[g], t, s);
    if (variant !== null && d.variant !== variant) continue;
    if (rank !== null && rankOf(d) !== Number(rank)) continue;
    const k = dupKey(d.stem);
    if (taken.has(k)) continue;
    taken.add(k);
    out.push(s);
    console.log(`${s}\t${d.variant || ""}\trank ${rankOf(d)}\t${d.stem.slice(0, 110)}`);
  }
  return out;
}

function main() {
  const args = process.argv.slice(2);
  if (args[0] === "--print") {
    const [, g, t, s] = args;
    console.log(JSON.stringify(generate(GENS[g], t, Number(s)), null, 1));
    return;
  }
  if (args[0] === "--pick") { pickSeeds(args.slice(1)); return; }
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
    item.review = cur.review;   // the review log belongs to the file
    const sameQ = sameQuestion(cur, item);
    if (sameQ && sameRecord(cur, item)) { same++; continue; }
    if (check) { console.log(`${sameQ ? "record differs (seed, levels, rev or notes)" : "differs"}: ${e.id} (${e.gen}/${e.template}/${e.seed})`); differ++; continue; }
    const draft = cur.review.status === "draft";
    // A record-only change (same question and rev: a new seed that draws the identical item) is
    // allowed up to "reviewed", since nothing a student or reviewer sees changes.
    const recordOnly = sameQ && item.rev === cur.rev && ["draft", "auto-checked", "solved-agree", "reviewed"].includes(cur.review.status);
    if (force && (recordOnly || (draft && (sameQ || (cur.rev === 1 && item.rev === 1) || item.rev > cur.rev)))) { lines[idx] = JSON.stringify(item); rewritten++; }
    else { console.log(`kept (not draft, no --force, or a changed question without a new rev): ${e.id}`); differ++; }
  }
  if (check) {
    const byKey = new Map();
    for (const it of bankItems()) { const k = dupKey(it.content.en.stem); byKey.set(k, (byKey.get(k) || []).concat(it.id)); }
    for (const e of entries) {
      const it = bankItems().find(x => x.id === e.id);
      const ids = it ? byKey.get(dupKey(it.content.en.stem)) : [];
      if (ids && ids.length > 1) { console.log(`duplicate: ${ids.join(", ")} (same numbers and question)`); differ++; }
    }
  }
  if (!check) for (const [p, lines] of files) fs.writeFileSync(p, lines.join("\n") + "\n");
  console.log(`${entries.length} listed: ${same} unchanged, ${added} added, ${rewritten} rewritten, ${differ} ${check ? "missing or different" : "kept"}`);
  if (check && differ) process.exit(1);
}

if (require.main === module) main();
module.exports = { build, GENS, dupKey, pickSeeds };
