#!/usr/bin/env node
// Content re-audit 2026-10-25: independent recompute of the hard percentage items
// (build-replacements.js genHardPercent) from the stem text alone. Flags a wrong
// key, a wrong choice equal in value to the key, and two choices of equal value.
const { loadSection } = require("./audit-lib");
const num = (s) => parseFloat(String(s).replace(/[$,%]/g, ""));
const out = { n: 0, ok: 0, wrong: [], keyTwice: [], equalChoices: [], unparsed: [] };
const r2 = (x) => Math.round(x * 1e6) / 1e6;
for (const q of loadSection("math")) {
  let m, ans = null;
  if ((m = /was \$(\d+)\. The price was increased by (\d+)%, and then the new price was decreased by (\d+)%/.exec(q.question))) ans = +m[1] * (1 + m[2] / 100) * (1 - m[3] / 100);
  else if ((m = /After a (\d+)% discount, a bicycle costs \$([\d.]+)\. What was the price/.exec(q.question))) ans = +m[2] / (1 - m[1] / 100);
  else if ((m = /^In a fictional town, (\d+)% of the .+, and (\d+)% of (those|the weekend)/.exec(q.question))) ans = m[1] * m[2] / 100;
  else if ((m = /fell by (\d+)% from one year to the next\. By what percent must/.exec(q.question))) ans = 100 * m[1] / (100 - m[1]);
  else continue;
  out.n++;
  const vals = q.options.map(num);
  if (r2(vals[q.correct]) === r2(ans)) out.ok++; else out.wrong.push([q.id, q.options[q.correct], ans]);
  if (vals.some((v, i) => i !== q.correct && r2(v) === r2(ans))) out.keyTwice.push(q.id);
  if (new Set(vals.map(r2)).size < vals.length) out.equalChoices.push(q.id);
}
console.log(JSON.stringify(out, null, 1));
