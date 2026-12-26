#!/usr/bin/env node
/*
 * Runs every active suite (tests/*-test.js; tests/_retired/ is not looked at) and
 * exits non-zero only when a suite really failed.
 *   node tests/run-all.js                 all suites, 4 at a time
 *   node tests/run-all.js -j 1            one at a time (slowest, least flaky)
 *   node tests/run-all.js msse practice   only suites whose name contains one of these
 *   node tests/run-all.js --timeout 20    minutes per suite (default 30)
 *   node tests/run-all.js --retry 1       re-run a failing suite once before counting it (default 1:
 *                                         a suite that passes on the re-run is reported FLAKY, not failed)
 *   node tests/run-all.js --json out.json write every result as JSON
 * Each suite ends as one of:
 *   PASS   exit 0
 *   FLAKY  failed, then passed on the re-run (not a failure; named so it is not forgotten)
 *   SKIP   the suite could not run on this machine: it exited 0 and printed "SKIP", or it died on a
 *          missing tool (see ENV_SKIP below: no Chrome, no puppeteer/playwright/pglite, no python)
 *   KNOWN  failed, and is named in tests/known-failures.json with the reason it isn't a live problem
 *          (so far: a check in the SAT workspace, which no address serves while SAT is paused). Printed, not counted.
 *          A listed suite that passes prints "listed in known-failures.json but passes": take it off the list.
 *   FAIL   anything else: a real failure. These make the exit code 1.
 * Logs: <tmp>/satprep-runs-*\/<suite>.log (path printed; lib.js keeps these folders).
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn } = require("child_process");

// Output that means "this machine lacks a tool", not "the app is wrong". Anything else stays a FAIL.
const ENV_SKIP = [
  /Could not find Chrome|Failed to launch the browser process|ENOENT[^\n]*(chrome|python)/i,
  /Cannot find module '(puppeteer-core|playwright|@electric-sql\/pglite)'/,
  /spawn (python3?|py) ENOENT/,
];

const args = process.argv.slice(2);
let jobs = 4, minutes = 30, retry = 1, jsonOut = null;
const filters = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "-j") jobs = Number(args[++i]) || jobs;
  else if (a === "--timeout") minutes = Number(args[++i]) || minutes;
  else if (a === "--retry") retry = Number(args[++i]) || 0;
  else if (a === "--json") jsonOut = args[++i];
  else filters.push(a);
}

let KNOWN = {};
try { KNOWN = JSON.parse(fs.readFileSync(path.join(__dirname, "known-failures.json"), "utf8")); } catch (_) { KNOWN = {}; }
const suites = fs.readdirSync(__dirname).filter(f => /-test\.js$/.test(f)).sort()
  .filter(f => !filters.length || filters.some(x => f.includes(x)));
const LOGS = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-runs-"));
console.log("logs: " + LOGS + "\n" + suites.length + " suites, " + jobs + " at a time");

function runOnce(file) {
  return new Promise((resolve) => {
    const t0 = Date.now();
    let out = "", timedOut = false;
    const p = spawn(process.execPath, [path.join(__dirname, file)], { cwd: path.resolve(__dirname, ".."), env: process.env, windowsHide: true });
    const timer = setTimeout(() => { timedOut = true; p.kill(); }, minutes * 60000);
    p.stdout.on("data", d => { out += d; });
    p.stderr.on("data", d => { out += d; });
    p.on("close", (code) => { clearTimeout(timer); resolve({ code: timedOut ? -1 : code, timedOut, out, secs: Math.round((Date.now() - t0) / 1000) }); });
    p.on("error", (e) => { clearTimeout(timer); resolve({ code: -2, timedOut, out: out + String(e), secs: 0 }); });
  });
}

function classify(r) {
  if (r.code === 0) return /^\s*SKIP\b/m.test(r.out) && !/^\s+PASS /m.test(r.out) ? "SKIP" : "PASS";
  if (!r.timedOut && ENV_SKIP.some(re => re.test(r.out))) return "SKIP";
  return "FAIL";
}

async function runSuite(file) {
  let r = await runOnce(file), status = classify(r), tries = 1;
  while (status === "FAIL" && tries <= retry) {
    const again = await runOnce(file);
    tries++;
    if (classify(again) !== "FAIL") { status = "FLAKY"; r = again; break; }
    r = again;
  }
  if (status === "FAIL" && KNOWN[file]) status = "KNOWN";
  const sums = r.out.match(/^\s*\d+ passed, \d+ failed.*$/gm) || [];
  const fails = r.out.split("\n").filter(l => /^\s+FAIL /.test(l)).map(l => l.trim().slice(0, 200));
  const last = r.out.trim().split("\n").slice(-1)[0] || "";
  fs.writeFileSync(path.join(LOGS, file.replace(/\.js$/, "") + ".log"), r.out);
  const res = { suite: file, status, code: r.code, secs: r.secs, summary: sums.length ? sums[sums.length - 1].trim() : last.slice(0, 200), fails: fails.slice(0, 12) };
  console.log(status.padEnd(5) + " " + file + " (exit " + r.code + (r.timedOut ? " TIMEOUT" : "") + ", " + r.secs + " s) " + res.summary);
  if (status === "FAIL") for (const f of res.fails) console.log("      " + f);
  if (status === "KNOWN") console.log("      known: " + KNOWN[file]);
  if ((status === "PASS" || status === "FLAKY") && KNOWN[file]) console.log("      listed in known-failures.json but passes: take it off the list");
  return res;
}

const freePort = () => new Promise((res) => { const s = require("net").createServer().listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => res(p)); }); });
// Suites that open BASE_URL need this tree served. The ops PC's shells point BASE_URL at
// http://127.0.0.1:5500/ (an old checkout, which tests/lib.js refuses), and no python is needed:
// a Render-like build of this tree is served here (tests/route-server.js, --compat as older suites
// build URLs under an exam path). A BASE_URL that isn't the loopback :5500 is the caller's choice
// and kept. SATPREP_RUNALL_NOSERVE=1 serves nothing.
async function serveTree() {
  if (process.env.SATPREP_RUNALL_NOSERVE === "1") return null;
  const L = require("./lib");
  const cur = process.env.BASE_URL;
  let server = null;
  if (!cur || /^https?:\/\/(127\.0\.0\.1|localhost|\[::1\]):5500(\/|$)/.test(cur)) {
    const RS = require("./route-server");
    const port = await freePort();
    const started = await RS.start({ port, compat: true });
    server = started.server;
    process.env.BASE_URL = "http://127.0.0.1:" + port + "/";
    console.log("serving this tree (Render-like build " + started.dir + ") at " + process.env.BASE_URL + " (BASE_URL was " + (cur || "unset") + ")");
  }
  // The consent-link suites (r5-*, p4c-tester-browser) want a "fake-project copy" of the repo on 5510 and
  // the repo itself on 5520. With FAKE_CONFIG=1 they answer config.js with the fake project themselves, so
  // the raw repo root is enough; it must be served without render.yaml's CSP (whose connect-src refuses
  // the fake project and makes the page say "You're offline"), as the python server on 5510 did.
  const plain = await freePort();
  L.serveStatic(L.ROOT, plain);
  const plainUrl = "http://127.0.0.1:" + plain + "/";
  await L.waitServer(plainUrl, 15000);
  for (const [k, v] of [["FAKE_CONFIG", "1"], ["SB_BASE_URL", plainUrl], ["R5_BASE_URL", plainUrl]]) if (process.env[k] === undefined) process.env[k] = v;
  console.log("plain repo (no CSP) for the fake-project suites at " + plainUrl);
  return server;
}

(async () => {
  const server = await serveTree();
  const results = [];
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(jobs, suites.length) }, async () => {
    while (next < suites.length) results.push(await runSuite(suites[next++]));
  }));
  results.sort((a, b) => a.suite.localeCompare(b.suite));
  const n = (s) => results.filter(r => r.status === s).length;
  console.log("\n" + results.length + " suites: " + n("PASS") + " PASS, " + n("FLAKY") + " FLAKY, " + n("SKIP") + " SKIP, " + n("KNOWN") + " KNOWN, " + n("FAIL") + " FAIL");
  for (const r of results.filter(r => r.status === "FAIL")) console.log("  FAIL " + r.suite + " " + r.summary);
  if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(results, null, 1));
  process.exit(n("FAIL") ? 1 : 0);
})();
