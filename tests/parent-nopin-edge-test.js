#!/usr/bin/env node
/*
 * Tester B1 (minors-launch, 2026-11-19; 20261129000002_parent_no_pin_account.sql):
 * a parent with no parent PIN and no children yet counts as unlocked for their
 * OWN account actions only, through the Edge Functions in Node against PGlite
 * (every migration, minor accounts on; tests/edge stand-ins):
 *   - no PIN, no child: delete-account, change-password (then the current
 *     password is checked) and payments cancel pass the family lock; adding a
 *     child still needs the parent PIN; parent_unlocked_for() (child actions,
 *     progress_read_children) stays false; family_session_state() says
 *     account_unlocked but not unlocked;
 *   - once a PIN exists: the lock applies again (403 parent-locked for the
 *     same actions from a locked session; unlocked, they pass); a parent in
 *     child mode is locked; parent_account_unlocked_for() is the service
 *     role's only.
 *   node tests/parent-nopin-edge-test.js   (PGlite: PGLITE_DIR, tests/node_modules or SATPREP_TOOLS)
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
const FN = path.join(ROOT, "supabase", "functions");
const STUBS = /const STUBS = `([\s\S]*?)`;/.exec(fs.readFileSync(path.join(__dirname, "phase4c-sql-test.js"), "utf8"))[1];
globalThis.CONSENT = require(path.join(ROOT, "consent.js"));
const NOTICE = globalThis.CONSENT.CONSENT_NOTICE_VERSION;
const ENV = { SITE_URL: "https://app.test/", SITE_ORIGINS: "https://app.test", SUPABASE_URL: "https://proj.test", SUPABASE_SERVICE_ROLE_KEY: "service", SUPABASE_ANON_KEY: "anon",
  RESEND_API_KEY: "re_test", EMAIL_FROM: "App <reports@mail.test>", CRON_SECRET: "cron-secret", TOKEN_SECRET: "token-secret-test", RAZORPAY_KEY_ID: "", RAZORPAY_KEY_SECRET: "" };
const handlers = {};
globalThis.Deno = { env: { get: (k) => ENV[k] }, serve: (h) => { handlers.current = h; } };
const mails = [];
globalThis.fetch = async (url, init = {}) => {
  if (String(url) === "https://api.resend.com/emails") { const b = JSON.parse(init.body); mails.push({ to: b.to[0], subject: b.subject, text: b.text }); return new Response(JSON.stringify({ id: "em" }), { status: 200 }); }
  throw new Error("unexpected fetch " + url);
};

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
  for (const f of fs.readdirSync(path.join(ROOT, "supabase", "migrations")).filter(f => f.endsWith(".sql")).sort()) {
    try { await db.exec(fs.readFileSync(path.join(ROOT, "supabase", "migrations", f), "utf8").replace(/create extension if not exists (pg_cron|pg_net)[^;]*;/g, "")); }
    catch (e) { check(false, "migration runs: " + f, e.message); process.exit(summary() ? 1 : 0); }
  }
  check(true, "every migration runs, 20261129000002_parent_no_pin_account.sql among them");
  await db.exec("alter table auth.users add column if not exists raw_app_meta_data jsonb default '{}'::jsonb");
  await db.exec("update public.app_settings set minor_accounts = true");
  globalThis.__EDGE_DB = db;
  globalThis.__EDGE_PASSWORDS = {};
  for (const n of ["family", "account", "payments"]) { handlers.current = null; await import(pathToFileURL(path.join(FN, n, "index.ts")).href); handlers[n] = handlers.current; }
  check(["family", "account", "payments"].every(n => typeof handlers[n] === "function"), "the family, account and payments functions load");
  const post = async (name, body, uid, query = "") => {
    const res = await handlers[name](new Request("https://proj.test/functions/v1/" + name + query, { method: "POST", headers: { "Content-Type": "application/json", Origin: "https://app.test", ...(uid ? { Authorization: "Bearer " + uid } : {}), ...(name === "daily-report" ? { "x-cron-secret": ENV.CRON_SECRET } : {}) }, body: JSON.stringify(body || {}) }));
    return { status: res.status, body: await res.json().catch(() => null) };
  };
  const q1 = async (sql, p) => (await db.query(sql, p)).rows[0];
  const Y = new Date().getFullYear();
  const mk = async (email, meta) => (await db.query("insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id", [email, JSON.stringify(meta)])).rows[0].id;
  const P = await mk("parent@example.com", { birth_year: Y - 40, country: "IN", account_role: "parent", timezone: "UTC" });
  globalThis.__EDGE_PASSWORDS["parent@example.com"] = "parent-pass-1";
  const S = await mk("adult@example.com", { birth_year: Y - 30, country: "IN" });
  globalThis.__EDGE_PASSWORDS["adult@example.com"] = "adult-pass-1";
  const sess = (id) => "uid:" + id;
  const locked = (r) => r.status === 403 && r.body && r.body.error && r.body.error.code === "parent-locked";
  const acct = (id) => q1("select public.parent_account_unlocked_for($1, $2) a, public.parent_unlocked_for($1, $2) s", [id, sess(id)]);
  const state = async (id) => { await db.exec(`select set_config('request.jwt.claim.sub', '${id}', false)`); try { return (await q1("select public.family_session_state() r")).r; } finally { await db.exec("select set_config('request.jwt.claim.sub', '', false)"); } };

  // ── No PIN, no child ──
  check((await q1("select role from public.profiles where id = $1", [P])).role === "parent" && !(await q1("select 1 x from public.family_pins where parent_id = $1", [P])), "setup: a parent with no parent PIN and no child");
  const a0 = await acct(P);
  check(a0.a === true && a0.s === false, "no PIN, no child: parent_account_unlocked_for true, parent_unlocked_for (child actions) still false", a0);
  const st0 = await state(P);
  check(st0.account_unlocked === true && st0.unlocked === false, "family_session_state: account_unlocked, not unlocked", st0);
  let r = await post("account", { action: "change-password", password: "new-pass-123", current: "wrong" }, P);
  check(r.status === 401, "no PIN: change-password passes the lock (then a wrong current password is refused)", r);
  r = await post("account", { action: "change-password", password: "new-pass-123", current: "parent-pass-1" }, P);
  check(r.status === 200 && globalThis.__EDGE_PASSWORDS["parent@example.com"] === "new-pass-123", "no PIN: change-password with the current password works", r);
  r = await post("payments", { action: "cancel", subscription: "sub_none" }, P);
  check(!locked(r), "no PIN: payments cancel passes the lock (refused later, for its own reasons)", r);
  r = await post("payments", { action: "create-order", plan: "x" }, P);
  check(locked(r), "no PIN: buying (create-order) still needs the unlock", r);
  r = await post("family", { action: "add-child", name: "Asha", pin: "4826", notice_version: NOTICE, age_band: "13-17" }, P);
  check(r.status === 403 || r.status === 400, "no PIN: adding a child is still refused without the parent PIN", r);
  const anonCall = await db.exec("set role authenticated").then(() => db.query("select public.parent_account_unlocked_for($1, $2)", [P, sess(P)])).then(() => "ran", e => e.message).finally(() => db.exec("reset role"));
  check(/permission denied/.test(anonCall), "parent_account_unlocked_for: the service role's only", anonCall);
  r = await post("account", { action: "delete-account" }, P);
  check(r.status === 200 && !(await q1("select 1 x from auth.users where id = $1", [P])), "no PIN: delete-account works (the account is gone)", r);

  // ── A PIN exists: the lock applies ──
  const Q = await mk("pin-parent@example.com", { birth_year: Y - 41, country: "IN", account_role: "parent", timezone: "UTC" });
  globalThis.__EDGE_PASSWORDS["pin-parent@example.com"] = "pin-pass-1";
  await db.query("insert into public.family_pins (parent_id, pin_hash) values ($1, extensions.crypt('5931', extensions.gen_salt('bf', 4)))", [Q]);
  const a1 = await acct(Q);
  check(a1.a === false && a1.s === false, "PIN set, session locked: not unlocked for account actions either", a1);
  check((await state(Q)).account_unlocked === false, "family_session_state: account_unlocked false once a PIN exists");
  const lockedCalls = [await post("account", { action: "delete-account" }, Q), await post("account", { action: "change-password", password: "new-pass-123", current: "pin-pass-1" }, Q),
    await post("payments", { action: "cancel", subscription: "sub_none" }, Q)];
  check(lockedCalls.every(locked) && !!(await q1("select 1 x from auth.users where id = $1", [Q])), "PIN set, locked: delete-account, change-password and cancel get 403 parent-locked; the account stays", lockedCalls.map(x => x.status));
  await db.query("select public.family_session_set($1, $2, true, null)", [Q, sess(Q)]);
  r = await post("account", { action: "change-password", password: "new-pass-123", current: "pin-pass-1" }, Q);
  check(r.status === 200, "PIN set, unlocked with it: change-password works", r);
  // A child and child mode: locked for everything.
  // (The child's auth user and profile written directly, with triggers off, as add_family_child() would leave them.)
  await db.exec("set session_replication_role = replica");
  const kidUser = await mk("kid@example.invalid", {}).catch(() => null);
  const kid = kidUser ? await q1("insert into public.child_profiles (parent_id, user_id, display_name, pin_hash, consent_notice_version, birth_year) values ($1, $2, 'Asha', extensions.crypt('4826', extensions.gen_salt('bf', 4)), $3, $4) returning id", [Q, kidUser, NOTICE, Y - 15]).catch(e => ({ err: e.message })) : null;
  await db.exec("set session_replication_role = origin");
  if (kid && kid.id) {
    await db.query("select public.family_session_set($1, $2, false, $3)", [Q, sess(Q), kid.id]);
    r = await post("account", { action: "delete-account" }, Q);
    check(locked(r) && (await acct(Q)).a === false, "child mode on this session: delete-account refused (parent-locked)", r);
  } else check(false, "setup: a child row for the child-mode case", kid);
  // Children but no PIN (a state the pages can't reach): still locked.
  if (kid && kid.id) {
    await db.query("delete from public.family_pins where parent_id = $1", [Q]);
    await db.query("select public.family_session_set($1, $2, false, null)", [Q, sess(Q)]);
    check((await acct(Q)).a === false, "children but no PIN: not unlocked (the exception is only for a parent with no child)");
  }

  process.exit(summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
