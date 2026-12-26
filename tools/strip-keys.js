#!/usr/bin/env node
/*
 * Keyless copy of content items for a blind solve (xp-item-solver step 1).
 *
 *   node tools/strip-keys.js --bank msse-intel sgt2yjdm38 72pcyavnwk
 *   node tools/strip-keys.js msse-intel:sgt2yjdm38 msse-intel:72pcyavnwk      (bank from the ids)
 *   node tools/strip-keys.js --jsonl content/msse-intel/pss-pyq-2023.jsonl [ids...]   (all items, or those ids)
 *   ... --out <file>   default: <os temp dir>/strip-keys/<label>-<time>-<pid>.jsonl (never inside the repo)
 *
 * Drops, at every depth and in every language: key (with acceptSets and every other key form), correct,
 * acceptSets, optionMarks, every key_* field (key_note, key_dispute, key_disputed, key_url, key_source),
 * explanation, why, hint, answer(s), solution, notes, note, review, revisions, and the pyq dispute and
 * factCheck notes (both state answers). From provenance.sources[] it drops ref (a key file's ref quotes the
 * key row) and quote (the source sentence that settles the answer), and a url that points to an answer key.
 * Stem, options, statements, lists, figures (with alt text), qtype, level and the question booklet URLs stay,
 * so the solver can solve and check the source. Prints only the output path and counts, never item text.
 */
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const CONTENT = path.join(ROOT, "content");

const DROP = new Set(["key", "correct", "acceptSets", "optionMarks", "explanation", "why", "hint", "answer",
  "answers", "solution", "notes", "note", "review", "revisions", "dispute", "factCheck"]);
const dropName = (k) => DROP.has(k) || /^key_/i.test(k);
const SOURCE_DROP = new Set(["ref", "quote"]);

function decode(u) {
  try { return decodeURIComponent(u); } catch { return u; }
}
// "Final_Answer_Key", "Paper-1 Final Key.pdf", "uttarsuchi": answer-key files, not question booklets.
function isKeyUrl(u, keyUrl) {
  return typeof u === "string" && (u === keyUrl || /answer[\W_]*key|final[\W_]*key|uttar/i.test(decode(u)));
}

/** The item without anything that states or points to its key. `dropped` (optional Set) collects field paths. */
function strip(item, dropped) {
  const keyUrl = item && item.provenance && item.provenance.pyq && item.provenance.pyq.key_url;
  const note = (p) => dropped && dropped.add(p.replace(/\.(en|mr|hi)\b/g, ".<lang>"));
  function walk(o, p) {
    if (Array.isArray(o)) {
      const out = o.map((x) => walk(x, p + "[]"));
      // A source left without a URL names nothing the solver can open
      return p === "provenance.sources" ? out.filter((s) => s && s.url) : out;
    }
    if (!o || typeof o !== "object") return o;
    const out = {};
    for (const [k, v] of Object.entries(o)) {
      const q = p ? p + "." + k : k;
      if (dropName(k)) { note(q); continue; }
      if (p === "provenance.sources[]" && (SOURCE_DROP.has(k) || (k === "url" && isKeyUrl(v, keyUrl)))) { note(q); continue; }
      out[k] = walk(v, q);
    }
    return out;
  }
  return walk(item, "");
}

function readJsonl(file) {
  return fs.readFileSync(file, "utf8").split("\n").filter((l) => l.trim()).map((l, i) => {
    try { return JSON.parse(l); } catch (e) { throw new Error(`${file}:${i + 1}: ${e.message}`); }
  });
}

function bankItems(bank) {
  const dir = path.join(CONTENT, bank);
  if (!/^[a-z0-9-]+$/.test(bank) || !fs.existsSync(dir)) throw new Error(`no bank ${bank} under content/`);
  return fs.readdirSync(dir).filter((f) => f.endsWith(".jsonl")).sort().flatMap((f) => readJsonl(path.join(dir, f)));
}

function parseArgs(argv) {
  const a = { ids: [] };
  for (let i = 0; i < argv.length; i++) {
    const x = argv[i];
    if (x === "--bank" || x === "--jsonl" || x === "--out" || x === "--ids") {
      if (i + 1 >= argv.length) throw new Error(`${x} needs a value`);
      const v = argv[++i];
      if (x === "--ids") a.ids.push(...v.split(",").filter(Boolean));
      else a[x.slice(2)] = v;
    } else if (x.startsWith("--")) throw new Error(`unknown option ${x}`);
    else a.ids.push(x);
  }
  return a;
}

function inside(child, parent) {
  const rel = path.relative(parent, child);
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

/** Writes the keyless copy; returns { out, count, dropped }. Throws on bad input (unknown ids, out in repo). */
function run(argv) {
  const a = parseArgs(argv);
  let items, label;
  if (a.jsonl) {
    items = readJsonl(path.resolve(a.jsonl));
    label = path.basename(a.jsonl, ".jsonl");
  } else {
    const banks = new Set(a.ids.filter((id) => id.includes(":")).map((id) => id.split(":")[0]));
    if (a.bank) banks.add(a.bank);
    if (!banks.size) throw new Error("give --bank <bank>, --jsonl <file>, or ids with their bank (bank:id)");
    if (!a.ids.length) throw new Error("give the item ids (all of a bank is too many for one blind solve)");
    items = [...banks].flatMap(bankItems);
    label = [...banks].join("+");
  }
  if (a.ids.length) {
    const want = a.ids.map((id) => id.includes(":") ? id : (a.bank ? a.bank + ":" + id : id));
    const byId = new Map(items.map((it) => [it.id, it]));
    const missing = want.filter((id) => !byId.has(id));
    if (missing.length) throw new Error(`not found: ${missing.join(", ")}`);
    items = [...new Set(want)].map((id) => byId.get(id));
  }
  const out = path.resolve(a.out || path.join(os.tmpdir(), "strip-keys",
    `${label}-${new Date().toISOString().replace(/[:.]/g, "-")}-${process.pid}.jsonl`));
  // A keyless copy is scratch: inside the repo it could be committed or mistaken for the bank
  if (inside(out, ROOT)) throw new Error(`--out must be outside the repo (scratchpad or ${os.tmpdir()}): ${out}`);
  const dropped = new Set();
  const lines = items.map((it) => JSON.stringify(strip(it, dropped)));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, lines.join("\n") + "\n");
  return { out, count: items.length, dropped: [...dropped].sort() };
}

module.exports = { strip, run, isKeyUrl, dropName };

if (require.main === module) {
  try {
    const r = run(process.argv.slice(2));
    console.log(`wrote ${r.count} keyless item(s) to ${r.out}`);
    console.log(`dropped fields: ${r.dropped.join(", ") || "none"}`);
  } catch (e) {
    console.error("strip-keys: " + e.message);
    process.exit(1);
  }
}
