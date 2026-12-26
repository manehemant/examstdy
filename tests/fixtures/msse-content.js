/*
 * TEST-ONLY content for the scholarship packs (msse-4, msse-7; tests/msse-test.js).
 * Never shipped and never written into the repo: write(root) fills a temp copy
 * of the site (content/msse-*), whose own tools/build-content.js then builds
 * it the real way (validation, chunks, translations, manifests in pack.js).
 *
 * Deterministic. Per bank, syllabus.json is the union of both packs' chapters
 * and topics, exactly as their pack.json syllabus names them (same ids), so it
 * matches what the content branch writes from the drafts. Items:
 *   - practice questions (origin authored) on every chapter of msse-4 and of
 *     msse-7, medium and hard; maths and intelligence with a Marathi translation (content.mr),
 *     language sections in their own language only;
 *   - the April 2026 Class 4 papers (origin pyq, exam "MSCE PSE Class 4"):
 *     Paper 1 = first language 25 per medium (shift marathi-medium in msse-mr,
 *     english-medium in msse-en) + maths 50 (shared); Paper 2 = third language
 *     25 per medium + intelligence 50. P1 Q16 is a two-answer item (optionMarks
 *     [2, 2, 0, 0], as MSCE's final key "1 OR 2"); P1 Q27 is msse-math:7f0q5zl0je
 *     (the ads' question). Several are rated easy (full papers show them);
 *   - old-format Class 5 papers (exam "MSCE PUP Class 5", 2025, Paper 1 maths,
 *     10 questions, 3 easy): practice may draw them (reserveRecentYears 0) except
 *     the easy ones (practice.pyq.floor).
 * Maths answers are computed here, never typed in.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const SHOWCASE = "msse-math:7f0q5zl0je";
const PNG_1PX = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
const URL = "https://www.mscepune.in/";
const REVIEW_LOG = [
  { from: "draft", to: "auto-checked", by: "test", at: "2026-12-06", note: "test fixture" },
  { from: "auto-checked", to: "solved-agree", by: "test", at: "2026-12-06", note: "test fixture" },
  { from: "solved-agree", to: "reviewed", by: "test", at: "2026-12-06", note: "test fixture" },
  { from: "reviewed", to: "approved", by: "test", at: "2026-12-06", note: "test fixture" },
];
const idOf = (bank, key) => bank + ":" + BigInt("0x" + crypto.createHash("sha256").update(bank + "|" + key).digest("hex").slice(0, 15)).toString(36).padStart(10, "0").slice(-10);

function readPack(root, id) { return JSON.parse(fs.readFileSync(path.join(root, "packs", id, "pack.json"), "utf8")); }
// Devanagari digits, as the Marathi booklets print numbers.
const DEV = (x) => String(x).replace(/[0-9]/g, d => "०१२३४५६७८९"[d]).replace(/^-/, "−");
const T = (v, l) => (v && typeof v === "object" ? v[l] || v.en : v);

// syllabus.json per bank: the union of both packs' chapters (pack order), topics by id.
function syllabi(root) {
  const out = {};
  for (const id of ["msse-4", "msse-7"]) {
    for (const e of readPack(root, id).syllabus) {
      const s = out[e.bank] || (out[e.bank] = { bank: e.bank, version: "2026.12", status: "draft", name: { en: e.bank }, usedBy: [], chapters: [] });
      if (!s.usedBy.includes(id)) s.usedBy.push(id);
      for (const c of e.chapters) {
        let ch = s.chapters.find(x => x.id === c.id);
        if (!ch) { ch = { id: c.id, name: c.name, topics: [] }; s.chapters.push(ch); }
        for (const t of c.topics || []) if (!ch.topics.some(x => x.id === t.id)) ch.topics.push({ id: t.id, name: t.name });
        if (!ch.topics.length) ch.topics.push({ id: c.id + ".general", name: { en: "General" } });
      }
    }
  }
  return out;
}

// A maths question with its answer computed: a + b, a × b or a − b, options the answer and three near misses.
function mathQ(n) {
  const a = 12 + (n * 37) % 80, b = 3 + (n * 11) % 17, op = n % 3;
  const ans = op === 0 ? a + b : op === 1 ? a * b : a - b;
  const sign = ["+", "×", "−"][op];
  const opts = [ans, ans + 1 + (n % 3), ans - 1 - (n % 2), ans + 10];
  return {
    en: { stem: `Q${n}. What is ${a} ${sign} ${b}?`, options: opts.map(String), explanation: `${a} ${sign} ${b} = ${ans}.` },
    mr: { stem: `प्र${n}. ${a} ${sign} ${b} किती?`, options: opts.map(DEV), explanation: `${a} ${sign} ${b} = ${ans}.` },
    correct: 0,
  };
}
// An intelligence (series) question: the next term of an arithmetic series.
function intelQ(n) {
  const a = 2 + n % 9, d = 3 + n % 7, terms = [0, 1, 2, 3].map(k => a + k * d), ans = a + 4 * d;
  const opts = [ans, ans + d, ans - 1, ans + 2];
  return {
    en: { stem: `S${n}. Which number comes next: ${terms.join(", ")}, ?`, options: opts.map(String), explanation: `Each term is ${d} more than the one before, so the next is ${terms[3]} + ${d} = ${ans}.` },
    mr: { stem: `मा${n}. पुढील संख्या कोणती: ${terms.join(", ")}, ?`, options: opts.map(DEV), explanation: `प्रत्येक पद आधीच्यापेक्षा ${d} ने मोठे, म्हणून पुढील पद ${terms[3]} + ${d} = ${ans}.` },
    correct: 0,
  };
}
// Language questions, in their own language only.
function marathiQ(n) {
  return { en: { stem: `वाक्य ${n}: 'कमल' या शब्दाचा समानार्थी शब्द कोणता? (${n})`, options: [`पंकज ${n}`, `सूर्य ${n}`, `वारा ${n}`, `डोंगर ${n}`], explanation: `कमल म्हणजे पंकज (${n}).` }, correct: 0 };
}
function englishQ(n) {
  return { en: { stem: `Sentence ${n}: choose the word that means the same as 'big'. (${n})`, options: [`large ${n}`, `small ${n}`, `thin ${n}`, `slow ${n}`], explanation: `'Large' means the same as 'big' (${n}).` }, correct: 0 };
}

function item(bank, key, topic, packs, q, extra) {
  const it = {
    id: extra && extra.id || idOf(bank, key), bank, rev: 1, origin: extra && extra.pyq ? "pyq" : "authored", generator: null, qtype: "mcq-single", set: null,
    syllabus: { topic, alsoIn: [] }, packs,
    content: { en: Object.assign({}, q.en) },
    key: { correct: [q.correct] }, fixedOrder: true, math: "none", fig: extra && extra.fig || null,
    difficulty: { label: Object.values(packs)[0].level, toughness: 3, irt: { a: null, b: null, c: null, source: "prior", n: 0 } },
    provenance: { sources: [{ kind: extra && extra.pyq ? "govt" : "original", ref: "test fixture" }], pyq: extra && extra.pyq || null, asOf: null, validUntil: null },
    review: { status: "approved", log: REVIEW_LOG }, revisions: [], renamedFrom: [], retired: null, notes: "test fixture",
  };
  // Past papers keep the printed order (optionMarks follow it); ours are shuffled by the build.
  if (!(extra && extra.pyq)) delete it.fixedOrder;
  if (q.mr) it.content.mr = Object.assign({}, q.mr, { tr: { status: "approved", rev: 1 } });
  return it;
}

function write(root) {
  const S = syllabi(root);
  const P4 = readPack(root, "msse-4");
  const files = {};   // bank -> file -> [items]
  const add = (bank, file, it) => { ((files[bank] = files[bank] || {})[file] = files[bank][file] || []).push(it); };
  const gen = { "msse-math": mathQ, "msse-intel": intelQ, "msse-mr": marathiQ, "msse-en": englishQ };
  // Practice: 6 per chapter of msse-4 (4 medium, 2 hard), more for maths and intelligence.
  let n = 1000;
  for (const e of P4.syllabus) {
    for (const c of e.chapters) {
      const topic = (c.topics && c.topics[0] && c.topics[0].id) || c.id + ".general";
      const per = e.bank === "msse-math" || e.bank === "msse-intel" ? 10 : 6;
      for (let k = 0; k < per; k++) {
        n++;
        const level = k % 3 === 2 ? "hard" : "medium";
        add(e.bank, c.id.slice(c.id.indexOf(".") + 1) + ".jsonl", item(e.bank, "p|" + c.id + "|" + k, topic, { "msse-4": { level } }, gen[e.bank](n)));
      }
    }
  }
  // Class 7: 4 per chapter (its chapters may share ids with Class 4's; a separate key each).
  const P7 = readPack(root, "msse-7");
  for (const e of P7.syllabus) {
    for (const c of e.chapters) {
      const topic = (c.topics && c.topics[0] && c.topics[0].id) || c.id + ".general";
      for (let k = 0; k < 4; k++) {
        n++;
        add(e.bank, c.id.slice(c.id.indexOf(".") + 1) + ".jsonl", item(e.bank, "p7|" + c.id + "|" + k, topic, { "msse-7": { level: k % 2 ? "hard" : "medium" } }, gen[e.bank](n)));
      }
    }
  }
  // April 2026 papers.
  const chapterOf = (bank, prefix) => {
    const e = P4.syllabus.find(x => x.bank === bank && x.chapters.some(c => !prefix || c.id.startsWith(bank + "." + prefix)));
    const c = e.chapters.find(x => !prefix || x.id.startsWith(bank + "." + prefix));
    return (c.topics && c.topics[0] && c.topics[0].id) || c.id + ".general";
  };
  const pyq = (paper, qn, section, shift, extra) => Object.assign({ exam: "MSCE PSE Class 4", year: 2026, paper, question_number: qn, source_url: URL, key_source: "solved", section }, shift ? { shift } : {}, extra || {});
  const level = (qn) => (qn % 10 === 3 ? "easy" : qn % 3 === 0 ? "hard" : "medium");
  for (const [paper, lang, sci, bankSci, genSci, mrBank, enBank] of [["Paper 1", "fl", "math", "msse-math", mathQ, "msse-mr", "msse-en"], ["Paper 2", "tl", "intel", "msse-intel", intelQ, "msse-en", "msse-mr"]]) {
    // Language: Q1-25 per medium (Marathi medium: Marathi first language, English third; English medium: the other way round).
    for (let qn = 1; qn <= 25; qn++) {
      const mrMediumBank = paper === "Paper 1" ? "msse-mr" : "msse-en", enMediumBank = paper === "Paper 1" ? "msse-en" : "msse-mr";
      const mk = (bank, shift) => {
        const q = bank === "msse-mr" ? marathiQ(5000 + qn + (paper === "Paper 2" ? 100 : 0) + (shift === "english-medium" ? 50 : 0)) : englishQ(5000 + qn + (paper === "Paper 2" ? 100 : 0) + (shift === "english-medium" ? 50 : 0));
        const two = paper === "Paper 1" && qn === 16 ? { optionMarks: [2, 2, 0, 0] } : null;
        if (two) q.en.explanation += " MSCE's final key accepts option 1 or option 2.";
        add(bank, "msce-pyq-2026.jsonl", item(bank, "y|" + paper + "|" + shift + "|" + qn, chapterOf(bank, lang + "-"), { "msse-4": { level: level(qn) } }, q, { pyq: pyq(paper, qn, lang, shift, two) }));
      };
      mk(mrMediumBank, "marathi-medium");
      mk(enMediumBank, "english-medium");
    }
    for (let qn = 26; qn <= 75; qn++) {
      const q = genSci(7000 + qn + (paper === "Paper 2" ? 100 : 0));
      const extra = { pyq: pyq(paper, qn, sci, null) };
      if (paper === "Paper 1" && qn === 27) extra.id = SHOWCASE;
      if (paper === "Paper 2" && qn === 30) extra.fig = { kind: "img", src: "img/fixture-fig.png", alt: "A grid of shapes" };
      add(bankSci, "msce-pyq-2026.jsonl", item(bankSci, "y|" + paper + "|" + qn, chapterOf(bankSci), { "msse-4": { level: qn === 27 || qn === 75 ? "hard" : level(qn) } }, q, extra));
    }
  }
  // Old-format Class 5 maths (2025): open to practice, except the easy ones.
  for (let qn = 1; qn <= 10; qn++) {
    add("msse-math", "msce-pyq-2025.jsonl", item("msse-math", "old|" + qn, chapterOf("msse-math"), { "msse-4": { level: qn <= 3 ? "easy" : "medium" } }, mathQ(9000 + qn),
      { pyq: { exam: "MSCE PUP Class 5", year: 2025, paper: "Paper 1", question_number: 25 + qn, source_url: URL, key_source: "solved", section: "math" } }));
  }
  for (const [bank, syl] of Object.entries(S)) {
    const dir = path.join(root, "content", bank);
    fs.mkdirSync(path.join(dir, "img"), { recursive: true });
    fs.writeFileSync(path.join(dir, "syllabus.json"), JSON.stringify(syl, null, 2) + "\n");
    fs.writeFileSync(path.join(dir, "img", "fixture-fig.png"), Buffer.from(PNG_1PX, "base64"));
    const ids = [];
    for (const [file, list] of Object.entries(files[bank] || {})) {
      fs.writeFileSync(path.join(dir, file), list.map(x => JSON.stringify(x)).join("\n") + "\n");
      for (const x of list) ids.push(x.id);
    }
    fs.writeFileSync(path.join(dir, "ids.lock"), "# Every ID ever minted in this bank, one per line, sorted (tools/validate-content.js).\n" + ids.sort().join("\n") + "\n");
  }
  return { banks: Object.keys(S), items: Object.values(files).reduce((a, f) => a + Object.values(f).reduce((b, l) => b + l.length, 0), 0) };
}

module.exports = { write, syllabi, idOf, SHOWCASE, mathQ, intelQ };
