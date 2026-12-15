#!/usr/bin/env node
/*
 * Phase 4c: runs the Supabase migrations in PGlite (real Postgres compiled to
 * WebAssembly) with small stand-ins for what Supabase itself provides (the auth
 * schema with auth.users / auth.uid(), the anon and authenticated roles with
 * Supabase's default grants, Vault, pg_cron and pg_net), then checks Row Level
 * Security, the column grants, save_progress(), complete_profile(), the
 * consent rules, the contact limit, retention and the cron jobs.
 *
 * Needs PGlite (not a test dependency, to keep the suite light):
 *   cd tests && npm i --no-save @electric-sql/pglite
 * or PGLITE_DIR=/path/to/node_modules/@electric-sql/pglite node tests/phase4c-sql-test.js
 *
 * What this can't cover: Supabase Auth itself (GoTrue), PostgREST, the real
 * pg_cron / pg_net / Vault, and the Edge Functions.
 */
const fs = require("fs");
const path = require("path");
const { check, info, summary, pgliteDir, fileUrl } = require("./lib");

const ROOT = path.resolve(__dirname, "..");
// The links function's keyed hash of an address (HMAC with TOKEN_SECRET; H2).
const H = (e) => require("crypto").createHmac("sha256", "test-secret").update("access:" + e).digest("hex");
const MIG = path.join(ROOT, "supabase", "migrations");
const PGLITE_DIR = pgliteDir(); // PGLITE_DIR, tests/node_modules or SATPREP_TOOLS

const STUBS = `
create schema if not exists extensions;
create schema auth;
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create table auth.users (
  id uuid primary key default gen_random_uuid(),
  email text,
  raw_user_meta_data jsonb default '{}'::jsonb,
  created_at timestamptz default now(),
  last_sign_in_at timestamptz
);
create table auth.identities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  provider text not null,
  provider_id text not null,
  identity_data jsonb not null default '{}'::jsonb
);
create function auth.uid() returns uuid language sql stable as
  $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth, public to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
-- Supabase grants everything in public to these roles by default; RLS and the
-- migration's own revokes are what restrict them.
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
create schema vault;
create table vault.decrypted_secrets (name text primary key, decrypted_secret text);
create schema cron;
create table cron.jobs (name text primary key, schedule text, command text);
create function cron.schedule(n text, s text, c text) returns bigint language plpgsql as $$
begin
  insert into cron.jobs values (n, s, c) on conflict (name) do update set schedule = excluded.schedule, command = excluded.command;
  return 1;
end $$;
create schema net;
create function net.http_post(url text, headers jsonb, body jsonb, timeout_milliseconds int) returns bigint language sql as $$ select 1::bigint $$;
`;

(async () => {
  let PGlite, pgcrypto;
  try {
    ({ PGlite } = await import(fileUrl(path.join(PGLITE_DIR, "dist", "index.js"))));
    ({ pgcrypto } = await import(fileUrl(path.join(PGLITE_DIR, "dist", "contrib", "pgcrypto.js"))));
  } catch (e) {
    console.log("PGlite not found (" + PGLITE_DIR + "). Install it: cd tests && npm i --no-save @electric-sql/pglite");
    process.exit(2);
  }
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(STUBS);

  const files = fs.readdirSync(MIG).filter(f => f.endsWith(".sql") && !/_switch_on_/.test(f)).sort();
  // The first 34 are pinned in order; later migrations (msse_packs, 2026-12-11, ...) append after them.
  check(files.length >= 34 && files[33] === "20261210000001_landing_funnel.sql" && files[32] === "20261209000001_one_step_signup.sql" && files[31] === "20261208000001_funnel_steps.sql" && files[30] === "20261207000001_india_signups.sql" && files[29] === "20261206000001_real_signups.sql" && files[28] === "20261204000001_cost_gst_base.sql" && files[27] === "20261203000001_dashboard_days.sql" && files[26] === "20261202000001_birth_year_edit.sql" && files[25] === "20261201000001_ops_issues.sql" && files[24] === "20261129000002_parent_no_pin_account.sql" && files[23] === "20261129000001_consent_record_retention.sql" && files[22] === "20261128000001_family_limits_atomic.sql" && files[21] === "20261127000001_parent_pin_reset.sql" && files[20] === "20261126000001_family_lock.sql" && files[19] === "20261125000001_family_picker.sql" && files[18] === "20261124000001_minors_phase0.sql" && files[17] === "20261123000001_acquisition.sql" && files[16] === "20261122000001_team_accounts.sql" && files[15] === "20261121000001_exam_hold.sql" && files[14] === "20261120000001_content_agents.sql" && files[13] === "20261119000001_site_stats.sql" && files[8] === "20261117000002_family_requests.sql" && files[9] === "20261118000001_adults_first.sql" && files[10] === "20261118000002_reports_skip_held.sql" && files[11] === "20261118000003_purge_unfinished_signups.sql" && files[12] === "20261118000004_exam_builder.sql" && files[3] === "20261113000001_platform.sql" && files[4] === "20261116000001_family.sql" && files[5] === "20261116000002_content_reports.sql" && files[6] === "20261116000003_family_compliance.sql" && files[7] === "20261117000001_payments.sql", "thirty-three migrations (the fourth: platform E1.7; then P3, P8, P2 compliance, P7 payments, the family request fixes, the adults-first switch, held accounts' reports, unfinished sign-ups, the exam builder, the admin dashboard's site stats, the content agents, exam requests on hold, team accounts, M0 acquisition, parent accounts phase 0, the family picker, its lock, the parent PIN reset, atomic limits, consent-record retention, the no-PIN parent's own account actions, the Deploys queue, the birth-year edit, the dashboard's days and its GST base, sign-ups in India only, the sign-up funnel steps, one-step sign-up, the landing funnel)", files);
  for (const f of files) {
    let sql = fs.readFileSync(path.join(MIG, f), "utf8");
    // The stand-ins above replace the real extensions.
    sql = sql.replace(/create extension if not exists (pg_cron|pg_net)[^;]*;/g, "");
    try { await db.exec(sql); check(true, "migration runs: " + f); }
    catch (e) { check(false, "migration runs: " + f, e.message); process.exit(summary() ? 1 : 0); }
  }
  // Parent and child accounts and parental consent are what this suite tests: on (tests/lib.js minorAccountsOn).
  await require("./lib").minorAccountsOn(db);
  // Written for the student-consent path: what accounts made before it ended go through (tests/lib.js legacyMinorRules).
  await require("./lib").legacyMinorRules(db);
  // The generated consent rows match consent.js.
  const C = require(path.join(ROOT, "consent.js"));
  const ages = (await db.query("select country, age from public.consent_ages order by country")).rows;
  check(ages.length === Object.keys(C.CONSENT_AGES).length + 1, "consent_ages has every consent.js row plus the default", ages.length);
  check(ages.every(r => (r.country === "*" ? C.DEFAULT_AGE : C.CONSENT_AGES[r.country].age) === r.age), "consent_ages ages equal consent.js");

  const year = new Date().getFullYear();
  const mkUser = async (email, meta) => (await db.query("insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id", [email, meta ? JSON.stringify(meta) : null])).rows[0].id;
  const adult = await mkUser("adult@example.com", { birth_year: year - 30, country: "US", grade: 9, timezone: "America/New_York" });
  const kidIN = await mkUser("kid@example.com", { birth_year: year - 15, country: "IN", grade: 9 });
  const kidUS13 = await mkUser("thirteen@example.com", { birth_year: year - 13, country: "US" });
  const teenUS14 = await mkUser("fourteen@example.com", { birth_year: year - 14, country: "US" });
  const google = await mkUser("google@example.com", { full_name: "G User" });
  const bogus = await mkUser("bogus@example.com", { birth_year: "abc", country: "usa", grade: 99 });
  const status = async (id) => (await db.query("select consent_status, birth_year, country, grade from public.profiles where id = $1", [id])).rows[0];
  check((await status(adult)).consent_status === "not_required", "adult in US: not_required");
  check((await status(kidIN)).consent_status === "pending", "15-year-old in India (18): pending");
  check((await status(kidUS13)).consent_status === "pending", "US born 13 years ago (may still be 12): pending");
  check((await status(teenUS14)).consent_status === "not_required", "US born 14 years ago (at least 13): not_required");
  check((await status(google)).consent_status === "incomplete", "Google sign-up without details: incomplete");
  const b = await status(bogus);
  check(b.consent_status === "incomplete" && b.birth_year === null && b.country === null && b.grade === null, "bad sign-up metadata is dropped, not trusted", b);

  // Act as a signed-in user (what PostgREST does with the JWT).
  const as = async (uid, fn) => {
    await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${uid}', false);`);
    try { return await fn(); } finally { await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false);"); }
  };
  const tryQ = async (sql, params) => { try { return { rows: (await db.query(sql, params)).rows }; } catch (e) { return { error: e.message }; } };

  await as(adult, async () => {
    const own = await tryQ("select id, consent_status from public.profiles");
    check(own.rows && own.rows.length === 1 && own.rows[0].id === adult, "RLS: a student sees only their own profile", own);
    const up = await tryQ("update public.profiles set report_enabled = false where id = $1 returning report_enabled", [adult]);
    check(up.rows && up.rows.length === 1, "student can turn reports off", up);
    const cheat = await tryQ("update public.profiles set consent_status = 'confirmed' where id = $1", [adult]);
    check(!!cheat.error, "student can't set consent_status", cheat);
    const cheat2 = await tryQ("update public.profiles set birth_year = 1990 where id = $1", [adult]);
    check(!!cheat2.error, "student can't change birth_year", cheat2);
    const other = await tryQ("update public.profiles set report_enabled = false where id = $1 returning id", [kidIN]);
    check(other.rows && other.rows.length === 0, "RLS: can't update someone else's profile", other);

    const direct = await tryQ("insert into public.progress (user_id, key, value) values ($1, 'sat-prep-stats', '{}')", [adult]);
    check(!!direct.error, "progress can't be written directly (only through save_progress)", direct);
    const s1 = (await tryQ("select public.save_progress('sat-prep-stats', '{\"total\":5}'::jsonb, '{\"mtime\":1}'::jsonb, 0) as r")).rows[0].r;
    check(s1.ok === true && s1.row.rev === 1, "save_progress creates a key at rev 1", s1);
    const s2 = (await tryQ("select public.save_progress('sat-prep-stats', '{\"total\":6}'::jsonb, '{}'::jsonb, 0) as r")).rows[0].r;
    check(s2.ok === false && s2.row.rev === 1 && s2.row.value.total === 5, "save_progress with a stale rev returns the current row (conflict)", s2);
    const s3 = (await tryQ("select public.save_progress('sat-prep-stats', '{\"total\":7}'::jsonb, '{}'::jsonb, 1) as r")).rows[0].r;
    check(s3.ok === true && s3.row.rev === 2 && s3.row.value.total === 7, "save_progress with the right rev updates to rev 2", s3);
    const bad = await tryQ("select public.save_progress('evil-key', '{}'::jsonb, '{}'::jsonb, 0)");
    check(!!bad.error, "save_progress rejects keys outside sat-prep-* / _digest", bad);
    const unlisted = await tryQ("select public.save_progress('sat-prep-notes', '{}'::jsonb, '{}'::jsonb, 0)");
    check(!!unlisted.error && /invalid key/.test(unlisted.error), "R9: save_progress rejects a sat-prep-* key that isn't on the allowlist", unlisted);
    const dg = (await tryQ("select public.save_progress('_digest', '{}'::jsonb, '{}'::jsonb, 0) as r")).rows;
    check(dg && dg[0].r.ok === true, "R9: _digest is allowed");
    const rows = await tryQ("select key, rev from public.progress");
    check(rows.rows && rows.rows.length === 2, "student reads their own progress rows (sat-prep-stats, _digest)", rows);
    const locked = await tryQ("select public.complete_profile(2000, 'GB', 9, 'Europe/London', null)");
    check(!!locked.error && /locked/.test(locked.error), "complete_profile refuses once birth year is set", locked);
    const runRet = await tryQ("select public.run_retention()");
    check(!!runRet.error, "students can't run retention", runRet);

    // Storage limits per student: the allowlist (17 keys; the 64-key trigger
    // is a backstop it can't reach), meta 64 KB, value 2 MB.
    const S = require(path.join(ROOT, "sync.js"));
    let made = 0;
    for (const k of Object.keys(S.STRATEGY)) {
      if (k === "sat-prep-stats") continue;
      const r = await tryQ(`select public.save_progress('${k}', '1'::jsonb, '{}'::jsonb, 0) as r`);
      if (r.rows && r.rows[0].r.ok) made++;
    }
    check(made === Object.keys(S.STRATEGY).length - 1, "R9: every key sync.js uploads is accepted", made);
    const upd = (await tryQ("select public.save_progress('sat-prep-goal', '2'::jsonb, '{}'::jsonb, 1) as r")).rows;
    check(upd && upd[0].r.ok === true, "existing keys still update");
    const bigMeta = await tryQ("select public.save_progress('sat-prep-stats', '1'::jsonb, jsonb_build_object('x', repeat('a', 70000)), 2) as r");
    check(!!bigMeta.error && /meta too large/.test(bigMeta.error), "save_progress: meta over 64 KB refused", bigMeta);
    const okMeta = (await tryQ("select public.save_progress('sat-prep-stats', '1'::jsonb, jsonb_build_object('x', repeat('a', 60000)), 2) as r")).rows;
    check(okMeta && okMeta[0].r.ok === true, "save_progress: meta under 64 KB accepted");
    const bigVal = await tryQ("select public.save_progress('sat-prep-stats', jsonb_build_object('x', (select string_agg(md5(i::text), '') from generate_series(1, 70000) i)), '{}'::jsonb, 3) as r");
    check(!!bigVal.error, "save_progress: value over 2 MB refused", bigVal.error ? "refused" : bigVal);
    await db.exec("reset role");
    await db.query("delete from public.progress where user_id = $1 and key <> 'sat-prep-stats'", [adult]);
    await db.exec("set role authenticated");
  });

  await as(kidIN, async () => {
    const r = await tryQ("select public.save_progress('sat-prep-stats', '{}'::jsonb, '{}'::jsonb, 0)");
    check(!!r.error && /consent_required/.test(r.error), "pending consent: save_progress refused", r);
    const peek = await tryQ("select key from public.progress");
    check(peek.rows && peek.rows.length === 0, "RLS: can't read another student's progress", peek);
  });

  await as(google, async () => {
    const st = (await tryQ("select public.complete_profile($1, 'DE', 9, 'Europe/Berlin', 'mum@example.com') as s", [year - 15])).rows;
    check(st && st[0].s === "pending", "complete_profile: 15 in Germany (16) -> pending", st);
  });
  const gm = (await db.query("select raw_user_meta_data from auth.users where id = $1", [google])).rows[0].raw_user_meta_data;
  check(gm.parent_email === "mum@example.com", "complete_profile keeps the parent email for the consent request", gm);

  // Contacts and consents: written by the Edge Functions (as the owner here).
  await db.query("insert into public.parent_contacts (user_id, email, kind, confirmed_at) values ($1, 'p1@example.com', 'parent', now()), ($1, 'p2@example.com', 'contact', null), ($1, 'p3@example.com', 'contact', null)", [adult]);
  const pcCols = (await db.query("select column_name from information_schema.columns where table_schema = 'public' and table_name = 'parent_contacts'")).rows.map(r => r.column_name);
  check(!pcCols.some(c => /token/.test(c)), "H1/N3: parent_contacts holds no tokens or token hashes (each email's links are in link_tokens)", pcCols);
  const fourth = await tryQ("insert into public.parent_contacts (user_id, email) values ($1, 'p4@example.com')", [adult]);
  check(!!fourth.error && /at most 3/.test(fourth.error), "at most 3 parent/tutor emails", fourth);
  await db.query("insert into public.consents (user_id, parent_email, token_hash) values ($1, 'parent@example.com', 'abc')", [kidIN]);
  await as(adult, async () => {
    const c = await tryQ("select email, kind, confirmed_at from public.parent_contacts order by email");
    check(c.rows && c.rows.length === 3, "student reads their contacts", c.rows && c.rows.length);
    const tok = await tryQ("select token_hash from public.link_tokens");
    check(!!tok.error, "student can't read link_tokens (the emailed links' hashes)", tok);
    const ins = await tryQ("insert into public.parent_contacts (user_id, email) values ($1, 'x@example.com')", [adult]);
    check(!!ins.error, "student can't add contacts directly (the account function sends the confirmation email)", ins);
    const cons = await tryQ("select parent_email from public.consents");
    check(cons.rows && cons.rows.length === 0, "RLS: another student's consent requests are invisible", cons);
  });
  await as(kidIN, async () => {
    const own = await tryQ("select parent_email, sent_at from public.consents");
    check(own.rows && own.rows.length === 1, "student sees their own consent request", own);
    const hash = await tryQ("select token_hash from public.consents");
    check(!!hash.error, "student can't read the consent token hash", hash);
  });
  const anonRead = await (async () => { await db.exec("set role anon"); try { return await tryQ("select count(*)::int as n from public.consent_ages"); } finally { await db.exec("reset role"); } })();
  check(anonRead.rows && anonRead.rows[0].n > 0, "consent_ages is readable before sign-in", anonRead);
  const anonProfiles = await (async () => { await db.exec("set role anon"); try { return await tryQ("select * from public.profiles"); } finally { await db.exec("reset role"); } })();
  check(!!anonProfiles.error || (anonProfiles.rows && anonProfiles.rows.length === 0), "anon can't read profiles", anonProfiles);

  // Retention: old unconfirmed accounts, old report logs, long-inactive accounts.
  await db.query("update public.profiles set created_at = now() - interval '31 days' where id = $1", [kidIN]);
  await db.query("update public.profiles set last_active_at = now() - interval '25 months' where id = $1", [teenUS14]);
  await db.query("update auth.users set created_at = now() - interval '25 months' where id = $1", [teenUS14]);
  await db.query("insert into public.report_log (user_id, report_day, created_at) values ($1, current_date - 100, now() - interval '100 days'), ($1, current_date - 1, now())", [adult]);
  const ret = (await db.query("select public.run_retention() as r")).rows[0].r;
  info("retention: " + JSON.stringify(ret));
  check(ret.report_logs === 1, "retention deletes report logs older than 90 days", ret);
  check(!(await status(kidIN)), "retention deletes accounts waiting 30+ days for consent (cascade to profile)");
  check(!(await status(teenUS14)), "retention deletes accounts inactive for 24 months");
  check(!!(await status(adult)), "active adult account kept");
  const consentsLeft = (await db.query("select count(*)::int as n from public.consents where user_id = $1", [kidIN])).rows[0].n;
  check(consentsLeft === 0, "deleting an account cascades to its consent requests");

  // Cascade on account deletion.
  await db.query("delete from auth.users where id = $1", [adult]);
  const left = (await db.query("select (select count(*) from public.progress) + (select count(*) from public.parent_contacts) + (select count(*) from public.report_log) as n")).rows[0].n;
  check(Number(left) === 0, "deleting the auth user deletes progress, contacts and report logs", left);

  // ── Fix round 2 ──
  // B5: Google's name and picture never stay in auth.users / auth.identities.
  const gMeta = { iss: "https://accounts.google.com", sub: "1234", provider_id: "1234", email: "g2@example.com", email_verified: true, phone_verified: false,
    full_name: "Kid Name", name: "Kid Name", picture: "https://lh3/x.jpg", avatar_url: "https://lh3/x.jpg", given_name: "Kid", family_name: "Name", custom_claims: { hd: "school.org" } };
  const g2 = await mkUser("g2@example.com", gMeta);
  const g2m = (await db.query("select raw_user_meta_data m from auth.users where id = $1", [g2])).rows[0].m;
  const banned = ["full_name", "name", "picture", "avatar_url", "given_name", "family_name", "custom_claims"];
  check(banned.every(k => !(k in g2m)) && g2m.email === "g2@example.com" && g2m.sub === "1234" && g2m.provider_id === "1234", "Google sign-up: name, picture and other profile fields stripped from raw_user_meta_data; email and provider id kept", g2m);
  await db.query("update auth.users set raw_user_meta_data = raw_user_meta_data || $2 where id = $1", [g2, JSON.stringify({ name: "Again", picture: "p2" })]);
  const g2m2 = (await db.query("select raw_user_meta_data m from auth.users where id = $1", [g2])).rows[0].m;
  check(!("name" in g2m2) && !("picture" in g2m2), "a later Google sign-in (metadata update) can't bring them back", g2m2);
  await db.query("insert into auth.identities (user_id, provider, provider_id, identity_data) values ($1, 'google', '1234', $2)", [g2, JSON.stringify(gMeta)]);
  const idd = (await db.query("select identity_data d from auth.identities where user_id = $1", [g2])).rows[0].d;
  check(banned.every(k => !(k in idd)) && idd.email === "g2@example.com" && idd.sub === "1234", "identity_data: profile fields stripped on insert; email and sub kept", idd);
  await db.query("update auth.identities set identity_data = identity_data || $2 where user_id = $1", [g2, JSON.stringify({ full_name: "X", avatar_url: "y" })]);
  const idd2 = (await db.query("select identity_data d from auth.identities where user_id = $1", [g2])).rows[0].d;
  check(!("full_name" in idd2) && !("avatar_url" in idd2), "identity_data: stripped on update too", idd2);
  const form = await mkUser("form@example.com", { birth_year: year - 30, country: "US", grade: 9, timezone: "UTC", parent_email: null, full_name: "Z" });
  const fm = (await db.query("select raw_user_meta_data m from auth.users where id = $1", [form])).rows[0].m;
  check(fm.birth_year === year - 30 && fm.country === "US" && fm.grade === 9 && !("full_name" in fm) && (await status(form)).consent_status === "not_required", "the sign-up form's own fields are kept (and the profile still made from them)", fm);

  // consent_method_for() is consent.js consentMethod() for every country.
  const methods = (await db.query("select c, public.consent_method_for(c) m from unnest($1::text[]) c", [C.COUNTRY_CODES])).rows;
  check(methods.length === C.COUNTRY_CODES.length && methods.every(r => r.m === C.consentMethod(r.c)), "consent_method_for() matches consent.js for every country", methods.filter(r => r.m !== C.consentMethod(r.c)));

  // confirm_consent(): card (US) and email plus (elsewhere).
  const usKid = await mkUser("uskid@example.com", { birth_year: year - 11, country: "US" });
  const frKid = await mkUser("frkid@example.com", { birth_year: year - 14, country: "FR" });
  const cUS = (await db.query("insert into public.consents (user_id, parent_email, token_hash, method) values ($1, 'usmum@example.com', 'hus', public.consent_method_for('US')) returning id, method", [usKid])).rows[0];
  const cFR = (await db.query("insert into public.consents (user_id, parent_email, token_hash, method) values ($1, 'frmum@example.com', 'hfr', public.consent_method_for('FR')) returning id, method", [frKid])).rows[0];
  check(cUS.method === "card" && cFR.method === "email_plus", "consent requests get the country's method");
  const asService = async (fn) => { await db.exec("set role service_role"); try { return await fn(); } finally { await db.exec("reset role"); } };
  const wrong = await asService(() => tryQ("select public.confirm_consent($1, 'email_plus', $2, false) r", [cUS.id, C.CONSENT_NOTICE_VERSION]));
  check(!!wrong.error && (await status(usKid)).consent_status === "pending", "confirm_consent: a card-check consent can't be confirmed as email", wrong);
  const noVer = await asService(() => tryQ("select public.confirm_consent($1, 'card', '', true) r", [cUS.id]));
  check(!!noVer.error, "confirm_consent: the notice version is required", noVer);
  const okUS = await asService(() => tryQ("select public.confirm_consent($1, 'card', $2, true) r", [cUS.id, C.CONSENT_NOTICE_VERSION]));
  check(okUS.rows && okUS.rows[0].r.state === "confirmed" && okUS.rows[0].r.method === "card", "confirm_consent (service role): card consent confirmed", okUS);
  const pUS = (await db.query("select consent_status, consent_method, share_allowed from public.profiles where id = $1", [usKid])).rows[0];
  check(pUS.consent_status === "confirmed" && pUS.consent_method === "card" && pUS.share_allowed === true, "profile: confirmed, method card, sharing allowed as the parent chose", pUS);
  const cUSrow = (await db.query("select confirmed_at, plus_due_at, notice_version, share_allowed from public.consents where id = $1", [cUS.id])).rows[0];
  check(cUSrow.confirmed_at && cUSrow.plus_due_at && +new Date(cUSrow.plus_due_at) === +new Date(cUSrow.confirmed_at) && cUSrow.notice_version === C.CONSENT_NOTICE_VERSION, "card consent: the confirmation email (withdraw link) is due at once (bug 1); notice version saved", cUSrow);
  const again = (await db.query("select public.confirm_consent($1, 'card', $2, false) r", [cUS.id, C.CONSENT_NOTICE_VERSION])).rows[0].r;
  check(again.state === "done" && (await db.query("select share_allowed from public.profiles where id = $1", [usKid])).rows[0].share_allowed === true, "confirm_consent is idempotent (a webhook and the return check can both call it)", again);
  const okFR = (await db.query("select public.confirm_consent($1, 'email_plus', $2, false) r", [cFR.id, C.CONSENT_NOTICE_VERSION])).rows[0].r;
  const cFRrow = (await db.query("select extract(epoch from plus_due_at - confirmed_at)::int d, plus_sent_at from public.consents where id = $1", [cFR.id])).rows[0];
  check(okFR.state === "confirmed" && cFRrow.d === 86400 && cFRrow.plus_sent_at === null, "email plus: the confirmatory email is scheduled 24 hours after consent", cFRrow);
  const frP = (await db.query("select consent_method, share_allowed from public.profiles where id = $1", [frKid])).rows[0];
  check(frP.consent_method === "email_plus" && frP.share_allowed === false, "email plus: sharing off", frP);
  // R1: email plus never allows sharing, whatever the caller passes.
  const frKid2 = await mkUser("frkid2@example.com", { birth_year: year - 14, country: "FR" });
  const cFR2 = (await db.query("insert into public.consents (user_id, parent_email, token_hash, method) values ($1, 'frmum2@example.com', 'hfr2', 'email_plus') returning id", [frKid2])).rows[0];
  const okFR2 = (await db.query("select public.confirm_consent($1, 'email_plus', $2, true) r", [cFR2.id, C.CONSENT_NOTICE_VERSION])).rows[0].r;
  const frP2 = (await db.query("select share_allowed from public.profiles where id = $1", [frKid2])).rows[0];
  const frC2 = (await db.query("select share_allowed from public.consents where id = $1", [cFR2.id])).rows[0];
  const frR2 = (await db.query("select share_allowed from public.consent_records where subject_hash = public.consent_subject($1)", [frKid2])).rows[0];
  check(okFR2.state === "confirmed" && okFR2.share_allowed === false && frP2.share_allowed === false && frC2.share_allowed === false && frR2.share_allowed === false,
    "R1: confirm_consent(email_plus, share = true) stores no sharing anywhere", { okFR2, frP2, frC2, frR2 });
  const forceShare = await tryQ("update public.profiles set share_allowed = true where id = $1", [frKid2]);
  check(!!forceShare.error && /share_needs_card/.test(forceShare.error), "R1: the database refuses share_allowed on an email-plus profile (check constraint)", forceShare);
  const forceShare2 = await tryQ("update public.consents set share_allowed = true where id = $1", [cFR2.id]);
  check(!!forceShare2.error && /consent_share_needs_card/.test(forceShare2.error), "R1: ... and on an email-plus consent request", forceShare2);
  const terr = (await db.query("select c, public.consent_method_for(c) m, public.consent_age_for(c) a from unnest(array['PR','GU','VI','AS','MP','UM']) c")).rows;
  check(terr.every(r => r.m === "card" && r.a === 13), "R1: US territories get the card check and age 13 on the server", terr);
  const exp = (await db.query("select extract(epoch from expires_at - sent_at)::int d from public.consents where id = $1", [cFR2.id])).rows[0];
  check(exp.d === 7 * 86400, "R8: a consent link works for 7 days", exp);
  const parentUS = (await db.query("select id, kind, approval, confirmed_at from public.parent_contacts where user_id = $1", [usKid])).rows;
  check(parentUS.length === 1 && parentUS[0].kind === "parent" && parentUS[0].confirmed_at, "the confirming parent becomes the first contact", parentUS);
  const expC = (await db.query("insert into public.consents (user_id, parent_email, token_hash, method, expires_at) values ($1, 'x@example.com', 'hexp', 'email_plus', now() - interval '1 day') returning id", [kidUS13])).rows[0];
  check((await db.query("select public.confirm_consent($1, 'email_plus', 'v', false) r", [expC.id])).rows[0].r.state === "expired" && (await status(kidUS13)).consent_status === "pending", "confirm_consent: an expired request does nothing");

  // B2 / bug 1: the consenting parent can't be removed (database rule).
  const delParent = await asService(() => tryQ("delete from public.parent_contacts where user_id = $1 and kind = 'parent'", [usKid]));
  check(!!delParent.error && /only be removed with the account/.test(delParent.error), "the service role (Edge Functions) can't delete the parent contact", delParent);
  const demote = await tryQ("update public.parent_contacts set kind = 'contact' where user_id = $1", [usKid]);
  check(!!demote.error, "the parent contact can't be turned into an ordinary contact", demote);
  const reEmail = await tryQ("update public.parent_contacts set email = 'other@example.com' where user_id = $1 and kind = 'parent'", [usKid]);
  check(!!reEmail.error, "the parent contact's email can't be changed", reEmail);
  const unsub = await tryQ("update public.parent_contacts set unsubscribed_at = now() where user_id = $1 and kind = 'parent' returning id", [usKid]);
  check(unsub.rows && unsub.rows.length === 1, "the parent can still unsubscribe from reports", unsub);
  await as(usKid, async () => {
    const d = await tryQ("delete from public.parent_contacts where kind = 'parent'");
    check(!!d.error || (d.rows && d.rows.length === 0), "the student can't delete the parent contact", d);
    const cols = await tryQ("select * from public.link_tokens");
    check(!!cols.error, "the student can't read approval links", cols);
    const see = await tryQ("select email, approval from public.parent_contacts");
    check(see.rows && see.rows.length === 1, "the student reads their contacts with the approval state", see);
    const recs = await tryQ("select * from public.consent_records");
    check(!!recs.error, "the student can't read consent_records", recs);
    const cc = await tryQ("select public.confirm_consent(gen_random_uuid(), 'email_plus', 'v', true)");
    check(!!cc.error, "the student can't call confirm_consent", cc);
  });
  check((await db.query("select count(*)::int n from public.parent_contacts where user_id = $1 and kind = 'parent'", [usKid])).rows[0].n === 1, "the parent contact is still there");

  // Contact requests: never confirmed before approval; expiry after 14 days.
  const bad = await tryQ("insert into public.parent_contacts (user_id, email, approval, confirmed_at) values ($1, 'early@example.com', 'requested', now())", [usKid]);
  check(!!bad.error, "a requested contact can't be confirmed before the parent approves (constraint)", bad);
  await db.query(`insert into public.parent_contacts (user_id, email, approval, approved_at, created_at, confirmed_at) values
    ($1, 'old-request@example.com', 'requested', null, now() - interval '15 days', null),
    ($1, 'old-invite@example.com', 'approved', now() - interval '15 days', now() - interval '20 days', null)`, [usKid]);
  await db.query(`insert into public.parent_contacts (user_id, email, approval, approved_at, created_at, confirmed_at) values
    ($1, 'recent-approved@example.com', 'approved', now() - interval '3 days', now() - interval '20 days', null)`, [frKid]);
  const ret2 = (await db.query("select public.run_retention() as r")).rows[0].r;
  const leftC = (await db.query("select email from public.parent_contacts where user_id in ($1, $2) order by email", [usKid, frKid])).rows.map(r => r.email);
  check(ret2.expired_invites === 2 && !leftC.includes("old-request@example.com") && !leftC.includes("old-invite@example.com") && leftC.includes("recent-approved@example.com") && leftC.includes("usmum@example.com"),
    "retention: requests not approved and invites not confirmed within 14 days are deleted; the parent and recent ones kept", { ret2, leftC });

  // F: consent_records outlive the account.
  const subj = (await db.query("select public.consent_subject($1) h", [usKid])).rows[0].h;
  const rec = (await db.query("select * from public.consent_records where subject_hash = $1", [subj])).rows;
  check(rec.length === 1 && rec[0].method === "card" && rec[0].age_band === "under-13" && rec[0].country === "US" && rec[0].notice_version === C.CONSENT_NOTICE_VERSION && rec[0].share_allowed === true && rec[0].given_at && !rec[0].deleted_at,
    "consent record: hashed subject, country, age band, method, notice version, given_at", rec[0]);
  check(!JSON.stringify(rec[0]).includes(usKid) && !JSON.stringify(rec[0]).includes("@"), "consent record holds no user id and no email");
  await db.query("select public.record_consent_withdrawn($1)", [usKid]);
  await db.query("delete from auth.users where id = $1", [usKid]);
  const rec2 = (await db.query("select withdrawn_at, deleted_at from public.consent_records where subject_hash = $1", [subj])).rows;
  check(rec2.length === 1 && rec2[0].withdrawn_at && rec2[0].deleted_at, "consent record survives account deletion, marked withdrawn and deleted", rec2);
  check((await db.query("select count(*)::int n from public.parent_contacts where user_id = $1", [usKid])).rows[0].n === 0, "deleting the account still removes the parent contact (cascade)");
  const frSubj = (await db.query("select public.consent_subject($1) h", [frKid])).rows[0].h;
  await db.query("update public.profiles set created_at = now() - interval '40 days', consent_status = 'pending' where id = $1", [frKid]);
  await db.query("select public.run_retention()");
  const frRec = (await db.query("select deleted_at, withdrawn_at from public.consent_records where subject_hash = $1", [frSubj])).rows;
  check(frRec.length === 1 && frRec[0].deleted_at && !frRec[0].withdrawn_at, "retention deletions also mark the record deleted (not withdrawn)", frRec);

  // ── Fix round 3: the parent's own link (R2, R4) ──
  const pk = await mkUser("pk@example.com", { birth_year: year - 11, country: "US" });
  const cPK = (await db.query("insert into public.consents (user_id, parent_email, token_hash, method) values ($1, 'pkmum@example.com', 'hpk', 'card') returning id", [pk])).rows[0];
  await db.query("select public.confirm_consent($1, 'card', $2, true)", [cPK.id, C.CONSENT_NOTICE_VERSION]);
  // The links the Edge Functions would email (mintLink(): a random token, its
  // SHA-256 in link_tokens), opened with open_link() for a page session.
  const crypto = require("crypto");
  const rnd = () => crypto.randomBytes(24).toString("hex");
  const sha = (t) => crypto.createHash("sha256").update(t).digest("hex");
  const mint = async (contact, purpose, days = 7) => { const t = rnd(); await db.query("insert into public.link_tokens (token_hash, kind, purpose, contact_id, expires_at) values ($1, 'link', $2, $3, now() + make_interval(days => $4))", [sha(t), purpose, contact, days]); return t; };
  const open = async (t, purpose) => (await asService(() => tryQ("select public.open_link($1, $2) r", [t, purpose]))).rows[0].r;
  const sessionOf = async (s, purposes) => (await asService(() => tryQ("select public.link_session($1, $2) r", [s, purposes]))).rows[0].r;
  const pkId = (await db.query("select id from public.parent_contacts where user_id = $1 and kind = 'parent'", [pk])).rows[0].id;
  const pkTok = { id: pkId };
  await db.query("insert into public.parent_contacts (user_id, email, approval, approved_at, confirmed_at) values ($1, 'tutor-a@example.com', 'approved', now(), now()), ($1, 'tutor-b@example.com', 'requested', null, null)", [pk]);
  const tutA = (await db.query("select id from public.parent_contacts where user_id = $1 and email = 'tutor-a@example.com'", [pk])).rows[0];
  const state = async (t, purpose) => (await asService(() => tryQ("select public.link_state($1, $2) r", [t, purpose]))).rows[0].r;
  // H1: one use, then a session.
  const mLink = await mint(pkId, "manage");
  // Decision (a): link_state() (what the page asks on loading) only reads.
  const lsBefore = (await db.query("select count(*)::int n, count(used_at)::int u from public.link_tokens")).rows[0];
  const st1 = await state(mLink, "manage"), st2 = await state(mLink, "manage");
  const lsAfter = (await db.query("select count(*)::int n, count(used_at)::int u from public.link_tokens")).rows[0];
  check(st1.state === "ready" && st1.contact_id === pkId && st2.state === "ready" && lsAfter.n === lsBefore.n && lsAfter.u === lsBefore.u,
    "decision (a): link_state() twice (page loads, a mail scanner) uses nothing up and starts no session", { st1, lsBefore, lsAfter });
  check((await state(mLink, "revoke")).state === "invalid" && (await state("zz", "manage")).state === "invalid", "link_state(): only for the page the link was made for; junk is invalid");
  const fnVol = (await db.query("select provolatile v from pg_proc where proname = 'link_state'")).rows[0];
  check(fnVol && fnVol.v === "s", "decision (a): link_state() is declared stable (it can't write)", fnVol);
  const o1 = await open(mLink, "manage");
  check(o1.state === "ready" && /^[0-9a-f]{48}$/.test(o1.session), "H1: open_link() exchanges a manage link for a page session", o1);
  check((await open(mLink, "manage")).state === "used" && (await state(mLink, "manage")).state === "used", "H1: the same link opened again (from history) is used up; link_state() says so");
  check((await open(await mint(pkId, "manage"), "revoke")).state === "invalid", "H1: a link only opens the page it was made for");
  const oldLink = await mint(pkId, "revoke");
  await db.query("update public.link_tokens set expires_at = now() - interval '1 minute' where token_hash = $1", [sha(oldLink)]);
  check((await open(oldLink, "revoke")).state === "expired" && (await state(oldLink, "revoke")).state === "expired", "H1: a link expires (7 days after it was sent)");
  const u1 = await mint(pkId, "unsubscribe", 60);
  check((await open(u1, "unsubscribe")).state === "ready" && (await open(u1, "unsubscribe")).state === "ready", "RFC 8058: unsubscribe links stay reusable");
  const s1 = await sessionOf(o1.session, ["manage"]);
  check(s1.state === "ready" && s1.contact_id === pkId && (await sessionOf(o1.session, ["approve"])).state === "invalid" && (await sessionOf(mLink, ["manage"])).state === "invalid",
    "H1: link_session() resolves the session for its purposes only (not the emailed token itself)", s1);
  await db.query("update public.link_tokens set expires_at = now() - interval '1 second' where token_hash = $1", [sha(o1.session)]);
  check((await sessionOf(o1.session, ["manage"])).state === "timeout", "H1: a page session times out");
  const cOpen = await mkUser("copen@example.com", { birth_year: year - 11, country: "US" });
  const cTok = rnd();
  await db.query("insert into public.consents (user_id, parent_email, token_hash, method) values ($1, 'copenmum@example.com', $2, 'card')", [cOpen, sha(cTok)]);
  const cSt = await state(cTok, "consent");
  check(cSt.state === "ready" && cSt.consent_id && !(await db.query("select token_used_at from public.consents where user_id = $1", [cOpen])).rows[0].token_used_at,
    "decision (a): link_state() on the consent link reads only (token_used_at not set)", cSt);
  const co = await open(cTok, "consent");
  const usedAt1 = (await db.query("select token_used_at t from public.consents where user_id = $1", [cOpen])).rows[0].t;
  const co2 = await open(cTok, "consent");
  const usedAt2 = (await db.query("select token_used_at t from public.consents where user_id = $1", [cOpen])).rows[0].t;
  check(co.state === "ready" && co2.state === "ready" && co2.session !== co.session && (await sessionOf(co.session, ["consent"])).consent_id && (await sessionOf(co2.session, ["consent"])).consent_id && usedAt1 && +usedAt1 === +usedAt2,
    "decision (b): the consent link stays usable until confirmed (each press a new session; token_used_at keeps the first opening)", { co, co2 });
  const cOpenId = (await db.query("select id from public.consents where user_id = $1", [cOpen])).rows[0].id;
  await db.query("select public.confirm_consent($1, 'card', $2, false)", [cOpenId, C.CONSENT_NOTICE_VERSION]);
  check((await open(cTok, "consent")).state === "done" && (await state(cTok, "consent")).state === "done", "decision (b): once consent is confirmed the consent link opens nothing (done)");
  const cExp = await mkUser("cexp@example.com", { birth_year: year - 11, country: "US" });
  const cExpTok = rnd();
  await db.query("insert into public.consents (user_id, parent_email, token_hash, method, expires_at) values ($1, 'cexpmum@example.com', $2, 'card', now() - interval '1 minute')", [cExp, sha(cExpTok)]);
  check((await open(cExpTok, "consent")).state === "expired" && (await state(cExpTok, "consent")).state === "expired", "decision (b): ... or once the request has expired");
  const both = await Promise.all([1, 2].map(async () => open(await mint(pkId, "approve"), "approve")));
  check(both.every(x => x.state === "ready"), "two different links open independently");
  const race = await mint(pkId, "manage");
  const raced = [await open(race, "manage"), await open(race, "manage")];
  check(raced.filter(x => x.state === "ready").length === 1, "a link gives at most one session", raced);
  const pm = async (id, op, contact) => (await asService(() => tryQ("select public.parent_manage($1, $2, $3) r", [id, op, contact || null]))).rows[0].r;
  pkTok.revoke_token = pkId; // parent_manage() now takes the parent contact a manage session belongs to
  const view = await pm(pkTok.revoke_token, "view");
  check(view.state === "ready" && view.student_email === "pk@example.com" && view.reports === true && view.share_allowed === true && view.method === "card" &&
    view.contacts.length === 2 && view.contacts.some(c => c.email === "tutor-a@example.com" && c.status === "active") && view.contacts.some(c => c.email === "tutor-b@example.com" && c.status === "awaiting-parent"),
    "R4: parent_manage(view) shows reports, sharing and every other adult with their status", view);
  check((await pm(tutA.id, "view")).state === "invalid" && (await pm("00000000-0000-0000-0000-000000000000", "view")).state === "invalid",
    "R4: only the consenting parent's contact opens it (not a tutor's)");
  check((await pm(pkTok.revoke_token, "reports-off")).reports === false && (await pm(pkTok.revoke_token, "reports-on")).reports === true, "R2: the parent stops and restarts their own reports");
  const rmA = await pm(pkTok.revoke_token, "remove", tutA.id);
  check(rmA.contacts.length === 1 && rmA.share_allowed === true, "R4: the parent removes one approved adult; sharing stays on", rmA);
  const tutB = (await db.query("select id from public.parent_contacts where user_id = $1 and email = 'tutor-b@example.com'", [pk])).rows[0];
  const apB = await pm(pkTok.revoke_token, "approve", tutB.id);
  check(apB.approved && apB.approved.email === "tutor-b@example.com" && apB.contacts[0].status === "invited" && (await pm(pkTok.revoke_token, "approve", tutB.id)).approved === null,
    "H1: the parent approves a waiting adult from the manage page (once; the caller emails the invite)", apB);
  const shOff = await pm(pkTok.revoke_token, "sharing-off");
  const pkRec = (await db.query("select share_allowed, share_withdrawn_at, withdrawn_at from public.consent_records where subject_hash = public.consent_subject($1)", [pk])).rows[0];
  const pkLeft = (await db.query("select kind from public.parent_contacts where user_id = $1", [pk])).rows;
  check(shOff.share_allowed === false && shOff.contacts.length === 0 && pkLeft.length === 1 && pkLeft[0].kind === "parent" && pkRec.share_withdrawn_at && !pkRec.withdrawn_at,
    "R4: sharing-off removes every other adult, keeps the parent and the account, and notes it on the consent record", { shOff, pkRec, pkLeft });
  const badOp = await asService(() => tryQ("select public.parent_manage($1, 'drop-table', null) r", [pkTok.revoke_token]));
  check(!!badOp.error, "parent_manage: unknown operations are refused", badOp);
  await as(pk, async () => {
    const m = await tryQ("select public.parent_manage($1, 'view', null)", [pkTok.revoke_token]);
    check(!!m.error, "the student can't call parent_manage", m);
    const a = await tryQ("select public.parent_access_request('pkmum@example.com', $1)", [H("pkmum@example.com")]);
    check(!!a.error, "the student can't call parent_access_request", a);
    const rot = await tryQ("select public.rotate_contact_tokens($1)", [pkTok.id]);
    check(!!rot.error, "the student can't call rotate_contact_tokens", rot);
    const r = await tryQ("select * from public.card_refunds");
    check(!!r.error, "the student can't read card_refunds", r);
    const l = await tryQ("select * from public.link_requests");
    check(!!l.error, "the student can't read link_requests", l);
  });
  // R2: a parent who lost their emails asks for the links again.
  const par1 = (await asService(() => tryQ("select public.parent_access_request(' PKMum@Example.com ', $1) r", [H("pkmum@example.com")]))).rows[0].r;
  check(par1.limited === false && par1.accounts.length === 1 && par1.accounts[0].contact_id === pkTok.id && par1.accounts[0].student_email === "pk@example.com" && !JSON.stringify(par1).includes("session"),
    "R2: parent_access_request finds the accounts the address consented for (any case, spaces trimmed)", par1);
  const nobody = (await asService(() => tryQ("select public.parent_access_request('tutor-a@example.com', $1) r", [H("tutor-a@example.com")]))).rows[0].r;
  check(nobody.accounts.length === 0, "R2: a non-parent address gets no accounts (a tutor can't get the parent's link)", nobody);
  for (let i = 0; i < 2; i++) await asService(() => tryQ("select public.parent_access_request('pkmum@example.com', $1)", [H("pkmum@example.com")]));
  const par4 = (await asService(() => tryQ("select public.parent_access_request('pkmum@example.com', $1) r", [H("pkmum@example.com")]))).rows[0].r;
  check(par4.limited === true && par4.accounts.length === 0, "R2: at most 3 requests per address a day", par4);
  const badHash = await asService(() => tryQ("select public.parent_access_request('pkmum@example.com', 'nope') r"));
  check(!!badHash.error, "H2: parent_access_request needs the keyed hash of the address", badHash.error);
  // H2: the owner's rotation: every link and open page of the contact stops working.
  const rl = await mint(pkTok.id, "revoke");
  const rs = (await open(await mint(pkTok.id, "manage"), "manage")).session;
  check((await asService(() => tryQ("select public.rotate_contact_tokens($1) r", [pkTok.id]))).rows[0].r === true && (await open(rl, "revoke")).state === "invalid" &&
    (await sessionOf(rs, ["manage"])).state === "invalid", "H2: rotate_contact_tokens() invalidates the parent's links and open pages");
  await mint(pkTok.id, "manage");
  await db.query("update public.link_tokens set expires_at = now() - interval '2 days'");
  await db.query("select public.run_retention()");
  check((await db.query("select count(*)::int n from public.link_tokens")).rows[0].n === 0, "retention: expired links and sessions go a day after they expire");
  const hashes = (await db.query("select email_hash from public.link_requests")).rows;
  check(hashes.length >= 4 && hashes.every(h => /^[0-9a-f]{64}$/.test(h.email_hash)), "link_requests hold only a hash of the address");
  await db.query("update public.link_requests set created_at = now() - interval '2 days'");
  await db.query("select public.run_retention()");
  check((await db.query("select count(*)::int n from public.link_requests")).rows[0].n === 0, "retention: link requests go after a day");
  // R3: card_refunds.
  const badPi = await tryQ("insert into public.card_refunds (payment_intent) values ('not-a-pi')");
  check(!!badPi.error, "card_refunds holds only Stripe payment references", badPi);
  await db.query("insert into public.card_refunds (payment_intent) values ('pi_123')");
  await db.query("delete from auth.users where id = $1", [pk]);
  check((await db.query("select count(*)::int n from public.card_refunds")).rows[0].n === 1, "R3: a refund we owe outlives the account");

  // ── Platform E1.7: pattern allowlist, packs, banks, enrolments, entitlements ──
  {
    const K = require(path.join(ROOT, "core", "storage-keys.js"));
    // The server's rule equals storage-keys.js's (which sync.js and the mock use; tests/phase4c-unit-test.js).
    const cands = [...new Set([...K.LEGACY_SERVER_KEYS, ...Object.keys(K.LEGACY), "sat-prep-new-thing", "xp.pf.enrol", "xp.pf.locale", "xp.pf.schema", "xp.pf.profile", "xp.pf.seen",
      ...["sat", "jee-main", "sat-r", "sat-m", "phy", "pf", "-x", "a", "abcdefghijklmnopqrstu", "abcdefghijklmnopqrst", "SAT"].flatMap(sc => [...Object.keys(K.PACK_KINDS), ...Object.keys(K.BANK_KINDS), "schema", "enrol", "other"].map(k => "xp." + sc + "." + k)),
      "xp.sat.profile\n", "xp.sat.profile.x", "xp..profile", "x".repeat(5000), "xp." + "a".repeat(300) + ".seen"])];
    const sqlOk = async (k) => (await db.query("select public.progress_key_ok($1) ok", [k])).rows[0].ok;
    const shapeOk = async (k) => (await db.query("select public.progress_key_shape_ok($1) ok", [k])).rows[0].ok;
    const diff = [], shapeDiff = [];
    for (const k of cands) {
      if ((await sqlOk(k)) !== K.serverKeyOk(k)) diff.push(k);
      if ((await shapeOk(k)) !== K.keyShapeOk(k)) shapeDiff.push(k);
    }
    check(diff.length === 0 && shapeDiff.length === 0, "E1.7: progress_key_ok() and progress_key_shape_ok() equal core/storage-keys.js on " + cands.length + " keys", { diff, shapeDiff });
    const packs = (await db.query("select id, status, audience_min_age, languages from public.packs order by id")).rows;
    const banks = (await db.query("select id from public.banks order by id")).rows.map(r => r.id);
    // P2 compliance F9 (20261116000003): the other exams' packs and banks are seeded too, so their keys sync.
    const sat = packs.find(x => x.id === "sat");
    check(JSON.stringify(packs.map(x => x.id)) === JSON.stringify([...K.SCOPES.packs].sort()) && sat.status === "live" && JSON.stringify(sat.languages) === '["en"]' && packs.find(x => x.id === "gre").status === "hidden" &&
      JSON.stringify(banks) === JSON.stringify([...K.SCOPES.banks].sort()), "E1.7 + P2 F9: packs and banks seeded = storage-keys.js SCOPES (sat live, GRE hidden)", { packs, banks });
    check(!!(await tryQ("insert into public.packs (id) values ('pf')")).error && !!(await tryQ("insert into public.banks (id) values ('Bad_ID')")).error, "E1.7: 'pf' and malformed IDs can't be packs or banks");
    const con = (await db.query("select conname from pg_constraint where conrelid = 'public.progress'::regclass and contype = 'c' order by conname")).rows.map(r => r.conname);
    check(con.includes("progress_key_shape") && !con.includes("progress_key_check"), "E1.7: the progress table checks the key shape (no table lookup in a check constraint)", con);
    check((await db.query("select provolatile v from pg_proc where proname = 'progress_key_ok'")).rows[0].v === "s" && (await db.query("select provolatile v from pg_proc where proname = 'progress_key_shape_ok'")).rows[0].v === "i", "E1.7: progress_key_ok() stable, progress_key_shape_ok() immutable");
    // A student: pattern keys through save_progress, and the 200-key backstop.
    const P1 = await mkUser("plat1@example.com", { birth_year: year - 30, country: "GB" });
    const P2 = await mkUser("plat2@example.com", { birth_year: year - 30, country: "GB" });
    const PK = await mkUser("platkid@example.com", { birth_year: year - 15, country: "IN" }); // pending
    await as(P1, async () => {
      const okX = (await tryQ("select public.save_progress('xp.sat-r.seen', '{}'::jsonb, '{}'::jsonb, 0) r")).rows;
      const okPf = (await tryQ("select public.save_progress('xp.pf.locale', '\"en\"'::jsonb, '{}'::jsonb, 0) r")).rows;
      check(okX && okX[0].r.ok && okPf && okPf[0].r.ok, "E1.7: save_progress accepts a known bank's key and an xp.pf key");
      await tryQ("select public.save_progress('sat-prep-stats', '{}'::jsonb, '{}'::jsonb, 0)"); // P1 has used the SAT
      const unknown = await tryQ("select public.save_progress('xp.cat-exam.profile', '{}'::jsonb, '{}'::jsonb, 0)");
      check(!!unknown.error && /invalid key/.test(unknown.error), "E1.7: save_progress refuses a pack that isn't in public.packs", unknown);
      const jee = (await tryQ("select public.save_progress('xp.jee-main.scores', '{}'::jsonb, '{}'::jsonb, 0) r")).rows, phy = (await tryQ("select public.save_progress('xp.phy.seen', '[]'::jsonb, '{}'::jsonb, 0) r")).rows;
      const mocks = await tryQ("select public.save_progress('xp.neet.mocks', '{}'::jsonb, '{}'::jsonb, 0)"), reps = await tryQ("select public.save_progress('xp.pf.reports', '[]'::jsonb, '{}'::jsonb, 0)");
      check(jee && jee[0].r.ok && phy && phy[0].r.ok && !!mocks.error && !!reps.error, "P2 F9: the other exams' pack and bank keys sync; xp.<pack>.mocks and xp.pf.reports are refused (device only)", { mocks, reps });
      const schemaKey = await tryQ("select public.save_progress('xp.pf.schema', '1'::jsonb, '{}'::jsonb, 0)");
      check(!!schemaKey.error, "E1.7: xp.pf.schema (device only) is refused", schemaKey);
      const imp = (await tryQ("select public.my_enrolments() r")).rows[0].r;
      check(imp.implied === true && imp.active_pack === "sat" && imp.enrolments.length === 1 && imp.enrolments[0].pack_id === "sat" && imp.enrolments[0].implied === true, "E1.7: no enrolment rows: 'sat' implicitly", imp);
      check((await tryQ("select count(*)::int n from public.enrolments")).rows[0].n === 0, "E1.7: the implicit 'sat' enrolment isn't stored");
      const direct = await tryQ("insert into public.enrolments (user_id, pack_id) values ($1, 'sat')", [P1]);
      check(!!direct.error, "E1.7: enrolments can't be written directly (only through set_enrolment)", direct);
      const badPack = await tryQ("select public.set_enrolment('cat-exam')");
      check(!!badPack.error && /invalid pack/.test(badPack.error), "E1.7: set_enrolment refuses an unknown pack", badPack);
      for (const [args, what] of [["'sat', 'Bad Variant'", "variant"], ["'sat', null, 'x y'", "stage"], ["'sat', null, null, date '1999-01-01'", "exam date"], ["'sat', null, null, null, -1", "target"], ["'sat', null, null, null, null, false, true", "inactive active"]]) {
        const r = await tryQ(`select public.set_enrolment(${args})`);
        check(!!r.error && /invalid/.test(r.error), "E1.7: set_enrolment refuses a bad " + what, r);
      }
      const en = (await tryQ("select public.set_enrolment('sat', 'psat89', 'grade9', current_date + 100, 1200.456, true, true) r")).rows[0].r;
      check(en.implied === false && en.active_pack === "sat" && en.enrolments.length === 1 && en.enrolments[0].variant === "psat89" && Number(en.enrolments[0].target) === 1200.46, "E1.7: set_enrolment stores the enrolment and the active pack", en);
      const prof = (await tryQ("select locale, active_pack from public.profiles where id = $1", [P1])).rows[0];
      check(prof && prof.active_pack === "sat" && prof.locale === null, "E1.7: the student reads profiles.active_pack and locale", prof);
      check(!(await tryQ("update public.profiles set locale = 'hi-IN' where id = $1", [P1])).error && !!(await tryQ("update public.profiles set locale = 'hindi' where id = $1", [P1])).error, "E1.7: the student sets locale (a language tag only)");
      check(!!(await tryQ("update public.profiles set active_pack = 'sat' where id = $1", [P1])).error, "E1.7: active_pack only through set_enrolment");
      // P7: read own (none yet), no writes.
      const ent = await tryQ("select id, user_id, pack_id, plan, ends_at from public.entitlements");
      check(!ent.error && ent.rows.every(r => r.user_id === P1) && !!(await tryQ("insert into public.entitlements (user_id, plan, source) values ($1, 'x', 'grant')", [P1])).error, "E1.7/P7: a student reads only their own entitlements and can't write any", ent);
      check((await tryQ("select id from public.packs")).rows.length === K.SCOPES.packs.length - 1 && (await tryQ("select id from public.banks")).rows.length === K.SCOPES.banks.length, "E1.7: students read the catalogue (not the hidden GRE)");
      const del = await tryQ("delete from public.enrolments where pack_id = 'sat' returning pack_id");
      check(del.rows && del.rows.length === 1, "E1.7: a student may delete their own enrolment", del);
      check((await tryQ("select active_pack from public.profiles where id = $1", [P1])).rows[0].active_pack === null && (await tryQ("select public.my_enrolments() r")).rows[0].r.implied === true,
        "E1.7: ... which clears it as the active pack, and they're back to the implicit 'sat'");
    });
    // A second pack (as an operator would add one): hidden ones aren't offered, age limits hold, the implicit 'sat' is kept.
    await db.query("insert into public.packs (id, status, audience_min_age) values ('test-pack', 'hidden', 0), ('adult-pack', 'live', 40)");
    await db.query("insert into public.banks (id, status) values ('test-bank', 'live')");
    await as(P1, async () => {
      check(!!(await tryQ("select public.set_enrolment('test-pack')")).error, "E1.7: a hidden pack can't be enrolled in");
      check((await tryQ("select id from public.packs where id = 'test-pack'")).rows.length === 0, "E1.7: hidden packs aren't in the student's catalogue");
      const old = await tryQ("select public.set_enrolment('adult-pack')");
      check(!!old.error && /age/.test(old.error), "E1.7: a pack below its audience_min_age is refused", old);
      check((await tryQ("select public.save_progress('xp.test-bank.mistakes', '{}'::jsonb, '{}'::jsonb, 0) r")).rows[0].r.ok === true && (await tryQ("select public.save_progress('xp.test-pack.scores', '{}'::jsonb, '{}'::jsonb, 0) r")).rows[0].r.ok === true,
        "E1.7: a pack or bank added to the catalogue makes its keys valid at once");
    });
    await db.query("update public.packs set status = 'beta', audience_min_age = 0 where id = 'test-pack'");
    await as(P1, async () => {
      const two = (await tryQ("select public.set_enrolment('test-pack', null, null, null, null, true, true) r")).rows[0].r;
      check(two.active_pack === "test-pack" && two.enrolments.map(e => e.pack_id).sort().join() === "sat,test-pack", "E1.7: the first other pack of an SAT user also stores their implicit 'sat' enrolment", two);
    });
    await as(P2, async () => {
      const r = (await tryQ("select public.set_enrolment('test-pack') r")).rows[0].r;
      check(r.enrolments.map(e => e.pack_id).join() === "test-pack", "E1.7: an account with no SAT progress enrols in the other pack only", r);
      check((await tryQ("select user_id from public.enrolments where user_id = $1", [P1])).rows.length === 0, "E1.7: RLS: a student can't see another's enrolments");
    });
    await as(PK, async () => {
      const r = await tryQ("select public.set_enrolment('sat')");
      check(!!r.error && /consent_required/.test(r.error), "E1.7: pending consent: set_enrolment refused", r);
      check((await tryQ("select public.my_enrolments() r")).rows[0].r.implied === true, "E1.7: pending consent: still 'sat' implicitly (read only)");
    });
    // The 200-key backstop (raised from 64).
    await db.query("insert into public.progress (user_id, key, value) select $1, 'xp.p' || i || '.scores', '1' from generate_series(1, 200 - (select count(*)::int from public.progress where user_id = $1)) i", [P1]);
    const over = await tryQ("insert into public.progress (user_id, key, value) values ($1, 'xp.p999.scores', '1')", [P1]);
    check(!!over.error && /at most 200/.test(over.error), "E1.7: at most 200 progress keys per student", over.error);
    // Deleting the account (and retention, which deletes accounts) takes enrolments and entitlements with it.
    await asService(() => tryQ("insert into public.entitlements (user_id, pack_id, plan, source) values ($1, 'sat', 'family-plus', 'stripe')", [P1]));
    check((await db.query("select count(*)::int n from public.entitlements where user_id = $1", [P1])).rows[0].n === 1, "E1.7: the service role writes entitlements");
    check(!!(await tryQ("insert into public.entitlements (user_id, pack_id, plan, source) values ($1, 'Bad Pack', 'x', 'grant')", [P1])).error, "E1.7/P7: entitlements only for a pack-shaped id");
    await db.query("delete from auth.users where id = $1", [P1]);
    check((await db.query("select (select count(*) from public.enrolments where user_id = $1)::int e, (select count(*) from public.entitlements where user_id = $1)::int n", [P1])).rows[0].e === 0 &&
      (await db.query("select count(*)::int n from public.entitlements where user_id = $1", [P1])).rows[0].n === 0, "E1.7: deleting the account deletes its enrolments and entitlements");
    await db.query("update public.profiles set last_active_at = now() - interval '25 months' where id = $1", [P2]);
    await db.query("update auth.users set created_at = now() - interval '25 months' where id = $1", [P2]);
    await db.query("select public.run_retention()");
    check((await db.query("select count(*)::int n from public.enrolments where user_id = $1", [P2])).rows[0].n === 0, "E1.7: retention (inactive 24 months) deletes enrolments with the account");
  }

  const jobs = (await db.query("select name, schedule from cron.jobs order by name")).rows;
  check(jobs.length === 9 && jobs.some(j => j.name === "examstdy-ops-issues-retention" && j.schedule === "15 4 * * *") && jobs.some(j => j.name === "examstdy-parent-pin-resets" && j.schedule === "10 4 * * *") && jobs.some(j => j.name === "examstdy-unverified-families" && j.schedule === "5 4 * * *") && jobs.some(j => j.name === "examstdy-content-agents-retention" && j.schedule === "0 4 * * *") && jobs.some(j => j.name === "examstdy-acquisition-retention" && j.schedule === "55 3 * * *") && jobs.some(j => j.name === "satprep-daily-report" && j.schedule === "5 * * * *") && jobs.some(j => j.name === "satprep-retention") && jobs.some(j => j.name === "satprep-content-reports-retention") && jobs.some(j => j.name === "examstdy-site-stats" && j.schedule === "50 3 * * *"),
    "cron: hourly report and daily retention jobs (and P8's content-report retention, the admin dashboard's daily rollup and retention of the visit counts, M0's 90-day clearing of where adults came from, the content agents' retention, the family picker's unverified-families deletion and the parent PIN reset links' retention)", jobs);
  process.exit(summary() ? 1 : 0);
})();
