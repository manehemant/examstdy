#!/usr/bin/env node
/*
 * Content validator (platform plan E2.1): checks content/<bank>/*.jsonl against
 * the question schema (tools/content-schema.js, content/SCHEMA.md) and the
 * bank's rules, and prints a readable report. Exit code 1 on any error
 * (warnings alone exit 0).
 *
 *   node tools/validate-content.js phy [chem ...]   those banks
 *   node tools/validate-content.js --all            every content/<bank>/ (not _templates)
 *   options:
 *     --update-lock      add new item IDs to content/<bank>/ids.lock (after minting)
 *     --base <git ref>   also compare with the items at that commit: revs only go
 *                        up, a changed question bumps rev, a changed key or option
 *                        list records resetProgress, an approved item isn't edited
 *                        without going back through review, the review log is
 *                        only appended to, and no item disappears
 *     --mint <n>         print n fresh IDs for the (one) bank and exit
 *     --json             the report as JSON
 *     --quiet            errors and the summary only
 *     --strict           answer-cue warnings (cue-position, cue-balance, cue-count,
 *                        cue-rank, cue-match, cue-longest, cue-letter, cue-consensus,
 *                        cue-subset, cue-structure) are errors
 *     --sweep [n]        also draw each generator template for seeds 1..n (default
 *                        500; tools/generator-sweep.js) and warn (cue-rank) when
 *                        the key's sorted rank is never some rank, sits in two
 *                        adjacent ranks over 90% of the time, or in one rank 75%+;
 *                        and (cue-structure, tools/structure-cue.js) when a rule a
 *                        student can apply without the maths points to the key or
 *                        away from it: for equation or expression options, a fixed
 *                        group sharing a coefficient or the largest or smallest
 *                        coefficient; for numeric options, a value read off the stem,
 *                        a grid corner, a stem-sized step, a numerator residue, an
 *                        x2/x3 chain (a template whose items are all reviewed or
 *                        approved is frozen: reported, but not an error under --strict)
 *
 * Per bank:
 *   - every line parses as JSON and passes validateItem (schema, qtype keys,
 *     KaTeX/mhchem, numeric answers, options, translations, provenance, review
 *     log transitions, revisions, retire)
 *   - IDs: "<bank>:" + 10 base36, unique across the bank's files; every ID is in
 *     ids.lock; every ID in ids.lock is still an item or in exactly one item's
 *     renamedFrom (items are retired, never deleted, so an ID is never reused);
 *     a renamed-from ID is not live
 *   - the topic is in content/<bank>/syllabus.json and the file is its chapter's
 *     (content/<bank>/<chapter without "<bank>.">.jsonl); when the topic lists
 *     the packs that cover it ("in"), every pack the item names is one of them
 *   - a child's set is a set item in this bank; no duplicate questions in the
 *     bank (same stem, structured parts and options)
 *   - levels are on the pack's ladder when packs/<id>/pack.json has levels.ladder
 *   - answer cues, per bank and per file, in the order the build ships
 *     (content-schema.js shuffleItem): key positions per group roughly uniform
 *     (chi-square, p = 0.001, when there are enough keys), unshuffled answers
 *     (quant comparison, assertion-reason, fixedOrder) balanced, mcq-multi
 *     items not nearly all with the same number of keys, generator families'
 *     key rank among sorted numeric options varies, match-list items don't
 *     keep keying the same matching, the key is the
 *     longest option in at most 40% of single-answer items; per item: the key
 *     much longer than every distractor, letter references ("(B)", "option C")
 *     in explanations, hints and why when the options move. The distribution
 *     is printed (report.cues)
 *
 * Module: validateBank(bank, { root, base, updateLock, strict, sweep }) -> report (used by
 * tools/build-content.js and tests/content-toolchain-test.js).
 */
"use strict";
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const S = require("./content-schema.js");

// Answer-cue codes that --strict turns into errors: the schema's, plus cue-structure (tools/structure-cue.js, --sweep only).
const CUE_CODES = S.CUE_CODES.concat(["cue-structure"]);

function readLock(file) {
  if (!fs.existsSync(file)) return [];
  // \r?\n: with core.autocrlf (Windows checkouts) every line ends in \r, and "." stops before it, so the comment strip missed.
  return fs.readFileSync(file, "utf8").split(/\r?\n/).map(l => l.replace(/#.*$/, "").trim()).filter(Boolean);
}
function lockText(ids) {
  return "# Every ID ever minted in this bank, one per line, sorted (tools/validate-content.js).\n" +
    "# Never remove a line: an ID is never reused. Retire items instead of deleting them.\n" +
    [...new Set(ids)].sort().join("\n") + "\n";
}

// A previous-year paper file: pyq-*.jsonl (content/PYQ.md).
function isPyqFile(f) { return /^pyq-[a-z0-9-]+\.jsonl$/.test(f) || /^[a-z0-9]+-pyq-[a-z0-9-]+\.jsonl$/.test(f); }   // pyq-upsc-2023.jsonl, mpsc-pyq-2022.jsonl

// Items of a bank: [{ file, chapter, line, item | parseError }] in file then line order.
function readBank(bankDir, bank) {
  const files = fs.existsSync(bankDir) ? fs.readdirSync(bankDir).filter(f => f.endsWith(".jsonl")).sort() : [];
  const rows = [];
  for (const f of files) {
    const short = f.slice(0, -".jsonl".length);
    const fileChapter = short.startsWith(bank + ".") ? short : bank + "." + short;
    const lines = fs.readFileSync(path.join(bankDir, f), "utf8").split("\n");
    lines.forEach((text, i) => {
      if (!text.trim()) return;
      const row = { file: f, chapter: fileChapter, line: i + 1 };
      try { row.item = JSON.parse(text); } catch (e) { row.parseError = e.message; }
      // Previous-year papers (content/<bank>/pyq-<exam>-<year>.jsonl, content/PYQ.md): one file per
      // paper, each item in the chapter of its topic (<bank>.<chapter>.<topic>), so it ships in that chapter's chunk.
      if (isPyqFile(f) && row.item && row.item.syllabus && typeof row.item.syllabus.topic === "string") row.chapter = row.item.syllabus.topic.split(".").slice(0, 2).join(".");
      rows.push(row);
    });
  }
  return { files, rows };
}

// Official past-paper key rows (content/_pyq-keys/*.json): Map "exam|year|paper" -> { file, rows }, or
// "exam|year|paper|shift" when the file names a shift (one printed version of a paper, e.g. an MSCE medium
// whose key differs from the other medium's for a few questions).
function pyqKeyRows(root) {
  const out = new Map();
  const dir = path.join(root, "content", "_pyq-keys");
  if (!fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".json")).sort()) {
    const j = readJson(path.join(dir, f));
    if (j && typeof j.exam === "string" && Number.isInteger(j.year) && typeof j.paper === "string" && j.rows && typeof j.rows === "object") out.set(j.exam + "|" + j.year + "|" + j.paper + (typeof j.shift === "string" ? "|" + j.shift : ""),
      { file: "_pyq-keys/" + f, rows: j.rows, printed: j.printed && typeof j.printed === "object" ? j.printed : null });
  }
  return out;
}
// The "printed" entry for a past question: from its own key file, else (an item printed alike in both media
// has no shift, and the paper's shift-less file keeps rows only) from the paper's media files when they all agree.
// undefined when no file prints it, or the media disagree.
function printedFor(kr, keyRows, q) {
  const n = String(q.question_number);
  if (kr.printed && kr.printed[n] !== undefined) return kr.printed[n];
  if (typeof q.shift === "string") return undefined;
  const prefix = q.exam + "|" + q.year + "|" + q.paper + "|";
  const found = [...keyRows.entries()].filter(([k, v]) => k.startsWith(prefix) && v.printed && v.printed[n] !== undefined).map(([, v]) => v.printed[n]);
  return found.length && found.every(x => x === found[0]) ? found[0] : undefined;
}
// A key file's "printed" entry as the answer sets it accepts, each a sorted list of 1-based options:
// "1&3|1&4|3&4" -> [[1,3],[1,4],[3,4]]; "3,1&3,2&3,3&4" -> [[3],[1,3],[2,3],[3,4]]; "3OR4,3&4" -> [[3],[4],[3,4]];
// "2" -> [[2]]. null when it isn't a list of options ("#", cancelled).
function printedSets(s) {
  if (typeof s !== "string" || !/^\s*[1-9]/.test(s)) return null;
  const sets = s.split(/\||,|OR/i).map(x => x.trim()).filter(Boolean).map(x => x.split("&").map(Number).sort((a, b) => a - b));
  return sets.every(set => set.length && set.every(n => Number.isInteger(n) && n >= 1)) ? sets : null;
}

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch (_) { return null; }
}

// Pack ids that have a pack.json, the level ladders they declare, and their
// toughness bands: { pack: { default: [lo, hi] | null, byChapter: Map chapter -> [lo, hi] } }
// from syllabus.bands.default and every syllabus entry { id, band: [lo, hi] }.
function packInfo(root) {
  const dir = path.join(root, "packs");
  const known = new Set(), ladders = {}, bands = {};
  if (!fs.existsSync(dir)) return { known, ladders, bands };
  const isBand = (b) => Array.isArray(b) && b.length === 2 && b.every(x => Number.isInteger(x) && x >= 1 && x <= 5) && b[0] <= b[1];
  for (const id of fs.readdirSync(dir).sort()) {
    const pj = readJson(path.join(dir, id, "pack.json"));
    if (!pj) continue;
    known.add(id);
    if (pj.levels && Array.isArray(pj.levels.ladder) && pj.levels.ladder.every(x => typeof x === "string")) ladders[id] = pj.levels.ladder;
    const syl = pj.syllabus;
    if (syl && typeof syl === "object") {
      const byChapter = new Map();
      const walk = (o) => {
        if (!o || typeof o !== "object") return;
        if (!Array.isArray(o) && typeof o.id === "string" && isBand(o.band)) byChapter.set(o.id, o.band);
        for (const v of Object.values(o)) walk(v);
      };
      walk(syl);
      const def = syl.bands && isBand(syl.bands.default) ? syl.bands.default : null;
      if (def || byChapter.size) bands[id] = { default: def, byChapter };
    }
  }
  return { known, ladders, bands };
}

// The bank's items at a git ref: Map id -> item (only files that existed then).
function itemsAt(root, ref, bank) {
  const out = new Map();
  let list = "";
  try { list = execFileSync("git", ["-C", root, "ls-tree", "--name-only", ref, "content/" + bank + "/"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); }
  catch (_) { return out; }
  for (const f of list.split("\n").filter(x => x.endsWith(".jsonl"))) {
    const text = execFileSync("git", ["-C", root, "show", ref + ":" + f], { encoding: "utf8", maxBuffer: 1 << 28 });
    for (const line of text.split("\n")) {
      if (!line.trim()) continue;
      try { const it = JSON.parse(line); if (it && typeof it.id === "string") out.set(it.id, it); } catch (_) { /* a broken old line: nothing to compare */ }
    }
  }
  return out;
}

const questionPart = (it) => JSON.stringify({ c: Object.fromEntries(Object.entries((it.content && it.content.en) || {}).filter(([k]) => !["explanation", "hint", "why"].includes(k))), q: it.qtype, s: it.set || null });
// fixedOrder changes the shipped order, so it counts as an option change.
const keyPart = (it) => JSON.stringify({ k: it.key, o: it.content && it.content.en && it.content.en.options, f: it.fixedOrder === undefined ? null : it.fixedOrder });

function validateBank(bank, opts = {}) {
  const root = opts.root || S.ROOT;
  const bankDir = path.join(root, "content", bank);
  const report = { bank, files: 0, items: 0, errors: 0, warnings: 0, issues: [], byStatus: {}, newIds: [] };
  const add = (where, iss) => {
    if (opts.strict && iss.level === "warning" && CUE_CODES.includes(iss.code) && !iss.frozen) iss = { ...iss, level: "error", msg: iss.msg + " (--strict)" };
    delete iss.frozen;
    report.issues.push({ file: where.file || null, line: where.line || null, id: where.id || null, ...iss });
    if (iss.level === "error") report.errors++; else report.warnings++;
  };
  if (!S.BANK_RE.test(bank)) { add({}, { level: "error", code: "bank", path: "", msg: `bank ids are lowercase a-z, 0-9, - (got ${JSON.stringify(bank)})` }); return report; }
  if (!fs.existsSync(bankDir)) { add({}, { level: "error", code: "bank", path: "", msg: `content/${bank}/ does not exist` }); return report; }

  const sylJson = readJson(path.join(bankDir, "syllabus.json"));
  if (!sylJson) add({ file: "syllabus.json" }, { level: "error", code: "syllabus", path: "", msg: `content/${bank}/syllabus.json is missing or not JSON` });
  const syl = S.readSyllabus(sylJson || {});
  const { known, ladders, bands } = packInfo(root);

  const { files, rows } = readBank(bankDir, bank);
  report.files = files.length;
  const chapterIds = new Set(syl.chapters.map(c => c.id));
  for (const f of files) {
    const short = f.slice(0, -6), chapter = short.startsWith(bank + ".") ? short : bank + "." + short;
    if (sylJson && !isPyqFile(f) && !chapterIds.has(chapter)) add({ file: f }, { level: "error", code: "topic", path: "", msg: `no chapter ${chapter} in syllabus.json for this file` });
  }

  const byId = new Map();
  const prints = new Map();
  const ctxBase = { bank, topics: syl.topicChapter, topicPacks: syl.topicPacks, ladders, bands, bankDir };
  for (const r of rows) {
    const where = { file: r.file, line: r.line };
    if (r.parseError) { add(where, { level: "error", code: "json", path: "", msg: "not JSON: " + r.parseError }); continue; }
    const it = r.item;
    where.id = it && it.id;
    report.items++;
    for (const iss of S.validateItem(it, { ...ctxBase, chapter: r.chapter })) add(where, iss);
    if (it && typeof it.id === "string") {
      if (byId.has(it.id)) { const o = byId.get(it.id); add(where, { level: "error", code: "id-duplicate", path: "id", msg: `id also used at ${o.file}:${o.line}` }); }
      else byId.set(it.id, r);
    }
    if (it && it.review && typeof it.review.status === "string") report.byStatus[it.review.status] = (report.byStatus[it.review.status] || 0) + 1;
    if (it && it.content && it.content.en && it.qtype !== "set" && !(it.review && it.review.status === "retired")) {
      const fp = S.fingerprint(it);
      // Past-paper figure questions with the same words but different figures are not duplicates.
      const figKey = (x) => x && x.fig && x.fig.src ? x.fig.src : null;
      if (prints.has(fp) && figKey(it) && figKey(prints.get(fp).item) && figKey(it) !== figKey(prints.get(fp).item)) { /* different figure */ }
      else if (prints.has(fp)) { const o = prints.get(fp); add(where, { level: "error", code: "duplicate-stem", path: "content.en", msg: `same question as ${o.item.id} (${o.file}:${o.line})` }); }
      else prints.set(fp, r);
    }
  }

  // Packs named by items but not (yet) defined: one warning per pack.
  const named = new Set();
  for (const r of rows) if (r.item && r.item.packs && typeof r.item.packs === "object") for (const p of Object.keys(r.item.packs)) named.add(p);
  for (const p of [...named].sort()) if (!known.has(p)) add({}, { level: "warning", code: "packs", path: "", msg: `items name pack ${p}, but there is no packs/${p}/pack.json yet (levels checked against the default ladder)` });

  // Sets
  for (const r of rows) {
    const it = r.item;
    if (!it || !it.set) continue;
    const p = byId.get(it.set);
    if (!p) add({ file: r.file, line: r.line, id: it.id }, { level: "error", code: "set", path: "set", msg: `set ${it.set} is not an item in this bank` });
    else if (p.item.qtype !== "set") add({ file: r.file, line: r.line, id: it.id }, { level: "error", code: "set", path: "set", msg: `${it.set} is a ${p.item.qtype}, not a set` });
  }
  for (const r of rows) {
    const it = r.item;
    if (it && it.qtype === "set" && !rows.some(x => x.item && x.item.set === it.id)) add({ file: r.file, line: r.line, id: it.id }, { level: "warning", code: "set", path: "", msg: "a set with no questions" });
    if (it && it.retired && it.retired.replacedBy && !byId.has(it.retired.replacedBy)) add({ file: r.file, line: r.line, id: it.id }, { level: "error", code: "retired", path: "retired.replacedBy", msg: `${it.retired.replacedBy} is not an item in this bank` });
  }

  // Past-paper keys: each origin "pyq" item keyed from an official key must match the key row recorded as data
  // in content/_pyq-keys/*.json ({ exam, year, paper, rows: { "<question_number>": "1".."4" | "3&4" | "#" } }); a "#"
  // (cancelled) row needs the item flagged. Items keyed "solved, not official" are not checked.
  const keyRows = pyqKeyRows(root);
  for (const r of rows) {
    const it = r.item, q = it && it.origin === "pyq" && it.provenance && it.provenance.pyq;
    if (!q || it.qtype === "set" || !Number.isInteger(q.question_number)) continue;
    const where = { file: r.file, line: r.line, id: it.id };
    const official = typeof q.key_source === "string" && !/^solved/i.test(q.key_source);
    // A shift's own key file wins; items without a shift (or a shift with no file of its own) use the paper's.
    const kr = (typeof q.shift === "string" && keyRows.get(q.exam + "|" + q.year + "|" + q.paper + "|" + q.shift)) || keyRows.get(q.exam + "|" + q.year + "|" + q.paper);
    if (!kr) { if (official) add(where, { level: "warning", code: "pyq-key", path: "provenance.pyq", msg: `no key rows for ${q.exam} ${q.year} ${q.paper} in content/_pyq-keys/` }); continue; }
    if (!official) continue;
    const row = kr.rows[String(q.question_number)];
    const flagged = it.review && ["flagged", "retired", "rejected"].includes(it.review.status);
    if (row === undefined) add(where, { level: "error", code: "pyq-key", path: "key", msg: `no key row for question ${q.question_number} in ${kr.file}` });
    else if (row === "#") { if (!flagged) add(where, { level: "error", code: "pyq-key", path: "review.status", msg: `${kr.file} marks question ${q.question_number} cancelled ("#"), so the item must be flagged (not served)` }); }
    else if (/^[1-9](&[1-9])+$/.test(row)) {
      // Two (or more) options that must all be marked (old MSCE Class 8 "3&4" questions): an mcq-multi exact set.
      const want = row.split("&").map(Number).sort((a, b) => a - b).join(",");
      const got = it.key && Array.isArray(it.key.correct) ? it.key.correct.map(c => c + 1).sort((a, b) => a - b).join(",") : "";
      if (it.qtype !== "mcq-multi" || got !== want) add(where, { level: "error", code: "pyq-key", path: "key.correct", msg: `the official key row ${row} for question ${q.question_number} (${kr.file}) needs an mcq-multi item keyed exactly ${want}; found ${it.qtype} keyed ${got || "?"}` });
    }
    else if (!(it.key && Array.isArray(it.key.correct) && it.key.correct.length === 1 && String(it.key.correct[0] + 1) === row)) add(where, { level: "error", code: "pyq-key", path: "key.correct", msg: `key.correct ${JSON.stringify(it.key && it.key.correct)} (option ${it.key && it.key.correct ? it.key.correct.map(c => c + 1).join(",") : "?"}) does not match the official key row ${row} for question ${q.question_number} (${kr.file})` });
    // Several accepted answer sets: key.correct (the row's set) and key.acceptSets together must be exactly the
    // sets the key file's "printed" map lists for the question ("1&3|1&4|3&4"). A multi-answer item without
    // acceptSets whose printed key lists several sets is reported, so the content author can add them.
    const printed = printedFor(kr, keyRows, q);
    const sets = printedSets(printed);
    const n = q.question_number;
    if (["mcq-multi", "select-two"].includes(it.qtype) && it.key && Array.isArray(it.key.correct) && Array.isArray(it.key.acceptSets)) {
      const sig = (list) => list.map(s => s.join("&")).sort().join(" | ");
      const ours = [it.key.correct, ...it.key.acceptSets.filter(Array.isArray)].map(s => s.map(c => c + 1).sort((a, b) => a - b));
      if (printed === undefined) add(where, { level: "warning", code: "pyq-key", path: "key.acceptSets", msg: `no printed entry for question ${n} in ${kr.file} or its media files to check key.acceptSets against` });
      else if (!sets || sets.length < 2) add(where, { level: "error", code: "pyq-key", path: "key.acceptSets", msg: `the printed key ${JSON.stringify(printed)} for question ${n} accepts one answer; key.acceptSets is only for a key that accepts several` });
      else if (sig(ours) !== sig(sets)) add(where, { level: "error", code: "pyq-key", path: "key.acceptSets", msg: `key.correct with key.acceptSets accept ${sig(ours)}, but the printed key for question ${n} accepts ${sig(sets)}` });
    } else if (it.qtype === "mcq-multi" && sets && sets.length > 1 && sets.some(s => s.length > 1)) {
      add(where, { level: "warning", code: "pyq-accept", path: "key", msg: `the printed key ${JSON.stringify(printed)} for question ${n} accepts several answer sets; list the others in key.acceptSets (a key change: rev, resetProgress, review) so practice scores them` });
    }
  }

  // IDs: the lock, renames, never reused
  const lockFile = path.join(bankDir, "ids.lock");
  const lock = readLock(lockFile);
  const lockSet = new Set(lock);
  const renamedBy = new Map();
  for (const r of rows) {
    const it = r.item;
    if (!it || !Array.isArray(it.renamedFrom)) continue;
    for (const old of it.renamedFrom) {
      const where = { file: r.file, line: r.line, id: it.id };
      if (renamedBy.has(old)) add(where, { level: "error", code: "rename", path: "renamedFrom", msg: `${old} is already renamed to ${renamedBy.get(old)}` });
      else renamedBy.set(old, it.id);
      if (byId.has(old)) add(where, { level: "error", code: "id-reused", path: "renamedFrom", msg: `${old} was renamed but is still a live item` });
      if (!lockSet.has(old)) add(where, { level: "error", code: "rename", path: "renamedFrom", msg: `${old} was never minted (not in ids.lock)` });
    }
  }
  const fresh = [...byId.keys()].filter(id => !lockSet.has(id) && S.ID_RE(bank).test(id)).sort();
  if (fresh.length) {
    if (opts.updateLock) {
      fs.writeFileSync(lockFile, lockText(lock.concat(fresh)));
      report.newIds = fresh;
    } else for (const id of fresh) { const r = byId.get(id); add({ file: r.file, line: r.line, id }, { level: "error", code: "id-lock", path: "id", msg: "not in ids.lock (mint IDs with --mint, then record them with --update-lock)" }); }
  }
  for (const id of lock) {
    if (!S.ID_RE(bank).test(id)) add({ file: "ids.lock" }, { level: "error", code: "id-format", path: "", msg: `bad id in ids.lock: ${id}` });
    else if (!byId.has(id) && !renamedBy.has(id)) add({ file: "ids.lock", id }, { level: "error", code: "id-vanished", path: "", msg: `${id} is in ids.lock but no longer an item (retire items, never delete them, so IDs are never reused)` });
  }
  if (lock.length !== lockSet.size) add({ file: "ids.lock" }, { level: "error", code: "id-duplicate", path: "", msg: "ids.lock lists an id twice" });

  // Answer-position and length cues, per bank and per file, in shipped order
  report.cues = cueStats(rows);
  for (const [scope, st] of [["(bank)", report.cues.bank]].concat(Object.entries(report.cues.files))) {
    const where = scope === "(bank)" ? {} : { file: scope };
    const what = scope === "(bank)" ? "bank " + bank : scope;
    for (const [g, x] of Object.entries(st.groups)) {
      const u = uniformity(x.shipped);
      const fixed = g.startsWith("fixed:") || g.startsWith("asc:");
      const advice = g.startsWith("asc:") ? ": these choices are sorted by value, so vary whether the key is the smallest, a middle or the largest value" : ": these choices are not shuffled, so vary which answer is right";
      if (u.tested && !u.uniform) add(where, { level: "warning", code: "cue-position", path: "", msg: `${what}: ${groupName(g)} key positions are far from uniform${fixed ? "" : " after shuffling"} (${posText(x.shipped)}; chi-square ${u.chi2.toFixed(1)} > ${u.crit.toFixed(1)})${fixed ? advice : ""}` });
      else if (fixed) {
        const b = balance(x.shipped);
        if (b.tested && !b.ok) add(where, { level: "warning", code: "cue-balance", path: "", msg: `${what}: ${groupName(g)} answers are unbalanced (${posText(x.shipped)}; ` +
          [b.under.length ? "under-used " + b.under.map(i => LETTERS[i]).join(", ") : "", b.over.length ? "over-used " + b.over.map(i => LETTERS[i]).join(", ") : ""].filter(Boolean).join("; ") + ")" + advice });
      }
    }
    for (const [k, counts] of Object.entries(st.keyCounts)) {
      const n = Object.values(counts).reduce((a, b) => a + b, 0);
      const [top, m] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
      if (n >= KEY_COUNT.minItems && m / n >= KEY_COUNT.share) add(where, { level: "warning", code: "cue-count", path: "", msg: `${what}: ${m} of ${n} mcq-multi items with ${k} options have exactly ${top} keys; vary the number of correct options so students can't count on it` });
    }
    const L = st.longest;
    if (L.n >= S.LONG_KEY.minItems && L.keyLongest / L.n > S.LONG_KEY.rate) add(where, { level: "warning", code: "cue-longest", path: "", msg: `${what}: the key is the longest option in ${L.keyLongest} of ${L.n} single-answer items (${Math.round(100 * L.keyLongest / L.n)}% > ${Math.round(100 * S.LONG_KEY.rate)}%); balance the option lengths` });
  }

  const famNames = Object.keys(report.cues.families);
  for (const [fam, byK] of Object.entries(report.cues.families)) for (const [k, counts] of Object.entries(byK)) {
    if (fam.endsWith("/*") && famNames.filter(f => f !== fam && f.startsWith(fam.slice(0, -1))).length < 2) continue;   // one template: reported as that template
    const n = counts.reduce((a, b) => a + b, 0), top = Math.max(...counts), at = counts.indexOf(top);
    const extreme = top === n && n >= RANK.minExtreme && (at === 0 || at === Number(k) - 1);
    if ((n >= RANK.minItems && top / n >= RANK.share) || extreme) add({}, { level: "warning", code: "cue-rank", path: "", msg: `generator ${fam}: the key is ${at === 0 ? "the smallest" : at === Number(k) - 1 ? "the largest" : "value number " + (at + 1)} of the ${k} sorted options in ${top} of ${n} items (${posText(counts)}); make the distractors straddle the key` });
  }
  // Seed sweep: each generator template drawn for many seeds (tools/generator-sweep.js).
  if (opts.sweep) {
    const seeds = typeof opts.sweep === "number" ? opts.sweep : SWEEP.seeds;
    let sw = {};
    try { sw = require("./generator-sweep.js").sweep(rows, bankDir, bank, { seeds }); }
    catch (e) { add({}, { level: "warning", code: "sweep", path: "", msg: "generator sweep failed: " + e.message }); }
    report.cues.sweep = sw;
    for (const [fam, x] of Object.entries(sw)) {
      for (const [k, counts] of Object.entries(x.counts || {})) {
        const faults = sweepFaults(counts);
        if (faults.length) add({}, { level: "warning", code: "cue-rank", path: "", msg: `generator ${fam}, seeds 1-${seeds} (${counts.reduce((a, b) => a + b, 0)} draws with ${k} sorted options): ${faults.join("; ")} (${posText(counts)}); make the distractors straddle the key so every rank is about equally likely` });
      }
      // Each question the template asks, on its own: a student sees which one is asked.
      for (const [v, y] of Object.entries(x.variants || {})) for (const [k, counts] of Object.entries(y.counts || {})) {
        const faults = sweepFaults(counts);
        if (faults.length) add({}, { level: "warning", code: "cue-rank", path: "", msg: `generator ${fam}, question "${v}", seeds 1-${seeds} (${counts.reduce((a, b) => a + b, 0)} draws with ${k} sorted options): ${faults.join("; ")} (${posText(counts)}); make the distractors straddle the key for this question so every rank is about equally likely` });
      }
    }
    // Templates with equation or expression options: a shared coefficient that singles out the key (tools/structure-cue.js).
    const SC = require("./structure-cue.js");
    let st = {};
    try { st = SC.structureSweep(rows, bankDir, bank, { seeds }); }
    catch (e) { add({}, { level: "warning", code: "sweep", path: "", msg: "structure sweep failed: " + e.message }); }
    report.cues.structure = st;
    for (const [fam, x] of Object.entries(st)) {
      const faults = SC.structureFaults(x);
      // A template whose live items have all passed review is frozen: regenerating it
      // would discard that review, so its faults are reported but --strict leaves them
      // warnings (fix them in the template's next version, for new items).
      const live = rows.filter(r => r.item && r.item.origin === "generated" && r.item.generator && r.item.generator.name + "/" + (r.item.generator.template || "*") === fam &&
        !(r.item.review && ["retired", "rejected"].includes(r.item.review.status)));
      const frozen = live.length > 0 && live.every(r => ["reviewed", "approved"].includes(r.item.review && r.item.review.status));
      if (faults.length) add({}, { level: "warning", code: "cue-structure", path: "", frozen, msg: `generator ${fam}, seeds 1-${seeds} (${x.n} draws)` +
        (frozen ? ` [template frozen: all ${live.length} of its items are ${[...new Set(live.map(r => r.item.review.status))].join("/")}; not an error under --strict; fix it in the next template version]` : "") + ": " +
        faults.slice(0, 2).map(f => f.why === "rules out an option" ? `"${f.rule}" is the key in only ${f.hits} of the ${f.applies} draws it applies to, so it rules an option out`
          : `the key is ${f.rule} in ${f.hits} of ${f.n} draws (the rule applies in ${f.applies})`).join("; and ") +
        "; build the options so that no rule a student can apply without the maths (a shared coefficient, a largest or smallest part, a value read off the stem, a stem-sized step between options, a numerator residue) points to the key or away from it" });
    }
  }
  for (const [n1, sigs] of Object.entries(report.cues.matches)) {
    const n = Object.values(sigs).reduce((a, b) => a + b.length, 0);
    for (const [sig, ids] of Object.entries(sigs)) if (ids.length >= MATCH.minSame && ids.length / n >= MATCH.share) add({}, { level: "warning", code: "cue-match", path: "", msg: `${ids.length} of ${n} match-list items with ${n1} List I entries key the same matching (${sig}): ${ids.slice(0, 6).join(", ")}${ids.length > 6 ? ", ..." : ""}; vary the List II order` });
  }

  // Against an earlier commit
  if (opts.base) {
    const old = itemsAt(root, opts.base, bank);
    for (const [id, was] of old) {
      const r = byId.get(id);
      if (!r) { if (!renamedBy.has(id)) add({ id }, { level: "error", code: "id-vanished", path: "", msg: `${id} existed at ${opts.base} and is gone (retire it instead)` }); continue; }
      const it = r.item, where = { file: r.file, line: r.line, id };
      if (!(it.rev >= was.rev)) add(where, { level: "error", code: "rev", path: "rev", msg: `rev went down (${was.rev} at ${opts.base}, now ${it.rev})` });
      const qChanged = questionPart(it) !== questionPart(was), kChanged = keyPart(it) !== keyPart(was);
      if ((qChanged || kChanged) && it.rev === was.rev) add(where, { level: "error", code: "rev", path: "rev", msg: `the question or key changed since ${opts.base} without a new rev` });
      if (kChanged && it.rev > was.rev) {
        const revs = Array.isArray(it.revisions) ? it.revisions : [];
        const reset = revs.some(x => x && x.rev > was.rev && x.resetProgress === true);
        if (!reset) add(where, { level: "error", code: "rev", path: "revisions", msg: `key or options changed: the new revision needs resetProgress: true (clients drop this item's review state)` });
      }
      const oldLog = (was.review && Array.isArray(was.review.log)) ? was.review.log : [];
      const newLog = (it.review && Array.isArray(it.review.log)) ? it.review.log : [];
      if (JSON.stringify(newLog.slice(0, oldLog.length)) !== JSON.stringify(oldLog)) add(where, { level: "error", code: "review-transition", path: "review.log", msg: `the review log at ${opts.base} was rewritten (only append to it)` });
      if ((qChanged || kChanged) && was.review && was.review.status === "approved" && it.review && it.review.status === "approved" && newLog.length === oldLog.length) {
        add(where, { level: "error", code: "review-transition", path: "review.status", msg: "an approved item was edited without going back through review (log a transition to draft)" });
      }
    }
  }

  report.issues.sort((a, b) => (a.file || "").localeCompare(b.file || "") || (a.line || 0) - (b.line || 0) || (a.level === b.level ? 0 : a.level === "error" ? -1 : 1));
  return report;
}

// ── Cue statistics ──
// Groups of keys: "single/<k>" (one key among k options), "multi/<k>" (each
// key of mcq-multi and select-two), "blank/<k>" (each blank's key among k
// choices), for choices the build shuffles; choices it doesn't shuffle (quant
// comparison, assertion-reason, statement-count, fixedOrder, ascending numbers)
// are grouped by qtype as "fixed:<qtype>/<k>" or "asc:<qtype>/<k>", since
// there the author's placement (or the key's rank) is what students see. Positions count from 0 (A); "written" is the
// authored order, "shipped" the order after the build's shuffle. keyCounts:
// mcq-multi items by option count -> { number of keys: items }.
function cueStats(rows) {
  const empty = () => ({ groups: {}, longest: { n: 0, keyLongest: 0 }, keyCounts: {} });
  const out = { bank: empty(), files: {}, families: {}, matches: {} };
  const bump = (st, g, k, w, sh) => {
    const x = st.groups[g] = st.groups[g] || { written: new Array(k).fill(0), shipped: new Array(k).fill(0) };
    x.written[w]++; x.shipped[sh]++;
  };
  for (const r of rows) {
    const it = r.item;
    if (!it || !it.content || !it.content.en || !it.key || !Array.isArray(it.key.correct)) continue;
    if (it.review && (it.review.status === "retired" || it.review.status === "rejected")) continue;
    if (it.origin === "pyq") continue;   // previous-year questions keep the exam's order (content/PYQ.md)
    const en = it.content.en;
    let shipped, ord;
    try { shipped = S.shuffleItem(it); ord = S.optionOrder(it); } catch (_) { continue; }
    const scopes = [out.bank, out.files[r.file] = out.files[r.file] || empty()];
    const kind = S.choiceKind(it.qtype);
    const ok = (i, k) => Number.isInteger(i) && i >= 0 && i < k;
    const name = (mode, base, k) => mode === "shuffle" ? base + "/" + k : (mode === "ascending" ? "asc:" : "fixed:") + it.qtype + "/" + k;
    // Generator families with numbers in ascending order: the key's rank among
    // the sorted values (distractors on one side put the key at an end).
    // Counted per template ("name/template") and, when there are templates, per generator ("name/*").
    const gen = it.origin === "generated" && it.generator && typeof it.generator.name === "string" ? it.generator : null;
    const families = gen ? (gen.template ? [gen.name + "/" + gen.template, gen.name + "/*"] : [gen.name]) : [];
    const rank = (k, pos) => { for (const family of families) { const f = out.families[family] = out.families[family] || {}; const x = f[k] = f[k] || new Array(k).fill(0); x[pos]++; } };
    // match-list: which matching is keyed (the same matching over and over is a cue).
    if (it.qtype === "match-list" && Array.isArray(en.options) && Number.isInteger(it.key.correct[0])) {
      const n1 = Array.isArray(en.listI) ? en.listI.length : 0;
      const m = Array.isArray(it.key.match) ? it.key.match : S.parseMatchOption(en.options[it.key.correct[0]] || "", n1);
      const sig = m ? m.map((v, i) => LETTERS[i] + "-" + (v + 1)).join(" ") : String(en.options[it.key.correct[0]] || "").replace(/\s+/g, " ").trim();
      const g = out.matches[n1] = out.matches[n1] || {};
      (g[sig] = g[sig] || []).push(it.id);
    }
    if (it.qtype === "quant-comparison") {
      const k = S.QC_OPTIONS.length, c = it.key.correct[0];
      if (ok(c, k)) for (const st of scopes) bump(st, name("fixed", "", k), k, c, c);
    } else if (it.qtype === "multi-blank" && Array.isArray(en.blanks) && ord.blanks) {
      it.key.correct.forEach((c, j) => {
        const k = Array.isArray(en.blanks[j]) ? en.blanks[j].length : 0;
        if (ok(c, k)) { for (const st of scopes) bump(st, name(ord.modes[j], "blank", k), k, c, shipped.key.correct[j]); if (ord.modes[j] === "ascending") rank(k, shipped.key.correct[j]); }
      });
    } else if (Array.isArray(en.options) && kind && ord.options) {
      const k = en.options.length;
      if (!it.key.correct.every(c => ok(c, k))) continue;
      const pairs = it.key.correct.map(c => [c, ord.options.indexOf(c)]);
      for (const st of scopes) for (const [w, sh] of pairs) bump(st, name(ord.mode, kind === "single" ? "single" : "multi", k), k, w, sh);
      if (ord.mode === "ascending" && kind === "single") rank(k, pairs[0][1]);
      if (it.qtype === "mcq-multi") for (const st of scopes) { const kc = st.keyCounts[k] = st.keyCounts[k] || {}; kc[it.key.correct.length] = (kc[it.key.correct.length] || 0) + 1; }
      if (kind === "single" && !S.numericChoices(en.options)) {
        const len = en.options.map(S.visibleLength), c = it.key.correct[0];
        const longest = len.every((l, i) => i === c || l < len[c]);
        for (const st of scopes) { st.longest.n++; if (longest) st.longest.keyLongest++; }
      }
    }
  }
  return out;
}
// Fixed-order answers: with at least 4 keys per position expected, a position
// used less than half or more than twice as often as uniform is a warning.
const BALANCE = { minPer: 4, low: 0.5, high: 2 };
function balance(counts) {
  const k = counts.length, n = counts.reduce((a, b) => a + b, 0);
  if (k < 2 || n < BALANCE.minPer * k) return { tested: false, n };
  const e = n / k;
  const under = [], over = [];
  counts.forEach((c, i) => { if (c < BALANCE.low * e) under.push(i); else if (c > BALANCE.high * e) over.push(i); });
  return { tested: true, n, under, over, ok: !under.length && !over.length };
}
// A generator family (generator name + template) whose sorted numeric options
// put the key at the same rank in 75% or more of at least 3 items, or always
// at the smallest or the largest value (2 items or more); a matching
// keyed in 3 or more match-list items and 30% or more of those with as many
// List I entries.
const RANK = { minItems: 3, share: 0.75, minExtreme: 2 };
// Seed sweep (--sweep): with at least `minSamples` valid draws of a template,
// a rank the key takes in under `rare` of them, two adjacent ranks holding more
// than `adjacent`, or one rank holding `share` or more is a warning.
const SWEEP = { seeds: 500, minSamples: 50, rare: 0.02, adjacent: 0.9 };
// The ways a template's key-rank counts (by sorted position) give the key away; [] if none.
function sweepFaults(counts) {
  const n = counts.reduce((a, b) => a + b, 0), k = counts.length;
  if (n < SWEEP.minSamples || k < 3) return [];
  const name = (i) => i === 0 ? "the smallest" : i === k - 1 ? "the largest" : "value number " + (i + 1);
  const out = [];
  const top = Math.max(...counts);
  if (top / n >= RANK.share) out.push(`the key is ${name(counts.indexOf(top))} in ${Math.round(100 * top / n)}%`);
  const rare = counts.map((c, i) => c / n < SWEEP.rare ? i : -1).filter(i => i >= 0);
  if (rare.length) out.push(`the key is never (or under ${Math.round(100 * SWEEP.rare)}% of the time) ${rare.map(name).join(", ")}`);
  for (let i = 0; i + 1 < k; i++) {
    const two = counts[i] + counts[i + 1];
    if (two / n > SWEEP.adjacent && top / n < RANK.share) { out.push(`${Math.round(100 * two / n)}% of keys are ${name(i)} or ${name(i + 1)}`); break; }
  }
  return out;
}
const MATCH = { minSame: 3, share: 0.3 };
// mcq-multi: the number of keys is a cue when nearly every item has the same
// count (at least 5 items, the commonest count in 75% or more of them).
const KEY_COUNT = { minItems: 5, share: 0.75 };

// Chi-square goodness of fit against uniform, tested only with at least 5
// expected per position; critical value at p = 0.001 (Wilson-Hilferty).
function uniformity(counts) {
  const k = counts.length, n = counts.reduce((a, b) => a + b, 0);
  if (k < 2 || n < 5 * k) return { tested: false, n };
  const e = n / k;
  const chi2 = counts.reduce((a, c) => a + (c - e) * (c - e) / e, 0);
  const df = k - 1, z = 3.090;
  const crit = df * Math.pow(1 - 2 / (9 * df) + z * Math.sqrt(2 / (9 * df)), 3);
  return { tested: true, n, chi2, crit, uniform: chi2 <= crit };
}
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const posText = (counts) => counts.map((c, i) => LETTERS[i] + " " + c).join(", ");
const groupName = (g) => {
  const [kind, k] = g.split("/");
  if (kind.startsWith("fixed:")) return kind.slice(6) + ", fixed order (" + k + " choices)";
  if (kind.startsWith("asc:")) return kind.slice(4) + ", numbers in ascending order (" + k + " choices)";
  return { single: "single-answer (" + k + " options)", multi: "multi-answer (" + k + " options)", blank: "blank (" + k + " choices)" }[kind] || g;
};

function cueLines(st, indent, withWritten) {
  const out = [];
  for (const g of Object.keys(st.groups).sort()) {
    const x = st.groups[g], n = x.shipped.reduce((a, b) => a + b, 0);
    out.push(`${indent}${groupName(g)}, ${n} key(s): shipped ${posText(x.shipped)}` + (withWritten ? ` | as written ${posText(x.written)}` : ""));
  }
  for (const k of Object.keys(st.keyCounts).sort((a, b) => a - b)) out.push(`${indent}mcq-multi (${k} options), number of keys: ` + Object.entries(st.keyCounts[k]).sort((a, b) => a[0] - b[0]).map(([c, n]) => `${c} keys x${n}`).join(", "));
  for (const [fam, byK] of Object.entries(st.families || {}).sort()) for (const [k, c] of Object.entries(byK)) out.push(`${indent}generator ${fam}, key rank among ${k} sorted options: ${posText(c)}`);
  for (const [n1, sigs] of Object.entries(st.matches || {})) out.push(`${indent}match-list (${n1} entries), keyed matchings: ` + Object.entries(sigs).sort((a, b) => b[1].length - a[1].length).map(([g, ids]) => `${g} x${ids.length}`).join(", "));
  const L = st.longest;
  if (L.n) out.push(`${indent}key is the longest option: ${L.keyLongest} of ${L.n} single-answer item(s) (${Math.round(100 * L.keyLongest / L.n)}%)`);
  return out;
}

function format(report, quiet) {
  const out = [];
  out.push(`content/${report.bank}: ${report.files} file(s), ${report.items} item(s)` +
    (Object.keys(report.byStatus).length ? " (" + Object.entries(report.byStatus).sort().map(([k, v]) => `${v} ${k}`).join(", ") + ")" : ""));
  let lastFile = null;
  for (const i of report.issues) {
    if (quiet && i.level !== "error") continue;
    if (i.file !== lastFile) { out.push("  " + (i.file || "(bank)")); lastFile = i.file; }
    out.push(`    ${i.level === "error" ? "ERROR" : "warn "} ${i.line ? "line " + i.line + " " : ""}${i.id ? i.id + " " : ""}[${i.code}]${i.path ? " " + i.path : ""}: ${i.msg}`);
  }
  if (!quiet && report.cues && (Object.keys(report.cues.bank.groups).length || report.cues.bank.longest.n || Object.keys(report.cues.matches).length)) {
    out.push("  answer cues (key positions A, B, ...):");
    out.push(...cueLines({ ...report.cues.bank, families: report.cues.families, matches: report.cues.matches }, "    ", true));
    for (const f of Object.keys(report.cues.files).sort()) {
      const lines = cueLines(report.cues.files[f], "      ", false);
      if (lines.length) out.push("    " + f, ...lines);
    }
  }
  if (report.newIds.length) out.push(`  ids.lock: added ${report.newIds.length} new id(s)`);
  out.push(`  ${report.errors} error(s), ${report.warnings} warning(s)`);
  return out.join("\n");
}

module.exports = { validateBank, format, readBank, isPyqFile, readLock, lockText, packInfo, readJson, cueStats, uniformity, balance, sweepFaults, BALANCE, KEY_COUNT, RANK, SWEEP, MATCH, CUE_CODES };

if (require.main === module) {
  const args = process.argv.slice(2);
  const flag = (n) => { const i = args.indexOf(n); if (i < 0) return false; args.splice(i, 1); return true; };
  const value = (n) => { const i = args.indexOf(n); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
  const json = flag("--json"), quiet = flag("--quiet"), updateLock = flag("--update-lock"), all = flag("--all"), strict = flag("--strict");
  // --sweep [n]: draw every generator template for seeds 1..n (default 500).
  let sweep = false;
  { const i = args.indexOf("--sweep"); if (i >= 0) { const n = Number(args[i + 1]); sweep = Number.isInteger(n) && n > 0 ? n : true; args.splice(i, sweep === true ? 1 : 2); } }
  const base = value("--base"), mint = value("--mint");
  let banks = args;
  if (all) {
    const dir = path.join(S.ROOT, "content");
    banks = fs.existsSync(dir) ? fs.readdirSync(dir).filter(d => !d.startsWith("_") && !d.startsWith(".") && fs.statSync(path.join(dir, d)).isDirectory()).sort() : [];
  }
  if (mint !== null) {
    if (banks.length !== 1) { console.error("--mint needs exactly one bank"); process.exit(2); }
    const bank = banks[0];
    const taken = new Set(readLock(path.join(S.ROOT, "content", bank, "ids.lock")));
    for (const r of readBank(path.join(S.ROOT, "content", bank), bank).rows) if (r.item && r.item.id) taken.add(r.item.id);
    for (let i = 0; i < Number(mint); i++) { const id = S.mintId(bank, taken); taken.add(id); console.log(id); }
    process.exit(0);
  }
  if (!banks.length) { console.error("usage: node tools/validate-content.js <bank...> | --all [--update-lock] [--base <ref>] [--strict] [--sweep [n]] [--json] [--quiet]"); process.exit(2); }
  const reports = banks.map(b => validateBank(b, { base, updateLock, strict, sweep }));
  if (json) console.log(JSON.stringify(reports, null, 2));
  else for (const r of reports) console.log(format(r, quiet));
  process.exit(reports.some(r => r.errors) ? 1 : 0);
}
