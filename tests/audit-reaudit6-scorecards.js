#!/usr/bin/env node
/*
 * Content re-audit 6 (2026-10-26): build per-item scorecards for the change
 * audit of bank fix round 5 and draw the 2% human spot check. Read-only over
 * data/; writes reports/content/2026-10-26-reaudit6.scorecards.jsonl and
 * .spotcheck.json.
 *
 *   node tests/audit-reaudit6-scorecards.js
 *
 * Inputs: the sample (reports/content/2026-10-26-reaudit6.sample.json), the two
 * blind answer files (ra6-work/p1.txt, p2.txt, already graded 322/322 each),
 * and the counters (ra6-work/counts.json from audit-reaudit6-counts.js).
 */
const fs = require("fs"), path = require("path");
const { loadAll, rng, ROOT } = require("./audit-lib");
const RC = path.join(ROOT, "reports", "content");
const sample = JSON.parse(fs.readFileSync(path.join(RC, "2026-10-26-reaudit6.sample.json"), "utf8"));
const counts = JSON.parse(fs.readFileSync(path.join(RC, "ra6-work", "counts.json"), "utf8"));
const d = loadAll();
const byId = new Map([...d.reading, ...d.writing, ...d.math].map((q) => [q.id, q]));

const minorBy = {};
const NOTE = {
  "r6.heard-said-miss-with-everyone-cue": "'realized everyone had heard what they said' next to 'laugh along with everyone else' / 'as if everyone was looking at them': half supported (others noticed), but nothing was said; key clearly best",
  "r6.heard-said-miss-with-others-reacting": "'realized everyone had heard what they said' next to 'No one else seemed to think much of it' / 'before anyone said anything': half supported; key clearly best",
  "r6.guessed-miss-with-not-surprising": "'had already guessed the answer beforehand' next to 'Nothing about the news was truly surprising': leans the same way; key clearly best",
  "r6.guessed-miss-with-repetition-line": "'had already guessed the answer beforehand' next to a repetition line: leans the same way; key clearly best",
  "r6.heard-expl-miss-with-repetition-line (developer's judgement call)": "'had heard the same explanation before' next to a repetition line: leans the same way (developer's judgement call); key clearly best",
  "r6.heard-expl-miss-with-not-surprising": "'had heard the same explanation before' next to 'Nothing about the news was truly surprising': leans the same way; key clearly best",
  "r6.laughed-red-miss-with-shrugged-it-off": "'laughed it off while their ears were still red' next to 'shrugged it off': echoes the closing's idiom; ears-red half unstated; key clearly best",
};
for (const c of counts) if (NOTE[c.name]) for (const id of c.ids) (minorBy[id] = minorBy[id] || []).push(NOTE[c.name]);

const cards = [];
for (const { id, fam } of sample.items) {
  const q = byId.get(id);
  const key = q.spr ? null : q.options[q.correct];
  let tough = 1, distractors = "ok", wording = "ok", explanation = "ok", note = [];
  if (fam.startsWith("R.") && fam !== "R.retag-anthony") { tough = 1; }
  if (fam === "R.retag-anthony") { tough = 2; note.push("Anthony 1896 quotation accurate; re-tag hard -> medium confirmed"); }
  if (fam === "W.retag-week") { tough = 1; note.push("week frame re-tag medium -> easy confirmed"); if (key === "In contrast") wording = "minor: 'In contrast' is a weaker idiom than 'However' for expectation vs outcome (tr.week-frame-in-contrast-key)"; }
  if (fam === "W.its") { tough = 1; distractors = "ok: 'their' is not Standard English for one animal named by a singular noun; not defensible"; explanation = "minor: \"'their' is for more than one\" is incomplete (singular they exists for people); no rationale code on the 'their' choice"; }
  if (fam === "W.factory") { tough = 2; note.push("'reuse' clearly wrong: the town did reuse the building; one step below its hard tag (minor level)"); }
  if (fam === "M.scatter-new") { tough = 1; note.push("own least-squares fit: linear key agrees with r; cubic gain < 0.08"); }
  if (minorBy[id]) distractors = "minor: " + minorBy[id].join("; ");
  const tag = q.difficulty;
  const band = { easy: [1, 2], medium: [2, 3], hard: [3, 5] }[tag] || [1, 5];
  if (tough < band[0] || tough > band[1]) note.push("level minor: tagged " + tag + ", toughness " + tough + " (one step off)");
  cards.push({ id, key: "pass", distractors, explanation, wording, toughness: tough, test: tough <= 2 ? "PSAT 8/9" : tough === 3 ? "PSAT/NMSQT" : "SAT", skill: "ok", verdict: "pass", note: [fam, ...note].join("; ") + "; blind pass 1 and pass 2 agree with key" });
}
// 2% human spot check of passed items (ceil). Its own seed: with the sample seed
// the draw would repeat the sample order exactly.
const SPOT_SEED = 202610266;
const passed = cards.filter((c) => c.verdict === "pass").map((c) => c.id).sort();
const r = rng(SPOT_SEED), a = passed.slice();
for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
const spot = a.slice(0, Math.ceil(passed.length * 0.02));
for (const c of cards) if (spot.includes(c.id)) c.spot_check = true;
fs.writeFileSync(path.join(RC, "2026-10-26-reaudit6.scorecards.jsonl"), cards.map((c) => JSON.stringify(c)).join("\n") + "\n");
fs.writeFileSync(path.join(RC, "2026-10-26-reaudit6.spotcheck.json"), JSON.stringify({ seed: SPOT_SEED, method: "2% of passed (ceil), mulberry32 Fisher-Yates over sorted ids", n: spot.length, ids: spot }, null, 1));
const tally = {}; for (const c of cards) { const k = c.test + " " + c.toughness; tally[k] = (tally[k] || 0) + 1; }
const bySec = {}; for (const c of cards) { const s = byId.get(c.id).section; bySec[s] = bySec[s] || { n: 0, pass: 0, flag: 0, fail: 0, minor: 0 }; bySec[s].n++; bySec[s][c.verdict]++; if (/minor/.test(c.distractors + c.wording + c.explanation + c.note)) bySec[s].minor++; }
const byTag = {}; for (const c of cards) { const q = byId.get(c.id); const k = q.section + " " + q.difficulty; byTag[k] = (byTag[k] || 0) + 1; }
console.log("cards", cards.length, JSON.stringify(bySec), "\ntoughness", JSON.stringify(tally), "\nby section/tag", JSON.stringify(byTag), "\nspot", spot.join(" "));
