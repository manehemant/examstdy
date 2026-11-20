#!/usr/bin/env node
/*
 * The "ops-issue" Edge Function (the deployer's issues for the Deploys tab;
 * 20261201000001_ops_issues.sql) in Node against PGlite with every migration
 * (tests/edge stand-ins for Deno and supabase-js):
 *   - 503 while OPS_ISSUE_TOKEN isn't set (or is shorter than 32 characters);
 *   - the token: missing, wrong, a prefix, the token with a suffix: 401; after
 *     20 wrong ones in a minute every call is 429 until the minute is over;
 *   - only POST; a body over 64 KB is 413 (Content-Length or the text); not a
 *     JSON object: 400; the database's validation answers 400 with its reason;
 *   - filed: 201 { id, duplicate: false }, the row as sent (markup kept as
 *     text), unknown fields dropped; the same open issue: 200 with its id;
 *   - the database's rate limit (20 an hour) answers 429.
 *   node tests/ops-issue-edge-test.js   (PGlite: PGLITE_DIR, tests/node_modules or SATPREP_TOOLS)
 */
const path = require("path");
const fs = require("fs");
const { spawnSync } = require("child_process");

if (!process.execArgv.includes("--experimental-strip-types")) {
  const r = spawnSync(process.execPath, ["--experimental-strip-types", "--no-warnings", __filename, ...process.argv.slice(2)], { stdio: "inherit" });
  process.exit(r.status === null ? 1 : r.status);
}

const { check, summary, pgliteDir } = require("./lib");
const { pathToFileURL } = require("url");
require("node:module").register(pathToFileURL(path.join(__dirname, "edge", "hooks.mjs")).href);

const ROOT = path.resolve(__dirname, "..");
const STUBS = /const STUBS = `([\s\S]*?)`;/.exec(fs.readFileSync(path.join(__dirname, "phase4c-sql-test.js"), "utf8"))[1];
const TOKEN = "t".repeat(20) + "-ops-issue-test-token-0123456789";
const ENV = { SITE_URL: "https://app.test/", SUPABASE_URL: "https://proj.test", SUPABASE_SERVICE_ROLE_KEY: "service", OPS_ISSUE_TOKEN: "" };
let handler = null;
globalThis.Deno = { env: { get: (k) => ENV[k] }, serve: (h) => { handler = h; } };
globalThis.fetch = async (url) => { throw new Error("unexpected fetch " + url); };

(async () => {
  let PGlite, pgcrypto;
  try {
    ({ PGlite } = await import(pathToFileURL(path.join(pgliteDir(), "dist", "index.js")).href));
    ({ pgcrypto } = await import(pathToFileURL(path.join(pgliteDir(), "dist", "contrib", "pgcrypto.js")).href));
  } catch (e) {
    console.log("PGlite not found. Install it: cd tests && npm i --no-save @electric-sql/pglite");
    process.exit(2);
  }
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(STUBS);
  await db.exec("alter table auth.users add column if not exists raw_app_meta_data jsonb default '{}'::jsonb");
  for (const f of fs.readdirSync(path.join(ROOT, "supabase", "migrations")).filter(f => f.endsWith(".sql") && !/_switch_on_/.test(f)).sort()) {
    try { await db.exec(fs.readFileSync(path.join(ROOT, "supabase", "migrations", f), "utf8").replace(/create extension if not exists (pg_cron|pg_net)[^;]*;/g, "")); }
    catch (e) { check(false, "migration runs: " + f, e.message); process.exit(summary() ? 1 : 0); }
  }
  globalThis.__EDGE_DB = db;
  await import(pathToFileURL(path.join(ROOT, "supabase", "functions", "ops-issue", "index.ts")).href);
  check(typeof handler === "function", "the ops-issue function loads");
  const call = async (body, { token = TOKEN, method = "POST", headers = {} } = {}) => {
    const text = typeof body === "string" ? body : JSON.stringify(body);
    const res = await handler(new Request("https://proj.test/functions/v1/ops-issue", { method, headers: { "Content-Type": "application/json", ...(token == null ? {} : { Authorization: "Bearer " + token }), ...headers }, body: method === "POST" ? text : undefined }));
    return { status: res.status, body: await res.json().catch(() => null) };
  };
  const ISSUE = { kind: "deploy-blocked", release: "minors-launch", commit: "6dc6c04", title: "Tester FAIL on minors-launch", body_md: "## Why\n<script>alert(1)</script>", options: ["Fix and re-run", "Hold the switch"], recommendation: "Fix and re-run.", extra: "dropped" };

  // ── Not configured ──
  let r = await call(ISSUE);
  ENV.OPS_ISSUE_TOKEN = "short";
  const r2 = await call(ISSUE, { token: "short" });
  check(r.status === 503 && r2.status === 503, "503 while OPS_ISSUE_TOKEN isn't set or is under 32 characters", [r, r2]);
  ENV.OPS_ISSUE_TOKEN = TOKEN;

  // ── The token ──
  const bad = [await call(ISSUE, { token: null }), await call(ISSUE, { token: "" }), await call(ISSUE, { token: "x".repeat(52) }),
    await call(ISSUE, { token: TOKEN.slice(0, -1) }), await call(ISSUE, { token: TOKEN + "x" })];
  check(bad.every(x => x.status === 401), "401 for no token, an empty one, a wrong one, a prefix and the token with a suffix", bad.map(x => x.status));
  check(Number((await db.query("select count(*) n from public.ops_issues")).rows[0].n) === 0, "nothing filed by a wrong token");

  // ── Requests ──
  r = await call(ISSUE, { method: "GET" });
  check(r.status === 405, "only POST", r.status);
  r = await call({ ...ISSUE, body_md: "x".repeat(70000) });
  check(r.status === 413, "a body over 64 KB: 413", r);
  r = await call("[1,2]");
  const r3 = await call("not json");
  check(r.status === 400 && r3.status === 400, "not a JSON object: 400", [r, r3]);
  r = await call({ kind: "panic", title: "abc" });
  const r4 = await call({ kind: "info", title: "ab" });
  const r5 = await call({ kind: "info", title: "abc", options: ["x".repeat(301)] });
  check([r, r4, r5].every(x => x.status === 400 && /invalid/.test(x.body.error.message)), "the database's validation: 400 with its reason", [r.body, r4.body, r5.body]);

  // ── Filed ──
  r = await call(ISSUE);
  const row = (await db.query("select * from public.ops_issues where id = $1", [r.body && r.body.id])).rows[0];
  check(r.status === 201 && r.body.duplicate === false && row && row.kind === "deploy-blocked" && row.commit === "6dc6c04" && row.body_md === ISSUE.body_md && row.options.length === 2 && row.status === "open",
    "201: filed as sent (the body kept as text, markup and all), open", { status: r.status, row: row && { kind: row.kind, commit: row.commit, status: row.status } });
  r = await call({ ...ISSUE, body_md: "again" });
  check(r.status === 200 && r.body.duplicate === true && r.body.id === row.id, "the same open issue again: 200 with its id", r);

  // ── Rate limit (the database's: 20 an hour) ──
  const got = [];
  for (let i = 0; i < 21; i++) got.push((await call({ kind: "info", title: "Burst " + i })).status);
  check(got.filter(s => s === 201).length === 19 && got.slice(-2).every(s => s === 429), "the database's rate limit: 20 issues an hour, then 429", got);

  // ── tools/file-ops-issue.js (the deployer's command) against the function ──
  await db.exec("delete from public.ops_issues");
  const tool = require(path.join(ROOT, "tools", "file-ops-issue.js"));
  const bodyFile = path.join(require("os").tmpdir(), "ops-issue-test-" + process.pid + ".md");
  fs.writeFileSync(bodyFile, "## Blocked\n<b>as text</b>\n");
  const URL_ = "https://proj.test/functions/v1/ops-issue";
  const sentAuth = [];
  globalThis.fetch = async (url, init) => { if (String(url) !== URL_) throw new Error("unexpected fetch " + url); sentAuth.push(init.headers.Authorization); return handler(new Request(url, init)); };
  const logs = [];
  const origLog = console.log, origErr = console.error;
  console.log = (m) => logs.push(String(m)); console.error = (m) => logs.push(String(m));
  let codes;
  try {
    codes = [await tool.main(["--kind", "deploy-blocked", "--release", "minors-launch", "--commit", "6dc6c04", "--title", "Tester FAIL", "--body", bodyFile, "--option", "Fix", "--option", "Hold", "--recommendation", "Fix."], { OPS_ISSUE_TOKEN: TOKEN, OPS_ISSUE_URL: URL_ }),
      await tool.main(["--kind", "deploy-blocked", "--release", "minors-launch", "--commit", "6dc6c04", "--title", "Tester FAIL"], { OPS_ISSUE_TOKEN: TOKEN, OPS_ISSUE_URL: URL_ }),
      await tool.main(["--kind", "info", "--title", "Wrong token"], { OPS_ISSUE_TOKEN: "w".repeat(40), OPS_ISSUE_URL: URL_ })];
  } finally { console.log = origLog; console.error = origErr; fs.unlinkSync(bodyFile); }
  const filed = (await db.query("select kind, release, commit, title, body_md, options, recommendation from public.ops_issues")).rows;
  check(codes.join() === "0,0,1" && /^filed #\d+$/.test(logs[0]) && /^already open #\d+$/.test(logs[1]) && /401 unauthorized/.test(logs[2]) && filed.length === 1 && filed[0].body_md === "## Blocked\n<b>as text</b>\n" && filed[0].options.join() === "Fix,Hold" && filed[0].recommendation === "Fix.",
    "tools/file-ops-issue.js files through the function (body from the file, options, recommendation), says when it was already open, exits 1 on a wrong token", { codes, logs, filed });
  check(sentAuth.every(a => /^Bearer /.test(a)) && !logs.some(l => l.includes(TOKEN)), "the tool sends the token only in the Authorization header and never prints it");
  const dry = spawnSync(process.execPath, [path.join(ROOT, "tools", "file-ops-issue.js"), "--kind", "info", "--title", "Dry run", "--dry-run"], { encoding: "utf8", env: { PATH: process.env.PATH } });
  const badKind = spawnSync(process.execPath, [path.join(ROOT, "tools", "file-ops-issue.js"), "--kind", "panic", "--title", "x"], { encoding: "utf8", env: { PATH: process.env.PATH } });
  const plain = spawnSync(process.execPath, [path.join(ROOT, "tools", "file-ops-issue.js"), "--kind", "info", "--title", "Plain http"], { encoding: "utf8", env: { PATH: process.env.PATH, OPS_ISSUE_TOKEN: TOKEN, OPS_ISSUE_URL: "http://example.org/functions/v1/ops-issue" } });
  check(plain.status === 2 && /must be https/.test(plain.stderr) && !plain.stderr.includes(TOKEN), "the tool refuses a non-https OPS_ISSUE_URL (http only for localhost) before sending anything", [plain.status, plain.stderr]);
  check(dry.status === 0 && JSON.parse(dry.stdout).title === "Dry run" && badKind.status === 2, "the tool: --dry-run prints the JSON; a bad --kind is a usage error (exit 2)", [dry.status, badKind.status, badKind.stderr]);
  globalThis.fetch = async (url) => { throw new Error("unexpected fetch " + url); };

  // ── Wrong tokens: 20 a minute, then 429 for wrong tokens; the right token still works ──
  for (let i = 0; i < 25; i++) await call(ISSUE, { token: "wrong-" + i });
  const wrongAfter = await call(ISSUE, { token: "wrong-again" });
  await db.exec("delete from public.ops_issues");
  r = await call({ kind: "info", title: "After guessing" });
  check(wrongAfter.status === 429 && /wrong tokens/i.test(wrongAfter.body.error.message) && r.status === 201, "after 20 wrong tokens in a minute, wrong tokens get 429 but the right token still files (201)", [wrongAfter.status, r.status]);

  process.exit(summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
