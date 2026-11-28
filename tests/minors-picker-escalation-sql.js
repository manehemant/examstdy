#!/usr/bin/env node
/*
 * Tester probe (2026-11-19, minors-picker): what a child in child mode can do
 * with the PARENT's session (child mode is a page-only lock), at the database
 * level, in PGlite with every migration. Each line prints what happens; the
 * checks state the SAFE expectation, so a FAIL here is an escalation that works.
 *   node tests/minors-picker-escalation-sql.js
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
  for (const f of fs.readdirSync(MIG).filter(f => f.endsWith(".sql") && !/_switch_on_/.test(f)).sort())
    await db.exec(fs.readFileSync(path.join(MIG, f), "utf8").replace(/create extension if not exists (pg_cron|pg_net)[^;]*;/g, ""));
  const Y = new Date().getFullYear();
  const q = async (sql, p) => { try { return { rows: (await db.query(sql, p)).rows }; } catch (e) { return { error: e.message }; } };
  const id = async (email, meta) => (await db.query("insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id", [email, JSON.stringify(meta || {})])).rows[0].id;
  const r = async (role, uid, sql, p) => {
    await db.exec(`set role ${role}; select set_config('request.jwt.claim.sub', '${uid || ""}', false);`);
    try { return await q(sql, p); } finally { await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false);"); }
  };
  const val = (res) => (res.rows && res.rows[0] ? res.rows[0].r : "ERROR: " + res.error);
  await db.exec("update public.app_settings set minor_accounts = true");

  const P = await id("parent@example.com", { birth_year: Y - 40, country: "IN", account_role: "parent" });
  check(val(await r("authenticated", P, "select public.set_parent_pin('2580') r")).state === "ok", "setup: parent PIN 2580");
  // (Developer, fix round: add_family_child now also takes the parent's session, which set_parent_pin() just
  // unlocked, and the parent's 13-to-17 attestation.)
  const add = async (name, pin) => val(await r("service_role", null, "select public.add_family_child($1::uuid, $2, $3, $4, array['sat'], '2026-11-e', 'weekly', 'uid:' || $1::uuid::text, '13-17') r", [P, await id(`c-${name}@children.invalid`, {}), name, pin]));
  const A = await add("Asha", "4826"), B = await add("Ravi", "3691");
  check(A.state === "ok" && B.state === "ok", "setup: two children, Asha (4826) and Ravi (3691)");

  // Child PIN equal to the parent PIN: only the page refuses it?
  const same = await add("Same", "2580");
  check(same.state !== "ok", "server refuses a child PIN equal to the parent PIN (add_family_child)", same);
  const resetSame = val(await r("authenticated", P, "select public.reset_child_pin($1, '2580') r", [A.id]));
  check(typeof resetSame === "string" && /ERROR/.test(resetSame), "server refuses resetting a child PIN to the parent PIN (reset_child_pin)", resetSame);
  await r("authenticated", P, "select public.reset_child_pin($1, '4826') r", [A.id]);
  // (Developer, fix round: Asha enters child mode the way the page does it: her PIN on the parent's session.)
  check(val(await r("authenticated", P, "select public.check_child_pin($1, '4826') r", [A.id])).state === "ok", "setup: Asha's PIN puts the session in child mode");

  // Asha is in child mode (the parent's session). Without any PIN:
  const rs = val(await r("authenticated", P, "select public.reset_child_pin($1, '7531') r", [B.id]));
  check(typeof rs === "string", "child mode: Asha can't reset her sibling Ravi's PIN without the parent PIN (reset_child_pin)", rs);
  const ck = val(await r("authenticated", P, "select public.check_child_pin($1, '7531') r", [B.id]));
  info("... then signs in as Ravi with the PIN she chose: " + JSON.stringify(ck));
  // Lock bypass: lock her own profile, then reset it.
  for (let i = 0; i < 5; i++) await r("authenticated", P, "select public.check_child_pin($1, '0000') r", [B.id]);
  const lockedNow = val(await r("authenticated", P, "select public.check_child_pin($1, '7531') r", [B.id]));
  const rs2 = val(await r("authenticated", P, "select public.reset_child_pin($1, '7532') r", [B.id]));
  check(typeof rs2 === "string", "child mode: a lockout can't be cleared without the parent PIN (reset_child_pin clears failed_attempts/locked_until)", { lockedNow, rs2 });
  const up = val(await r("authenticated", P, "select public.update_child($1, 'Hacked', array['neet'], 'off') r", [B.id]));
  check(typeof up === "string", "child mode: can't rename a sibling, change their exams or turn the parent's reports off (update_child)", up);
  const sv = val(await r("authenticated", P, "select public.child_save_progress($1, 'sat-prep-daily', '{\"wiped\":true}'::jsonb, '{}'::jsonb, 0) r", [B.id]));
  check(typeof sv === "string", "child mode: can't write a sibling's progress without the sibling's PIN (child_save_progress)", sv);
  const rd = await r("authenticated", P, "select count(*)::int n from public.progress where user_id = (select user_id from public.child_profiles where id = $1)", [B.id]);
  check(!(rd.rows && rd.rows[0].n > 0), "child mode: can't read a sibling's progress (progress_read_children)", rd);
  const prof = await r("authenticated", P, "select id, birth_year, country, timezone, role from public.profiles where id = $1", [P]);
  info("child mode: parent's profile row readable: " + JSON.stringify(prof.rows || prof.error));
  const kids = await r("authenticated", P, "select display_name, failed_attempts, locked_until, report_frequency from public.child_profiles");
  info("child mode: every child's profile row readable: " + JSON.stringify(kids.rows || kids.error));
  const rm = await r("authenticated", P, "select public.remove_child($1) r", [B.id]);
  check(!!rm.error, "child mode: remove_child directly is refused (it goes through the family function, JWT only)", rm.error);
  const sp = val(await r("authenticated", P, "select public.set_parent_pin('1357') r"));
  check(sp && sp.state !== "ok", "child mode: can't change the parent PIN without the current one", sp);
  // Brute force of the parent PIN: attempts in the first 24 h
  let tries = 0, minutesLocked = 0;
  const pins = [];
  for (let n = 0; n < 10000; n++) { const p = String(n).padStart(4, "0"); if ((await db.query("select public.child_pin_ok($1) ok", [p])).rows[0].ok) pins.push(p); }
  info("parent PIN space after the trivial-PIN rule: " + pins.length);
  // simulate: each lock elapses instantly, count total lock minutes until 2580 found (worst-ish case order)
  for (const p of pins) {
    const res = val(await r("authenticated", P, "select public.check_parent_pin($1) r", [p]));
    tries++;
    if (res.state === "ok") break;
    if (res.state === "locked") { minutesLocked += res.minutes; await db.query("update public.family_pins set locked_until = now() - interval '1 second' where parent_id = $1", [P]); }
    if (tries > 60) break;
  }
  info(`parent PIN brute force: ${tries} tries took ${minutesLocked} lock-minutes (${(minutesLocked / 1440).toFixed(1)} days) to reach index ${pins.indexOf("2580")}`);
  process.exit(summary() ? 1 : 0);
})();
