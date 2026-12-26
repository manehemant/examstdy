#!/usr/bin/env node
/*
 * 20261209000001_one_step_signup.sql, in PGlite with every migration (the
 * production switch, family accounts on, included):
 *
 *   before     a Google sign-up without a birth year is 'incomplete': it can't
 *              sync and isn't counted (the old rule, so the backfill has work)
 *   backfill   it becomes 'not_required' and, being Google's, is counted once;
 *              an unconfirmed email sign-up from before isn't counted until
 *              Auth confirms it
 *   email      a sign-up with only an email (no birth year, no country):
 *              not_required, syncs, isn't held, its ad tags are saved, its
 *              exam requests may be emailed; counted once when its email is
 *              confirmed (signup_email), never twice; the purge of unfinished
 *              sign-ups leaves it alone a day later
 *   google     counted when its profile is made (signup_google)
 *   team       an @examstdy.com address and a test address are counted with
 *              the team label; a real-looking address without it
 *   minors     an under-18 birth year is still refused (adults_only), an
 *              adult in another country with a country still gets region_closed
 *              (the parent form's path), and a sign-up with no country from
 *              anywhere is accepted
 *   node tests/one-step-signup-sql-test.js
 */
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");
const L = require("./lib");
const { check, pgliteDir } = L;
const ROOT = path.resolve(__dirname, "..");
const MIG = path.join(ROOT, "supabase", "migrations");
const NEW_MIG = "20261209000001_one_step_signup.sql";
const Y = new Date().getFullYear();

(async () => {
  const { PGlite } = await import(pathToFileURL(path.join(pgliteDir(), "dist", "index.js")).href);
  const { pgcrypto } = await import(pathToFileURL(path.join(pgliteDir(), "dist", "contrib", "pgcrypto.js")).href);
  const db = new PGlite({ extensions: { pgcrypto } });
  const STUBS = /const STUBS = `([\s\S]*?)`;/.exec(fs.readFileSync(path.join(__dirname, "phase4c-sql-test.js"), "utf8"))[1];
  await db.exec(STUBS);
  await db.exec("alter table auth.users add column if not exists raw_app_meta_data jsonb default '{}'::jsonb; alter table auth.users add column if not exists email_confirmed_at timestamptz;");
  const files = fs.readdirSync(MIG).filter(f => f.endsWith(".sql")).sort();
  // What sorts after it (the landing funnel, 2026-12-02; the MSSE packs, 2026-12-11; ...) must change no profile
  // or sign-up function, or this test would be applying the new migration before a later definition it never sees.
  const later = files.filter(f => f > NEW_MIG);
  const redefines = later.filter(f => /create (or replace )?function public\.(handle_new_user|profiles_[a-z_]+|can_sync|consent_status_for|account_held|track_signup[a-z_]*)\(/i.test(fs.readFileSync(path.join(MIG, f), "utf8")));
  check(files.includes(NEW_MIG) && redefines.length === 0, "the new migration runs after every earlier one; no later migration redefines a profile or sign-up function", { later, redefines });
  const apply = async (f) => db.exec(fs.readFileSync(path.join(MIG, f), "utf8").replace(/create extension if not exists (pg_cron|pg_net)[^;]*;/g, ""));
  for (const f of files) { if (f >= NEW_MIG) break; await apply(f); }
  const q = async (s, p) => { try { return { rows: (await db.query(s, p)).rows }; } catch (e) { return { error: e.message }; } };
  const one = async (s, p) => { const r = await q(s, p); return r.error ? { error: r.error } : r.rows[0]; };
  const mk = (email, meta, provider, confirmed) => q("insert into auth.users (email, raw_user_meta_data, raw_app_meta_data, email_confirmed_at) values ($1, $2, $3, $4) returning id",
    [email, JSON.stringify(meta || {}), JSON.stringify({ provider: provider || "email" }), confirmed ? new Date().toISOString() : null]);
  const prof = (id) => one("select birth_year, country, consent_status, role, acq_source from public.profiles where id = $1", [id]);
  const counted = (id) => one("select count(*)::int n, max(metric) metric, bool_or(team) team from public.signup_counted where user_id = $1", [id]);
  const daily = async (metric, team) => (await one("select coalesce(sum(n), 0)::int n from public.account_daily where metric = $1 and team = $2", [metric, team])).n;
  const confirm = (id) => q("update auth.users set email_confirmed_at = now() where id = $1", [id]);

  // ── before ──
  check((await one("select public.minor_accounts_enabled() v")).v === true, "before: the production switch is on (family accounts), as live");
  const gOld = (await mk("g-old@mailbox.org", {}, "google", true)).rows[0].id;
  const eOld = (await mk("e-old@mailbox.org", {}, "email", false)).rows[0].id;
  check((await prof(gOld)).consent_status === "incomplete" && (await one("select public.can_sync($1) v", [gOld])).v === false && (await counted(gOld)).n === 0,
    "before: a Google sign-up without a birth year is 'incomplete', can't sync and isn't counted (the old rule)");

  // ── the migration, with its backfill ──
  await apply(NEW_MIG);
  check((await prof(gOld)).consent_status === "not_required" && (await one("select public.can_sync($1) v", [gOld])).v === true, "backfill: the earlier Google account is now not_required and syncs");
  const cg = await counted(gOld);
  check(cg.n === 1 && cg.metric === "signup_google" && cg.team === false, "backfill: and is counted once (signup_google, not team)", cg);
  check((await prof(eOld)).consent_status === "not_required" && (await counted(eOld)).n === 0, "backfill: an unconfirmed email sign-up isn't counted yet");
  await confirm(eOld);
  check((await counted(eOld)).n === 1, "backfill: counted once Auth confirms its email");

  // ── email ──
  await db.exec(`select set_config('examstdy.acq', '', false)`);
  const before = await daily("signup_email", false);
  const e = await q(`with t as (select set_config('examstdy.acq', '', true)) insert into auth.users (email, raw_user_meta_data, raw_app_meta_data) values ('aspirant@mailbox.org', $1, '{"provider":"email"}') returning id`,
    [JSON.stringify({ timezone: "Asia/Kolkata", acq_source: "facebook", acq_campaign: "upsc-pyq", acq_content: "dynasties" })]);
  check(!e.error, "email: a sign-up with only an email is accepted", e.error);
  const eid = e.rows[0].id;
  const p = await prof(eid);
  check(p.birth_year === null && p.country === null && p.consent_status === "not_required" && p.role === "student", "email: no birth year or country, not_required, a student", p);
  check((await one("select public.can_sync($1) v", [eid])).v === true && (await one("select public.account_held($1) v", [eid])).v === false && (await one("select public.exam_build_adult($1) v", [eid])).v === true,
    "email: it syncs, isn't held, and exam requests may email it");
  check(p.acq_source === "facebook", "email: its ad tags are saved (save_acquisition without a birth year)", p);
  const sa = await one("select public.save_acquisition($1, 'google', 'x', 'y') v", [eid]);
  check(sa.v === false, "email: the tags are saved once only", sa);
  check((await counted(eid)).n === 0, "email: not counted before its email is confirmed");
  await confirm(eid);
  const ce = await counted(eid);
  check(ce.n === 1 && ce.metric === "signup_email" && ce.team === false && (await daily("signup_email", false)) === before + 1, "email: counted once at confirmation (signup_email, real)", ce);
  await q("update public.profiles set consent_status = 'not_required', grade = 11 where id = $1", [eid]);
  await q("update auth.users set email_confirmed_at = now() where id = $1", [eid]);
  check((await daily("signup_email", false)) === before + 1, "email: later writes don't count it again");
  await q("update public.profiles set created_at = now() - interval '3 days' where id = $1", [eid]);
  await q("select public.purge_unfinished_signups()");
  check((await one("select count(*)::int n from auth.users where id = $1", [eid])).n === 1, "email: the purge of unfinished sign-ups leaves it alone");

  // ── google ──
  const g = (await mk("g-new@mailbox.org", {}, "google", true)).rows[0].id;
  const cgn = await counted(g);
  check(cgn.n === 1 && cgn.metric === "signup_google" && (await prof(g)).consent_status === "not_required", "google: counted when its profile is made (signup_google), not_required", cgn);

  // ── team ──
  const t1 = (await mk("staffer@examstdy.com", {}, "email", true)).rows[0].id;
  const t2 = (await mk("tester@example.com", {}, "google", true)).rows[0].id;
  check((await counted(t1)).team === true && (await counted(t2)).team === true && (await counted(g)).team === false, "team: an @examstdy.com address and a test address are counted as the team's; others aren't");
  const own = await one("select (public.account_daily_net(current_date - 1, current_date + 1, false)) r");
  check(!own.error, "team: the dashboard's net counts still read (account_daily_net)", own.error);

  // ── minors and countries ──
  const m = await mk("teen@mailbox.org", { birth_year: Y - 15, country: "IN" });
  check(!!m.error && /adults_only/.test(m.error), "minors: an under-18 birth year is still refused (adults_only)", m.error);
  const us = await mk("us-adult@mailbox.org", { birth_year: Y - 30, country: "US" });
  check(!!us.error && /region_closed/.test(us.error), "countries: a profile given another country with a birth year still gets region_closed (the parent form's path)", us.error);
  const anywhere = await mk("anywhere@mailbox.org", { timezone: "America/New_York" });
  check(!anywhere.error && (await prof(anywhere.rows[0].id)).consent_status === "not_required", "countries: a one-step sign-up from anywhere (no country) is accepted", anywhere.error);
  process.exit(L.summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
