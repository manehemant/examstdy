#!/usr/bin/env node
/*
 * ID stability check for a rebuilt bank (written for the 2026-10 content-audit
 * fixes). Compares data/v4/*.json (via audit-lib) with a baseline (data/v4 on the production branch, or
 * origin/production if there is no local branch, read with `git show`; --ref BRANCH for another branch; or
 * --base DIR) and accounts for every
 * baseline question ID:
 *   unchanged  the same ID is in the new data (IDs hash the content, so the
 *              question is the same; difficulty and explanation aren't hashed)
 *   renamed    data/legacy/renames.json maps it to a current question with the
 *              same topic and the keyed choice in the same place
 *   removed    gone, and in a known removal class, detected here from the old
 *              text alone (not from generator code): a retired template, or an
 *              exact copy of a question that is still in the bank
 * Anything else is a failure: saved progress on it would be lost unexplained.
 * Also checks renames.json: every target exists, no source still exists, and
 * every baseline entry still resolves unless its old target was removed.
 *
 *   node tests/id-stability-check.js              baseline = data/v4 on origin/production (what is live)
 *   node tests/id-stability-check.js --ref BRANCH baseline = data/v4 on BRANCH
 *   node tests/id-stability-check.js --base DIR   baseline = DIR/{reading,writing,math,renames}.json
 *
 * Exit code 1 on any failure.
 */
const fs = require("fs");
const path = require("path");
const { loadSection, ROOT } = require("./audit-lib");
const { gitShow } = require("./lib");

const args = process.argv.slice(2);
const baseDir = args.includes("--base") ? args[args.indexOf("--base") + 1] : null;
// 2026-11-21: the bank moved to data/v4 and production is what is live (master has no data/v3 now).
const baseRef = args.includes("--ref") ? args[args.indexOf("--ref") + 1] : "origin/production";
const SECTIONS = ["reading", "writing", "math"];
let failures = 0;
function fail(msg) { failures++; if (failures <= (process.env.SHOW_ALL ? 1e9 : 40)) console.log("FAIL " + msg); }

function readBase(rel, file) {
  if (baseDir) return fs.readFileSync(path.join(baseDir, file), "utf8");
  return gitShow(baseRef, rel); // falls back to origin/<ref>
}
// Same decoding as audit-lib's loadSection, from text.
function decode(section, text) {
  const raw = JSON.parse(text);
  const S = raw.strings, P = raw.passages;
  return raw.questions.map((r) => {
    const q = { section, id: r.id, topic: r.t, difficulty: r.d || "(none)", question: S[r.q], explanation: S[r.e] };
    if (Array.isArray(r.a)) { q.spr = true; q.answers = r.a; q.tol = r.tol; } else { q.options = r.o.map(k => S[k]); q.correct = r.c; }
    if (r.p !== undefined) q.passage = P[r.p];
    if (r.fig !== undefined) q.fig = r.fig;
    return q;
  });
}
const base = {}, now = {};
for (const s of SECTIONS) { base[s] = decode(s, readBase("data/v4/" + s + ".json", s + ".json")); now[s] = loadSection(s); }
const baseRenames = JSON.parse(readBase("data/legacy/renames.json", "renames.json")).ids;
const renames = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "legacy", "renames.json"), "utf8")).ids;

const nowById = new Map();
for (const s of SECTIONS) for (const q of now[s]) nowById.set(q.id, q);
const baseIds = new Set();
for (const s of SECTIONS) for (const q of base[s]) baseIds.add(q.id);

// Exact-copy key: text, question, the set of choices (or answers) and the figure.
const copyKey = (q) => [q.passage || "", q.question, q.spr ? "spr:" + q.answers.slice().sort().join("|") + "|" + (q.tol || "") : q.options.slice().sort().join("|"), JSON.stringify(q.fig || null)].join("#");
const keptCopies = new Set();
for (const s of SECTIONS) for (const q of now[s]) keptCopies.add(copyKey(q));
// A copy that was left out while the copy kept in its place was fixed later
// (renamed): the kept copy's old text is what the left-out one matches.
const keptRenamedCopies = new Set();
// The stem as the 2026-10 text fixes leave it (re-implemented here): a ratio in
// lowest terms, no "+ 0" term. Two old questions can become one after a fix.
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const fixStem = (t) => String(t).replace(/ratio (\d+) : (\d+)/, (m, a, b) => "ratio " + a / gcd(+a, +b) + " : " + b / gcd(+a, +b)).replace(/ [+−] 0(?=[ ,=])/g, "");
const stemKey = (q) => [q.topic, q.passage || "", fixStem(q.question), q.options ? q.options[q.correct] : ""].join("#");
const keptStemKey = new Set();
for (const s of SECTIONS) for (const q of now[s]) if (!q.spr) keptStemKey.add(stemKey(q));

// ── Removal classes, from the old text ──
const P = (q) => q.passage || "";
const key = (q) => (q.options ? q.options[q.correct] : "");
const NEG_FITS = [
  [/grew drowsy/, ["monotonous", "tedious"]],
  [/quickly lost interest/, ["monotonous", "tedious", "trivial", "frivolous", "pretentious"]],
  [/made the meeting uncomfortable/, ["belligerent", "abrasive", "callous", "obstinate", "pretentious", "erratic", "impulsive", "duplicitous"]],
  [/disappointingly/, ["monotonous", "tedious", "trivial", "superfluous", "pretentious", "frivolous"]],
];
const NOT_WRITTEN = ["diagram", "blueprint", "sketch", "portfolio", "painting", "photograph", "map", "sculpture", "costume", "design", "invention", "prototype", "experiment"];
// "Catching up" quantitative-evidence items whose trailing entity didn't improve.
function catchingUpNotImproving(q) {
  if (q.topic !== "evidence-data") return false;
  const m = /argues that (.+?) was catching up to (.+?), which had the (higher|lower) /.exec(P(q));
  if (!m || !q.fig) return false;
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const f = q.fig;
  let vals;
  if (f.type === "table") { const row = f.rows.find(r => r[0] === cap(m[1])); vals = row && row.slice(1).map(Number); }
  else if (f.type === "bar") { const i = f.cats.indexOf(cap(m[1])); vals = i >= 0 && f.series.map(x => x.vals[i]); }
  if (!vals || vals.length < 2) return false;
  const [a, b] = [vals[0], vals[vals.length - 1]];
  return m[3] === "higher" ? !(b > a) : !(b < a);
}
// Share of the points' variance a least-squares parabola explains beyond the
// line (re-implemented from build-phase2c.js's curveGain, x centered).
function curveGain(pts) {
  const n = pts.length, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const mean = (a) => a.reduce((t, v) => t + v, 0) / a.length;
  const mx = mean(xs), my = mean(ys), sst = ys.reduce((t, y) => t + (y - my) ** 2, 0);
  if (!(sst > 0)) return 0;
  const sxx = xs.reduce((t, x) => t + (x - mx) ** 2, 0), sxy = xs.reduce((t, x, i) => t + (x - mx) * (ys[i] - my), 0);
  const b1 = sxy / sxx, b0 = my - b1 * mx, sse1 = xs.reduce((t, x, i) => t + (ys[i] - b0 - b1 * x) ** 2, 0);
  const u = xs.map(x => x - mx), S = (k) => u.reduce((t, x) => t + x ** k, 0), T = (k) => u.reduce((t, x, i) => t + x ** k * ys[i], 0);
  const A = [[n, S(1), S(2)], [S(1), S(2), S(3)], [S(2), S(3), S(4)]], B = [T(0), T(1), T(2)];
  const det = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const D = det(A); if (!D) return 0;
  const c = [0, 1, 2].map(j => det(A.map((row, i) => row.map((v, k) => (k === j ? B[i] : v)))) / D);
  return Math.max(0, (sse1 - u.reduce((t, x, i) => t + (ys[i] - c[0] - c[1] * x - c[2] * x * x) ** 2, 0)) / sst);
}
// The same for a cubic (re-implemented from build-phase2c.js's sCurveGain, x
// centered and scaled): points that pass the parabola test but bend in an S.
function sCurveGain(pts) {
  const n = pts.length, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const mean = (a) => a.reduce((t, v) => t + v, 0) / a.length;
  const mx = mean(xs), my = mean(ys), sst = ys.reduce((t, y) => t + (y - my) ** 2, 0);
  const span = Math.max(...xs.map(x => Math.abs(x - mx)));
  if (!(sst > 0) || !(span > 0) || n < 5) return 0;
  const u = xs.map(x => (x - mx) / span);
  const sse = (deg) => {
    const k = deg + 1;
    const A = [...Array(k)].map((_, i) => [...Array(k)].map((_, j) => u.reduce((t, x) => t + x ** (i + j), 0)));
    const B = [...Array(k)].map((_, i) => u.reduce((t, x, m) => t + x ** i * ys[m], 0));
    for (let i = 0; i < k; i++) {
      let p = i;
      for (let r = i + 1; r < k; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
      [A[i], A[p]] = [A[p], A[i]]; [B[i], B[p]] = [B[p], B[i]];
      if (!A[i][i]) return null;
      for (let r = i + 1; r < k; r++) { const f = A[r][i] / A[i][i]; for (let c = i; c < k; c++) A[r][c] -= f * A[i][c]; B[r] -= f * B[i]; }
    }
    const c = Array(k).fill(0);
    for (let i = k - 1; i >= 0; i--) { let t = B[i]; for (let j = i + 1; j < k; j++) t -= A[i][j] * c[j]; c[i] = t / A[i][i]; }
    return u.reduce((t, x, m) => t + (ys[m] - c.reduce((v, cc, j) => v + cc * x ** j, 0)) ** 2, 0);
  };
  const s1 = sse(1), s3 = sse(3);
  return s1 === null || s3 === null ? 0 : Math.max(0, (s1 - s3) / sst);
}
// Retired by the 2026-11-19 repetition fixes (build-bank.js repetitionPass):
// name-swap clones and capped low-variety templates, listed by the build.
const REPETITION_RETIRED = (() => { try { return new Set(JSON.parse(fs.readFileSync(path.join(ROOT, "data", "legacy", "retired-repetition.json"), "utf8")).ids); } catch (_) { return new Set(); } })();
function removalClass(q) {
  if (REPETITION_RETIRED.has(q.id)) return q.section === "math" ? "Math quality audit 2026-11-20: off-blueprint family (retired-repetition.json)" : "repetition audit 2026-11-19: name-swap clone or capped template (retired-repetition.json)";
  // 2026-10 re-audit 3: an association keyed "linear" whose points curve.
  if (q.section === "math" && q.fig && q.fig.type === "scatter" && /linear association/.test(key(q)) && curveGain(q.fig.pts) >= 0.05) return "scatterplots: points keyed linear curve (retired draws)";
  // 2026-10 re-audit 4: or bend in an S (cubic gain at or above 0.10).
  if (q.section === "math" && q.fig && q.fig.type === "scatter" && /linear association/.test(key(q)) && sCurveGain(q.fig.pts) >= 0.10) return "scatterplots: points keyed linear bend in an S (retired draws)";
  if (/has undergone a notable change over the past/.test(P(q))) return "reading shape A (retired template)";
  if (/began, most historians agree, in /.test(P(q))) return "reading shape C (retired template)";
  if (q.topic === "evidence-text" && /hypothes/.test(q.question)) return "evidence-text hypothesis (retired template)";
  if (catchingUpNotImproving(q)) return "evidence-data catching up without improving (retired draws)";
  if (q.section === "writing") {
    if (/signals a negative judgment/.test(q.explanation)) {
      const f = NEG_FITS.find(([re]) => re.test(P(q)));
      if (f && !f[1].includes(key(q))) return "word choice: key doesn't fit its frame (retired draws)";
    }
    if (/along with the \w+, ______ on the shelf/.test(P(q))) return "grammar: people on the shelf (retired template)";
    // 2026-10 re-audit: the old concession frame (fixed "she", filed under structure).
    if (q.topic === "structure" && /^\w+ studied for hours\. ______, she still felt unprepared for the test\.$/.test(P(q))) return "structure: fixed-'she' concession frame (retired template)";
    if (key(q) === "unanimous" && /criteria/.test(P(q))) return "word choice: unanimous criteria (retired draws)";
    if (/^(In contrast|On the other hand|Instead)$/.test(key(q)) && /still felt unprepared/.test(P(q))) return "structure: concession keyed with a contrast word (retired draws)";
    if (/needed revisions/.test(P(q) + q.options.join(" ")) && /\b(recommended|analyzed|discovered|made a recommendation|conducted an analysis of|made a discovery about)\b/.test(P(q) + q.options.join(" "))) return "style: ungrammatical concise sentence (retired draws)";
    if (/Scientists long assumed that the [a-z ]+ hunted only at night|The [a-z ]+ population grew quickly once its main predator disappeared|Researchers once believed that [a-z ]+s rely mainly on sight/.test(P(q))) return "transitions: invented fact about a real animal (retired draws)";
    const w = /^(\w+) wrote the (\w+)\.$/.exec(P(q) ? P(q).replace("______", key(q)) : key(q));
    if (w && NOT_WRITTEN.includes(w[2])) return "style: someone 'wrote' a thing that isn't written (retired draws)";
  }
  if (keptCopies.has(copyKey(q))) return "exact copy of a question still in the bank";
  if (keptRenamedCopies.has(copyKey(q))) return "exact copy of a question that is still in the bank, renamed";
  // A fixed question that became a copy of another one (two "x² − 1 = 0" items
  // with the same fixed choices; "4 : 2" and "6 : 3" both shown as "2 : 1"):
  // the same text, fixed stem and key are still there.
  if (!q.spr && keptStemKey.has(stemKey(q))) return "fixed into a copy of a question still in the bank (same stem and key)";
  return null;
}

for (const s of SECTIONS) for (const q of base[s]) if (!nowById.has(q.id) && renames[q.id] && nowById.has(renames[q.id])) keptRenamedCopies.add(copyKey(q));

// ── Classify every baseline ID ──
const report = {};
const bump = (s, k) => { report[s] = report[s] || {}; report[s][k] = (report[s][k] || 0) + 1; };
// Deliberate, reviewed topic moves (old ID -> new topic); any other topic change fails.
//  w5327d9f6d5: the hand-written its/it's item (now the bridge sentence), retagged
//  grammar like the generated its items (content review 2026-11-20, D4).
const TOPIC_MOVES = { w5327d9f6d5: "grammar" };
const renameKinds = {};
for (const s of SECTIONS) {
  for (const q of base[s]) {
    if (nowById.has(q.id)) { bump(s, "unchanged"); continue; }
    const to = renames[q.id];
    if (to) {
      const n = nowById.get(to);
      if (!n) { fail(`${q.id} renamed to missing ${to}`); continue; }
      // SAT Math quality audit (2026-11-20, fix 3): linear functions (fn-linear, fn-solve) moved from "functions" to "linear-functions".
      const topicMoveOk = TOPIC_MOVES[q.id] === n.topic || (q.section === "math" && q.topic === "functions" && n.topic === "linear-functions");
      if (n.topic !== q.topic && !topicMoveOk) fail(`${q.id} -> ${to}: topic ${q.topic} -> ${n.topic}`);
      if (!q.spr && n.correct !== q.correct) fail(`${q.id} -> ${to}: keyed choice moved from ${q.correct} to ${n.correct}`);
      if (!q.spr && n.options.length !== q.options.length) fail(`${q.id} -> ${to}: number of choices changed`);
      const what = [P(q) !== P(n) && "text", q.question !== n.question && "question", !q.spr && key(q) !== key(n) && "key",
        !q.spr && q.options.some((o, i) => i !== q.correct && o !== n.options[i]) && "wrong choices"].filter(Boolean).join("+") || "nothing visible";
      renameKinds[s + ": " + what] = (renameKinds[s + ": " + what] || 0) + 1;
      bump(s, "renamed");
      continue;
    }
    const why = removalClass(q);
    if (why) bump(s, "removed: " + why);
    else { bump(s, "UNEXPLAINED"); fail(`${s} ${q.id} (${q.topic}) is gone with no rename and no known reason: ${JSON.stringify((q.passage || "").slice(0, 80))} | ${q.question.slice(0, 80)}`); }
  }
  for (const q of now[s]) if (!baseIds.has(q.id) && !Object.values(renames).includes(q.id)) bump(s, "new: " + q.topic);
}

// ── renames.json ──
for (const [from, to] of Object.entries(renames)) {
  if (nowById.has(from)) fail("renames: old ID " + from + " still exists");
  if (!nowById.has(to)) fail("renames: " + from + " -> " + to + " points at a missing question");
}
let keptOld = 0, droppedOld = 0;
for (const [from, to] of Object.entries(baseRenames)) {
  if (renames[from]) { keptOld++; continue; }
  // Dropped: its old target must be gone now (removed), not still present.
  if (nowById.has(to)) fail("renames: baseline entry " + from + " -> " + to + " was dropped although " + to + " still exists");
  droppedOld++;
}

for (const s of SECTIONS) {
  console.log(`[${s}] baseline ${base[s].length} -> now ${now[s].length}`);
  for (const [k, n] of Object.entries(report[s]).sort((a, b) => b[1] - a[1])) console.log("    " + String(n).padStart(6) + "  " + k);
}
console.log("Renamed questions, by what changed:");
for (const [k, n] of Object.entries(renameKinds).sort()) console.log("    " + String(n).padStart(6) + "  " + k);
console.log(`renames.json: ${Object.keys(renames).length} entries; of the baseline's ${Object.keys(baseRenames).length}, ${keptOld} kept, ${droppedOld} dropped (their questions were removed)`);
console.log(failures ? failures + " FAILURES" : "ID STABILITY: every baseline ID is unchanged, renamed or removed for a known reason");
process.exit(failures ? 1 : 0);
