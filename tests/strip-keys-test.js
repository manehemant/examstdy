#!/usr/bin/env node
/*
 * tools/strip-keys.js: the keyless copy a blind solve works from (xp-item-solver step 1).
 *
 *   node tests/strip-keys-test.js
 *
 * On real items (read only; output in the OS temp dir):
 *   - msse-intel:sgt2yjdm38 and 72pcyavnwk (two-correct items whose MSCE key accepts several pairs; the key
 *     is restated in key_note, key_dispute, a source ref, the explanations, notes and review notes): no
 *     key-bearing field survives, no key text survives (every string of every dropped field, and the key
 *     rows "1 & 2 or 1 & 4 or 2 & 4" / "1 & 3 or 1 & 4 or 3 & 4"), no answer-key URL survives, and stem,
 *     options (both languages), qtype and the question booklet URLs are kept;
 *   - every msse item with a provenance.pyq.key_note: the same leak check;
 *   - every item in content/: no dropped field name is left at any depth.
 * CLI: --bank + ids, bank:id, --jsonl; unknown ids and an --out inside the repo exit 1 and write nothing;
 *   stdout carries the path and counts only.
 */
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const S = require(path.join(ROOT, "tools", "strip-keys.js"));

let passed = 0, failed = 0;
function check(ok, name, detail) {
  if (ok) { passed++; console.log("  ok   " + name); }
  else { failed++; console.log("  FAIL " + name + (detail !== undefined ? " " + JSON.stringify(detail).slice(0, 500) : "")); }
}
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "strip-keys-test-"));
const readJsonl = (f) => fs.readFileSync(f, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l));

function allItems() {
  const out = [];
  for (const bank of fs.readdirSync(path.join(ROOT, "content"))) {
    const dir = path.join(ROOT, "content", bank);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".jsonl"))) out.push(...readJsonl(path.join(dir, f)));
  }
  return out;
}
function strings(v, acc = []) {
  if (typeof v === "string") acc.push(v);
  else if (Array.isArray(v)) v.forEach((x) => strings(x, acc));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => strings(x, acc));
  return acc;
}
/** Field names left that must have gone (any depth; ref/quote inside sources). */
function leftovers(o, p = "", acc = []) {
  if (Array.isArray(o)) { o.forEach((x) => leftovers(x, p + "[]", acc)); return acc; }
  if (!o || typeof o !== "object") return acc;
  for (const [k, v] of Object.entries(o)) {
    const q = p ? p + "." + k : k;
    if (S.dropName(k) || (p === "provenance.sources[]" && (k === "ref" || k === "quote"))) acc.push(q);
    leftovers(v, q, acc);
  }
  return acc;
}
/** Every string of the original's key-bearing fields (12+ characters, so option texts like "351" don't count). */
function keyTexts(item) {
  const acc = [];
  const keyUrl = item.provenance && item.provenance.pyq && item.provenance.pyq.key_url;
  (function walk(o, p) {
    if (Array.isArray(o)) return o.forEach((x) => walk(x, p + "[]"));
    if (!o || typeof o !== "object") return;
    for (const [k, v] of Object.entries(o)) {
      if (S.dropName(k) || (p === "provenance.sources[]" && (k === "ref" || k === "quote" || (k === "url" && S.isKeyUrl(v, keyUrl))))) {
        strings(v, acc);
        if (k === "key") acc.push(JSON.stringify(v));
      } else walk(v, p ? p + "." + k : k);
    }
  })(item, "");
  return [...new Set(acc.filter((s) => s.trim().length >= 12))];
}
function leaks(orig, stripped) {
  const text = strings(stripped).join("\n") + "\n" + JSON.stringify(stripped);
  return keyTexts(orig).filter((s) => text.includes(s));
}

const ITEMS = allItems();
const byId = new Map(ITEMS.map((it) => [it.id, it]));

console.log("named items (msse-intel:sgt2yjdm38, 72pcyavnwk) via the CLI module");
const out1 = path.join(TMP, "named.jsonl");
const r1 = S.run(["--bank", "msse-intel", "sgt2yjdm38", "72pcyavnwk", "--out", out1]);
const got = readJsonl(out1);
check(r1.count === 2 && got.length === 2 && got[0].id === "msse-intel:sgt2yjdm38" && got[1].id === "msse-intel:72pcyavnwk",
  "two items written, in the order asked", got.map((x) => x.id));
for (const s of got) {
  const o = byId.get(s.id);
  check(o && o.provenance.pyq.key_note && o.provenance.pyq.key_dispute, s.id + ": the source item has key_note and key_dispute");
  check(leftovers(s).length === 0, s.id + ": no key-bearing field left", leftovers(s));
  check(keyTexts(o).length >= 10, s.id + ": the leak check has key texts to look for", keyTexts(o).length);
  check(leaks(o, s).length === 0, s.id + ": no key text left", leaks(o, s));
  const t = JSON.stringify(s);
  for (const phrase of ["1 & 2 or 1 & 4", "1 & 3 or 1 & 4", "अंतिम उत्तरसूची", "final answer key", "Final_Answer_Key",
    "MSCE's final key", "accepts", "\"correct\"", "key_disputed"]) {
    check(!t.toLowerCase().includes(phrase.toLowerCase()), s.id + ": no " + JSON.stringify(phrase));
  }
  for (const lang of ["en", "mr"]) {
    check(s.content[lang].stem === o.content[lang].stem && JSON.stringify(s.content[lang].options) === JSON.stringify(o.content[lang].options),
      s.id + ": " + lang + " stem and options kept");
    check(!("explanation" in s.content[lang]) && !("hint" in s.content[lang]), s.id + ": " + lang + " explanation and hint gone");
  }
  check(s.qtype === "mcq-multi" && s.packs && s.difficulty, s.id + ": qtype, packs and level kept");
  check(s.provenance.pyq.source_url === o.provenance.pyq.source_url && s.provenance.sources.length === 2 &&
    s.provenance.sources.every((x) => /Question_Papers/.test(x.url) && !("ref" in x)),
    s.id + ": the two question booklet URLs kept, the answer-key source dropped", s.provenance.sources);
  check(!("review" in s) && !("revisions" in s) && !("notes" in s) && !("key" in s), s.id + ": review, revisions, notes, key gone");
}

console.log("every msse item with a key_note");
const msse = ITEMS.filter((it) => /^msse-/.test(it.bank) && it.provenance && it.provenance.pyq && it.provenance.pyq.key_note);
const msseBad = [];
for (const it of msse) {
  const s = S.strip(it);
  const l = leftovers(s), k = leaks(it, s);
  if (l.length || k.length) msseBad.push({ id: it.id, fields: l, leaks: k.slice(0, 2) });
}
check(msse.length > 100, "msse items with a key_note found", msse.length);
check(msseBad.length === 0, `no key field or key text left in ${msse.length} msse items`, msseBad.slice(0, 3));

console.log("every item in content/");
const anyLeft = ITEMS.map((it) => ({ id: it.id, l: leftovers(S.strip(it)) })).filter((x) => x.l.length);
check(anyLeft.length === 0, `no dropped field name left in any of ${ITEMS.length} items`, anyLeft.slice(0, 3));
const ref = ITEMS.find((it) => (it.provenance.sources || []).some((x) => x.quote));
check(ref && S.strip(ref).provenance.sources.every((x) => !("quote" in x)), "source quotes dropped (" + (ref && ref.id) + ")");

console.log("answer-key URLs");
check(S.isKeyUrl("https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2023/PSS_8th/Marathi/8_MARATHI_2.pdf"), "MSCE Final_Answer_Key");
check(S.isKeyUrl("https://www.mpsc.gov.in/Site/Upload/Pdf/State%20Service%20(P)%202019%20%20Paper-1%20Final%20Key.pdf"), "MPSC 'Final Key' (URL-encoded)");
check(S.isKeyUrl("https://x.example/booklet.pdf", "https://x.example/booklet.pdf"), "a url equal to provenance.pyq.key_url");
check(!S.isKeyUrl("https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2023/PSS_8th/Marathi/Paper_2/CCC_0122_Std.%208th_Marathi_Paper%20II_A.pdf"),
  "a question booklet URL is kept");

console.log("CLI");
const cli = (...args) => spawnSync(process.execPath, [path.join(ROOT, "tools", "strip-keys.js"), ...args], { encoding: "utf8" });
const out2 = path.join(TMP, "cli.jsonl");
let c = cli("msse-intel:sgt2yjdm38", "--out", out2);
check(c.status === 0 && fs.existsSync(out2) && readJsonl(out2).length === 1, "bank:id form exits 0 and writes one item", c.stderr);
check(c.stdout.includes(out2) && !c.stdout.includes("DH : N") && !/1 & 2/.test(c.stdout), "stdout has the path, no item or key text");
const o = byId.get("msse-intel:sgt2yjdm38");
const file = path.join(ROOT, "content", "msse-intel", "pss-pyq-2023.jsonl");
const out3 = path.join(TMP, "jsonl.jsonl");
c = cli("--jsonl", file, "--out", out3);
const all3 = c.status === 0 ? readJsonl(out3) : [];
check(all3.length === readJsonl(file).length && all3.every((s) => leftovers(s).length === 0),
  "--jsonl writes every item of the file, keyless", { status: c.status, n: all3.length });
check(leaks(o, all3.find((s) => s.id === o.id) || {}).length === 0, "--jsonl: sgt2yjdm38 has no key text");
const out4 = path.join(TMP, "missing.jsonl");
c = cli("--bank", "msse-intel", "sgt2yjdm38", "nosuchid00", "--out", out4);
check(c.status === 1 && /not found: msse-intel:nosuchid00/.test(c.stderr) && !fs.existsSync(out4), "unknown id: exit 1, nothing written", c.stderr);
const inRepo = path.join(ROOT, "strip-keys-test-should-not-exist.jsonl");
c = cli("msse-intel:sgt2yjdm38", "--out", inRepo);
check(c.status === 1 && /outside the repo/.test(c.stderr) && !fs.existsSync(inRepo), "--out inside the repo: exit 1, nothing written", c.stderr);
c = cli("msse-intel:sgt2yjdm38");
const def = (c.stdout.match(/to (.+\.jsonl)/) || [])[1];
check(c.status === 0 && def && def.startsWith(path.join(os.tmpdir(), "strip-keys")) && fs.existsSync(def), "default output is in the OS temp dir", def);
if (def) fs.rmSync(def, { force: true });

fs.rmSync(TMP, { recursive: true, force: true });
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
