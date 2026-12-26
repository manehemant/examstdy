#!/usr/bin/env node
/*
 * Tester probe (2026-11-20, release-2026-11-20 be36c75): update_my_birth_year()
 * abuse, in PGlite with every migration (switch-on included: production state),
 * with a session_id claim per device so the family lock is per session.
 *   node tests/release-1120-birthyear-sql.js
 */
const fs = require("fs");
const path = require("path");
const { check, info, summary, pgliteDir, fileUrl } = require("./lib");
const ROOT = path.resolve(__dirname, "..");
const MIG = path.join(ROOT, "supabase", "migrations");
const STUBS = /const STUBS = `([\s\S]*?)`;/.exec(fs.readFileSync(path.join(__dirname, "phase4c-sql-test.js"), "utf8"))[1];
(async () => {
  const { PGlite } = await import(fileUrl(path.join(pgliteDir(), "dist", "index.js")));
  const { pgcrypto } = await import(fileUrl(path.join(pgliteDir(), "dist", "contrib", "pgcrypto.js")));
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(STUBS);
  for (const f of fs.readdirSync(MIG).filter(f => f.endsWith(".sql")).sort())
    await db.exec(fs.readFileSync(path.join(MIG, f), "utf8").replace(/create extension if not exists (pg_cron|pg_net)[^;]*;/g, ""));
  const Y = new Date().getFullYear();
  const q = async (s, p) => { try { return { rows: (await db.query(s, p)).rows }; } catch (e) { return { error: e.message }; } };
  const one = async (s, p) => (await db.query(s, p)).rows[0];
  const id = async (email, meta) => (await db.query("insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id", [email, JSON.stringify(meta || {})])).rows[0].id;
  const as = async (uid, sid, sql, p) => {
    await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${uid}', false); select set_config('request.jwt.claims', '${JSON.stringify({ sub: uid, session_id: sid })}', false);`);
    try { return await q(sql, p); } finally { await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false); select set_config('request.jwt.claims', '', false);"); }
  };
  const upd = (uid, sid, y) => as(uid, sid, "select public.update_my_birth_year($1) r", [y]);
  const ok = (r) => r.rows ? r.rows[0].r : "ERR " + r.error;
  const D1 = "11111111-1111-4111-8111-111111111111", D2 = "22222222-2222-4222-8222-222222222222";
  check((await one("select public.minor_accounts_enabled() v")).v === true, "production state: minor accounts on (switch-on migration ran)");

  const S = await id("adult@example.com", { birth_year: Y - 30, country: "IN" });
  const r1 = ok(await upd(S, D1, Y - 31));
  const p1 = await one("select birth_year, country from public.profiles where id = $1", [S]);
  check(r1.changed === true && p1.birth_year === Y - 31 && p1.country === "IN", "adult -> another adult year: changed; country unchanged", { r1, p1 });
  const minorTries = {};
  for (const [label, y] of [["17", Y - 17], ["turning 18 this year", Y - 18], ["5", Y - 5], ["4 (out of range)", Y - 4], ["101 (out of range)", Y - 101], ["null", null]]) minorTries[label] = (await upd(S, D1, y)).error || "OK";
  info("refusals: " + JSON.stringify(minorTries));
  check(/minor_year/.test(minorTries["17"]) && /minor_year/.test(minorTries["turning 18 this year"]) && /privacy@/.test(minorTries["17"]) && Object.values(minorTries).every(v => v !== "OK"), "under-18 years (17, turning 18 this year) refused with the privacy@ line; out-of-range years refused", minorTries);
  check((await one("select birth_year from public.profiles where id = $1", [S])).birth_year === Y - 31, "after the refusals the birth year is unchanged");
  check(ok(await upd(S, D1, Y - 19)).changed === true, "adult -> 19: allowed (adult)");
  const same = ok(await upd(S, D1, Y - 19));
  check(same.changed === false, "the same year: no change", same);
  for (let i = 0; i < 3; i++) await upd(S, D1, Y - 40 - i);
  const sixth = await upd(S, D1, Y - 50);
  const n = (await one("select count(*)::int n from public.birth_year_changes where user_id = $1", [S])).n;
  check(/rate_limited/.test(sixth.error || "") && n === 5, "5 changes in 24 hours, the 6th refused (the same-year call doesn't count)", { sixth: sixth.error, n });
  // Direct writes
  const dw = await as(S, D1, "update public.profiles set birth_year = $1 where id = auth.uid() returning birth_year", [Y - 12]);
  const ins = await as(S, D1, "insert into public.birth_year_changes (user_id, old_year, new_year) values (auth.uid(), 2000, 1999)");
  const del = await as(S, D1, "delete from public.birth_year_changes where user_id = auth.uid()");
  const delRows = (await one("select count(*)::int n from public.birth_year_changes where user_id = $1", [S])).n;
  check(!!dw.error && !!ins.error && (!!del.error || delRows === 5), "no direct update of profiles.birth_year, no insert or delete on birth_year_changes", [dw.error, ins.error, del.error, delRows]);
  const S2 = await id("adult2@example.com", { birth_year: Y - 25, country: "GB" });
  const other = await as(S2, D1, "select count(*)::int n from public.birth_year_changes");
  check(other.rows && other.rows[0].n === 0, "another account reads none of the first account's changes", other);
  // A held under-18 account from before (birth year set by the service role)
  const H = await id("held@example.com", {});
  await db.query("update public.profiles set birth_year = $2, country = 'US', consent_status = 'not_required' where id = $1", [H, Y - 30]);
  await db.exec(`alter table public.profiles disable trigger user; update public.profiles set birth_year = ${Y - 15} where id = '${H}'; alter table public.profiles enable trigger user;`);
  const hb = (await one("select birth_year from public.profiles where id = $1", [H])).birth_year;
  const hr = await upd(H, D1, Y - 30);
  check(hb === Y - 15 && /minor_year/.test(hr.error || ""), "an account holding an under-18 year can't move itself to an adult year (minor_year)", { hb, err: hr.error });
  // Unfinished profile
  const U = await id("unfinished@example.com", {});
  check(/finish your profile/.test((await upd(U, D1, Y - 30)).error || ""), "an unfinished profile (no birth year) is refused: it can't be used to skip the age step");
  // Parent: no PIN / PIN with locked and unlocked sessions / child mode / child profile
  const P = await id("parent@example.com", { birth_year: Y - 40, country: "IN", account_role: "parent" });
  check(ok(await upd(P, D1, Y - 41)).changed === true, "parent with no PIN and no child: allowed (own account action)");
  check(ok(await as(P, D1, "select public.set_parent_pin('2580') r")).state === "ok", "parent sets a PIN on device 1 (unlocks device 1)");
  check(/parent_locked/.test((await upd(P, D2, Y - 42)).error || ""), "PIN set: from another (locked) session, refused (parent_locked)");
  check(ok(await upd(P, D1, Y - 42)).changed === true, "PIN set: from the unlocked session, allowed");
  const kidUser = await id("c-kid@children.invalid", {});
  const kid = ok(await q("select public.add_family_child($1::uuid, $2, 'Asha', '4826', array['sat'], '2026-12-a', 'weekly', $3, '13-17') r", [P, kidUser, D1]));
  check(kid.state === "ok", "setup: Asha added from the unlocked session", kid);
  check(ok(await as(P, D1, "select public.check_child_pin($1, '4826') r", [kid.id])).state === "ok", "device 1 in child mode (Asha)");
  check(/parent_locked/.test((await upd(P, D1, Y - 43)).error || ""), "child mode: the parent's birth year can't be changed (parent_locked)");
  check(/child profile/.test((await upd(kidUser, D1, Y - 30)).error || ""), "a child profile can't set a birth year");
  check((await one("select role from public.profiles where id = $1", [P])).role === "parent", "the parent stays a parent");
  // Switch off: a parent's change isn't family-locked any more, but still adult-only
  await db.exec("update public.app_settings set minor_accounts = false");
  const off = await upd(P, D2, Y - 44);
  info("switch off, parent from a locked session: " + JSON.stringify(off.rows || off.error));
  check(/minor_year/.test((await upd(P, D2, Y - 16)).error || ""), "switch off: still adult -> adult only");
  await db.exec("update public.app_settings set minor_accounts = true");
  // Deletion
  await db.query("delete from auth.users where id = $1", [S]);
  check((await one("select count(*)::int n from public.birth_year_changes where user_id = $1", [S])).n === 0, "deleting the account deletes its birth_year_changes");
  process.exit(summary() ? 1 : 0);
})();
