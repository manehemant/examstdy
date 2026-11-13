#!/usr/bin/env node
/*
 * Copies each exam pack's pack.json into its pack.js (platform plan E1.2), so
 * the page gets the pack from one synchronous script, with no fetch and no
 * build step for the page itself:
 *
 *   node tools/build-packs.js           rewrite the block in packs/<id>/pack.js
 *   node tools/build-packs.js --check   exit 1 if any pack.js is out of date
 *
 * The block runs from the line "// BEGIN pack.json" to "// END pack.json" and
 * becomes `const PACK = <pack.json>;`. pack.json must be valid JSON whose id is
 * its folder name. tests/pack-test.js runs the check.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const PACKS = path.join(ROOT, "packs");
const BLOCK = /([ \t]*)(\/\/ BEGIN pack\.json[^\n]*\n)[\s\S]*?(\n[ \t]*\/\/ END pack\.json)/;

// pack.js with the block filled from pack.json (the text it should have).
function built(id) {
  const dir = path.join(PACKS, id);
  const json = fs.readFileSync(path.join(dir, "pack.json"), "utf8");
  const data = JSON.parse(json);
  if (data.id !== id) throw new Error(`packs/${id}/pack.json: id is ${JSON.stringify(data.id)}, not ${JSON.stringify(id)}`);
  const src = fs.readFileSync(path.join(dir, "pack.js"), "utf8");
  if (!BLOCK.test(src)) throw new Error(`packs/${id}/pack.js: no "// BEGIN pack.json" ... "// END pack.json" block`);
  return src.replace(BLOCK, (_, ind, begin, end) =>
    ind + begin + ind + "const PACK = " + json.trim().split("\n").join("\n" + ind) + ";" + end);
}

const ids = fs.readdirSync(PACKS).filter(d => fs.existsSync(path.join(PACKS, d, "pack.json")));
const check = process.argv.includes("--check");
let stale = 0;
for (const id of ids) {
  const file = path.join(PACKS, id, "pack.js");
  const want = built(id);
  if (fs.readFileSync(file, "utf8") === want) { console.log(`packs/${id}/pack.js: up to date`); continue; }
  if (check) { stale++; console.log(`packs/${id}/pack.js: OUT OF DATE (run node tools/build-packs.js)`); }
  else { fs.writeFileSync(file, want); console.log(`packs/${id}/pack.js: written`); }
}
process.exit(stale ? 1 : 0);
