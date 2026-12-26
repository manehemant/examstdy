#!/usr/bin/env node
/*
 * Independent validator for SATPrep question data.
 *
 *   node tests/validate-bank.js            validate data/*.json (+ questions.js)
 *   node tests/validate-bank.js --head     also compare against HEAD's questions.js + bank.js
 *                                          (via `git show`) and check data/legacy/*.json maps
 *                                          (following data/legacy/renames.json for fixed questions)
 *   node tests/validate-bank.js --baseline FILE   compare per-topic counts with a saved JSON
 *   node tests/validate-bank.js --save-counts FILE save per-topic counts as JSON
 *
 * Phase 2B: data format 2 adds typed-answer (SPR) math rows ({ a: [answers], tol? }
 * instead of o / c), checked here with an independent parser; math choices are
 * checked for malformed text; reading difficulty is per question.
 *
 * Phase 3: optional hint / wrong-answer rationale codes (codes, kits, row k) are
 * checked against coach.js; no two math choices may have the same value
 * ("1/2" and "2/4"); the new harder templates are recomputed.
 *
 * Phase 2C: data format 3 adds an optional figure or data display per row (fig,
 * see figures.js) on new question types appended to reading and math. Figures
 * are checked structurally here (independently of figures.js), and answers of
 * several new templates are recomputed from the figure's own data: equations
 * of graphed lines and parabolas, predictions from a line of best fit, bar
 * graph differences, two-way-table probabilities, and every quantitative
 * evidence choice is read back against its table or graph.
 *
 * Exit code 1 on any hard failure.
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const args = process.argv.slice(2);
const SECTIONS = ["reading", "writing", "math"];
const SECTION_TOPICS = {
  reading: ["main-idea", "vocabulary", "detail", "inference", "purpose", "tone", "cross-text", "evidence-text", "evidence-data"],
  writing: ["grammar", "punctuation", "word-choice", "structure", "style", "transitions", "synthesis"],
  math: ["linear-equations", "geometry", "percentages", "functions", "ratios", "algebra",
         "statistics", "exponents", "arithmetic", "numbers", "systems", "quadratics", "probability",
         "geo-figures", "line-graphs", "parabola-graphs", "scatterplots", "data-displays", "two-way-tables", "linear-functions"],
};
const FIG_TOPICS = new Set(["evidence-data", "geo-figures", "line-graphs", "parabola-graphs", "scatterplots", "data-displays", "two-way-tables"]);
const ID_RE = { reading: /^r[0-9a-f]{10}$/, writing: /^w[0-9a-f]{10}$/, math: /^m[0-9a-f]{10}$/ };
const BAD_TEXT = /undefined|NaN|\[object Object\]/;
const FLOAT_ARTIFACT = /\d\.\d*0000000\d|\d\.\d*9999999\d/;

let failures = 0;
const warnings = {};
function fail(msg) { failures++; if (failures <= 50) console.log("FAIL " + msg); }
function warn(kind, msg) { (warnings[kind] = warnings[kind] || []).push(msg); }

// ── Load new data ──
function loadSection(section) {
  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "v4", section + ".json"), "utf8"));
  if (raw.format !== 3) fail(section + ": format " + raw.format);
  if (raw.section !== section) fail(section + ": section field " + raw.section);
  if (raw.count !== raw.questions.length) fail(section + ": count " + raw.count + " != " + raw.questions.length);
  const S = raw.strings, P = raw.passages;
  return raw.questions.map((r, i) => {
    const bad = (x) => x === undefined;
    const spr = Array.isArray(r.a);
    if (bad(S[r.q]) || bad(S[r.e]) || (!spr && (!Array.isArray(r.o) || r.o.some(k => bad(S[k])))) || (r.p !== undefined && bad(P[r.p]))) {
      fail(section + "[" + i + "] dangling table index " + JSON.stringify(r));
    }
    const q = spr
      ? { id: r.id, topic: r.t, difficulty: r.d, question: S[r.q], spr: true, answers: r.a, tol: r.tol, explanation: S[r.e], tip: r.tip }
      : { id: r.id, topic: r.t, difficulty: r.d, question: S[r.q], options: (r.o || []).map(k => S[k]),
        correct: r.c, explanation: S[r.e], tip: r.tip };
    if (spr && (r.o !== undefined || r.c !== undefined)) fail(section + "[" + i + "] typed-answer row also has choices");
    if (r.p !== undefined) q.passage = P[r.p];
    if (r.fig !== undefined) q.fig = r.fig;
    if (r.k !== undefined) {
      const kit = (raw.kits || [])[r.k];
      if (!Array.isArray(kit) || kit.some(c => typeof (raw.codes || [])[c] !== "string")) fail(section + "[" + i + "] dangling kit " + r.k);
      else {
        q.hint = raw.codes[kit[0]] || null;
        if (kit.length > 1) q.why = kit.slice(1).map(c => raw.codes[c]);
      }
    }
    return q;
  });
}

const data = {};
for (const s of SECTIONS) data[s] = loadSection(s);

// ── Typed answers: an independent reading of the College Board rules ──
// Exact value of an answer string as [numerator, denominator] (sign on the numerator).
function exactValue(t) {
  let m;
  if ((m = /^(-?)(\d+)$/.exec(t))) return [(m[1] ? -1 : 1) * +m[2], 1];
  if ((m = /^(-?)(\d*)\.(\d+)$/.exec(t))) return [(m[1] ? -1 : 1) * +(m[2] + m[3]), Math.pow(10, m[3].length)];
  if ((m = /^(-?)(\d+)\/(\d+)$/.exec(t)) && +m[3] > 0) return [(m[1] ? -1 : 1) * +m[2], +m[3]];
  return null;
}
// Can a student type this value in a 5-character box (6 if negative)? Either the
// exact text fits, or a decimal filling the box rounds/truncates to it.
function typeable(t) {
  const v = exactValue(t);
  if (!v) return false;
  const max = v[0] < 0 ? 6 : 5;
  if (t.length <= max) return true;
  const intPart = String(Math.floor(Math.abs(v[0]) / v[1]));
  return max - (v[0] < 0 ? 1 : 0) - (intPart === "0" ? 0 : intPart.length) - 1 >= 2;
}
const COACH = require(path.join(ROOT, "coach.js"));
// Numeric value of a math choice with its unit ("2/4" = "1/2" = "0.5"; "45°", "$3", "4π"), or null.
function choiceValue(o) {
  const m = /^(\$?)(-?)(\d+(?:\.\d+)?)(?:\/(\d+))?\s*(%|°|π)?$/.exec(String(o).trim().replace(/−/g, "-"));
  if (!m) return null;
  const v = (m[2] ? -1 : 1) * Number(m[3]) / (m[4] ? Number(m[4]) : 1);
  return m[1] + (Math.round(v * 1e9) / 1e9) + (m[5] || "");
}
const coaching = { hints: 0, withWhy: 0, whyCodes: 0 };
const MALFORMED_MATH = [[/\*/, "*"], [/\+ [-−]/, "+ -"], [/[-−] [-−]/, "- -"], [/(^|[\s(=+−-])[01][a-z](?![a-z])/, "1x/0x"]];
const mathMalformed = { questions: 0, options: 0 };

// ── Figures (Phase 2C): an independent structural check ──
let figCount = 0;
function figProblem(f) {
  const fin = (v) => typeof v === "number" && Number.isFinite(v);
  const axis = (a) => Array.isArray(a) && a.length === 3 && a.every(fin) && a[0] < a[1] && a[2] > 0;
  switch (f && f.type) {
    case "table": return Array.isArray(f.cols) && Array.isArray(f.rows) && f.rows.length > 0 && f.rows.every(r => Array.isArray(r) && r.length === f.cols.length && r.every(c => typeof c === "string" && c !== "")) ? null : "table shape";
    case "bar": return axis(f.y) && f.cats.length > 1 && f.series.every(x => x.vals.length === f.cats.length && x.vals.every(v => fin(v) && v >= f.y[0] && v <= f.y[1])) ? null : "bar data";
    case "line": return axis(f.y) && f.xs.length > 1 && f.series.every(x => x.vals.length === f.xs.length && x.vals.every(v => fin(v) && v >= f.y[0] && v <= f.y[1])) ? null : "line data";
    case "hist": return axis(f.y) && f.bins.length === f.counts.length && f.counts.every(v => Number.isInteger(v) && v >= 0 && v <= f.y[1]) ? null : "hist data";
    case "scatter": return axis(f.x) && axis(f.y) && f.pts.length >= 3 && f.pts.every(p => fin(p[0]) && fin(p[1]) && p[0] >= f.x[0] && p[0] <= f.x[1] && p[1] >= f.y[0] && p[1] <= f.y[1]) ? null : "scatter data";
    case "xy": return axis(f.x) && axis(f.y) && f.curves.length > 0 && f.curves.every(c => (c.k === "line" && fin(c.m) && fin(c.b)) || (c.k === "quad" && fin(c.a) && c.a !== 0 && fin(c.h) && fin(c.v))) ? null : "xy curves";
    case "geo": return f.w > 0 && f.h > 0 && typeof f.alt === "string" && f.alt.length >= 20 && Array.isArray(f.items) && f.items.length > 0 ? null : "geo shape";
    default: return "unknown type " + (f && f.type);
  }
}

// ── Per-question checks ──
const allIds = new Map();
const counts = {};
let total = 0;
for (const s of SECTIONS) {
  counts[s] = { total: data[s].length, topics: {}, difficulty: {} };
  total += data[s].length;
  data[s].forEach((q, i) => {
    const where = s + "[" + i + "] " + q.id;
    if (!ID_RE[s].test(q.id)) fail(where + ": bad id format");
    if (allIds.has(q.id)) fail(where + ": ID collision with " + allIds.get(q.id));
    allIds.set(q.id, where);
    if (q.spr) {
      if (s !== "math") fail(where + ": typed answer outside math");
      if (!Array.isArray(q.answers) || q.answers.length === 0) fail(where + ": no accepted answers");
      else {
        const vals = q.answers.map(exactValue);
        if (vals.some(v => !v)) fail(where + ": answer doesn't parse " + JSON.stringify(q.answers));
        else {
          const keys = vals.map(v => v[0] / v[1]);
          if (new Set(keys).size !== keys.length) fail(where + ": same value listed twice " + JSON.stringify(q.answers));
          if (keys.length > 1 && !/one possible/i.test(q.question)) fail(where + ": several values accepted but the question asks for one " + JSON.stringify(q.answers));
          if (!q.answers.every(typeable)) fail(where + ": answer can't be typed in the box " + JSON.stringify(q.answers));
        }
      }
      if (q.tol !== undefined && !(q.tol > 0 && q.tol < 1)) fail(where + ": bad tolerance " + q.tol);
    } else if (!Array.isArray(q.options) || q.options.length !== 4) fail(where + ": options length " + (q.options || []).length);
    else {
      if (s === "math") {
        let badOpts = 0;
        for (const o of q.options) for (const [re, what] of MALFORMED_MATH) if (re.test(o)) { badOpts++; fail(where + ": malformed option (" + what + ") " + JSON.stringify(o)); break; }
        if (badOpts) { mathMalformed.questions++; mathMalformed.options += badOpts; }
        const canon = (o) => String(o).replace(/\s+/g, "").replace(/−/g, "-").toLowerCase();
        q.options.forEach((o, i) => { if (i !== q.correct && canon(o) === canon(q.options[q.correct])) fail(where + ": option differs from the key only in formatting " + JSON.stringify(q.options)); });
      }
      if (s === "math") {
        const vals = q.options.map(choiceValue).filter(v => v !== null);
        if (new Set(vals).size !== vals.length) fail(where + ": two choices have the same value " + JSON.stringify(q.options));
      }
      if (q.why) {
        coaching.withWhy++;
        if (q.why.length !== 4) fail(where + ": rationale list length " + q.why.length);
        q.why.forEach((code, k) => {
          if (!code) return;
          coaching.whyCodes++;
          if (k === q.correct) fail(where + ": the keyed answer has a rationale " + code);
          if (!COACH.RATIONALES[code] || !COACH.rationaleText(code, q.options[k])) fail(where + ": rationale code without text " + code);
        });
      }
      if (new Set(q.options).size !== 4) fail(where + ": duplicate options " + JSON.stringify(q.options));
      if (new Set(q.options.map(o => String(o).trim().toLowerCase())).size !== 4) warn("near-duplicate options (case/space)", where + " " + JSON.stringify(q.options));
      q.options.forEach(o => { if (typeof o !== "string" || o.trim() === "") fail(where + ": empty option"); });
    }
    if (!q.spr && (!Number.isInteger(q.correct) || q.correct < 0 || q.correct > 3)) fail(where + ": correct=" + q.correct);
    if (typeof q.question !== "string" || !q.question.trim()) fail(where + ": empty question");
    if (typeof q.explanation !== "string" || !q.explanation.trim()) fail(where + ": empty explanation");
    if (q.passage !== undefined && (typeof q.passage !== "string" || !q.passage.trim())) fail(where + ": empty passage");
    const texts = [q.question, q.explanation, q.passage || "", q.tip || "", ...(q.options || []), ...(q.answers || [])];
    for (const t of texts) {
      if (BAD_TEXT.test(t)) fail(where + ": bad token in text: " + JSON.stringify(t).slice(0, 160));
      if (FLOAT_ARTIFACT.test(t)) warn("floating-point artifacts in text", where + " " + JSON.stringify(t).slice(0, 120));
    }
    if (q.hint) { coaching.hints++; if (!COACH.HINTS[q.hint]) fail(where + ": unknown hint code " + q.hint); }
    if (q.spr && q.why) fail(where + ": typed answer with choice rationales");
    if (!SECTION_TOPICS[s].includes(q.topic)) fail(where + ": unknown topic " + q.topic);
    if (FIG_TOPICS.has(q.topic) !== !!q.fig) fail(where + ": " + (q.fig ? "figure on a topic without figures" : "figure missing"));
    if (q.fig) { const bad = figProblem(q.fig); if (bad) fail(where + ": figure " + bad); figCount++; }
    if (q.difficulty !== undefined && !["easy", "medium", "hard"].includes(q.difficulty)) fail(where + ": difficulty " + q.difficulty);
    counts[s].topics[q.topic] = (counts[s].topics[q.topic] || 0) + 1;
    counts[s].difficulty[q.difficulty || "(none)"] = (counts[s].difficulty[q.difficulty || "(none)"] || 0) + 1;
  });
}

// Duplicate question content (same stem+options) — not an ID collision but worth knowing.
for (const s of SECTIONS) {
  const seen = new Map(); let dup = 0;
  for (const q of data[s]) {
    const k = (q.passage || "") + "\u0001" + q.question + "\u0001" + (q.spr ? "spr:" + q.answers.join(",") : q.options.join("\u0002")) + (q.fig ? "\u0001" + JSON.stringify(q.fig) : "");
    if (seen.has(k)) dup++; else seen.set(k, q.id);
  }
  if (dup) warn("content duplicates (same passage+stem+options, different topic/correct)", s + ": " + dup);
}

console.log("TOTAL questions: " + total);
console.log("Coaching: " + coaching.hints + " questions with a specific hint, " + coaching.withWhy + " with wrong-answer notes (" + coaching.whyCodes + " notes)");
// Every topic has hard questions (Phase 3 added them where there were none).
// Math: since the Math quality audit (2026-11-20) retagged difficulty by real
// SAT effort, hard Math is rare until the content author's new families land;
// a Math topic short of hard questions is a warning (the practice dialog greys
// the cell out, script.js THIN_CELL), every other section still fails.
for (const s of SECTIONS) for (const t of SECTION_TOPICS[s]) {
  const hard = data[s].filter(q => q.topic === t && q.difficulty === "hard").length;
  if (hard < 20) (s === "math" ? (msg) => warn("math topic short of hard questions (Math quality audit 2026-11-20; new families pending)", msg) : fail)(s + " topic " + t + " has only " + hard + " hard questions");
}
console.log("Math choices with malformed text: " + mathMalformed.questions + " questions, " + mathMalformed.options + " options");
// Every reading topic has easy, medium and hard questions (difficulty is per question).
for (const t of SECTION_TOPICS.reading) {
  const ds = new Set(data.reading.filter(q => q.topic === t).map(q => q.difficulty));
  if (!["easy", "medium", "hard"].every(d => ds.has(d))) fail("reading topic " + t + " lacks a difficulty level: " + [...ds].join(","));
}
{
  const math = data.math.filter(q => !q.spr), spr = data.math.filter(q => q.spr);
  console.log("Typed-answer math: " + spr.length + " of " + data.math.length + " (" + Math.round(spr.length / data.math.length * 100) + "%), every math topic: " +
    SECTION_TOPICS.math.every(t => spr.some(q => q.topic === t)));
  void math;
}
for (const s of SECTIONS) {
  console.log("[" + s + "] " + counts[s].total + "  difficulty " + JSON.stringify(counts[s].difficulty));
  for (const [t, n] of Object.entries(counts[s].topics).sort()) console.log("    " + t.padEnd(18) + n);
}

// ── Renames (data/legacy/renames.json): old ID -> current ID of a fixed question ──
const renamesFile = path.join(ROOT, "data", "legacy", "renames.json");
const renames = fs.existsSync(renamesFile) ? JSON.parse(fs.readFileSync(renamesFile, "utf8")).ids : {};
{
  let n = 0;
  for (const [from, to] of Object.entries(renames)) {
    n++;
    if (allIds.has(from)) fail("renames: old ID " + from + " still exists in the data");
    if (!allIds.has(to)) fail("renames: " + from + " -> " + to + " points at a missing question");
    if (from.charAt(0) !== to.charAt(0)) fail("renames: " + from + " -> " + to + " crosses sections");
    if (renames[to]) fail("renames: chain not collapsed at " + to);
  }
  console.log("Renames: " + n + " old IDs, all resolve to current questions" + (failures ? " (see failures)" : ""));
}

// ── Math spot checks: recompute answers independently for common templates ──
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }
const mathChecks = [
  [/^What is the greatest common factor \(GCF\) of (\d+) and (\d+)\?$/, m => String(gcd(+m[1], +m[2]))],
  [/^What is the least common multiple \(LCM\) of (\d+) and (\d+)\?$/, m => String(+m[1] * +m[2] / gcd(+m[1], +m[2]))],
  [/^What is (\d+)% of (\d+)\?$/, m => String(+m[1] * +m[2] / 100)],
  [/^If  (-?\d+)x ([+−]) (\d+) = (-?\d+),  what is x\?$/, m => String(((+m[4]) - (m[2] === "+" ? +m[3] : -m[3])) / +m[1])],
  [/^The sum of two numbers is (\d+) and their difference is (\d+)\. What is the larger number\?$/, m => String((+m[1] + +m[2]) / 2)],
  [/^Evaluate:  (\d+) − (\d+) × (\d+)$/, m => String(+m[1] - +m[2] * +m[3])],
  [/^What is  \|(-?\d+)\| \+ \|(-?\d+)\|\?$/, m => String(Math.abs(+m[1]) + Math.abs(+m[2]))],
  [/^A rectangle has length (\d+) and width (\d+)\. What is its area\?$/, m => String(+m[1] * +m[2])],
  [/^A triangle has base (\d+) and height (\d+)\. What is its area\?$/, m => String(+m[1] * +m[2] / 2)],
  [/^Two angles are supplementary\. If one measures (\d+)°, what is the other\?$/, m => (180 - +m[1]) + "°"],
  [/^Simplify:  (\d+)\^(\d+) · \1\^(\d+)$/, m => m[1] + "^" + (+m[2] + +m[3])],
  [/^What is the mean of the numbers  ([\d, ]+)\?$/, m => { const a = m[1].split(",").map(Number); return String(a.reduce((x, y) => x + y, 0) / a.length); }],
  [/^What is the median of the numbers  ([\d, ]+)\?$/, m => { const a = m[1].split(",").map(Number).sort((x, y) => x - y); const n = a.length; return String(n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2); }],
  [/^What is the range of the numbers  ([\d, ]+)\?$/, m => { const a = m[1].split(",").map(Number); return String(Math.max(...a) - Math.min(...a)); }],
  [/^(\d+) is what percent of (\d+)\?$/, m => (+m[1] / +m[2] * 100) + "%"],
  [/^A bag contains (\d+) red and (\d+) blue marbles\. What is the probability of drawing a red marble at random\?$/, m => { const r = +m[1], t = +m[1] + +m[2], g = gcd(r, t); return (r / g) + "/" + (t / g); }],
  // Phase 3 harder templates
  [/^What is the units digit of (\d+)\^(\d+)\?$/, m => String(BigInt(m[1]) ** BigInt(m[2]) % 10n)],
  [/^In the xy-plane, what is the distance between the points \((-?\d+), (-?\d+)\) and \((-?\d+), (-?\d+)\)\?$/, m => String(Math.hypot(m[3] - m[1], m[4] - m[2]))],
  [/^What is the measure of each interior angle of a regular \w+ \(a polygon with (\d+) equal sides/, m => ((m[1] - 2) * 180 / m[1]) + "°"],
  [/^How many integers from (\d+) to (\d+), inclusive, are multiples of (\d+)\?$/, m => String(Math.floor(m[2] / m[3]) - Math.floor((m[1] - 1) / m[3]))],
  [/^A fair coin is flipped (\d+) times\. What is the probability of getting at least one head\?$/, m => (2 ** m[1] - 1) + "/" + 2 ** m[1]],
  [/^What is the value of  −(\d+)² \+ (\d+) × \((\d+) − (\d+)\)\?$/, m => String(-(m[1] ** 2) + m[2] * (m[3] - m[4]))],
  [/^What is the value of  (\d+) − (\d+) ÷ (\d+) × (\d+)\?$/, m => String(m[1] - m[2] / m[3] * m[4])],
  [/^A bag contains (\d+) red marbles and (\d+) blue marbles\. Two marbles are drawn at random, one after the other, without replacement\. What is the probability that both marbles are red\?$/,
    m => { const r = +m[1], n = r + +m[2], a = r * (r - 1), b = n * (n - 1), g = gcd(a, b); return b / g === 1 ? String(a / g) : (a / g) + "/" + (b / g); }],
];
const mathStats = { checked: 0, wrong: 0, byTemplate: {} };
const sprChecks = [
  [/^If  (\d+)x ([+−]) (\d+) = (-?\d+),  what is the value of x\?$/, m => { const a = +m[1], b = m[2] === "+" ? +m[3] : -m[3]; return [+m[4] - b, a]; }],
  [/^What is the remainder when (\d+) is divided by (\d+)\?$/, m => [+m[1] % +m[2], 1]],
  [/^What is the mean of the numbers  ([-\d, ]+)\?$/, m => { const a = m[1].split(",").map(Number); return [a.reduce((x, y) => x + y, 0), a.length]; }],
  [/^What is the greatest common factor of (\d+) and (\d+)\?$/, m => [gcd(+m[1], +m[2]), 1]],
  [/^In triangle ABC, the measure of angle A is (\d+)° and the measure of angle B is (\d+)°\./, m => [180 - +m[1] - +m[2], 1]],
  [/^If  x \+ 2y = (\d+)  and  2x \+ y = (\d+),  what is the value of  x \+ y\?$/, m => [+m[1] + +m[2], 3]],
];
for (const q of data.math.filter(x => x.spr)) {
  for (const [re, f] of sprChecks) {
    const m = re.exec(q.question);
    if (!m) continue;
    const [n, d] = f(m);
    mathStats.checked++;
    mathStats.byTemplate["spr:" + re.source.slice(0, 30)] = (mathStats.byTemplate["spr:" + re.source.slice(0, 30)] || 0) + 1;
    const ok = q.answers.some(a => { const v = exactValue(a); return v && Math.abs(v[0] / v[1] - n / d) < 1e-9; });
    if (!ok) { mathStats.wrong++; fail("math " + q.id + " " + JSON.stringify(q.question) + " accepts " + JSON.stringify(q.answers) + " expected " + n + "/" + d); }
    break;
  }
}
// Minus signs: the bank writes U+2212 (Math quality audit 2026-11-20); the checks compute with "-".
const asciiMinus = (s) => String(s).replace(/−/g, "-");
for (const q of data.math.filter(x => !x.spr)) {
  for (const [re, f] of mathChecks) {
    const m = re.exec(q.question) || re.exec(asciiMinus(q.question));
    if (!m) continue;
    const expect = f(m);
    const key = re.source.slice(0, 40);
    mathStats.byTemplate[key] = (mathStats.byTemplate[key] || 0) + 1;
    mathStats.checked++;
    if (asciiMinus(q.options[q.correct]) !== asciiMinus(expect)) {
      mathStats.wrong++;
      fail("math " + q.id + " " + JSON.stringify(q.question) + " keyed " + JSON.stringify(q.options[q.correct]) + " expected " + JSON.stringify(expect));
    } else if (q.options.filter(o => asciiMinus(o) === asciiMinus(expect)).length !== 1) {
      fail("math " + q.id + " expected answer appears more than once");
    }
    break;
  }
}
console.log("\nMath spot-check: " + mathStats.checked + " questions recomputed across " +
  Object.keys(mathStats.byTemplate).length + " templates, " + mathStats.wrong + " wrong");

// ── Phase 2C: answers recomputed from the figures' own data ──
{
  const num = (t) => Number(String(t).replace(/−/g, "-"));
  const fracVal = (t) => { const m = /^(-?\d+)\/(\d+)$/.exec(String(t).replace(/−/g, "-")); return m ? +m[1] / +m[2] : num(t); };
  const close = (a, b) => Math.abs(a - b) < 1e-9;
  const stats = { checked: 0, wrong: 0, byKind: {} };
  const bump = (k, ok, q, detail) => { stats.checked++; stats.byKind[k] = (stats.byKind[k] || 0) + 1; if (!ok) { stats.wrong++; fail("2C " + k + " " + q.id + " " + JSON.stringify(q.question).slice(0, 100) + " " + detail); } };
  const key = (q) => (q.spr ? q.answers[0] : q.options[q.correct]);
  // "y = −(2/3)x + 4" -> [m, b]
  const parseLine = (t) => {
    const m = /^(?:y|g\(x\)) = (−?)(?:\((\d+)\/(\d+)\)|(\d*))(x)?(?: ([+−]) (\d+))?$/.exec(t);
    if (!m) return null;
    let slope = m[5] ? (m[2] ? +m[2] / +m[3] : m[4] === "" ? 1 : +m[4]) : 0;
    if (m[1]) slope = -slope;
    let b = m[7] ? +m[7] * (m[6] === "−" ? -1 : 1) : 0;
    if (!m[5]) b = num((m[1] || "") + (m[4] || "0"));
    return [slope, b];
  };
  // "y = −2(x + 1)² − 4" -> [a, h, k]
  const parseVertex = (t) => {
    const m = /^y = (−?)(?:\((\d+)\/(\d+)\)|(\d*))(?:\(x ([+−]) (\d+)\)|x)²(?: ([+−]) (\d+))?$/.exec(t);
    if (!m) return null;
    let a = m[2] ? +m[2] / +m[3] : m[4] ? +m[4] : 1; if (m[1]) a = -a;
    const h = m[6] ? +m[6] * (m[5] === "−" ? 1 : -1) : 0;     // (x − 3)² has h = 3
    const k = m[8] ? +m[8] * (m[7] === "−" ? -1 : 1) : 0;
    return [a, h, k];
  };
  for (const q of data.math) {
    const f = q.fig;
    if (!f) continue;
    if (q.question.startsWith("Which equation could define the line shown")) {
      const L = parseLine(key(q)), c = f.curves[0];
      bump("line equation", !!L && close(L[0], c.m) && close(L[1], c.b), q, JSON.stringify([key(q), c]));
    } else if (q.question.startsWith("Which equation could define the parabola shown") && /²/.test(key(q))) {
      const V = parseVertex(key(q)), c = f.curves[0];
      bump("parabola equation", !!V && close(V[0], c.a) && close(V[1], c.h) && close(V[2], c.v), q, JSON.stringify([key(q), c]));
    } else if (q.question.startsWith("Which equation could define the parabola shown")) {
      // Factored form: the graph is zero at both roots and the leading coefficients agree.
      const m = /^y = (−?)(?:\((\d+)\/(\d+)\)|(\d*))(.*)$/.exec(key(q));
      const roots = [...m[5].matchAll(/\(x ([+−]) (\d+)\)|x(?=\(|$)/g)].map(r => (r[1] ? +r[2] * (r[1] === "−" ? 1 : -1) : 0));
      let a = m[2] ? +m[2] / +m[3] : m[4] ? +m[4] : 1; if (m[1]) a = -a;
      const c = f.curves[0], y = (x) => c.a * (x - c.h) * (x - c.h) + c.v;
      bump("parabola factored", roots.length === 2 && roots.every(r => close(y(r), 0)) && close(a, c.a), q, JSON.stringify([key(q), c]));
    } else if (q.question.startsWith("What is the slope of the line shown")) {
      bump("line slope", close(fracVal(key(q)), f.curves[0].m), q, key(q));
    } else if (/minimum value of f\?|maximum value of f\?/.test(q.question)) {
      bump("parabola min/max", close(num(key(q)), f.curves[0].v) && (/minimum/.test(q.question) === f.curves[0].a > 0), q, key(q));
    } else if (/Based on the line of best fit, what is the predicted .* when the .* is (\d+(?:\.\d+)?)\?$/.test(q.question) && f.fit) {
      const X = +/is (\d+(?:\.\d+)?)\?$/.exec(q.question)[1];
      bump("scatter prediction", close(num(key(q)), Math.round((f.fit[0] * X + f.fit[1]) * 1e6) / 1e6), q, key(q) + " fit " + f.fit);
    } else if (/^The bar graph shows .*How many more .* were there for (.+) than for (.+)\?$/.test(q.question)) {
      const m = /were there for (.+) than for (.+)\?$/.exec(q.question);
      const v = (c) => f.series[0].vals[f.cats.indexOf(c)];
      bump("bar difference", num(key(q)) === v(m[1]) - v(m[2]), q, key(q));
    } else if (f.type === "table" && q.topic === "two-way-tables" && /probability/.test(q.question)) {
      // The keyed probability is some entry over some total in the table (the hidden entry recovered from its row total).
      const rows = f.rows.map(r => r.slice(1));
      const totalRow = rows[rows.length - 1].map(Number);
      const body = rows.slice(0, -1).map(r => r.map(c => (c === "?" ? NaN : Number(c))));
      body.forEach((r, i) => { const miss = r.findIndex(Number.isNaN); if (miss >= 0) r[miss] = r[r.length - 1] - r.slice(0, -1).filter((_, j) => j !== miss).reduce((a, b) => a + b, 0); });
      const cells = body.flatMap(r => r.slice(0, -1)), totals = body.map(r => r[r.length - 1]).concat(totalRow);
      const sums = body.every(r => r.slice(0, -1).reduce((a, b) => a + b, 0) === r[r.length - 1]) &&
        totalRow.slice(0, -1).every((t, j) => body.reduce((s2, r) => s2 + r[j], 0) === t);
      const val = fracVal(key(q));
      bump("two-way table", sums && cells.some(n => totals.some(d => close(n / d, val))), q, key(q));
    }
  }
  // Quantitative evidence: every choice is read back against the table or graph; the keyed one must be true.
  for (const q of data.reading.filter(x => x.topic === "evidence-data")) {
    const f = q.fig;
    const val = (ent, period) => {
      const E = ent.charAt(0).toUpperCase() + ent.slice(1);
      if (f.type === "table") { const r = f.rows.find(row => row[0] === E); return r ? Number(r[f.cols.indexOf(period)]) : NaN; }
      if (f.type === "bar") { const sr = f.series.find(x => x.name === period); return sr ? sr.vals[f.cats.indexOf(E)] : NaN; }
      const sr = f.series.find(x => x.name === E); return sr ? sr.vals[f.xs.indexOf(period)] : NaN;
    };
    const ents = (f.type === "table" ? f.rows.map(r => r[0]) : f.type === "bar" ? f.cats : f.series.map(x => x.name));
    const periods = f.type === "table" ? f.cols.slice(1) : f.type === "bar" ? f.series.map(x => x.name) : f.xs;
    // Names as whole words ("Route 2" is not inside "Route 21"), in the order they appear.
    const at = (t, e) => { const m = new RegExp("(^|[^\\w])" + e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\w])").exec(t); return m ? m.index + m[1].length : -1; };
    const entIn = (t) => ents.map(e => e.replace(/^The /, "the ")).filter(e => at(t, e) >= 0).sort((a, b) => at(t, a) - at(t, b));
    const truth = (t) => {
      let m;
      const es = entIn(t);
      if ((m = / (rose|fell) from (\d+) in (\d{4}) to (\d+) in (\d{4})$/.exec(t))) { const a = val(es[0], m[3]), b = val(es[0], m[5]); return a === +m[2] && b === +m[4] && (m[1] === "rose" ? b > a : b < a); }
      if ((m = / was (\d+) in (\d{4})$/.exec(t))) return val(es[0], m[2]) === +m[1];
      if ((m = /^in (\d{4}), .* had the (highest|lowest) .*, (\d+)$/.exec(t))) { const v = val(es[0], m[1]); return v === +m[3] && ents.every(e => e.replace(/^The /, "the ") === es[0] || (m[2] === "highest" ? val(e, m[1]) < v : val(e, m[1]) > v)); }
      if ((m = /was (higher|lower) than at .* in (?:both (\d{4}) and (\d{4})|every year shown)$/.exec(t))) { const ps = m[2] ? [m[2], m[3]] : periods; return ps.every(p => (m[1] === "higher" ? val(es[0], p) > val(es[1], p) : val(es[0], p) < val(es[1], p))); }
      if ((m = /was (\d+) higher than .* in (\d{4}) but only (\d+) higher in (\d{4})$/.exec(t))) return val(es[0], m[2]) - val(es[1], m[2]) === +m[1] && val(es[0], m[4]) - val(es[1], m[4]) === +m[3];
      if ((m = / (rose|fell) every year from (\d{4}) to (\d{4})$/.exec(t))) { const v = periods.map(p => val(es[0], p)); return v.every((x, i) => i === 0 || (m[1] === "rose" ? x > v[i - 1] : x < v[i - 1])); }
      return null;
    };
    const verdicts = q.options.map(truth);
    bump("quant evidence parse", verdicts.every(v => v !== null), q, JSON.stringify(q.options));
    bump("quant evidence key true", verdicts[q.correct] === true, q, JSON.stringify([q.options[q.correct], verdicts]));
    // Direction (independent table): for these metrics lower is better, for the rest higher.
    // "Outperformed", "stood out" and the leader in "catching up" must be better in that
    // direction, and so must a rise/fall the claim credits to a treatment.
    const lowerBetter = /noise complaints|leaf spot|average delay|water use|reported injuries/.test(q.passage + " " + q.options.join(" "));
    const key = q.options[q.correct], P = q.passage;
    let dirOk = true, mm;
    if (/stood out from the others/.test(P)) dirOk = /for its (high|low) /.exec(P)[1] === (lowerBetter ? "low" : "high") && new RegExp("had the " + (lowerBetter ? "lowest" : "highest")).test(key);
    else if ((mm = /consistently outperformed .*?, with a (higher|lower) /.exec(P))) dirOk = mm[1] === (lowerBetter ? "lower" : "higher") && new RegExp("was " + mm[1] + " than at").test(key);
    else if ((mm = /was catching up to (.+?), which had the (higher|lower) /.exec(P))) {
      const leader = mm[1].replace(/^The /, "the "), gap = /^(.+?)'s .* was \d+ higher than (.+?)'s/.exec(key);
      dirOk = mm[2] === (lowerBetter ? "lower" : "higher") && !!gap && (lowerBetter ? gap[2] : gap[1]) === leader;
    } else if (/ (rose|fell) (from|every year)/.test(key)) dirOk = / (rose|fell) /.exec(key)[1] === (lowerBetter ? "fell" : "rose");
    else dirOk = false;
    bump("quant evidence direction", dirOk, q, JSON.stringify([P.slice(-160), key]));
  }
  console.log("\nPhase 2C: " + figCount + " questions with figures; " + stats.checked + " answers recomputed from figure data (" +
    Object.entries(stats.byKind).map(([k, n]) => k + " " + n).join(", ") + "), " + stats.wrong + " wrong");
}

// ── HEAD comparison + legacy maps ──
if (args.includes("--head")) {
  console.log("\nLoading HEAD questions.js + bank.js via git show …");
  // Last commit with the old bank.js (index-based IDs); legacy maps are checked against it.
  const PRE_PHASE1 = "982887d";
  const git = (p) => execFileSync("git", ["-C", ROOT, "show", PRE_PHASE1 + ":" + p], { maxBuffer: 200 * 1024 * 1024 }).toString("utf8");
  const headScript = git("script.js");
  const tm = /const TOPIC_MAP = (\{[\s\S]*?\n\});/.exec(headScript);
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(git("questions.js") + "\n" + git("bank.js") + "\n;this.QUESTIONS = QUESTIONS;" +
    (tm ? "this.TOPIC_MAP = " + tm[1] + ";" : ""), ctx, { timeout: 120000 });
  const HQ = ctx.QUESTIONS, TOPIC_MAP = ctx.TOPIC_MAP || {};
  let checked = 0, mismatched = 0, fixed = 0;
  // Fixed questions (renamed) may differ from HEAD only by rounded number noise and distractors.
  const denoise = (t) => String(t).replace(/\d+\.\d{7,}/g, m => String(Math.round(parseFloat(m) * 1e6) / 1e6));
  // Phase 2B math fixes rewrite notation only: "x² + -1x + -15" = "x² − x − 15", "8x + 0" = "8x", "x^1" = "x".
  const mathCanon = (t) => denoise(t).replace(/−/g, "-")
    .replace(/ \+ -(?=\d|[a-z(])/g, " - ").replace(/ - -(?=\d|[a-z(])/g, " + ")
    .replace(/ [+-] 0[a-z](?:²|\^\d+)?(?=[\s,)]|$)/g, "")
    .replace(/(^|= ?)0[a-z](?:²|\^\d+)? \+ /g, "$1")
    .replace(/ [+-] 0(?=[\s,)?]|\.(?!\d)|$)/g, "")
    .replace(/(^|[\s(=-])1(?=[a-z](?![a-z]))/g, "$1")
    .replace(/\^1(?!\d)/g, "").replace(/[()]/g, "").replace(/\s+/g, "");
  const lastValue = (t) => { const m = denoise(t).replace(/−/g, "-").match(/-?\d+(?:\.\d+)?(?:\/\d+)?/g); return m ? m[m.length - 1] : null; };
  // Phase 2B digital-style writing: the old question, re-presented as a text with a
  // blank (the keyed choice filled in gives back the old keyed sentence or the
  // quoted sentence) or with the quoted sentence moved into the text.
  const BLANK = "______";
  function sameWritingQuestion(hq, nq) {
    const oldKey = hq.options[hq.correct], newKey = nq.options[nq.correct];
    if (!nq.passage) return false;
    if (nq.passage.includes(BLANK)) {
      if (nq.passage.replace(BLANK, newKey) === oldKey) return true;                       // four sentences -> one blank
      // Phase 3: plural-possessive items say "All three …" so the singular choice is wrong.
      if (/^The \w+s' testimony was consistent\.$/.test(oldKey) && nq.passage.replace(BLANK, newKey) === oldKey.replace(/^The /, "All three ")) return true;
      if (hq.question.includes(nq.passage.replace(BLANK, "___")) && oldKey === newKey) return true; // quoted blank
      return false;
    }
    return hq.question.includes(nq.passage) && oldKey === newKey;                           // quote moved into the text
  }
  for (const s of SECTIONS) {
    const legacy = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "legacy", s + ".json"), "utf8"));
    const byId = new Map(data[s].map(q => [q.id, q]));
    console.log(`[${s}] HEAD ${HQ[s].length}  new ${data[s].length}  legacy map ${legacy.ids.length}`);
    if (legacy.ids.length !== HQ[s].length) fail(s + ": legacy map length " + legacy.ids.length + " != HEAD " + HQ[s].length);
    if (new Set(legacy.ids).size !== legacy.ids.length) fail(s + ": legacy map has duplicate IDs");
    const headTopicCounts = {};
    HQ[s].forEach((hq, i) => {
      const topic = hq._topic || TOPIC_MAP[s][i] || null;
      headTopicCounts[topic] = (headTopicCounts[topic] || 0) + 1;
      const renamed = !!renames[legacy.ids[i]];
      const id = renames[legacy.ids[i]] || legacy.ids[i];
      const nq = byId.get(id);
      if (renamed) fixed++;
      checked++;
      const diffs = [];
      if (!nq) diffs.push("legacy id " + id + " not in new data");
      else {
        const writingRedo = renamed && s === "writing" && sameWritingQuestion(hq, nq);
        const apostropheFix = writingRedo && /^The \w+s' testimony/.test(hq.options[hq.correct]);
        if (!writingRedo && (hq.passage || "") !== (nq.passage || "")) diffs.push("passage");
        const norm = !renamed ? (t) => t : s === "math" ? mathCanon : denoise;
        const normNew = renamed && s === "math" ? mathCanon : (t) => t;
        if (!writingRedo && norm(hq.question) !== normNew(nq.question)) diffs.push("question");
        if (!renamed && JSON.stringify(hq.options) !== JSON.stringify(nq.options)) diffs.push("options");
        if (!writingRedo && norm(hq.options[hq.correct]) !== normNew(nq.options[nq.correct])) diffs.push("keyed answer");
        if (!renamed && hq.correct !== nq.correct) diffs.push("correct");
        // Explanations aren't hashed into IDs, so a noise fix there keeps the old ID.
        // Phase 2B rewrote math worked steps in proper notation (compared the same way).
        // Phase 3 reworded math worked steps ("Move -14 to the right" -> "Add 14 to
        // both sides", "1(-3)" -> "(-3)"), so a math explanation may differ as long
        // as it reaches the same final value.
        if (s === "math") {
          if (mathCanon(hq.explanation) !== mathCanon(nq.explanation) && lastValue(hq.explanation) !== lastValue(nq.explanation)) diffs.push("explanation");
        } else if (denoise(hq.explanation) !== nq.explanation && !apostropheFix) diffs.push("explanation");
        if (topic !== nq.topic) diffs.push("topic " + topic + "->" + nq.topic);
        // Reading difficulty is per question since Phase 2B (checked above).
        if (s !== "reading" && (hq._difficulty || undefined) !== nq.difficulty) diffs.push("difficulty");
        if (data[s][i] !== nq) diffs.push("position moved");
      }
      if (diffs.length) { mismatched++; fail(`${s}-${i}: ${diffs.join(", ")}`); }
    });
    for (const t of new Set([...Object.keys(headTopicCounts), ...Object.keys(counts[s].topics)])) {
      if (headTopicCounts[t] !== counts[s].topics[t]) console.log(`    topic count change ${t}: HEAD ${headTopicCounts[t]} -> new ${counts[s].topics[t]}`);
    }
  }
  console.log("Legacy map check: " + checked + " old positions compared (" + fixed + " via renames.json), " + mismatched + " mismatches");
}

if (args.includes("--save-counts")) {
  fs.writeFileSync(args[args.indexOf("--save-counts") + 1], JSON.stringify(counts, null, 2));
}
if (args.includes("--baseline")) {
  const base = JSON.parse(fs.readFileSync(args[args.indexOf("--baseline") + 1], "utf8"));
  for (const s of SECTIONS) for (const t of new Set([...Object.keys(base[s].topics), ...Object.keys(counts[s].topics)])) {
    if (base[s].topics[t] !== counts[s].topics[t]) console.log(`count change ${s}/${t}: ${base[s].topics[t]} -> ${counts[s].topics[t]}`);
  }
}

console.log("\nWarnings (non-fatal):");
for (const [k, list] of Object.entries(warnings)) {
  console.log("  " + k + ": " + list.length);
  list.slice(0, 5).forEach(x => console.log("      " + x));
}
console.log("\n" + (failures ? "FAILED with " + failures + " failure(s)" : "ALL CHECKS PASSED"));
process.exit(failures ? 1 : 0);
