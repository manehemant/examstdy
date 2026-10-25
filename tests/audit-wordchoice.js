#!/usr/bin/env node
// Content audit: classify every "negative connotation" word-choice item (build-bank.js G.word_choice[1])
// by frame and keyed word, using the reviewer's judgment table below. Prints counts of items whose
// key does not fit the frame (or where a distractor fits better). Read-only.
const { loadSection } = require("./audit-lib");
const FRAMES = [
  [/^The lecture was so ______ that even the most attentive students grew drowsy\.$/, "drowsy-lecture", ["monotonous", "tedious"]],
  [/^Critics called the .+ ______ and quickly lost interest\.$/, "critics-lost-interest", ["monotonous", "tedious", "trivial", "frivolous", "pretentious"]],
  [/^The .+'s ______ manner made the meeting uncomfortable for everyone\.$/, "uncomfortable-manner", ["belligerent", "abrasive", "callous", "obstinate", "pretentious", "erratic", "impulsive", "duplicitous"]],
  [/^Reviewers found the new .+ disappointingly ______\.$/, "disappointingly", ["monotonous", "tedious", "trivial", "superfluous", "pretentious", "frivolous"]],
];
const w = loadSection("writing");
const out = {}; const bad = []; let n = 0;
for (const q of w) {
  if (q.topic !== "word-choice" || !/signals a negative judgment/.test(q.explanation)) continue;
  n++;
  const f = FRAMES.find(([re]) => re.test(q.passage || ""));
  const key = q.options[q.correct];
  const name = f ? f[1] : "other";
  const ok = f && f[2].includes(key);
  const k = name + " | " + key; out[k] = out[k] || { n: 0, ok };
  out[k].n++;
  if (!ok) bad.push(q.id);
}
console.log("negative word-choice items:", n, " key does not fit frame:", bad.length);
for (const [k, v] of Object.entries(out).sort()) console.log((v.ok ? "  ok   " : "  BAD  ") + k.padEnd(45), v.n);
if (process.argv[2] === "--ids") console.log(bad.join("\n"));
