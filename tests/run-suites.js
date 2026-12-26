#!/usr/bin/env node
/*
 * Runs test suites one after another (works the same on macOS and Windows, no
 * shell loop needed) and prints one line per run with the suite's own
 * "N passed, M failed" summary (or its last line) and the exit code.
 *   node tests/run-suites.js browser-test "xbrowser-test" "p4c-tester-browser-test devices tabs" ...
 *   node tests/run-suites.js --repeat 3 browser-test
 *   node tests/run-suites.js --timeout 20 p4c-sync-sim-test     (minutes per run, default 45)
 *   node tests/run-suites.js "golden/golden check"             (golden master, tests/golden/golden.js)
 * Each argument is a suite name (with or without .js) and its own arguments.
 * A run that times out is stopped (only that node process; a browser it had
 * open may be left behind) and counted as failed.
 * Full output of every run: <tmp>/satprep-runs-*\/<n>-<suite>.log (path printed).
 * Exit code 1 if any run exited non-zero.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const args = process.argv.slice(2);
let repeat = 1, minutes = 45;
for (;;) {
  if (args[0] === "--repeat") { repeat = Number(args[1]) || 1; args.splice(0, 2); }
  else if (args[0] === "--timeout") { minutes = Number(args[1]) || minutes; args.splice(0, 2); }
  else break;
}
const LOGS = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-runs-"));
console.log("logs: " + LOGS);
let bad = 0, n = 0;
for (const spec of args) {
  const [name, ...rest] = spec.split(/\s+/).filter(Boolean);
  const file = path.join(__dirname, name.endsWith(".js") ? name : name + ".js");
  for (let r = 0; r < repeat; r++) {
    const t0 = Date.now();
    const res = spawnSync(process.execPath, [file, ...rest], { cwd: path.resolve(__dirname, ".."), encoding: "utf8", maxBuffer: 1 << 30, env: process.env, timeout: minutes * 60000 });
    const out = (res.stdout || "") + (res.stderr || "");
    const log = path.join(LOGS, String(++n).padStart(2, "0") + "-" + spec.replace(/[^\w.-]+/g, "_") + ".log");
    fs.writeFileSync(log, out);
    const sums = out.match(/^\s*\d+ passed, \d+ failed.*$/gm) || [];
    const fails = out.split("\n").filter(l => /^\s+FAIL /.test(l)).map(l => l.trim().slice(0, 200));
    const last = out.trim().split("\n").slice(-1)[0] || "";
    if (res.status !== 0) bad++;
    console.log(`${spec}${repeat > 1 ? " #" + (r + 1) : ""}: exit ${res.status}${res.signal ? " " + res.signal : ""}${res.error && res.error.code === "ETIMEDOUT" ? " TIMEOUT" : ""},${((Date.now() - t0) / 1000).toFixed(0)} s, ${sums.length ? sums.map(s => s.trim()).join(" | ") : last.slice(0, 200)}`);
    for (const f of fails.slice(0, 12)) console.log("    " + f);
    if (fails.length > 12) console.log(`    ... ${fails.length - 12} more FAIL lines in ${log}`);
  }
}
process.exit(bad ? 1 : 0);
