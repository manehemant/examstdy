#!/usr/bin/env node
/*
 * Content build (platform plan E2.1, section 3): compiles the platform's item
 * banks (content/<bank>/*.jsonl) into content-addressed chunks and per-pack
 * manifests that core/loader.js registers. SAT is not built here: its data
 * stays data/v4 from build-bank.js, and this tool never writes packs/sat/.
 *
 *   node tools/build-content.js                    approved items only -> content-dist/, packs/<id>/manifest.json
 *   node tools/build-content.js --include-drafts   also draft..reviewed and flagged items, for local
 *                                                  preview only -> content-preview/ (git-ignored;
 *                                                  the manifests say "preview": true)
 *   node tools/build-content.js --include-reviewed DEVELOPMENT AND TESTS ONLY: reviewed + approved items
 *                                                  -> content-test/ (git-ignored, never published:
 *                                                  render.yaml copies only content-dist/, and
 *                                                  tests/platform-practice-test.js enforces it).
 *                                                  Laid out like an approved build (manifest dir
 *                                                  "content-dist/"; manifests say "test": true) plus
 *                                                  content-test/packs/<id>/pack.js and registry.js,
 *                                                  so a test server can serve it over the site.
 *   Packs get only the banks their pack.json syllabus names (jee-main, jee-adv: phy, chem,
 *   math-in; neet: phy, chem, bio; upsc-pre, mpsc-pre: gs, csat; gre: gre-v, gre-q).
 *   After an approved build, every platform pack.js's manifest block is brought up to date
 *   (tools/build-packs.js) and so is packs/registry.js: a pack with approved items flips to
 *   "Practice ready".
 *   node tools/build-content.js --check           exit 1 if the output on disk is out of date
 *   --strict                                       answer-cue warnings stop the build (validate --strict)
 *   --root <dir>                                   another checkout (tests)
 *
 * Steps: validate every bank (tools/validate-content.js; any error stops the
 * build), keep the items that ship (status approved, or with --include-drafts
 * anything not rejected or retired; a set ships with at least one shipping
 * question), put each item's choices in shipped order (content-schema.js
 * shuffleItem: options, why and blank choices of every language permuted with a
 * PRNG seeded by the item id, keys remapped; fixedOrder and numeric choices
 * excepted, see content/SCHEMA.md "Option order"), then per bank and chapter write
 *
 *   content-dist/<bank>/<chapter>.<hash>.en.json   format 4: interned strings, one row per question
 *   content-dist/<bank>/<chapter>.<hash>.<lang>.json  translation: localised strings only, keyed by
 *                                                  ID (tr.status reviewed/approved and tr.rev = rev)
 *   content-dist/<bank>/ids.<hash>.json            which chunk holds which ID, renames, retired IDs
 *   content-dist/q/<id>.json                       question links (core/qlink.js): one past-paper
 *                                                  question's stem, options, source and answer (the
 *                                                  correct option's index) and a teaser (the
 *                                                  explanation's first words, shown blurred), NO
 *                                                  explanation, hint, why or other key field, for the signed-out
 *                                                  page of /<exam>/?q=<id> (<id> without the bank
 *                                                  prefix). Only the allow-listed items: see
 *                                                  linkPayload below
 *   content-dist/links/<pack>.<hash>.json          the IDs of the pack's question-link files (r21;
 *                                                  the manifest's linkIds names it): core/qlink.js
 *                                                  refuses a file the host still serves after a
 *                                                  build deleted it
 *
 * (<chapter> without the "<bank>." prefix, <hash> the first 12 hex digits of
 * the file's sha256), and for every pack that items name in `packs`:
 *
 *   packs/<id>/manifest.json   format 1, data format 4: the pack's chunks (chapters with at least one
 *                              of its items) with sizes and hashes, banks with their ID index,
 *                              counts per topic x level x qtype, total, and asOf (the latest review
 *                              date of its items: the content date admin.html shows); for packs
 *                              with practice.pyq, "practice" (practiceBucket); for passages whose
 *                              questions mix set difficulties, "units" (mixedUnits); for packs with
 *                              question links, "linkIds" (file, count, bytes, sha256 of their ID list)
 *
 * When packs/<id>/pack.js has a "// BEGIN manifest.json" block, tools/build-packs.js
 * then copies the manifest into it. Output is deterministic (same input, same
 * bytes: no dates, sorted maps, input order kept). Files under content-dist/
 * that the build didn't write are removed, as are manifests it wrote earlier
 * (they carry "generator") for packs that no longer have content.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const S = require("./content-schema.js");
const V = require("./validate-content.js");
const LOADER = require("../core/loader.js");

const GENERATOR = "tools/build-content.js";
// The dev/test build (--include-reviewed): never published (render.yaml copies
// only content-dist/, and tests/platform-practice-test.js checks that).
const TEST_ROOT = "content-test";
const TEST_STATUSES = ["reviewed", "approved"];
const sha256 = (buf) => crypto.createHash("sha256").update(buf).digest("hex");
const sortKeys = (o) => Object.fromEntries(Object.keys(o).sort().map(k => [k, o[k]]));
const posix = (p) => p.split(path.sep).join("/");
// An image figure ({ kind: "img", src: "img/x.png", alt }, the file in content/<bank>/):
// copied to content-dist/<bank>/img/x.<hash>.png, its src then relative to the
// content dir (core/loader.js adds the dir).
function imgFig(root, bank, fig, files, distRel) {
  const buf = fs.readFileSync(path.join(root, "content", bank, fig.src));
  const ext = path.extname(fig.src), base = path.basename(fig.src, ext);
  const rel = `${bank}/img/${base}.${sha256(buf).slice(0, 12)}${ext}`;
  files.set(distRel + "/" + rel, buf);
  return Object.assign({}, fig, { src: rel });
}

function banksOf(root) {
  const dir = path.join(root, "content");
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(d => !d.startsWith("_") && !d.startsWith(".") && fs.statSync(path.join(dir, d)).isDirectory() &&
    fs.readdirSync(path.join(dir, d)).some(f => f.endsWith(".jsonl"))).sort();
}

// Interned string table (format 3's idea): each distinct string once, in first-use order.
function interner() {
  const strings = [], index = new Map();
  const intern = (s) => {
    if (!index.has(s)) { index.set(s, strings.length); strings.push(s); }
    return index.get(s);
  };
  return { strings, intern };
}

// The text fields of one language as a format 4 row (shared by chunks and translations).
function textRow(c, intern, row) {
  if (typeof c.stem === "string" && c.stem !== "") row.q = intern(c.stem);
  if (Array.isArray(c.options)) row.o = c.options.map(intern);
  if (typeof c.explanation === "string" && c.explanation !== "") row.e = intern(c.explanation);
  if (typeof c.hint === "string" && c.hint !== "") row.h = intern(c.hint);
  if (Array.isArray(c.why)) row.w = c.why.map(w => w === "" ? null : intern(w));
  const x = {};
  for (const [field, code, kind] of LOADER.FORMAT4.parts) {
    const v = c[field];
    if (v === undefined) continue;
    x[code] = kind === "s" ? intern(v) : kind === "a" ? v.map(intern) : v.map(b => b.map(intern));
  }
  if (Object.keys(x).length) row.x = x;
  return row;
}

function questionRow(it, intern, setIndex) {
  const row = { id: it.id, t: it.syllabus.topic };
  if (it.qtype !== "mcq-single") row.y = it.qtype;
  textRow(it.content.en, intern, row);
  const key = it.key || {};
  const kind = S.choiceKind(it.qtype);
  if (kind === "single") row.c = key.correct[0];
  else if (kind === "multi") row.c = key.correct.slice();
  // Other answer sets the exam also accepts (key.acceptSets, shipped order like c).
  if (kind === "multi" && Array.isArray(key.acceptSets) && key.acceptSets.length) row.ac = key.acceptSets.map(s => s.slice());
  if (it.qtype === "numeric") {
    if (Array.isArray(key.answers)) row.a = key.answers.slice();
    if (typeof key.tolerance === "number") row.tol = key.tolerance;
    if (Array.isArray(key.range)) row.rg = key.range.slice();
    if (key.integer === true) row.int = 1;
    if (key.decimals !== undefined) row.dp = key.decimals;
    if (key.unit !== undefined) row.u = intern(key.unit);
    if (key.entry === "fraction") row.fe = 1;
  }
  const k = {};
  if (Array.isArray(key.matrix)) k.mx = key.matrix;
  if (Array.isArray(key.match)) k.mt = key.match;
  if (Array.isArray(key.statementsTrue)) k.st = key.statementsTrue;
  if (Array.isArray(key.rubric)) k.rb = key.rubric.map(r => [intern(r.criterion), r.marks]);
  if (key.wordLimit !== undefined) k.wl = key.wordLimit;
  if (key.modelAnswer !== undefined) k.ma = intern(key.modelAnswer);
  if (Object.keys(k).length) row.k = k;
  if (it.set) row.p = setIndex(it.set);
  row.d = it.difficulty.label;
  row.lv = sortKeys(Object.fromEntries(Object.entries(it.packs).map(([p, v]) => [p, v.level])));
  row.tg = it.difficulty.toughness;
  const irt = it.difficulty.irt;
  if (irt && (irt.a !== null || irt.b !== null || irt.c !== null)) row.irt = [irt.a, irt.b, irt.c];
  row.r = it.rev;
  const resets = (it.revisions || []).filter(r => r.resetProgress === true).map(r => r.rev);
  if (resets.length) row.rr = resets[resets.length - 1];
  if (it.fig) row.fig = it.fig;
  if (it.syllabus.alsoIn && it.syllabus.alsoIn.length) row.al = it.syllabus.alsoIn.slice();
  if (it.math === "none") row.m = 0;
  // A previous-year question (origin "pyq", content/PYQ.md): where it sits in the real paper.
  const pyq = it.origin === "pyq" && it.provenance && it.provenance.pyq;
  if (pyq) {
    row.py = { e: pyq.exam, y: pyq.year, p: pyq.paper, n: pyq.question_number };
    if (pyq.shift) row.py.s = pyq.shift;
    if (pyq.section) row.py.x = pyq.section;
    if (pyq.key_source && pyq.key_source !== "official") row.py.k = pyq.key_source;
    // The answer may have changed since the exam (provenance.validUntil set): shown "As of <year>", kept out of practice.
    if (it.provenance.validUntil) row.py.a = 1;
    // Graded option marks (in shipped order: pyq items keep the printed order) and no negative marking.
    if (Array.isArray(pyq.optionMarks)) row.py.om = pyq.optionMarks.slice();
    if (pyq.noNegative) row.py.nn = 1;
    // The official key looks wrong (or no option is correct): kept in full papers, out of practice; the note is shown in the review.
    if (pyq.key_disputed) { row.py.kd = 1; if (pyq.key_dispute) row.py.dn = pyq.key_dispute; }
  }
  return row;
}

// A question link's payload (core/qlink.js): what a signed-out visitor of
// /<exam>/?q=<id> may see of one past-paper question. Since the release of
// 2026-11-27 (owner: "Yes go ahead") they answer it there, so the payload
// carries its answer: the index (0-3, in the shipped order of the options)
// of the one correct option, the paper's public key (key.correct, a single
// option; an item with any other key gets no payload). Still nothing that
// explains it. Allow-list: a shipping item of origin "pyq" with its
// provenance.pyq, not dropped, not key_disputed, no validUntil (its answer may
// have changed: "As of"), no graded option marks (they name the best option),
// not in a set (no passage), four options, a type whose stem is text, a list
// or statements (mcq-single, statement-count, match-list), and no figure other
// than an image. packs: the packs of this build that take it. Fields are
// copied one by one (never the item): the explanation, hint and why, and
// key.statementsTrue / key.match, never reach this file; of the key, only
// "answer", and keySource: whose key it is (provenance.pyq.key_source
// "official" or "official-copy" -> "official", "official-provisional" ->
// "provisional", "solved" -> "solved"; compliance F3, 2026-11-27), so the
// guest card says "Marked here by our solved key." as practice does.
// teaser (landing release, 2026-11-29): the explanation's opening words, at
// most TEASER_MAX characters cut at a word, which the signed-out landing
// shows blurred behind "Sign up free" (core/landing.js). Never the whole
// explanation: a short one is cut to half its words. tr: { <lang>: { stem,
// options, statements..., teaser } } for each reviewed translation.
// toughness and levels ({ <pack>: level }): what the practice floor reads (r18).
const LINK_QTYPES = ["mcq-single", "statement-count", "match-list"];
const TEASER_MAX = 140;
function teaserOf(text) {
  const t = String(text || "").replace(/\s+/g, " ").trim();
  if (!t) return "";
  const words = t.split(" ");
  let out = "";
  const cap = Math.min(TEASER_MAX, Math.floor(t.length / 2));
  for (const w of words) { if ((out ? out.length + 1 : 0) + w.length > cap) break; out += (out ? " " : "") + w; }
  return out.replace(/[,;:(\-–—]+$/, "");
}
const LINK_PARTS = ["statements", "listI", "listII"];
function linkPayload(it, packs) {
  const pyq = it.origin === "pyq" && it.provenance && it.provenance.pyq;
  if (!pyq || pyq.dropped === true || pyq.key_disputed || it.provenance.validUntil || Array.isArray(pyq.optionMarks)) return null;
  if (!LINK_QTYPES.includes(it.qtype) || it.set || !packs.length) return null;
  if (it.fig && it.fig.kind !== "img") return null;
  const c = it.content && it.content.en;
  if (!c || typeof c.stem !== "string" || !c.stem || !Array.isArray(c.options) || c.options.length !== 4) return null;
  const k = it.key && Array.isArray(it.key.correct) ? it.key.correct : null;
  if (!k || k.length !== 1 || !Number.isInteger(k[0]) || k[0] < 0 || k[0] > 3) return null;
  const out = { format: 1, kind: "question-link", id: it.id, bank: it.id.slice(0, it.id.indexOf(":")), rev: it.rev, packs: packs.slice(), qtype: it.qtype,
    stem: c.stem, options: c.options.slice(), answer: k[0] };
  // Its toughness and its level in each of those packs, so core/qlink.js accept can ask core/pyq.js
  // linkable (the practice floor) about the file itself. The host keeps serving files a later build
  // deleted (544 toughness-1 ones after r17), so a file without toughness, written before r18, is
  // treated as stale and never shown (r18).
  const tg = it.difficulty && it.difficulty.toughness;
  if (Number.isInteger(tg)) out.toughness = tg;
  const pk = it.packs || {};
  out.levels = Object.fromEntries(packs.filter(p => pk[p] && typeof pk[p].level === "string").map(p => [p, pk[p].level]));
  // Its syllabus topic (the landing's subject pill): where it sits, nothing about the answer.
  if (it.syllabus && typeof it.syllabus.topic === "string") out.topic = it.syllabus.topic;
  for (const f of LINK_PARTS) if (Array.isArray(c[f])) out[f] = c[f].slice();
  if (it.math === "none") out.math = "none";
  if (it.fig) out.fig = { kind: "img", src: it.fig.src, alt: typeof it.fig.alt === "string" ? it.fig.alt : "" };
  out.pyq = { exam: pyq.exam, year: pyq.year, paper: pyq.paper, n: pyq.question_number };
  if (pyq.shift) out.pyq.shift = pyq.shift;
  if (pyq.section) out.pyq.section = pyq.section;
  out.keySource = pyq.key_source === "solved" ? "solved" : pyq.key_source === "official-provisional" ? "provisional" : "official";
  const teaser = teaserOf(c.explanation);
  if (teaser) out.teaser = teaser;
  // Its reviewed translations (tr.status reviewed or approved at this rev), the same fields
  // in the same shipped order, so the landing shows the Marathi when the page is in Marathi
  // (tester B3, 2026-12-07); a translation missing a field isn't shipped.
  for (const lang of Object.keys(it.content).filter(l => l !== "en").sort()) {
    const m = it.content[lang];
    if (!m || !m.tr || !S.TR_SHIP.includes(m.tr.status) || m.tr.rev !== it.rev) continue;
    if (typeof m.stem !== "string" || !m.stem || !Array.isArray(m.options) || m.options.length !== 4) continue;
    if (LINK_PARTS.some(f => Array.isArray(c[f]) && !Array.isArray(m[f]))) continue;
    const tr = { stem: m.stem, options: m.options.slice() };
    for (const f of LINK_PARTS) if (Array.isArray(m[f])) tr[f] = m[f].slice();
    const tt = teaserOf(m.explanation);
    if (tt) tr.teaser = tt;
    (out.tr = out.tr || {})[lang] = tr;
  }
  return out;
}

// The manifest's previous-year index for a pack: every paper sitting
// (exam, year, paper, shift) with its question count, and the count per
// chapter, so the workspace can list the papers without downloading them.
function pyqKey(q) { return [q.exam, q.year, q.paper, q.shift || ""].join("|"); }
// A "How many of the above ...?" question (the signed-out landing's chart,
// core/landing.js): counted per paper as printed, shipped or not, as the
// paper entry's hm (absent when none), so n + dropped + leftOut is the
// paper's question count and hm of those ask it.
const HOW_MANY_RE = /\bhow many\b/i;
const howMany = (it) => !!(it.content && it.content.en && HOW_MANY_RE.test(String(it.content.en.stem || "")));

// Everything the build would write: { files: Map relPath -> Buffer, manifests: Map pack -> object }.
// The banks a pack may draw on: the ones its pack.json syllabus names (the
// pack/bank map: jee-main and jee-adv phy, chem, math-in; neet phy, chem, bio;
// upsc-pre and mpsc-pre gs, csat (+ ca, mh-gs); gre gre-v, gre-q). An item
// naming a pack whose syllabus doesn't use its bank isn't put in that pack.
// null: no pack.json, or one without a syllabus (no restriction).
// A pack.json with "contentHold" (E2.5 compliance F1: GRE until its
// originality search is recorded) gets no banks: nothing of its ships, so its
// pack.js has no manifest and its workspace says "coming soon". Delete the
// field (or set it to false) and rebuild to ship it again. The hold is about
// publishing: the local preview (--include-drafts) and the dev/test build
// (--include-reviewed) still include the pack (hold false).
function allowedBanks(root, id, cache, hold) {
  if (cache.has(id)) return cache.get(id);
  const file = path.join(root, "packs", id, "pack.json");
  const json = fs.existsSync(file) ? V.readJson(file) : null;
  const list = json && json.syllabus ? require("./build-packs.js").banksOf(json) : null;
  const out = hold && json && json.contentHold ? new Set() : list && list.length ? new Set(list) : null;
  cache.set(id, out);
  return out;
}

// What practice may serve, for a pack whose pack.json has practice.pyq (the
// years pinned for full papers, or the floor: the scholarship exams): the manifest's
// "practice" gives per topic its buckets as one string, "level|exam|year|flags|n"
// (then "|shift" for one medium's question) joined by ";" (exam "" and year 0 for
// our own questions; flags 1 toughness 1,
// 2 key_disputed, 4 the answer may have changed; one line per topic keeps pack.js
// small), so the workspace counts only the questions
// core/pyq.js inPractice lets through (core/runner.js ctx) without loading a
// chunk: the counts, the plan and the mini mock then never offer what can't be
// served (tester B1, 2026-12-07: every approved question reserved, "76 questions" shown).
function practicePyq(root, id, cache) {
  if (cache.has(id)) return cache.get(id);
  const file = path.join(root, "packs", id, "pack.json");
  const json = fs.existsSync(file) ? V.readJson(file) : null;
  const pp = json && json.practice && json.practice.pyq;
  const on = !!(pp && typeof pp === "object" && (pp.floor === true || Array.isArray(pp.reservedYears)));
  cache.set(id, on);
  return on;
}
// A past question the pack's practice.pyq.floor keeps out of practice (core/pyq.js belowFloor:
// rated easy in that pack, or toughness 1): it gets no question link for that pack.
function linkBelowFloor(root, id, it, cache) {
  if (!cache.has(id)) {
    const file = path.join(root, "packs", id, "pack.json");
    const json = fs.existsSync(file) ? V.readJson(file) : null;
    cache.set(id, !!(json && json.practice && json.practice.pyq && json.practice.pyq.floor === true));
  }
  if (!cache.get(id)) return false;
  return (it.packs[id] && it.packs[id].level) === "easy" || (it.difficulty && it.difficulty.toughness) === 1;
}
// The bucket key: "level|exam|year|flags", then "||shift" for a past question printed for one
// medium (provenance.pyq.shift), so the shift sits at field 5 both in a "practice" line
// ("key|n", where n is field 4) and in a "units" key, and practice counts per medium
// (core/runner.js practiceServes; tester B1, ea50bca5). A runner that reads only fields 0-4 still works.
function practiceBucket(it, level) {
  const y = it.origin === "pyq" && it.provenance && it.provenance.pyq;
  const flags = ((it.difficulty && it.difficulty.toughness) === 1 ? 1 : 0) | (y && y.key_disputed ? 2 : 0) | (y && it.provenance.validUntil ? 4 : 0);
  return [level, y ? y.exam : "", y ? y.year : 0, flags].join("|") + (y && y.shift ? "||" + y.shift : "");
}
// A "practice" line's entry for a bucket key and its count: n at field 4, the shift (if any) after it.
function practiceEntry(k, n) {
  const f = k.split("|");
  return f.slice(0, 4).join("|") + "|" + n + (f[5] ? "|" + f[5] : "");
}
// A passage's questions whose levels fall in more than one set difficulty (core/runner.js
// BUCKET: medium-hard counts as hard): the manifest's "units" lists them per chunk as
// "setId=key,key;setId=key" (key: practiceBucket, in shipped order), so the runner can count
// each passage at the level pickUnits serves it (Hard when any of its questions is) without
// loading a chunk, after dropping what practice won't serve, as practiceCount does. Passages
// at one difficulty aren't listed: their per-question counts already say it.
const UNIT_BUCKET = { easy: "easy", medium: "medium", "medium-hard": "hard", hard: "hard" };
function mixedUnits(sets) {
  const out = {};
  for (const [sid, s] of sets) {
    if (new Set(s.levels.map(l => UNIT_BUCKET[l] || "medium")).size < 2) continue;
    // The separators can't appear inside a key or ID (an exam name with a comma would be counted wrong).
    const bad = [sid].concat(...s.parts.values()).find(k => /[,;=]/.test(k));
    if (bad) throw new Error(`build-content: passage ${sid}: "${bad}" has a "," ";" or "=" the manifest's units can't carry`);
    for (const [chunk, keys] of s.parts) (out[chunk] = out[chunk] || []).push(sid + "=" + keys.join(","));
  }
  return Object.keys(out).length ? sortKeys(Object.fromEntries(Object.entries(out).map(([c, l]) => [c, l.join(";")]))) : null;
}

function compile(root, opts) {
  // Three outputs: approved items (what ships, content-dist/ and packs/<id>/manifest.json);
  // --include-drafts, a local preview (content-preview/, manifests say preview);
  // --include-reviewed, the dev/test build (content-test/, manifests say test):
  // reviewed and approved items, laid out exactly as an approved build would be
  // (manifest dir "content-dist/"), so a test server can serve content-test/ over
  // the published site. render.yaml copies neither content-preview/ nor content-test/.
  const statuses = opts.includeDrafts ? S.PREVIEW_STATUSES : opts.includeReviewed ? TEST_STATUSES : S.SHIP_STATUSES;
  const outRoot = opts.includeDrafts ? "content-preview" : opts.includeReviewed ? TEST_ROOT : "";
  const distRel = posix(path.join(outRoot, "content-dist"));
  const manifestDir = opts.includeReviewed ? "content-dist/" : distRel + "/";
  const bankCache = new Map();
  const files = new Map();
  const packChunks = {};   // pack -> [chunk meta]
  const packCounts = {};   // pack -> topic -> level -> qtype -> n
  const packBanks = {};    // pack -> Set(bank)
  const packAsOf = {};     // pack -> the latest review date of its items (YYYY-MM-DD)
  const packPyq = {};      // pack -> { papers: { key -> n }, chapters: { chapter -> n } }
  const packPractice = {}; // pack -> topic -> bucket (practiceBucket) -> n
  const packSets = {};     // pack -> Map(set id -> { levels, parts: Map(chunk -> [practiceBucket]) }) (mixedUnits)
  const pyqCfgCache = new Map();
  const pyqFloorCache = new Map();
  const bankMeta = {};     // bank -> { idPrefix, ids }
  const links = new Map(); // id without its bank prefix -> { payload, clash } (question links)
  const reports = [];

  for (const bank of banksOf(root)) {
    const report = V.validateBank(bank, { root, strict: opts.strict });
    reports.push(report);
    if (report.errors) continue;
    const bankDir = path.join(root, "content", bank);
    const syl = S.readSyllabus(V.readJson(path.join(bankDir, "syllabus.json")) || {});
    const { rows } = V.readBank(bankDir, bank);
    const items = rows.filter(r => r.item).map(r => ({ item: r.item, chapter: r.chapter }));
    const byId = new Map(items.map(r => [r.item.id, r.item]));
    const ships = (it) => statuses.includes(it.review.status) && !it.retired;
    const shipping = items.filter(r => r.item.qtype !== "set" && ships(r.item) && (!r.item.set || ships(byId.get(r.item.set))));

    // Chapters in syllabus order, then any others by name.
    const order = syl.chapters.map(c => c.id);
    const chapters = [...new Set(shipping.map(r => r.chapter))].sort((a, b) => {
      const ia = order.indexOf(a), ib = order.indexOf(b);
      return (ia < 0 ? 1e9 : ia) - (ib < 0 ? 1e9 : ib) || (a < b ? -1 : a > b ? 1 : 0);
    });
    const idPrefix = bank + ":";
    const idIndex = { format: 4, kind: "ids", bank, chunks: {}, renames: {}, retired: [] };
    let shipped = 0;
    for (const chapter of chapters) {
      // Items in shipped order: options (every language), why, blank choices
      // and keys permuted per item (content-schema.js shuffleItem).
      const list = shipping.filter(r => r.chapter === chapter).map(r => S.shuffleItem(r.item)).map(it => it.fig && it.fig.kind === "img" ? Object.assign({}, it, { fig: imgFig(root, bank, it.fig, files, distRel) }) : it);
      // The packs this chapter's chunk goes to; a chapter no pack takes (its
      // packs are held back, contentHold) isn't written at all.
      const packsHere = [...new Set(list.flatMap(it => Object.keys(it.packs)))].sort().filter(p => { const b = allowedBanks(root, p, bankCache, !opts.includeDrafts && !opts.includeReviewed); return !b || b.has(bank); });
      if (!packsHere.length) continue;
      shipped++;
      const short = chapter.startsWith(bank + ".") ? chapter.slice(bank.length + 1) : chapter;
      // English chunk
      const { strings, intern } = interner();
      const sets = [], setAt = new Map();
      const setIndex = (sid) => {
        if (!setAt.has(sid)) {
          const s = byId.get(sid);
          const entry = { id: sid, s: intern(s.content.en.stimulus) };
          if (s.fig) entry.fig = s.fig.kind === "img" ? imgFig(root, bank, s.fig, files, distRel) : s.fig;
          setAt.set(sid, sets.length);
          sets.push(entry);
        }
        return setAt.get(sid);
      };
      const questions = list.map(it => questionRow(it, intern, setIndex));
      const chunk = { format: 4, bank, chunk: chapter, lang: "en", count: questions.length, strings, questions };
      if (sets.length) chunk.sets = sets;
      const buf = Buffer.from(JSON.stringify(chunk));
      const hash = sha256(buf);
      const file = `${bank}/${short}.${hash.slice(0, 12)}.en.json`;
      files.set(distRel + "/" + file, buf);
      const meta = { id: chapter, bank, idPrefix, file, topics: (syl.chapters.find(c => c.id === chapter) || { topics: [] }).topics.slice(),
        count: questions.length, bytes: buf.length, sha256: hash };
      // Translations
      const langs = [...new Set(list.flatMap(it => Object.keys(it.content).filter(l => l !== "en")))].sort();
      const langMeta = {};
      for (const lang of langs) {
        const t = interner();
        const tSets = [], tSetAt = new Set();
        const rowsT = [];
        for (const it of list) {
          const c = it.content[lang];
          if (!c || !S.TR_SHIP.includes(c.tr.status) || c.tr.rev !== it.rev) continue;
          if (it.set) {
            const s = byId.get(it.set), sc = s.content[lang];
            if (!sc || !S.TR_SHIP.includes(sc.tr.status) || sc.tr.rev !== s.rev) continue;   // half-translated sets stay English
            if (!tSetAt.has(it.set)) { tSetAt.add(it.set); tSets.push({ id: it.set, s: t.intern(sc.stimulus) }); }
          }
          rowsT.push(textRow(c, t.intern, { id: it.id, r: it.rev }));
        }
        if (!rowsT.length) continue;
        const tr = { format: 4, kind: "tr", bank, chunk: chapter, lang, count: rowsT.length, strings: t.strings, questions: rowsT };
        if (tSets.length) tr.sets = tSets;
        const tb = Buffer.from(JSON.stringify(tr));
        const th = sha256(tb);
        const tf = `${bank}/${short}.${th.slice(0, 12)}.${lang}.json`;
        files.set(distRel + "/" + tf, tb);
        langMeta[lang] = { file: tf, count: rowsT.length, bytes: tb.length, sha256: th };
      }
      if (Object.keys(langMeta).length) meta.langs = langMeta;
      idIndex.chunks[chapter] = list.map(it => it.id.slice(idPrefix.length));
      // Question links (linkPayload): the shipped order of the options, as the chunk has them.
      for (const it of list) {
        // Not for a pack whose floor keeps it out of practice (core/pyq.js linkable refuses it there too):
        // a link opens a one-question practice set, so a toughness-1 past question had a back door (tester B3).
        const lp = linkPayload(it, packsHere.filter(p => it.packs[p] && !linkBelowFloor(root, p, it, pyqFloorCache)));
        if (!lp) continue;
        const sid = it.id.slice(idPrefix.length);
        if (links.has(sid)) { links.get(sid).clash = true; continue; }
        links.set(sid, { payload: lp });
      }
      // Packs
      for (const p of packsHere) {
        (packChunks[p] = packChunks[p] || []).push(meta);
        (packBanks[p] = packBanks[p] || new Set()).add(bank);
        const counts = (packCounts[p] = packCounts[p] || {});
        for (const it of list) {
          if (!it.packs[p]) continue;
          for (const e of (it.review && it.review.log) || []) if (typeof e.at === "string" && e.at > (packAsOf[p] || "")) packAsOf[p] = e.at.slice(0, 10);
          const lv = it.packs[p].level, t = it.syllabus.topic;
          counts[t] = counts[t] || {};
          counts[t][lv] = counts[t][lv] || {};
          counts[t][lv][it.qtype] = (counts[t][lv][it.qtype] || 0) + 1;
          if (practicePyq(root, p, pyqCfgCache) && it.qtype !== "set") {
            const k = practiceBucket(it, lv);
            const T = (packPractice[p] = packPractice[p] || {});
            const B = (T[t] = T[t] || {});
            B[k] = (B[k] || 0) + 1;
          }
          if (it.set) {
            const S = (packSets[p] = packSets[p] || new Map());
            if (!S.has(it.set)) S.set(it.set, { levels: [], parts: new Map() });
            const s = S.get(it.set);
            s.levels.push(lv);
            if (!s.parts.has(chapter)) s.parts.set(chapter, []);
            s.parts.get(chapter).push(practiceBucket(it, lv));
          }
          if (it.origin === "pyq" && it.provenance && it.provenance.pyq) {
            const P = (packPyq[p] = packPyq[p] || { papers: {}, chapters: {}, howMany: {} });
            const k = pyqKey(it.provenance.pyq);
            P.papers[k] = (P.papers[k] || 0) + 1;
            if (howMany(it)) P.howMany[k] = (P.howMany[k] || 0) + 1;
            P.chapters[chapter] = (P.chapters[chapter] || 0) + 1;
          }
        }
      }
    }
    // Past-paper questions that don't ship, per paper and pack: dropped by the examiner (retired,
    // provenance.pyq.dropped) or left out by us (flagged: a disputed official key), so
    // the paper card can say which is which.
    for (const r of items) {
      const it = r.item, q = it.origin === "pyq" && it.provenance && it.provenance.pyq;
      if (!q || it.qtype === "set" || ships(it)) continue;
      for (const p of Object.keys(it.packs || {})) {
        const b = allowedBanks(root, p, bankCache, !opts.includeDrafts && !opts.includeReviewed);
        if (b && !b.has(bank)) continue;
        const P = (packPyq[p] = packPyq[p] || { papers: {}, chapters: {}, howMany: {} });
        const k = pyqKey(q), kind = q.dropped === true ? "dropped" : "leftOut";
        if (howMany(it)) P.howMany[k] = (P.howMany[k] || 0) + 1;
        (P[kind] = P[kind] || {})[k] = (P[kind][k] || 0) + 1;
      }
    }
    if (!shipped) continue;
    for (const r of items) {
      for (const old of r.item.renamedFrom || []) idIndex.renames[old] = r.item.id;
      if (r.item.review.status === "retired") idIndex.retired.push(r.item.id);
    }
    idIndex.renames = sortKeys(idIndex.renames);
    idIndex.retired.sort();
    const ib = Buffer.from(JSON.stringify(idIndex));
    const ih = sha256(ib);
    const idFile = `${bank}/ids.${ih.slice(0, 12)}.json`;
    files.set(distRel + "/" + idFile, ib);
    bankMeta[bank] = { idPrefix, ids: { file: idFile, bytes: ib.length, sha256: ih } };
    // The local preview also lists every item's review status (tests/qtype-harness.html reads it: past-paper
    // items live in pyq-*.jsonl files, not in their chapter's file).
    if (opts.includeDrafts) files.set(posix(path.join(outRoot, "status", bank + ".json")), Buffer.from(JSON.stringify(Object.fromEntries(items.map(r => [r.item.id, r.item.review.status])))));
  }

  // Question links: one file per allow-listed item, named by its ID without
  // the bank prefix; an ID two banks share gets no link (neither file).
  // Each pack's list of the IDs that got a file here (r21): the host goes on serving a file a later
  // build deleted (8a36xzh9t7, a6mpw6sf1x, with their old toughness), so core/qlink.js refuses an ID
  // that isn't on its pack's list. Named by its hash, so a new build is a new name; the manifest's
  // linkIds says which.
  const packLinks = {};
  for (const short of [...links.keys()].sort()) {
    const l = links.get(short);
    if (l.clash) continue;
    files.set(distRel + "/q/" + short + ".json", Buffer.from(JSON.stringify(l.payload)));
    for (const p of l.payload.packs) (packLinks[p] = packLinks[p] || []).push(short);
  }
  const linkIdsMeta = {};
  for (const p of Object.keys(packLinks).sort()) {
    const lb = Buffer.from(JSON.stringify({ format: 1, kind: "question-link-ids", pack: p, ids: packLinks[p] }));
    const lh = sha256(lb);
    const lf = `links/${p}.${lh.slice(0, 12)}.json`;
    files.set(distRel + "/" + lf, lb);
    linkIdsMeta[p] = { file: lf, count: packLinks[p].length, bytes: lb.length, sha256: lh };
  }

  const manifests = new Map();
  for (const p of Object.keys(packChunks).sort()) {
    const chunks = packChunks[p];
    const banks = sortKeys(Object.fromEntries([...packBanks[p]].map(b => [b, bankMeta[b]])));
    const counts = sortKeys(Object.fromEntries(Object.entries(packCounts[p]).map(([t, lv]) =>
      [t, sortKeys(Object.fromEntries(Object.entries(lv).map(([l, q]) => [l, sortKeys(q)])))])));
    let total = 0;
    for (const lv of Object.values(counts)) for (const q of Object.values(lv)) for (const n of Object.values(q)) total += n;
    const version = sha256(JSON.stringify([chunks.map(c => [c.file, c.langs ? Object.values(c.langs).map(l => l.file) : []]), Object.values(banks).map(b => b.ids.file)])).slice(0, 12);
    const m = { format: 1, pack: p, dataFormat: 4, release: 1, dir: manifestDir, version, generator: GENERATOR };
    // asOf: the content's date, the latest review step of any item in it
    // (deterministic: the same banks always build the same manifest). The
    // admin content-status page (admin.html) shows it as the build's date.
    if (packAsOf[p]) m.asOf = packAsOf[p];
    if (opts.includeDrafts) { m.preview = true; m.statuses = statuses.slice(); }
    if (opts.includeReviewed) { m.test = true; m.statuses = statuses.slice(); }
    Object.assign(m, { banks, chunks, counts, total });
    if (packPractice[p]) {
      m.practice = sortKeys(Object.fromEntries(Object.entries(packPractice[p]).map(([t, b]) =>
        [t, Object.keys(b).sort().map(k => practiceEntry(k, b[k])).join(";")])));
    }
    const units = packSets[p] ? mixedUnits(packSets[p]) : null;
    if (units) m.units = units;
    if (linkIdsMeta[p]) m.linkIds = linkIdsMeta[p];
    if (packPyq[p]) {
      m.pyq = {
        papers: Object.keys(packPyq[p].papers).sort().map(k => {
          const [exam, year, paper, shift] = k.split("|");
          const o = { exam, year: Number(year), paper, n: packPyq[p].papers[k] };
          if ((packPyq[p].dropped || {})[k]) o.dropped = packPyq[p].dropped[k];
          if ((packPyq[p].leftOut || {})[k]) o.leftOut = packPyq[p].leftOut[k];
          if (packPyq[p].howMany[k]) o.hm = packPyq[p].howMany[k];
          if (shift) o.shift = shift;
          return o;
        }),
        chapters: sortKeys(packPyq[p].chapters),
      };
    }
    manifests.set(p, m);
  }
  for (const [p, m] of manifests) files.set(posix(path.join(outRoot, "packs", p, "manifest.json")), Buffer.from(JSON.stringify(m, null, 2) + "\n"));
  return { files, manifests, reports, distRel, outRoot };
}

// Files under dir (relative to root, posix), recursively.
function listFiles(root, rel) {
  const abs = path.join(root, rel);
  if (!fs.existsSync(abs)) return [];
  const out = [];
  for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
    const r = rel + "/" + e.name;
    if (e.isDirectory()) out.push(...listFiles(root, r)); else out.push(r);
  }
  return out.sort();
}

// Earlier build output that this build no longer produces.
function staleFiles(root, built) {
  const stale = listFiles(root, built.distRel).filter(f => !built.files.has(f));
  const packsDir = path.join(root, built.outRoot, "packs");
  // The test build owns everything under content-test/packs/.
  if (built.outRoot === TEST_ROOT) stale.push(...listFiles(root, posix(path.join(TEST_ROOT, "packs"))).filter(f => !built.files.has(f)));
  else if (fs.existsSync(packsDir)) {
    for (const id of fs.readdirSync(packsDir).sort()) {
      const rel = posix(path.join(built.outRoot, "packs", id, "manifest.json"));
      if (built.files.has(rel) || !fs.existsSync(path.join(root, rel))) continue;
      const m = V.readJson(path.join(root, rel));
      if (m && m.generator === GENERATOR) stale.push(rel);   // never a hand-made or build-bank.js manifest
    }
  }
  return stale;
}

function build(opts = {}) {
  const root = opts.root || S.ROOT;
  const built = compile(root, opts);
  const failed = built.reports.filter(r => r.errors);
  const result = { ...built, failed, written: [], removed: [], outOfDate: [] };
  if (failed.length) return result;
  // The test build also writes what the page needs to run it: each pack's
  // pack.js with its test manifest embedded, and the picker's registry with
  // those packs "ready" (content-test/packs/...; tools/build-packs.js does the
  // embedding exactly as for an approved build).
  if (opts.includeReviewed && root === S.ROOT) {
    const BP = require("./build-packs.js");
    const manifests = Object.fromEntries(built.manifests);
    for (const p of built.manifests.keys()) {
      if (!fs.existsSync(path.join(root, "packs", p, "pack.json")) || p === "sat") continue;
      built.files.set(posix(path.join(TEST_ROOT, "packs", p, "pack.js")), Buffer.from(BP.built(p, { manifests })));
    }
    built.files.set(posix(path.join(TEST_ROOT, "packs", "registry.js")), Buffer.from(BP.registrySource({ manifests })));
  }
  for (const [rel, buf] of built.files) {
    const abs = path.join(root, rel);
    const same = fs.existsSync(abs) && fs.readFileSync(abs).equals(buf);
    if (same) continue;
    if (opts.check) { result.outOfDate.push(rel); continue; }
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, buf);
    result.written.push(rel);
  }
  for (const rel of staleFiles(root, built)) {
    if (opts.check) { result.outOfDate.push(rel + " (stale)"); continue; }
    fs.unlinkSync(path.join(root, rel));
    result.removed.push(rel);
    const dir = path.dirname(path.join(root, rel));
    if (fs.readdirSync(dir).length === 0) fs.rmdirSync(dir);   // a folder only the build's files were in
  }
  // Copy manifests into pack.js where the pack has a manifest block (not for previews).
  if (!opts.includeDrafts && !opts.includeReviewed && !opts.check && root === S.ROOT) {
    const BP = require("./build-packs.js");
    // Every platform pack (not SAT, whose manifest is build-bank.js's): a pack
    // whose content stopped shipping gets its manifest block emptied again.
    for (const p of BP.packIds().filter(id => id !== "sat")) {
      const js = path.join(root, "packs", p, "pack.js");
      if (fs.existsSync(js) && /\/\/ BEGIN manifest\.json/.test(fs.readFileSync(js, "utf8"))) {
        if (BP.update(p, false) === "written") result.written.push(posix(path.join("packs", p, "pack.js")));
      }
    }
    if (BP.updateRegistry(false) === "written") result.written.push("packs/registry.js");
  }
  return result;
}

module.exports = { build, compile, questionRow, textRow, linkPayload, teaserOf, TEASER_MAX, LINK_QTYPES, GENERATOR, TEST_ROOT, TEST_STATUSES };

if (require.main === module) {
  const args = process.argv.slice(2);
  const ri = args.indexOf("--root");
  const opts = { includeDrafts: args.includes("--include-drafts"), includeReviewed: args.includes("--include-reviewed"), check: args.includes("--check"), strict: args.includes("--strict"), root: ri >= 0 ? path.resolve(args[ri + 1]) : undefined };
  const r = build(opts);
  if (r.failed.length) {
    for (const rep of r.failed) console.log(V.format(rep, true));
    console.log("build-content: validation failed; nothing written");
    process.exit(1);
  }
  const banks = r.reports.map(x => x.bank);
  console.log(`build-content: ${banks.length} bank(s) (${banks.join(", ") || "none"}), ${opts.includeDrafts ? "approved + drafts (PREVIEW, content-preview/)" : opts.includeReviewed ? "reviewed + approved (DEV/TEST ONLY, content-test/, never published)" : "approved only"}`);
  for (const [p, m] of r.manifests) console.log(`  pack ${p}: ${m.chunks.length} chunk(s), ${m.total} question(s), ${m.chunks.reduce((a, c) => a + c.bytes, 0)} bytes, version ${m.version}`);
  if (!r.manifests.size) console.log("  no items ship" + (opts.includeDrafts ? "" : " yet (none approved); try --include-drafts for a local preview"));
  if (opts.check) {
    if (r.outOfDate.length) { r.outOfDate.forEach(f => console.log("  OUT OF DATE " + f)); process.exit(1); }
    console.log("  up to date");
  } else {
    r.written.forEach(f => console.log("  wrote " + f));
    r.removed.forEach(f => console.log("  removed " + f));
  }
}
