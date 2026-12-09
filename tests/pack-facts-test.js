#!/usr/bin/env node
/*
 * tools/build-packs.js checkFacts (compliance N1, N2 of 2026-12-09):
 *   N1: a chapter the workspace labels "about N% (official)" (a weight, estimated not
 *       true, no pyq-count method; core/workspace.js weightKind) must name a weightSource
 *       marked byConductingBody: true with an https url; else build-packs --check fails.
 *   N2: a live (unpaused) pack whose facts.verifiedOn is over 180 days old (or missing)
 *       gets a "warn" line; the exit code stays 0.
 * Fixtures are edited copies of the real msse-4 pack.json; the CLI runs on a temp copy
 * of tools/, core/, packs/ and content/ (never on the real tree, which is only checked).
 *   node tests/pack-facts-test.js
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");
const { check, summary } = require("./lib");
const ROOT = path.resolve(__dirname, "..");
const BP = require(path.join(ROOT, "tools", "build-packs.js"));

const TODAY = "2026-12-09";
const readPack = (id) => JSON.parse(fs.readFileSync(path.join(ROOT, "packs", id, "pack.json"), "utf8"));
const chaptersOf = (p) => p.syllabus.flatMap(e => e.chapters || []);

// The real packs: no errors, and no warnings on the day of this change.
for (const id of BP.packIds()) {
  const r = BP.checkFacts(readPack(id), { today: TODAY });
  check(r.errors.length === 0 && r.warnings.length === 0, `real pack ${id}: no checkFacts errors or warnings on ${TODAY}`, r);
  let err = null;
  try { BP.validate(id); } catch (e) { err = e.message; }
  check(err === null, `real pack ${id}: validate() passes`, err);
}
const shownOfficial = (p) => (Array.isArray(p.syllabus) ? chaptersOf(p) : [])
  .filter(c => typeof c.weight === "number" && c.estimated !== true && !/pyq-count-\d{4}-\d{4}/.test(c.method || ""));
const officialCount = BP.packIds().reduce((n, id) => n + shownOfficial(readPack(id)).length, 0);
check(officialCount === 85, "the real packs have 85 chapters shown as official shares (msse-4 42, msse-7 42, gre 1), all checked", officialCount);

// N1 fixtures.
const base = readPack("msse-4");
const first = chaptersOf(base)[0];
const fx = (edit) => { const p = JSON.parse(JSON.stringify(base)); edit(p, chaptersOf(p)[0]); return BP.checkFacts(p, { today: TODAY }); };
let r = fx((p, c) => { delete c.weightSource; });
check(r.errors.length === 1 && r.errors[0].includes(first.id) && /needs weightSource/.test(r.errors[0]), "estimated: false with no weightSource fails", r.errors);
r = fx((p, c) => { delete c.weightSource; delete c.estimated; });
check(r.errors.length === 1 && r.errors[0].includes(first.id), "no estimated field at all (the workspace shows it as official) and no weightSource fails", r.errors);
r = fx((p, c) => { c.weightSource = "msce-qp-2026-04"; });
check(r.errors.length === 1 && /byConductingBody/.test(r.errors[0]), "a weightSource not marked byConductingBody fails", r.errors);
r = fx((p, c) => { c.weightSource = "no-such-source"; });
check(r.errors.length === 1 && /not in sources/.test(r.errors[0]), "a weightSource missing from sources fails", r.errors);
r = fx((p) => { p.facts.sources["msce-syllabus-2025-11"].url = "http://2027.puppssmsce.in/scholarship-syllabus"; });
check(r.errors.length === chaptersOf(base).length && /https url/.test(r.errors[0]), "a conducting-body source without an https url fails every chapter citing it", r.errors.length);
r = fx((p, c) => { delete c.weightSource; c.estimated = true; c.method = "syllabus-topic-share"; });
check(r.errors.length === 0, "an estimated weight needs no weightSource", r.errors);
r = fx((p, c) => { delete c.weightSource; delete c.estimated; c.method = "mpsc-pyq-count-2017-2026"; });
check(r.errors.length === 0, "a past-paper count (pyq-count-YYYY-YYYY) needs no weightSource", r.errors);
r = fx((p, c) => { delete c.weightSource; delete c.weight; });
check(r.errors.length === 0, "a chapter with no weight needs no weightSource", r.errors);
// Model shape (syllabus.sections[].domains[].topics[]) is checked too.
r = BP.checkFacts({ paused: true, syllabus: { sections: [{ domains: [{ topics: [{ id: "x.y", weight: 0.3, estimated: false }] }] }] } }, { today: TODAY });
check(r.errors.length === 1 && r.errors[0].includes("x.y"), "model-shape syllabus: an official weight with no weightSource fails", r.errors);

// N2 fixtures.
const fresh = (edit) => { const p = JSON.parse(JSON.stringify(base)); edit(p); return BP.checkFacts(p, { today: TODAY }); };
r = fresh((p) => { p.facts.verifiedOn = "2026-01-01"; });
check(r.errors.length === 0 && r.warnings.length === 1 && /2026-01-01, 342 days ago \(over 180\)/.test(r.warnings[0]), "a live pack verified 342 days ago gets one freshness warning, no error", r);
r = fresh((p) => { p.facts.verifiedOn = "2026-06-12"; });
check(r.warnings.length === 0, "180 days old: no warning (the threshold is over 180)", r.warnings);
r = fresh((p) => { p.facts.verifiedOn = "2026-06-11"; });
check(r.warnings.length === 1 && /181 days/.test(r.warnings[0]), "181 days old: warning", r.warnings);
r = fresh((p) => { p.facts.verifiedOn = "2026-01-01"; p.paused = true; });
check(r.warnings.length === 0, "a paused pack gets no freshness warning", r.warnings);
r = fresh((p) => { delete p.facts.verifiedOn; });
check(r.warnings.length === 1 && /missing/.test(r.warnings[0]), "a live pack with no facts.verifiedOn gets a warning", r.warnings);

// The notes never ship: published() drops them, and the real pack.js files have none.
for (const id of ["msse-4", "msse-7", "gre"]) {
  const pub = BP.published(fs.readFileSync(path.join(ROOT, "packs", id, "pack.json"), "utf8"));
  const js = fs.readFileSync(path.join(ROOT, "packs", id, "pack.js"), "utf8");
  check(!/weightSource|byConductingBody/.test(pub) && !/weightSource|byConductingBody/.test(js), `${id}: weightSource and byConductingBody are not in the published pack or its pack.js`);
}

// The CLI on a temp copy: an uncited official weight fails --check; an old verifiedOn only warns.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pack-facts-"));
for (const d of ["tools", "core", "packs", "content"]) fs.cpSync(path.join(ROOT, d), path.join(tmp, d), { recursive: true });
const run = (...args) => spawnSync(process.execPath, [path.join(tmp, "tools", "build-packs.js"), ...args], { cwd: tmp, encoding: "utf8" });
const tmpJson = path.join(tmp, "packs", "msse-4", "pack.json");
const orig = fs.readFileSync(tmpJson, "utf8");
const lines = orig.split("\n"), at = lines.findIndex(l => /"weightSource": "msce-syllabus-2025-11"/.test(l));
fs.writeFileSync(tmpJson, lines.filter((_, i) => i !== at).join("\n"));
let cli = run("--check");
check(cli.status === 1 && new RegExp("packs/msse-4: INVALID chapter " + first.id.replace(/\./g, "\\.") + " \\(shown as an official share\\): needs weightSource").test(cli.stdout), "build-packs --check exits 1 on a chapter with estimated: false and no conducting-body source", cli.stdout.slice(0, 300) + cli.stderr.slice(0, 300));
fs.writeFileSync(tmpJson, orig.replace(/("facts": \{\s*"file": "packs\/msse\/facts\.md",\s*"verifiedOn": )"\d{4}-\d{2}-\d{2}"/, '$1"2025-01-01"'));
cli = run(); // verifiedOn ships in pack.js: rebuild, then check
const cli2 = run("--check");
check(cli.status === 0 && cli2.status === 0 && /packs\/msse-4: warn facts\.verifiedOn is 2025-01-01, \d+ days ago \(over 180\)/.test(cli2.stdout), "an old verifiedOn on a live pack prints a warn line and --check still exits 0", cli2.stdout.slice(0, 300) + cli2.stderr.slice(0, 300));
fs.rmSync(tmp, { recursive: true, force: true });

// The real tree stays up to date and valid.
const real = spawnSync(process.execPath, [path.join(ROOT, "tools", "build-packs.js"), "--check"], { cwd: ROOT, encoding: "utf8" });
check(real.status === 0 && !/INVALID|OUT OF DATE/.test(real.stdout), "build-packs --check passes on the real tree", real.stdout.slice(-300));

process.exit(summary() ? 1 : 0);
