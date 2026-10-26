#!/usr/bin/env node
/*
 * Content re-audit 6 (2026-10-26): bank-wide counters for fix round 6, merged
 * with the re-audit 4 and 5 counters. Read-only over data/.
 *
 *   node tests/audit-reaudit4-counts.js --json reports/content/ra6-work/r4counts.json
 *   node tests/audit-reaudit5-counts.js --r4 reports/content/ra6-work/r4counts.json --json reports/content/ra6-work/r5counts.json
 *   node tests/audit-reaudit6-counts.js --r5 reports/content/ra6-work/r5counts.json \
 *        --json reports/content/2026-10-26-reaudit6.template-counts.json [--base REV]
 *
 * --base REV runs only the NEW-6 counters on a committed bank (git show), to
 * tell whether a fault was introduced by the round or was already there.
 *
 * Replaces m.scatter-extrapolation-off-axis: the re-audit 5 counter matched
 * every scatter question containing "predicted", including the residual
 * questions ("how much less is the actual ... than the ... predicted by the
 * line"), whose typed answer is a residual, not a predicted value. The fixed
 * counter reads only extrapolation stems; residual items get their own check
 * (predicted value at point P against the plotted axis).
 */
const fs = require("fs"), path = require("path"), cp = require("child_process");
const { loadAll, ROOT } = require("./audit-lib");
const argv = process.argv.slice(2);
const opt = (k) => (argv.includes("--" + k) ? argv[argv.indexOf("--" + k) + 1] : null);
const BASE = opt("base");
function gitAll(rev) {
  const d = {};
  for (const section of ["reading", "writing", "math"]) {
    const raw = JSON.parse(cp.execSync("git show " + rev + ":data/v4/" + section + ".json", { cwd: ROOT, maxBuffer: 1 << 30 }).toString());
    const S = raw.strings, P = raw.passages;
    d[section] = raw.questions.map((r, i) => {
      const q = { idx: i, section, id: r.id, topic: r.t, difficulty: r.d || "(none)", question: S[r.q], explanation: S[r.e] };
      if (Array.isArray(r.a)) { q.spr = true; q.answers = r.a; } else { q.options = (r.o || []).map(k => S[k]); q.correct = r.c; }
      if (r.p !== undefined) q.passage = P[r.p];
      if (r.fig !== undefined) q.fig = r.fig;
      return q;
    });
  }
  return d;
}
const d = BASE ? gitAll(BASE) : loadAll();
const R = d.reading, W = d.writing, M = d.math;
const P = (q) => q.passage || "";
const KEY = (q) => (q.spr ? q.answers.join(" | ") : q.options[q.correct]);
const OTHERS = (q) => (q.spr ? [] : q.options.filter((o, i) => i !== q.correct));
const res = !BASE && opt("r5") ? JSON.parse(fs.readFileSync(opt("r5"), "utf8")) : {};
const NEW = [];
const count = (name, severity, list, note) => { NEW.push(name); res[name] = { severity, n: list.length, note, ids: list.map((q) => q.id) }; };

// ---------- math: scatter extrapolation off the plotted axis (fixed counter) ----------
const EXTRAP = /If the trend shown by the line of best fit continues, what is the predicted/;
const scat = M.filter((q) => q.fig && q.fig.type === "scatter");
const extrap = scat.filter((q) => EXTRAP.test(q.question));
const val = (q) => +(q.spr ? q.answers[0] : KEY(q));
const offAxis = extrap.filter((q) => { const v = val(q); return Number.isFinite(v) && q.fig.y && (v > q.fig.y[1] || v < q.fig.y[0]); });
if (!BASE) delete res["m.scatter-extrapolation-off-axis"];
count("m.scatter-extrapolation-off-axis", "minor", offAxis, "Extrapolation stem only: predicted value lies outside the plotted y-axis range. (Re-audit 5 counter also matched residual questions; fixed.)");
count("m.scatter-extrapolation-over-100-score", "minor", extrap.filter((q) => /Test score/.test(q.fig.yLabel || "") && val(q) > 100), "Extrapolated test score above 100.");
count("m.scatter-extrapolation-key-mismatch", "critical", extrap.filter((q) => {
  const X = +(q.question.match(/is (-?[\d.]+)\?$/) || [])[1]; if (!q.fig.fit || !Number.isFinite(X)) return false;
  return Math.abs(Math.round((q.fig.fit[0] * X + q.fig.fit[1]) * 10) / 10 - val(q)) > 1e-9;
}), "Typed answer differs from the plotted fit line at the asked x.");
count("m.scatter-lemonade-implausible-temp", "minor", extrap.filter((q) => /lemonade/.test(q.fig.title || "") && +(q.question.match(/is (-?[\d.]+)\?$/) || [])[1] >= 45),
  "Lemonade extrapolation asks about a high temperature of 45 °C or more (implausible weather).");
const RESID = /how much (less|greater) is the actual/;
const resid = scat.filter((q) => RESID.test(q.question));
count("m.scatter-residual-predicted-off-axis", "minor", resid.filter((q) => {
  const pts = q.fig.pts || [], p = q.fig.mark || q.fig.P || null; // P is drawn from the marked point when present
  const mk = p || (q.fig.labels && q.fig.labels.P) || null; if (!mk || !q.fig.fit) return false;
  const yhat = q.fig.fit[0] * mk[0] + q.fig.fit[1]; return yhat > q.fig.y[1] || yhat < q.fig.y[0];
}), "Residual item: the line's predicted value at point P is outside the plotted axis (only checkable where P's coordinates are in the figure data).");

count("m.scatter-residual-key-mismatch", "critical", resid.filter((q) => {
  const mk = q.fig.mark; if (!mk || !q.fig.fit) return false;
  const yhat = Math.round((q.fig.fit[0] * mk[0] + q.fig.fit[1]) * 10) / 10, diff = Math.round((mk[1] - yhat) * 10) / 10;
  const want = /how much less/.test(q.question) ? -diff : diff;
  return !(want > 0) || Math.abs(want - val(q)) > 1e-9;
}), "Residual item: key differs from |actual - predicted| at point P (or the direction word is wrong).");

// ---------- reading Shape B detail: half-supported distractors left after the round ----------
const detail = R.filter((q) => /^According to the passage/.test(q.question));
const has = (q, o) => OTHERS(q).includes(o);
count("r.shapeB-blush-laugh-sibling-supported", "major", detail.filter((q) => /felt their face go warm the moment/.test(P(q)) && /laugh along with everyone else|joke at their own expense/.test(P(q)) && has(q, "laughed it off while their ears were still red")), "Re-audit 5 major (re-measured).");
count("r.shapeB-earsred-any-laugh-or-blush", "minor", detail.filter((q) => has(q, "laughed it off while their ears were still red") && /face go warm|laugh along|joke at their own expense|laughed it off/.test(P(q))), "Ears-red miss with any blush or laughing line in the passage.");
count("r.shapeB-facewarm-small-mistake-halftrue", "minor", detail.filter((q) => has(q, "felt their face go warm after noticing the mistake") && /It was a small mistake/.test(P(q))),
  "'felt their face go warm after noticing the mistake' next to the middle line 'It was a small mistake, but it felt enormous': the mistake half is in the passage (same class as the fix-the-error rule).");
count("r.shapeB-facewarm-any-halftrue", "minor", detail.filter((q) => has(q, "felt their face go warm after noticing the mistake") && /ears were still red|fix the error|noticed the mistake/.test(P(q))), "Face-warm miss with ears-red / fix-the-error / noticed-the-mistake line.");
count("r.shapeB-guessed-notsurprising-near-fit", "minor", detail.filter((q) => has(q, "had already guessed the answer beforehand") && /Nothing about the news was truly surprising/.test(P(q))),
  "'had already guessed the answer beforehand' next to 'Nothing about the news was truly surprising': inferable, though not stated; the key is the direct paraphrase.");
count("r.shapeB-heard-repetition-near-fit", "minor", detail.filter((q) => has(q, "had heard the same explanation before") && /had happened before and would happen again|simply repeated themselves|not for the first time|the way they always did|familiar disappointment/.test(P(q))),
  "'had heard the same explanation before' next to a line saying this has happened before: inferable in spirit, not stated.");
count("r.shapeB-nod-saidnothing", "minor", detail.filter((q) => has(q, "didn't argue and only nodded") && /said nothing more|let it go/.test(P(q))), "Re-audit 5 nod minor (re-measured).");
count("r.shapeB-guessed-heard-mirror", "minor", detail.filter((q) => (/had already guessed the answer/.test(P(q)) && has(q, "had heard the same explanation before")) || (/had heard the same explanation before/.test(P(q)) && has(q, "had already guessed the answer beforehand"))), "Guessed/heard mirror (re-measured).");
count("r.shapeB-detail-dup-or-key-option", "critical", detail.filter((q) => new Set(q.options).size !== q.options.length), "Duplicate choices in a detail item.");

// ---------- writing ----------
const TRIP = W.filter((q) => /^The trip involved ______/.test(P(q)));
count("w.trip-odd-activity-any", "minor", TRIP.filter((q) => q.options.some((o) => /coding|juggling|gardening|coded|juggled|gardened/.test(o))), "Coding/juggling/gardening anywhere in a trip item.");
count("w.trip-repeated-activity", "critical", TRIP.filter((q) => { const g = KEY(q).replace(/\.$/, "").split(/, and |, /); return new Set(g).size !== g.length; }), "Same activity twice in the keyed list.");
count("w.trip-mostly-indoor", "minor", TRIP.filter((q) => KEY(q).replace(/\.$/, "").split(/, and |, /).filter((g) => /reading|writing|cooking|singing|dancing|sketching|painting/.test(g)).length >= 2),
  "Two or three of the three trip activities are indoor desk or studio activities (reading, writing, cooking, singing, dancing, sketching, painting).");
count("w.its-his-animal", "major", W.filter((q) => /^The \w+ \w+ ______ \w+/.test(P(q)) && KEY(q) === "its" && OTHERS(q).some((o) => /^(his|her)$/.test(o))), "Re-audit 5 major (re-measured).");
count("w.its-animal-action-mismatch", "minor", W.filter((q) => /^The (cat|hamster|bird|fish|rabbit|parrot|turtle) wagged/.test(P(q)) || /^The dog (licked|flapped|stuffed)/.test(P(q))), "Animal action mismatch.");
count("wc.rather-than-restore-near-fit", "major", W.filter((q) => /^Rather than ______ the old factory/.test(P(q)) && OTHERS(q).includes("restore")), "Re-audit 5 major (re-measured).");
count("w.week-frame-not-easy", "minor", W.filter((q) => /expected the .+ to take at least a week\. ______, the work was finished in just two days/.test(P(q)) && q.difficulty !== "easy"), "Week frame not tagged easy.");

// ---------- reading: score figures ----------
const vals = (f) => [...(f.series || []).flatMap((s) => s.vals), ...(f.rows || []).flatMap((r) => r.slice(1).map(Number))];
const SCORE = R.filter((q) => q.fig && /reading score/i.test(q.fig.title || ""));
count("r.evidence-score-100-of-100", "minor", SCORE.filter((q) => /out of 100/.test((q.fig.title || "") + (q.fig.yLabel || "")) && vals(q.fig).includes(100)), "Re-audit 5 minor (re-measured).");
count("r.evidence-score-title-split", "minor", SCORE.filter((q) => !/out of 100/.test(q.fig.title || "")),
  "Same metric, two titles: 'Average reading score' (where a value is 100) beside 'Average reading score (out of 100)' elsewhere; the value of 100 at the top of a 0-100 axis is unchanged.");
count("r.evidence-score-distractor-over-scale", "minor", SCORE.filter((q) => q.options.some((o) => (o.match(/\b\d{3}\b/g) || []).map(Number).some((n) => n > 100 && n < 1900))),
  "An inaccurate-data distractor quotes a score above the axis maximum (110), so it can be rejected without reading the figure.");

if (opt("json")) fs.writeFileSync(opt("json"), JSON.stringify(res, null, 1));
console.log(BASE ? "bank " + BASE : "bank working tree");
for (const k of NEW) console.log(String(res[k].n).padStart(5), res[k].severity.padEnd(8), "NEW-6 " + k, "e.g.", res[k].ids.slice(0, 4).join(" "));
console.log("extrapolation items", extrap.length, "residual items", resid.length, "trip items", TRIP.length, "detail items", detail.length, "score-figure items", SCORE.length);
