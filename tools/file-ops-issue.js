#!/usr/bin/env node
/*
 * Files an issue on the admin page's Deploys tab (the "ops-issue" Edge
 * Function; 20261201000001_ops_issues.sql). The deployer agent's way to stop
 * and ask the owner (.claude/agents/examstdy-deployer.md).
 *
 *   node tools/file-ops-issue.js --kind deploy-blocked --release minors-launch --commit 6dc6c04 \
 *     --title "Tester FAIL on minors-launch" --body reports/deploy/issues/2026-11-20-minors-launch.md \
 *     --option "Fix and re-run" --option "Hold the switch" --recommendation "Fix and re-run."
 *
 *   --kind            deploy-blocked | owner-action | info (required)
 *   --title           3 to 200 characters, one line (required)
 *   --body FILE       the issue's markdown (at most 20000 characters; shown as text)
 *   --release NAME    the release branch;  --commit SHA  7 to 40 hex characters
 *   --option TEXT     repeat, at most 10 (1 to 300 characters each)
 *   --recommendation TEXT   at most 2000 characters
 *   --dry-run         print the JSON that would be sent, send nothing
 *
 * The token: OPS_ISSUE_TOKEN from the environment or from ops/.env (gitignored;
 * KEY=value lines). The address: OPS_ISSUE_URL, default the production
 * project's function; https only (http only for localhost or 127.0.0.1). The token is sent only in the Authorization header and
 * never printed. Exit 0 when filed (prints "filed #<id>" or "already open
 * #<id>"), 1 on a refusal (prints the function's code and message), 2 on a
 * usage error.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DEFAULT_URL = "https://oegcdncigoicbfofmocl.supabase.co/functions/v1/ops-issue";

function usage(msg) { console.error("file-ops-issue: " + msg + "\n(see the header of tools/file-ops-issue.js)"); process.exit(2); }

function parse(argv) {
  const o = { options: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dry-run") { o.dry = true; continue; }
    const k = { "--kind": "kind", "--title": "title", "--body": "body", "--release": "release", "--commit": "commit", "--option": "option", "--recommendation": "recommendation" }[a];
    if (!k) usage("unknown argument " + a);
    const v = argv[++i];
    if (v === undefined) usage(a + " needs a value");
    if (k === "option") o.options.push(v); else o[k] = v;
  }
  return o;
}

// ops/.env as { KEY: value } (KEY=value lines; # comments; optional quotes).
function dotenv(file) {
  const out = {};
  let text = "";
  try { text = fs.readFileSync(file, "utf8"); } catch (_) { return out; }
  for (const line of text.split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
    if (!m || line.trim().startsWith("#")) continue;
    out[m[1]] = m[2].replace(/^(['"])(.*)\1$/, "$2");
  }
  return out;
}

function issueOf(o) {
  if (!["deploy-blocked", "owner-action", "info"].includes(o.kind)) usage("--kind must be deploy-blocked, owner-action or info");
  if (!o.title || o.title.trim().length < 3) usage("--title is required (3 to 200 characters)");
  const issue = { kind: o.kind, title: o.title };
  if (o.body) { try { issue.body_md = fs.readFileSync(path.resolve(o.body), "utf8"); } catch (e) { usage("can't read --body " + o.body); } }
  if (o.release) issue.release = o.release;
  if (o.commit) issue.commit = o.commit;
  if (o.options.length) issue.options = o.options;
  if (o.recommendation) issue.recommendation = o.recommendation;
  return issue;
}

async function main(argv, extraEnv) {
  const o = parse(argv);
  const issue = issueOf(o);
  if (o.dry) { console.log(JSON.stringify(issue, null, 2)); return 0; }
  const env = { ...dotenv(path.join(ROOT, "ops", ".env")), ...process.env, ...(extraEnv || {}) };
  const token = String(env.OPS_ISSUE_TOKEN || "");
  if (!token) usage("OPS_ISSUE_TOKEN isn't set (environment or ops/.env)");
  const url = String(env.OPS_ISSUE_URL || DEFAULT_URL);
  // The token goes only to an https address (or a local test server).
  let u;
  try { u = new URL(url); } catch (_) { usage("OPS_ISSUE_URL isn't a URL"); }
  if (u.protocol !== "https:" && !(u.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(u.hostname))) usage("OPS_ISSUE_URL must be https:// (http only for localhost)");
  let res;
  try {
    res = await fetch(url, { method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: JSON.stringify(issue) });
  } catch (e) { console.error("file-ops-issue: couldn't reach " + url + " (" + e.message + ")"); return 1; }
  const body = await res.json().catch(() => ({}));
  if (res.ok && body && body.id) { console.log((body.duplicate ? "already open #" : "filed #") + body.id); return 0; }
  const err = (body && body.error) || {};
  console.error("file-ops-issue: " + res.status + " " + (err.code || "error") + ": " + (err.message || ""));
  return 1;
}

if (require.main === module) main(process.argv.slice(2)).then((c) => process.exit(c));
module.exports = { main, parse, dotenv, issueOf };
