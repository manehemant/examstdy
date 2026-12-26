#!/usr/bin/env node
/*
 * Bank fix round 5 (2026-10-26): the faults fixed from content re-audit 5's fix
 * list (items 1 to 5) must read 0 across the whole bank. Read-only over data/v4.
 *
 *   node tests/bank-round5-check.js          counters; exit 1 if any is above 0
 *   node tests/bank-round5-check.js --ids    also print every offending ID
 *
 * The first counters are re-audit 5's own (tests/audit-reaudit5-counts.js, same
 * patterns); the "all-*" ones are the wider rules the generator now follows
 * (a wrong choice shares no half with the passage, whatever the opener).
 */
const { loadAll } = require("./audit-lib");

const d = loadAll();
const R = d.reading, W = d.writing, M = d.math;
const P = (q) => q.passage || "";
const KEY = (q) => (q.spr ? q.answers.join(" | ") : q.options[q.correct]);
const OTHERS = (q) => (q.spr ? [] : q.options.filter((o, i) => i !== q.correct));
const counters = [];
const count = (name, list) => counters.push([name, list]);

// ── 1. Shape B sibling-fact distractors ──
const BLUSH_OPEN = /felt their face go warm the moment they noticed the mistake/;
const EARS_OPEN = /laughed it off, though their ears were still red/;
const FIX_OPEN = /tried to quietly fix the error/;
const LAUGH_CLOSE = /laugh along with everyone else|made a small joke at their own expense/;
const D_LAUGH_RED = "laughed it off while their ears were still red";
const D_WARM_MISTAKE = "felt their face go warm after noticing the mistake";
const D_NOD = "didn't argue and only nodded";
const QUIET_CLOSE = /said nothing more|let it go/;
const detail = R.filter((q) => /^According to the passage/.test(q.question));
count("r.shapeB-blush-laugh-sibling-supported", detail.filter((q) => BLUSH_OPEN.test(P(q)) && LAUGH_CLOSE.test(P(q)) && OTHERS(q).includes(D_LAUGH_RED)));
count("r.shapeB-blush-laugh-mirror-halftrue", detail.filter((q) => EARS_OPEN.test(P(q)) && OTHERS(q).includes(D_WARM_MISTAKE)));
count("r.shapeB-embarrassed-halftrue-distractor", detail.filter((q) => (OTHERS(q).includes(D_LAUGH_RED) && (LAUGH_CLOSE.test(P(q)) !== BLUSH_OPEN.test(P(q))) && !EARS_OPEN.test(P(q)))
  || (OTHERS(q).includes(D_WARM_MISTAKE) && FIX_OPEN.test(P(q)))));
count("r.shapeB-guessed-nod-halftrue", detail.filter((q) => /had already guessed the answer/.test(P(q)) && OTHERS(q).includes(D_NOD) && QUIET_CLOSE.test(P(q))));
count("all: laughed-it-off/ears-red miss with a blush or laugh in the passage", detail.filter((q) => OTHERS(q).includes(D_LAUGH_RED) && (BLUSH_OPEN.test(P(q)) || LAUGH_CLOSE.test(P(q)))));
count("all: face-warm/noticing miss with ears-red or fix-the-error opener", detail.filter((q) => OTHERS(q).includes(D_WARM_MISTAKE) && (EARS_OPEN.test(P(q)) || FIX_OPEN.test(P(q)))));
count("all: only-nodded miss with a said-nothing / let-it-go closing", detail.filter((q) => OTHERS(q).includes(D_NOD) && QUIET_CLOSE.test(P(q))));
// Every embarrassed opener has the character notice the slip, so the face-warm
// fact is never offered as a miss; and the mirror of round 4's guessed/heard rule.
count("all: face-warm/noticing miss in any passage", detail.filter((q) => OTHERS(q).includes(D_WARM_MISTAKE)));
count("all: guessed miss with the heard-it-before opener", detail.filter((q) => /had heard the same explanation before/.test(P(q)) && OTHERS(q).includes("had already guessed the answer beforehand")));

// ── 2. its / his for an animal ──
count("w.its-his-animal", W.filter((q) => /^The \w+ \w+ ______ \w+/.test(P(q)) && KEY(q) === "its" && OTHERS(q).some((o) => /^(his|her)$/.test(o))));
count("all: his/her offered for an animal's its", W.filter((q) => /^The (dog|cat|bird|hamster) /.test(P(q)) && KEY(q) === "its" && OTHERS(q).some((o) => /^(his|her)$/.test(o))));
count("w.wagged-tail-implausible", W.filter((q) => /^The (?!dog )\w+ wagged/.test(P(q))));

// ── 3. "Rather than ______ the old factory" ──
count("wc.rather-than-restore-near-fit", W.filter((q) => /^Rather than ______ the old factory/.test(P(q)) && OTHERS(q).includes("restore")));

// ── 4. Association scatterplots keyed linear that bend in an S ──
// Cubic gain: the share of the points' variance a least-squares cubic explains
// beyond the line (re-implemented from build-phase2c.js's sCurveGain).
function sCurveGain(pts) {
  const n = pts.length, ys = pts.map(p => p[1]);
  const mx = pts.reduce((t, p) => t + p[0], 0) / n, my = ys.reduce((t, v) => t + v, 0) / n;
  const sst = ys.reduce((t, y) => t + (y - my) ** 2, 0);
  const span = Math.max(...pts.map(p => Math.abs(p[0] - mx)));
  if (!(sst > 0) || !(span > 0) || n < 5) return 0;
  const u = pts.map(p => (p[0] - mx) / span);
  const sse = (deg) => {
    const k = deg + 1;
    const A = [...Array(k)].map((_, i) => [...Array(k)].map((_, j) => u.reduce((t, x) => t + x ** (i + j), 0)));
    const B = [...Array(k)].map((_, i) => u.reduce((t, x, m) => t + x ** i * ys[m], 0));
    for (let i = 0; i < k; i++) {
      for (let r = i + 1; r < k; r++) { const f = A[r][i] / A[i][i]; for (let c = i; c < k; c++) A[r][c] -= f * A[i][c]; B[r] -= f * B[i]; }
    }
    const c = Array(k).fill(0);
    for (let i = k - 1; i >= 0; i--) { let s = B[i]; for (let j = i + 1; j < k; j++) s -= A[i][j] * c[j]; c[i] = s / A[i][i]; }
    return u.reduce((t, x, m) => t + (ys[m] - c.reduce((v, cc, j) => v + cc * x ** j, 0)) ** 2, 0);
  };
  return Math.max(0, (sse(1) - sse(3)) / sst);
}
const S_CUT = 0.08;
const assoc = M.filter((q) => q.fig && q.fig.type === "scatter" && !q.spr && /linear association/.test(KEY(q)));
count("m.scatter-assoc-s-curve (cubic gain >= " + S_CUT + ")", assoc.filter((q) => sCurveGain(q.fig.pts) >= S_CUT));

// ── 5. Level tags ──
const WEEK = W.filter((q) => /expected the .+ to take at least a week\. ______, the work was finished in just two days/.test(P(q)));
count("tag: week-frame item not easy", WEEK.filter((q) => q.difficulty !== "easy"));
const ANTHONY = R.filter((q) => /Susan B\. Anthony/.test(P(q)));
count("tag: Anthony item not medium", ANTHONY.filter((q) => q.difficulty !== "medium"));

let bad = 0;
for (const [name, list] of counters) {
  if (list.length) bad++;
  console.log(String(list.length).padStart(5) + "  " + name + (list.length && process.argv.includes("--ids") ? "  " + list.map(q => q.id).join(" ") : ""));
}
console.log(`scope: ${detail.length} reading detail items, ${assoc.length} association scatterplots (max cubic gain ${Math.max(...assoc.map(q => sCurveGain(q.fig.pts))).toFixed(4)}), ${WEEK.length} week-frame items, ${ANTHONY.length} Anthony items`);
console.log(bad ? bad + " COUNTERS ABOVE 0" : "BANK ROUND 5: every fixed fault reads 0");
process.exit(bad ? 1 : 0);
