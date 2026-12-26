/*
 * Writes data/legacy/retired-v4.json: every question ID a browser may have saved
 * before data release 4 whose question is gone, neither in data/v4/ nor renamed
 * (data/legacy/renames.json) to a question that is.
 *   node tools/build-retired.js [git-ref]    (default ref: master, the release-3 deploy)
 *
 * Saved IDs come from the release-3 data, its renames.json and the frozen
 * legacy index maps, all read from the git ref, so the list is complete for
 * anything a release-3 page could have stored. script.js's schema-6 migration
 * fetches it once (only when progress holds question IDs) and drops weak spots,
 * seen entries and test-in-progress questions on these IDs up front, instead of
 * finding them one topic at a time (see reconcileMissing in script.js).
 *
 * Frozen like the legacy maps: written once for release 4, not by build-bank.js.
 * Run it again only if data/v4/ or renames.json change before release 4 ships.
 */

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.join(__dirname, "..");
const REF = process.argv[2] || "master";
const SECTIONS = ["reading", "writing", "math"];
const OUT = path.join(ROOT, "data", "legacy", "retired-v4.json");

const atRef = (rel) => JSON.parse(execFileSync("git", ["show", REF + ":" + rel], { cwd: ROOT, maxBuffer: 1 << 28 }).toString("utf8"));
const readNow = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));

const live = new Set();
for (const s of SECTIONS) for (const r of readNow("data/v4/" + s + ".json").questions) live.add(r.id);
const renames = readNow("data/legacy/renames.json").ids;

const known = new Set();
for (const s of SECTIONS) {
  for (const r of atRef("data/v3/" + s + ".json").questions) known.add(r.id);
  for (const id of atRef("data/legacy/" + s + ".json").ids) known.add(id);
}
for (const [from, to] of Object.entries(atRef("data/legacy/renames.json").ids)) { known.add(from); known.add(to); }

const retired = [...known].filter(id => !live.has(id) && !(id in renames && live.has(renames[id]))).sort();
const json = JSON.stringify({ format: 1, release: 4, ids: retired });
fs.writeFileSync(OUT, json);
const bySection = {};
for (const id of retired) bySection[id[0]] = (bySection[id[0]] || 0) + 1;
console.log(`${path.relative(ROOT, OUT)}: ${retired.length} retired IDs (${JSON.stringify(bySection)}) of ${known.size} known before release 4; ${(json.length / 1024).toFixed(0)} KB`);
