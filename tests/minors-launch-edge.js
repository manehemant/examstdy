#!/usr/bin/env node
/*
 * Tester probe (2026-11-19, minors-launch 217853c): the account function's
 * recovery-password with real-looking JWTs (tests/edge-jwt: the stand-in
 * resolves a JWT's sub; the signature is the hosted Auth server's job), and
 * run_retention()'s consent-record purge at its edges. Harness copied from
 * the developer's tests/family-pin-reset-edge-test.js; the switch-on
 * migration is included here (production state).
 *
 * (Developer's header follows.)
 * "Forgot PIN?" for the parent PIN and the r2 compliance fixes, through the
 * Edge Functions in Node against PGlite with every migration (the shipped
 * rules, minor accounts on; tests/edge stand-ins for Deno and supabase-js):
 *   - family pin-reset-password: the account password again (wrong: refused and
 *     logged; 5 tries an hour), a new PIN (never a child's), the lockout
 *     cleared, this session unlocked (and a child's practice here ended), the
 *     parent emailed;
 *   - family pin-reset-email / pin-reset-redeem: a one-time link to the
 *     parent's email (3 an hour), used once, 30 minutes; it unlocks only the
 *     parent's own session; a child in child mode can't finish either route
 *     without the password or the mailbox;
 *   - account change-password (r2 R1): a family parent only from an unlocked
 *     session, with the current password; refused from child mode;
 *   - account set-contacts (r2 R3): refused for a parent account;
 *   - daily-report: a child's report goes to the parent only, never to report
 *     contacts on the parent's account.
 *   node tests/family-pin-reset-edge-test.js   (PGlite: PGLITE_DIR, tests/node_modules or SATPREP_TOOLS)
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
require("node:module").register(pathToFileURL(path.join(__dirname, "edge-jwt", "hooks.mjs")).href);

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
  check(true, "every migration runs, 20261127000001_parent_pin_reset.sql among them");
  await db.exec("alter table auth.users add column if not exists raw_app_meta_data jsonb default '{}'::jsonb");
  await db.exec("update public.app_settings set minor_accounts = true");
  globalThis.__EDGE_DB = db;
  globalThis.__EDGE_PASSWORDS = {};
  for (const n of ["family", "account", "daily-report"]) { handlers.current = null; await import(pathToFileURL(path.join(FN, n, "index.ts")).href); handlers[n] = handlers.current; }
  check(["family", "account", "daily-report"].every(n => typeof handlers[n] === "function"), "the family, account and daily-report functions load");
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
  const sess = "uid:" + P;
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const jwt = (claims) => b64({ alg: "HS256", typ: "JWT" }) + "." + b64({ sub: P, role: "authenticated", session_id: "11111111-1111-4111-8111-111111111111", ...claims }) + ".sig";
  const now = Math.floor(Date.now() / 1000);
  const rp = async (claims, password = "reset-pass-123") => {
    const res = await handlers.account(new Request("https://proj.test/functions/v1/account", { method: "POST", headers: { "Content-Type": "application/json", Origin: "https://app.test", Authorization: "Bearer " + jwt(claims) }, body: JSON.stringify({ action: "recovery-password", password }) }));
    return { status: res.status, body: await res.json().catch(() => null) };
  };
  check((await q1("select public.minor_accounts_enabled() v")).v === true, "the switch-on migration ran: minor accounts on (production state)");
  const cases = [
    ["no amr", {}, 403],
    ["amr password, just now", { amr: [{ method: "password", timestamp: now - 10 }] }, 403],
    ["amr otp (magic link), just now", { amr: [{ method: "otp", timestamp: now - 10 }] }, 403],
    ["amr recovery, 61 minutes ago", { amr: [{ method: "recovery", timestamp: now - 3660 }] }, 403],
    ["amr recovery without a timestamp", { amr: [{ method: "recovery" }] }, 403],
    ["amr as strings ['recovery']", { amr: ["recovery"] }, 403],
    ["amr recovery as a string timestamp", { amr: [{ method: "recovery", timestamp: String(now - 10) }] }, 403],
  ];
  for (const [name, claims, want] of cases) {
    const r = await rp(claims);
    check(r.status === want && globalThis.__EDGE_PASSWORDS["parent@example.com"] === "parent-pass-1", "recovery-password refused: " + name, r);
  }
  let r = await rp({ amr: [{ method: "recovery", timestamp: now - 600 }] }, "short");
  check(r.status === 400, "recovery-password: a short password refused (recovery 10 minutes ago)", r);
  r = await rp({ amr: [{ method: "password", timestamp: now - 7200 }, { method: "recovery", timestamp: now - 600 }] });
  check(r.status === 200 && globalThis.__EDGE_PASSWORDS["parent@example.com"] === "reset-pass-123", "recovery-password accepted: amr recovery 10 minutes ago (with an older password entry too)", r);
  r = await rp({ amr: [{ method: "recovery", timestamp: now + 86400 }] }, "future-pass-123");
  console.log("  info amr recovery timestamped a day in the future -> " + r.status + " (only a forged token could carry it; the hosted Auth server signs amr)");
  // Child mode on this session doesn't matter for a recovery session (the link proved the mailbox):
  const S2 = await mk("adult2@example.com", { birth_year: Y - 30, country: "IN" });
  globalThis.__EDGE_PASSWORDS["adult2@example.com"] = "adult-pass-2";
  const res2 = await handlers.account(new Request("https://proj.test/functions/v1/account", { method: "POST", headers: { "Content-Type": "application/json", Origin: "https://app.test", Authorization: "Bearer " + b64({ alg: "HS256" }) + "." + b64({ sub: S2, amr: [{ method: "recovery", timestamp: now - 60 }] }) + ".sig" }, body: JSON.stringify({ action: "recovery-password", password: "adult-new-123" }) }));
  check(res2.status === 200 && globalThis.__EDGE_PASSWORDS["adult2@example.com"] === "adult-new-123", "recovery-password also works for an adult student (any account's reset link)", res2.status);

  // ── run_retention(): consent records, 3 years after deletion or withdrawal (deleted first) ──
  await db.query(`insert into public.consent_records (subject_hash, country, age_band, method, notice_version, share_allowed, deleted_at, withdrawn_at) values
    ('t-del-3y1d', 'IN', '13-17', 'email_plus', '2026-12-a', false, now() - interval '3 years 1 day', null),
    ('t-del-2y364d', 'IN', '13-17', 'email_plus', '2026-12-a', false, now() - interval '3 years' + interval '1 day', null),
    ('t-wd-3y1d', 'IN', '13-17', 'email_plus', '2026-12-a', false, null, now() - interval '3 years 1 day'),
    ('t-wd-4y-del-1y', 'IN', '13-17', 'email_plus', '2026-12-a', false, now() - interval '1 year', now() - interval '4 years'),
    ('t-live-old', 'IN', '13-17', 'email_plus', '2026-12-a', false, null, null)`);
  await db.query("update public.consent_records set given_at = now() - interval '10 years' where subject_hash = 't-live-old'").catch(() => null);
  const ret = (await q1("select public.run_retention() r")).r;
  const left = (await db.query("select subject_hash from public.consent_records where subject_hash like 't-%' order by 1")).rows.map(x => x.subject_hash);
  check(JSON.stringify(left) === JSON.stringify(["t-del-2y364d", "t-live-old", "t-wd-4y-del-1y"]),
    "run_retention: deletes only records 3+ years after deletion/withdrawal (deletion date first); a live record given 10 years ago stays", { ret: ret.consent_records, left });
  const cron = await db.query("select jobname, command from cron.job where command ilike '%run_retention%'").then(x => x.rows).catch(e => e.message);
  console.log("  info pg_cron jobs calling run_retention: " + JSON.stringify(cron));

  // ── A parent who signed up but never set a parent PIN (no child yet): can they still delete their account? ──
  const P0 = await mk("nopin-parent@example.com", { birth_year: Y - 38, country: "IN", account_role: "parent", timezone: "UTC" });
  const role0 = (await q1("select role from public.profiles where id = $1", [P0])).role;
  const del0 = await post("account", { action: "delete-account" }, P0);
  const gone0 = !(await q1("select 1 x from auth.users where id = $1", [P0]));
  console.log("  info parent with no PIN (role " + role0 + "): delete-account -> " + del0.status + " " + JSON.stringify(del0.body) + "; account gone: " + gone0);
  check(role0 === "parent" && del0.status === 200 && gone0, "a parent with no parent PIN yet can delete their own account (right to erasure)", del0);
  const P1 = await mk("nopin-parent2@example.com", { birth_year: Y - 38, country: "IN", account_role: "parent", timezone: "UTC" });
  const cp0 = await post("account", { action: "change-password", password: "new-pass-123", current: "x" }, P1);
  console.log("  info parent with no PIN: change-password -> " + cp0.status + " " + JSON.stringify(cp0.body && cp0.body.error));

  process.exit(summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
