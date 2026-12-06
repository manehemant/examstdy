#!/usr/bin/env node
/*
 * M0 launch measurement (supabase/migrations/20261123000001_acquisition.sql;
 * marketing/examstdy/ads/2026-11-17-launch-campaign.md section 2; compliance
 * reports/compliance/2026-11-17-launch-campaign.md C8-C10):
 *   - SQL (PGlite with the Supabase stand-ins of phase4c-sql-test.js): the
 *     whitelist (source fb|ig|facebook|instagram -> facebook/instagram,
 *     campaign and ad ^[a-z0-9-]{1,40}$, else null); saved only on a NEW
 *     ADULT STUDENT's profile (email sign-up through the user metadata, which
 *     never keeps the values; Google / email link through save_acquisition();
 *     no birth year is a normal account since 20261209000001); nothing for an under-18 (the sign-up is refused,
 *     or, with minor accounts on, the profile is made without them), a parent,
 *     an account older than a day, or a second time;
 *     students read but can't write the columns; deleting the account removes
 *     them; admin_acquisition_stats() (admin only; sign-ups and activated per
 *     source x campaign x ad);
 *   - the "account" Edge Function's action "acquisition";
 *   - backend.js: the Supabase client sends the address's utm tags with the
 *     sign-up and to the function (never fbclid), the export reads the
 *     columns; the mock mirrors the server (adult only, export, deletion);
 *   - account.js: fbclid is dropped from the address bar, never read; nothing
 *     about the tags is kept in browser storage.
 *   node tests/acquisition-test.js   (PGlite: PGLITE_DIR, tests/node_modules or SATPREP_TOOLS)
 */
const path = require("path");
const fs = require("fs");
const vm = require("vm");
const { spawnSync } = require("child_process");

if (!process.execArgv.includes("--experimental-strip-types")) {
  const r = spawnSync(process.execPath, ["--experimental-strip-types", "--no-warnings", __filename, ...process.argv.slice(2)], { stdio: "inherit" });
  process.exit(r.status === null ? 1 : r.status);
}

const { check, summary, pgliteDir } = require("./lib");
const { pathToFileURL } = require("url");
require("node:module").register(pathToFileURL(path.join(__dirname, "edge", "hooks.mjs")).href);

const ROOT = path.resolve(__dirname, "..");
const MIG = path.join(ROOT, "supabase", "migrations");
const STUBS = /const STUBS = `([\s\S]*?)`;/.exec(fs.readFileSync(path.join(__dirname, "phase4c-sql-test.js"), "utf8"))[1];
const ENV = { SITE_URL: "https://app.test/", SITE_ORIGINS: "https://app.test", SUPABASE_URL: "https://proj.test", SUPABASE_SERVICE_ROLE_KEY: "service" };
const handlers = {};
globalThis.Deno = { env: { get: (k) => ENV[k] }, serve: (h) => { handlers.current = h; } };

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
  // Auth sets it when the email is confirmed (the shared stand-in has no such column).
  await db.exec("alter table auth.users add column email_confirmed_at timestamptz");
  const files = fs.readdirSync(MIG).filter(f => f.endsWith(".sql") && !/_switch_on_/.test(f)).sort();
  for (const f of files) {
    try { await db.exec(fs.readFileSync(path.join(MIG, f), "utf8").replace(/create extension if not exists (pg_cron|pg_net)[^;]*;/g, "")); }
    catch (e) { check(false, "migration runs: " + f, e.message); process.exit(summary() ? 1 : 0); }
  }
  // Written before sign-ups were limited to India (20261207000001): other countries allowed here (tests/lib.js anySignupCountry).
  await require("./lib").anySignupCountry(db);
  check(files.includes("20261123000001_acquisition.sql"), "every migration runs, 20261123000001_acquisition.sql among them", files.slice(-2));

  const q = async (sql, params) => { try { return { rows: (await db.query(sql, params)).rows }; } catch (e) { return { error: e.message }; } };
  const one = async (sql, params) => (await db.query(sql, params)).rows[0];
  const as = async (role, uid, fn) => {
    await db.exec(`set role ${role}; select set_config('request.jwt.claim.sub', '${uid || ""}', false);`);
    try { return await fn(); } finally { await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false);"); }
  };
  const Y = new Date().getFullYear();
  let n = 0;
  const mk = async (meta, provider) => (await db.query("insert into auth.users (email, raw_user_meta_data, raw_app_meta_data) values ($1, $2, $3) returning id",
    ["u" + (++n) + "@example.com", JSON.stringify(meta || {}), JSON.stringify({ provider: provider || "email" })])).rows[0].id;
  const tryMk = async (meta) => { try { return { id: await mk(meta) }; } catch (e) { return { error: e.message }; } };
  const acqOf = async (id) => one("select acq_source, acq_campaign, acq_content from public.profiles where id = $1", [id]);
  const metaOf = async (id) => (await one("select raw_user_meta_data m from auth.users where id = $1", [id])).m;
  const adult = (extra) => Object.assign({ birth_year: Y - 25, country: "IN" }, extra || {});
  const TAGS = { acq_source: "fb", acq_campaign: "in-launch-upsc-2612", acq_content: "a-v1" };
  const noAcqKeys = (m) => !Object.keys(m || {}).some(k => /^acq_/.test(k));

  // ── The whitelist ──
  const src = async (v) => (await one("select public.acq_source_clean($1) r", [v])).r;
  const tag = async (v) => (await one("select public.acq_tag_clean($1) r", [v])).r;
  const srcIn = ["fb", "ig", "facebook", "instagram", "FB", "Instagram", "msg", "an", "facebook.com", "", null, " fb", "fb\n"];
  const srcOut = await Promise.all(srcIn.map(src));
  check(JSON.stringify(srcOut) === JSON.stringify(["facebook", "instagram", "facebook", "instagram", "facebook", "instagram", null, null, null, null, null, null, null]),
    "whitelist: source fb/ig/facebook/instagram (any case) -> facebook or instagram; msg, an, a host, padding, a newline, empty: null", srcOut);
  const tagIn = ["in-launch-upsc-2612", "a-v1", "x".repeat(40), "x".repeat(41), "A-V1", "a v1", "a_v1", "a.v1", "me@mail.com", "9876543210", "a-v1\n", "a-v1'; drop table x;--", "<script>", "", null, "हिंदी"];
  const tagOut = await Promise.all(tagIn.map(tag));
  check(JSON.stringify(tagOut) === JSON.stringify(["in-launch-upsc-2612", "a-v1", "x".repeat(40), null, null, null, null, null, null, null, null, null, null, null, null, null]),
    "whitelist: campaign and ad ^[a-z0-9-]{1,40}$ only (41 characters, capitals, spaces, _ . @, a phone number, a newline, SQL, markup, non-Latin, empty: null)", tagOut);
  const s0 = await mk(adult());
  const badCol = await q("update public.profiles set acq_source = 'twitter' where id = $1", [s0]);
  const badCol2 = await q("update public.profiles set acq_campaign = 'Not Ours' where id = $1", [s0]);
  check(!!badCol.error && !!badCol2.error, "columns: the table itself refuses a source or tag outside the whitelist", [badCol.error, badCol2.error]);

  // ── Email and password sign-up (user metadata) ──
  const e1 = await mk(adult(TAGS));
  check(JSON.stringify(await acqOf(e1)) === JSON.stringify({ acq_source: "facebook", acq_campaign: "in-launch-upsc-2612", acq_content: "a-v1" }),
    "email sign-up, adult: source, campaign and ad saved on the profile (fb -> facebook)", await acqOf(e1));
  check(noAcqKeys(await metaOf(e1)) && (await metaOf(e1)).birth_year === Y - 25, "email sign-up: the tags are never kept in the auth user's metadata (the rest is)", await metaOf(e1));
  const e2 = await mk(adult({ acq_source: "ig", acq_campaign: "In-Launch", acq_content: "x".repeat(41) }));
  check(JSON.stringify(await acqOf(e2)) === JSON.stringify({ acq_source: "instagram", acq_campaign: null, acq_content: null }), "email sign-up: ig -> instagram; a campaign or ad that isn't ours is dropped (null)", await acqOf(e2));
  const e3 = await mk(adult({ acq_source: "msg", acq_campaign: "me@mail.com", acq_content: "<b>" }));
  check(JSON.stringify(await acqOf(e3)) === JSON.stringify({ acq_source: null, acq_campaign: null, acq_content: null }) && noAcqKeys(await metaOf(e3)), "email sign-up: nothing ours: nothing saved, nothing kept", await acqOf(e3));
  const e4 = await mk(adult());
  check(JSON.stringify(await acqOf(e4)) === JSON.stringify({ acq_source: null, acq_campaign: null, acq_content: null }), "email sign-up without tags: nothing saved");
  const order = (await db.query("select tgname from pg_trigger where tgrelid = 'auth.users'::regclass and not tgisinternal and tgtype & 2 = 2 order by tgname")).rows.map(r => r.tgname);
  check(order.indexOf("auth_users_take_acq") >= 0 && order.indexOf("auth_users_take_acq") < order.indexOf("strip_auth_profile"),
    "triggers: auth_users_take_acq fires before strip_auth_profile (name order), which then drops the tags from the metadata", order);
  const held = (await one("select current_setting('examstdy.acq', true) v")).v;
  check(!held, "the values held for the sign-up don't outlive its transaction", held);

  // Under 18: refused (minor accounts off), so nothing at all is stored.
  const before = (await one("select count(*)::int n from auth.users")).n;
  const m1 = await tryMk({ birth_year: Y - 17, country: "IN", ...TAGS });
  const m2 = await tryMk({ birth_year: Y - 18, country: "IN", ...TAGS });
  const after = (await one("select count(*)::int n from auth.users")).n;
  check(/adults_only/.test(m1.error || "") && /adults_only/.test(m2.error || "") && after === before && (await one("select count(*)::int n from public.profiles where acq_source is not null")).n === 2,
    "under 18 (17, or turning 18 this year): the sign-up is refused, so neither an account nor the tags are stored anywhere", [m1.error, m2.error]);
  // Minor accounts on (family picker, 20261125000001): under-18s still make no account anywhere (no tags either); a
  // parent (an adult in India) gets one, with no tags.
  await db.exec("update public.app_settings set minor_accounts = true");
  const m3 = await tryMk({ birth_year: Y - 16, country: "US", ...TAGS });
  const m4 = await tryMk({ birth_year: Y - 12, country: "IN", ...TAGS });
  const par = await mk(adult({ account_role: "parent", ...TAGS }));
  await db.exec("update public.app_settings set minor_accounts = false");
  check(/adults_only/.test(m3.error || "") && /adults_only/.test(m4.error || ""),
    "minor accounts on: a 16-year-old in the US and a 12-year-old in India make no account (so no tags)", [m3.error, m4.error]);
  check((await one("select role from public.profiles where id = $1", [par])).role === "parent" && (await acqOf(par)).acq_source === null,
    "minor accounts on: a parent account: no tags");
  // Metadata written later never keeps tags, and doesn't change the profile.
  await db.query("update auth.users set raw_user_meta_data = raw_user_meta_data || $2::jsonb where id = $1", [e4, JSON.stringify(TAGS)]);
  check(noAcqKeys(await metaOf(e4)) && (await acqOf(e4)).acq_source === null, "metadata written after sign-up (Auth writing it back, an updateUser): the tags are dropped and nothing is saved", await metaOf(e4));
  await db.query("update auth.users set raw_user_meta_data = raw_user_meta_data || $2::jsonb where id = $1", [e1, JSON.stringify({ acq_source: "ig" })]);
  check((await acqOf(e1)).acq_source === "facebook" && noAcqKeys(await metaOf(e1)), "metadata written later can't change what was saved");

  // ── Google or email link: no birth year at first, then save_acquisition() ──
  const save = (id, s, c, a) => one("select public.save_acquisition($1, $2, $3, $4) r", [id, s, c, a]).then(r => r.r);
  const g1 = await mk({ ...TAGS }, "google");
  // One-step sign-up (20261209000001_one_step_signup.sql): no birth year is a normal account.
  check((await acqOf(g1)).acq_source === "facebook" && noAcqKeys(await metaOf(g1)), "Google sign-up with tags in the metadata: no birth year (one-step sign-up), so the tags are saved (and nothing kept in the metadata)");
  const cp = await as("authenticated", g1, () => q("select public.complete_profile($1, 'IN', null, null, null) s", [Y - 30]));
  check(!cp.error, "complete_profile: still takes an adult birth year (nothing calls it now)", cp.error);
  const g1b = await mk({}, "google");
  check(await save(g1b, "ig", "in-launch-upsc-2612", "a-v2") === true && (await acqOf(g1b)).acq_source === "instagram" && (await acqOf(g1b)).acq_content === "a-v2", "save_acquisition: a new student's profile (no birth year) takes the cleaned tags");
  check(await save(g1b, "fb", "other", "b-v1") === false && (await acqOf(g1b)).acq_source === "instagram", "save_acquisition: write once (a second call changes nothing)");
  const g2 = await mk(adult(), "google");
  check(await save(g2, "twitter", "BAD", "") === false && (await acqOf(g2)).acq_source === null, "save_acquisition: nothing that passes the whitelist: nothing saved (and the slot stays free)");
  const g3 = await mk(adult(), "google");
  await db.query("update public.profiles set created_at = now() - interval '61 minutes' where id = $1", [g3]);
  check(await save(g3, "fb", "x", "y") === false, "save_acquisition: an account made more than an hour ago: refused (new sign-ups only; tester note)");
  const g4 = await mk(adult(), "google");
  await db.query("update public.profiles set created_at = now() - interval '50 minutes' where id = $1", [g4]);
  check(await save(g4, "fb", "x", "y") === true, "save_acquisition: within the hour: saved");
  // The tester's adversarial cases (tests/m0-sql-adversarial.js, adapted).
  await db.exec(`select set_config('examstdy.acq', '{"id":"00000000-0000-0000-0000-000000000000","source":"fb"}', false)`);
  const leak = await mk(adult());
  check((await acqOf(leak)).acq_source === null, "a session-level examstdy.acq for another id isn't applied to a new sign-up", await acqOf(leak));
  await db.exec("select set_config('examstdy.acq', '', false)");
  const odd = await mk(adult({ acq_source: { x: "fb" }, acq_campaign: ["a"], acq_content: 12345678 }));
  check(JSON.stringify(await acqOf(odd)) === JSON.stringify({ acq_source: null, acq_campaign: null, acq_content: null }), "metadata values that are objects, arrays or a 7-digit number: nothing saved", await acqOf(odd));
  const part = await mk(adult(), "google");
  check(await save(part, "junk", "in-launch-upsc-2612", null) === true && await save(part, "fb", "other", "a-v2") === false && (await acqOf(part)).acq_campaign === "in-launch-upsc-2612" && (await acqOf(part)).acq_source === null,
    "write once: a partial first save holds the slot");
  const mixed = await as("authenticated", part, () => q("update public.profiles set timezone = 'Asia/Kolkata', acq_source = 'facebook' where id = $1", [part]));
  check(/permission denied/.test(mixed.error || ""), "a student's update mixing an allowed column with acq_source: refused", mixed.error);
  check(await save(null, "fb", "x", "y") === false && await save("00000000-0000-0000-0000-000000000000", "fb", "x", "y") === false, "save_acquisition: no user or an unknown one: nothing");

  // ── Access ──
  const anonSave = await as("anon", null, () => q("select public.save_acquisition($1, 'fb', 'x', 'y') r", [g2]));
  const userSave = await as("authenticated", g2, () => q("select public.save_acquisition($1, 'fb', 'x', 'y') r", [g2]));
  check(/permission denied/.test(anonSave.error || "") && /permission denied/.test(userSave.error || ""), "save_acquisition: not callable by anon or a signed-in user (service role only)", [anonSave.error, userSave.error]);
  for (const fn of ["acq_source_clean('fb')", "acq_tag_clean('x')"]) {
    const r = await as("authenticated", g2, () => q("select public." + fn));
    check(/permission denied/.test(r.error || ""), fn.split("(")[0] + ": not callable by a signed-in user", r.error);
  }
  const own = await as("authenticated", e1, () => q("select acq_source, acq_campaign, acq_content from public.profiles where id = $1", [e1]));
  const other = await as("authenticated", e2, () => q("select acq_source from public.profiles where id = $1", [e1]));
  const write = await as("authenticated", e1, () => q("update public.profiles set acq_source = 'instagram' where id = $1", [e1]));
  check(own.rows && own.rows[0].acq_source === "facebook" && other.rows && other.rows.length === 0 && /permission denied/.test(write.error || ""),
    "students read their own tags (the export), not anyone else's, and can't change them", { own: own.rows, other: other.rows, write: write.error });

  // ── Deleting the account removes them ──
  await db.query("delete from auth.users where id = $1", [e2]);
  check(!(await one("select 1 x from public.profiles where id = $1", [e2])) && (await one("select count(*)::int n from public.profiles where acq_source = 'instagram' and acq_campaign is null")).n === 0,
    "account deleted: the profile and its tags are gone");

  // ── admin_acquisition_stats() ──
  const ADMIN = await mk({ birth_year: Y - 40, country: "IN" });
  await db.query("insert into public.staff (user_id) values ($1)", [ADMIN]);
  await db.exec("delete from public.profiles where id not in (select user_id from public.staff)");
  await db.exec("delete from auth.users where id not in (select user_id from public.staff)");
  // The sign-up counters start empty here; the admin's email is confirmed (a team sign-up: staff).
  // Sign-ups are finished accounts (20261206000001_real_signups.sql): these addresses aren't test ones.
  await db.exec("delete from public.account_daily");
  await db.query("update auth.users set email_confirmed_at = now() where id = $1", [ADMIN]);
  const mkAt = async (email, meta, provider) => (await db.query("insert into auth.users (email, raw_user_meta_data, raw_app_meta_data) values ($1, $2, $3) returning id",
    [email, JSON.stringify(meta || {}), JSON.stringify({ provider: provider || "email" })])).rows[0].id;
  let m = 0;
  const mkS = (meta) => mkAt("s" + (++m) + "@learner.in", meta);
  const prog = (u, key, value) => db.query("insert into public.progress (user_id, key, value) values ($1, $2, $3) on conflict (user_id, key) do update set value = excluded.value", [u, key, JSON.stringify(value)]);
  const dayIn = async (u, plusHours) => (await one("select ((created_at + make_interval(hours => $2)) at time zone 'Asia/Kolkata')::date::text d from public.profiles where id = $1", [u, plusHours || 0])).d;
  const A = [];
  for (let i = 0; i < 3; i++) A.push(await mkS(adult({ acq_source: "fb", acq_campaign: "in-launch-upsc-2612", acq_content: "a-v1" })));
  const B1 = await mkS(adult({ acq_source: "ig", acq_campaign: "in-launch-upsc-2612", acq_content: "a-v1" }));
  const N1 = await mkS(adult());
  for (const u of [...A, B1, N1, ADMIN]) await db.query("update public.profiles set timezone = 'Asia/Kolkata' where id = $1", [u]);
  // Confirmed emails (sign-ups): two of the three facebook ones, the instagram one and the untagged one; A[2] never confirms (not a sign-up).
  for (const u of [A[0], A[1], B1, N1]) await db.query("update auth.users set email_confirmed_at = now() where id = $1", [u]);
  // A[0]: a set the next day (activated); A[1]: a set three days later (not); A[2]: answered but no scored set (not); B1: a set on the day (activated); N1: no tag, activated.
  await prog(A[0], "xp.upsc-pre.scores", { [await dayIn(A[0], 24)]: { irt: { gs: [0.5, 0.6] } } });
  await prog(A[1], "xp.upsc-pre.scores", { [await dayIn(A[1], 72)]: { irt: { gs: [0.5] } } });
  await prog(A[2], "xp.upsc-pre.scores", { [await dayIn(A[2])]: { irt: { gs: [] } } });
  await prog(B1, "sat-prep-scores", { [await dayIn(B1)]: { irt: { rw: [0.5] } } });
  await prog(N1, "xp.neet.scores", { [await dayIn(N1)]: { irt: { bio: [0.4] } } });
  await prog(ADMIN, "xp.neet.scores", { [await dayIn(ADMIN)]: { irt: { bio: [0.4] } } });
  const today = (await one("select public.ist_today()::text d")).d;
  const anonSt = await as("anon", null, () => q("select public.admin_acquisition_stats($1::date, $1::date, false) r", [today]));
  const stuSt = await as("authenticated", N1, () => q("select public.admin_acquisition_stats($1::date, $1::date, false) r", [today]));
  check(/permission denied/.test(anonSt.error || "") && /not_admin/.test(stuSt.error || ""), "admin_acquisition_stats: anon has no execute; a signed-in student gets not_admin", [anonSt.error, stuSt.error]);
  const bad = await as("authenticated", ADMIN, () => q("select public.admin_acquisition_stats($1::date, ($1::date - 1), false) r", [today]));
  check(/invalid range/.test(bad.error || ""), "admin_acquisition_stats: a range that ends before it starts is refused");
  const acqSt = async (own) => (await as("authenticated", ADMIN, () => q("select public.admin_acquisition_stats($1::date, $1::date, $2) r", [today, !!own]))).rows[0].r;
  const tile = async (own) => (await as("authenticated", ADMIN, () => q("select public.admin_account_stats($1::date, $1::date, $2) r", [today, !!own]))).rows[0].r.totals.signups;
  const st = await acqSt(false);
  const row = (s, c, a) => st.rows.find(r => r.source === s && r.campaign === c && r.content === a && !r.unknown);
  check(row("facebook", "in-launch-upsc-2612", "a-v1").signups === 2 && row("facebook", "in-launch-upsc-2612", "a-v1").activated === 1 &&
    row("instagram", "in-launch-upsc-2612", "a-v1").signups === 1 && row("instagram", "in-launch-upsc-2612", "a-v1").activated === 1 &&
    row(null, null, null).signups === 1 && row(null, null, null).activated === null && st.rows.length === 3,
  "admin_acquisition_stats: sign-ups (finished: email confirmed) and activated per source x campaign x ad (a set by the day after counts; three days later doesn't; an unconfirmed sign-up isn't one); the untagged row is sign-ups only (activated null: its practice isn't read); staff left out", st.rows);
  check(st.totals.signups === 4 && st.totals.tagged_signups === 3 && st.totals.tagged_activated === 2 && st.totals.unknown_signups === 0 && st.totals.confirmed === 4 && st.totals.tagged_confirmed === 3 &&
    !("activated" in st.totals) && st.rows[st.rows.length - 1].source === null && st.rows.every(r => r.confirmed === r.signups && r.unknown === false),
    "admin_acquisition_stats: totals (all sign-ups; tagged sign-ups and their activations only; confirmed is the same as sign-ups now); the untagged row last", st.totals);
  check(st.totals.signups === await tile(false), "admin_acquisition_stats: its sign-ups are the Sign-ups tile's (admin_account_stats) for the same dates", { acq: st.totals.signups, tile: await tile(false) });
  // The untagged account's practice isn't read: a scored set changes nothing.
  await prog(N1, "sat-prep-scores", { [await dayIn(N1)]: { irt: { rw: [0.9] } } });
  const st2 = await acqSt(false);
  check(JSON.stringify(st2) === JSON.stringify(st), "admin_acquisition_stats: untagged accounts' practice makes no difference to the numbers");
  const FX = require(path.join(__dirname, "fixtures", "admin-stats-fixture.js"))("acquisition", { from: today, to: today });
  const keys = (o) => Object.keys(o || {}).sort().join();
  check(keys(FX) === keys(st) && keys(FX.totals) === keys(st.totals) && keys(FX.range) === keys(st.range) && keys(FX.rows[0]) === keys(st.rows[0]),
    "the dashboard's test data (admin-stats-fixture.js) has admin_acquisition_stats()'s keys", { fx: keys(FX), real: keys(st) });
  // Real sign-ups (20261206000001_real_signups.sql): a team sign-up and a test address only with the toggle; a sign-up deleted since in the Unknown source row.
  const TM = await mkAt("qa@examstdy.com", adult({ acq_source: "fb", acq_campaign: "in-launch-upsc-2612", acq_content: "a-v1" }));
  const TX = await mkAt("e2e@example.com", adult({ acq_source: "fb", acq_campaign: "in-launch-upsc-2612", acq_content: "a-v1" }));
  const GONE = await mkS(adult({ acq_source: "ig", acq_campaign: "in-launch-upsc-2612", acq_content: "a-v1" }));
  for (const u of [TM, TX, GONE]) await db.query("update auth.users set email_confirmed_at = now() where id = $1", [u]);
  await db.query("delete from auth.users where id = $1", [GONE]);
  const st3 = await acqSt(false), own3 = await acqSt(true);
  const unk = st3.rows.find(r => r.unknown);
  check(st3.totals.signups === 5 && st3.totals.unknown_signups === 1 && unk && unk.signups === 1 && unk.source === null && unk.activated === null && st3.rows[st3.rows.length - 1].unknown === true,
    "admin_acquisition_stats: a sign-up deleted since (its tags gone) is in the Unknown source row (unknown: true, last); team and test addresses left out", st3);
  check(st3.totals.signups === await tile(false) && own3.totals.signups === await tile(true) && own3.totals.signups === 8 && own3.rows.find(r => r.source === "facebook").signups === 4,
    "admin_acquisition_stats: the same as the Sign-ups tile with and without the team (with it: the admin, the team account and the test address too)", { off: st3.totals, on: own3.totals, tileOff: await tile(false), tileOn: await tile(true) });
  check(!JSON.stringify(st).match(/[0-9a-f]{8}-[0-9a-f]{4}-/) && !/@/.test(JSON.stringify(st)), "admin_acquisition_stats: aggregates only (no account id or email)");
  // A content report (as a student), for the content-report admin gate below.
  const rep1 = await as("authenticated", N1, () => q("insert into public.content_reports (item_id, item_rev, pack, reason, app_version) values ('upsc-pre:q1', 1, 'upsc-pre', 'typo', 'test')"));
  check(!rep1.error, "a student sends a content report", rep1.error);
  const crNoFactor = await as("authenticated", ADMIN, () => q("select jsonb_array_length(public.admin_content_reports()) n"));
  check(!crNoFactor.error && crNoFactor.rows[0].n === 1, "admin_content_reports(): an admin without a verified factor still gets the list (as before)", crNoFactor);
  const crStudent = await as("authenticated", N1, () => q("select public.admin_content_reports()"));
  check(/not_admin/.test(crStudent.error || ""), "admin_content_reports(): a student gets not_admin (as before)", crStudent.error);
  // MFA, as the other admin functions.
  await db.exec("create table auth.mfa_factors (user_id uuid, status text)");
  await db.query("insert into auth.mfa_factors values ($1, 'verified')", [ADMIN]);
  await db.exec(`select set_config('request.jwt.claims', '{"aal":"aal1"}', false)`);
  const aal1 = await as("authenticated", ADMIN, () => q("select public.admin_acquisition_stats($1::date, $1::date, false) r", [today]));
  check(/aal2_required/.test(aal1.error || ""), "admin_acquisition_stats: with a verified factor, an aal1 session is refused", aal1.error);
  await db.exec(`select set_config('request.jwt.claims', '{"aal":"aal2"}', false)`);
  const aal2 = await as("authenticated", ADMIN, () => q("select public.admin_acquisition_stats($1::date, $1::date, false) r", [today]));
  check(!aal2.error, "admin_acquisition_stats: an aal2 session gets the numbers", aal2.error);
  // Compliance finding 5: no aal claim (claims without it, or none at all) fails closed.
  const noAal = [];
  for (const c of ['{"role":"authenticated"}', "", "not json"]) {
    await db.query("select set_config('request.jwt.claims', $1, false)", [c]);
    noAal.push((await as("authenticated", ADMIN, () => q("select public.admin_acquisition_stats($1::date, $1::date, false) r", [today]))).error || "");
    noAal.push((await as("authenticated", ADMIN, () => q("select public.admin_traffic_stats($1::date, $1::date, false) r", [today]))).error || "");
  }
  const aalOk = (await one("select public.admin_aal_ok() v")).v;
  check(noAal.every(e => /aal2_required/.test(e)), "admin gate: with a verified factor and no aal claim (or no claims), every admin function is refused (fails closed)", noAal);
  // The content reports' admin functions and table policies: the same gate (tester re-test 2026-11-18).
  const crGate = [];
  for (const c of ['{"aal":"aal1"}', '{"role":"authenticated"}', ""]) {
    await db.query("select set_config('request.jwt.claims', $1, false)", [c]);
    const list = await as("authenticated", ADMIN, () => q("select public.admin_content_reports() r"));
    const set = await as("authenticated", ADMIN, () => q("select public.admin_set_report_status('upsc-pre:q1', 'triaged') r"));
    const read = await as("authenticated", ADMIN, () => q("select count(*)::int n from public.content_reports"));
    const upd = await as("authenticated", ADMIN, () => q("update public.content_reports set status = 'fixed' where item_id = 'upsc-pre:q1' returning id"));
    crGate.push({ c, list: list.error || "ok", set: set.error || "ok", read: read.rows ? read.rows[0].n : read.error, upd: upd.rows ? upd.rows.length : upd.error });
  }
  check(crGate.every(g => /aal2_required/.test(g.list) && /aal2_required/.test(g.set) && g.read === 0 && g.upd === 0),
    "content reports: with a verified factor and an aal1 session, no aal claim or no claims, the admin list and triage are refused and the table shows and changes nothing", crGate);
  await db.exec(`select set_config('request.jwt.claims', '{"aal":"aal2"}', false)`);
  const crOk = await as("authenticated", ADMIN, () => q("select jsonb_array_length(public.admin_content_reports()) n, public.admin_set_report_status('upsc-pre:q1', 'triaged') s, (select count(*)::int from public.content_reports) r"));
  check(!crOk.error && crOk.rows[0].n === 1 && crOk.rows[0].s === 1 && crOk.rows[0].r === 1, "content reports: an aal2 session gets the list, triages and reads the table", crOk);
  const sessOk = await as("authenticated", N1, () => q("select public.admin_session_ok() v"));
  check(!sessOk.error && sessOk.rows[0].v === false, "admin_session_ok(): callable by a signed-in user; false for a student (yes or no about the caller only)", sessOk);
  check(aalOk === true || aalOk === false, "admin_aal_ok(): always true or false, never null", aalOk);
  await db.exec("drop table auth.mfa_factors; select set_config('request.jwt.claims', '', false);");

  // ── Retention: cleared 90 days after sign-up ──
  const old1 = await mk(adult(TAGS)), old2 = await mk(adult(TAGS));
  await db.query("update public.profiles set created_at = now() - interval '91 days' where id = $1", [old1]);
  await db.query("update public.profiles set created_at = now() - interval '89 days' where id = $1", [old2]);
  const purged = (await one("select public.purge_acquisition() n")).n;
  check(purged >= 1 && (await acqOf(old1)).acq_source === null && (await acqOf(old1)).acq_campaign === null && (await acqOf(old2)).acq_source === "facebook" && !!(await one("select 1 x from public.profiles where id = $1", [old1])),
    "purge_acquisition(): tags cleared 90 days after sign-up (the account stays); younger ones kept", { purged });
  const job = await one("select schedule, command from cron.jobs where name = 'examstdy-acquisition-retention'");
  check(!!job && job.schedule === "55 3 * * *" && /purge_acquisition/.test(job.command), "cron: the daily 90-day clearing is scheduled", job);
  const userPurge = await as("authenticated", old2, () => q("select public.purge_acquisition()"));
  check(/permission denied/.test(userPurge.error || ""), "purge_acquisition(): not callable by a signed-in user", userPurge.error);

  // ── The "account" Edge Function ──
  globalThis.__EDGE_DB = db;
  handlers.current = null;
  await import(pathToFileURL(path.join(ROOT, "supabase", "functions", "account", "index.ts")).href);
  const fn = handlers.current;
  const call = async (uid, body) => {
    const res = await fn(new Request("https://proj.test/functions/v1/account", { method: "POST", headers: { "Content-Type": "application/json", Origin: "https://app.test", ...(uid ? { Authorization: "Bearer " + uid } : {}) }, body: JSON.stringify(body) }));
    return { status: res.status, body: await res.json().catch(() => null) };
  };
  const G = await mk({}, "google");
  await as("authenticated", G, () => q("select public.complete_profile($1, 'IN', null, null, null) s", [Y - 22]));
  const r0 = await call(null, { action: "acquisition", source: "fb" });
  check(r0.status === 401, "function: not signed in: 401");
  const r1 = await call(G, { action: "acquisition", source: "ig", campaign: "in-launch-upsc-2612", content: "a-v1", fbclid: "IwAR123" });
  check(r1.status === 200 && r1.body.saved === true && (await acqOf(G)).acq_source === "instagram" && (await acqOf(G)).acq_content === "a-v1", "function: a new adult's tags are saved ({ saved: true })", r1);
  check(!JSON.stringify(await one("select to_jsonb(p) j from public.profiles p where id = $1", [G])).includes("IwAR"), "function: anything else in the body (fbclid) goes nowhere");
  const r2 = await call(G, { action: "acquisition", source: "fb", campaign: "x", content: "y" });
  check(r2.body.saved === false && (await acqOf(G)).acq_source === "instagram", "function: a second call saves nothing");
  const G2 = await mk({}, "google");
  await as("authenticated", G2, () => q("select public.complete_profile($1, 'IN', null, null, null) s", [Y - 22]));
  const r3 = await call(G2, { action: "acquisition", source: { x: 1 }, campaign: ["a"], content: "A-V1" });
  check(r3.status === 200 && r3.body.saved === false && (await acqOf(G2)).acq_source === null, "function: values that aren't strings or aren't ours: nothing saved", r3);
  const G3 = await mk({}, "google");
  const r4 = await call(G3, { action: "acquisition", source: "fb", campaign: "x", content: "y" });
  check(r4.body.saved === true && (await acqOf(G3)).acq_source === "facebook", "function: a new account without a birth year (one-step sign-up): saved", r4.body);
  // An under-18's account made before (the family picker refuses new ones in either switch position).
  const K = await mk({ birth_year: Y - 30, country: "US" });
  await db.exec("alter table public.profiles disable trigger profiles_adults_only");
  await db.query("update public.profiles set birth_year = $2 where id = $1", [K, Y - 16]);
  await db.exec("alter table public.profiles enable trigger profiles_adults_only");
  const r5 = await call(K, { action: "acquisition", source: "fb", campaign: "x", content: "y" });
  check(r5.status === 200 && r5.body.saved === false && (await acqOf(K)).acq_source === null, "function: an under-18's account (held): nothing saved", r5);
  const del = await call(G, { action: "delete-account" });
  check(del.status === 200 && !(await one("select 1 x from public.profiles where id = $1", [G])), "function: delete-account removes the profile with its tags", del);

  // ── backend.js, Supabase client (fake supabase-js in a VM) ──
  const consentSrc = fs.readFileSync(path.join(ROOT, "consent.js"), "utf8");
  const backendSrc = fs.readFileSync(path.join(ROOT, "backend.js"), "utf8");
  const registrySrc = fs.readFileSync(path.join(ROOT, "packs", "registry.js"), "utf8");
  const routerSrc = fs.readFileSync(path.join(ROOT, "core", "exam-router.js"), "utf8");
  // o.router: the exam router is loaded (it comes with the app's scripts); o.pathname: the page's path.
  function supaPage(search, track, o) {
    o = o || {};
    const calls = { signUp: [], invoke: [], selects: [], oauth: [], otp: [], resend: [] };
    const chain = (table) => {
      const c = { select(cols) { calls.selects.push([table, cols]); return c; }, eq() { return c; }, order() { return c; }, limit() { return c; }, in() { return c; },
        maybeSingle() { return Promise.resolve({ data: { role: "student" }, error: null }); }, then(ok) { return Promise.resolve({ data: [], error: null }).then(ok); } };
      return c;
    };
    const fake = { createClient: () => ({
      auth: { onAuthStateChange() {}, signUp: async (a) => { calls.signUp.push(a); return { data: { session: null }, error: null }; },
        signInWithOAuth: async (a) => { calls.oauth.push(a); return { data: {}, error: null }; }, signInWithOtp: async (a) => { calls.otp.push(a); return { data: {}, error: null }; },
        resend: async (a) => { calls.resend.push(a); return { data: {}, error: null }; },
        getSession: async () => ({ data: { session: { user: { id: "u1" } } }, error: null }), getUser: async () => ({ data: { user: { id: "u1", email: "a@b.c", app_metadata: {}, user_metadata: {} } } }) },
      functions: { invoke: async (name, { body }) => { calls.invoke.push([name, body]); return { data: { saved: true }, error: null }; } },
      from: chain, rpc: async () => ({ data: [], error: null }),
    }) };
    const ctx = { console, URL, URLSearchParams, TextEncoder, setTimeout, clearTimeout, Intl, crypto: globalThis.crypto,
      location: { protocol: "https:", hostname: "examstdy.com", host: "examstdy.com", origin: "https://examstdy.com", pathname: o.pathname || "/upsc-pre/", search, hash: "" },
      SATPREP_CONFIG: { SUPABASE_URL: "https://proj.supabase.co", SUPABASE_ANON_KEY: "anon", SITE_URL: "https://examstdy.com/" }, supabase: fake,
      localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, sessionStorage: { getItem: () => null, setItem() { throw new Error("sessionStorage written"); }, removeItem() {} } };
    // track.js's opt-out rule (TRACK.declined()); "none": track.js not loaded.
    if (track !== "none") ctx.TRACK = { declined: () => track === "declined" };
    // o.minors: FEATURES.minorAccounts on (the test hook), else off as in config.js.
    if (o.minors !== undefined) ctx.SATPREP_TEST_HOOK = { features: { minorAccounts: !!o.minors } };
    // The return to an exam's path, on the paused UPSC pack's own path (core/exam-router.js:
    // paused: false offers it, tests only; the pause itself is tests/civil-pause-test.js).
    ctx.SATPREP_TEST_HOOK = Object.assign(ctx.SATPREP_TEST_HOOK || {}, { paused: false });
    ctx.self = ctx;
    vm.createContext(ctx);
    vm.runInContext(consentSrc, ctx);
    if (o.router) { vm.runInContext(registrySrc, ctx); vm.runInContext(routerSrc, ctx); }
    vm.runInContext(backendSrc, ctx);
    return { be: ctx.SATPREP_BACKEND.create(), calls };
  }
  {
    const { be, calls } = supaPage("?utm_source=ig&utm_medium=paid&utm_campaign=in-launch-upsc-2612&utm_content=a-v1&fbclid=IwAR123");
    await be.init();
    await be.signUp({ email: "a@b.c", password: "longenough", birthYear: Y - 25, country: "IN" });
    const d = calls.signUp[0].options.data;
    check(d.acq_source === "ig" && d.acq_campaign === "in-launch-upsc-2612" && d.acq_content === "a-v1" && !JSON.stringify(calls.signUp).includes("IwAR") && !("acq_medium" in d),
      "client: the sign-up carries the address's utm_source, utm_campaign and utm_content (not utm_medium, never fbclid)", d);
    const r = await be.recordAcquisition();
    check(r.saved === true && calls.invoke[0][0] === "account" && JSON.stringify(calls.invoke[0][1]) === JSON.stringify({ action: "acquisition", source: "ig", campaign: "in-launch-upsc-2612", content: "a-v1" }),
      "client: recordAcquisition() sends the three tags to the account function", calls.invoke);
    let refused = null;
    try { await be.signUp({ email: "k@b.c", password: "longenough", birthYear: Y - 17, country: "IN" }); } catch (e) { refused = e.code; }
    check(refused === "adults-only" && calls.signUp.length === 1, "client: an under-18 birth year never reaches the server (nor the tags)", refused);
    await be.exportMyData().catch(() => {});
    const profSel = calls.selects.find(([t, c]) => t === "profiles" && /last_active_at/.test(c));
    check(!!profSel && /acq_source/.test(profSel[1]) && /acq_campaign/.test(profSel[1]) && /acq_content/.test(profSel[1]), "client: the data export reads the tags with the profile", profSel);
    await be.signInWithGoogle();
    await be.signInWithMagicLink({ email: "a@b.c" });
    const back = "https://examstdy.com/?utm_source=ig&utm_campaign=in-launch-upsc-2612&utm_content=a-v1";
    check(calls.oauth[0].options.redirectTo === back && calls.otp[0].options.emailRedirectTo === back,
      "client: the Google redirect and the email sign-in link come back to the site with the three tags (on the site's own host; nothing else of the query)", [calls.oauth[0].options.redirectTo, calls.otp[0].options.emailRedirectTo]);
  }
  // Live report finding 5: Auth sends a new student back to the exam path they signed up on.
  {
    const T = "?utm_source=ig&utm_campaign=in-launch-upsc-2612&utm_content=a-v1";
    const run = async (pathname, track) => {
      const { be, calls } = supaPage(T + "&utm_medium=paid&fbclid=x", track, { router: true, pathname });
      await be.init();
      await be.signUp({ email: "a@b.c", password: "longenough", birthYear: Y - 25, country: "IN" });
      await be.resendVerification("a@b.c");
      await be.signInWithGoogle();
      await be.signInWithMagicLink({ email: "a@b.c" });
      return [calls.signUp[0].options.emailRedirectTo, calls.resend[0].options.emailRedirectTo, calls.oauth[0].options.redirectTo, calls.otp[0].options.emailRedirectTo];
    };
    const exam = await run("/upsc-pre/"), alias = await run("/upsc/"), unknown = await run("/not-an-exam/"), rootP = await run("/"), off = await run("/upsc-pre/", "declined");
    check(exam.every(u => u === "https://examstdy.com/upsc-pre/" + T), "client: email confirmation (and its resend), Google redirect and email sign-in link return to the exam path signed up on, with the three tags", exam);
    check(alias.every(u => u === "https://examstdy.com/upsc-pre/" + T), "client: an alias path (/upsc/) returns to its canonical exam path", alias);
    check(unknown.concat(rootP).every(u => u === "https://examstdy.com/" + T), "client: an unknown path, or the root, returns to the site's root", unknown.concat(rootP));
    check(off.every(u => u === "https://examstdy.com/upsc-pre/"), "client: with the opt-outs, the exam path but no tags", off);
  }
  // Parent accounts (M0): an under-18's sign-up never reaches Auth in either switch position (the family picker; so
  // no acq_* metadata or tags); a parent's sign-up never has tags; an adult's keeps them.
  {
    const T = "?utm_source=ig&utm_campaign=in-launch-upsc-2612&utm_content=a-v1";
    for (const on of [true, false]) {
      const tag = "client, phase 0 (minor accounts " + (on ? "on" : "off") + "): ";
      const { be, calls } = supaPage(T, undefined, { router: true, pathname: "/upsc-pre/", minors: on });
      await be.init();
      let refused = null;
      try { await be.signUp({ email: "Kid@b.c", password: "longenough", birthYear: Y - 15, country: "IN" }); } catch (e) { refused = e.code; }
      await be.resendVerification("kid@b.c");
      // Family picker: an under-18 never signs up themselves, switch on or off.
      check(refused === "adults-only" && calls.signUp.length === 0, tag + "an under-18's sign-up never reaches Auth (nor the tags)", refused);
      // An adult signing up afterwards in the same page still carries the tags, and so does their resend.
      await be.signUp({ email: "adult@b.c", password: "longenough", birthYear: Y - 25, country: "IN" });
      await be.resendVerification("adult@b.c");
      const a = calls.signUp[calls.signUp.length - 1];
      check(a.options.data.acq_source === "ig" && a.options.emailRedirectTo === "https://examstdy.com/upsc-pre/" + T && calls.resend[calls.resend.length - 1].options.emailRedirectTo === "https://examstdy.com/upsc-pre/" + T,
        tag + "an adult's sign-up in the same page keeps its tags (sign-up and resend)", a.options);
      let parentErr = null;
      try { await be.signUpParent({ email: "mum@b.c", password: "longenough", birthYear: Y - 40, country: "IN" }); } catch (e) { parentErr = e.code; }
      if (on) {
        const p = calls.signUp[calls.signUp.length - 1];
        check(parentErr === null && p.options.data.account_role === "parent" && !Object.keys(p.options.data).some(x => /^acq_/.test(x)) && p.options.emailRedirectTo === "https://examstdy.com/",
          tag + "a parent's sign-up: no acq_* metadata, and the link is the site's root with no tags (parents aren't attributed)", p.options);
        let teenParent = null, usTeenParent = null;
        try { await be.signUpParent({ email: "t@b.c", password: "longenough", birthYear: Y - 18, country: "IN" }); } catch (e) { teenParent = e.code; }
        try { await be.signUpParent({ email: "u@b.c", password: "longenough", birthYear: Y - 15, country: "US" }); } catch (e) { usTeenParent = e.code; }
        check(teenParent === "invalid" && usTeenParent === "invalid", tag + "a parent must be an adult (not under 18), whatever the country's consent age (a 15-year-old in the US is refused)", [teenParent, usTeenParent]);
      } else {
        check(parentErr === "feature-off", tag + "parent sign-up is switched off", parentErr);
      }
    }
  }
  for (const [mode, label] of [["declined", "Do Not Track, GPC or \"Don't count my visits\" (TRACK.declined())"], ["none", "track.js not loaded (the opt-outs can't be checked)"]]) {
    const { be, calls } = supaPage("?utm_source=ig&utm_campaign=in-launch-upsc-2612&utm_content=a-v1", mode);
    await be.init();
    await be.signUp({ email: "a@b.c", password: "longenough", birthYear: Y - 25, country: "IN" });
    const r = await be.recordAcquisition();
    await be.signInWithGoogle();
    check(!Object.keys(calls.signUp[0].options.data).some(k => /^acq_/.test(k)) && r.saved === false && calls.invoke.length === 0 && calls.oauth[0].options.redirectTo === "https://examstdy.com/",
      "client: " + label + ": no tags sent with the sign-up, to the function or in the redirect", { data: calls.signUp[0].options.data, invoke: calls.invoke, redirect: calls.oauth[0].options.redirectTo });
  }
  {
    const { be, calls } = supaPage("?ref=x");
    await be.init();
    await be.signUp({ email: "a@b.c", password: "longenough", birthYear: Y - 25, country: "IN" });
    const r = await be.recordAcquisition();
    check(!Object.keys(calls.signUp[0].options.data).some(k => /^acq_/.test(k)) && r.saved === false && calls.invoke.length === 0, "client: no tags in the address: none sent, no function call");
  }

  // ── backend.js, the mock (memory only) ──
  {
    const ctx = { console, URL, URLSearchParams, TextEncoder, setTimeout, clearTimeout, setInterval, clearInterval, Intl, crypto: globalThis.crypto, structuredClone,
      location: { protocol: "file:", hostname: "", host: "", origin: "file://", pathname: ROOT + "/index.html", search: "?utm_source=fb&utm_campaign=in-launch-upsc-2612&utm_content=a-v1", hash: "" },
      SATPREP_TEST_HOOK: { backend: "mock", autologin: "9" }, TRACK: { declined: () => false } };
    ctx.self = ctx;
    vm.createContext(ctx);
    vm.runInContext(consentSrc, ctx);
    vm.runInContext(backendSrc, ctx);
    const be = ctx.SATPREP_BACKEND.create();
    await be.init();
    await be.signInWithGoogle({ email: "g@example.com" });
    await be.completeProfile({ birthYear: Y - 30, country: "IN" });
    const r = await be.recordAcquisition();
    const ex = await be.exportMyData();
    check(r.saved === true && ex.profile.acqSource === "facebook" && ex.profile.acqCampaign === "in-launch-upsc-2612" && ex.profile.acqContent === "a-v1", "mock: a new adult's tags are saved and in the export", ex.profile);
    check((await be.recordAcquisition()).saved === false, "mock: write once");
    await be.deleteMyAccount();
    await be.signInWithGoogle({ email: "g@example.com" });
    const ex2 = await be.exportMyData();
    check(!ex2.profile.acqSource && !ex2.profile.birthYear, "mock: deleting the account removes the tags (the same email starts clean)", ex2.profile);
    check((await be.recordAcquisition()).saved === true, "mock: a new account without a birth year (one-step sign-up): saved");
    let refused = null;
    try { await be.completeProfile({ birthYear: Y - 16, country: "IN" }); } catch (e) { refused = e.code; }
    const ex3 = await be.exportMyData();
    check(refused === "adults-only" && !ex3.profile.birthYear, "mock: an under-18 birth year is still refused (nothing stored)", refused);
  }

  // ── account.js: fbclid and browser storage ──
  {
    const acc = fs.readFileSync(path.join(ROOT, "account.js"), "utf8");
    const be = fs.readFileSync(path.join(ROOT, "backend.js"), "utf8");
    check(/function dropFbclid\(\)/.test(acc) && /async function boot\(\) \{\s*dropFbclid\(\);/.test(acc) && !/get\(["']fbclid["']\)/.test(acc + be),
      "account.js: fbclid is taken out of the address bar on load, and its value is never read");
    const m = /function dropFbclid\(\) \{[\s\S]*?\n  \}/.exec(acc)[0];
    const loc = { href: "https://examstdy.com/upsc-pre/?utm_source=fb&fbclid=IwAR123&utm_content=a-v1#x", pathname: "", search: "", hash: "" };
    let replaced = null;
    vm.runInNewContext(m + "; dropFbclid();", { URL, location: loc, history: { state: null, replaceState: (s, t, u) => { replaced = u; } } });
    check(replaced === "/upsc-pre/?utm_source=fb&utm_content=a-v1#x", "dropFbclid: removes fbclid only; the utm tags and the hash stay", replaced);
    const storage = (acc + be).split("\n").filter(l => /(session|local)Storage\.setItem|device\.set\(/.test(l) && /utm|acq/i.test(l));
    check(storage.length === 0, "nothing about the tags is written to browser storage (no sessionStorage key)", storage);
    check(/function googleFinished\(u\) \{[\s\S]*?backend\.recordAcquisition\(\)/.test(acc) && !/if \(adultEntered\) backend\.recordAcquisition/.test(acc), "account.js: recordAcquisition() once a Google sign-in begun here opens the account (one-step sign-up; the server keeps tags only on a profile made in the last hour)");
    // Tester bug 1: the restart after signing in keeps the utm tags (only those).
    const kt = /function keptTags\(\) \{[\s\S]*?\n  \}/.exec(acc)[0];
    const keep = (search) => vm.runInNewContext(kt + "; keptTags();", { URLSearchParams, location: { search } });
    check(keep("?utm_source=ig&utm_medium=paid&deleted=1&mocklink=x&utm_campaign=in-launch-upsc-2612&utm_content=a-v1&backend=mock") === "?utm_source=ig&utm_medium=paid&utm_campaign=in-launch-upsc-2612&utm_content=a-v1" && keep("?deleted=1") === "" && keep("") === "",
      "keptTags(): the utm_ parameters only (one-time parameters such as deleted, mocklink and backend dropped)");
    check(/cacheAccount\(u\); location\.replace\(location\.pathname \+ keptTags\(\) \+ location\.hash\)/.test(acc) && /location\.replace\(location\.pathname \+ keptTags\(\)\);/.test(acc),
      "account.js: both sign-in restarts (from guest mode, and another account signing in on this tab) keep the tags");
    // Sign up first (2026-11-21): practising without an account no longer starts; startDeviceGuest only shows the
    // adult-only message, except in preview mode (core/preview.js), which runs the app on this device.
    const dg = /async function startDeviceGuest\([^)]*\) \{[\s\S]*?\n  \}/.exec(acc)[0];
    check(!/keptTags/.test(dg) && /if \(!preview\) return showAdultOnly/.test(dg), "account.js: the under-18 path (startDeviceGuest) carries no tags and, outside preview, starts nothing: it shows the adult-only message");
    const tr = fs.readFileSync(path.join(ROOT, "track.js"), "utf8");
    check(/const declined = \(\) => optedOut\(\) \|\| dnt\(\);/.test(tr) && /declined, (render: renderOptOut, )?sent:/.test(tr), "track.js: TRACK.declined() is the visit counts' own opt-out rule (Don't count my visits, DNT, GPC)");
  }

  process.exit(summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
