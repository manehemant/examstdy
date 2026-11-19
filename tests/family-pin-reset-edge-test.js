#!/usr/bin/env node
/*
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
  for (const f of fs.readdirSync(path.join(ROOT, "supabase", "migrations")).filter(f => f.endsWith(".sql") && !/_switch_on_/.test(f)).sort()) {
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
  // The parent sets their PIN (unlocks) and adds Asha.
  await db.query("insert into public.family_pins (parent_id, pin_hash) values ($1, extensions.crypt('3691', extensions.gen_salt('bf', 4)))", [P]);
  await db.query("insert into public.family_sessions (parent_id, session_key, unlocked_until) values ($1, $2, now() + interval '1 hour')", [P, sess]);
  const add = await post("family", { action: "add-child", name: "Asha", exams: ["neet"], pin: "4826", notice_version: NOTICE, report: "daily", age_band: "13-17" }, P);
  const asha = add.body && add.body.child;
  check(add.status === 200 && !!asha, "setup: Asha added through the family function", add);
  // Asha practises: the session is in child mode.
  await db.query("update public.family_sessions set unlocked_until = null, active_child = $2 where parent_id = $1", [P, asha.id]);
  const state = async () => q1("select unlocked_until > now() as unlocked, active_child from public.family_sessions where parent_id = $1 and session_key = $2", [P, sess]);

  // ── R1: password change ──
  let r = await post("account", { action: "change-password", password: "child-chose-1", current: "parent-pass-1" }, P);
  check(r.status === 403 && r.body.error.code === "parent-locked" && globalThis.__EDGE_PASSWORDS["parent@example.com"] === "parent-pass-1", "R1: from child mode the parent's password can't be changed, even with the current password", r);
  r = await post("account", { action: "change-password", password: "new-adult-pass" }, S);
  check(r.status === 403 && r.body.error.code === "use-reset-link", "R1: an adult student's password changes only through the reset link (Supabase Auth)", r);

  r = await post("account", { action: "recovery-password", password: "child-chose-1" }, P);
  check(r.status === 403 && r.body.error.code === "use-reset-link", "recovery-password: refused for a session that no password-reset link opened (no recent 'recovery' in the JWT's amr)", r);

  // ── R3: contacts ──
  r = await post("account", { action: "set-contacts", emails: ["tutor@example.com"] }, P);
  check(r.status === 403 && !(await q1("select 1 x from public.parent_contacts where user_id = $1", [P])), "R3: a parent account can't add report contacts (child mode or not)", r);

  // ── "Forgot PIN?" (a): the account password ──
  const before = mails.length;
  r = await post("family", { action: "pin-reset-password", password: "guess-1", pin: "1357" }, P);
  check(r.status === 401 && r.body.error.code === "invalid-credentials", "PIN reset (a): a wrong password is refused (a child without the password can't finish it)", r);
  check((await q1("select count(*)::int n from public.parent_pin_reset_log where parent_id = $1 and outcome = 'wrong-password'", [P])).n === 1, "PIN reset (a): the try is logged");
  check((await state()).active_child === asha.id, "PIN reset (a): a wrong password leaves child mode on");
  r = await post("family", { action: "pin-reset-password", password: "parent-pass-1", pin: "4826" }, P);
  check(r.status === 400 && /children's PINs/.test(r.body.error.message), "PIN reset: the new parent PIN can't be a child's PIN", r);
  // Lock the parent PIN first, then reset: the lockout is cleared.
  await db.query("update public.family_pins set failed_attempts = 5, locked_until = now() + interval '15 minutes' where parent_id = $1", [P]);
  r = await post("family", { action: "pin-reset-password", password: "parent-pass-1", pin: "1357" }, P);
  const fp = await q1("select failed_attempts, locked_until, extensions.crypt('1357', pin_hash) = pin_hash as ok from public.family_pins where parent_id = $1", [P]);
  const st = await state();
  check(r.status === 200 && fp.ok && fp.failed_attempts === 0 && fp.locked_until === null, "PIN reset (a): the right password sets the new parent PIN and clears its lockout", { r, fp });
  check(st.unlocked === true && st.active_child === null, "PIN reset (a): this session is unlocked on the server, and the child's practice here has ended", st);
  check(mails.slice(before).some(m => m.to === "parent@example.com" && /parent PIN was changed/.test(m.subject) && !/verif(ied|iable)/i.test(m.text)), "PIN reset: the parent is emailed after the change");
  for (let i = 0; i < 4; i++) await post("family", { action: "pin-reset-password", password: "guess-" + i, pin: "2468" }, P);
  r = await post("family", { action: "pin-reset-password", password: "parent-pass-1", pin: "2468" }, P);
  check(r.status === 429 && r.body.error.code === "rate-limited", "PIN reset (a): 5 tries an hour, then refused even with the right password", r);
  r = await post("account", { action: "change-password", password: "new-parent-pass-1", current: "wrong" }, P);
  check(r.status === 401, "R1: unlocked, a wrong current password is still refused", r);
  r = await post("account", { action: "change-password", password: "new-parent-pass-1", current: "parent-pass-1" }, P);
  check(r.status === 200 && globalThis.__EDGE_PASSWORDS["parent@example.com"] === "new-parent-pass-1", "R1: unlocked and with the current password, the parent's password changes", r);

  // ── "Forgot PIN?" (b): the emailed link ──
  await db.query("update public.family_sessions set unlocked_until = null, active_child = $2 where parent_id = $1", [P, asha.id]);
  const m0 = mails.length;
  r = await post("family", { action: "pin-reset-email" }, P);
  const linkMail = mails.slice(m0).find(m => m.to === "parent@example.com" && /new parent PIN/.test(m.subject));
  const token = linkMail && (/#pinreset=([0-9a-f]{96})/.exec(linkMail.text) || [])[1];
  check(r.status === 200 && !!token && !!(await q1("select 1 x from public.parent_pin_reset_tokens where parent_id = $1 and used_at is null", [P])) && !(await q1("select 1 x from public.parent_pin_reset_tokens where token_hash = $1", [token])),
    "PIN reset (b): a one-time link goes to the parent's email (the token in the fragment; only its SHA-256 is stored)");
  r = await post("family", { action: "pin-reset-redeem", token: "f".repeat(96), pin: "8642" }, P);
  check(r.status === 400 && r.body.error.code === "link-expired", "PIN reset (b): a made-up token doesn't work (a child without the mailbox can't finish it)", r);
  check((await state()).active_child === asha.id, "PIN reset (b): child mode stays on meanwhile");
  r = await post("family", { action: "pin-reset-redeem", token, pin: "4826" }, P);
  check(r.status === 400 && /children's PINs/.test(r.body.error.message), "PIN reset (b): a child's PIN is refused, and the link stays usable", r);
  r = await post("family", { action: "pin-reset-redeem", token, pin: "8642" }, P);
  const st2 = await state();
  check(r.status === 200 && r.body.signedIn === true && st2.unlocked === true && st2.active_child === null && (await q1("select extensions.crypt('8642', pin_hash) = pin_hash as ok from public.family_pins where parent_id = $1", [P])).ok,
    "PIN reset (b): the link sets the new PIN and unlocks the parent's session (ending child mode)", { r, st2 });
  r = await post("family", { action: "pin-reset-redeem", token, pin: "9753" }, P);
  check(r.status === 400 && r.body.error.code === "link-expired", "PIN reset (b): the link works once", r);
  // Opened without being signed in: the PIN is set, no session unlocked.
  await post("family", { action: "pin-reset-email" }, P);
  const t2 = (/#pinreset=([0-9a-f]{96})/.exec(mails[mails.length - 1].text) || [])[1];
  await db.query("update public.family_sessions set unlocked_until = null where parent_id = $1", [P]);
  r = await post("family", { action: "pin-reset-redeem", token: t2, pin: "9753" }, null);
  check(r.status === 200 && r.body.signedIn === false && (await state()).unlocked !== true, "PIN reset (b): opened while signed out, the PIN is set and no session is unlocked", r);
  await post("family", { action: "pin-reset-email" }, P);
  const t3 = (/#pinreset=([0-9a-f]{96})/.exec(mails[mails.length - 1].text) || [])[1];
  await db.query("update public.parent_pin_reset_tokens set expires_at = now() - interval '1 minute' where parent_id = $1", [P]);
  r = await post("family", { action: "pin-reset-redeem", token: t3, pin: "7531" }, P);
  check(r.status === 400 && r.body.error.code === "link-expired", "PIN reset (b): after 30 minutes the link stops working", r);
  r = await post("family", { action: "pin-reset-email" }, P);
  check(r.status === 429, "PIN reset (b): 3 links an hour", r);
  r = await post("family", { action: "pin-reset-password", password: "x", pin: "2468" }, S);
  check(r.status === 429 || r.status === 403, "PIN reset: not for an adult student's account", r);

  // ── daily-report: a child's data goes to the parent only ──
  await db.query("insert into public.parent_contacts (user_id, email, confirmed_at) values ($1, 'tutor-on-parent@example.com', now())", [P]);
  const days = {}; for (let i = -3; i <= 1; i++) days[new Date(Date.now() + i * 86400000).toISOString().slice(0, 10)] = { q: 5, c: 3, secs: 600, rw: [2, 1], math: [3, 2], est: { rw: 400, math: 420 } };
  await db.query("insert into public.progress (user_id, key, value) values ($1, '_digest', $2)", [asha.user_id, JSON.stringify({ v: 1, test: { key: "psat89", name: "PSAT 8/9", min: 120, max: 720 }, days })]);
  const m1 = mails.length;
  r = await post("daily-report", {}, null, "?force=1");
  const sent = mails.slice(m1);
  check(r.status === 200 && sent.some(m => m.to === "parent@example.com" && /Asha/.test(m.subject + m.text)) && !sent.some(m => m.to === "tutor-on-parent@example.com"),
    "daily-report: Asha's report goes to her parent; a report contact on the parent's account gets nothing", { status: r.status, to: sent.map(m => m.to + ": " + m.subject) });

  process.exit(summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
