#!/usr/bin/env node
/*
 * Copies each exam pack's pack.json (platform plan E1.2) and content
 * manifest.json (E1.3) into its pack.js, so the page gets the pack from one
 * synchronous script, with no fetch and no build step for the page itself:
 *
 *   node tools/build-packs.js           rewrite the blocks in packs/<id>/pack.js
 *   node tools/build-packs.js --check   exit 1 if any pack.js is out of date
 *
 * The pack.json block runs from the line "// BEGIN pack.json" to
 * "// END pack.json" and becomes `const PACK = <pack.json>;`. pack.json must be
 * valid JSON whose id is its folder name. When the pack has a manifest.json
 * (written by the content build: `node build-bank.js` for SAT, which runs this
 * too), the "// BEGIN manifest.json" ... "// END manifest.json" block becomes
 * `const MANIFEST = <manifest.json>;`, and its pack must be the folder name.
 * tests/pack-test.js and tests/loader-test.js run the check.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const PACKS = path.join(ROOT, "packs");
const BLOCKS = [
  { file: "pack.json", name: "PACK", idField: "id", re: /([ \t]*)(\/\/ BEGIN pack\.json[^\n]*\n)[\s\S]*?(\n[ \t]*\/\/ END pack\.json)/ },
  { file: "manifest.json", name: "MANIFEST", idField: "pack", optional: true, re: /([ \t]*)(\/\/ BEGIN manifest\.json[^\n]*\n)[\s\S]*?(\n[ \t]*\/\/ END manifest\.json)/ },
];

// pack.js with its blocks filled from pack.json and manifest.json (the text it should have).
function built(id) {
  const dir = path.join(PACKS, id);
  let src = fs.readFileSync(path.join(dir, "pack.js"), "utf8");
  for (const b of BLOCKS) {
    const file = path.join(dir, b.file);
    if (b.optional && !fs.existsSync(file)) continue;
    const json = fs.readFileSync(file, "utf8");
    const data = JSON.parse(json);
    if (data[b.idField] !== id) throw new Error(`packs/${id}/${b.file}: ${b.idField} is ${JSON.stringify(data[b.idField])}, not ${JSON.stringify(id)}`);
    if (!b.re.test(src)) throw new Error(`packs/${id}/pack.js: no "// BEGIN ${b.file}" ... "// END ${b.file}" block`);
    src = src.replace(b.re, (_, ind, begin, end) =>
      ind + begin + ind + "const " + b.name + " = " + json.trim().split("\n").join("\n" + ind) + ";" + end);
  }
  return src;
}

// Brings packs/<id>/pack.js up to date (or, with check, only compares).
// Returns "up to date", "written" or "out of date".
function update(id, check) {
  const file = path.join(PACKS, id, "pack.js");
  const want = built(id);
  if (fs.readFileSync(file, "utf8") === want) return "up to date";
  if (check) return "out of date";
  fs.writeFileSync(file, want);
  return "written";
}

module.exports = { built, update };

if (require.main === module) {
  // Only packs that already have a runtime pack.js; new packs get one when the
  // app starts loading them.
  const ids = fs.readdirSync(PACKS).filter(d =>
    fs.existsSync(path.join(PACKS, d, "pack.json")) && fs.existsSync(path.join(PACKS, d, "pack.js")));
  const check = process.argv.includes("--check");
  let stale = 0;
  for (const id of ids) {
    const state = update(id, check);
    if (state === "out of date") { stale++; console.log(`packs/${id}/pack.js: OUT OF DATE (run node tools/build-packs.js)`); }
    else console.log(`packs/${id}/pack.js: ${state}`);
  }
  process.exit(stale ? 1 : 0);
}
