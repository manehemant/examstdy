#!/usr/bin/env node
// Content re-audit (2026-10-25): error rates from the scorecards.
//  - all reviewed items, unweighted, Wilson 95%;
//  - the stratified part only, weighted to the bank by cell size (normal 95%);
//  - each change-audit generator (focus part plus any stratified hits), Wilson 95%.
//   node tests/audit-reaudit-rates.js SAMPLE.json SCORECARDS.jsonl
const fs = require("fs");
const sample = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const cards = fs.readFileSync(process.argv[3], "utf8").trim().split("\n").map(JSON.parse);
const meta = new Map(sample.items.map(i => [i.id, i]));
function wilson(x, n) { if (!n) return [0, 0]; const z = 1.96, p = x / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d; return [Math.max(0, c - h), Math.min(1, c + h)]; }
const pct = (v) => (100 * v).toFixed(2) + "%";
const DEFS = {
  critical: c => c.verdict === "fail",
  criticalOrMajor: c => c.verdict !== "pass",
  contentFault: c => c.verdict === "fail" || (c.verdict === "flag" && /\[major\/(key|choices|wording|explanation|originality)/.test(c.note)),
};
const out = { all: {}, stratifiedWeighted: {}, byGenerator: {} };
for (const [name, f] of Object.entries(DEFS)) {
  out.all[name] = {}; out.stratifiedWeighted[name] = {};
  for (const sec of ["all", "reading", "writing", "math"]) {
    const cs = cards.filter(c => sec === "all" || c.section === sec);
    const x = cs.filter(f).length, n = cs.length, [lo, hi] = wilson(x, n);
    out.all[name][sec] = { x, n, rate: pct(x / n), wilson95: [pct(lo), pct(hi)] };
    const strat = cs.filter(c => meta.get(c.id).part === "strat");
    const cells = {};
    for (const c of strat) { const k = meta.get(c.id).cell; (cells[k] = cells[k] || []).push(f(c) ? 1 : 0); }
    let N = 0, est = 0, v = 0;
    for (const [k, arr] of Object.entries(cells)) { const Nh = sample.cells[k].size, nh = arr.length, ph = arr.reduce((a, b) => a + b, 0) / nh; N += Nh; est += Nh * ph; v += nh > 1 ? Nh * Nh * (1 - nh / Nh) * ph * (1 - ph) / (nh - 1) : 0; }
    const pw = est / N, se = Math.sqrt(v) / N;
    out.stratifiedWeighted[name][sec] = { n: strat.length, weighted: pct(pw), weighted95: [pct(Math.max(0, pw - 1.96 * se)), pct(Math.min(1, pw + 1.96 * se))] };
  }
}
const gens = [...new Set(cards.map(c => c.gen))];
for (const g of gens) {
  const cs = cards.filter(c => c.gen === g);
  out.byGenerator[g] = {};
  for (const [name, f] of Object.entries(DEFS)) { const x = cs.filter(f).length, [lo, hi] = wilson(x, cs.length); out.byGenerator[g][name] = `${x}/${cs.length} = ${pct(x / cs.length)} [${pct(lo)}, ${pct(hi)}]`; }
}
console.log(JSON.stringify(out, null, 1));
