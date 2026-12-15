#!/usr/bin/env node
/*
 * The ad tool's per-ad-set budget floor (marketing/examstdy/tools/meta_ads.py
 * MIN_DAILY_INR): ₹95, because Meta refuses less than ₹94.67/day for this
 * account (2026-11-29). set-budget checks the floor before it calls Meta, so these
 * runs never touch the network: below the floor is refused, and no
 * --owner-approved is refused before anything else.
 */
const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const TOOL = path.join(ROOT, "marketing/examstdy/tools/meta_ads.py");
const PY = [path.join(ROOT, "marketing/examstdy/.venv/bin/python"),
  "/Users/anuppatil/Projects/SATPrep/marketing/examstdy/.venv/bin/python"].find(p => fs.existsSync(p)) || "python3";
let pass = 0, fail = 0;
const ok = (c, m, d) => { if (c) { pass++; console.log("  PASS " + m); } else { fail++; console.log("  FAIL " + m + "  " + JSON.stringify(d || "")); } };
// No real credentials: the floor and the approval check come first.
const env = { PATH: process.env.PATH, HOME: process.env.HOME, META_ADS_TOKEN: "x", META_AD_ACCOUNT_ID: "act_0" };
const run = (...args) => spawnSync(PY, [TOOL, ...args], { encoding: "utf8", env, cwd: ROOT, timeout: 30000 });

const src = fs.readFileSync(TOOL, "utf8");
ok(/^MIN_DAILY_INR = 95$/m.test(src), "floor is ₹95");
// No python here (Windows' "python" is often only the Store stub, which exits non-zero): the two runs below
// can't happen, so they are skipped, not failed. The floor itself is still checked from the source above.
const py = spawnSync(PY, ["--version"], { encoding: "utf8" });
if (py.error || py.status !== 0) {
  console.log("  SKIP set-budget refusals: python isn't available (" + PY + ")");
  console.log(`meta-ads-budget-floor-test: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
let r = run("set-budget", "--owner-approved", "123", "94");
ok(r.status !== 0 && /at least ₹95/.test(r.stderr + r.stdout), "₹94 refused before any Meta call", (r.stderr || r.stdout).slice(-200));
r = run("set-budget", "123", "95");
ok(r.status !== 0 && /owner-approved/.test(r.stderr + r.stdout), "no --owner-approved is refused", (r.stderr || r.stdout).slice(-200));
console.log(`meta-ads-budget-floor-test: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
