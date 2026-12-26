#!/usr/bin/env node
// Runs tests/run-suites.js with extra environment variables (for shells where
// `VAR=value node ...` isn't available):
//   node tests/r5-env.js CSP_PORT=5531 OLD_REF=master -- csp-test "phase2c-upgrade-test stale"
const path = require("path");
const args = process.argv.slice(2);
const sep = args.indexOf("--");
const envs = sep < 0 ? [] : args.slice(0, sep);
for (const e of envs) { const i = e.indexOf("="); process.env[e.slice(0, i)] = e.slice(i + 1); }
process.argv = [process.argv[0], path.join(__dirname, "run-suites.js"), ...(sep < 0 ? args : args.slice(sep + 1))];
require("./run-suites.js");
