#!/usr/bin/env node
/*
 * Content re-audit 6 (2026-10-26): counters for the half-supported wrong
 * choices left in the Shape B detail items after bank fix round 5, plus the
 * its/their frame. Bank-wide, and how many sit in items changed this round
 * (and how many of those got the choice as a newly drawn one). Read-only.
 *
 *   node tests/audit-reaudit6-counts.js [--ids]
 */
const fs = require("fs");
const path = require("path");
const cp = require("child_process");
const { loadAll, ROOT } = require("./audit-lib");
const showIds = process.argv.includes("--ids");

const d = loadAll();
const R = d.reading, W = d.writing;
const ids = JSON.parse(fs.readFileSync(path.join(ROOT, "reports", "content", "2026-10-26-bank-fix-round5.ids.json"), "utf8"));
const from = {};
for (const arr of Object.values(ids.reading_shapeB_detail)) for (const e of arr) from[e.id] = e.from;
// HEAD options of the replaced items, to tell newly drawn choices apart
const raw = JSON.parse(cp.execSync("git show HEAD:data/v4/reading.json", { cwd: ROOT, maxBuffer: 1 << 30 }).toString());
const headOpts = {};
for (const r of raw.questions) headOpts[r.id] = (r.o || []).map((k) => raw.strings[k]);

const P = (q) => q.passage || "";
const OTHERS = (q) => q.options.filter((o, i) => i !== q.correct);
const detail = R.filter((q) => /^According to the passage, /.test(q.question));
const out = [];
function count(name, sev, miss, test) {
  const hit = detail.filter((q) => OTHERS(q).includes(miss) && test(P(q)));
  const ch = hit.filter((q) => from[q.id]);
  const nw = ch.filter((q) => !(headOpts[from[q.id]] || []).includes(miss));
  out.push({ name, sev, n: hit.length, changed: ch.length, newlyDrawn: nw.length, ids: hit.map((q) => q.id), newIds: nw.map((q) => q.id) });
}
const HEARD_SAID = "realized everyone had heard what they said";
const GUESSED = "had already guessed the answer beforehand";
const HEARD_EXPL = "had heard the same explanation before";
const LAUGH_RED = "laughed it off while their ears were still red";
const REPEAT = /had happened before and would happen again|simply repeated themselves|not to expect anything different|not for the first time/;

count("r6.heard-said-miss-with-everyone-cue", "minor", HEARD_SAID, (p) => /laugh along with everyone else|as if everyone was looking at them/.test(p));
count("r6.heard-said-miss-with-everyone-laugh-and-looking", "minor", HEARD_SAID, (p) => /laugh along with everyone else/.test(p) && /as if everyone was looking at them/.test(p));
count("r6.heard-said-miss-with-others-reacting", "minor", HEARD_SAID, (p) => /No one else seemed to think much of it|before anyone said anything at all/.test(p));
count("r6.guessed-miss-with-not-surprising", "minor", GUESSED, (p) => /Nothing about the news was truly surprising/.test(p));
count("r6.guessed-miss-with-repetition-line", "minor", GUESSED, (p) => REPEAT.test(p));
count("r6.heard-expl-miss-with-repetition-line (developer's judgement call)", "minor", HEARD_EXPL, (p) => REPEAT.test(p));
count("r6.heard-expl-miss-with-not-surprising", "minor", HEARD_EXPL, (p) => /Nothing about the news was truly surprising/.test(p));
count("r6.laughed-red-miss-with-shrugged-it-off", "minor", LAUGH_RED, (p) => /shrugged it off/.test(p));

// its / their: every grammar item keyed "its" that offers "their"
const itsTheir = W.filter((q) => !q.spr && q.options[q.correct] === "its" && q.options.includes("their"));
out.push({ name: "r6.its-key-their-distractor (all)", sev: "info", n: itsTheir.length, ids: itsTheir.map((q) => q.id) });
const itsAnimal = W.filter((q) => !q.spr && q.options[q.correct] === "its" && /^The (dog|cat|bird|hamster|puppy|kitten|horse|rabbit|fish|parrot) /.test(P(q)));
out.push({ name: "r6.its-animal-frame (all)", sev: "info", n: itsAnimal.length, ids: itsAnimal.map((q) => q.id + ":" + q.options.join("/")) });

for (const r of out) console.log(String(r.n).padStart(5) + (r.changed !== undefined ? "  changed " + String(r.changed).padStart(3) + "  new " + String(r.newlyDrawn).padStart(3) : "") + "  " + r.sev.padEnd(6) + " " + r.name + (showIds ? "\n       " + r.ids.join(" ") + (r.newIds && r.newIds.length ? "\n  new: " + r.newIds.join(" ") : "") : "  e.g. " + r.ids.slice(0, 4).join(" ")));
fs.mkdirSync(path.join(ROOT, "reports", "content", "ra6-work"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "reports", "content", "ra6-work", "counts.json"), JSON.stringify(out, null, 1));
