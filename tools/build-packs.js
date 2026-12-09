#!/usr/bin/env node
/*
 * Copies each exam pack's pack.json (platform plan E1.2) and content
 * manifest.json (E1.3) into its pack.js, so the page gets the pack from one
 * synchronous script, with no fetch and no build step for the page itself:
 *
 *   node tools/build-packs.js           rewrite the blocks in packs/<id>/pack.js
 *                                       and packs/registry.js
 *   node tools/build-packs.js --check   exit 1 if any of them is out of date (or
 *                                       a pack doesn't pass EXAM_PACKS.check or
 *                                       checkFacts); checkFacts warnings ("warn")
 *                                       print but exit 0
 *
 * The pack.json block runs from the line "// BEGIN pack.json" to
 * "// END pack.json" and becomes `const PACK = <pack.json>;`. pack.json must be
 * valid JSON whose id is its folder name. When the pack has a manifest.json
 * (written by the content build: `node build-bank.js` for SAT, which runs this
 * too), the "// BEGIN manifest.json" ... "// END manifest.json" block becomes
 * `const MANIFEST = <manifest.json>;`, and its pack must be the folder name.
 * tests/pack-test.js and tests/loader-test.js run the check.
 *
 * E1.8: every pack with a pack.json gets a pack.js. A pack that has none yet
 * gets one from TEMPLATE below (after that it is a normal source file: hooks
 * may be added by hand; only the blocks are rewritten). Its
 * "// BEGIN names" ... "// END names" block becomes `const NAMES = {...};`:
 * the chapter and topic names of the content banks the pack's syllabus uses
 * (content/<bank>/syllabus.json), which the plan-shaped pack.json files leave
 * out, as { chapters: { chapterId: { name, topics: [[topicId, name], ...] } } }
 * (a chapter's topics: the pack's own list, else the bank's topics marked as
 * in this pack, else all of them). packs/registry.js is the exam picker's list
 * of every pack (EXAM_CATALOG): id, name, one-line description, status and
 * whether practice is ready (pack.js embeds a content manifest), in ORDER.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const PACKS = path.join(ROOT, "packs");
const CONTENT = path.join(ROOT, "content");
const REGISTRY = path.join(PACKS, "registry.js");
// The picker's order (the owner's route list, 2026-11-15; the scholarship exams first,
// 2026-12-06: the home page's main choices); other packs follow by id.
const ORDER = ["msse-4", "msse-7", "sat", "jee-main", "jee-adv", "neet", "upsc-pre", "mpsc-pre", "gre"];
const block = (name) => new RegExp("([ \\t]*)(\\/\\/ BEGIN " + name.replace(/\./g, "\\.") + "[^\\n]*\\n)[\\s\\S]*?(\\n[ \\t]*\\/\\/ END " + name.replace(/\./g, "\\.") + ")");
const BLOCKS = [
  { file: "pack.json", name: "PACK", idField: "id", re: block("pack.json") },
  { file: "manifest.json", name: "MANIFEST", idField: "pack", optional: true, re: block("manifest.json") },
];
const NAMES_RE = block("names");

// Fields of pack.json that are notes for us, not facts for the page:
// published pack.js leaves them out (compliance F12, E1.8). trademark.rules
// holds legal-process notes, trademark.source internal file paths.
// contentHold (E2.5 compliance F1) holds the pack's questions back from the
// build (tools/build-content.js); its reason is a note for us.
// paused (owner, 2026-12-06: civil-services exams paused) is the registry's
// to say (catalog below), so pausing or resuming a pack leaves its pack.js as it is.
const INTERNAL = [["trademark", "rules"], ["trademark", "source"], ["contentHold"], ["paused"]];
// Notes wherever they sit (compliance N1, 2026-12-09): a chapter's weightSource and a
// source's byConductingBody back checkFacts below; the page reads neither.
const NOTE_KEYS = ["weightSource", "byConductingBody"];
function dropNotes(o) {
  let cut = false;
  if (Array.isArray(o)) { for (const x of o) cut = dropNotes(x) || cut; return cut; }
  if (!o || typeof o !== "object") return false;
  for (const k of Object.keys(o)) {
    if (NOTE_KEYS.includes(k)) { delete o[k]; cut = true; } else cut = dropNotes(o[k]) || cut;
  }
  return cut;
}
// pack.json as published: as written when it has none of INTERNAL or
// NOTE_KEYS, else without them (re-serialised, two-space indent).
function published(text) {
  // "paused" goes as its own line first (owner, 2026-12-08: SAT, JEE, NEET and GRE paused), so
  // a pack.json with no other note keeps its own layout: pausing never rewrites its pack.js.
  if (/^[ \t]*"paused":/m.test(text)) {
    const without = text.replace(/^[ \t]*"paused":[ \t]*(true|false),[ \t]*\r?\n/m, "");
    try { if (!("paused" in JSON.parse(without))) text = without; } catch (_) { /* left to the general cut below */ }
  }
  const data = JSON.parse(text);
  let cut = false;
  for (const [a, b] of INTERNAL) {
    if (b === undefined) { if (a in data) { delete data[a]; cut = true; } }
    else if (data[a] && typeof data[a] === "object" && b in data[a]) { delete data[a][b]; cut = true; }
  }
  if (dropNotes(data)) cut = true;
  return cut ? JSON.stringify(data, null, 2) : text.trim();
}

// Facts the page states that EXAM_PACKS.check can't see (compliance N1, N2, 2026-12-09).
// N1: core/workspace.js weightKind labels a chapter's share "about N% (official)" when it
// has a weight, estimated isn't true and its method is no past-paper count. Such a chapter
// names its weightSource: a source (top-level sources or facts.sources) marked
// byConductingBody: true, with an https url. An error: build-packs --check fails.
// N2: a live (unpaused) pack whose facts.verifiedOn is over FRESH_DAYS old, or missing,
// gets a warning (not a failure), so the yearly re-verification isn't forgotten.
const FRESH_DAYS = 180;
const PYQ_COUNT_RE = /pyq-count-(\d{4})-(\d{4})/; // as core/workspace.js weightKind
function weightedChapters(pack) {
  const syl = pack.syllabus, out = [];
  if (Array.isArray(syl)) { for (const e of syl) for (const c of e.chapters || []) out.push(c); }
  else if (syl) { for (const sec of syl.sections || []) for (const d of sec.domains || []) for (const t of d.topics || []) out.push(t); }
  return out.filter(c => c && typeof c.weight === "number" && Number.isFinite(c.weight));
}
// { errors: [msg], warnings: [msg] } for one parsed pack.json. opts.today: "YYYY-MM-DD"
// (default: today, UTC), for tests.
function checkFacts(pack, opts) {
  const errors = [], warnings = [];
  const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
  const sources = Object.assign({}, isObj(pack.sources) ? pack.sources : {}, pack.facts && isObj(pack.facts.sources) ? pack.facts.sources : {});
  for (const c of weightedChapters(pack)) {
    if (c.estimated === true || PYQ_COUNT_RE.test(typeof c.method === "string" ? c.method : "")) continue;
    const at = "chapter " + c.id + " (shown as an official share)";
    const s = c.weightSource;
    if (typeof s !== "string" || !s) { errors.push(at + ": needs weightSource, the id of a source published by the conducting body (or mark the weight estimated: true)"); continue; }
    const src = sources[s];
    if (!isObj(src)) errors.push(at + ": weightSource " + s + " is not in sources");
    else if (src.byConductingBody !== true || typeof src.url !== "string" || !/^https:\/\/[^\s/]+\.[^\s/]+/.test(src.url)) errors.push(at + ": source " + s + " needs byConductingBody: true and an https url");
  }
  if (pack.paused !== true) {
    const v = pack.facts && pack.facts.verifiedOn;
    const today = (opts && opts.today) || new Date().toISOString().slice(0, 10);
    if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v))) warnings.push("facts.verifiedOn is missing: verify the pack's facts against the conducting body's documents and record the date");
    else {
      const days = Math.floor((Date.parse(today) - Date.parse(v)) / 86400000);
      if (days > FRESH_DAYS) warnings.push("facts.verifiedOn is " + v + ", " + days + " days ago (over " + FRESH_DAYS + "): re-verify the pack's facts against the conducting body's current documents");
    }
  }
  return { errors, warnings };
}

// A pack id: also a folder name and part of a URL. Nothing else from pack.json
// ever goes into generated code except through JSON (security review
// 2026-11-18: a pack name pasted into this comment could close it and run).
const ID_RE = /^[a-z0-9][a-z0-9-]{1,19}$/;
const TEMPLATE = (id) => {
  if (!ID_RE.test(id)) throw new Error("invalid pack id " + JSON.stringify(id));
  return `/*
 * An exam pack (platform E1.8): registers its pack.json with
 * core/exam-packs.js. Written by tools/build-packs.js from its template; the
 * blocks between the BEGIN/END lines are copies it rewrites (never edit them by
 * hand): pack.json, and NAMES, the chapter and topic names of the content
 * banks the syllabus uses (content/<bank>/syllabus.json). Hooks for anything
 * pack.json can't say go in HOOKS. The page loads this file only when this
 * exam's workspace opens (core/exam-router.js).
 */
(function (root) {
  "use strict";

  // BEGIN pack.json (tools/build-packs.js)
  const PACK = null;
  // END pack.json

  // BEGIN names (tools/build-packs.js)
  const NAMES = null;
  // END names

  // BEGIN manifest.json (tools/build-content.js, tools/build-packs.js)
  const MANIFEST = null;
  // END manifest.json

  const HOOKS = { names: NAMES };

  root.EXAM_PACKS.register(PACK, HOOKS);
  // The content manifest of the pack's approved questions (null until a bank
  // ships): core/loader.js then finds and loads its chunks.
  if (MANIFEST) root.LOADER.register(MANIFEST);
})(typeof self !== "undefined" ? self : globalThis);
`;
};

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const enText = (v) => (v && typeof v === "object" ? v.en : v) || "";
// A { mr, en } text as the registry carries it: language codes with non-empty strings only.
const langText = (v) => Object.fromEntries(Object.entries(v && typeof v === "object" ? v : {}).filter(([k, x]) => /^[a-z]{2}$/.test(k) && typeof x === "string" && x));

// The banks a pack's syllabus draws on: the plan's shape names one per entry;
// the model shape lists them (syllabus.banks / bankFiles, or each subject's bank).
function banksOf(pack) {
  const syl = pack.syllabus;
  const out = new Set();
  if (Array.isArray(syl)) for (const e of syl) { if (e.bank) out.add(e.bank); }
  else if (syl) {
    for (const b of syl.banks || []) out.add(b);
    for (const b of Object.keys(syl.bankFiles || {})) out.add(b);
    for (const s of syl.subjects || []) if (s.bank) out.add(s.bank);
  }
  return [...out];
}

// The chapters a pack names, with its own topic lists where it has them.
function chaptersOf(pack) {
  const syl = pack.syllabus, out = new Map();
  if (Array.isArray(syl)) {
    for (const e of syl) for (const c of e.chapters || []) out.set(c.id, (c.topics || []).map(t => t.id));
  } else if (syl) {
    for (const sec of syl.sections || []) for (const d of sec.domains || []) for (const t of d.topics || []) out.set(t.id, Array.isArray(t.topics) ? t.topics.map(x => x.id || x) : null);
  }
  return out;
}

// { chapters: { id: { name, topics: [[id, name], ...] } } } from the banks' syllabi.
function namesFor(id, pack) {
  const bankChapters = new Map();
  for (const bank of banksOf(pack)) {
    const file = path.join(CONTENT, bank, "syllabus.json");
    if (!fs.existsSync(file)) continue;
    for (const c of readJson(file).chapters || []) bankChapters.set(c.id, c);
  }
  const chapters = {};
  for (const [cid, own] of chaptersOf(pack)) {
    const c = bankChapters.get(cid);
    if (!c) continue;
    const all = (c.topics || []).map(t => ({ id: t.id, name: enText(t.name), in: t.in }));
    const byId = new Map(all.map(t => [t.id, t]));
    let list;
    if (own && own.length) list = own.map(tid => byId.get(tid) || { id: tid, name: "" });
    else {
      const mine = all.filter(t => Array.isArray(t.in) && t.in.includes(id));
      list = mine.length || all.some(t => Array.isArray(t.in)) ? mine : all;
    }
    chapters[cid] = { name: enText(c.name), topics: list.filter(t => t.name).map(t => [t.id, t.name]) };
  }
  return { chapters };
}

// NAMES as JSON with one chapter per line (diff-friendly, and small).
function namesJson(names) {
  const ids = Object.keys(names.chapters);
  if (!ids.length) return "{ \"chapters\": {} }";
  return "{\n  \"chapters\": {\n" + ids.map(k => "    " + JSON.stringify(k) + ": " + JSON.stringify(names.chapters[k])).join(",\n") + "\n  }\n}";
}

function fill(src, re, ind0, decl) {
  return src.replace(re, (_, ind, begin, end) => ind + begin + ind + decl.split("\n").join("\n" + ind) + ";" + end);
}

// pack.js with its blocks filled from pack.json, manifest.json and the banks'
// names (the text it should have). A missing pack.js starts from TEMPLATE.
// opts.manifests ({ id: manifest object }): the content manifests to embed
// instead of packs/<id>/manifest.json (tools/build-content.js --include-reviewed,
// whose test pack.js files go to content-test/, never to packs/). A pack.js
// with a manifest block and no manifest gets `const MANIFEST = null;`.
function manifestJson(id, opts) {
  // (SAT's manifest is always build-bank.js's packs/sat/manifest.json.)
  if (opts && opts.manifests && id !== "sat") return opts.manifests[id] ? JSON.stringify(opts.manifests[id], null, 2) + "\n" : null;
  const file = path.join(PACKS, id, "manifest.json");
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
}

// A JSON text as a JS expression: re-checked as JSON, and written back
// unchanged (the existing packs' bytes stay as they are) only when it can't
// carry anything but data: no "</", "<!--" or line/paragraph separators.
function asCode(text) {
  const data = JSON.parse(text);
  if (/<\/|<!--|\u2028|\u2029/.test(text)) return JSON.stringify(data, null, 2).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  return text.trim();
}

function built(id, opts) {
  if (!ID_RE.test(id)) throw new Error("invalid pack id " + JSON.stringify(id));
  const dir = path.join(PACKS, id);
  const jsFile = path.join(dir, "pack.js");
  const packJson = readJson(path.join(dir, "pack.json"));
  let src = fs.existsSync(jsFile) ? fs.readFileSync(jsFile, "utf8") : TEMPLATE(id);
  for (const b of BLOCKS) {
    const json = b.optional ? manifestJson(id, opts) : fs.readFileSync(path.join(dir, b.file), "utf8");
    if (json === null) {
      if (b.re.test(src)) src = fill(src, b.re, "", "const " + b.name + " = null");
      continue;
    }
    const data = JSON.parse(json);
    if (data[b.idField] !== id) throw new Error(`packs/${id}/${b.file}: ${b.idField} is ${JSON.stringify(data[b.idField])}, not ${JSON.stringify(id)}`);
    if (!b.re.test(src)) throw new Error(`packs/${id}/pack.js: no "// BEGIN ${b.file}" ... "// END ${b.file}" block`);
    src = fill(src, b.re, "", "const " + b.name + " = " + asCode(b.file === "pack.json" ? published(json) : json));
  }
  if (NAMES_RE.test(src)) src = fill(src, NAMES_RE, "", "const NAMES = " + namesJson(namesFor(id, packJson)));
  return src;
}

// Every pack with a pack.json, in picker order.
function packIds() {
  const ids = fs.readdirSync(PACKS).filter(d => fs.existsSync(path.join(PACKS, d, "pack.json")));
  const rank = (id) => (ORDER.includes(id) ? ORDER.indexOf(id) : ORDER.length);
  return ids.sort((a, b) => rank(a) - rank(b) || (a < b ? -1 : a > b ? 1 : 0));
}

function hasRunnableContent(id, opts) {
  const js = path.join(PACKS, id, "pack.js");
  return manifestJson(id, opts) !== null && fs.existsSync(js) && BLOCKS[1].re.test(fs.readFileSync(js, "utf8"));
}

// { chapters, of }: the syllabus chapters that have questions for this pack in
// its content manifest (manifest counts are per topic; a chunk is a chapter),
// out of all the chapters its syllabus names.
function coverageOf(id, pack, opts) {
  const all = chaptersOf(pack);
  const m = JSON.parse(manifestJson(id, opts));
  const counts = m.counts || {};
  let n = 0;
  for (const c of m.chunks || []) {
    if (!all.has(c.id)) continue;
    const has = (c.topics || []).some(t => Object.values(counts[t] || {}).some(q => Object.values(q).some(k => k > 0)));
    if (has) n++;
  }
  return { chapters: n, of: all.size };
}

// Whether the parent signs up and the child practises in the parent's account
// (Marathi-first screens, 2026-12-06): same rule as core/i18n.js parentsFor.
function parentsSignUp(a) {
  if (!a || typeof a !== "object") return false;
  if (a.signUpBy === "parent") return true;
  return Array.isArray(a.typicalAge) && a.typicalAge.length > 0 && a.typicalAge.every(n => typeof n === "number" && n <= 13);
}

// The picker's list (packs/registry.js).
function catalog(opts) {
  return packIds().map(id => {
    const p = readJson(path.join(PACKS, id, "pack.json"));
    return {
      id,
      name: enText(p.names) || id,
      description: enText(p.description),
      // The card's one-line tagline (pack.json tagline), when the pack has one.
      ...(enText(p.tagline) ? { tagline: enText(p.tagline) } : {}),
      // The page's language before the pack itself has loaded (core/i18n.js): its
      // languages.default ("mr" for the scholarship packs), and parents: true when the
      // parent signs up for the child (audience.signUpBy "parent", or a typicalAge of
      // 13 or under, as core/i18n.js parentsFor reads pack.json). Absent otherwise.
      ...(p.languages && typeof p.languages.default === "string" && p.languages.default !== "en" ? { lang: p.languages.default } : {}),
      ...(parentsSignUp(p.audience) ? { parents: true } : {}),
      status: p.status || "hidden",
      // Practice runs only from built, reviewed content that the page loads:
      // a content manifest embedded in pack.js (its manifest block).
      practice: hasRunnableContent(id, opts) ? "ready" : "soon",
      // Chapters with questions for this pack / chapters in its syllabus (the
      // admin Content tab; plans and the picker no longer show it).
      ...(hasRunnableContent(id, opts) && id !== "sat" ? { coverage: coverageOf(id, p, opts) } : {}),
      // Whether under-18s are expected (pack.json audience.minorsExpected), and
      // whether its content is held back (contentHold; only that it is, never
      // its reason): a parent's exam checklist offers neither kind (parent.js).
      // A main choice on the home page (pack.json picker: the scholarship exams), with its
      // card title in each language it has ({ mr, en }); core/workspace.js shows these first.
      ...(p.picker && p.picker.featured === true ? { featured: true, title: langText(p.picker.title) } : {}),
      // Its catalogue (pack.json picker.category; owner, 2026-12-08: "scholarship", the home page's
      // "Scholarship exams" cards, core/workspace.js), with the class it is for ({ mr, en }), and
      // what the card's button offers a visitor: the landing's questions (landing.five, all from
      // landingFrom's paper; tests/scholarship-only-test.js checks each payload's year).
      ...(p.picker && typeof p.picker.category === "string" && /^[a-z][a-z-]{1,19}$/.test(p.picker.category) ? { category: p.picker.category } : {}),
      ...(p.picker && p.picker.grade ? { grade: langText(p.picker.grade) } : {}),
      ...(p.landing && Array.isArray(p.landing.five) && p.landing.five.length && p.landingFrom && Number.isInteger(p.landingFrom.year)
        ? { tryFive: { n: Math.min(5, p.landing.five.length), year: p.landingFrom.year } } : {}),
      minorsExpected: !!(p.audience && p.audience.minorsExpected === true),
      ...(p.contentHold ? { contentHold: true } : {}),
      // A paused pack (pack.json "paused": true; owner, 2026-12-06): on no picker,
      // search or link, and its address shows the paused message
      // (core/exam-router.js). Deleting the line in pack.json brings it back.
      ...(p.paused === true ? { paused: true } : {}),
      // Its content hash: a changed pack is fetched again, not taken from the HTTP cache.
      script: "packs/" + id + "/pack.js?v=" + require("crypto").createHash("sha256").update(built(id, opts)).digest("hex").slice(0, 8),
    };
  });
}

function registrySource(opts) {
  return `/*
 * The exam picker's list of every exam pack (platform E1.8), written by
 * \`node tools/build-packs.js\` from packs/<id>/pack.json: never edit by hand.
 * practice "ready": the pack has reviewed, runnable content (pack.js embeds
 * its content manifest); "soon": its workspace shows the pattern and syllabus.
 * paused: true (pack.json "paused"): offered nowhere; its address shows the
 * paused message. core/exam-router.js reads it; a pack's own pack.js is
 * loaded only when its workspace opens.
 */
(function (root) {
  "use strict";
  root.EXAM_CATALOG = [
${catalog(opts).map(e => "    " + JSON.stringify(e)).join(",\n")}
  ];
})(typeof self !== "undefined" ? self : globalThis);
`;
}

// Brings packs/<id>/pack.js up to date (or, with check, only compares).
// Returns "up to date", "written" or "out of date".
function update(id, check) {
  const file = path.join(PACKS, id, "pack.js");
  const want = built(id);
  if (fs.existsSync(file) && fs.readFileSync(file, "utf8") === want) return "up to date";
  if (check) return "out of date";
  fs.writeFileSync(file, want);
  return "written";
}

function updateRegistry(check) {
  const want = registrySource();
  if (fs.existsSync(REGISTRY) && fs.readFileSync(REGISTRY, "utf8") === want) return "up to date";
  if (check) return "out of date";
  fs.writeFileSync(REGISTRY, want);
  return "written";
}

// The code of a pack.js with its blocks emptied and its header comment
// dropped: equal to the template's for every generated pack.
function skeleton(src) {
  let out = src.replace(/^\/\*[\s\S]*?\*\/\n/, "");
  for (const re of BLOCKS.map(b => b.re).concat([NAMES_RE])) out = out.replace(re, (_, ind, begin, end) => ind + begin + end);
  return out;
}
// Runs EXAM_PACKS.check on a pack. A generated pack.js (template code around
// its data blocks) is never executed: the pack is registered from the parsed
// JSON, passed into the context as string literals. Only a hand-written
// pack.js (SAT's hooks, in git) is run. The context gets no host object
// (no console): nothing from this process is reachable through it.
function validate(id) {
  const facts = checkFacts(readJson(path.join(PACKS, id, "pack.json")));
  if (facts.errors.length) throw new Error(facts.errors.join("; "));
  const vm = require("vm");
  const ctx = vm.createContext();
  vm.runInContext("var self = this; var console = { log() {}, warn() {}, error() {}, info() {} };", ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "core", "exam-packs.js"), "utf8"), ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "core", "loader.js"), "utf8"), ctx);
  const src = built(id);
  if (skeleton(src) === skeleton(TEMPLATE(id))) {
    const dir = path.join(PACKS, id);
    const pack = published(fs.readFileSync(path.join(dir, "pack.json"), "utf8"));
    const names = namesJson(namesFor(id, readJson(path.join(dir, "pack.json"))));
    const manifest = manifestJson(id);
    vm.runInContext("self.EXAM_PACKS.register(JSON.parse(" + JSON.stringify(pack) + "), { names: JSON.parse(" + JSON.stringify(names) + ") });" +
      (manifest ? "self.LOADER.register(JSON.parse(" + JSON.stringify(manifest) + "));" : ""), ctx, { filename: "packs/" + id + "/pack.json" });
  } else {
    vm.runInContext(src, ctx, { filename: "packs/" + id + "/pack.js" });
  }
  const p = ctx.EXAM_PACKS.get(id);
  if (!p) throw new Error("packs/" + id + "/pack.js registered no pack " + id);
  ctx.EXAM_PACKS.views(id);
  ctx.EXAM_PACKS.syllabus(id);
  return p;
}

module.exports = { TEMPLATE, skeleton, asCode, ID_RE, built, update, updateRegistry, registrySource, catalog, packIds, namesFor, validate, published, INTERNAL, NOTE_KEYS, checkFacts, FRESH_DAYS, banksOf, ORDER };

if (require.main === module) {
  const check = process.argv.includes("--check");
  let stale = 0, bad = 0;
  for (const id of packIds()) {
    // Warnings (checkFacts) print and never change the exit code.
    for (const w of checkFacts(readJson(path.join(PACKS, id, "pack.json"))).warnings) console.log(`packs/${id}: warn ${w}`);
    try { validate(id); } catch (e) { bad++; console.log(`packs/${id}: INVALID ${e.message}`); continue; }
    const state = update(id, check);
    if (state === "out of date") { stale++; console.log(`packs/${id}/pack.js: OUT OF DATE (run node tools/build-packs.js)`); }
    else console.log(`packs/${id}/pack.js: ${state}`);
  }
  const reg = updateRegistry(check);
  if (reg === "out of date") { stale++; console.log("packs/registry.js: OUT OF DATE (run node tools/build-packs.js)"); }
  else console.log("packs/registry.js: " + reg);
  process.exit(stale || bad ? 1 : 0);
}
