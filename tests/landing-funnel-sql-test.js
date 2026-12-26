#!/usr/bin/env node
/*
 * The landing funnel, server side (20261210000001_landing_funnel.sql) in PGlite
 * with every migration and the Supabase stand-ins of phase4c-sql-test.js:
 *   - the migration runs after all the others (and sorts last);
 *   - track_event(): the nine new types are taken as bare counts (the day
 *     only, no session, language, returning or own); lp_q_shown, lp_answered,
 *     lp_next, lp_signup_click, signup_created and signup_error keep their
 *     value (0-99, capped; not a number: 0); lp_shown, lp_score_shown,
 *     lp_try_again and the older bare counts keep none, a page view's landing
 *     mark stays; an unknown type is refused; the table itself refuses a bare
 *     row with a session-only detail; with a session they are full events;
 *   - admin_landing_funnel(): the landing pages' page loads and each step's
 *     count ('<type>:<value>'), on the landing pages' paths only (a sign-up
 *     elsewhere isn't counted), our own browsers left out unless asked, one
 *     device at a time, the same numbers before and
 *     after the daily rollup (site_daily), an unknown device refused;
 *   - access: anon has no execute, a signed-in student gets not_admin.
 *   node tests/landing-funnel-sql-test.js   (PGlite: PGLITE_DIR, tests/node_modules or SATPREP_TOOLS)
 */
const path = require("path");
const fs = require("fs");
const { pathToFileURL } = require("url");
const { check, summary, pgliteDir } = require("./lib");

const ROOT = path.resolve(__dirname, "..");
const MIG = path.join(ROOT, "supabase", "migrations");
const STUBS = /const STUBS = `([\s\S]*?)`;/.exec(fs.readFileSync(path.join(__dirname, "phase4c-sql-test.js"), "utf8"))[1];
const SESSION = (n) => n.toString(16).padStart(32, "0");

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
  await db.exec("alter table auth.users add column raw_app_meta_data jsonb default '{}'::jsonb");
  await db.exec("alter table auth.users add column email_confirmed_at timestamptz");
  const files = fs.readdirSync(MIG).filter(f => f.endsWith(".sql") && !/_switch_on_/.test(f)).sort();
  for (const f of files) {
    try { await db.exec(fs.readFileSync(path.join(MIG, f), "utf8").replace(/create extension if not exists (pg_cron|pg_net)[^;]*;/g, "")); }
    catch (e) { check(false, "migration runs: " + f, e.message); process.exit(summary() ? 1 : 0); }
  }
  // Later migrations (msse_packs, 2026-12-11, ...) may follow it: what matters is that it runs after the funnel steps.
  check(files.includes("20261210000001_landing_funnel.sql") && files.indexOf("20261210000001_landing_funnel.sql") > files.indexOf("20261208000001_funnel_steps.sql") && files.indexOf("20261208000001_funnel_steps.sql") >= 0,
    "every migration runs; the landing funnel's runs after 20261208000001_funnel_steps.sql", files.slice(-3));

  const q = async (sql, params) => { try { return { rows: (await db.query(sql, params)).rows }; } catch (e) { return { error: e.message }; } };
  const one = async (sql, params) => (await db.query(sql, params)).rows[0];
  const as = async (role, uid, fn) => {
    await db.exec(`set role ${role}; select set_config('request.jwt.claim.sub', '${uid || ""}', false);`);
    try { return await fn(); } finally { await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false);"); }
  };
  const Y = new Date().getFullYear();
  const mk = async (email) => (await db.query("insert into auth.users (email, raw_user_meta_data, raw_app_meta_data, email_confirmed_at) values ($1, $2, '{}'::jsonb, now()) returning id",
    [email, JSON.stringify({ birth_year: Y - 30, country: "IN" })])).rows[0].id;
  const ADMIN = await mk("owner@school.test"), S1 = await mk("s1@school.test");
  await db.query("insert into public.staff (user_id) values ($1)", [ADMIN]);
  const today = (await one("select public.ist_today()::text d")).d;
  const day = (n) => { const d = new Date(today + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

  // ── track_event() ──
  const track = async (ev) => (await one("select public.track_event($1::jsonb) r", [JSON.stringify(ev)])).r;
  const bare = (type, extra) => Object.assign({ type, path: "/upsc-pre/", exam: "upsc-pre", device: "mobile", country: "IN", lang: "en", returning: true, own: true }, extra || {});
  const NEW = ["lp_shown", "lp_q_shown", "lp_answered", "lp_next", "lp_score_shown", "lp_try_again", "lp_signup_click", "signup_created", "signup_error"];
  const res = [];
  for (const t of NEW) res.push(await track(bare(t, { value: 3 })));
  const rows = (await db.query("select * from public.site_events where session is null order by id")).rows;
  const val = Object.fromEntries(rows.map(r => [r.type, r.value]));
  check(res.every(x => x === "ok") && rows.length === 9 && rows.every(r => r.lang === null && r.is_returning === null && r.own === false && r.exam === "upsc-pre" && r.device === "mobile" && new Date(r.ts).getUTCSeconds() === 0),
    "track_event: the nine new types as bare counts (no session, language, returning or own; the day only)", res);
  check(val.lp_q_shown === 3 && val.lp_answered === 3 && val.lp_next === 3 && val.lp_signup_click === 3 && val.signup_created === 3 && val.signup_error === 3 && val.lp_shown === 0 && val.lp_score_shown === 0 && val.lp_try_again === 0,
    "track_event: the six numbered ones keep their value; lp_shown, lp_score_shown and lp_try_again none", val);
  await track(bare("lp_signup_click", { value: 150 })); await track(bare("lp_answered", { value: "4" })); await track(bare("qlink_answered", { value: 3 })); await track(bare("signup_opened", { value: 3 }));
  await track(bare("page_view", { landing: true, value: 50 }));
  const more = (await db.query("select type, value from public.site_events where session is null order by id offset 9")).rows.map(r => r.type + ":" + r.value);
  check(JSON.stringify(more) === JSON.stringify(["lp_signup_click:99", "lp_answered:0", "qlink_answered:0", "signup_opened:0", "page_view:1"]),
    "track_event: a value over 99 is capped, a string is 0; qlink_answered and signup_opened keep none (as before); a landing page view keeps its mark", more);
  check(await track(bare("lp_bogus")) === "invalid" && await track({ type: "lp_answered", session: "abc" }) === "invalid", "track_event: an unknown type or a bad session id is refused");
  check(await track(Object.assign(bare("lp_answered", { value: 5 }), { session: SESSION(7) })) === "ok" && (await one("select value, lang from public.site_events where session = $1", [SESSION(7)])).value === 5,
    "track_event: with a session (an adult known), a full event with its value");
  const forced = await q("insert into public.site_events (type, session, lang) values ('lp_answered', null, 'en')");
  check(!!forced.error && !(await q("insert into public.site_events (type, value) values ('lp_try_again', 0)")).error, "site_events: the table refuses a bare landing row with a session-only detail, takes a plain one", forced.error);
  await db.exec("delete from public.site_events; delete from public.site_event_limits;");

  // ── admin_landing_funnel() ──
  // Two days ago (rolled up later) and today (live): page loads and steps on two devices, one own row.
  const ins = async (type, d, device, value, own, landing, where) => db.query(
    "insert into public.site_events (ts, day, type, path, exam, device, country, value, own, session, lang, is_returning) values (($2::date + time '06:00'), $2::date, $1, $9, 'upsc-pre', $3, 'IN', $4, $5, $6, $7, $8)",
    // Our own browser is only ever a full event (a bare count is never tagged own).
    [type, d, device, landing ? 1 : value || 0, !!own, own ? SESSION(99) : null, own ? "en" : null, own ? false : null, where || "/upsc-pre/"]);
  const D = day(-2);
  for (let i = 0; i < 10; i++) await ins("page_view", D, i < 7 ? "mobile" : "desktop", 0, false, true);
  for (let i = 0; i < 6; i++) await ins("lp_shown", D, i < 4 ? "mobile" : "desktop", 0);
  for (let i = 0; i < 3; i++) await ins("lp_answered", D, "mobile", 1);
  await ins("lp_answered", D, "desktop", 1);
  await ins("lp_q_shown", D, "mobile", 2); await ins("lp_answered", D, "mobile", 2);
  await ins("lp_signup_click", D, "mobile", 10); await ins("lp_signup_click", D, "desktop", 20);
  await ins("signup_opened", D, "mobile", 0); await ins("signup_created", D, "mobile", 1); await ins("signup_error", D, "desktop", 2);
  await ins("lp_shown", D, "mobile", 0, true);   // our own browser
  await ins("page_view", today, "mobile", 0, false, true); await ins("lp_shown", today, "mobile", 0); await ins("lp_answered", today, "mobile", 1);
  // Elsewhere on the site: not the landing pages' (left out of their funnel). MPSC's landing counts.
  await ins("page_view", D, "mobile", 0, false, true, "/neet/"); await ins("page_view", D, "mobile", 0, false, false, "/upsc-pre/");
  await ins("signup_opened", D, "mobile", 0, false, false, "/neet/"); await ins("signup_created", D, "mobile", 1, false, false, "/neet/");
  await ins("page_view", D, "desktop", 0, false, true, "/mpsc-pre/"); await ins("lp_shown", D, "desktop", 0, false, false, "/mpsc-pre/");
  const adm = (sql, params) => as("authenticated", ADMIN, () => q(sql, params));
  const funnel = async (own, device) => {
    const r = await adm("select public.admin_landing_funnel($1::date, $2::date, $3, $4) r", [D, today, !!own, device || null]);
    return r.error ? { error: r.error } : r.rows[0].r;
  };
  const f0 = await funnel(false, null);
  check(f0.loads === 12 && f0.steps["lp_shown:0"] === 8 && f0.steps["lp_answered:1"] === 5 && f0.steps["lp_q_shown:2"] === 1 && f0.steps["lp_answered:2"] === 1 &&
    f0.steps["lp_signup_click:10"] === 1 && f0.steps["lp_signup_click:20"] === 1 && f0.steps["signup_opened:0"] === 1 && f0.steps["signup_created:1"] === 1 && f0.steps["signup_error:2"] === 1,
  "admin_landing_funnel: the landing pages' page loads (12: /upsc-pre/ and /mpsc-pre/, not /neet/, not a later page view) and each step by its number, on those pages only (the /neet/ sign-up left out), live and rolled-up days together; our own browser left out", f0);
  const fOwn = await funnel(true, null);
  check(fOwn.steps["lp_shown:0"] === 9, "admin_landing_funnel: include_own counts our own browser too", fOwn.steps);
  const fm = await funnel(false, "mobile"), fd = await funnel(false, "desktop");
  check(fm.loads === 8 && fm.steps["lp_shown:0"] === 5 && fm.steps["lp_answered:1"] === 4 && !fm.steps["lp_signup_click:20"] && fd.loads === 4 && fd.steps["lp_shown:0"] === 3 && fd.steps["lp_answered:1"] === 1 && fd.steps["signup_error:2"] === 1 && fm.device === "mobile",
    "admin_landing_funnel: one device at a time (its page loads and steps)", { fm, fd });
  const m1 = (await one("select public.site_stats_maintain() r")).r;
  const f1 = await funnel(false, null), fm1 = await funnel(false, "mobile");
  check(m1.rolled_days >= 1 && JSON.stringify(f1) === JSON.stringify(f0) && JSON.stringify(fm1) === JSON.stringify(fm), "admin_landing_funnel: the same numbers after the daily rollup (site_daily)", { m1, f1 });
  const daily = (await db.query("select key, events from public.site_daily where metric = 'landing' and day = $1 and not own order by key", [D])).rows;
  check(daily.some(r => r.key === "lp_answered:1|mobile|/upsc-pre/" && Number(r.events) === 3) && daily.some(r => r.key === "page_view:1|mobile|/neet/") && daily.every(r => /^[a-z_]+:\d+\|(mobile|tablet|desktop|\(unknown\))\|\/[a-z0-9/_.-]*$/.test(r.key)), "rollup: the 'landing' metric's keys are '<type>:<value>|<device>|<path>' counts", daily.slice(0, 4));
  const fu = (await adm("select public.admin_landing_funnel($1::date, $2::date, false, null, array['/upsc-pre/']) r", [D, today])).rows[0].r;
  check(fu.loads === 11 && fu.steps["lp_shown:0"] === 7, "admin_landing_funnel: p_paths picks the pages (UPSC's alone)", fu);
  check(/invalid filter/.test((await adm("select public.admin_landing_funnel($1::date, $1::date, false, null, array['not a path']) r", [today])).error || ""), "admin_landing_funnel: a bad path is refused");
  check(/invalid filter/.test((await funnel(false, "phablet")).error || ""), "admin_landing_funnel: an unknown device is refused");

  // ── Access ──
  const anon = await as("anon", null, () => q("select public.admin_landing_funnel($1::date, $1::date, false, null) r", [today]));
  const student = await as("authenticated", S1, () => q("select public.admin_landing_funnel($1::date, $1::date, false, null) r", [today]));
  check(/permission denied/.test(anon.error || "") && /not_admin/.test(student.error || ""), "admin_landing_funnel: anon has no execute; a signed-in student gets not_admin", { anon: anon.error, student: student.error });
  process.exit(summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
