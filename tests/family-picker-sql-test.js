#!/usr/bin/env node
/*
 * The family picker (supabase/migrations/20261125000001_family_picker.sql) in
 * PGlite, with the Supabase stand-ins of phase4c-sql-test.js:
 *   - under 18: no account of one's own, in any country, switch on or off;
 *   - parents: adults in India only (switch on); off: an ordinary student;
 *   - the parent PIN: set once, changed only with the current one, checked
 *     with the lockout (5 wrong: 15 minutes, doubling), never readable;
 *   - add_family_child(): service role only, name + 4-digit PIN, needs the
 *     parent PIN, India parent, at most 6, no birth year or code;
 *   - check_child_pin(): only the child's parent, lockout; child_save_progress():
 *     only the child's parent, conflicts as save_progress(); both refuse with
 *     the switch off;
 *   - the code sign-in and the earlier add are removed; anon can call none of it.
 *   node tests/family-picker-sql-test.js   (PGlite: PGLITE_DIR, tests/node_modules or SATPREP_TOOLS)
 */
const fs = require("fs");
const path = require("path");
const { check, summary, pgliteDir, fileUrl } = require("./lib");
const ROOT = path.resolve(__dirname, "..");
const MIG = path.join(ROOT, "supabase", "migrations");
const STUBS = /const STUBS = `([\s\S]*?)`;/.exec(fs.readFileSync(path.join(__dirname, "phase4c-sql-test.js"), "utf8"))[1];

(async () => {
  let PGlite, pgcrypto;
  try {
    ({ PGlite } = await import(fileUrl(path.join(pgliteDir(), "dist", "index.js"))));
    ({ pgcrypto } = await import(fileUrl(path.join(pgliteDir(), "dist", "contrib", "pgcrypto.js"))));
  } catch (e) {
    console.log("PGlite not found. Install it: cd tests && npm i --no-save @electric-sql/pglite");
    process.exit(2);
  }
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(STUBS);
  for (const f of fs.readdirSync(MIG).filter(f => f.endsWith(".sql")).sort()) {
    try { await db.exec(fs.readFileSync(path.join(MIG, f), "utf8").replace(/create extension if not exists (pg_cron|pg_net)[^;]*;/g, "")); }
    catch (e) { check(false, "migration runs: " + f, e.message); process.exit(summary() ? 1 : 0); }
  }
  check(true, "every migration runs, 20261125000001_family_picker.sql last");
  const Y = new Date().getFullYear();
  const q = async (sql, params) => { try { return { rows: (await db.query(sql, params)).rows }; } catch (e) { return { error: e.message }; } };
  const one = async (sql, params) => (await db.query(sql, params)).rows[0];
  const mk = (email, meta) => q("insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id", [email, JSON.stringify(meta || {})]);
  const id = async (email, meta) => (await mk(email, meta)).rows[0].id;
  const as = async (role, uid, fn) => {
    await db.exec(`set role ${role}; select set_config('request.jwt.claim.sub', '${uid || ""}', false);`);
    try { return await fn(); } finally { await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false);"); }
  };
  const r = (role, uid, sql, params) => as(role, uid, () => q(sql, params));
  const val = (res) => (res.rows && res.rows[0] ? res.rows[0].r : res.error);
  const prof = (u) => one("select role, consent_status, birth_year, country from public.profiles where id = $1", [u]);
  const setOn = (on) => db.exec(`update public.app_settings set minor_accounts = ${on}, updated_at = now();`);

  // ── Under 18: no account of one's own, either switch position ──
  for (const on of [false, true]) {
    await setOn(on);
    const tag = "under 18 (minor accounts " + (on ? "on" : "off") + "): ";
    const tries = [[Y - 15, "IN"], [Y - 16, "US"], [Y - 12, "GB"], [Y - 18, "IN"]];
    const res = [];
    for (const [y, c] of tries) res.push(await mk(`t${on}-${y}-${c}@example.com`, { birth_year: y, country: c }));
    check(res.every(x => /adults_only/.test(x.error || "")), tag + "a sign-up with an under-18 birth year (India, the US where the consent age is 13, the UK, turning 18 this year) makes no account", res.map(x => x.error));
    check((await one("select public.consent_status_for($1, 'US') s", [Y - 16])).s === "not_allowed" && (await one("select public.consent_status_for($1, 'IN') s", [Y - 19])).s === "not_required",
      tag + "consent_status_for: not_allowed under 18 anywhere, not_required for adults");
    const g = await id(`g${on}@example.com`, {});
    const cp = await r("authenticated", g, "select public.complete_profile($1, 'US', 10, null, null) r", [Y - 16]);
    check(/adults_only/.test(cp.error || "") && (await prof(g)).birth_year === null, tag + "finishing a Google sign-up with an under-18 birth year is refused", cp.error);
  }

  // ── Parents: adults in India ──
  await setOn(true);
  const P = await id("parent@example.com", { birth_year: Y - 40, country: "IN", account_role: "parent", timezone: "Asia/Kolkata" });
  const P2 = await id("parent2@example.com", { birth_year: Y - 35, country: "IN", account_role: "parent" });
  const PUS = await id("parent-us@example.com", { birth_year: Y - 40, country: "US", account_role: "parent" });
  const P18 = await id("parent-18@example.com", { birth_year: Y - 18, country: "IN", account_role: "parent" }).catch(() => null);
  const S = await id("student@example.com", { birth_year: Y - 25, country: "IN" });
  check((await prof(P)).role === "parent" && (await prof(P2)).role === "parent", "parents: an adult in India asking for a parent account gets one");
  check((await prof(PUS)).role === "student", "parents: India only (an adult in the US gets an ordinary student account)");
  check(P18 === null, "parents: someone turning 18 this year makes no account at all (under-18 rule)");
  await setOn(false);
  const Poff = await id("parent-off@example.com", { birth_year: Y - 40, country: "IN", account_role: "parent" });
  check((await prof(Poff)).role === "student", "parents, minor accounts off: an ordinary student account");
  await setOn(true);

  // ── PINs: the SQL rule is family-core's ──
  const F = require(path.join(ROOT, "supabase", "functions", "_shared", "family-core.js"));
  const pinList = ["2580", "135790", "1234", "4321", "0000", "123", "1234567", "12a4", "", "7890", "56789", "987654", "1111", "0101", "9999", "3691"];
  const pdiff = [];
  for (const p of pinList) if ((await one("select public.child_pin_ok($1) ok", [p])).ok !== (F.pinProblem(p) === null)) pdiff.push(p);
  check(pdiff.length === 0, "child_pin_ok() equals family-core pinProblem() on " + pinList.length + " PINs (exactly 4 digits)", pdiff);

  // ── The parent PIN ──
  check(val(await r("authenticated", P, "select public.parent_pin_set() r")) === false, "parent PIN: not set at first");
  check(val(await r("authenticated", P, "select public.check_parent_pin('2580') r")).state === "unset", "parent PIN: checking before it is set says unset");
  const bad = [];
  for (const pin of ["1111", "1234", "9876", "12345", "12a4", ""]) bad.push(val(await r("authenticated", P, "select public.set_parent_pin($1) r", [pin])).state);
  check(bad.every(s => s === "pin"), "parent PIN: exactly 4 digits, not one digit repeated or a run", bad);
  check(val(await r("authenticated", S, "select public.set_parent_pin('2580') r")).state === "not-a-parent", "parent PIN: a student can't set one");
  check(val(await r("authenticated", P, "select public.set_parent_pin('2580') r")).state === "ok" && val(await r("authenticated", P, "select public.parent_pin_set() r")) === true, "parent PIN: set");
  const fp = await one("select pin_hash from public.family_pins where parent_id = $1", [P]);
  check(/^\$2[aby]\$/.test(fp.pin_hash) && !fp.pin_hash.includes("2580"), "parent PIN: stored as a bcrypt hash");
  check(val(await r("authenticated", P, "select public.set_parent_pin('3691') r")).state === "invalid" && val(await r("authenticated", P, "select public.set_parent_pin('3691', '0000') r")).state === "invalid",
    "parent PIN: changing it needs the current PIN");
  check(val(await r("authenticated", P, "select public.set_parent_pin('3691', '2580') r")).state === "ok" && val(await r("authenticated", P, "select public.check_parent_pin('3691') r")).state === "ok",
    "parent PIN: changed with the current one");
  const tbl = await r("authenticated", P, "select * from public.family_pins");
  const anonP = await r("anon", null, "select public.check_parent_pin('3691') r");
  check(/permission denied/.test(tbl.error || "") && /permission denied/.test(anonP.error || ""), "parent PIN: the table can't be read; anon can't call the functions", [tbl.error, anonP.error]);
  const lock = [];
  for (let i = 0; i < 5; i++) lock.push(val(await r("authenticated", P, "select public.check_parent_pin('0000') r")));
  check(lock.slice(0, 4).every(x => x.state === "invalid") && lock[4].state === "locked" && lock[4].minutes === 15, "parent PIN: the 5th wrong PIN in a row locks it for 15 minutes", lock);
  check(val(await r("authenticated", P, "select public.check_parent_pin('3691') r")).state === "locked", "parent PIN: while locked, even the right PIN is refused");
  await db.query("update public.family_pins set locked_until = now() - interval '1 minute' where parent_id = $1", [P]);
  check(val(await r("authenticated", P, "select public.check_parent_pin('3691') r")).state === "ok", "parent PIN: after the lock, the right PIN works (and resets the count)");

  // ── Adding a child (service role, as the family function) ──
  const kidUser = async (n) => id(`child-${n}@children.invalid`, {});
  const add = async (parent, user, name, pin, extra = {}) => val(await r("service_role", null, "select public.add_family_child($1, $2, $3, $4, $5, $6, $7) r",
    [parent, user, name, pin, extra.exams || ["sat"], extra.notice || "2026-11-e", extra.report || "weekly"]));
  const k1u = await kidUser("a1");
  const noPin = await add(P2, await kidUser("b1"), "Ravi", "4826");
  check(noPin.state === "invalid" && noPin.reason === "parent-pin", "add: the parent sets their PIN first");
  const asAuth = await r("authenticated", P, "select public.add_family_child($1, $2, 'X', '4826', array['sat'], '2026-11-e') r", [P, k1u]);
  check(/permission denied/.test(asAuth.error || ""), "add: only the service role (the family function) adds a child");
  const reasons = [await add(P, k1u, "a@b.co", "4826"), await add(P, k1u, "Asha", "12345"), await add(P, k1u, "Asha", "1111"), await add(PUS, k1u, "Asha", "4826"), await add(P, P, "Asha", "4826")].map(x => x.reason);
  check(JSON.stringify(reasons) === JSON.stringify(["name", "pin", "pin", "not-a-parent", "user"]), "add: a name that looks like an email, a PIN that isn't 4 digits or is trivial, a parent outside India, the parent's own user: refused", reasons);
  const k1 = await add(P, k1u, "Asha", "4826", { exams: ["sat", "neet"] });
  const row = await one("select * from public.child_profiles where id = $1", [k1.id]);
  const kp = await prof(k1u);
  check(k1.state === "ok" && row.code === null && row.birth_year === null && row.display_name === "Asha" && kp.role === "child" && kp.consent_status === "confirmed" && kp.birth_year === null && kp.country === "IN",
    "add: a child is a name and a PIN (no code, no birth year); their profile is role child, confirmed by the parent", { row: { code: row.code, by: row.birth_year }, kp });
  const rec = await one("select age_band, method, notice_version from public.consent_records order by given_at desc limit 1");
  check(rec.method === "email_plus" && rec.age_band === null && rec.notice_version === "2026-11-e", "add: a consent record (email_plus, the notice version, no age band)", rec);
  for (let i = 2; i <= 6; i++) await add(P, await kidUser("a" + i), "Kid " + i, "4826");
  check((await add(P, await kidUser("a7"), "Kid 7", "4826")).reason === "too-many", "add: at most 6 children");
  await setOn(false);
  check((await add(P, await kidUser("a8"), "Off", "4826")).reason === "feature-off", "add: refused with minor accounts off");
  await setOn(true);
  check(val(await r("service_role", null, "select public.add_child_profile($1, $2, 'Old', $3, array['sat'], '4826', '2026-11-e') r", [P, await kidUser("old"), Y - 12])).reason === "removed"
    && val(await r("service_role", null, "select public.child_signin_check('ABCDEFGH', '4826') r")).state === "removed",
    "the earlier add (birth year, child code) and the child-code sign-in are removed");

  // ── A child's PIN, on the parent's session ──
  const anonK = await r("anon", null, "select public.check_child_pin($1, '4826') r", [k1.id]);
  check(/permission denied/.test(anonK.error || ""), "child PIN: anon can't check one");
  check(val(await r("authenticated", P2, "select public.check_child_pin($1, '4826') r", [k1.id])).state === "invalid", "child PIN: another parent can't (same answer as a wrong PIN)");
  check(val(await r("authenticated", k1u, "select public.check_child_pin($1, '4826') r", [k1.id])).state === "invalid", "child PIN: nor the child's own linked user");
  const ok = val(await r("authenticated", P, "select public.check_child_pin($1, '4826') r", [k1.id]));
  check(ok.state === "ok" && ok.child.id === k1.id && ok.child.user_id === k1u && ok.child.name === "Asha" && JSON.stringify(ok.child.exams) === '["sat","neet"]', "child PIN: the parent's session and the right PIN: ok, with the child's name and exams", ok);
  const kl = [];
  for (let i = 0; i < 5; i++) kl.push(val(await r("authenticated", P, "select public.check_child_pin($1, '0000') r", [k1.id])));
  check(kl[4].state === "locked" && kl[4].minutes === 15 && val(await r("authenticated", P, "select public.check_child_pin($1, '4826') r", [k1.id])).state === "locked", "child PIN: 5 wrong in a row lock it for 15 minutes (the right PIN too, meanwhile)", kl.map(x => x.state));
  check(val(await r("authenticated", P, "select public.reset_child_pin($1, '7391') r", [k1.id])).ok === true && val(await r("authenticated", P, "select public.check_child_pin($1, '7391') r", [k1.id])).state === "ok",
    "child PIN: the parent's Reset PIN sets a new one and lifts the lock");
  const pin6 = await r("authenticated", P, "select public.reset_child_pin($1, '739104') r", [k1.id]);
  check(/invalid PIN/.test(pin6.error || ""), "child PIN: a reset to 6 digits is refused (4 digits now)", pin6.error);

  // ── The child's progress, written by the parent's session ──
  const save = (uid, child, key, value, base) => r("authenticated", uid, "select public.child_save_progress($1, $2, $3::jsonb, '{}'::jsonb, $4) r", [child, key, JSON.stringify(value), base]);
  const s1 = val(await save(P, k1.id, "sat-prep-daily", { "2026-11-19": { q: 5 } }, 0));
  check(s1.ok === true && s1.row.rev === 1, "progress: the parent saves the child's key", s1);
  const s2 = val(await save(P, k1.id, "sat-prep-daily", { "2026-11-19": { q: 9 } }, 0));
  check(s2.ok === false && s2.row.rev === 1, "progress: a stale write gets the current row (as save_progress)", s2);
  check(val(await save(P, k1.id, "sat-prep-daily", { "2026-11-19": { q: 9 } }, 1)).ok === true, "progress: with the current rev it saves");
  const stored = await one("select user_id, value from public.progress where key = 'sat-prep-daily' and user_id = $1", [k1u]);
  check(!!stored && stored.value["2026-11-19"].q === 9, "progress: stored under the child's linked user (reports, export and deletion as before)");
  const other = await save(P2, k1.id, "sat-prep-daily", {}, 2), stu = await save(S, k1.id, "sat-prep-daily", {}, 2), anon = await r("anon", null, "select public.child_save_progress($1, 'x', '{}'::jsonb, '{}'::jsonb, 0) r", [k1.id]);
  check(/invalid child/.test(other.error || "") && /invalid child/.test(stu.error || "") && /permission denied/.test(anon.error || ""), "progress: another parent, a student and anon can't write it", [other.error, stu.error, anon.error]);
  check(/invalid key/.test((await save(P, k1.id, "not a key", {}, 0)).error || ""), "progress: the key rules of save_progress");
  const read = await r("authenticated", P, "select key from public.progress where user_id = $1", [k1u]);
  const read2 = await r("authenticated", P2, "select key from public.progress where user_id = $1", [k1u]);
  check(read.rows && read.rows.length === 1 && read2.rows && read2.rows.length === 0, "progress: the parent reads it back (any device); another parent can't");
  const ownSave = await r("authenticated", P, "select public.save_progress('sat-prep-daily', '{}'::jsonb, '{}'::jsonb, 0) r");
  check(/consent_required/.test(ownSave.error || ""), "progress: the parent still syncs nothing of their own");
  await setOn(false);
  const offSave = await save(P, k1.id, "sat-prep-daily", {}, 2), offPin = val(await r("authenticated", P, "select public.check_child_pin($1, '7391') r", [k1.id])), offPP = val(await r("authenticated", P, "select public.check_parent_pin('3691') r"));
  check(/consent_required/.test(offSave.error || "") && offPin.state === "feature-off" && offPP.state === "feature-off", "minor accounts off: no child progress is written, no PIN is checked", [offSave.error, offPin, offPP]);
  check(await one("select public.account_held($1) h", [k1u]).then(x => x.h) === true && await one("select public.account_held($1) h", [S]).then(x => x.h) === false, "minor accounts off: a child profile is held; an adult student isn't");
  await setOn(true);
  check(await one("select public.account_held($1) h", [k1u]).then(x => x.h) === false, "minor accounts on: the child profile isn't held");

  // ── Removing the child (the family function, P7; remove_child() isn't the parent's to call directly) ──
  check(/permission denied/.test((await r("authenticated", P, "select public.remove_child($1) r", [k1.id])).error || ""), "remove: not callable from the page (the family function removes children)");
  await db.query("delete from auth.users where id = $1", [k1u]);
  check(!(await one("select 1 x from public.child_profiles where id = $1", [k1.id])) && !(await one("select 1 x from auth.users where id = $1", [k1u])) && !(await one("select 1 x from public.progress where user_id = $1", [k1u])),
    "remove: the child's linked user and all their progress go");

  process.exit(summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
