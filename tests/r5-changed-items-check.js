#!/usr/bin/env node
// Tester, fix round 5 (bank fix round 4): independent checks of the items that
// changed against a git ref (default HEAD~1): generic validity of every changed
// item, plus targeted recomputation/wording checks per fix.
//   node tests/r5-changed-items-check.js [ref]
const { execFileSync } = require("child_process");
const { loadAll, ROOT } = require("./audit-lib");
const ref = process.argv[2] || "HEAD~1";
const now = loadAll();
let fails = 0;
const bad = (msg, x) => { fails++; console.log("  FAIL " + msg + (x ? " " + JSON.stringify(x).slice(0, 400) : "")); };
const oldIds = {};
for (const s of ["reading", "writing", "math"]) {
  const raw = JSON.parse(execFileSync("git", ["show", ref + ":data/v4/" + s + ".json"], { cwd: ROOT, maxBuffer: 1 << 30 }).toString());
  oldIds[s] = new Set(raw.questions.map(r => r.id));
}
const changed = [];
for (const s of ["reading", "writing", "math"]) for (const q of now[s]) if (!oldIds[s].has(q.id)) changed.push(q);
console.log("changed/new items vs " + ref + ": " + changed.length + " (" + ["reading", "writing", "math"].map(s => s + " " + changed.filter(q => q.section === s).length).join(", ") + ")");
const TOPICS = { reading: ["cross-text", "detail", "evidence-data", "evidence-text", "inference", "main-idea", "purpose", "tone", "vocabulary"], writing: ["grammar", "punctuation", "structure", "style", "synthesis", "transitions", "word-choice"] };
const strip = (t) => String(t == null ? "" : t).replace(/<[^>]+>/g, "").trim();
for (const q of changed) {
  const all = [q.question, q.explanation, q.passage, ...(q.options || [])].filter(x => x != null).map(x => String(x));
  if (all.some(t => /undefined|NaN|\[object Object\]/.test(t))) bad("undefined/NaN/[object Object] in " + q.id, all.find(t => /undefined|NaN|\[object Object\]/.test(t)));
  if (!strip(q.question) || !strip(q.explanation)) bad("empty question/explanation " + q.id);
  if (!q.spr) {
    if (!q.options || q.options.length !== 4) bad("not 4 options " + q.id, q.options);
    else if (new Set(q.options.map(o => strip(o).toLowerCase())).size !== 4 || q.options.some(o => !strip(o))) bad("duplicate/empty options " + q.id, q.options);
    if (!Number.isInteger(q.correct) || q.correct < 0 || q.correct > 3) bad("bad key " + q.id, q.correct);
  }
  if (TOPICS[q.section] && !TOPICS[q.section].includes(q.topic)) bad("unknown topic " + q.id, q.topic);
}
// 1. Planned-carefully transition frame.
const tr = now.writing.filter(q => /expected the .* to take at least a week/.test(q.passage || q.question));
const CAUSE = /^(Therefore|Thus|Consequently|As a result|Hence|Accordingly|So|For this reason)\b/i;
console.log("week-long project frame items: " + tr.length + "; keys: " + JSON.stringify(tr.reduce((m, q) => (m[strip(q.options[q.correct])] = (m[strip(q.options[q.correct])] || 0) + 1, m), {})));
for (const q of tr) {
  if (/planned every step carefully/.test(q.passage + q.question)) bad("planned-carefully sentence still there " + q.id);
  if (!/^(However|In contrast),?$/.test(strip(q.options[q.correct]))) bad("week frame key not However/In contrast " + q.id, q.options[q.correct]);
  if (q.options.some(o => CAUSE.test(strip(o)))) bad("cause word among choices " + q.id, q.options);
}
// 2. Library music-service percent.
const lib = now.math.filter(q => /music service/.test(q.question));
console.log("library music-service items: " + lib.length);
for (const q of lib) {
  const pcts = [...q.question.matchAll(/(\d+(?:\.\d+)?)\s*%/g)].map(m => +m[1]);
  if (pcts.length < 2) { bad("library: can't read two percents " + q.id, q.question); continue; }
  const want = pcts[0] * pcts[1] / 100;
  const keyRaw = q.spr ? q.answers[0] : strip(q.options[q.correct]);
  const key = parseFloat(String(keyRaw).replace(/[^\d.]/g, ""));
  if (!(Math.abs(key - want) < 0.051)) bad("library: key " + keyRaw + " != " + pcts[0] + "% of " + pcts[1] + "% = " + want + " " + q.id, q.question);
  if (!/check out books online and also use the music service\?/.test(q.question)) bad("library: stem wording " + q.id, q.question);
}
// 3. Guessed / heard pair.
const gu = now.reading.filter(q => /had already guessed the answer/.test(q.passage || ""));
console.log("'already guessed' items: " + gu.length);
for (const q of gu) {
  if (q.options && q.options.some(o => /heard the same explanation before/.test(o))) bad("guessed opener with 'heard the same explanation' choice " + q.id, q.options);
}
const keyGuess = now.reading.filter(q => q.options && /knew what would be said before hearing it/.test(q.options[q.correct] || "")).length;
if (keyGuess) bad("old key 'knew what would be said before hearing it' still keyed in " + keyGuess + " items");
// 4. Blooms pronoun.
const bl = now.reading.filter(q => /the blooms/.test((q.passage || "") + q.question));
for (const q of bl) { const t = [q.passage, q.question, ...(q.options || [])].join(" "); if (/the blooms[^.]*\b(it began|attributes it|doubts that it happened|needs no explanation)\b/.test(t)) bad("blooms/it agreement " + q.id); }
console.log("blooms items: " + bl.length);
// 5. Anthony quote.
const an = now.reading.filter(q => /Susan B\. Anthony/.test(q.passage || ""));
for (const q of an) if (!/more to emancipate women than anything else in the world/.test(q.passage)) bad("Anthony quote " + q.id);
console.log("Anthony items: " + an.length);
// 6. Weather/indoor verbs.
const we = now.writing.filter(q => /the weather rarely cooperated/.test((q.passage || "") + q.question + (q.options || []).join(" ")));
const INDOOR = /wanted to (code|study|cook|read|paint|knit|bake|draw|write|sew|practice piano) every day/;
for (const q of we) { const t = [q.passage, q.question, ...(q.options || [])].join(" "); if (INDOOR.test(t)) bad("indoor verb with weather " + q.id, (INDOOR.exec(t) || [])[0]); }
console.log("weather items: " + we.length);
// 7. New scatter items: association keys vs Pearson r of the figure data, where readable.
const sc = changed.filter(q => q.section === "math" && q.topic === "scatterplots");
let scChecked = 0;
for (const q of sc) {
  const pts = q.fig && (q.fig.points || q.fig.pts || (q.fig.data && q.fig.data.points));
  if (!Array.isArray(pts) || pts.length < 4) continue;
  const xs = pts.map(p => Array.isArray(p) ? p[0] : p.x), ys = pts.map(p => Array.isArray(p) ? p[1] : p.y);
  const n = xs.length, mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n;
  const sxy = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0), sxx = xs.reduce((a, x) => a + (x - mx) ** 2, 0), syy = ys.reduce((a, y) => a + (y - my) ** 2, 0);
  const r = sxy / Math.sqrt(sxx * syy);
  const key = q.spr ? "" : strip(q.options[q.correct]).toLowerCase();
  scChecked++;
  if (/positive/.test(key) && r < 0.3) bad("scatter keyed positive but r=" + r.toFixed(2) + " " + q.id, key);
  if (/negative/.test(key) && r > -0.3) bad("scatter keyed negative but r=" + r.toFixed(2) + " " + q.id, key);
  if (/no (clear )?(association|relationship)/.test(key) && Math.abs(r) > 0.5) bad("scatter keyed none but r=" + r.toFixed(2) + " " + q.id, key);
}
console.log("new/changed scatterplot items: " + sc.length + ", association keys checked against r: " + scChecked + (sc[0] ? "; fig keys of one: " + Object.keys(sc[0].fig || {}).join(",") : ""));
console.log(fails ? "FAIL: " + fails : "ALL CHANGED-ITEM CHECKS PASSED");
process.exit(fails ? 1 : 0);
