#!/usr/bin/env node
/*
 * Tester probe, round 3 (2026-11-19, minors-picker a9e7fc2): extra angles on
 * "Forgot PIN?" through the real Edge Functions (harness copied from the
 * developer's tests/family-pin-reset-edge-test.js): parallel password guesses
 * against the 5-an-hour limit, a newer link cancelling an older one, the old
 * PIN after a reset, a link redeemed by another parent's session, a Google-only
 * parent on route (a), and console-style calls from child mode.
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

  const sql = async (s, p) => { try { return (await db.query(s, p)).rows; } catch (e) { return { error: e.message }; } };
  const asAuth = async (uid, s, p) => { await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${uid}', false);`); try { return await sql(s, p); } finally { await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false);"); } };

  // ── Parallel wrong passwords from child mode: does the 5-an-hour limit hold? ──
  const par = await Promise.all(Array.from({ length: 20 }, (_, i) => post("family", { action: "pin-reset-password", password: "guess-par-" + i, pin: "1357" }, P)));
  const tried = par.filter(x => x.status === 401).length, limited = par.filter(x => x.status === 429).length;
  const logged = (await q1("select count(*)::int n from public.parent_pin_reset_log where parent_id = $1 and outcome = 'wrong-password'", [P])).n;
  console.log("  info 20 parallel wrong-password requests: " + tried + " checked the password (401), " + limited + " refused (429); wrong-password rows logged: " + logged);
  check(tried <= 5, "route (a): 20 parallel guesses check at most 5 passwords in the hour", { tried, limited, logged });
  await db.query("delete from public.parent_pin_reset_log where parent_id = $1", [P]);

  // ── Child mode, console: completing a reset with neither the password nor the mailbox ──
  let r = await post("family", { action: "pin-reset-password", pin: "1357" }, P);
  check(r.status === 401, "child mode: pin-reset-password with no password refused", r);
  r = await post("family", { action: "pin-reset-redeem", token: "", pin: "1357" }, P);
  check(r.status === 400, "child mode: pin-reset-redeem with no token refused", r);
  r = await post("account", { action: "set-contacts", emails: ["x@example.com"] }, P);
  check(r.status === 403, "child mode: set-contacts refused", r);
  r = await post("account", { action: "change-password", password: "child-chose-1", current: "parent-pass-1" }, P);
  check(r.status === 403 && r.body.error.code === "parent-locked", "child mode: change-password refused even with the current password", r);
  const svc = await asAuth(P, "select public.parent_pin_reset_apply($1, 'x', '1357', 'password')", [P]);
  const svc2 = await asAuth(P, "select public.parent_pin_reset_redeem('a', 'x', $1, '1357')", [P]);
  const tok = await asAuth(P, "select * from public.parent_pin_reset_tokens");
  check(!!svc.error && !!svc2.error && !!tok.error, "child mode: the reset functions and tokens table can't be reached with the session's own role", [svc.error, svc2.error, tok.error]);
  check((await state()).active_child === asha.id, "child mode still on after all of that");

  // ── Old PIN after a reset (a) ──
  r = await post("family", { action: "pin-reset-password", password: "parent-pass-1", pin: "1357" }, P);
  check(r.status === 200, "route (a) with the right password: ok", r);
  const oldPin = await asAuth(P, "select public.check_parent_pin('3691') r");
  const newPin = await asAuth(P, "select public.check_parent_pin('1357') r");
  check(oldPin[0].r.state === "invalid" && newPin[0].r.state === "ok", "after the reset the old parent PIN fails and the new one works", { oldPin, newPin });

  // ── Newer link cancels older ──
  await db.query("update public.family_sessions set unlocked_until = null, active_child = $2 where parent_id = $1", [P, asha.id]);
  await post("family", { action: "pin-reset-email" }, P);
  const l1 = (/#pinreset=([0-9a-f]{96})/.exec(mails[mails.length - 1].text) || [])[1];
  await post("family", { action: "pin-reset-email" }, P);
  const l2 = (/#pinreset=([0-9a-f]{96})/.exec(mails[mails.length - 1].text) || [])[1];
  r = await post("family", { action: "pin-reset-redeem", token: l1, pin: "2468" }, P);
  check(l1 && l2 && l1 !== l2 && r.status === 400 && r.body.error.code === "link-expired", "route (b): a newer link cancels the older one", r);

  // ── A valid link redeemed by another parent's session: sets P's PIN, unlocks nothing for P2 ──
  const P2 = await mk("parent2@example.com", { birth_year: Y - 41, country: "IN", account_role: "parent", timezone: "UTC" });
  r = await post("family", { action: "pin-reset-redeem", token: l2, pin: "2468" }, P2);
  const s2 = await q1("select count(*)::int n from public.family_sessions where parent_id = $1 and unlocked_until > now()", [P2]);
  const pState = await state();
  check(r.status === 200 && r.body.signedIn === false && s2.n === 0 && pState.active_child === asha.id && pState.unlocked !== true, "route (b) link opened in another parent's session: P's PIN set, nothing unlocked anywhere, P's child mode stays", { r, s2, pState });
  const pc = mails.filter(m => /parent PIN was changed/.test(m.subject));
  check(pc.length >= 2 && pc.every(m => m.to === "parent@example.com"), "a 'parent PIN was changed' email goes to the parent after each reset", pc.map(m => m.to));

  // ── A Google-only parent on route (a): no password to check ──
  const G = await mk("gparent@example.com", { birth_year: Y - 42, country: "IN", account_role: "parent", timezone: "UTC" });
  r = await post("family", { action: "pin-reset-password", password: "", pin: "1357" }, G);
  check(r.status === 401 || r.status === 429 || r.status === 403, "route (a) for an account with no password: refused", r);

  // ── Parallel "email me a link" (3 an hour) ──
  const P3 = await mk("parent3@example.com", { birth_year: Y - 43, country: "IN", account_role: "parent", timezone: "UTC" });
  await db.query("update auth.users set email_confirmed_at = now() where id = $1", [P3]).catch(() => null);
  const mb = mails.length;
  const pe = await Promise.all(Array.from({ length: 10 }, () => post("family", { action: "pin-reset-email" }, P3)));
  const sentN = mails.slice(mb).filter(m => m.to === "parent3@example.com").length;
  console.log("  info 10 parallel pin-reset-email requests: statuses " + JSON.stringify(pe.map(x => x.status)) + "; emails sent: " + sentN);
  check(sentN <= 3, "route (b): 10 parallel requests send at most 3 links", { sentN });

  // ── Switch off: the reset actions answer feature-off ──
  await db.exec("update public.app_settings set minor_accounts = false");
  const offs = [await post("family", { action: "pin-reset-password", password: "parent-pass-1", pin: "1357" }, P), await post("family", { action: "pin-reset-email" }, P), await post("family", { action: "pin-reset-redeem", token: "f".repeat(96), pin: "1357" }, null)];
  check(offs.every(x => x.status === 403 && x.body.error.code === "feature-off"), "switch off: all three reset actions answer 403 feature-off", offs.map(x => x.status + " " + (x.body && x.body.error && x.body.error.code)));

  process.exit(summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
