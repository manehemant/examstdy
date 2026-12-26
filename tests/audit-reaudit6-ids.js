#!/usr/bin/env node
/*
 * Content re-audit 6 (2026-10-26): id stability and saved progress for bank fix
 * round 5. Read-only (git show for HEAD and origin/master).
 *  - every changed item's HEAD id and every release-3 id that reached it now
 *    resolves to the new id; no rename target is missing from the bank
 *  - retired-v4.json: what was added/removed vs HEAD; no live id is retired
 *  - no new id was ever used before (HEAD bank, release-3 bank, renames keys,
 *    retired list)
 *
 *   node tests/audit-reaudit6-ids.js
 */
const fs = require("fs"), path = require("path"), cp = require("child_process");
const { loadAll, ROOT } = require("./audit-lib");
const git = (rev, rel) => JSON.parse(cp.execSync("git show " + rev + ":" + rel, { cwd: ROOT, maxBuffer: 1 << 30 }).toString());
const readJ = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));

const cur = loadAll();
const live = new Set(); for (const s of Object.values(cur)) for (const q of s) live.add(q.id);
const ren = readJ("data/legacy/renames.json"), renHead = git("HEAD", "data/legacy/renames.json");
const ret = readJ("data/legacy/retired-v4.json"), retHead = git("HEAD", "data/legacy/retired-v4.json");
const shape = (x) => Array.isArray(x) ? "array(" + x.length + ")" : typeof x === "object" ? "object(" + Object.keys(x).length + ")" : typeof x;
console.log("renames:", shape(ren), "HEAD", shape(renHead), "| retired:", shape(ret), "HEAD", shape(retHead));
const renMap = (r) => Array.isArray(r) ? Object.fromEntries(r) : (r.ids || r.map || r);
const retList = (r) => Array.isArray(r) ? r : (r.ids || r.retired || []);
const RM = renMap(ren), RMH = renMap(renHead);
const RET = new Set(retList(ret)), RETH = new Set(retList(retHead));

// release-3 ids
const r3 = new Set();
for (const s of ["reading", "writing", "math"]) {
  try { const raw = git("origin/master", "data/v3/" + s + ".json"); for (const q of raw.questions) r3.add(q.id); } catch (e) { console.log("cannot read origin/master data/v3/" + s, e.message.split("\n")[0]); }
}
const head = new Set();
for (const s of ["reading", "writing", "math"]) for (const q of git("HEAD", "data/v4/" + s + ".json").questions) head.add(q.id);
console.log("release-3 ids", r3.size, "HEAD ids", head.size, "live ids", live.size);

const ids = readJ("reports/content/2026-10-26-bank-fix-round5.ids.json");
const pairs = [];
for (const arr of Object.values(ids.reading_shapeB_detail)) pairs.push(...arr);
pairs.push(...ids.writing_its, ...ids.writing_factory);
let ok = 0; const problems = [];
let viaR3 = 0, fromShipped = 0;
for (const { id, from } of pairs) {
  if (!live.has(id)) problems.push(id + " not live");
  if (head.has(id)) problems.push(id + " reuses a HEAD id");
  if (r3.has(id)) problems.push(id + " reuses a release-3 id");
  if (RET.has(id)) problems.push(id + " is in retired list");
  if (RM[id] !== undefined) problems.push(id + " is itself a rename key");
  // release-3 ids that used to reach `from` (or are `from`) must now reach `id`
  const olds = Object.keys(RMH).filter((k) => RMH[k] === from);
  if (r3.has(from)) olds.push(from), fromShipped++;
  if (olds.length) viaR3++;
  for (const o of olds) if (RM[o] !== id) problems.push(o + " -> " + RM[o] + " (want " + id + ")");
  if (!olds.length && r3.size) problems.push("no release-3 id reaches " + id + " (from " + from + ")");
  ok++;
}
// every rename target live
const deadTargets = Object.entries(RM).filter(([, v]) => !live.has(v));
// renames keys that are live ids (would shadow)
const shadow = Object.keys(RM).filter((k) => live.has(k));
const added = [...RET].filter((x) => !RETH.has(x)), removed = [...RETH].filter((x) => !RET.has(x));
const liveRetired = [...RET].filter((x) => live.has(x));
const renAdded = Object.keys(RM).filter((k) => !(k in RMH)), renRemoved = Object.keys(RMH).filter((k) => !(k in RM));
const renChanged = Object.keys(RM).filter((k) => k in RMH && RM[k] !== RMH[k]);
const newScatter = ids.math_new_scatter;
for (const id of newScatter) { if (!live.has(id)) problems.push(id + " new scatter not live"); if (head.has(id) || r3.has(id) || RET.has(id) || id in RM) problems.push(id + " new scatter id reused"); }
for (const r of ids.retired) { if (live.has(r.id)) problems.push(r.id + " retired but live"); if (r.inRetiredList !== RET.has(r.id)) problems.push(r.id + " retired-list flag mismatch"); if (r3.has(r.id) !== RET.has(r.id)) problems.push(r.id + " release-3=" + r3.has(r.id) + " but inRetired=" + RET.has(r.id)); if (RM[r.id]) problems.push(r.id + " retired but renamed"); }
console.log("changed pairs checked", ok, "| with a release-3 id reaching them", viaR3, "| whose HEAD id itself shipped", fromShipped);
console.log("renames: +" + renAdded.length + " -" + renRemoved.length + " retargeted " + renChanged.length + " | dead targets " + deadTargets.length + " | keys that are live ids " + shadow.length);
console.log("renames added:", renAdded.map((k) => k + "->" + RM[k]).join(" "));
console.log("retired-v4: +" + added.length + " (" + added.join(" ") + ") -" + removed.length + " | live ids in retired list " + liveRetired.length);
console.log("problems:", problems.length); for (const p of problems.slice(0, 40)) console.log("  " + p);
