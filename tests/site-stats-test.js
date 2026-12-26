#!/usr/bin/env node
/*
 * The owner's admin dashboard, server side (20261119000001_site_stats.sql in
 * PGlite with the Supabase stand-ins of phase4c-sql-test.js), the "track"
 * Edge Function (run in Node as tests/payments-edge-test.js runs the payment
 * functions: TypeScript stripped, Deno and supabase-js stand-ins) and
 * track.js's rules for when nothing is sent (in a VM):
 *   - access: every admin_* function refuses anon and a signed-in non-admin;
 *     the tables are closed to anon and authenticated (RLS, no grants); only
 *     the service role records events and runs the job;
 *   - track_event(): unknown types, bad session ids and bad heartbeats are
 *     refused; optional fields that don't fit (an email or a phone number in
 *     a utm tag, a bad path, country, language) are dropped, not the event;
 *     no column for an IP address or a user agent; the limits per tab
 *     session (300 events and 240 heartbeats a day, 30 a minute);
 *   - the stats: visits, page views, new and returning, engaged time
 *     (average, median), sources from the first page view, (continued),
 *     the funnel, own traffic left out unless asked; the same numbers before
 *     and after the daily rollup; retention (events 90 days, daily totals 25
 *     months, limits 2 days); the cron job;
 *   - learning from synced progress (staff left out), sign-ups by method and
 *     deletions (the auth.users triggers; under-18 sign-ups stopped at the
 *     birth year), accounts held; content reports and the build queue only
 *     once its table exists; the cost ledger (validation, totals by month
 *     and category, per sign-up and per learner) and verified revenue only;
 *   - the Edge Function: 204 always; other sites' pages, bots, empty user
 *     agents, oversized bodies and TRACK_ENABLED=0 record nothing; it never
 *     reads the caller's address; the events it passes on are recorded;
 *   - track.js: nothing sent (and nothing stored) with Do Not Track, Global
 *     Privacy Control, a known minor (device guest, age entry,
 *     SATPREP_ACCOUNT.minorHere()), on 127.0.0.1 / localhost, with the mock
 *     backend or under automation; the test sink lifts only the host,
 *     backend and automation rules.
 *   node tests/site-stats-test.js   (PGlite: PGLITE_DIR, tests/node_modules or SATPREP_TOOLS)
 */
const path = require("path");
const fs = require("fs");
const vm = require("vm");
const { spawnSync } = require("child_process");

if (!process.execArgv.includes("--experimental-strip-types")) {
  const r = spawnSync(process.execPath, ["--experimental-strip-types", "--no-warnings", __filename, ...process.argv.slice(2)], { stdio: "inherit" });
  process.exit(r.status === null ? 1 : r.status);
}

const { check, info, summary, pgliteDir } = require("./lib");
const { pathToFileURL } = require("url");
require("node:module").register(pathToFileURL(path.join(__dirname, "edge", "hooks.mjs")).href);

const ROOT = path.resolve(__dirname, "..");
const MIG = path.join(ROOT, "supabase", "migrations");
const STUBS = /const STUBS = `([\s\S]*?)`;/.exec(fs.readFileSync(path.join(__dirname, "phase4c-sql-test.js"), "utf8"))[1];
const ENV = { SITE_URL: "https://app.test/", SITE_ORIGINS: "https://app.test", SUPABASE_URL: "https://proj.test", SUPABASE_SERVICE_ROLE_KEY: "service" };
const handlers = {};
globalThis.Deno = { env: { get: (k) => ENV[k] }, serve: (h) => { handlers.current = h; } };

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
  // Auth fills raw_app_meta_data (its provider); the shared stand-in has no such column.
  await db.exec("alter table auth.users add column raw_app_meta_data jsonb default '{}'::jsonb");
  // And email_confirmed_at (a sign-up counts once its email is confirmed: 20261206000001_real_signups.sql).
  await db.exec("alter table auth.users add column email_confirmed_at timestamptz");
  const files = fs.readdirSync(MIG).filter(f => f.endsWith(".sql") && !/_switch_on_/.test(f)).sort();
  for (const f of files) {
    try { await db.exec(fs.readFileSync(path.join(MIG, f), "utf8").replace(/create extension if not exists (pg_cron|pg_net)[^;]*;/g, "")); }
    catch (e) { check(false, "migration runs: " + f, e.message); process.exit(summary() ? 1 : 0); }
  }
  check(files.includes("20261119000001_site_stats.sql"), "every migration runs, 20261119000001_site_stats.sql among them", files.slice(-3));

  const q = async (sql, params) => { try { return { rows: (await db.query(sql, params)).rows }; } catch (e) { return { error: e.message }; } };
  const one = async (sql, params) => (await db.query(sql, params)).rows[0];
  const as = async (role, uid, fn) => {
    await db.exec(`set role ${role}; select set_config('request.jwt.claim.sub', '${uid || ""}', false);`);
    try { return await fn(); } finally { await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false);"); }
  };
  const Y = new Date().getFullYear();
  // A new auth user; its email confirmed unless unconfirmed (Auth confirms a Google sign-up at once).
  const mk = async (email, meta, provider, unconfirmed) => (await db.query("insert into auth.users (email, raw_user_meta_data, raw_app_meta_data, email_confirmed_at) values ($1, $2, $3, $4) returning id",
    [email, JSON.stringify(meta || {}), JSON.stringify(provider ? { provider } : {}), unconfirmed ? null : new Date().toISOString()])).rows[0].id;
  const today = (await one("select public.ist_today()::text d")).d;
  // A parent's PIN (family picker): set before the first child, as the parent page does (set_parent_pin()).
  const pinFor = async (parent) => { await db.query("insert into public.family_pins (parent_id, pin_hash) values ($1, extensions.crypt('2580', extensions.gen_salt('bf', 4))) on conflict do nothing", [parent]); await require("./lib").unlockParent(db, parent); };
  const day = (n) => (await_day(n));
  function await_day(n) { const d = new Date(today + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }

  const ADMIN = await mk("owner@school.test", { birth_year: Y - 40, country: "IN" }, "email");
  const S1 = await mk("s1@school.test", { birth_year: Y - 25, country: "IN" }, "email");
  const S2 = await mk("s2@school.test", { birth_year: Y - 30, country: "IN" }, "google");
  await db.query("insert into public.staff (user_id) values ($1)", [ADMIN]);

  // ── Access ──
  const calls = [
    ["admin_traffic_stats", "$1::date, $1::date, false"], ["admin_learning_stats", "$1::date, $1::date, false"],
    ["admin_account_stats", "$1::date, $1::date, false"], ["admin_content_stats", "$1::date, $1::date"],
    ["admin_money_stats", "$1::date, $1::date, false"], ["admin_add_cost", "$1::date, 'ads', 10, '', ''"], ["admin_delete_cost", "1"],
    ["admin_traffic_days", "$1::date, $1::date, false, null, null"], ["admin_cost_gst_base", "$1::date, $1::date"],
  ];
  for (const [fn, args] of calls) {
    const params = args.includes("$1") ? [today] : [];
    const anon = await as("anon", null, () => q(`select public.${fn}(${args}) r`, params));
    const student = await as("authenticated", S1, () => q(`select public.${fn}(${args}) r`, params));
    check(/permission denied/.test(anon.error || "") && /not_admin/.test(student.error || ""), fn + ": anon has no execute; a signed-in student gets not_admin", { anon: anon.error, student: student.error });
  }
  const adm = (sql, params) => as("authenticated", ADMIN, () => q(sql, params));
  const traffic = async (from, to, own) => (await adm("select public.admin_traffic_stats($1::date, $2::date, $3) r", [from, to, !!own])).rows[0].r;
  check(!(await adm("select public.admin_traffic_stats($1::date, $1::date, false) r", [today])).error, "admin_traffic_stats: the admin role gets the numbers");
  const badRange = await adm("select public.admin_traffic_stats($1::date, $2::date, false) r", [today, day(-1)]);
  const tooLong = await adm("select public.admin_traffic_stats($1::date, $2::date, false) r", [day(-900), today]);
  check(/invalid range/.test(badRange.error || "") && /invalid range/.test(tooLong.error || ""), "admin stats: a range that ends before it starts, or longer than 25 months, is refused", [badRange.error, tooLong.error]);
  for (const t of ["site_events", "site_event_limits", "site_daily", "site_rollup_days", "account_daily", "cost_entries"]) {
    const rA = await as("anon", null, () => q(`select * from public.${t}`));
    const rS = await as("authenticated", ADMIN, () => q(`select * from public.${t}`));
    const iS = await as("authenticated", ADMIN, () => q(t === "cost_entries" ? "insert into public.cost_entries (day, category, amount_inr) values (current_date, 'ads', 1)" : t === "site_events" ? `insert into public.site_events (type, session) values ('page_view', '${SESSION(1)}')` : `delete from public.${t}`));
    check(!!rA.error && !!rS.error && !!iS.error, t + ": no read or write for anon or a signed-in user (even the admin: only through the functions)", { rA: rA.error, rS: rS.error, iS: iS.error });
  }
  for (const fn of ["track_event('{}'::jsonb)", "site_stats_maintain()", "site_rows(current_date, current_date)", "site_rollup_rows(current_date, current_date, false)", "ist_today()"]) {
    const r1 = await as("anon", null, () => q("select public." + fn));
    const r2 = await as("authenticated", ADMIN, () => q("select public." + fn));
    check(/permission denied/.test(r1.error || "") && /permission denied/.test(r2.error || ""), fn.split("(")[0] + ": not callable by anon or authenticated (service role and the functions only)", [r1.error, r2.error]);
  }
  const cols = (await db.query("select column_name from information_schema.columns where table_schema = 'public' and table_name = 'site_events'")).rows.map(r => r.column_name);
  check(!cols.some(c => /ip|addr|agent|user_id|email|cookie/.test(c)) && cols.includes("session") && cols.includes("is_returning"), "site_events: no column for an IP address, user agent, account or email", cols);
  check(!!(await one("select command from cron.jobs where name = 'examstdy-site-stats'")) && /site_stats_maintain/.test((await one("select command from cron.jobs where name = 'examstdy-site-stats'")).command), "cron: the daily rollup and retention job is scheduled");

  // ── track_event(): validation and limits ──
  const track = async (ev) => (await one("select public.track_event($1::jsonb) r", [JSON.stringify(ev)])).r;
  const base = (n, extra) => Object.assign({ type: "page_view", session: SESSION(n), path: "/neet/", device: "desktop", lang: "en", country: "IN", returning: false }, extra || {});
  check(await track({ type: "nope", session: SESSION(1) }) === "invalid" && await track({ type: "page_view", session: "abc" }) === "invalid" &&
    await track({ type: "heartbeat", session: SESSION(1) }) === "invalid" &&
    await track({ type: "heartbeat", session: SESSION(1), value: 300 }) === "invalid" && await track({ type: "heartbeat", session: SESSION(1), value: "30" }) === "invalid",
  "track_event: an unknown type, a bad session id, a heartbeat without 1-60 seconds: refused");
  check((await one("select public.track_event('[]'::jsonb) r")).r === "invalid" && (await one("select public.track_event(null) r")).r === "invalid", "track_event: not an object: refused");
  // Bare counts (no session: the visitor's age isn't known).
  const bareRefused = [];
  for (const t of ["heartbeat", "signup_started", "signup_completed", "sign_in", "set_completed", "mock_completed"]) bareRefused.push(await track({ type: t, value: 30 }));
  check(bareRefused.every(x => x === "invalid"), "track_event: without a session id only page views and the first funnel steps are taken (no heartbeats, sign-ups or practice events)", bareRefused);
  const bareOk = [await track({ type: "page_view", path: "/neet/", landing: true, ref: "www.bing.com", utm_source: "fb", device: "mobile", country: "in", lang: "hi", returning: true, own: true, value: 99, session: "" }),
    await track({ type: "exam_picked", exam: "neet" }), await track({ type: "first_question", exam: "neet" }), await track({ type: "free_limit_reached", exam: "neet" })];
  const bareRows = (await db.query("select * from public.site_events where session is null order by id")).rows;
  check(bareOk.every(x => x === "ok") && bareRows.length === 4 && bareRows[0].lang === null && bareRows[0].is_returning === null && bareRows[0].own === false && bareRows[0].value === 1 &&
    bareRows[0].ref_host === "bing.com" && bareRows[0].utm_source === "fb" && bareRows[0].country === "IN" && bareRows[0].device === "mobile" && bareRows.slice(1).every(r => r.value === 0),
  "track_event: a bare count keeps only the day, type, path, exam, referrer, tags, device and country (language, returning, own and values dropped; a landing page view marked)", bareRows[0]);
  const forced = await q("insert into public.site_events (type, session, lang) values ('heartbeat', null, 'en')");
  check(!!forced.error, "site_events: the table itself refuses a bare row with a session-only type or detail", forced.error);
  // The sign-up funnel's steps (20261208000001_funnel_steps.sql): bare counts, the same shape as the others.
  const newBare = [];
  for (const type of ["qlink_answered", "signup_opened", "signup_submitted"]) newBare.push(await track({ type, path: "/upsc-pre/", exam: "upsc-pre", device: "mobile", country: "IN", lang: "en", returning: true, own: true, value: 3 }));
  const nb = (await db.query("select * from public.site_events where type in ('qlink_answered', 'signup_opened', 'signup_submitted') order by id")).rows;
  check(newBare.every(x => x === "ok") && nb.length === 3 && nb.every(r => r.session === null && r.lang === null && r.is_returning === null && r.own === false && r.value === 0 && r.exam === "upsc-pre" && r.device === "mobile" &&
    new Date(r.ts).getTime() === new Date(bareRows[0].ts).getTime()),
  "track_event: qlink_answered, signup_opened and signup_submitted are taken as bare counts (no session, language, returning, own or value; the day only)", nb);
  check(await track({ type: "signup_started", path: "/" }) === "invalid" && await track({ type: "signup_completed", path: "/" }) === "invalid", "track_event: signup_started and signup_completed still need a session (full events only)");
  const forced2 = await q("insert into public.site_events (type, session, lang) values ('signup_opened', null, 'en')");
  check(!!forced2.error && !(await q("insert into public.site_events (type) values ('signup_submitted')")).error, "site_events: a bare signup_submitted row is allowed, with no session-only detail", forced2.error);
  check((await db.query("select count(*)::int n from public.site_event_limits")).rows[0].n === 0, "track_event: bare counts write nothing to the per-tab limits list");
  check(await track(base(903, { type: "qlink_answered", exam: "upsc-pre" })) === "ok" && (await one("select count(*)::int n from public.site_events where session = $1 and type = 'qlink_answered'", [SESSION(903)])).n === 1,
    "track_event: the new steps as full events once an adult is known (with a session)");
  await track(base(900, { path: "/NEET/<script>", exam: "NEET", ref: "WWW.Google.com", utm_source: "me@mail.com", utm_medium: "9876543210", utm_campaign: "in-launch-upsc-2612", utm_content: "a-v1",
    device: "phablet", lang: "EN", country: "in", own: "yes", returning: true, type: "set_completed", value: 99999, extra: "x" }));
  const r900 = await one("select * from public.site_events where session = $1", [SESSION(900)]);
  check(r900 && r900.path === null && r900.exam === "neet" && r900.ref_host === "google.com" && r900.utm_source === null && r900.utm_medium === null &&
    r900.utm_campaign === "in-launch-upsc-2612" && r900.utm_content === "a-v1" && r900.device === null && r900.lang === "en" && r900.country === "IN" && r900.own === false && r900.is_returning === true && r900.value === 10000,
  "track_event: fields that don't fit are dropped (a bad path, an email or phone number in a tag, an unknown device), the rest normalised (www. off, lower and upper case); own only for true; value capped", r900);
  check(new Date(r900.ts).getUTCSeconds() === 0, "track_event: the time is kept to the minute only");
  // 30 a minute.
  const burst = [];
  for (let i = 0; i < 31; i++) burst.push(await track(base(901, { type: "exam_picked" })));
  check(burst.slice(0, 30).every(x => x === "ok") && burst[30] === "limited", "track_event: at most 30 events a minute per session", burst.slice(-2));
  // 300 events and 240 heartbeats a day (the counters set near the limit; the minute moved on).
  await track(base(902));
  await db.query("update public.site_event_limits set n = 299, hb = 239, minute = minute - interval '5 minutes' where session = $1", [SESSION(902)]);
  const d1 = await track(base(902)), d2 = await track(base(902));
  const h1 = await track(base(902, { type: "heartbeat", value: 30 })), h2 = await track(base(902, { type: "heartbeat", value: 30 }));
  check(d1 === "ok" && d2 === "limited" && h1 === "ok" && h2 === "limited", "track_event: at most 300 events and 240 heartbeats (two hours) a day per session", [d1, d2, h1, h2]);
  await db.exec("delete from public.site_events; delete from public.site_event_limits;");

  // ── Traffic: a small known day (adult tabs and bare counts), then several ──
  // Insert as the database would, with chosen days and times. n null: a bare count.
  const ins = async (n, type, d, extra) => {
    const bare = n === null;
    const e = Object.assign({ path: "/", exam: null, ref_host: null, utm_source: null, utm_medium: null, utm_campaign: null, utm_content: null, device: "desktop",
      lang: bare ? null : "en", country: "IN", is_returning: bare ? null : false, own: false, value: 0, minute: 0 }, extra || {});
    await db.query(`insert into public.site_events (ts, day, type, path, exam, ref_host, utm_source, utm_medium, utm_campaign, utm_content, session, device, lang, country, is_returning, own, value)
      values (($2::date + time '06:00') + make_interval(mins => $17::int), $2::date, $1, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
    [type, d, e.path, e.exam, e.ref_host, e.utm_source, e.utm_medium, e.utm_campaign, e.utm_content, bare ? null : SESSION(n), e.device, e.lang, e.country, e.is_returning, e.own, e.value, e.minute]);
  };
  const D = day(-2);
  // Adult tab 1: lands from Instagram (utm), picks NEET, answers, finishes a set, signs up; 90 s engaged.
  await ins(1, "page_view", D, { path: "/neet/", exam: "neet", utm_source: "instagram", utm_medium: "paid", utm_campaign: "launch", utm_content: "a-v1", device: "mobile", value: 1 });
  await ins(1, "page_view", D, { path: "/", minute: 1, device: "mobile" });
  await ins(1, "exam_picked", D, { exam: "neet", minute: 1, device: "mobile" });
  await ins(1, "first_question", D, { exam: "neet", minute: 2, device: "mobile" });
  await ins(1, "set_completed", D, { exam: "neet", value: 10, minute: 5, device: "mobile" });
  await ins(1, "signup_started", D, { minute: 6, device: "mobile" });
  await ins(1, "signup_completed", D, { minute: 7, device: "mobile" });
  for (let i = 0; i < 3; i++) await ins(1, "heartbeat", D, { value: 30, minute: 2 + i, device: "mobile" });
  // Adult tab 2: lands from google.com, returning, Hindi, hits the free limit; 30 s engaged.
  await ins(2, "page_view", D, { path: "/upsc-pre/", exam: "upsc-pre", ref_host: "google.com", is_returning: true, lang: "hi", value: 1 });
  await ins(2, "free_limit_reached", D, { exam: "upsc-pre", minute: 9 });
  await ins(2, "heartbeat", D, { value: 30, minute: 3 });
  // Adult tab 3: direct, from the US, bounces. Tab 4: our own admin browser.
  await ins(3, "page_view", D, { path: "/", country: "US", value: 1 });
  await ins(4, "page_view", D, { path: "/admin-test/", own: true, value: 1 });
  await ins(4, "heartbeat", D, { value: 30, own: true });
  // Adult tab 5: from the day before, past midnight (no landing today); finishes a mock.
  await ins(5, "heartbeat", D, { value: 30 });
  await ins(5, "mock_completed", D, { exam: "neet", value: 50 });
  // Bare counts (age not known): three page loads, a back/forward page view, and the first funnel steps.
  await ins(null, "page_view", D, { path: "/", utm_source: "facebook", device: "mobile", value: 1 });
  await ins(null, "page_view", D, { path: "/jee-main/", exam: "jee-main", value: 1 });
  await ins(null, "page_view", D, { path: "/neet/", exam: "neet", ref_host: "bing.com", device: "tablet", country: "AE", value: 1 });
  await ins(null, "page_view", D, { path: "/" });
  await ins(null, "exam_picked", D, { exam: "jee-main" });
  await ins(null, "first_question", D, { exam: "jee-main" });
  await ins(null, "free_limit_reached", D, { exam: "jee-main" });
  // The sign-up steps (bare counts): a question link answered, the sign-up screen opened twice, its button pressed once.
  await ins(null, "qlink_answered", D, { path: "/upsc-pre/", exam: "upsc-pre", device: "mobile" });
  await ins(null, "signup_opened", D, { path: "/upsc-pre/", exam: "upsc-pre", device: "mobile" });
  await ins(null, "signup_opened", D, { path: "/neet/", exam: "neet" });
  await ins(null, "signup_submitted", D, { path: "/upsc-pre/", exam: "upsc-pre", device: "mobile" });

  let t = await traffic(D, D);
  const tot = t.totals;
  const topKey = (k) => Object.fromEntries((t.top[k] || []).map(x => [x.key, x]));
  check(tot.page_views === 8 && tot.page_loads === 6 && tot.sessions === 4 && tot.adult_page_views === 4 && tot.new_sessions === 3 && tot.returning_sessions === 1 && t.hidden_own === 1,
    "traffic: all visitors 8 page views and 6 page loads (bare counts included); adults 4 tabs, 3 new and 1 returning; our own tab left out and counted as hidden", { tot, hidden: t.hidden_own });
  check(tot.engaged_seconds === 150 && Number(tot.engaged_avg_seconds) === 37.5 && Number(tot.engaged_median_seconds) === 30 && tot.engaged_sessions === 3,
    "traffic: engaged time (adults only) in total (150 s), average (37.5 s) and median (30 s) per adult tab", tot);
  const src = topKey("source");
  check(src.instagram.events === 1 && src.instagram.sessions === 1 && src.instagram.value === 1 && src.facebook.events === 1 && src.facebook.sessions === 0 &&
    src["(direct)"].events === 2 && src["(direct)"].sessions === 1 && src["google.com"].events === 1 && src["bing.com"].events === 1 && src["(continued)"].events === 0 && src["(continued)"].sessions === 1,
  "traffic: sources as page loads from all visitors (bare counts too) and as adult tabs with their sign-ups; a tab from the day before is '(continued)'", src);
  check(topKey("campaign").launch && topKey("content")["a-v1"] && topKey("medium").paid && topKey("ref")["google.com"].sessions === 1 && topKey("ref")["bing.com"].sessions === 0, "traffic: campaigns, ads (utm_content), medium and referring sites");
  const pages = topKey("page"), exams = topKey("exam");
  check(pages["/"].events === 4 && pages["/neet/"].events === 2 && !pages["/admin-test/"] && exams.neet.events === 3 && exams.neet.value === 1 && exams["jee-main"].events === 2 && exams["jee-main"].sessions === 0 && topKey("mock").neet.events === 1,
    "traffic: top pages and exams count every visitor (bare counts too), adult tabs apart; sets and mocks finished; not our own pages", { pages, exams });
  const dev = topKey("device"), ctry = topKey("country"), lng = topKey("lang");
  check(dev.mobile.events === 2 && dev.desktop.events === 3 && dev.tablet.events === 1 && ctry.IN.events === 4 && ctry.US.events === 1 && ctry.AE.events === 1 && lng.hi.sessions === 1 && lng.en.sessions === 3 && lng.en.events === 0,
    "traffic: device and country per page load (all visitors); language per adult tab only", { dev, ctry, lng });
  const f = Object.fromEntries(t.funnel.map(x => [x.step, x]));
  check(t.funnel.map(x => x.step + ":" + x.basis + ":" + x.n).join() === "landing:count:6,exam_picked:count:2,qlink_answered:count:1,first_question:count:2,free_limit_reached:count:2,signup_opened:count:2,signup_submitted:count:1,signup_started:adults:1,signup_completed:adults:1,set_completed:adults:1" &&
    f.landing.sessions === 3 && f.exam_picked.sessions === 1,
  "funnel: landing, exam picked, question-link answer, first question, free limit, sign-up opened and submitted as counts from all visitors (bare counts too); started, completed and set as adult tabs", t.funnel);
  check(t.events.signup_completed.events === 1 && t.days.length === 1 && t.days[0].sessions === 4 && t.days[0].page_loads === 6 && t.days[0].page_views === 8 && t.days[0].signups === 1, "traffic: events by type and the daily trend");
  const own = await traffic(D, D, true);
  check(own.totals.sessions === 5 && own.totals.page_views === 9 && own.hidden_own === 0 && own.include_own === true && (own.top.page || []).some(x => x.key === "/admin-test/"), "traffic: include_own counts our own browser's tabs too");

  // More days, then the rollup gives the same numbers.
  await ins(6, "page_view", day(-1), { path: "/jee-main/", exam: "jee-main", utm_source: "facebook" });
  await ins(7, "page_view", day(-5), { path: "/" });
  await ins(8, "page_view", today, { path: "/" });
  const before = await traffic(day(-6), today);
  const m1 = (await one("select public.site_stats_maintain() r")).r;
  const after = await traffic(day(-6), today);
  const rolled = (await db.query("select day::text from public.site_rollup_days order by day")).rows.map(r => r.day);
  check(m1.rolled_days === 3 && rolled.join() === [day(-5), D, day(-1)].join() && !rolled.includes(today), "rollup: every finished India day with events is rolled once (not today)", { m1, rolled });
  const strip = (x) => JSON.stringify(Object.assign({}, x, { totals: Object.assign({}, x.totals, { engaged_median_seconds: 0, median_days: 0 }) }));
  check(strip(before) === strip(after), "rollup: the stats are the same before and after the days are rolled up", { before: before.totals, after: after.totals });
  check((await one("select public.site_stats_maintain() r")).r.rolled_days === 0, "rollup: a second run rolls nothing again");
  // Retention: events after 90 days, daily totals after 25 months, limits after 2 days.
  await ins(9, "page_view", day(-90), {});
  await ins(10, "page_view", day(-89), {});
  await db.query("insert into public.site_daily (day, own, metric, key, events, sessions, value) values ($1, false, 'total', '', 1, 1, 0), ($2, false, 'total', '', 1, 1, 0)", [day(-800), day(-700)]);
  await db.query("insert into public.site_rollup_days (day) values ($1), ($2)", [day(-800), day(-700)]);
  await db.query("insert into public.site_event_limits (session, day) values ($1, $2), ($3, $4)", [SESSION(11), day(-2), SESSION(12), day(-1)]);
  await db.query("insert into public.account_daily (day, metric, n) values ($1, 'deleted', 1)", [day(-800)]);
  const m2 = (await one("select public.site_stats_maintain() r")).r;
  const left = (await one("select (select count(*) from public.site_events where day = $1)::int a, (select count(*) from public.site_events where day = $2)::int b, (select count(*) from public.site_daily where day = $3)::int c, (select count(*) from public.site_daily where day = $4)::int d, (select count(*) from public.site_event_limits)::int e, (select count(*) from public.account_daily where day = $3)::int f",
    [day(-90), day(-89), day(-800), day(-700)]));
  check(left.a === 0 && left.b === 1 && left.c === 0 && left.d > 0 && left.e === 1 && left.f === 0, "retention: events 90 days (today and the 89 days before), daily totals 25 months, limits 2 days", { m2, left });
  const old = await traffic(day(-700), day(-700));
  check(old.totals.sessions === 1, "rolled-up days answer after their events are gone");

  // ── Learning (synced progress; staff left out) ──
  const prog = async (u, key, value) => db.query("insert into public.progress (user_id, key, value) values ($1, $2, $3) on conflict (user_id, key) do update set value = excluded.value", [u, key, JSON.stringify(value)]);
  await prog(S1, "sat-prep-daily", { [D]: { q: 20, c: 15 }, [day(-1)]: { q: 5, c: 3 }, "bad-key": { q: 99 }, [day(-40)]: { q: 7 } });
  await prog(S1, "sat-prep-study-time", { [D]: 1200, [day(-1)]: 300, [day(-3)]: "x" });
  await prog(S1, "sat-prep-scores", { [D]: { reading: [], irt: { rw: [0.5], math: [0.6, 0.7] } } });
  await prog(S1, "sat-prep-tests", [{ date: D, v: 2 }, { date: day(-60), v: 2 }]);
  await prog(S2, "xp.neet.scores", { [day(-1)]: { irt: { bio: [0.4], phy: [0.5] } } });
  await prog(S2, "sat-prep-daily", { [day(-1)]: { q: 10 } });
  await prog(ADMIN, "sat-prep-daily", { [D]: { q: 1000 } });
  const learn = async (own) => (await adm("select public.admin_learning_stats($1::date, $2::date, $3) r", [day(-6), today, !!own])).rows[0].r;
  const ln = await learn(false);
  const byExam = Object.fromEntries(ln.by_exam.map(x => [x.exam, x]));
  check(ln.totals.questions === 35 && ln.totals.learners === 2 && ln.totals.sets === 5 && ln.totals.minutes === 25 && ln.totals.sat_full_tests === 1,
    "learning: questions (35), learners (2), scored sets (5), minutes (25) and SAT full tests (1) in the dates; bad keys and values ignored; staff left out", ln.totals);
  check(byExam.sat && byExam.sat.learners === 1 && byExam.sat.sets === 3 && byExam.sat.sat_full_tests === 1 && byExam.neet && byExam.neet.sets === 2, "learning: by exam (SAT and NEET)", ln.by_exam);
  check(ln.active.weekly === 2 && ln.active.monthly === 2 && ln.active.last_day === 0 && ln.days.length === 7 && ln.days.find(x => x.day === D).questions === 20, "learning: active learners weekly, monthly and on the last day; by day", ln.active);
  check((await learn(true)).totals.questions === 1035, "learning: include_own counts staff accounts too");

  // ── Accounts: sign-ups by method, deletions, held ──
  let ac = (await adm("select public.admin_account_stats($1::date, $1::date, false) r", [today])).rows[0].r;
  check(ac.totals.email === 1 && ac.totals.google === 1 && ac.totals.signups === 2, "accounts: sign-ups today by method (Auth's provider; the admin's own sign-up left out: 1 email, 1 Google)", ac.totals);
  // One-step sign-up (20261209000001_one_step_signup.sql): a sign-up counts once its email is
  // confirmed or it is Google's, with no birth year; only an unconfirmed one stays unfinished.
  const kid = await mk("kid-google@school.test", {}, "google");   // a Google sign-up, no birth year: counted
  await db.query("delete from auth.users where id = $1", [kid]);
  const gone = await mk("gone@school.test", { birth_year: Y - 33, country: "IN" }, "email");
  await db.query("delete from auth.users where id = $1", [gone]);
  const oldUnfinished = await mk("old@school.test", {}, "email");
  await db.query("update public.profiles set created_at = now() - interval '2 days' where id = $1", [oldUnfinished]);
  await db.query("select public.purge_unfinished_signups()");
  const unconf = await mk("unconfirmed@school.test", {}, "email", true);   // never confirmed, then deleted
  await db.query("delete from auth.users where id = $1", [unconf]);
  const kept = (await one("select count(*)::int n from auth.users where id = $1", [oldUnfinished])).n;
  ac = (await adm("select public.admin_account_stats($1::date, $1::date, false) r", [today])).rows[0].r;
  check(ac.totals.signups === 5 && ac.totals.email === 3 && ac.totals.google === 2 && ac.totals.deleted === 2 && ac.totals.unfinished_signups_deleted === 1 && ac.totals.started_not_finished === 1 && ac.totals.still_unfinished === 0 && kept === 1 && !("under18_stopped" in ac.totals),
    "accounts (20261206000001 and 20261209000001 one-step sign-up): sign-ups are confirmed or Google accounts, with or without a birth year (5: 3 email, 2 Google); the Google one and a finished account deleted are deletions (2); only a never-confirmed sign-up deleted is unfinished (1); the purge leaves a day-old account without a birth year alone", { ...ac.totals, kept });
  const fail = await q("insert into auth.users (email, raw_user_meta_data) values ('teen@school.test', $1) returning id", [JSON.stringify({ birth_year: Y - 15, country: "IN" })]);
  check(!!fail.error && ac.now.staff === 1 && ac.now.accounts === 3, "accounts: an under-18 birth year makes no account (adults first) and no count; accounts now leave staff out", { err: fail.error, now: ac.now });
  await db.query("update public.profiles set birth_year = $2 where id = $1", [S2, Y - 30]);
  await db.exec("alter table public.profiles disable trigger profiles_adults_only");
  await db.query("update public.profiles set birth_year = $2 where id = $1", [S2, Y - 16]);
  await db.exec("alter table public.profiles enable trigger profiles_adults_only");
  ac = (await adm("select public.admin_account_stats($1::date, $1::date, false) r", [today])).rows[0].r;
  check(ac.now.held === 1, "accounts: an under-18 account made before the switch counts as held", ac.now);
  // Parent accounts, Phase 0 (20261124000001_minors_phase0.sql): an under-18's practice is never in the learning numbers.
  const lnHeld = await learn(false), lnHeldOwn = await learn(true);
  check(lnHeld.totals.questions === 25 && lnHeld.totals.learners === 1 && !lnHeld.by_exam.some(x => x.exam === "neet") && lnHeldOwn.totals.questions === 1025,
    "phase 0: an under-18's practice (held) is left out of the learning numbers, include_own or not", { off: lnHeld.totals, own: lnHeldOwn.totals });
  await db.query("update public.profiles set birth_year = $2 where id = $1", [S2, Y - 30]);
  check((await learn(false)).totals.questions === 35, "phase 0: back to an adult's birth year, their practice counts again");

  // Phase 0, both switch positions: child profiles aren't sign-ups or deletions, aren't learners, and are counted as children.
  // The account counters are put back afterwards, so the checks further down see the same numbers.
  await db.exec("create temp table account_daily_p0 as select * from public.account_daily");
  for (const on of [true, false]) {
    await db.exec(`update public.app_settings set minor_accounts = ${on}, updated_at = now();`);
    const tag = "phase 0 (minor accounts " + (on ? "on" : "off") + "): ";
    const stats = async (own) => (await adm("select public.admin_account_stats($1::date, $1::date, $2) r", [today, !!own])).rows[0].r;
    const st0 = await stats(false);
    await db.exec("update public.app_settings set minor_accounts = true, updated_at = now();");
    const PAR = await mk(`parent-${on}@school.test`, { birth_year: Y - 41, country: "IN", account_role: "parent" }, "email");
    const kidUser = await mk(`child-${on ? "a" : "b"}0000000-0000-4000-8000-000000000000@children.invalid`, { timezone: "Asia/Kolkata" }, "email");
    await pinFor(PAR);
    const added = (await one("select public.add_family_child($1::uuid, $2, 'Kid', '4826', array['sat'], '2026-11-e', 'weekly', 'uid:' || $1::uuid::text, '13-17') r", [PAR, kidUser])).r;
    await db.exec(`update public.app_settings set minor_accounts = ${on}, updated_at = now();`);
    await prog(kidUser, "sat-prep-daily", { [today]: { q: 40 } });
    await prog(kidUser, "xp.neet.scores", { [today]: { irt: { bio: [0.4] } } });
    const st1 = await stats(false);
    const parentRole = (await one("select role from public.profiles where id = $1", [PAR])).role;
    check(added.state === "ok" && parentRole === "parent" && st1.totals.signups - st0.totals.signups === 1 && st1.totals.email - st0.totals.email === 1,
      tag + "the parent's sign-up counts; the child's auth user (@children.invalid) doesn't", { added, d: st1.totals.signups - st0.totals.signups });
    check(st1.now.parents === st0.now.parents + 1 && st1.now.children === st0.now.children + 1 && typeof st1.now.parents === "number",
      tag + "admin_account_stats: now.parents and now.children (counts only)", st1.now);
    const lnKid = await learn(false), lnKidOwn = await learn(true);
    check(lnKid.totals.questions === 35 && lnKid.totals.learners === 2 && lnKidOwn.totals.questions === 1035 && !lnKid.days.some(x => x.learners > 2),
      tag + "a child's practice is never in the learning numbers, include_own or not", { off: lnKid.totals, own: lnKidOwn.totals });
    const mnKid = (await adm("select public.admin_money_stats($1::date, $2::date, false) r", [day(-6), today])).rows[0].r;
    check(mnKid.learners === 2, tag + "nor in the money page's learners", mnKid.learners);
    // Removing the child (as remove_child / the family function: the auth user goes) isn't a deletion.
    await db.query("delete from auth.users where id = $1", [kidUser]);
    const st2 = await stats(false);
    check(st2.totals.deleted === st1.totals.deleted && st2.now.children === st0.now.children, tag + "removing a child isn't counted as a deleted account", { before: st1.totals.deleted, after: st2.totals.deleted });
    // A child profile made some other way (not @children.invalid) but marked 'child': not a deletion either.
    const odd = await mk(`odd-child-${on}@school.test`, { birth_year: Y - 40, country: "IN" }, "email");
    await db.query("update public.profiles set role = 'child' where id = $1", [odd]);
    await db.query("delete from auth.users where id = $1", [odd]);
    check((await stats(false)).totals.deleted === st1.totals.deleted, tag + "a profile with role child isn't counted as deleted");
    await db.query("delete from auth.users where id = $1", [PAR]);
  }
  await db.exec("update public.app_settings set minor_accounts = false, updated_at = now();");
  await db.exec("delete from public.account_daily; insert into public.account_daily select * from account_daily_p0; drop table account_daily_p0;");

  // ── Content: reports and the build queue ──
  await db.exec("alter table public.content_reports disable trigger content_report_limit");
  await db.query("insert into public.content_reports (user_id, item_id, item_rev, pack, reason, app_version, status) values ($1, 'neet:q1', 1, 'neet', 'typo', 'web-1', 'open'), ($1, 'neet:q1', 1, 'neet', 'unclear', 'web-1', 'open'), ($1, 'neet:q2', 1, 'neet', 'typo', 'web-1', 'open')", [S1]);
  await db.query("update public.content_reports set status = 'fixed' where item_id = 'neet:q2'");
  await db.exec("alter table public.content_reports enable trigger content_report_limit");
  let ct = (await adm("select public.admin_content_stats($1::date, $1::date) r", [today])).rows[0].r;
  check(ct.items.open === 1 && ct.items.fixed === 1 && ct.reports.open === 2 && ct.reasons.typo === 1 && ct.top_open[0].item === "neet:q1",
    "content: open and fixed items and reports, open reports by reason, the top open items", ct);
  // The exam builder's queue (20261118000004_exam_builder.sql); read through to_regclass, so this works without that migration too.
  check(ct.build_queue && ct.build_queue.requests === 0 && ct.build_queue.top.length === 0, "content: the exam build queue (its table exists), empty", ct.build_queue);
  await db.exec(`insert into public.exam_build_requests (name_norm, display_name, status, request_count) values ('cat', 'CAT <b>', 'queued', 5), ('gate', 'GATE', 'building', 2);
    insert into public.exam_build_requests (name_norm, display_name, status, request_count, reason) values ('xy', 'XY', 'rejected', 9, 'not an exam');`);
  ct = (await adm("select public.admin_content_stats($1::date, $1::date) r", [today])).rows[0].r;
  check(ct.build_queue && ct.build_queue.requests === 7 && ct.build_queue.by_status.queued === 1 && ct.build_queue.top.length === 2 && ct.build_queue.top[0].name === "CAT <b>",
    "content: the build queue's requests by status and the most requested still waiting, rejected and live left out", ct.build_queue);

  // ── Money: the cost ledger and verified revenue ──
  const add = (d, cat, amt, src, note) => adm("select public.admin_add_cost($1::date, $2, $3::numeric, $4, $5) r", [d, cat, amt, src || "", note || ""]);
  const bad = [await add(today, "travel", 10), await add(today, "ads", 0), await add(today, "ads", -5), await add(today, "ads", "1.234"), await add(day(40), "ads", 10),
    await add(today, "ads", 10, "x".repeat(81)), await add(today, "ads", 10, "", "y".repeat(301))];
  check(bad.every(r => /invalid/.test(r.error || "")), "costs: an unknown category, 0 or less, more than 2 decimals, a day over a month ahead, a long source or note: refused", bad.map(r => r.error));
  const stu = await as("authenticated", S1, () => q("select public.admin_add_cost(current_date, 'ads', 10, '', '') r"));
  check(/not_admin/.test(stu.error || ""), "costs: a student can't add one");
  const id1 = (await add(D, "ads", "1500.50", "Meta Ads", "launch test")).rows[0].r;
  await add(D, "ai", 300, "Anthropic");
  await add(day(-40), "hosting", 700, "Render");
  const row1 = await one("select * from public.cost_entries where id = $1", [id1]);
  check(row1.created_by === ADMIN && Number(row1.amount_inr) === 1500.5 && row1.source === "Meta Ads", "costs: added by the admin (created_by), amount and source kept", row1);
  const money = async (from, to) => (await adm("select public.admin_money_stats($1::date, $2::date, false) r", [from, to])).rows[0].r;
  let mn = await money(day(-6), today);
  check(Number(mn.costs.total) === 1800.5 && Number(mn.costs.by_category.ads) === 1500.5 && mn.costs.entries.length === 2 && mn.costs.by_month.length >= 1 && mn.costs.entries_all_time === 3,
    "money: costs in the dates, by category and month, and the entries", mn.costs);
  check(mn.signups === 5 && Number(mn.cost_per_signup) === Number((1800.5 / 5).toFixed(2)) && mn.learners === 2 && Number(mn.cost_per_learner) === 900.25, "money: cost per sign-up and per active learner", { s: mn.signups, cps: mn.cost_per_signup, l: mn.learners, cpl: mn.cost_per_learner });
  check(Number(mn.revenue.verified_inr) === 0 && mn.revenue.payments === 0 && mn.revenue.recorded_all_time === 0, "money: no payments, no revenue");
  await db.query(`insert into public.payments (payer_id, beneficiary_id, plan, pack_id, billing, period, rzp_order_id, amount_paise, currency, status, paid_at) values
    ($1, $1, 'exam-yearly', 'neet', 'order', 'year', 'order_A1', 99900, 'INR', 'paid', now()),
    ($1, $1, 'exam-yearly', 'neet', 'order', 'year', 'order_A2', 99900, 'INR', 'created', null),
    ($1, $1, 'exam-yearly', 'neet', 'order', 'year', 'order_A3', 50000, 'INR', 'refunded', now())`, [S1]);
  mn = await money(day(-6), today);
  check(Number(mn.revenue.verified_inr) === 999 && mn.revenue.payments === 1 && mn.revenue.refunded === 1 && mn.revenue.recorded_all_time === 3, "money: revenue is payments the server verified (paid) only: not created, not refunded", mn.revenue);
  const del = await adm("select public.admin_delete_cost($1) r", [id1]);
  check(del.rows[0].r === 1 && Number((await money(day(-6), today)).costs.total) === 300, "costs: the admin removes one entered by mistake");

  // The dashboard's test data (tests/fixtures/admin-stats-fixture.js) has the functions' shape.
  const FIX = require(path.join(__dirname, "fixtures", "admin-stats-fixture.js"));
  const real = {
    traffic: await traffic(day(-6), today), learning: await learn(false), accounts: (await adm("select public.admin_account_stats($1::date, $2::date, false) r", [day(-6), today])).rows[0].r,
    content: (await adm("select public.admin_content_stats($1::date, $2::date) r", [day(-6), today])).rows[0].r, money: await money(day(-6), today),
  };
  const keys = (o) => Object.keys(o || {}).sort().join();
  const diff = [];
  for (const [name, r] of Object.entries(real)) {
    const fx = FIX(name, { from: day(-6), to: today });
    if (keys(fx) !== keys(r)) diff.push(name + ": " + keys(fx) + " vs " + keys(r));
    for (const k of ["totals", "active", "now", "reports", "items", "costs", "revenue", "range"]) if (r[k] && typeof r[k] === "object" && keys(fx[k]) !== keys(r[k])) diff.push(name + "." + k + ": " + keys(fx[k]) + " vs " + keys(r[k]));
    if (Array.isArray(r.days) && r.days[0] && keys(fx.days[0]) !== keys(r.days[0])) diff.push(name + ".days[]: " + keys(fx.days[0]) + " vs " + keys(r.days[0]));
  }
  check(diff.length === 0, "the dashboard's test data has the same keys as admin_traffic/learning/account/content/money_stats()", diff);

  // ── The Money tab's GST base (20261204000001_cost_gst_base.sql) ──
  {
    const add = (d, cat, amt, src, note) => adm("select public.admin_add_cost($1::date, $2, $3, $4, $5) r", [d, cat, amt, src, note]);
    const gstBase = async (from, to) => (await adm("select public.admin_cost_gst_base($1::date, $2::date) r", [from, to])).rows[0].r;
    const before = await gstBase(day(-700), today);
    const t0 = Number(before.total);
    const old = day(-400);
    for (const [d, cat, amt, src, note] of [[old, "ads", 1000, "Meta Ads before GST", ""], [old, "ads", 500, "Meta", "spend BEFORE   gst"], [old, "ads", 300, "Meta invoice", ""],
                                            [old, "ai", 200, "before GST", ""], [today, "ads", 250, "Meta Ads beforeGST", ""]]) await add(d, cat, amt, src, note);
    // 501 newer costs: admin_money_stats() returns the newest 500 entries only.
    for (let i = 0; i < 501; i++) await add(today, "other", 1, "bulk", "");
    const g = await gstBase(day(-700), today);
    const mOld = g.months.find(x => x.month === old.slice(0, 7));
    const mn500 = (await adm("select public.admin_money_stats($1::date, $2::date, false) r", [day(-700), today])).rows[0].r;
    check(Number(mOld.ads_before_gst) === 1500 && Number(g.total) - t0 === 1750 && mn500.costs.entries.length === 500 && !mn500.costs.entries.some(e => e.day === old),
      "admin_cost_gst_base: per month, the ad costs marked \"before GST\" (any case or spacing, in source or note; not an invoice, not another category), also past the 500 entries admin_money_stats() returns", { months: g.months, total: g.total, t0 });
    const bad = await adm("select public.admin_cost_gst_base($1::date, $2::date) r", [today, day(-1)]);
    check(/invalid range/.test(bad.error || "") && keys(g) === "months,range,total", "admin_cost_gst_base: a bad range is refused; range, months and total only", bad.error);
  }

  // ── The dashboard's days (20261203000001_dashboard_days.sql) ──
  {
    const days = async (from, to, own, dim, key) => adm("select public.admin_traffic_days($1::date, $2::date, $3, $4, $5) r", [from, to, !!own, dim || null, key || null]);
    const tr = await traffic(day(-6), today);
    const d = (await days(day(-6), today)).rows[0].r;
    const sum = (k) => d.days.reduce((s, x) => s + Number(x[k]), 0);
    const fn = (k) => Number(tr.funnel.find(x => x.step === k).events);
    check(d.days.length === 7 && sum("visits") === Number(tr.totals.page_loads) && sum("page_views") === Number(tr.totals.page_views) && sum("practice_starts") === fn("first_question") &&
      sum("exams_picked") === fn("exam_picked") && sum("free_limit") === fn("free_limit_reached") && sum("signups") === Number(tr.funnel.find(x => x.step === "signup_completed").sessions) &&
      d.filter === null && d.days.every(x => x.f_visits === null && x.f_signups === null),
      "admin_traffic_days: per day, the same visits, page views, practice starts, exams picked, free limit and sign-ups as admin_traffic_stats(); no filter, no filtered columns", { visits: sum("visits"), loads: tr.totals.page_loads, starts: sum("practice_starts"), first: fn("first_question") });
    const tops = [];
    for (const dim of ["source", "campaign", "device"]) for (const x of (tr.top[dim] || []).slice(0, 2)) {
      const f = (await days(day(-6), today, false, dim, x.key)).rows[0].r;
      const fv = f.days.reduce((s, y) => s + Number(y.f_visits), 0), fs = f.days.reduce((s, y) => s + Number(y.f_signups), 0);
      if (fv !== Number(x.events) || fs !== Number(x.value) || f.filter.dim !== dim || f.filter.key !== x.key) tops.push({ dim, key: x.key, fv, events: x.events, fs, value: x.value });
    }
    check(tops.length === 0 && (tr.top.source || []).length > 0, "admin_traffic_days: with one source, campaign or device, its visits and sign-ups add up to admin_traffic_stats()'s top lists", tops);
    const own1 = (await days(day(-6), today, true)).rows[0].r;
    check(own1.days.reduce((s, x) => s + Number(x.visits), 0) === Number((await traffic(day(-6), today, true)).totals.page_loads), "admin_traffic_days: test traffic in only when asked, as admin_traffic_stats()");
    const bad = [await days(day(-6), today, false, "lang", "en"), await days(day(-6), today, false, "source", null), await days(day(-6), today, false, "source", "x".repeat(201)), await days(today, day(-1))];
    check(bad.slice(0, 3).every(r => /invalid filter/.test(r.error || "")) && /invalid range/.test(bad[3].error || ""), "admin_traffic_days: another dimension, a missing or long key, a bad range: refused", bad.map(r => r.error));
    const fx = FIX("days", { from: day(-6), to: today });
    const fxc = FIX("days", { from: day(-6), to: today, dim: "campaign", key: "x" });
    const fr = (await days(day(-6), today, false, "campaign", "x")).rows[0].r;
    check(keys(fx) === keys(d) && keys(fx.days[0]) === keys(d.days[0]) && keys(fxc.filter) === keys(fr.filter), "the dashboard's test data has admin_traffic_days()' keys", { fx: keys(fx), real: keys(d), fday: keys(fx.days[0]), rday: keys(d.days[0]) });
  }

  // ── Team accounts (20261122000001_team_accounts.sql) ──
  const T1 = await mk("tester@ExamStdy.com", { birth_year: Y - 28, country: "IN" }, "email");          // team by its address
  const T2 = await mk("friend@mail.test", { birth_year: Y - 27, country: "IN" }, "google");           // team once the admin adds it
  const NOT = await mk("someone@examstdy.com.evil.example", { birth_year: Y - 30, country: "IN" }, "email");
  const isTeam = async (u) => (await one("select public.is_team_account($1) r", [u])).r;
  check(await isTeam(ADMIN) && await isTeam(T1) && !(await isTeam(T2)) && !(await isTeam(NOT)) && !(await isTeam(S1)),
    "team: staff and @examstdy.com addresses (any case) are team accounts; a look-alike domain and an ordinary account aren't");
  // Phase 0: a team parent's children are team accounts too; their auth users were never counted, so nothing is taken off for them.
  {
    await db.exec("create temp table account_daily_p0 as select * from public.account_daily");
    const signupsDiff = async () => {
      const t = (await adm("select public.admin_account_stats($1::date, $1::date, false) r", [today])).rows[0].r, o = (await adm("select public.admin_account_stats($1::date, $1::date, true) r", [today])).rows[0].r;
      return { signups: o.totals.signups - t.totals.signups, children: o.now.children - t.now.children, tc: t.now.children };
    };
    const d0 = await signupsDiff();
    await db.exec("update public.app_settings set minor_accounts = true, updated_at = now();");
    const TP = await mk("parent@examstdy.com", { birth_year: Y - 39, country: "IN", account_role: "parent" }, "email");
    const OP = await mk("parent-other@school.test", { birth_year: Y - 39, country: "IN", account_role: "parent" }, "email");
    const TK = await mk("child-c0000000-0000-4000-8000-000000000000@children.invalid", {}, "email");
    const OK = await mk("child-d0000000-0000-4000-8000-000000000000@children.invalid", {}, "email");
    await pinFor(TP); await pinFor(OP);
    const a1 = (await one("select public.add_family_child($1::uuid, $2, 'Kid', '4826', array['sat'], '2026-11-e', 'weekly', 'uid:' || $1::uuid::text, '13-17') r", [TP, TK])).r;
    const a2 = (await one("select public.add_family_child($1::uuid, $2, 'Kid', '4826', array['sat'], '2026-11-e', 'weekly', 'uid:' || $1::uuid::text, '13-17') r", [OP, OK])).r;
    for (const on of [true, false]) {
      await db.exec(`update public.app_settings set minor_accounts = ${on}, updated_at = now();`);
      const d1 = await signupsDiff();
      check(a1.state === "ok" && a2.state === "ok" && await isTeam(TK) && await isTeam(TP) && !(await isTeam(OK)) && !(await isTeam(OP)),
        "phase 0 (minor accounts " + (on ? "on" : "off") + "): a team parent's child is a team account; another parent's child isn't");
      check(d1.signups - d0.signups === 1 && d1.children - d0.children === 1 && d1.tc - d0.tc === 1,
        "phase 0 (minor accounts " + (on ? "on" : "off") + "): only the team parent's sign-up is taken off; the team child is left out of now.children unless own accounts are included", { d0, d1 });
    }
    await db.query("delete from auth.users where id = any($1)", [[TP, OP, TK, OK]]);
    await db.exec("update public.app_settings set minor_accounts = false, updated_at = now();");
    await db.exec("delete from public.account_daily; insert into public.account_daily select * from account_daily_p0; drop table account_daily_p0;");
  }
  await prog(T1, "sat-prep-daily", { [today]: { q: 500 } });
  await prog(T2, "sat-prep-daily", { [today]: { q: 70 } });
  const lnBefore = await learn(false);
  check(lnBefore.totals.questions === 35 + 70 && lnBefore.totals.learners === 3, "team: an @examstdy.com account's practice is left out like staff (T2 isn't team yet)", lnBefore.totals);
  const stuAdd = await as("authenticated", S1, () => q("select public.admin_add_team_account('friend@mail.test', '') r"));
  const anonAdd = await as("anon", null, () => q("select public.admin_add_team_account('friend@mail.test', '') r"));
  const stuList = await as("authenticated", T1, () => q("select public.admin_list_team_accounts() r"));
  const stuRm = await as("authenticated", T1, () => q("select public.admin_remove_team_account($1) r", [T2]));
  check(/not_admin/.test(stuAdd.error || "") && /permission denied/.test(anonAdd.error || "") && /not_admin/.test(stuList.error || "") && /not_admin/.test(stuRm.error || ""),
    "team: listing, adding and removing team accounts are admin-only (a team account can't either)", [stuAdd.error, anonAdd.error, stuList.error, stuRm.error]);
  const addR = (await adm("select public.admin_add_team_account($1, $2) r", ["  Friend@Mail.test ", "Asha's test account"])).rows[0].r;
  const again = (await adm("select public.admin_add_team_account($1, '') r", ["friend@mail.test"])).rows[0].r;
  const none = (await adm("select public.admin_add_team_account($1, '') r", ["nobody@mail.test"])).rows[0].r;
  const staffR = (await adm("select public.admin_add_team_account($1, '') r", ["owner@school.test"])).rows[0].r;
  const badR = await adm("select public.admin_add_team_account($1, '') r", ["not an email"]);
  check(addR.ok && addR.user_id === T2 && again.reason === "already" && none.reason === "no-account" && staffR.reason === "staff" && /invalid/.test(badR.error || ""),
    "team: the admin adds an account by email (any case, spaces trimmed); already, no account, an admin and a bad email are answered", { addR, again, none, staffR, err: badR.error });
  const row = await one("select * from public.team_accounts where user_id = $1", [T2]);
  check(row.added_by === ADMIN && row.note === "Asha's test account", "team: who added it and the note are kept");
  const list = (await adm("select public.admin_list_team_accounts() r")).rows[0].r;
  const byId = Object.fromEntries(list.map(x => [x.user_id, x]));
  check(byId[T2] && byId[T2].email === "fr•••@mail.test" && !byId[T2].by_domain && byId[T1] && byId[T1].by_domain && byId[T1].email === "te•••@ExamStdy.com" && !byId[ADMIN] && !JSON.stringify(list).includes("friend@"),
    "team: the list shows masked emails, notes and the @examstdy.com accounts (always team); not the admins", list);
  const lnAfter = await learn(false), lnOwn = await learn(true);
  check(lnAfter.totals.questions === 35 && lnAfter.totals.learners === 2 && lnOwn.totals.questions === 35 + 70 + 500 + 1000, "team: added team accounts are left out of the learning numbers, and come back with include_own", { after: lnAfter.totals, own: lnOwn.totals });
  const acT = (await adm("select public.admin_account_stats($1::date, $1::date, false) r", [today])).rows[0].r;
  const acO = (await adm("select public.admin_account_stats($1::date, $1::date, true) r", [today])).rows[0].r;
  check(acO.totals.signups - acT.totals.signups === 3 && acO.totals.email - acT.totals.email === 2 && acO.totals.google - acT.totals.google === 1 && acT.now.team === 3 && acO.now.accounts - acT.now.accounts === 3,
    "team: their sign-ups (by method) and accounts are left out of the account numbers unless own accounts are included", { team: acT.totals, own: acO.totals, nowT: acT.now, nowO: acO.now });
  const mnT = await money(day(-6), today), mnO = (await adm("select public.admin_money_stats($1::date, $2::date, true) r", [day(-6), today])).rows[0].r;
  check(mnO.signups - mnT.signups === 3 && mnT.learners === 2 && mnO.learners === 5, "team: cost per sign-up and per learner use the numbers without team accounts", { t: [mnT.signups, mnT.learners], o: [mnO.signups, mnO.learners] });
  const ad1 = await as("authenticated", T2, () => q("select public.is_content_admin() r"));
  const ad2 = await as("authenticated", T1, () => q("select public.admin_traffic_stats($1::date, $1::date, false) r", [today]));
  const ad3 = await as("authenticated", T2, () => q("select public.admin_add_cost(current_date, 'ads', 10, '', '') r"));
  check(ad1.rows && ad1.rows[0].r === false && /not_admin/.test(ad2.error || "") && /not_admin/.test(ad3.error || ""), "team: being a team account gives no admin rights", [ad1.rows, ad2.error, ad3.error]);
  const mine = async (u) => (await as("authenticated", u, () => q("select public.my_is_team() r"))).rows[0].r;
  check(await mine(T1) === true && await mine(T2) === true && await mine(S1) === false && /permission denied/.test((await as("anon", null, () => q("select public.my_is_team() r"))).error || ""),
    "team: my_is_team() answers yes or no about the signed-in account only (not for anon)");
  const rm = (await adm("select public.admin_remove_team_account($1) r", [T2])).rows[0].r;
  check(rm === 1 && !(await isTeam(T2)) && (await learn(false)).totals.questions === 35 + 70, "team: the admin takes an account off the list and its numbers count again");
  const rmDomain = (await adm("select public.admin_remove_team_account($1) r", [T1])).rows[0].r;
  check(rmDomain === 0 && await isTeam(T1), "team: an @examstdy.com account stays team (nothing to remove)");
  await db.query("delete from auth.users where id = any($1)", [[T1, T2, NOT]]);

  // ── Two-step sign-in: an admin with a verified factor needs an aal2 session ──
  await db.exec(`create table auth.mfa_factors (id uuid primary key default gen_random_uuid(), user_id uuid, status text);`);
  const claims = async (aal) => db.exec(`select set_config('request.jwt.claims', '${JSON.stringify({ aal })}', false)`);
  check(!(await adm("select public.admin_traffic_stats($1::date, $1::date, false) r", [today])).error, "MFA: an admin without two-step sign-in isn't blocked (yet)");
  await db.query("insert into auth.mfa_factors (user_id, status) values ($1, 'unverified')", [ADMIN]);
  check(!(await adm("select public.admin_traffic_stats($1::date, $1::date, false) r", [today])).error, "MFA: an unfinished (unverified) factor doesn't count");
  await db.query("update auth.mfa_factors set status = 'verified' where user_id = $1", [ADMIN]);
  await claims("aal1");
  const mf = [];
  for (const [fn, args] of calls) mf.push(await adm(`select public.${fn}(${args}) r`, args.includes("$1") ? [today] : []));
  check(mf.every(r => /aal2_required/.test(r.error || "")), "MFA: with a verified factor, every admin stats and cost function refuses an aal1 session (aal2_required)", mf.map(r => r.error));
  await claims("aal2");
  check(!(await adm("select public.admin_traffic_stats($1::date, $1::date, false) r", [today])).error && !(await adm("select public.admin_money_stats($1::date, $1::date, false) r", [today])).error, "MFA: an aal2 session gets the numbers");
  const stu2 = await as("authenticated", S1, () => q("select public.admin_traffic_stats($1::date, $1::date, false) r", [today]));
  check(/not_admin/.test(stu2.error || ""), "MFA: an aal2 session without the admin role is still refused");
  await db.exec("drop table auth.mfa_factors; select set_config('request.jwt.claims', '', false);");

  // ── The "track" Edge Function ──
  globalThis.__EDGE_DB = db;
  handlers.current = null;
  await import(pathToFileURL(path.join(ROOT, "supabase", "functions", "track", "index.ts")).href);
  const fn = handlers.current;
  check(typeof fn === "function", "track: the Edge Function loads (TypeScript stripped; Deno and supabase-js stand-ins)");
  const src2 = fs.readFileSync(path.join(ROOT, "supabase", "functions", "track", "index.ts"), "utf8").replace(/^\s*\/\/.*$/gm, "");
  check(!/x-forwarded-for|cf-connecting-ip|x-real-ip|remoteAddr|console\./i.test(src2), "track: the code never reads the caller's address and logs nothing");
  const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
  const post = async (body, headers) => {
    const raw = typeof body === "string" ? body : JSON.stringify(body);
    const res = await fn(new Request("https://proj.test/functions/v1/track", { method: "POST", body: raw,
      headers: Object.assign({ "Content-Type": "text/plain", Origin: "https://app.test", "User-Agent": UA, "Content-Length": String(Buffer.byteLength(raw)) }, headers || {}) }));
    return res.status;
  };
  const count = async (s) => (await one("select count(*)::int n from public.site_events where session = $1", [s])).n;
  const ev = (n, extra) => Object.assign({ type: "page_view", session: SESSION(n), path: "/", device: "desktop", lang: "en", country: "IN", returning: false, own: false }, extra || {});
  const statuses = [await post(ev(100)), await post(ev(101), { Origin: "https://evil.test" }), await post(ev(102), { Origin: "" }),
    await post(ev(103), { "User-Agent": "Googlebot/2.1 (+http://www.google.com/bot.html)" }), await post(ev(104), { "User-Agent": "" }),
    await post(ev(105), { "User-Agent": "Mozilla/5.0 HeadlessChrome/131.0" }), await post(ev(106, { path: "/" + "x".repeat(2100) })), await post("not json"), await post(ev(107), { "User-Agent": "facebookexternalhit/1.1" })];
  check(statuses.every(s => s === 204), "track: always 204, whatever happens to the event", statuses);
  check(await count(SESSION(100)) === 1, "track: an event from our own pages is recorded");
  check((await Promise.all([101, 102, 103, 104, 105, 106, 107].map(n => count(SESSION(n))))).every(n => n === 0),
    "track: nothing from another site's page, no Origin, a bot (Googlebot, a headless browser, a link preview), an empty user agent or a body over 2 KB");
  await post(ev(108, { type: "heartbeat", value: 30, ip: "1.2.3.4", user_agent: UA }));
  const r108 = await one("select * from public.site_events where session = $1", [SESSION(108)]);
  check(r108 && r108.value === 30 && !JSON.stringify(r108).includes("1.2.3.4"), "track: a heartbeat is recorded with its seconds; extra fields (an address someone sent) go nowhere", r108);
  const many = [];
  for (let i = 0; i < 45; i++) many.push(await post(ev(109, { type: "exam_picked" })));
  check(await count(SESSION(109)) === 30, "track: the per-session limits hold through the function (30 a minute)", await count(SESSION(109)));
  const bareBefore = (await one("select count(*)::int n from public.site_events where session is null")).n;
  await post({ type: "page_view", path: "/upsc-pre/", landing: true, device: "mobile", country: "IN", lang: "hi", returning: true });
  await post({ type: "heartbeat", value: 30 });
  const bareAfter = (await db.query("select * from public.site_events where session is null order by id desc")).rows;
  check(bareAfter.length === bareBefore + 1 && bareAfter[0].path === "/upsc-pre/" && bareAfter[0].lang === null && bareAfter[0].is_returning === null,
    "track: a bare count (no session) is recorded with its few fields only; a bare heartbeat is not", bareAfter[0]);
  ENV.TRACK_ENABLED = "0";
  await post(ev(110));
  delete ENV.TRACK_ENABLED;
  const opt = await fn(new Request("https://proj.test/functions/v1/track", { method: "OPTIONS", headers: { Origin: "https://app.test" } }));
  check(await count(SESSION(110)) === 0 && opt.status === 204 && opt.headers.get("Access-Control-Allow-Origin") === "https://app.test", "track: TRACK_ENABLED=0 records nothing; OPTIONS answers our origin only");

  // ── track.js: bare counts until an adult is known; when nothing is sent ──
  const code = fs.readFileSync(path.join(ROOT, "track.js"), "utf8");
  const consent = require(path.join(ROOT, "consent.js"));
  function page(opts) {
    const o = opts || {};
    const store = (init) => { const m = new Map(Object.entries(init || {})); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), _m: m }; };
    const fetched = [];
    const sunk = [];
    const w = {
      location: { protocol: "https:", hostname: o.host || "examstdy.com", host: o.host || "examstdy.com", pathname: o.path || "/neet/", search: o.search || "" },
      navigator: Object.assign({ language: "en-IN", webdriver: false }, o.nav || {}),
      localStorage: store(o.local), sessionStorage: store(o.session),
      SATPREP_CONFIG: { SUPABASE_URL: "https://proj.supabase.co" },
      SATPREP_BACKEND: { choose: () => ({ kind: o.backend || "supabase" }) },
      SATPREP_ACCOUNT: o.account || (o.adult ? { minorHere: () => false, adultHere: () => true } : undefined),
      SATPREP_TEST_HOOK: o.sink ? { track: { sink: (e) => sunk.push(e) } } : undefined,
      CONSENT: consent,
      crypto: require("crypto").webcrypto,
      fetch: (url, init) => { fetched.push({ url, init }); return Promise.resolve({}); },
      matchMedia: () => ({ matches: false }), innerWidth: 1440, innerHeight: 900,
      Intl, URL, URLSearchParams, Blob, Math, JSON, Date, Array, Object, String, Number, Set, isFinite, Uint8Array, setTimeout, clearTimeout, setInterval: () => 0,
      document: { referrer: o.referrer || "", readyState: "complete", visibilityState: "visible", hasFocus: () => true, body: { dataset: {} }, addEventListener() {}, querySelectorAll: () => [] },
      addEventListener() {},
    };
    w.self = w;
    vm.runInNewContext(code, w);
    return { w, fetched, sunk, T: w.TRACK, body: (i) => JSON.parse(fetched[i].init.body) };
  }
  // Age not known: bare counts only.
  let p = page({ search: "?utm_source=instagram&utm_campaign=launch", referrer: "https://www.google.com/search?q=x", local: { "examstdy.visited": String(Date.now()) } });
  check(p.T.blocked() === null && p.T.mode() === "bare" && p.T.event("page_view") && p.fetched.length === 1, "track.js: on the live site with the age not known, a bare count is sent");
  const bare = p.body(0);
  check(p.fetched[0].url === "https://proj.supabase.co/functions/v1/track" && p.fetched[0].init.credentials === "omit" && p.fetched[0].init.keepalive === true && p.fetched[0].init.referrerPolicy === "origin" &&
    Object.keys(bare).sort().join() === "country,device,landing,path,ref,type,utm_campaign,utm_source" && bare.utm_source === "instagram" && bare.ref === "www.google.com" && bare.landing === true,
  "track.js: a bare count carries only the path, device, country and, on a page load's first page view, the referrer host and tags: no session, language, returning or own; no credentials, only our origin as referrer", bare);
  check(p.w.sessionStorage.getItem("examstdy.tab") === null && [...p.w.localStorage._m.keys()].join() === "examstdy.visited", "track.js: a bare count writes nothing to the browser's storage");
  const sentBefore = p.fetched.length;
  const dropped = ["heartbeat", "signup_started", "signup_completed", "sign_in", "set_completed", "mock_completed"].map(t => p.T.event(t, { value: 30 }));
  check(dropped.every(x => x === false) && p.fetched.length === sentBefore, "track.js: with the age not known no heartbeats, sign-up or practice events go out");
  check(p.T.event("exam_picked", { exam: "neet" }) && !("session" in p.body(1)) && p.T.once("first_question") && !p.T.once("first_question") && p.fetched.length === 3 && !("session" in p.body(2)),
    "track.js: the first funnel steps go out as bare counts (first_question once per page load)");
  const ownBare = page({ local: { "examstdy.own": "1" } });
  check(!ownBare.T.event("page_view") && ownBare.fetched.length === 0, "track.js: our own admin browser sends no bare counts");
  // An adult known: full events.
  const a = page({ adult: true, search: "?utm_source=fb" });
  check(a.T.mode() === "full" && a.T.event("page_view"), "track.js: once an adult is known, full events");
  const full = a.body(0);
  check(/^[0-9a-f]{32}$/.test(full.session) && full.lang === "en" && full.returning === false && full.own === false && full.utm_source === "fb" && full.landing === true &&
    full.country === consent.guessCountry([], Intl.DateTimeFormat().resolvedOptions().timeZone) && full.device === "desktop",
  "track.js: a full event adds a per-tab session id, language, returning and own", full);
  const visited = Number(a.w.localStorage.getItem("examstdy.visited"));
  check(a.w.sessionStorage.getItem("examstdy.tab") && visited > Date.now() - 60000 && visited <= Date.now(), "track.js: the session id in sessionStorage; examstdy.visited holds the time of the first full visit");
  a.T.event("page_view", { back: true });
  check(a.body(1).session === full.session && !a.body(1).utm_source && !a.body(1).landing, "track.js: later page views in the tab carry no tags, referrer or landing mark");
  check(a.T.event("heartbeat", { value: 30 }) && a.body(2).value === 30 && a.T.event("set_completed", { value: 10, exam: "neet" }) && a.body(3).exam === "neet", "track.js: heartbeats and practice events once an adult is known");
  const recent = page({ adult: true, local: { "examstdy.visited": String(Date.now() - 30 * 864e5) } });
  recent.T.event("page_view");
  const stale = page({ adult: true, local: { "examstdy.visited": String(Date.now() - 400 * 864e5) } });
  stale.T.event("page_view");
  const legacy = page({ adult: true, local: { "examstdy.visited": "1" } });
  legacy.T.event("page_view");
  check(recent.body(0).returning === true && stale.body(0).returning === false && Number(stale.w.localStorage.getItem("examstdy.visited")) > Date.now() - 60000 && legacy.body(0).returning === false,
    "track.js: returning means a full visit in the last 13 months; an older (or undated) note counts as new and is renewed");
  const teamFull = page({ account: { minorHere: () => false, adultHere: () => true, teamHere: () => true } });
  teamFull.T.event("page_view");
  const teamBare = page({ account: { minorHere: () => false, adultHere: () => false, teamHere: () => true } });
  teamBare.T.event("page_view");
  check(teamFull.body(0).own === true && teamBare.fetched.length === 1 && !("own" in teamBare.body(0)) && !("session" in teamBare.body(0)),
    "track.js: a signed-in team account's full events are tagged own; bare counts stay untagged");
  const ownFull = page({ adult: true, local: { "examstdy.own": "1" } });
  ownFull.T.event("page_view");
  check(ownFull.body(0).own === true, "track.js: our admin browser's full events are tagged own");
  // Nothing at all.
  const rules = [
    ["\"Don't count my visits\"", { adult: true, local: { "examstdy.nocount": "1" } }, "opt-out"],
    ["Do Not Track", { adult: true, nav: { doNotTrack: "1" } }, "dnt"], ["Global Privacy Control", { nav: { globalPrivacyControl: true } }, "dnt"],
    ["a device guest (under 18, no account)", { local: { "satprep:device-guest": "1" } }, "minor"], ["a child practised here (known minor)", { local: { "satprep:known-minor": "1" } }, "minor"], ["an under-18 birth year entered here (satprep:minor-seen)", { local: { "satprep:minor-seen": "1" } }, "minor"],
    ["account.js says a minor is here", { account: { minorHere: () => true, adultHere: () => false } }, "minor"], ["127.0.0.1", { host: "127.0.0.1" }, "test-host"], ["localhost", { host: "localhost" }, "test-host"],
    ["the mock backend", { backend: "mock" }, "backend"], ["automation (webdriver)", { nav: { webdriver: true } }, "automated"],
  ];
  for (const [name, o, why] of rules) {
    const x = page(o);
    const okSend = x.T.event("page_view") || x.T.once("first_question");
    check(x.T.blocked() === why && !okSend && x.fetched.length === 0 && x.w.sessionStorage.getItem("examstdy.tab") === null && x.w.localStorage.getItem("examstdy.visited") === null,
      "track.js: nothing sent and nothing stored with " + name, { blocked: x.T.blocked(), fetched: x.fetched.length });
  }
  // The device's old under-18 entry (satprep:age-entry) no longer decides anything (owner, 2026-11-19; account.js removes it).
  const oldEntry = page({ adult: true, local: { "satprep:age-entry": "{\"y\":2012,\"c\":\"IN\"}" } });
  check(oldEntry.T.event("page_view") && oldEntry.T.blocked() === null, "track.js: an old satprep:age-entry left in a browser doesn't block counting (an adult in this tab)", { blocked: oldEntry.T.blocked() });
  const oo = page({ adult: true });
  oo.T.event("page_view");
  oo.T.optOut(true);
  const afterOpt = oo.fetched.length;
  check(oo.T.optedOut() && oo.w.localStorage.getItem("examstdy.nocount") === "1" && oo.w.localStorage.getItem("examstdy.visited") === null && oo.w.sessionStorage.getItem("examstdy.tab") === null &&
    !oo.T.event("page_view") && oo.fetched.length === afterOpt, "track.js: \"Don't count my visits\" stops every event and removes the tab id and the visited note");
  oo.T.optOut(false);
  check(!oo.T.optedOut() && oo.T.event("page_view"), "track.js: \"Count my visits again\" undoes it");
  const sinkLocal = page({ host: "127.0.0.1", backend: "mock", nav: { webdriver: true }, sink: true });
  check(sinkLocal.T.blocked() === null && sinkLocal.T.event("page_view") && sinkLocal.sunk.length === 1 && sinkLocal.fetched.length === 0, "track.js: the test sink lifts the host, backend and automation rules (events go to the sink, not the network)");
  const sinkMinor = page({ host: "127.0.0.1", sink: true, nav: { doNotTrack: "1" } });
  const sinkKid = page({ host: "127.0.0.1", sink: true, local: { "satprep:device-guest": "1" } });
  const sinkOpt = page({ host: "127.0.0.1", sink: true, local: { "examstdy.nocount": "1" } });
  check(sinkMinor.T.blocked() === "dnt" && sinkKid.T.blocked() === "minor" && sinkOpt.T.blocked() === "opt-out" && !sinkMinor.T.event("page_view") && !sinkKid.T.event("page_view") && !sinkOpt.T.event("page_view") &&
    sinkMinor.sunk.length + sinkKid.sunk.length + sinkOpt.sunk.length === 0, "track.js: even with the test sink, the opt-out, Do Not Track and a known minor send nothing");

  info("events kept in this run: " + (await one("select count(*)::int n from public.site_events")).n);

  // ── Real sign-ups (20261206000001_real_signups.sql), on a fresh database ──
  // A copy of production's counters is migrated (before and after), then a team
  // sign-up, an unfinished one and a real one: the tile, the per-source table's
  // total and the Accounts tab agree, with and without the team.
  {
    const REAL = "20261206000001_real_signups.sql";
    const db2 = new PGlite({ extensions: { pgcrypto } });
    await db2.exec(STUBS);
    await db2.exec("alter table auth.users add column raw_app_meta_data jsonb default '{}'::jsonb; alter table auth.users add column email_confirmed_at timestamptz;");
    const run = async (f) => db2.exec(fs.readFileSync(path.join(MIG, f), "utf8").replace(/create extension if not exists (pg_cron|pg_net)[^;]*;/g, ""));
    for (const f of files.filter(f => f < REAL)) await run(f);
    const one2 = async (sql, params) => (await db2.query(sql, params)).rows[0];
    const as2 = async (uid, fn) => {
      await db2.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${uid}', false);`);
      try { return await fn(); } finally { await db2.exec("reset role; select set_config('request.jwt.claim.sub', '', false);"); }
    };
    const mk2 = async (email, meta, provider, at, unconfirmed) => (await db2.query(
      "insert into auth.users (email, raw_user_meta_data, raw_app_meta_data, email_confirmed_at, created_at) values ($1, $2, $3, $4, coalesce($5::timestamptz, now())) returning id",
      [email, JSON.stringify(meta || {}), JSON.stringify({ provider }), unconfirmed ? null : new Date().toISOString(), at || null])).rows[0].id;
    // Production on 21 Nov: two @examstdy.com accounts made before the counters (one the admin), the owner's own Google account of 19 Nov.
    const OWNER = await mk2("admin@examstdy.com", { birth_year: Y - 40, country: "IN" }, "email", "2026-11-12T10:00:00+05:30");
    const TEAM2 = await mk2("tester@examstdy.com", { birth_year: Y - 30, country: "IN" }, "email", "2026-11-12T11:00:00+05:30");
    const GMAIL = await mk2("owner.personal@gmail.com", { birth_year: Y - 40, country: "IN" }, "google", "2026-11-19T12:00:00+05:30");
    await db2.query("insert into public.staff (user_id) values ($1)", [OWNER]);
    await db2.exec(`delete from public.account_daily;
      insert into public.account_daily (day, metric, n) values ('2026-11-17', 'signup_email', 1), ('2026-11-18', 'signup_email', -1), ('2026-11-19', 'signup_email', 3),
        ('2026-11-19', 'signup_google', 6), ('2026-11-19', 'dropped_unfinished', 7), ('2026-11-20', 'deleted', 1);`);
    const acc = async (from, to, own) => (await as2(OWNER, () => db2.query("select public.admin_account_stats($1::date, $2::date, $3) r", [from, to, !!own]))).rows[0].r;
    const money2 = async (from, to, own) => (await as2(OWNER, () => db2.query("select public.admin_money_stats($1::date, $2::date, $3) r", [from, to, !!own]))).rows[0].r;
    const W = ["2026-11-15", "2026-11-21"];
    const before = { off: (await acc(...W, false)).totals, on: (await acc(...W, true)).totals, from18: (await acc("2026-11-18", "2026-11-21", false)).totals.signups };
    info("real sign-ups, before: " + JSON.stringify(before));
    check(before.off.signups === 10 && before.on.signups === 10 && before.from18 === 9 && before.off.unfinished_signups_deleted === 7,
      "real sign-ups, before (a copy of production): the old counters say 10 sign-ups for 15-21 Nov (the -1 of 18 Nov is floored to 0 per day) and 9 from 18 Nov, team left out or not; 7 unfinished removed", before);
    await run(REAL);
    const after = { off: (await acc(...W, false)).totals, on: (await acc(...W, true)).totals, m: (await money2(...W, false)).signups };
    info("real sign-ups, after: " + JSON.stringify(after));
    check(after.off.signups === 0 && after.off.started_not_finished === 0 && after.off.deleted === 0 && after.m === 0,
      "real sign-ups, after the backfill: 0 sign-ups for 15-21 Nov without the team (the pre-launch rows are team/testing), 0 started, 0 deleted; the Money tab's per sign-up the same", after);
    check(after.on.signups === 2 && after.on.google === 1 && after.on.email === 1 && after.on.started_not_finished === 7 && after.on.unfinished_signups_deleted === 7 && after.on.deleted === 1,
      "real sign-ups, after the backfill with the team: 2 (the owner's Google account; one email sign-up, deleted on 20 Nov), 7 started, not finished, 1 deleted; the hand correction (-1 on 18 Nov) cancels 17 Nov", after.on);
    const counted = (await db2.query("select user_id, day::text, metric, team from public.signup_counted order by day, metric")).rows;
    const twelve = (await acc("2026-11-12", "2026-11-12", true)).totals;
    check(counted.length === 3 && counted.every(c => c.team) && twelve.signups === 2 && (await acc("2026-11-12", "2026-11-12", false)).totals.signups === 0,
      "real sign-ups, backfill: the three accounts there are counted once, each on its day and labelled team (the two @examstdy.com ones made before the counters, now on 12 Nov)", { counted, twelve });
    // The owner puts the Gmail account on the team list (data): nothing moves, it is team already.
    await db2.query("insert into public.team_accounts (user_id, note) values ($1, 'owner')", [GMAIL]);
    check((await acc(...W, false)).totals.signups === 0 && (await acc(...W, true)).totals.signups === 2, "real sign-ups: the owner's Gmail on the team list changes nothing (already team)");

    // Today: a team sign-up, an unfinished one, a real one.
    const D2 = (await one2("select public.ist_today()::text d")).d;
    const T = await mk2("new-tester@examstdy.com", { birth_year: Y - 29, country: "IN" }, "email");
    const U = await mk2("started@mail.in", {}, "google");                                   // Google, no birth year given
    const P = await mk2("pending@mail.in", { birth_year: Y - 22, country: "IN" }, "email", null, true);   // email not confirmed
    const R = await mk2("student@mail.in", { birth_year: Y - 19, country: "IN" }, "email", null, true);
    let t0 = await acc(D2, D2, false);
    check(t0.totals.signups === 0 && t0.totals.still_unfinished === 3, "real sign-ups: an unconfirmed email sign-up isn't one yet (nor a Google one with no birth year)", t0.totals);
    await db2.query("update auth.users set email_confirmed_at = now() where id = $1", [R]);     // Auth confirms the student's email
    await db2.query("update auth.users set last_sign_in_at = now() where id = $1", [R]);        // later writes don't count it again
    const PURGE = await mk2("gone@mail.in", {}, "email");                                   // an email link, never finished
    await db2.query("update public.profiles set created_at = now() - interval '2 days' where id = $1", [PURGE]);
    await db2.query("select public.purge_unfinished_signups()");
    // Tracked visits: the student came from Facebook and finished in that tab; the team's own tab is ours.
    const tr2 = async (ev) => (await one2("select public.track_event($1::jsonb) r", [JSON.stringify(Object.assign({ path: "/", device: "mobile", country: "IN", returning: false }, ev))])).r;
    await tr2({ type: "page_view", session: SESSION(7001), landing: true, utm_source: "fb", own: false });
    await tr2({ type: "signup_completed", session: SESSION(7001), own: false });
    await tr2({ type: "page_view", session: SESSION(7002), landing: true, own: true });
    await tr2({ type: "signup_completed", session: SESSION(7002), own: true });
    const view = async (own) => {
      const a = await acc(D2, D2, own);
      const tr = (await as2(OWNER, () => db2.query("select public.admin_traffic_stats($1::date, $1::date, $2) r", [D2, !!own]))).rows[0].r;
      // admin.js's table: the tracked sign-ups per source, plus "Unknown source" for the rest (or minus the tracked ones that aren't sign-ups).
      const tracked = (tr.top.source || []).reduce((s, x) => s + Number(x.value), 0);
      const extra = a.totals.signups - tracked;
      return { tile: a.totals.signups, funnel: a.totals.signups, tracked, unknown: extra, table: tracked + extra, started: a.totals.started_not_finished, money: (await money2(D2, D2, own)).signups };
    };
    const off = await view(false), on = await view(true);
    check(off.tile === 1 && off.table === 1 && off.tracked === 1 && off.unknown === 0 && off.money === 1 && off.started === 3,
      "real sign-ups (team, unfinished, real): tile 1, the per-source table's total 1 (Facebook 1), Money's sign-ups 1; started, not finished 3 (a Google one with no birth year, an unconfirmed email, one purged)", off);
    check(on.tile === 2 && on.table === 2 && on.tracked === 2 && on.unknown === 0 && on.money === 2,
      "real sign-ups with the team: tile 2, table total 2", on);
    await db2.query("update auth.users set email_confirmed_at = now() where id = $1", [P]);
    const p1 = await view(false);
    check(p1.tile === 2 && p1.tracked === 1 && p1.unknown === 1 && p1.table === 2 && p1.started === 2,
      "real sign-ups: a sign-up with no tracked source (tracking declined) goes in an \"Unknown source\" row, so the table's total is the tile", p1);
    // A student marked as the team's afterwards: the count moves to the team, and back when unmarked.
    await as2(OWNER, () => db2.query("select public.admin_add_team_account('pending@mail.in', 'a tester') r"));
    const m1 = { off: (await acc(D2, D2, false)).totals.signups, on: (await acc(D2, D2, true)).totals.signups };
    await as2(OWNER, () => db2.query("select public.admin_remove_team_account($1) r", [P]));
    const m2 = { off: (await acc(D2, D2, false)).totals.signups, on: (await acc(D2, D2, true)).totals.signups };
    check(m1.off === 1 && m1.on === 3 && m2.off === 2 && m2.on === 3, "real sign-ups: marking an account as the team's in the Team panel moves its sign-up to the team, unmarking moves it back", { m1, m2 });
    // A test address isn't a real sign-up; deleting a counted account is a deletion, and its sign-up stays.
    await mk2("e2e@example.com", { birth_year: Y - 30, country: "IN" }, "email");
    await mk2("live@sub.resend.dev", { birth_year: Y - 30, country: "IN" }, "google");
    const x1 = { off: (await acc(D2, D2, false)).totals, on: (await acc(D2, D2, true)).totals };
    await db2.query("delete from auth.users where id = $1", [R]);
    const x2 = (await acc(D2, D2, false)).totals;
    check(x1.off.signups === 2 && x1.on.signups === 5 && x2.signups === 2 && x2.deleted === 1 && x2.unfinished_signups_deleted === 1,
      "real sign-ups: example.com and resend.dev addresses count with the team only; a counted account deleted is a deletion (its sign-up stays on its day)", { x1, x2 });
    const isT = async (e) => (await one2("select public.is_test_email($1) r", [e])).r;
    check(await isT("a@Example.COM") && await isT("b@x.example.org") && await isT("c@mail.tm") && await isT("d@resend.dev") && !(await isT("e@example.com.in")) && !(await isT("f@gmail.com")) && !(await isT(null)),
      "is_test_email(): the example domains, resend.dev and mail.tm (and subdomains); not look-alikes, real domains or nothing");
    const a2 = await as2(U, () => db2.query("select * from public.signup_counted").then(() => "read", e => e.message));
    check(/permission denied/.test(a2), "signup_counted: closed to signed-in users", a2);
    await db2.close();
  }
  process.exit(summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
