#!/usr/bin/env node
// Content audit: error rates from the scorecards, unweighted (Wilson 95%) and
// stratification-weighted to the bank (cell size / drawn; normal approx. 95%).
//   node tests/audit-rates.js SAMPLE.json SCORECARDS.jsonl
const fs = require("fs");
const sample = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const cards = fs.readFileSync(process.argv[3], "utf8").trim().split("\n").map(JSON.parse);
const cellOf = new Map(sample.items.map(i => [i.id, i.cell]));
function wilson(x, n) { if (!n) return [0, 0]; const z = 1.96, p = x / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d; return [Math.max(0, c - h), Math.min(1, c + h)]; }
const pct = (v) => (100 * v).toFixed(1) + "%";
const DEFS = {
  critical: c => c.verdict === "fail",
  anyFault: c => c.verdict !== "pass",
  contentFault: c => c.verdict === "fail" || (c.verdict === "flag" && /\[major\/(key|choices|wording|explanation|originality)/.test(c.note)),
};
const out = {};
for (const [name, f] of Object.entries(DEFS)) {
  out[name] = {};
  for (const sec of ["all", "reading", "writing", "math"]) {
    const cs = cards.filter(c => sec === "all" || c.section === sec);
    const x = cs.filter(f).length, n = cs.length, [lo, hi] = wilson(x, n);
    // weighted
    const cells = {};
    for (const c of cs) { const k = cellOf.get(c.id); (cells[k] = cells[k] || []).push(f(c) ? 1 : 0); }
    let N = 0, est = 0, v = 0;
    for (const [k, arr] of Object.entries(cells)) { const Nh = sample.cells[k].size, nh = arr.length, ph = arr.reduce((a, b) => a + b, 0) / nh; N += Nh; est += Nh * ph; v += nh > 1 ? Nh * Nh * (1 - nh / Nh) * ph * (1 - ph) / (nh - 1) : 0; }
    const pw = est / N, se = Math.sqrt(v) / N;
    out[name][sec] = { x, n, rate: pct(x / n), wilson95: [pct(lo), pct(hi)], weighted: pct(pw), weighted95: [pct(Math.max(0, pw - 1.96 * se)), pct(Math.min(1, pw + 1.96 * se))] };
  }
}
console.log(JSON.stringify(out, null, 1));
