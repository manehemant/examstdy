#!/usr/bin/env node
/*
 * Independent check of every quantitative-evidence question (reading topic
 * "evidence-data"), written by the tester without reusing the build's or
 * validate-bank's logic.
 *
 * For every question:
 *   - every choice is read back against the figure data (true / false);
 *   - every choice is judged against the claim with the tester's own table of
 *     which metrics are better when lower;
 *   - the keyed choice must be the only choice that is both true and supports
 *     the claim; the explanation's "two are true … one doesn't match" count
 *     must match the data.
 * Also counts "catching up" items where the entity said to be catching up got
 * worse (the gap closed only because the leader got worse): a wording note.
 *
 * Usage: node tests/qe-direction-check.js [--show N] [--file other/reading.json]
 */
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const fileArg = process.argv.indexOf("--file");
const raw = JSON.parse(fs.readFileSync(fileArg > 0 ? process.argv[fileArg + 1] : path.join(ROOT, "data", "v4", "reading.json"), "utf8"));
const S = raw.strings, P = raw.passages;
const show = +(process.argv[process.argv.indexOf("--show") + 1] || 5);

// Tester's table, keyed on the figure title's metric.
const LOWER_BETTER = {
  "Average delay in minutes": true,
  "Reported injuries per year": true,
  "Percent of vines with leaf spot": true,
  "Noise complaints per month": true,
  "Liters per household per day": true,
  "Kilograms of apples per tree": false,
  "Larvae per square meter": false,
  "Average visitors per day": false,
  "Nesting pairs": false,
  "Average reading score (out of 100)": false,
  "Average reading score": false, // 2026-10 re-audit 5: the same metric where a value is 100
  "Average riders per weekday": false,
  "Surviving seedlings": false,
};

const qs = raw.questions.filter(r => r.t === "evidence-data").map(r => ({
  id: r.id, passage: P[r.p], options: r.o.map(k => S[k]), correct: r.c, expl: S[r.e], fig: r.fig,
}));

const fails = {}, notes = {}, kinds = {};
const fail = (k, q, d) => (fails[k] = fails[k] || []).push(q.id + " " + d);
const note = (k, q, d) => (notes[k] = notes[k] || []).push(q.id + " " + d);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

for (const q of qs) {
  const f = q.fig;
  const metric = f.title.replace(/, by [^,]*$/, "");
  if (!(metric in LOWER_BETTER)) { fail("unknown metric", q, metric); continue; }
  const lower = LOWER_BETTER[metric];
  let ents, periods, val;
  if (f.type === "table") {
    ents = f.rows.map(r => r[0]); periods = f.cols.slice(1);
    val = (e, p) => +f.rows.find(r => r[0] === e)[f.cols.indexOf(p)];
  } else if (f.type === "bar") {
    ents = f.cats; periods = f.series.map(s => s.name);
    val = (e, p) => f.series.find(s => s.name === p).vals[f.cats.indexOf(e)];
  } else {
    ents = f.series.map(s => s.name); periods = f.xs;
    val = (e, p) => f.series.find(s => s.name === e).vals[f.xs.indexOf(p)];
  }
  // Entity mentions in order of appearance ("the Valley Line" ~ "The Valley Line").
  const find = (t) => ents.map(e => {
    const m = new RegExp("(^|[^\\w])" + esc(e.replace(/^The /, "")) + "(?![\\w])").exec(t);
    return m ? [e, m.index] : null;
  }).filter(Boolean).sort((a, b) => a[1] - b[1]).map(x => x[0]);

  // Claim.
  const tail = q.passage.replace(/^.*?\(see (?:table|graph)\)\. /, "");
  const middle = tail.replace(/[^.]*(?:claims|concludes|reports|argues)[^]*$/, "");
  const claimS = tail.slice(middle.length);
  let claim, m;
  if ((m = /in (\d{4}), (.+?) stood out from the others(?: for its (high|low) )?/.exec(claimS))) {
    const e = find(m[2])[0];
    claim = { kind: "stood out", year: m[1], ent: e, word: m[3] };
    if (m[3] && (m[3] === "low") !== lower) fail("claim direction", q, "stood out for its " + m[3] + " " + metric);
  } else if ((m = /that (.+?) consistently outperformed (.+?)(?:, with a (higher|lower) |: )/.exec(claimS))) {
    claim = { kind: "outperformed", a: find(m[1])[0], b: find(m[2])[0], word: m[3] };
    if (m[3] && (m[3] === "lower") !== lower) fail("claim direction", q, "outperformed with a " + m[3] + " " + metric);
  } else if ((m = /that (.+?) was catching up to (.+?)(?:, which had the (higher|lower) |: )/.exec(claimS))) {
    claim = { kind: "catching up", a: find(m[1])[0], b: find(m[2])[0], word: m[3] };
    if (m[3] && (m[3] === "lower") !== lower) fail("claim direction", q, "leader had the " + m[3] + " " + metric);
  } else if (/not a one-time change but a steady trend/.test(claimS)) {
    claim = { kind: "steady trend", treated: find(middle) };
  } else if (/claims that .* pointing out that/.test(claimS)) {
    claim = { kind: "treatment", treated: find(middle) };
  } else { fail("claim parse", q, claimS); continue; }
  kinds[claim.kind] = (kinds[claim.kind] || 0) + 1;
  if ((claim.kind === "steady trend" || claim.kind === "treatment") && !claim.treated.length) fail("claim parse", q, "no treated entity: " + middle);

  const better = (x, y) => lower ? x < y : x > y; // x better than y
  // Each choice: [true?, supports the claim?]
  const judge = (t) => {
    const es = find(t);
    let mm;
    if ((mm = / (rose|fell) from (\d+) in (\d{4}) to (\d+) in (\d{4})$/.exec(t))) {
      const a = val(es[0], mm[3]), b = val(es[0], mm[5]);
      const tr = a === +mm[2] && b === +mm[4] && (mm[1] === "rose" ? b > a : b < a);
      const sup = claim.kind === "treatment" && claim.treated.includes(es[0]) && better(b, a);
      return [tr, sup];
    }
    if ((mm = / (rose|fell) every year from (\d{4}) to (\d{4})$/.exec(t))) {
      const v = periods.map(p => val(es[0], p));
      const tr = v.every((x, i) => !i || (mm[1] === "rose" ? x > v[i - 1] : x < v[i - 1]));
      const sup = claim.kind === "steady trend" && claim.treated.includes(es[0]) && better(v[v.length - 1], v[0]);
      return [tr, sup];
    }
    if ((mm = / was (\d+) in (\d{4})$/.exec(t))) return [val(es[0], mm[2]) === +mm[1], false];
    if ((mm = /^in (\d{4}), .* had the (highest|lowest) .*, (\d+)$/.exec(t))) {
      const v = val(es[0], mm[1]);
      const tr = v === +mm[3] && ents.every(e => e === es[0] || (mm[2] === "highest" ? val(e, mm[1]) < v : val(e, mm[1]) > v));
      const sup = claim.kind === "stood out" && es[0] === claim.ent && mm[1] === claim.year && (mm[2] === "lowest") === lower;
      return [tr, sup];
    }
    if ((mm = / was (higher|lower) than at .* in (?:both (\d{4}) and (\d{4})|every year shown)$/.exec(t))) {
      const ps = mm[2] ? [mm[2], mm[3]] : periods;
      const tr = ps.every(p => mm[1] === "higher" ? val(es[0], p) > val(es[1], p) : val(es[0], p) < val(es[1], p));
      const sup = claim.kind === "outperformed" && es[0] === claim.a && es[1] === claim.b &&
        (mm[1] === "lower") === lower && ps.length === periods.length;
      return [tr, sup];
    }
    if ((mm = /^(.+?)'s .* was (\d+) higher than (.+?)'s in (\d{4}) but only (\d+) higher in (\d{4})$/.exec(t))) {
      const x = find(mm[1])[0], y = find(mm[3])[0];
      const d1 = val(x, mm[4]) - val(y, mm[4]), d2 = val(x, mm[6]) - val(y, mm[6]);
      const tr = d1 === +mm[2] && d2 === +mm[5];
      // Leader b is better; the gap between a and b must shrink but not close.
      const pairOk = claim.kind === "catching up" && (lower ? (x === claim.a && y === claim.b) : (x === claim.b && y === claim.a));
      const sup = pairOk && d2 < d1 && d2 > 0;
      return [tr, sup];
    }
    return null;
  };
  const js = q.options.map(judge);
  if (js.some(j => j === null)) { fail("choice parse", q, JSON.stringify(q.options)); continue; }
  const good = js.map(([t, s]) => t && s);
  if (!good[q.correct]) fail("key not true+supporting (" + claim.kind + ")", q, JSON.stringify([q.options[q.correct], js[q.correct], metric]));
  if (good.filter(Boolean).length !== 1) fail("not exactly one true+supporting choice", q, JSON.stringify(q.options.map((o, i) => [o, js[i]])));
  if (new Set(q.options).size !== 4) fail("duplicate choices", q, "");
  // Explanation count: "two are true but don't show what the claim needs, and one doesn't match"
  const nTrueOther = js.filter((j, i) => i !== q.correct && j[0]).length;
  const em = /Of the other choices, (one|two|three|all three|none) (?:are|is) true/.exec(q.expl);
  const words = { none: 0, one: 1, two: 2, three: 3, "all three": 3 };
  if (em && words[em[1]] !== nTrueOther) fail("explanation true-count", q, em[0] + " but " + nTrueOther + " true");
  if (!new RegExp(esc(q.options[q.correct])).test(q.expl)) fail("explanation does not restate key", q, "");
  if (claim.kind === "catching up") {
    const ps = [periods[0], periods[periods.length - 1]];
    const a0 = val(claim.a, ps[0]), a1 = val(claim.a, ps[1]);
    if (!better(a1, a0)) note("catching up: the 'catcher' did not improve (gap closed because the leader got worse)", q,
      claim.a + " " + a0 + "→" + a1 + ", " + claim.b + " " + val(claim.b, ps[0]) + "→" + val(claim.b, ps[1]) + " (" + metric + ")");
  }
}

console.log("quantitative-evidence questions: " + qs.length);
console.log("claim kinds: " + JSON.stringify(kinds));
let nf = 0;
for (const [k, list] of Object.entries(fails)) { nf += list.length; console.log("FAIL " + k + ": " + list.length); list.slice(0, show).forEach(x => console.log("   " + x)); }
for (const [k, list] of Object.entries(notes)) { console.log("NOTE " + k + ": " + list.length); list.slice(0, show).forEach(x => console.log("   " + x)); }
console.log(nf ? "\n" + nf + " failures" : "\nall " + qs.length + " pass");
process.exit(nf ? 1 : 0);
