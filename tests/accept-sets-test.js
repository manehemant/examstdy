#!/usr/bin/env node
/*
 * Several accepted answer sets (key.acceptSets) on multi-answer items.
 *
 * Old MSCE Class 8 (PSS) papers had "select two correct alternatives" items whose
 * final key accepts several pairs (2022 Paper 2 Q50: "1&3 | 1&4 | 3&4"). Such an
 * item keeps its primary key (key.correct, the first pair MSCE lists, which the
 * key-row check needs) and lists the other pairs in key.acceptSets; a response
 * that equals any of them is right, in practice and in full papers.
 *
 *   node tests/accept-sets-test.js
 *
 * Validator (tools/content-schema.js, tools/validate-content.js; synthetic items
 * in a temporary root, no real content):
 *   - acceptSets only on mcq-multi and select-two; each set a valid key of the
 *     item's type (indexes in range, unique and ascending; select-two exactly
 *     two); not empty; no duplicate sets; the primary key not repeated;
 *   - a pyq item's acceptSets must equal the alternatives the key file's
 *     "printed" map lists for that question (with key.correct); a single printed
 *     answer is an error, no printed entry a warning; an mcq-multi item without
 *     acceptSets whose printed entry lists several sets gets a warning.
 * Build and loader: shuffleItem remaps every accepted set with key.correct (the
 *   sets still name the same option texts after the options move); questionRow
 *   ships them as "ac"; the format 4 decoder gives q.acceptSets.
 * Scoring (core/qtypes.js, core/scoring.js, core/pyq.js in a VM, msse-7's
 *   msse-pss-two-correct scheme): for every non-empty subset of the choices,
 *   result, score and scoreSaved say right exactly for the primary key and the
 *   accepted sets (+2), anything else 0; an item without acceptSets is unchanged.
 * Display: the feedback and the review say which answers were accepted, in
 *   English ("MSCE accepted any of these answers: ...") and Marathi
 *   ("परीक्षा परिषदेने ..."), never "official"; the matched set is shown as the
 *   correct answer and nothing chosen is marked wrong; rightAnswer names every set.
 */
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const vm = require("vm");
const ROOT = path.resolve(__dirname, "..");
const V = require(path.join(ROOT, "tools", "validate-content.js"));
const S = require(path.join(ROOT, "tools", "content-schema.js"));
const B = require(path.join(ROOT, "tools", "build-content.js"));

let passed = 0, failed = 0;
function check(ok, name, detail) {
  if (ok) { passed++; console.log("  ok   " + name); }
  else { failed++; console.log("  FAIL " + name + (detail !== undefined ? " " + JSON.stringify(detail).slice(0, 500) : "")); }
}
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");

// ── Validator ──
const BANK = "msse-intel";
const EXAM = "MSCE PSS Class 8";
const TOPIC = "msse-intel.analogy.numbers";
function item(id, n, qtype, key, extra) {
  return Object.assign({
    id, bank: BANK, rev: 1, origin: "pyq", generator: null, qtype, set: null,
    syllabus: { topic: TOPIC, alsoIn: [] },
    packs: { "msse-7": { level: "hard" } },
    content: { en: { stem: "Question " + n + ": 34 : 91 : : 27 : ? (Select two correct alternatives)", options: ["351", "315", "347", "117"].map(x => x + "." + n), explanation: "Because.", hint: "Think." } },
    key, fixedOrder: true, math: "none", fig: null,
    difficulty: { label: "hard", toughness: 4, irt: { a: null, b: null, c: null, source: "prior", n: 0 } },
    provenance: { sources: [{ kind: "govt", ref: "test", url: "https://example.org/a.pdf" }],
      pyq: { exam: EXAM, year: 2022, paper: "Paper 2", question_number: n, source_url: "https://example.org/a.pdf", key_source: "official" },
      asOf: "2022-07-31", validUntil: null },
    review: { status: "draft", log: [] }, revisions: [], renamedFrom: [], retired: null, notes: ""
  }, extra || {});
}
// keyFiles: [{ shift?, rows, printed? }]
function run(items, keyFiles) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "accept-sets-"));
  const dir = path.join(root, "content", BANK);
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(path.join(ROOT, "content", BANK, "syllabus.json"), path.join(dir, "syllabus.json"));
  fs.writeFileSync(path.join(dir, "pss-pyq-2022.jsonl"), items.map(i => JSON.stringify(i)).join("\n") + "\n");
  fs.writeFileSync(path.join(dir, "ids.lock"), V.lockText(items.map(i => i.id)));
  const kd = path.join(root, "content", "_pyq-keys");
  fs.mkdirSync(kd, { recursive: true });
  for (const k of keyFiles || []) {
    const j = { exam: EXAM, year: 2022, paper: "Paper 2", rows: k.rows };
    if (k.shift) j.shift = k.shift;
    if (k.printed) j.printed = k.printed;
    fs.writeFileSync(path.join(kd, "msce-pss-2022-p2" + (k.shift ? "-" + k.shift : "") + ".json"), JSON.stringify(j));
  }
  const r = V.validateBank(BANK, { root });
  fs.rmSync(root, { recursive: true, force: true });
  return r.issues;
}
const errs = (iss, id) => iss.filter(i => i.level === "error" && (!id || i.id === id));
const warns = (iss, code, id) => iss.filter(i => i.level === "warning" && i.code === code && (!id || i.id === id));
const ID = "msse-intel:aaaaaaaaa1";
const PRINTED = { "50": "1&3|1&4|3&4" };
const ROWS = { "50": "1&3" };
const SHIFTS = [{ rows: ROWS }, { shift: "marathi-medium", rows: ROWS, printed: PRINTED }, { shift: "english-medium", rows: ROWS, printed: PRINTED }];

let iss = run([item(ID, 50, "mcq-multi", { correct: [0, 2], acceptSets: [[0, 3], [2, 3]] })], SHIFTS);
check(errs(iss).length === 0 && warns(iss, "pyq-key").length === 0 && warns(iss, "pyq-accept").length === 0,
  "an mcq-multi item keyed [0, 2] with acceptSets [[0, 3], [2, 3]] passes: the row 1&3 and the printed 1&3|1&4|3&4 (from the media files, the item has no shift)", iss);

iss = run([item(ID, 50, "mcq-multi", { correct: [0, 2], acceptSets: [[0, 3]] })], SHIFTS);
check(errs(iss, ID).some(i => i.code === "pyq-key" && /acceptSets/.test(i.path)), "acceptSets that miss a printed pair (3&4) are a pyq-key error", errs(iss));

iss = run([item(ID, 50, "mcq-multi", { correct: [0, 2], acceptSets: [[0, 3], [2, 3], [1, 3]] })], SHIFTS);
check(errs(iss, ID).some(i => i.code === "pyq-key"), "acceptSets with a pair MSCE didn't print (2&4) are a pyq-key error", errs(iss));

iss = run([item(ID, 50, "mcq-multi", { correct: [0, 2], acceptSets: [[0, 3], [2, 3]] })], [{ rows: ROWS, printed: { "50": "1&3" } }]);
check(errs(iss, ID).some(i => i.code === "pyq-key"), "acceptSets where the printed key lists one answer are a pyq-key error", errs(iss));

iss = run([item(ID, 50, "mcq-multi", { correct: [0, 2], acceptSets: [[0, 3], [2, 3]] })], [{ rows: ROWS }]);
check(errs(iss).length === 0 && warns(iss, "pyq-key", ID).some(i => /printed/.test(i.msg)), "acceptSets with no printed entry to check them against: a warning, not an error", iss);

iss = run([item(ID, 50, "mcq-multi", { correct: [0, 2] })], SHIFTS);
check(errs(iss).length === 0 && warns(iss, "pyq-accept", ID).length === 1, "an mcq-multi item without acceptSets whose printed key lists several pairs: a pyq-accept warning (today's items stay valid)", iss);

iss = run([item(ID, 50, "mcq-multi", { correct: [0, 2] })], [{ rows: ROWS }]);
check(errs(iss).length === 0 && warns(iss, "pyq-accept").length === 0, "an mcq-multi item without acceptSets and a single printed answer: no new issue", iss);

const keyErr = (key, qtype, opts) => {
  const it = item(ID, 7, qtype || "mcq-multi", key, Object.assign({ origin: "authored", provenance: { sources: [{ kind: "original", ref: "test" }], pyq: null, asOf: null, validUntil: null } }, opts || {}));
  return errs(run([it], [])).filter(i => i.code === "key");
};
check(keyErr({ correct: [0, 2], acceptSets: [[0, 3], [2, 3]] }).length === 0, "an authored mcq-multi item may carry acceptSets (no pyq check)");
check(keyErr({ correct: [1, 3], acceptSets: [[0, 2]] }, "select-two").length === 0, "select-two may carry acceptSets");
check(keyErr({ correct: [1], acceptSets: [[2]] }, "mcq-single").some(i => /acceptSets/.test(i.path) && /mcq-multi|select-two|several answers/.test(i.msg)), "acceptSets on mcq-single is an error that says it is for multi-answer items");
check(keyErr({ correct: [0, 2], acceptSets: [] }).some(i => /acceptSets/.test(i.path)), "an empty acceptSets list is an error");
check(keyErr({ correct: [0, 2], acceptSets: [0, 3] }).some(i => /acceptSets/.test(i.path)), "acceptSets must be a list of sets, not one set");
check(keyErr({ correct: [0, 2], acceptSets: [[0, 4]] }).some(i => /acceptSets\[0\]/.test(i.path)), "an accepted set with an option index out of range is an error");
check(keyErr({ correct: [0, 2], acceptSets: [[3, 0]] }).some(i => /acceptSets\[0\]/.test(i.path)), "an accepted set out of order is an error (ascending, as key.correct)");
check(keyErr({ correct: [0, 2], acceptSets: [[0, 3], [0, 3]] }).some(i => /acceptSets\[1\]/.test(i.path) && /duplicate|twice|again/i.test(i.msg)), "a repeated accepted set is an error");
check(keyErr({ correct: [0, 2], acceptSets: [[0, 2], [0, 3]] }).some(i => /acceptSets\[0\]/.test(i.path) && /key\.correct|primary/.test(i.msg)), "an accepted set equal to key.correct is an error");
check(keyErr({ correct: [1, 3], acceptSets: [[0, 1, 2]] }, "select-two").some(i => /acceptSets\[0\]/.test(i.path)), "select-two: an accepted set of three is an error");
check(keyErr({ correct: [2], acceptSets: [[0, 2], [1, 2], [2, 3]] }).length === 0, "mcq-multi: a set may differ in size from key.correct (MSCE's \"3, 1&3, 2&3, 3&4\")");

// ── Build: shuffle and row ──
{
  const it = item("msse-intel:aaaaaaaab2", 9, "mcq-multi", { correct: [0, 2], acceptSets: [[0, 3], [1, 2]] }, { fixedOrder: false, origin: "authored" });
  it.content.en.options = ["apple", "brick", "cloud", "drum", "eagle"];
  const out = S.shuffleItem(it);
  const ord = S.optionOrder(it).options;
  const texts = (o, set) => set.map(i => o.content.en.options[i]).sort().join("|");
  const moved = ord && ord.some((w, i) => w !== i);
  const okSets = [it.key.correct, ...it.key.acceptSets].every((set, j) => texts(it, set) === texts(out, [out.key.correct, ...out.key.acceptSets][j]));
  const sorted = out.key.acceptSets.every(s => s.every((v, i) => i === 0 || v > s[i - 1]));
  check(moved && okSets && sorted, "shuffleItem remaps every accepted set with key.correct (same option texts, ascending)", { ord, key: out.key });
  const strings = [], index = new Map();
  const intern = (s) => { if (!index.has(s)) { index.set(s, strings.length); strings.push(s); } return index.get(s); };
  const row = B.questionRow(out, intern, () => 0);
  check(JSON.stringify(row.ac) === JSON.stringify(out.key.acceptSets) && JSON.stringify(row.c) === JSON.stringify(out.key.correct), "questionRow ships the accepted sets as ac (shipped order)", row);
  const plain = B.questionRow(S.shuffleItem(item("msse-intel:aaaaaaaab3", 10, "mcq-multi", { correct: [0, 2] })), intern, () => 0);
  check(!("ac" in plain), "an item without acceptSets ships no ac (content-dist unchanged)");
}

// ── Scoring, loader and display (the page's scripts in a VM) ──
function realm(lang) {
  const ctx = { console };
  ctx.self = ctx;
  vm.createContext(ctx);
  for (const f of ["spr.js", "core/scoring.js", "core/qtypes.js", "core/exam-packs.js", "core/loader.js", "core/pyq.js", "core/strings.js", "packs/msse-7/pack.js"]) {
    vm.runInContext(read(f), ctx, { filename: f });
  }
  ctx.QTYPES.ui({ mathHtml: (s) => String(s), escapeHtml: (s) => String(s), rationaleText: () => "", guideFor: () => "", testMode: () => false, BLANK: "_____" });
  const STR = ctx.I18N_STRINGS || {};
  const fill = (s, v) => (v ? String(s).replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m)) : s);
  ctx.I18N = { lang: () => lang, t: (k, v) => fill((STR[k] && STR[k][lang]) || (STR[k] && STR[k].en) || k, v) };
  const pj = JSON.parse(read("packs/msse-7/pack.json"));
  ctx.RUNNER = { pack: () => ({ id: "msse-7", json: pj }) };
  return { ctx, pj };
}

{
  const { ctx, pj } = realm("en");
  const Q = ctx.QTYPES, SC = ctx.SCORING, P = ctx.PYQ;
  const scheme = P.schemeFor({}, pj.marking["msse-pss-two-correct"]);
  const base = { _bank: "msse-intel", _id: "msse-intel:fixture0001", qtype: "mcq-multi", question: "34 : 91 : : 27 : ? (Select two correct alternatives)", explanation: "Because.",
    options: ["351", "315", "347", "117"], _math: "none", _pyq: { exam: EXAM, year: 2022, paper: "Paper 2", n: 50, keySource: "official", optionMarks: null } };
  const q = Object.assign({}, base, { correct: [0, 2], acceptSets: [[0, 3], [2, 3]] });
  const t = Q.of(q);
  const ok = ["0,2", "0,3", "2,3"];
  const bad = [];
  for (let mask = 1; mask < 16; mask++) {
    const picked = [0, 1, 2, 3].filter(i => mask & (1 << i));
    const r = Q.result(q, { picked });
    const m = SC.marks(r, scheme);
    const want = ok.includes(picked.join(","));
    if (r.correct !== want || t.score(q, { picked }) !== want || t.scoreSaved(q, picked) !== want || m.marks !== (want ? 2 : 0) || (m.kind === "correct") !== want) bad.push({ picked, r: r.correct, marks: m.marks, kind: m.kind });
  }
  check(bad.length === 0, "every subset of the 4 choices: right (+2) exactly for 351+347, 351+117 and 347+117; anything else 0 (result, score, scoreSaved, SCORING.marks)", bad);
  const r23 = Q.result(q, { picked: [2, 3] });
  check(r23.partial && r23.partial.right === 2 && r23.partial.wrong === 0 && r23.partial.missed === 0, "an accepted set's partial counts are against that set (2 of 2 right, nothing wrong or missed)", r23);
  const r1 = Q.result(q, { picked: [1, 3] });
  check(r1.partial && r1.partial.right === 1 && r1.partial.wrong === 1, "a wrong pair's partial counts are against the closest accepted set", r1);

  const plainQ = Object.assign({}, base, { correct: [0, 2] });
  const plainBad = [];
  for (let mask = 1; mask < 16; mask++) {
    const picked = [0, 1, 2, 3].filter(i => mask & (1 << i));
    if (Q.result(plainQ, { picked }).correct !== (picked.join(",") === "0,2")) plainBad.push(picked);
  }
  check(plainBad.length === 0, "an item without acceptSets is right only for its key (unchanged)", plainBad);

  const two = { _bank: "gre-v", _id: "gre-v:fixture0002", qtype: "select-two", question: "Pick two.", explanation: "", options: ["calm", "placid", "loud", "serene", "harsh", "brash"], correct: [0, 1], acceptSets: [[0, 3], [1, 3]] };
  const twoOk = Q.result(two, { picked: [1, 3] }).correct && Q.result(two, { picked: [0, 3] }).correct && !Q.result(two, { picked: [2, 3] }).correct;
  check(twoOk, "select-two: the accepted pairs are right, another pair is not");

  // Records keep the sets (core/runner.js and core/mock.js build reviews from records).
  const extra = Q.recordExtra(q);
  check(extra && JSON.stringify(extra.acceptSets) === JSON.stringify(q.acceptSets), "recordExtra keeps acceptSets for the review", extra);

  // Feedback after picking 347 and 117 (an accepted pair that isn't the primary key).
  const fb = t.feedback(q, [2, 3]);
  const lead = String(fb.lead);
  // An MSCE past item: its choices are numbered as the booklet prints them (r15), so "3 and 4", not "C and D".
  check(/Correct answers: <b>3 and 4<\/b>/.test(lead) && /MSCE accepted any of these answers: 351 and 347; 351 and 117; 347 and 117\./.test(lead) && !/official/i.test(lead),
    "feedback (en): the matched pair as the correct answer and \"MSCE accepted any of these answers: 351 and 347; 351 and 117; 347 and 117.\", no \"official\"", lead);

  const rec = Object.assign({}, q, extra, { picked: [2, 3], response: null, isCorrect: true });
  const html = t.reviewOptionsHtml(rec, false);
  const tagged = (html.match(/class="detail-option correct"/g) || []).length;
  check(tagged === 2 && !/detail-option[^"]*wrong/.test(html) && /MSCE accepted any of these answers/.test(html) && !/official/i.test(html),
    "review (en): the chosen accepted pair tagged correct, nothing marked wrong, the accepted-answers note shown", html);
  const right = String(t.rightAnswer(rec));
  check(/351 and 347/.test(right) && /351 and 117/.test(right) && /347 and 117/.test(right), "rightAnswer names every accepted pair", right);
  const wrongRec = Object.assign({}, q, extra, { picked: [1, 3], response: null, isCorrect: false });
  const wrongHtml = t.reviewOptionsHtml(wrongRec, false);
  check(/detail-option wrong/.test(wrongHtml) && /MSCE accepted any of these answers/.test(wrongHtml), "review (en) of a wrong pair: marked wrong, with the accepted-answers note", wrongHtml);

  const plainFb = String(Q.of(plainQ).feedback(plainQ, [0, 2]).lead);
  const plainRev = Q.of(plainQ).reviewOptionsHtml(Object.assign({}, plainQ, Q.recordExtra(plainQ), { picked: [0, 2], isCorrect: true }), false);
  check(!/accepted any/.test(plainFb + plainRev), "an item without acceptSets shows no accepted-answers note");

  const authored = Object.assign({}, q, { _pyq: undefined });
  check(/Any of these answers is accepted: 351 and 347; 351 and 117; 347 and 117\./.test(String(Q.of(authored).feedback(authored, [0, 2]).lead)), "an item that isn't a past-paper question names no examiner");

  // Loader: a real msse-7 chunk with an "ac" field on one mcq-multi row decodes to q.acceptSets.
  const st = ctx.LOADER.forPack("msse-7");
  let decoded = null, rowId = null;
  for (const c of st.manifest.chunks) {
    const raw = JSON.parse(read(st.dir + c.file));
    const row = raw.questions.find(r => r.y === "mcq-multi" && Array.isArray(r.c) && r.c.length === 2);
    if (!row) continue;
    const other = [0, 1, 2, 3].filter(i => !row.c.includes(i));
    row.ac = [[row.c[0], other[0]].sort((a, b) => a - b)];
    rowId = row.id;
    decoded = st.expand(c.id, raw).questions.find(x => x._id === row.id);
    decoded._want = row.ac;
    break;
  }
  check(decoded && JSON.stringify(decoded.acceptSets) === JSON.stringify(decoded._want), "the format 4 decoder gives q.acceptSets from a row's ac (" + rowId + ")", decoded && decoded.acceptSets);
}

{
  const { ctx } = realm("mr");
  const Q = ctx.QTYPES;
  const q = { _bank: "msse-intel", _id: "msse-intel:fixture0001", qtype: "mcq-multi", question: "x", explanation: "", options: ["351", "315", "347", "117"], _math: "none",
    correct: [0, 2], acceptSets: [[0, 3], [2, 3]], _pyq: { exam: EXAM, year: 2022, paper: "Paper 2", n: 50, keySource: "official", optionMarks: null } };
  const lead = String(Q.of(q).feedback(q, [0, 3]).lead);
  check(/परीक्षा परिषदेने पुढीलपैकी उत्तरांची कोणतीही जोडी मान्य केली: 351 आणि 347; 351 आणि 117; 347 आणि 117\./.test(lead), "feedback (mr): \"परीक्षा परिषदेने पुढीलपैकी उत्तरांची कोणतीही जोडी मान्य केली: ...\"", lead);
  const html = Q.of(q).reviewOptionsHtml(Object.assign({}, q, Q.recordExtra(q), { picked: [0, 3], isCorrect: true }), false);
  check(/परीक्षा परिषदेने/.test(html), "review (mr): the accepted-answers note in Marathi", html);
  const STR = ctx.I18N_STRINGS || {};
  check(["q.acceptSets", "q.acceptSetsAny"].every(k => STR[k] && STR[k].en && STR[k].mr), "core/strings.js has both new strings in en and mr");
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
