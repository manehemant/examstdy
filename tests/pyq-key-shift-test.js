#!/usr/bin/env node
/*
 * Shift-aware official key rows (tools/validate-content.js).
 *
 * MSCE prints separate Marathi- and English-medium booklets of one paper; a few
 * questions differ between them (other wording or a different final key), so
 * those items carry provenance.pyq.shift ("marathi-medium" / "english-medium")
 * and are checked against content/_pyq-keys files that also carry `shift`.
 * Items without a shift (the same question in both media) use the paper's
 * shift-less file. This test copies real items (Class 4 Paper 1 Q31, both media,
 * plus a shared item) into a temporary root and checks the lookup both ways.
 *
 *   node tests/pyq-key-shift-test.js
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
const src = path.join(ROOT, "content", BANK, "pse-pyq-2026.jsonl");
const all = fs.readFileSync(src, "utf8").trim().split("\n").map(l => JSON.parse(l));
const q = (n, shift) => all.find(it => it.provenance.pyq.question_number === n && it.provenance.pyq.shift === shift);
const items = [q(31, "marathi-medium"), q(31, "english-medium"), q(30, undefined)];
const keyDir = path.join(ROOT, "content", "_pyq-keys");
const keyFiles = ["msce-pse-2026-p1.json", "msce-pse-2026-p1-marathi-medium.json", "msce-pse-2026-p1-english-medium.json"];

function run(editKeys) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pyq-shift-"));
  const dir = path.join(root, "content", BANK);
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(path.join(ROOT, "content", BANK, "syllabus.json"), path.join(dir, "syllabus.json"));
  fs.writeFileSync(path.join(dir, "pse-pyq-2026.jsonl"), items.map(i => JSON.stringify(i)).join("\n") + "\n");
  fs.writeFileSync(path.join(dir, "ids.lock"), V.lockText(items.map(i => i.id)));
  const kd = path.join(root, "content", "_pyq-keys");
  fs.mkdirSync(kd, { recursive: true });
  const keys = Object.fromEntries(keyFiles.map(f => [f, JSON.parse(fs.readFileSync(path.join(keyDir, f), "utf8"))]));
  editKeys(keys);
  for (const [f, j] of Object.entries(keys)) if (j) fs.writeFileSync(path.join(kd, f), JSON.stringify(j));
  const r = V.validateBank(BANK, { root });
  fs.rmSync(root, { recursive: true, force: true });
  return r.issues.filter(i => i.code === "pyq-key");
}

check(items.every(Boolean), "fixture: C4P1 Q31 exists once per medium and Q30 is shared", items.map(i => i && i.id));

let iss = run(() => {});
check(iss.length === 0, "each medium's Q31 matches its own medium's key file; the shared Q30 matches the paper file", iss);

iss = run(k => { k["msce-pse-2026-p1-marathi-medium.json"].rows["31"] = String(((Number(k["msce-pse-2026-p1-marathi-medium.json"].rows["31"])) % 4) + 1); });
check(iss.some(i => i.level === "error" && i.id === items[0].id), "a wrong row in the Marathi-medium file is caught on the Marathi-medium item only", iss);
check(!iss.some(i => i.id === items[1].id), "the English-medium item is not checked against the Marathi-medium file", iss);

iss = run(k => { delete k["msce-pse-2026-p1-english-medium.json"]; k["msce-pse-2026-p1-english-medium.json"] = null; });
check(iss.some(i => i.id === items[1].id), "without its own file a shift item falls back to the paper's file (which has no Q31 row)", iss);

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
