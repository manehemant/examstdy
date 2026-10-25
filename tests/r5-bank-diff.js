#!/usr/bin/env node
// Compares the data/v4 bank of the working tree with a git ref (default HEAD~1):
// counts per section/topic/difficulty, IDs added/removed, and whether the
// retired ids are in data/legacy/retired-v4.json. Usage: node tests/r5-bank-diff.js [ref]
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const ref = process.argv[2] || "HEAD~1";
if (process.argv[3]) process.env.SHIPPED_REF = process.argv[3];
const load = (txt) => { const j = JSON.parse(txt); return Array.isArray(j) ? j : (j.questions || Object.values(j).find(Array.isArray)); };
const cnt = (a, k) => a.reduce((m, q) => (m[q[k]] = (m[q[k]] || 0) + 1, m), {});
const retired = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, "data/legacy/retired-v4.json"), "utf8")).ids);
const renames = JSON.parse(fs.readFileSync(path.join(ROOT, "data/legacy/renames.json"), "utf8")).ids;
const oldRenames = JSON.parse(execFileSync("git", ["show", ref + ":data/legacy/renames.json"], { cwd: ROOT, maxBuffer: 1 << 30 }).toString()).ids;
// Old renames whose target changed must now point at the new target (chained).
let chainBad = 0, chainOk = 0;
const nowIds = new Set();
for (const s of ["reading", "writing", "math"]) for (const q of load(fs.readFileSync(path.join(ROOT, "data/v4/" + s + ".json"), "utf8"))) nowIds.add(q.id);
for (const [k, v] of Object.entries(oldRenames)) { const t = renames[k]; if (!t) { if (!retired.has(k)) chainBad++; continue; } if (nowIds.has(t)) chainOk++; else chainBad++; }
console.log(`old renames (${Object.keys(oldRenames).length}): resolve now ${chainOk}, broken ${chainBad}`);
const dangling = Object.entries(renames).filter(([, v]) => !nowIds.has(v)).length;
console.log(`renames now ${Object.keys(renames).length}, targets not in bank: ${dangling}`);
for (const s of ["reading", "writing", "math"]) {
  const o = load(execFileSync("git", ["show", ref + ":data/v4/" + s + ".json"], { cwd: ROOT, maxBuffer: 1 << 30 }).toString());
  const n = load(fs.readFileSync(path.join(ROOT, "data/v4/" + s + ".json"), "utf8"));
  const oi = new Set(o.map(q => q.id)), ni = new Set(n.map(q => q.id));
  const removed = [...oi].filter(x => !ni.has(x)), added = [...ni].filter(x => !oi.has(x));
  const remRenamed = removed.filter(x => renames[x] && ni.has(renames[x])).length;
  const remRetired = removed.filter(x => retired.has(x)).length;
  const unexplained = removed.filter(x => !(renames[x] && ni.has(renames[x])) && !retired.has(x));
  console.log(`${s}: ${ref} ${o.length} -> now ${n.length}; removed ${removed.length} (renamed ${remRenamed}, retired ${remRetired}, unexplained ${unexplained.length}${unexplained.length ? " e.g. " + unexplained.slice(0, 5).join(" ") : ""}); added ${added.length}`);
  if (unexplained.length && process.env.SHIPPED_REF) {
    let shipped;
    try { shipped = new Set(load(execFileSync("git", ["show", process.env.SHIPPED_REF + ":data/v3/" + s + ".json"], { cwd: ROOT, maxBuffer: 1 << 30 }).toString()).map(q => q.id)); }
    catch (e) { shipped = null; }
    if (shipped) console.log(`  unexplained ids that shipped in ${process.env.SHIPPED_REF} (data/v3): ${unexplained.filter(x => shipped.has(x)).length}`);
  }
  console.log("  difficulty", JSON.stringify(cnt(o, "d")), "->", JSON.stringify(cnt(n, "d")));
  const ot = cnt(o, "t"), nt = cnt(n, "t");
  for (const t of new Set([...Object.keys(ot), ...Object.keys(nt)])) if (ot[t] !== nt[t]) console.log("  topic", t, ot[t], "->", nt[t]);
  // positional order of unchanged ids
  const pos = new Map(n.map((q, i) => [q.id, i]));
  let moved = 0; o.forEach((q, i) => { if (pos.has(q.id) && pos.get(q.id) !== i) moved++; });
  console.log("  unchanged ids at a different array position:", moved);
}
const S18 = "m082e19b4e9 m128403a1b5 m13d55cbd92 m3d3332f20d m469297406a m53111a35d6 m719b3a39f9 m7d4af6104a m83bfc8cdad m8fa252ae45 mace10a7954 mbf0735669f mdbdc1073e2 me322951901 me9959c3eba mf20b3cc282 mf539903da0 mfd5fece411".split(" ");
console.log("18 S-curve ids in retired-v4.json:", S18.filter(x => retired.has(x)).length, "; in renames:", S18.filter(x => renames[x]).length);
