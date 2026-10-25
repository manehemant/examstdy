#!/usr/bin/env node
/*
 * Content re-audit 5 (2026-10-26): bank-wide counters for the faults found in
 * this round, merged with the re-audit 4 counters.
 *
 *   node tests/audit-reaudit4-counts.js --json reports/content/ra5-work/r4counts.json
 *   node tests/audit-reaudit5-counts.js --r4 reports/content/ra5-work/r4counts.json \
 *        --json reports/content/2026-10-26-reaudit5.template-counts.json
 *
 * Output: { counter: { severity, n, note, ids } } (same shape as re-audit 4) so
 * the scorecard builder can read one file. Read-only over the bank.
 */
const fs = require("fs");
const { loadAll } = require("./audit-lib");
const argv = process.argv.slice(2);
const opt = (k) => (argv.includes("--" + k) ? argv[argv.indexOf("--" + k) + 1] : null);
const d = loadAll();
const R = d.reading, W = d.writing, M = d.math;
const P = (q) => q.passage || "";
const KEY = (q) => (q.spr ? q.answers.join(" | ") : q.options[q.correct]);
const OTHERS = (q) => (q.spr ? [] : q.options.filter((o, i) => i !== q.correct));
const res = opt("r4") ? JSON.parse(fs.readFileSync(opt("r4"), "utf8")) : {};
const count = (name, severity, list, note) => { res[name] = { severity, n: list.length, note, ids: list.map((q) => q.id) }; };
const NEW = [];
const count5 = (name, severity, list, note) => { NEW.push(name); count(name, severity, list, note); };

// ---------- Shape B embarrassed family: sibling-fact distractors ----------
const BLUSH_OPEN = /felt their face go warm the moment they noticed the mistake/;
const EARS_OPEN = /laughed it off, though their ears were still red/;
const LAUGH_CLOSE = /laugh along with everyone else|made a small joke at their own expense/;
const D_LAUGH_RED = "laughed it off while their ears were still red";
const D_WARM_MISTAKE = "felt their face go warm after noticing the mistake";
const detail = R.filter((q) => /^According to the passage/.test(q.question));
count5("r.shapeB-blush-laugh-sibling-supported", "major",
  detail.filter((q) => BLUSH_OPEN.test(P(q)) && LAUGH_CLOSE.test(P(q)) && OTHERS(q).includes(D_LAUGH_RED)),
  "Opener 'felt their face go warm' + closing 'laugh along'/'small joke at their own expense': distractor 'laughed it off while their ears were still red' is supported by the passage.");
count5("r.shapeB-blush-laugh-mirror-halftrue", "minor",
  detail.filter((q) => EARS_OPEN.test(P(q)) && OTHERS(q).includes(D_WARM_MISTAKE)),
  "Opener 'laughed it off, though their ears were still red': distractor 'felt their face go warm after noticing the mistake' is half supported (ears red = face warm).");
count5("r.shapeB-embarrassed-halftrue-distractor", "minor",
  detail.filter((q) => (OTHERS(q).includes(D_LAUGH_RED) && (LAUGH_CLOSE.test(P(q)) !== BLUSH_OPEN.test(P(q))) && !EARS_OPEN.test(P(q)))
    || (OTHERS(q).includes(D_WARM_MISTAKE) && /tried to quietly fix the error/.test(P(q)))),
  "Half of a sibling-fact distractor is in the passage (laughing closing without a blushing opener, or 'noticing the mistake' with a fix-the-error opener).");

// ---------- Shape B guessed family: 'didn't argue and only nodded' ----------
count5("r.shapeB-guessed-nod-halftrue", "minor",
  detail.filter((q) => /had already guessed the answer/.test(P(q)) && OTHERS(q).includes("didn't argue and only nodded") && /said nothing more|let it go/.test(P(q))),
  "Guessed opener with a closing 'said nothing more about it' / 'to let it go': the distractor 'didn't argue and only nodded' is half supported (not arguing is implied; nodding is not).");

// ---------- writing: its / his for an animal ----------
count5("w.its-his-animal", "major",
  W.filter((q) => /^The \w+ \w+ ______ \w+/.test(P(q)) && KEY(q) === "its" && OTHERS(q).some((o) => /^(his|her)$/.test(o))),
  "'The dog wagged ______ tail': 'his' is a defensible choice for an animal (pets are often 'he'/'she'); the key 'its' is only the default, and the item has no rationale for 'his'.");
count5("w.wagged-tail-implausible", "minor",
  W.filter((q) => /^The (cat|hamster|bird|fish|rabbit|parrot|turtle) wagged/.test(P(q))),
  "A cat, hamster or bird 'wagged its tail happily'.");

// ---------- reading: slow-breath closing next to resigned/relief distractors ----------
const SLOW = /let out a slow breath and went on with the day/;
count5("r.shapeB-slow-breath-resigned-near-fit", "minor",
  R.filter((q) => SLOW.test(P(q)) && /weight of time passing/.test(P(q)) && OTHERS(q).some((o) => /^(quiet and resigned|relieved)$|has accepted something|feels a weight lift/.test(o))),
  "Closing 'let out a slow breath and went on with the day' with 'It wasn't sadness exactly, just the weight of time passing' leans toward 'quiet and resigned' / 'relieved' / 'has accepted something' / 'feels a weight lift'; wistful is still the best answer.");

// ---------- reading: cross-text 'limits where it applies' for a time or condition scope ----------
const NONPLACE = /during the first half of each year|during the hottest weeks|on weekends|evening rush hour|in years with|on weekday evenings|viewed in red light|during the rest of the year|at other times/;
count5("r.crosstext-limits-where-time-scope", "minor",
  R.filter((q) => /^Text 1/.test(P(q)) && /limits where it applies/.test(KEY(q)) && NONPLACE.test(P(q).split("Text 2")[1] || "")),
  "Key 'accepts the explanation in Text 1 but limits where it applies' when Text 2 limits it by time or condition ('during the first half of each year', 'when the star is viewed in red light', 'on weekends').");

// ---------- writing: weather frame verbs that do not depend on the weather ----------
const WEATHER = W.filter((q) => /^______ the weather rarely cooperated/.test(P(q)));
count5("w.weather-sculpt-indoor", "minor",
  WEATHER.filter((q) => /wanted to sculpt every day/.test(KEY(q))),
  "'wanted to sculpt every day, the weather rarely cooperated': sculpting is not weather-dependent (no outdoor form).");

// ---------- transitions: 'In contrast' keys in the week frame ----------
const WEEK = W.filter((q) => /expected the .+ to take at least a week\. ______, the work was finished in just two days/.test(P(q)));
count5("tr.week-frame-in-contrast-key", "minor",
  WEEK.filter((q) => KEY(q) === "In contrast"),
  "'expected ... at least a week. In contrast, the work was finished in just two days': 'In contrast' is a weaker idiom than 'However' for expectation vs. outcome (still the only contrast word).");

// ---------- writing: 'Rather than ______ the old factory' ----------
count5("wc.rather-than-restore-near-fit", "major",
  W.filter((q) => /^Rather than ______ the old factory/.test(P(q)) && OTHERS(q).includes("restore")),
  "'Rather than ______ the old factory, the town turned it into a market hall, keeping its brick walls': 'restore' (rather than restoring it as a factory, they converted it) is a defensible reading; 'demolish' is best only because of the 'keeping' clause.");

// ---------- math: predicted values outside a natural range ----------
const scatterPred = M.filter((q) => q.fig && q.fig.type === "scatter" && /predicted/.test(q.question));
const predVal = (q) => +(q.spr ? q.answers[0] : KEY(q));
count5("m.scatter-extrapolation-over-100-score", "minor",
  scatterPred.filter((q) => /Test score/.test(q.fig.yLabel || "") && predVal(q) > 100),
  "Extrapolated test score above 100.");
count5("m.scatter-extrapolation-off-axis", "minor",
  scatterPred.filter((q) => { const v = predVal(q); return Number.isFinite(v) && q.fig.y && (v > q.fig.y[1] || v < q.fig.y[0]); }),
  "Predicted value lies outside the plotted y-axis range (extrapolation the graph cannot show).");

// ---------- math: '0' distractor in percent items ----------
count5("m.percent-zero-distractor", "minor",
  M.filter((q) => /%|percent/.test(q.question) && OTHERS(q).some((o) => /^\$?0%?$/.test(o.trim()))),
  "Implausible '0' / '0%' distractor in a percent item.");

// ---------- reading: score of 100 out of 100 ----------
const figVals = (f) => [...(f.series || []).flatMap((s) => s.vals), ...(f.rows || []).flatMap((r) => r.slice(1).map(Number))];
count5("r.evidence-score-100-of-100", "minor",
  R.filter((q) => q.fig && /out of 100/.test((q.fig.title || "") + (q.fig.yLabel || "")) && figVals(q.fig).includes(100)),
  "An average reading score of 100 out of 100 (implausible average).");

// ---------- reading: treatment-claim graphs where an untreated site improves as much ----------
const ctrl = [];
for (const q of R) {
  if (!q.fig || !/claims that .*, pointing out that ______/.test(P(q))) continue;
  const f = q.fig; let names, a, b;
  if (f.type === "bar" && f.series && f.series.length === 2) { names = f.cats; a = f.series[0].vals; b = f.series[1].vals; }
  else if (f.type === "table" && f.rows && f.rows[0].length === 3) { names = f.rows.map((r) => r[0]); a = f.rows.map((r) => +r[1]); b = f.rows.map((r) => +r[2]); }
  else continue;
  const m = P(q).match(/In \d{4}, (.+?) (?:was|were) /); if (!m) continue;
  const tn = m[1].split(/, and |, | and /).map((s) => s.replace(/^the /i, "").trim());
  const treated = names.map((n) => tn.includes(n.replace(/^The /, "")));
  if (treated.filter(Boolean).length < 1) continue;
  const ch = names.map((n, i) => b[i] - a[i]);
  const tCh = ch.filter((c, i) => treated[i]);
  const dir = Math.sign(tCh.reduce((s, c) => s + c, 0)); if (!dir) continue;
  const minT = Math.min(...tCh.map((c) => c * dir));
  if (ch.some((c, i) => !treated[i] && c * dir > 0 && c * dir >= minT)) ctrl.push(q);
}
count5("r.evidence-control-also-improves", "minor", ctrl,
  "Treatment-claim graph: an untreated site improves at least as much as a treated one, so the keyed data point is weak support for the causal claim.");

// ---------- writing: role / setting / work drawn independently ----------
const ROLE = /The \w+'s ______ methods impressed everyone at the \w+|Everyone at the \w+ described the \w+ as|attitude that the \w+ brought to the \w+/;
count5("wc.role-setting-random-pair", "minor",
  W.filter((q) => q.topic === "word-choice" && ROLE.test(P(q))),
  "Clue frames draw the person and the setting/work independently ('the surgeon ... at the observatory', 'the accountant brought to the screenplay'); most pairs are implausible. Count is every item of the three frames.");

// ---------- writing: random activity lists ----------
count5("w.trip-involved-odd-activity", "minor",
  W.filter((q) => /^The trip involved ______/.test(P(q)) && /juggling|coding/.test(KEY(q))),
  "'The trip involved coding/juggling': implausible trip activities.");

if (opt("json")) fs.writeFileSync(opt("json"), JSON.stringify(res, null, 1));
for (const k of Object.keys(res)) if (NEW.includes(k) || res[k].n) console.log(String(res[k].n).padStart(5), res[k].severity.padEnd(8), (NEW.includes(k) ? "NEW-5 " : "      ") + k, "e.g.", res[k].ids.slice(0, 4).join(" "));
console.log("weather items", WEATHER.length, "week-frame items", WEEK.length, "scatter prediction items", scatterPred.length, "treatment-claim graphs scanned", R.filter((q) => q.fig && /claims that .*, pointing out that ______/.test(P(q))).length);
