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
  reading: ["main-idea", "vocabulary", "detail", "inference", "purpose", "tone"],
  writing: ["grammar", "punctuation", "word-choice", "structure", "style"],
  math: ["linear-equations", "geometry", "percentages", "functions", "ratios", "algebra",
         "statistics", "exponents", "arithmetic", "numbers", "systems", "quadratics", "probability"],
};
const ID_RE = { reading: /^r[0-9a-f]{10}$/, writing: /^w[0-9a-f]{10}$/, math: /^m[0-9a-f]{10}$/ };
const BAD_TEXT = /undefined|NaN|\[object Object\]/;
const FLOAT_ARTIFACT = /\d\.\d*0000000\d|\d\.\d*9999999\d/;

let failures = 0;
const warnings = {};
function fail(msg) { failures++; if (failures <= 50) console.log("FAIL " + msg); }
function warn(kind, msg) { (warnings[kind] = warnings[kind] || []).push(msg); }

// ── Load new data ──
function loadSection(section) {
  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", section + ".json"), "utf8"));
  if (raw.format !== 1) fail(section + ": format " + raw.format);
  if (raw.section !== section) fail(section + ": section field " + raw.section);
  if (raw.count !== raw.questions.length) fail(section + ": count " + raw.count + " != " + raw.questions.length);
  const S = raw.strings, P = raw.passages;
  return raw.questions.map((r, i) => {
    const bad = (x) => x === undefined;
    if (bad(S[r.q]) || bad(S[r.e]) || !Array.isArray(r.o) || r.o.some(k => bad(S[k])) || (r.p !== undefined && bad(P[r.p]))) {
      fail(section + "[" + i + "] dangling table index " + JSON.stringify(r));
    }
    const q = { id: r.id, topic: r.t, difficulty: r.d, question: S[r.q], options: (r.o || []).map(k => S[k]),
      correct: r.c, explanation: S[r.e], tip: r.tip };
    if (r.p !== undefined) q.passage = P[r.p];
    return q;
  });
}

const data = {};
for (const s of SECTIONS) data[s] = loadSection(s);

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
    if (!Array.isArray(q.options) || q.options.length !== 4) fail(where + ": options length " + (q.options || []).length);
    else {
      if (new Set(q.options).size !== 4) fail(where + ": duplicate options " + JSON.stringify(q.options));
      if (new Set(q.options.map(o => String(o).trim().toLowerCase())).size !== 4) warn("near-duplicate options (case/space)", where + " " + JSON.stringify(q.options));
      q.options.forEach(o => { if (typeof o !== "string" || o.trim() === "") fail(where + ": empty option"); });
    }
    if (!Number.isInteger(q.correct) || q.correct < 0 || q.correct > 3) fail(where + ": correct=" + q.correct);
    if (typeof q.question !== "string" || !q.question.trim()) fail(where + ": empty question");
    if (typeof q.explanation !== "string" || !q.explanation.trim()) fail(where + ": empty explanation");
    if (q.passage !== undefined && (typeof q.passage !== "string" || !q.passage.trim())) fail(where + ": empty passage");
    const texts = [q.question, q.explanation, q.passage || "", q.tip || "", ...(q.options || [])];
    for (const t of texts) {
      if (BAD_TEXT.test(t)) fail(where + ": bad token in text: " + JSON.stringify(t).slice(0, 160));
      if (FLOAT_ARTIFACT.test(t)) warn("floating-point artifacts in text", where + " " + JSON.stringify(t).slice(0, 120));
    }
    if (!SECTION_TOPICS[s].includes(q.topic)) fail(where + ": unknown topic " + q.topic);
    if (q.difficulty !== undefined && !["easy", "medium", "hard"].includes(q.difficulty)) fail(where + ": difficulty " + q.difficulty);
    counts[s].topics[q.topic] = (counts[s].topics[q.topic] || 0) + 1;
    counts[s].difficulty[q.difficulty || "(none)"] = (counts[s].difficulty[q.difficulty || "(none)"] || 0) + 1;
  });
}

// Duplicate question content (same stem+options) — not an ID collision but worth knowing.
for (const s of SECTIONS) {
  const seen = new Map(); let dup = 0;
  for (const q of data[s]) {
    const k = (q.passage || "") + "\u0001" + q.question + "\u0001" + q.options.join("\u0002");
    if (seen.has(k)) dup++; else seen.set(k, q.id);
  }
  if (dup) warn("content duplicates (same passage+stem+options, different topic/correct)", s + ": " + dup);
}

console.log("TOTAL questions: " + total);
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
];
const mathStats = { checked: 0, wrong: 0, byTemplate: {} };
for (const q of data.math) {
  for (const [re, f] of mathChecks) {
    const m = re.exec(q.question);
    if (!m) continue;
    const expect = f(m);
    const key = re.source.slice(0, 40);
    mathStats.byTemplate[key] = (mathStats.byTemplate[key] || 0) + 1;
    mathStats.checked++;
    if (q.options[q.correct] !== expect) {
      mathStats.wrong++;
      fail("math " + q.id + " " + JSON.stringify(q.question) + " keyed " + JSON.stringify(q.options[q.correct]) + " expected " + JSON.stringify(expect));
    } else if (q.options.filter(o => o === expect).length !== 1) {
      fail("math " + q.id + " expected answer appears more than once");
    }
    break;
  }
}
console.log("\nMath spot-check: " + mathStats.checked + " questions recomputed across " +
  Object.keys(mathStats.byTemplate).length + " templates, " + mathStats.wrong + " wrong");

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
        if ((hq.passage || "") !== (nq.passage || "")) diffs.push("passage");
        const norm = renamed ? denoise : (t) => t;
        if (norm(hq.question) !== nq.question) diffs.push("question");
        if (!renamed && JSON.stringify(hq.options) !== JSON.stringify(nq.options)) diffs.push("options");
        if (norm(hq.options[hq.correct]) !== nq.options[nq.correct]) diffs.push("keyed answer");
        if (!renamed && hq.correct !== nq.correct) diffs.push("correct");
        // Explanations aren't hashed into IDs, so a noise fix there keeps the old ID.
        if (denoise(hq.explanation) !== nq.explanation) diffs.push("explanation");
        if (topic !== nq.topic) diffs.push("topic " + topic + "->" + nq.topic);
        if ((hq._difficulty || undefined) !== nq.difficulty) diffs.push("difficulty");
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
