#!/usr/bin/env node
/*
 * Content re-audit 6: list every (not-stated wrong choice, passage sentence)
 * pair in the Shape B detail items ("According to the passage, X"), bank-wide,
 * with counts and how many are in items changed by bank fix round 5. Each unique
 * pair is then judged once by the reviewer. Read-only over data/.
 *
 *   node tests/audit-reaudit6-pairs.js [--out FILE]
 */
const fs = require("fs");
const path = require("path");
const { loadAll, ROOT } = require("./audit-lib");
const argv = process.argv.slice(2);
const OUT = argv.includes("--out") ? argv[argv.indexOf("--out") + 1] : path.join(ROOT, "reports", "content", "ra6-work", "pairs.txt");

const d = loadAll();
const ids = JSON.parse(fs.readFileSync(path.join(ROOT, "reports", "content", "2026-10-26-bank-fix-round5.ids.json"), "utf8"));
const changed = new Set();
for (const arr of Object.values(ids.reading_shapeB_detail)) for (const e of arr) changed.add(e.id);

const detail = d.reading.filter((q) => /^According to the passage, /.test(q.question));
const name = (q) => q.question.replace(/^According to the passage, /, "").trim();
const pairs = new Map(); // key -> {n, nChanged, ex}
const opens = new Map();
const add = (k, q) => { const r = pairs.get(k) || { n: 0, c: 0, ex: [] }; r.n++; if (changed.has(q.id)) r.c++; if (r.ex.length < 3) r.ex.push(q.id); pairs.set(k, r); };
let n = 0;
for (const q of detail) {
  const nm = name(q);
  const sents = (q.passage || "").split(/(?<=[.!?])\s+/).map((s) => s.split(nm).join("X"));
  if (sents.length !== 3) continue;
  n++;
  opens.set(sents[0], (opens.get(sents[0]) || 0) + 1);
  q.options.forEach((o, i) => {
    if (i === q.correct) return;
    const why = q.why && q.why[i];
    if (why === "rd-contradicts") return;
    add("MID  | " + o + "  <->  " + sents[1], q);
    add("CLOSE| " + o + "  <->  " + sents[2], q);
    add("OPEN | " + o + "  <->  " + sents[0], q);
  });
}
const lines = [...pairs.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([k, r]) => String(r.n).padStart(4) + " " + String(r.c).padStart(4) + "  " + k + "   e.g. " + r.ex.join(" "));
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, "count changed  pair\n" + lines.join("\n") + "\n\nOPENERS\n" + [...opens.entries()].map(([k, v]) => v + "  " + k).join("\n") + "\n");
console.log("detail items", detail.length, "three-sentence", n, "unique pairs", pairs.size, "->", OUT);
