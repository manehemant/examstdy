#!/usr/bin/env node
/*
 * Two-correct official key rows (tools/validate-content.js).
 *
 * The old MSCE Class 8 scholarship papers (PSS, 2017-2026) had questions with two
 * correct options that both had to be marked; MSCE's keys print them "3&4". Such a
 * row must match an mcq-multi item keyed exactly that set; a single-answer item, or
 * an mcq-multi item with another set, is an error. Plain rows ("2") still need an
 * mcq-single key. Synthetic items in a temporary root, so the test needs no content.
 *
 *   node tests/pyq-key-multi-test.js
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const V = require(path.join(ROOT, "tools", "validate-content.js"));

let passed = 0, failed = 0;
function check(ok, name, detail) {
  if (ok) { passed++; console.log("  ok   " + name); }
  else { failed++; console.log("  FAIL " + name + (detail ? " " + JSON.stringify(detail).slice(0, 400) : "")); }
}

const BANK = "msse-math";
const EXAM = "MSCE PSS Class 8";
function item(id, n, qtype, correct) {
  return {
    id, bank: BANK, rev: 1, origin: "pyq", generator: null, qtype, set: null,
    syllabus: { topic: "msse-math.applied.percentage", alsoIn: [] },
    packs: { "msse-7": { level: "medium" } },
    content: { en: { stem: "Question " + n + ": select the right options.", options: ["10", "20", "30", "40"].map(x => x + " " + n), explanation: "Because.", hint: "Think." } },
    key: { correct }, fixedOrder: true, math: "none", fig: null,
    difficulty: { label: "medium", toughness: 2, irt: { a: null, b: null, c: null, source: "prior", n: 0 } },
    provenance: { sources: [{ kind: "govt", ref: "test", url: "https://example.org/a.pdf" }],
      pyq: { exam: EXAM, year: 2025, paper: "Paper 1", question_number: n, source_url: "https://example.org/a.pdf", key_source: "official" },
      asOf: "2025-02-09", validUntil: null },
    review: { status: "draft", log: [] }, revisions: [], renamedFrom: [], retired: null, notes: ""
  };
}

function run(items, rows) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pyq-multi-"));
  const dir = path.join(root, "content", BANK);
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(path.join(ROOT, "content", BANK, "syllabus.json"), path.join(dir, "syllabus.json"));
  fs.writeFileSync(path.join(dir, "pss-pyq-2025.jsonl"), items.map(i => JSON.stringify(i)).join("\n") + "\n");
  fs.writeFileSync(path.join(dir, "ids.lock"), V.lockText(items.map(i => i.id)));
  const kd = path.join(root, "content", "_pyq-keys");
  fs.mkdirSync(kd, { recursive: true });
  fs.writeFileSync(path.join(kd, "msce-pss-2025-p1.json"), JSON.stringify({ exam: EXAM, year: 2025, paper: "Paper 1", rows }));
  const r = V.validateBank(BANK, { root });
  fs.rmSync(root, { recursive: true, force: true });
  return r.issues.filter(i => i.code === "pyq-key");
}

const multi = item("msse-math:aaaaaaaaa1", 1, "mcq-multi", [2, 3]);
const single = item("msse-math:aaaaaaaaa2", 2, "mcq-single", [1]);

let iss = run([multi, single], { "1": "3&4", "2": "2" });
check(iss.length === 0, "an mcq-multi item keyed [2, 3] matches the row 3&4, and a single row still matches", iss);

iss = run([item("msse-math:aaaaaaaaa1", 1, "mcq-multi", [1, 3]), single], { "1": "3&4", "2": "2" });
check(iss.some(i => i.level === "error" && i.id === "msse-math:aaaaaaaaa1"), "an mcq-multi item with another set is caught", iss);

iss = run([item("msse-math:aaaaaaaaa1", 1, "mcq-single", [2]), single], { "1": "3&4", "2": "2" });
check(iss.some(i => i.level === "error" && i.id === "msse-math:aaaaaaaaa1"), "a single-answer item against a 3&4 row is caught", iss);

iss = run([multi, single], { "1": "3", "2": "2" });
check(iss.some(i => i.level === "error" && i.id === "msse-math:aaaaaaaaa1"), "a two-key item against a single row is caught", iss);

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
