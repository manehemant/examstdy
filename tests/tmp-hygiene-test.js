#!/usr/bin/env node
/*
 * Disk hygiene (2026-11-29: suites had left about 121 GB of satprep-* folders
 * in the temp directory). tests/lib.js:
 *   sweep    at load (and sweepTmp()), satprep-* / examstdy-* temp folders
 *            older than 6 hours are deleted; younger ones, run-suites' log
 *            folders (satprep-runs-*) and plain files are kept
 *   cleanup  a process that requires lib.js removes the satprep-* folders it
 *            made with fs.mkdtempSync when it ends: a normal exit, an uncaught
 *            error, SIGTERM (run-suites' timeout kill), SIGINT (Ctrl-C), and
 *            a spawnSync timeout as run-suites does it; the Chrome it launched is
 *            killed and its profile folder removed
 *   node tests/tmp-hygiene-test.js
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn, spawnSync } = require("child_process");
process.env.SATPREP_NO_SWEEP = "1";   // this process sweeps on purpose below
const L = require("./lib");
const { check } = L;
const TMP = os.tmpdir();

// ── sweep ──
{
  const mk = (prefix, ageH) => {
    const d = fs.mkdtempSync(path.join(TMP, prefix));
    fs.writeFileSync(path.join(d, "x.bin"), "x");
    if (ageH) { const t = (Date.now() - ageH * 3600e3) / 1000; fs.utimesSync(d, t, t); }
    return d;
  };
  const old = mk("satprep-hygiene-old-", 7), oldDl = mk("examstdy-dl-hygiene-", 8);
  const young = mk("satprep-hygiene-young-", 1), logs = mk("satprep-runs-hygiene-", 9);
  const other = fs.mkdtempSync(path.join(TMP, "notours-hygiene-"));
  const t = (Date.now() - 9 * 3600e3) / 1000; fs.utimesSync(other, t, t);
  const file = path.join(TMP, "satprep-hygiene-file-" + process.pid);
  fs.writeFileSync(file, "x"); fs.utimesSync(file, t, t);
  const removed = L.sweepTmp();
  check(!fs.existsSync(old) && !fs.existsSync(oldDl) && removed.includes(old), "sweep: satprep-* and examstdy-* folders older than 6 hours are deleted", removed.filter(p => /hygiene/.test(p)));
  check(fs.existsSync(young) && fs.existsSync(logs) && fs.existsSync(other) && fs.existsSync(file), "sweep: younger folders, run-suites' log folders, other folders and plain files stay");
  for (const p of [young, logs, other]) fs.rmSync(p, { recursive: true, force: true });
  fs.rmSync(file, { force: true });
}

// ── cleanup at exit ──
const CHILD = `
  require(${JSON.stringify(path.join(__dirname, "lib.js"))});
  const fs = require("fs"), os = require("os"), path = require("path");
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-hygiene-child-"));
  fs.writeFileSync(path.join(d, "big.bin"), Buffer.alloc(1024));
  console.log("DIR " + d);
  const how = process.argv[1];
  if (how === "exit") process.exit(0);
  if (how === "throw") setTimeout(() => { throw new Error("boom"); }, 10);
  else setInterval(() => {}, 1000);
`;
const dirOf = (out) => { const m = /DIR (\S+)/.exec(out || ""); return m ? m[1] : null; };

(async () => {
  for (const how of ["exit", "throw"]) {
    const r = spawnSync(process.execPath, ["-e", CHILD, how], { encoding: "utf8", env: Object.assign({}, process.env, { SATPREP_NO_SWEEP: "1" }) });
    const d = dirOf(r.stdout);
    check(!!d && !fs.existsSync(d), `cleanup: the process's temp folder is gone after ${how === "exit" ? "a normal exit" : "an uncaught error"}`, { d, status: r.status });
  }
  // Windows has no signals: Node's child.kill() and spawnSync's timeout end the process outright
  // (TerminateProcess), so no handler can run. What a killed run leaves behind there is the next
  // start-up sweep's job (checked above), so the kill cases are skipped, not failed.
  if (L.IS_WIN) console.log("  SKIP cleanup after SIGTERM, SIGINT, a timeout kill and a killed run's Chrome: Windows can't deliver signals to a node process (start-up sweep covers it)");
  for (const sig of L.IS_WIN ? [] : ["SIGTERM", "SIGINT"]) {
    const c = spawn(process.execPath, ["-e", CHILD, "wait"], { env: Object.assign({}, process.env, { SATPREP_NO_SWEEP: "1" }) });
    let out = "";
    c.stdout.on("data", (b) => { out += b; });
    for (let i = 0; i < 100 && !dirOf(out); i++) await L.sleep(50);
    const d = dirOf(out);
    const code = await new Promise((res) => { c.on("exit", (code, s) => res(code === null ? s : code)); c.kill(sig); });
    check(!!d && !fs.existsSync(d), `cleanup: gone after ${sig} (exit ${code})`, { d, code });
  }
  // run-suites' timeout: spawnSync with a timeout sends SIGTERM.
  if (!L.IS_WIN) {
    const r = spawnSync(process.execPath, ["-e", CHILD, "wait"], { encoding: "utf8", timeout: 1500, env: Object.assign({}, process.env, { SATPREP_NO_SWEEP: "1" }) });
    const d = dirOf(r.stdout);
    check(!!d && !fs.existsSync(d) && r.error && r.error.code === "ETIMEDOUT", "cleanup: gone after a run-suites style timeout kill", { d, err: r.error && r.error.code });
  }
  // A browser launched by a killed run: Chrome is killed and its profile folder removed.
  if (!L.IS_WIN) {
    const BCHILD = `
      const L = require(${JSON.stringify(path.join(__dirname, "lib.js"))});
      L.launch({ autologin: false, exam: null }).then(({ browser, userDataDir }) => { console.log("DIR " + userDataDir + " PID " + browser.process().pid); setInterval(() => {}, 1000); });
    `;
    const c = spawn(process.execPath, ["-e", BCHILD], { env: Object.assign({}, process.env, { SATPREP_NO_SWEEP: "1" }) });
    let out = "";
    c.stdout.on("data", (b) => { out += b; });
    for (let i = 0; i < 300 && !/PID/.test(out); i++) await L.sleep(100);
    const d = dirOf(out), pid = Number((/PID (\d+)/.exec(out) || [])[1]);
    await new Promise((res) => { c.on("exit", res); c.kill("SIGTERM"); });
    await L.sleep(500);
    let alive = false;
    try { process.kill(pid, 0); alive = true; } catch (_) { alive = false; }
    check(!!d && !fs.existsSync(d) && pid > 0 && !alive, "cleanup: a killed run's Chrome is killed and its profile folder removed", { d, pid, alive });
  }
  process.exit(L.summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
