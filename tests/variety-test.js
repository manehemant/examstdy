#!/usr/bin/env node
/*
 * The repetition fixes (reports/content/2026-11-19-repetition-audit.md):
 *   - core/variety.js (fix 1): one per template and per choice set in a set,
 *     format-native sets 2 in 10 / 3 in 20, skills spread (ceil(n/4) in a mixed
 *     set; turns in a one-topic set), the last sets' templates avoided, and the
 *     rules relaxed in order when the pool can't fill a set;
 *   - its choiceKey / isFormatNative agree with tools/repetition-lib.js;
 *   - data/v4 (fixes 2 and 4): every question has a template id (row f), the
 *     retired IDs are gone and listed in data/legacy/retired-repetition.json,
 *     no Writing template keeps more than 3 copies of one sentence where it
 *     varied only by a name, and the build guard's baseline exists.
 *   node tests/variety-test.js
 */
const fs = require("fs");
const path = require("path");
const { check, summary } = require("./lib");
const ROOT = path.resolve(__dirname, "..");
const mem = {};
global.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
const V = require(path.join(ROOT, "core", "variety.js"));
const R = require(path.join(ROOT, "tools", "repetition-lib.js"));

const q = (id, o) => Object.assign({ _id: id, _section: "writing", _topic: "grammar", _hint: "sv", question: "Q " + id, options: ["a" + id, "b" + id, "c" + id, "d" + id] }, o);
const shuffle = (a) => a.slice().sort(() => Math.random() - 0.5);

// Agreement with the build's keys
const sets = [["0", "1", "2", "Infinitely many"], ["There is a positive linear association", "There is a negative linear association", "There is no association", "There is a nonlinear association"],
  ["1 and 2 only", "1 and 3 only", "2 and 3 only", "1, 2 and 3"], ["Both A and R are true and R is the correct explanation of A", "Both A and R are true but R is not the correct explanation of A", "A is true but R is false", "A is false but R is true"],
  ["as", "than", "that", "then"], ["Hana's", "Hanas'", "Hanas", "Hana's's"]];
check(sets.every(o => V.choiceKey({ options: o }) === R.choiceKey(o) && V.isFormatNative(V.choiceKey({ options: o })) === R.isFormatNative(R.choiceKey(o))), "variety.js and repetition-lib.js agree on choice-set keys and format-native sets");
check(sets.slice(0, 4).every(o => V.isFormatNative(R.choiceKey(o))) && !sets.slice(4).some(o => V.isFormatNative(R.choiceKey(o))), "format-native: 0/1/2/infinitely many, association, statement codes, Assertion-Reason; not as/than/that/then or possessives");

// One per template, one per choice set
{
  const pool = [];
  for (let t = 0; t < 30; t++) for (let k = 0; k < 5; k++) pool.push(q(t + "-" + k, { _tf: t, _topic: "t" + (t % 6), options: ["x" + t, "y" + t, "z" + t, "w" + t] }));
  const ctx = V.newSet(10, pool);
  const got = V.take(shuffle(pool), 10, ctx);
  check(got.length === 10 && new Set(got.map(V.familyOf)).size === 10 && new Set(got.map(V.choiceKey)).size === 10, "a 10-set from a pool with 30 templates: 10 templates, 10 choice sets");
  const bySkill = {}; for (const x of got) bySkill[V.skillOf(x)] = (bySkill[V.skillOf(x)] || 0) + 1;
  check(Math.max(...Object.values(bySkill)) <= 3, "mixed set: at most ceil(10/4) = 3 per skill", bySkill);
}
// Format-native sets: 2 in a 10-set, 3 in a 20-set
{
  const native = ["0", "1", "2", "Infinitely many"];
  const pool = [];
  for (let i = 0; i < 40; i++) pool.push(q("n" + i, { _section: "math", _topic: "t" + (i % 8), _tf: i, options: native }));
  for (let i = 0; i < 40; i++) pool.push(q("o" + i, { _section: "math", _topic: "t" + (i % 8), _tf: 100 + i }));
  const c10 = V.newSet(10, pool), c20 = V.newSet(20, pool);
  const g10 = V.take(pool, 10, c10), g20 = V.take(pool, 20, c20);
  const nat = (g) => g.filter(x => V.choiceKey(x) === R.choiceKey(native)).length;
  check(nat(g10) === 2 && nat(g20) === 3, "format-native choice set: 2 in a 10-set, 3 in a 20-set", [nat(g10), nat(g20)]);
}
// One-topic set: skills take turns
{
  const pool = [];
  for (let i = 0; i < 60; i++) pool.push(q("s" + i, { _tf: i, _hint: "h" + (i % 3) }));
  const got = V.take(pool, 9, V.newSet(9, pool));
  const by = {}; for (const x of got) by[x._hint] = (by[x._hint] || 0) + 1;
  check(Object.values(by).every(v => v === 3), "one-topic set with 3 skills: 3 each in a 9-set", by);
}
// Relaxing: a pool that can't satisfy the rules still fills the set
{
  const pool = [];
  for (let i = 0; i < 12; i++) pool.push(q("r" + i, { _tf: 7, options: ["as", "than", "that", "then"] }));
  const got = V.take(pool, 10, V.newSet(10, pool));
  check(got.length === 10, "one template with one choice set: the set still fills (rules relaxed last to first)", got.length);
  const mixedPool = pool.concat([q("u1", { _tf: 8 }), q("u2", { _tf: 9 })]);
  const got2 = V.take(mixedPool, 3, V.newSet(3, mixedPool));
  check(got2.filter(x => x._tf === 7).length === 1, "relaxing only as needed: the other templates come first", got2.map(x => x._tf));
}
// Across sets: the last sets' templates are avoided while others remain
{
  for (const k of Object.keys(mem)) delete mem[k];
  const pool = [];
  for (let t = 0; t < 40; t++) pool.push(q("a" + t, { _tf: t, _topic: "t" + (t % 8) }));
  const first = V.take(shuffle(pool), 10, V.newSet(10, pool));
  V.remember(first);
  const second = V.take(shuffle(pool), 10, V.newSet(10, pool));
  check(second.every(x => !first.some(y => y._tf === x._tf)), "the next set avoids the last set's templates while others are left");
  V.remember(second); V.remember(V.take(shuffle(pool), 10, V.newSet(10, pool))); V.remember(V.take(shuffle(pool), 10, V.newSet(10, pool)));
  const fifth = V.take(shuffle(pool), 10, V.newSet(10, pool));
  check(fifth.length === 10, "when every template is recent, the window relaxes and the set still fills");
  const stored = JSON.parse(mem["satprep:variety"]).writing;
  check(stored.length <= 2 * V.RECENT && stored.every(k => /^[tc]:/.test(k)), "the window keeps template and choice-set keys only, at most " + 2 * V.RECENT, stored.length);
}

// The data
const sections = ["reading", "writing", "math"];
const retired = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, "data", "legacy", "retired-repetition.json"), "utf8")).ids);
let missingF = 0, retiredLive = 0;
const writing = [];
for (const s of sections) {
  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "v4", s + ".json"), "utf8"));
  for (const r of raw.questions) {
    if (!Number.isInteger(r.f)) missingF++;
    if (retired.has(r.id)) retiredLive++;
    if (s === "writing") writing.push({ topic: r.t, hint: r.k !== undefined ? raw.codes[raw.kits[r.k][0]] || "" : "", question: raw.strings[r.q], passage: r.p !== undefined ? raw.passages[r.p] : "", options: r.o.map(i => raw.strings[i]) });
  }
}
check(missingF === 0, "every question in data/v4 has a template id (f)", missingF);
check(retired.size > 6000 && retiredLive === 0, "retired-repetition.json lists the retired IDs (" + retired.size + "), none of them in the data", retiredLive);
const fam = new Map();
for (const it of writing) { const k = R.familyKey(it); if (!fam.has(k)) fam.set(k, new Map()); const m = fam.get(k); const c = R.cloneKey(it); m.set(c, (m.get(c) || 0) + 1); }
const nameSwap = [...fam.values()].filter(m => m.size <= 5 && [...m.values()].reduce((a, b) => a + b, 0) >= 50);
check(nameSwap.length === 0 && [...fam.values()].every(m => m.size > 5 || [...m.values()].every(v => v <= 3) || [...m.values()].reduce((a, b) => a + b, 0) < 50), "Writing: no name-swap template left with more than 3 copies of a sentence", nameSwap.length);
check(fs.existsSync(path.join(ROOT, "tools", "repetition-baseline.json")), "the build guard's baseline (tools/repetition-baseline.json) is committed");
// The guard: a recorded breach that grows fails the build before anything is written.
{
  const os = require("os");
  const { spawnSync } = require("child_process");
  const base = JSON.parse(fs.readFileSync(path.join(ROOT, "tools", "repetition-baseline.json"), "utf8"));
  const k = Object.keys(base.over).find(x => x.startsWith("template writing "));
  base.over[k] = base.over[k] - 1;
  const tmp = path.join(os.tmpdir(), "rep-baseline-" + process.pid + ".json");
  fs.writeFileSync(tmp, JSON.stringify(base));
  const before = fs.readFileSync(path.join(ROOT, "data", "v4", "writing.json"), "utf8").length;
  const r = spawnSync(process.execPath, [path.join(ROOT, "build-bank.js")], { cwd: ROOT, encoding: "utf8", env: Object.assign({}, process.env, { REPETITION_BASELINE: tmp }), maxBuffer: 1 << 26 });
  fs.unlinkSync(tmp);
  check(r.status === 1 && /REPETITION GUARD: 1 new or larger breach/.test(r.stderr) && fs.readFileSync(path.join(ROOT, "data", "v4", "writing.json"), "utf8").length === before,
    "build guard: a template over 40 in a difficulty that grows past its record fails the build (nothing written)", (r.stderr || "").slice(0, 300));
}

process.exit(summary() ? 1 : 0);
