#!/usr/bin/env node
/*
 * Birth year editable in the account (20261202000001_birth_year_edit.sql) in
 * PGlite with the Supabase stand-ins of phase4c-sql-test.js:
 *   - update_my_birth_year(): an adult student or parent, to another adult
 *     year only; an under-18 year (or an account whose year is an under-18's)
 *     refused with the privacy@ line; a child profile, an unfinished profile,
 *     anon and bad years refused; the same year is a no-op; 5 changes a day;
 *   - still no direct update of profiles.birth_year or country;
 *   - birth_year_changes: one row per change (old, new, when), read only by its
 *     account, deleted with the account;
 *   - kept 24 months (run_retention);
 *   - a parent: refused from a locked session once a parent PIN exists;
 *     allowed with no PIN and no children, or unlocked.
 *   node tests/birth-year-sql-test.js   (PGlite: PGLITE_DIR, tests/node_modules or SATPREP_TOOLS)
 */
const fs = require("fs");
const path = require("path");
const { check, summary, pgliteDir, fileUrl } = require("./lib");
const ROOT = path.resolve(__dirname, "..");
const MIG = path.join(ROOT, "supabase", "migrations");
const STUBS = /const STUBS = `([\s\S]*?)`;/.exec(fs.readFileSync(path.join(__dirname, "phase4c-sql-test.js"), "utf8"))[1];
const LINE = "If your birth year is wrong and you're under 18, email privacy@examstdy.com";

(async () => {
  let PGlite, pgcrypto;
  try {
    ({ PGlite } = await import(fileUrl(path.join(pgliteDir(), "dist", "index.js"))));
    ({ pgcrypto } = await import(fileUrl(path.join(pgliteDir(), "dist", "contrib", "pgcrypto.js"))));
  } catch (e) { console.log("PGlite not found. Install it: cd tests && npm i --no-save @electric-sql/pglite"); process.exit(2); }
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(STUBS);
  await db.exec("alter table auth.users add column raw_app_meta_data jsonb default '{}'::jsonb");
  const files = fs.readdirSync(MIG).filter(f => f.endsWith(".sql")).sort();
  for (const f of files) {
    try { await db.exec(fs.readFileSync(path.join(MIG, f), "utf8").replace(/create extension if not exists (pg_cron|pg_net)[^;]*;/g, "")); }
    catch (e) { check(false, "migration runs: " + f, e.message); process.exit(summary() ? 1 : 0); }
  }
  // Written before sign-ups were limited to India (20261207000001): other countries allowed here (tests/lib.js anySignupCountry).
  await require("./lib").anySignupCountry(db);
  check(files.includes("20261202000001_birth_year_edit.sql"), "every migration runs, the birth-year edit among them (the switch-on included)", files.slice(-2));
  const Y = new Date().getFullYear();
  const q = async (sql, params) => { try { return { rows: (await db.query(sql, params)).rows }; } catch (e) { return { error: e.message }; } };
  const one = async (sql, params) => (await db.query(sql, params)).rows[0];
  const as = async (role, uid, fn) => {
    await db.exec(`set role ${role}; select set_config('request.jwt.claim.sub', '${uid || ""}', false);`);
    try { return await fn(); } finally { await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false);"); }
  };
  const mk = async (email, meta) => (await db.query("insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id", [email, JSON.stringify(meta)])).rows[0].id;
  const set = (uid, y) => as("authenticated", uid, () => q("select public.update_my_birth_year($1) r", [y]));
  const A = await mk("adult@example.com", { birth_year: Y - 30, country: "IN" });
  const B = await mk("other@example.com", { birth_year: Y - 40, country: "GB" });
  check((await one("select birth_year, role from public.profiles where id = $1", [A])).birth_year === Y - 30, "setup: an adult student born " + (Y - 30));

  let r = await set(A, Y - 35);
  check(r.rows && r.rows[0].r.changed === true && r.rows[0].r.birth_year === Y - 35 && (await one("select birth_year from public.profiles where id = $1", [A])).birth_year === Y - 35, "an adult changes to another adult year", r);
  r = await set(A, Y - 35);
  check(r.rows && r.rows[0].r.changed === false, "the same year: no change, no row", r);
  const minor = [await set(A, Y - 17), await set(A, Y - 18), await set(A, Y - 12)];
  check(minor.every(x => (x.error || "").includes(LINE)) && (await one("select birth_year from public.profiles where id = $1", [A])).birth_year === Y - 35, "an under-18 year (including the year they turn 18) is refused with the privacy@ line; nothing changes", minor.map(x => x.error));
  const bad = [await set(A, Y - 4), await set(A, Y - 101), await set(A, null)];
  check(bad.every(x => /invalid birth year/.test(x.error || "")), "not a year: refused", bad.map(x => x.error));
  const anon = await as("anon", null, () => q("select public.update_my_birth_year($1) r", [Y - 30]));
  check(/permission denied/.test(anon.error || ""), "anon can't call it", anon.error);
  const direct = [await as("authenticated", A, () => q("update public.profiles set birth_year = $1 where id = $2", [Y - 50, A])), await as("authenticated", A, () => q("update public.profiles set country = 'US' where id = $1", [A]))];
  check(direct.every(x => !!x.error), "still no direct update of birth_year or country", direct.map(x => x.error));

  // The record of changes
  const rows = (await db.query("select old_year, new_year, changed_at from public.birth_year_changes where user_id = $1", [A])).rows;
  check(rows.length === 1 && rows[0].old_year === Y - 30 && rows[0].new_year === Y - 35 && !!rows[0].changed_at, "one row per change: old, new, when", rows);
  const ownRead = await as("authenticated", A, () => q("select old_year, new_year from public.birth_year_changes"));
  const otherRead = await as("authenticated", B, () => q("select * from public.birth_year_changes"));
  const anonRead = await as("anon", null, () => q("select * from public.birth_year_changes"));
  const write = await as("authenticated", A, () => q("insert into public.birth_year_changes (user_id, old_year, new_year) values ($1, 1990, 1980)", [A]));
  check(ownRead.rows && ownRead.rows.length === 1 && otherRead.rows && otherRead.rows.length === 0 && !!anonRead.error && !!write.error, "the account reads its own rows only; nobody writes them directly", [ownRead.rows, otherRead.rows, anonRead.error, write.error]);

  // 5 a day
  const lim = [];
  for (const y of [Y - 36, Y - 37, Y - 38, Y - 39, Y - 41]) lim.push(await set(A, y));
  check(lim.slice(0, 4).every(x => x.rows) && /rate_limited/.test(lim[4].error || ""), "at most 5 changes in 24 hours", lim.map(x => x.error || "ok"));

  // An under-18 account from before (held) can't unlock itself; a child profile has no birth year; an unfinished profile
  await db.exec("set session_replication_role = replica");
  const H = await mk("held@example.com", {});
  await db.query("insert into public.profiles (id, birth_year, country, consent_status) values ($2, $1, 'US', 'not_required') on conflict (id) do update set birth_year = excluded.birth_year, country = 'US'", [Y - 15, H]);
  await db.exec("set session_replication_role = origin");
  r = await set(H, Y - 30);
  check((r.error || "").includes(LINE) && (await one("select birth_year from public.profiles where id = $1", [H])).birth_year === Y - 15, "an under-18 account from before can't change itself to an adult year (privacy@ line)", r.error);
  const U = await mk("unfinished@example.com", {});
  r = await set(U, Y - 30);
  check(/finish your profile/.test(r.error || ""), "an unfinished profile (no birth year yet): refused", r.error);

  // Parents
  const P = await mk("parent@example.com", { birth_year: Y - 40, country: "IN", account_role: "parent", timezone: "UTC" });
  await db.query("update public.app_settings set minor_accounts = true");
  check((await one("select role from public.profiles where id = $1", [P])).role === "parent", "setup: a parent account");
  r = await set(P, Y - 41);
  check(r.rows && r.rows[0].r.changed === true, "a parent with no PIN and no children changes their own birth year", r);
  await db.query("insert into public.family_pins (parent_id, pin_hash) values ($1, extensions.crypt('5931', extensions.gen_salt('bf', 4)))", [P]);
  r = await set(P, Y - 42);
  check(/parent_locked/.test(r.error || ""), "once a parent PIN exists: refused from a locked session", r.error);
  await db.query("select public.family_session_set($1, $2, true, null)", [P, "uid:" + P]);
  r = await set(P, Y - 42);
  check(r.rows && r.rows[0].r.birth_year === Y - 42, "unlocked with the PIN: saved", r);
  r = await set(P, Y - 16);
  check((r.error || "").includes(LINE), "a parent's under-18 year: refused with the privacy@ line", r.error);

  // Retention: 24 months (run_retention; compliance N3)
  await db.query("insert into public.birth_year_changes (user_id, old_year, new_year, changed_at) values ($1, 1980, 1981, now() - interval '25 months')", [B]);
  await db.query("insert into public.birth_year_changes (user_id, old_year, new_year, changed_at) values ($1, 1981, 1982, now() - interval '23 months')", [B]);
  const ret = (await one("select public.run_retention() r")).r;
  const leftB = (await db.query("select new_year from public.birth_year_changes where user_id = $1 order by new_year", [B])).rows.map(x => x.new_year);
  check(ret.birth_year_changes === 1 && leftB.join() === "1982", "run_retention: change records go after 24 months, newer ones stay", { ret: ret.birth_year_changes, leftB });

  // Deleted with the account
  await db.query("delete from auth.users where id = $1", [A]);
  check(Number((await one("select count(*) n from public.birth_year_changes where user_id = $1", [A])).n) === 0, "the record of changes is deleted with the account");
  process.exit(summary() ? 1 : 0);
})();
