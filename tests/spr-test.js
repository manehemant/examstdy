#!/usr/bin/env node
/*
 * Typed-answer (SPR) rules: an explicit equivalence table plus a differential
 * fuzz of spr.js against an independent BigInt implementation of the College
 * Board rules (5 characters, 6 with a leading minus; fractions need not be
 * reduced; a decimal that fills the box may be truncated or rounded; mixed
 * numbers rejected; symbols can't be typed).
 *   node tests/spr-test.js
 */
const path = require("path");
const SPR = require(path.join(__dirname, "..", "spr.js"));
const { check, info, summary } = require("./lib");

// [accepted answers, typed, expected]
const TABLE = [
  [["7/2"], "7/2", true], [["7/2"], "3.5", true], [["7/2"], "14/4", true], [["7/2"], "3.50", true], [["7/2"], "03.5", true],
  [["7/2"], "3 1/2", false], [["7/2"], "3.4", false], [["7/2"], "35/10", true], [["7/2"], "3.5000", true],
  [["2/3"], "2/3", true], [["2/3"], "4/6", true], [["2/3"], ".6666", true], [["2/3"], ".6667", true], [["2/3"], "0.666", true],
  [["2/3"], "0.667", true], [["2/3"], ".666", false], [["2/3"], ".667", false], [["2/3"], "0.67", false], [["2/3"], ".67", false],
  [["2/3"], ".6668", false], [["2/3"], "0.668", false], [["2/3"], "0.66666", true], [["2/3"], ".6", false],
  [["-2/3"], "-2/3", true], [["-2/3"], "-.6666", true], [["-2/3"], "-.6667", true], [["-2/3"], "-0.666", true], [["-2/3"], "-0.667", true],
  [["-2/3"], "-.666", false], [["-2/3"], "-0.67", false], [["-2/3"], "−2/3", true], [["-2/3"], "2/3", false], [["-2/3"], "-4/6", true],
  [["1/3"], ".3333", true], [["1/3"], "0.333", true], [["1/3"], ".3334", false],
  [["5/6"], ".8333", true], [["5/6"], ".8334", false], [["5/6"], "0.833", true], [["5/6"], "0.834", false],
  [["1/6"], ".1666", true], [["1/6"], ".1667", true], [["1/6"], "0.167", true], [["1/6"], "0.17", false],
  [["0.125"], ".125", true], [["0.125"], "0.125", true], [["0.125"], "1/8", true], [["0.125"], ".1250", true], [["0.125"], "0.13", false], [["0.125"], ".1251", false],
  [["1/16"], ".0625", true], [["1/16"], "0.062", true], [["1/16"], "0.063", true], [["1/16"], "0.06", false],
  [["100/7"], "14.28", true], [["100/7"], "14.29", true], [["100/7"], "14.3", false], [["100/7"], "100/7", true], [["100/7"], "14.27", false],
  [["1000/7"], "142.8", true], [["1000/7"], "142.9", true], [["1000/7"], "143", false],
  [["-15"], "-15", true], [["-15"], "−15", true], [["-15"], "15", false], [["-15"], "-15.0", true],
  [["0"], "0", true], [["0"], "-0", true], [["0"], "0.0", true], [["0"], "0/5", true], [["0"], ".", false],
  [["7"], "007", true], [["7"], "0007", true], [["7"], "7.", true], [["7"], "14/2", true], [["7"], "6.999", false], [["7"], "7.000", true],
  [["25"], "$25", true], [["25"], "25%", true], [["1000"], "1,000", true], [["1000"], "1000", true],
  [["1/2"], ".5", true], [["1/2"], "0.5", true], [["1/2"], ".50", true], [["1/2"], "1/2", true], [["1/2"], "5/0", false],
  [["5"], "5/0", false], [["5"], "", false], [["5"], "five", false], [["4/3"], "1.33333", true], [["4/3"], "1.334", false], [["4/3"], "1 1/3", false],
  [["-7/2"], "-3 1/2", false], [["-7/2"], "-3.5", true], [["-7/2"], "-7/2", true],
  [["2", "-2"], "2", true], [["2", "-2"], "-2", true], [["2", "-2"], "4/2", true], [["2", "-2"], "1", false],
];

let tableFails = 0;
for (const [ans, typed, want] of TABLE) {
  const got = SPR.check(typed, ans);
  if (got !== want) { tableFails++; check(false, `check(${JSON.stringify(typed)}, ${JSON.stringify(ans)}) = ${want}`, got); }
}
check(tableFails === 0, `equivalence table: ${TABLE.length - tableFails}/${TABLE.length} as expected`);

// The answer box: clean() mirrors what the input keeps while typing
const BOX = [
  ["3 1/2", "3 1/2"], ["12345678", "12345"], ["-1234567", "-12345"], ["$1,000", "1000"], ["--5", "-5"], ["5-", "5"],
  ["abc", ""], ["2/-3", "2/3"], ["−4", "-4"], ["0.66666", "0.666"], ["-.66666", "-.6666"],
];
for (const [raw, want] of BOX) {
  const got = SPR.clean(raw).text;
  check(got === want, `box keeps ${JSON.stringify(raw)} as ${JSON.stringify(want)}`, got);
}
info("preview('3 1/2'): " + SPR.preview("3 1/2").message);
info("preview('5/0'): " + SPR.preview("5/0").message);
info("preview('2/-3' typed): box shows " + JSON.stringify(SPR.clean("2/-3").text) + " (the minus is silently dropped)");

// ── Independent oracle (BigInt rationals) ──
function gcd(a, b) { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; }
function rat(n, d) { if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return [n / g, d / g]; }
function parseExact(t) {
  let m;
  if ((m = /^(-?)(\d+)$/.exec(t))) return rat((m[1] ? -1n : 1n) * BigInt(m[2]), 1n);
  if ((m = /^(-?)(\d*)\.(\d*)$/.exec(t)) && (m[2] + m[3]).length) return rat((m[1] ? -1n : 1n) * BigInt((m[2] || "0") + m[3]), 10n ** BigInt(m[3].length));
  if ((m = /^(-?)(\d+)\/(\d+)$/.exec(t)) && BigInt(m[3]) > 0n) return rat((m[1] ? -1n : 1n) * BigInt(m[2]), BigInt(m[3]));
  return null;
}
const eq = (a, b) => a[0] === b[0] && a[1] === b[1];
function cut(v, k, round) { // |v| to k decimals (trunc or half-up), sign kept
  const s = v[0] < 0n ? -1n : 1n, n = v[0] < 0n ? -v[0] : v[0], scale = 10n ** BigInt(k);
  let q = (n * scale) / v[1]; const r = (n * scale) % v[1];
  if (round && 2n * r >= v[1]) q += 1n;
  return rat(s * q, scale);
}
function oracle(typed, accepted) {
  const max = typed.startsWith("-") ? 6 : 5;
  if (typed.length > max || !/^-?[0-9./]*$/.test(typed)) return false;
  const v = parseExact(typed); if (!v) return false;
  for (const a of accepted) {
    const A = parseExact(a); if (!A) continue;
    if (eq(v, A)) return true;
    const m = /^-?\d*\.(\d+)$/.exec(typed);
    if (m && typed.length === max && (eq(v, cut(A, m[1].length, false)) || eq(v, cut(A, m[1].length, true)))) return true;
  }
  return false;
}
let seed = 12345; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 2147483648 * n); };
const alphabet = "0123456789./";
let diffs = 0, trials = 0, accepts = 0; const ex = [];
for (let k = 0; k < 200000; k++) {
  const num = rnd(200) - 100, den = 1 + rnd(30);
  const answer = rnd(3) === 0 ? String(num) : (num + "/" + den);
  let typed = rnd(4) === 0 ? "-" : "";
  const len = 1 + rnd(typed ? 5 : 5);
  for (let i = 0; i < len; i++) typed += alphabet[rnd(alphabet.length)];
  // also near-miss decimals of the true value
  if (rnd(3) === 0) { const v = num / den; const d = rnd(5); typed = (v < 0 ? "-" : "") + Math.abs(v).toFixed(d).replace(/^0(?=\.)/, rnd(2) ? "" : "0"); }
  trials++;
  const a = SPR.check(typed, [answer]);
  const b = oracle(SPR.sanitize(typed).text, [answer]);
  if (a) accepts++;
  if (a !== b) { diffs++; if (ex.length < 8) ex.push({ answer, typed, spr: a, oracle: b }); }
}
check(diffs === 0, `differential fuzz: spr.js agrees with an independent BigInt oracle on ${trials} cases (${accepts} accepted)`, ex);

// Every accepted answer in the data can be typed and is accepted by its own typed forms
const fs = require("fs");
const raw = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "v3", "math.json"), "utf8"));
let badData = 0;
for (const r of raw.questions.filter(r => Array.isArray(r.a))) {
  for (const a of r.a) {
    const forms = SPR.typedForms(a);
    if (!forms.length || !forms.every(f => SPR.check(f, r.a) && oracle(f, r.a))) { badData++; if (badData < 4) info("untypeable/unaccepted: " + a + " forms " + JSON.stringify(forms)); }
  }
}
check(badData === 0, "every accepted answer in data/math.json has a typeable form both implementations accept");
process.exit(summary() ? 1 : 0);
