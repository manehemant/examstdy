#!/usr/bin/env node
// Build determinism: copies the repo (without .git, tests/node_modules,
// reports, marketing) to a scratch dir, runs `node build-bank.js` twice there
// and compares md5 of data/v4/*, data/legacy/*, sw.js and the content manifest
// (packs/sat/manifest.json and its copy in packs/sat/pack.js, platform E1.3)
// between the runs and with the repo's committed files.
const fs = require("fs");
const os = require("os");
const path = require("path");
const crypto = require("crypto");
const { spawnSync } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
require("./lib");   // its temp folders are removed at exit (tests/lib.js)
const DIR = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-det-"));
const skip = new Set([".git", "node_modules", "reports", "marketing", "screenshots", "public"]);
fs.cpSync(ROOT, DIR, { recursive: true, filter: (src) => !skip.has(path.basename(src)) });
const files = (base) => {
  const out = {};
  for (const sub of ["data/v4", "data/legacy"]) for (const f of fs.readdirSync(path.join(base, sub))) out[sub + "/" + f] = path.join(base, sub, f);
  for (const f of ["sw.js", "packs/sat/manifest.json", "packs/sat/pack.js"]) out[f] = path.join(base, f);
  return out;
};
const md5 = (f) => crypto.createHash("md5").update(fs.readFileSync(f)).digest("hex");
const snap = (base) => Object.fromEntries(Object.entries(files(base)).map(([k, f]) => [k, md5(f)]));
const repo = snap(ROOT);
const runs = [];
for (let i = 0; i < 2; i++) {
  const t0 = Date.now();
  const r = spawnSync(process.execPath, ["build-bank.js"], { cwd: DIR, encoding: "utf8", maxBuffer: 1 << 30 });
  const tail = ((r.stdout || "") + (r.stderr || "")).trim().split("\n").slice(-4).join("\n");
  console.log(`run ${i + 1}: exit ${r.status}, ${((Date.now() - t0) / 1000).toFixed(0)} s\n${tail}`);
  runs.push(snap(DIR));
}
let bad = 0;
for (const k of new Set([...Object.keys(repo), ...Object.keys(runs[0]), ...Object.keys(runs[1])])) {
  const a = runs[0][k], b = runs[1][k], c = repo[k];
  if (a !== b) { bad++; console.log("DIFFERS between runs: " + k); }
  if (a !== c) { bad++; console.log("DIFFERS from repo: " + k); }
}
console.log(bad ? `FAIL: ${bad} differences (scratch ${DIR})` : `deterministic: ${Object.keys(repo).length} files identical in both runs and to the repo (scratch ${DIR})`);
process.exit(bad ? 1 : 0);
