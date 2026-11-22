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
  for (const f of fs.readdirSync(MIG).filter(f => f.endsWith(".sql") && !/_switch_on_/.test(f)).sort()) {
    try { await db.exec(fs.readFileSync(path.join(MIG, f), "utf8").replace(/create extension if not exists (pg_cron|pg_net)[^;]*;/g, "")); }
    catch (e) { check(false, "migration runs: " + f, e.message); process.exit(summary() ? 1 : 0); }
  }
  // Written before sign-ups were limited to India (20261207000001): other countries allowed here (tests/lib.js anySignupCountry).
  await require("./lib").anySignupCountry(db);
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

  // ── Adding a child (service role, as the family function, with the parent's unlocked session) ──
  const SESS = (u) => "uid:" + u;   // the session key without a session_id claim (family_session_key())
  const kidUser = async (n) => id(`child-${n}@children.invalid`, {});
  const add = async (parent, user, name, pin, extra = {}) => val(await r("service_role", null, "select public.add_family_child($1, $2, $3, $4, $5, $6, $7, $8, $9) r",
    [parent, user, name, pin, extra.exams || ["sat"], extra.notice || "2026-11-e", extra.report || "weekly", extra.session === undefined ? SESS(parent) : extra.session, extra.age === undefined ? "13-17" : extra.age]));
  const k1u = await kidUser("a1");
  const noPin = await add(P2, await kidUser("b1"), "Ravi", "4826");
  check(noPin.state === "invalid" && noPin.reason === "parent-pin", "add: the parent sets their PIN first");
  const asAuth = await r("authenticated", P, "select public.add_family_child($1, $2, 'X', '4826', array['sat'], '2026-11-e', 'weekly', $3, '13-17') r", [P, k1u, SESS(P)]);
  check(/permission denied/.test(asAuth.error || ""), "add: only the service role (the family function) adds a child");
  const reasons = [await add(P, k1u, "a@b.co", "4826"), await add(P, k1u, "Asha", "12345"), await add(P, k1u, "Asha", "1111"), await add(PUS, k1u, "Asha", "4826"), await add(P, P, "Asha", "4826"),
    await add(P, k1u, "Asha", "3691"), await add(P, k1u, "Asha", "4826", { age: null }), await add(P, k1u, "Asha", "4826", { age: "8-12" }), await add(P, k1u, "Asha", "4826", { session: "another-session" })].map(x => x.reason);
  check(JSON.stringify(reasons) === JSON.stringify(["name", "pin", "pin", "not-a-parent", "user", "pin-parent", "age", "age", "parent-locked"]),
    "add: refused for a name like an email, a PIN not 4 digits or trivial, a parent outside India, the parent's own user, the parent PIN as the child's, no 13-to-17 attestation, and a session not unlocked with the parent PIN", reasons);
  const k1 = await add(P, k1u, "Asha", "4826", { exams: ["sat", "neet"] });
  const row = await one("select * from public.child_profiles where id = $1", [k1.id]);
  const kp = await prof(k1u);
  check(k1.state === "ok" && row.code === null && row.birth_year === null && row.display_name === "Asha" && row.age_band === "13-17" && row.age_source === "parent-attested" && kp.role === "child" && kp.consent_status === "confirmed" && kp.birth_year === null && kp.country === "IN",
    "add: a child is a name and a PIN (no code, no birth year), 13 to 17 as the parent confirmed; their profile is role child, confirmed by the parent", { row: { code: row.code, by: row.birth_year, band: row.age_band }, kp });
  const rec = await one("select age_band, age_source, method, notice_version from public.consent_records order by given_at desc limit 1");
  check(rec.method === "email_plus" && rec.age_band === "13-17" && rec.age_source === "parent-attested" && rec.notice_version === "2026-11-e", "add: a consent record (email_plus, the notice version, 13 to 17 attested by the parent)", rec);
  const k2u = await kidUser("a2");
  const k2 = await add(P, k2u, "Ravi", "5927");
  for (let i = 3; i <= 6; i++) await add(P, await kidUser("a" + i), "Kid " + i, "4826");
  check((await add(P, await kidUser("a7"), "Kid 7", "4826")).reason === "too-many", "add: at most 6 children");
  await setOn(false);
  check((await add(P, await kidUser("a8"), "Off", "4826")).reason === "feature-off", "add: refused with minor accounts off");
  await setOn(true);
  check(val(await r("service_role", null, "select public.add_child_profile($1, $2, 'Old', $3, array['sat'], '4826', '2026-11-e') r", [P, await kidUser("old"), Y - 12])).reason === "removed"
    && val(await r("service_role", null, "select public.child_signin_check('ABCDEFGH', '4826') r")).state === "removed",
    "the earlier add (birth year, child code) and the child-code sign-in are removed");
  check(val(await r("authenticated", P, "select public.set_parent_pin('4826', '3691') r")).state === "pin-child", "parent PIN: can't be changed to a child's PIN");

  // ── A child's PIN, on the parent's session: child mode ──
  const anonK = await r("anon", null, "select public.check_child_pin($1, '4826') r", [k1.id]);
  check(/permission denied/.test(anonK.error || ""), "child PIN: anon can't check one");
  check(val(await r("authenticated", P2, "select public.check_child_pin($1, '4826') r", [k1.id])).state === "invalid", "child PIN: another parent can't (same answer as a wrong PIN)");
  check(val(await r("authenticated", k1u, "select public.check_child_pin($1, '4826') r", [k1.id])).state === "invalid", "child PIN: nor the child's own linked user");
  const ok = val(await r("authenticated", P, "select public.check_child_pin($1, '4826') r", [k1.id]));
  check(ok.state === "ok" && ok.child.id === k1.id && ok.child.user_id === k1u && ok.child.name === "Asha" && JSON.stringify(ok.child.exams) === '["sat","neet"]', "child PIN: the parent's session and the right PIN: ok, with the child's name and exams", ok);
  const st = val(await r("authenticated", P, "select public.family_session_state() r"));
  check(st.unlocked === false && st.child && st.child.id === k1.id && val(await r("authenticated", P, "select public.parent_unlocked() r")) === false,
    "child mode: the session is Asha's (family_session_state), the parent unlock is gone", st);

  // ── Child mode: every parent action is refused on the server ──
  const refusals = {
    update_child: await r("authenticated", P, "select public.update_child($1, 'Hacked', null, 'off') r", [k2.id]),
    reports_off_own: await r("authenticated", P, "select public.update_child($1, null, null, 'off') r", [k1.id]),
    reset_sibling: await r("authenticated", P, "select public.reset_child_pin($1, '7531') r", [k2.id]),
    reset_own: await r("authenticated", P, "select public.reset_child_pin($1, '7531') r", [k1.id]),
  };
  check(Object.values(refusals).every(x => /parent_locked/.test(x.error || "")), "child mode: update_child (a sibling, or reports off) and reset_child_pin (sibling or own) need the parent PIN", Object.fromEntries(Object.entries(refusals).map(([k, v]) => [k, v.error])));
  check(val(await r("authenticated", P, "select public.check_child_pin($1, '5927') r", [k2.id])).state === "parent-locked", "child mode: switching to a sibling needs the parent PIN, even with the sibling's right PIN");
  check((await add(P, await kidUser("x1"), "Sneaky", "2468")).reason === "parent-locked", "child mode: adding a child (and with it the consent tick) is refused");
  check(val(await r("service_role", null, "select public.parent_unlocked_for($1, $2) r", [P, SESS(P)])) === false, "child mode: the family function's remove-child and the account function's delete-account / create-order see the session locked (parent_unlocked_for)");

  // ── The child's progress, written by the parent's session ──
  const save = (uid, child, key, value, base) => r("authenticated", uid, "select public.child_save_progress($1, $2, $3::jsonb, '{}'::jsonb, $4) r", [child, key, JSON.stringify(value), base]);
  const s1 = val(await save(P, k1.id, "sat-prep-daily", { "2026-11-19": { q: 5 } }, 0));
  check(s1.ok === true && s1.row.rev === 1, "progress: child mode saves the active child's key", s1);
  const s2 = val(await save(P, k1.id, "sat-prep-daily", { "2026-11-19": { q: 9 } }, 0));
  check(s2.ok === false && s2.row.rev === 1, "progress: a stale write gets the current row (as save_progress)", s2);
  check(val(await save(P, k1.id, "sat-prep-daily", { "2026-11-19": { q: 9 } }, 1)).ok === true, "progress: with the current rev it saves");
  const stored = await one("select user_id, value from public.progress where key = 'sat-prep-daily' and user_id = $1", [k1u]);
  check(!!stored && stored.value["2026-11-19"].q === 9, "progress: stored under the child's linked user (reports, export and deletion as before)");
  check(/child_locked/.test((await save(P, k2.id, "sat-prep-daily", { wiped: true }, 0)).error || ""), "child mode: a sibling's progress can't be written (only the child whose PIN was entered)");
  await db.query("insert into public.progress (user_id, key, value) values ($1, 'sat-prep-daily', '{\"secret\":1}')", [k2u]);
  const sib = await r("authenticated", P, "select key from public.progress where user_id = $1", [k2u]);
  const own = await r("authenticated", P, "select key from public.progress where user_id = $1", [k1u]);
  check(sib.rows && sib.rows.length === 0 && own.rows && own.rows.length === 1, "child mode: reads the active child's progress, not a sibling's", { sib: sib.rows, own: own.rows });
  const other = await save(P2, k1.id, "sat-prep-daily", {}, 2), stu = await save(S, k1.id, "sat-prep-daily", {}, 2), anon = await r("anon", null, "select public.child_save_progress($1, 'x', '{}'::jsonb, '{}'::jsonb, 0) r", [k1.id]);
  check(/invalid child/.test(other.error || "") && /invalid child/.test(stu.error || "") && /permission denied/.test(anon.error || ""), "progress: another parent, a student and anon can't write it", [other.error, stu.error, anon.error]);
  check(/invalid key/.test((await save(P, k1.id, "not a key", {}, 0)).error || ""), "progress: the key rules of save_progress");
  const read2 = await r("authenticated", P2, "select key from public.progress where user_id = $1", [k1u]);
  check(read2.rows && read2.rows.length === 0, "progress: another parent can't read it");
  const ownSave = await r("authenticated", P, "select public.save_progress('sat-prep-daily', '{}'::jsonb, '{}'::jsonb, 0) r");
  check(/consent_required/.test(ownSave.error || ""), "progress: the parent still syncs nothing of their own");

  // ── A child's "Report a problem": on the child's profile, no free text ──
  const rep = await r("authenticated", P, "select public.child_submit_report($1, 'neet:q1', 1, 'neet', 'typo', 'web-1') r", [k1.id]);
  const repRow = await one("select user_id, comment, status from public.content_reports where item_id = 'neet:q1'");
  check(val(rep).ok === true && repRow && repRow.user_id === k1u && repRow.comment === "" && repRow.status === "open", "report: filed on the active child's profile, with no comment", { rep, repRow });
  const repSib = await r("authenticated", P, "select public.child_submit_report($1, 'neet:q2', 1, 'neet', 'typo', 'web-1') r", [k2.id]);
  check(/child_locked/.test(repSib.error || ""), "report: not for a sibling", repSib.error);
  const repParent = await r("authenticated", P, "insert into public.content_reports (item_id, item_rev, pack, reason, comment, app_version) values ('neet:q3', 1, 'neet', 'typo', 'hi', 'web-1')");
  const spoof = await r("authenticated", P, "insert into public.content_reports (user_id, item_id, item_rev, pack, reason, comment, app_version) values ($1, 'neet:q4', 1, 'neet', 'typo', 'x', 'web-1')", [k1u]);
  check(!!repParent.error && !!spoof.error && !(await one("select 1 x from public.content_reports where item_id in ('neet:q3', 'neet:q4')")),
    "report: a parent account files none of its own, and can't file one as the child directly", [repParent.error, spoof.error]);
  const sig = (await r("service_role", null, "select public.agent_priority_signals(28) r")).rows[0].r;
  check(!sig.open_reports.some(x => x.item_id === "neet:q1"), "report: the child's report isn't in the content agents' open reports", sig.open_reports);

  // ── The parent PIN ends child mode; parent actions work again ──
  check(val(await r("authenticated", P, "select public.check_parent_pin('3691') r")).state === "ok" && val(await r("authenticated", P, "select public.family_session_state() r")).unlocked === true, "parent PIN: ends child mode and unlocks the session");
  const kl = [];
  for (let i = 0; i < 5; i++) kl.push(val(await r("authenticated", P, "select public.check_child_pin($1, '0000') r", [k1.id])));
  check(kl[4].state === "locked" && kl[4].minutes === 15 && val(await r("authenticated", P, "select public.check_child_pin($1, '4826') r", [k1.id])).state === "locked", "child PIN: 5 wrong in a row lock it for 15 minutes (the right PIN too, meanwhile)", kl.map(x => x.state));
  check(val(await r("authenticated", P, "select public.reset_child_pin($1, '7391') r", [k1.id])).ok === true && val(await r("authenticated", P, "select public.check_child_pin($1, '7391') r", [k1.id])).state === "ok",
    "child PIN: the unlocked parent's Reset PIN sets a new one and lifts the lock");
  await r("authenticated", P, "select public.check_parent_pin('3691') r");
  const pin6 = await r("authenticated", P, "select public.reset_child_pin($1, '739104') r", [k1.id]);
  const pinP = await r("authenticated", P, "select public.reset_child_pin($1, '3691') r", [k2.id]);
  check(/exactly 4 digits/.test(pin6.error || "") && /isn't your parent PIN/.test(pinP.error || ""), "child PIN: a reset to 6 digits, or to the parent PIN, is refused", [pin6.error, pinP.error]);
  check(val(await r("authenticated", P, "select public.update_child($1, 'Ravi K', null, 'daily') r", [k2.id])).ok === true, "unlocked: the parent renames and changes reports");
  const unlockedRead = await r("authenticated", P, "select key from public.progress where user_id = $1", [k2u]);
  check(unlockedRead.rows && unlockedRead.rows.length === 1, "unlocked: the parent page reads every child's progress");
  await db.query("update public.family_sessions set unlocked_until = now() - interval '1 second' where parent_id = $1", [P]);
  check(/parent_locked/.test((await r("authenticated", P, "select public.update_child($1, 'Late', null, null) r", [k2.id])).error || ""), "unlocked: after 30 minutes without parent actions the unlock ends");
  await r("authenticated", P, "select public.check_parent_pin('3691') r");

  // ── Re-verification cut-off (compliance C1) ──
  const dates = await one("select parent_verify_by::text v, parent_delete_after::text d from public.app_settings");
  check(dates.v === "2027-03-31" && dates.d === "2027-04-30", "cut-off: the defaults are 2027-03-31 (hold) and 2027-04-30 (delete after notice)", dates);
  await db.exec("update public.app_settings set parent_verify_by = current_date - 1, parent_delete_after = current_date + 30");
  const held = await one("select public.can_sync($1) s, public.account_held($1) h", [k1u]);
  check(held.s === false && held.h === true, "cut-off passed without the parent's identity check: the child is held (no sync, no reports)", held);
  const notify = (await db.query("select parent_id from public.families_to_notify()")).rows.map(x => x.parent_id);
  check(notify.includes(P) && !notify.includes(P2), "cut-off: the parent is on the daily notice list (a parent with no children isn't)", notify);
  await db.query("update public.profiles set identity_checked_at = now() where id = $1", [P]);
  const back = await one("select public.can_sync($1) s, public.account_held($1) h", [k1u]);
  check(back.s === true && back.h === false && !(await db.query("select parent_id from public.families_to_notify()")).rows.some(x => x.parent_id === P), "cut-off: once the parent's identity check is recorded, the child syncs again and no notice is due", back);
  const setOwn = await r("authenticated", P, "update public.profiles set identity_checked_at = null where id = $1", [P]);
  check(!!setOwn.error || (await one("select identity_checked_at from public.profiles where id = $1", [P])).identity_checked_at !== null, "cut-off: a parent can't change their own identity-check date", setOwn.error);
  await db.query("update public.profiles set identity_checked_at = null where id = $1", [P]);
  check((await one("select public.purge_unverified_families() n")).n === 0, "cut-off: nothing is deleted before parent_delete_after");
  await db.exec("update public.app_settings set parent_delete_after = current_date - 1");
  check((await one("select public.purge_unverified_families() n")).n === 0 && !!(await one("select 1 x from public.child_profiles where id = $1", [k1.id])), "cut-off: nor before the parent was emailed");
  await db.query("select public.family_notice_sent($1)", [P]);
  await db.query("update public.family_verify_notices set sent_at = now() - interval '15 days' where parent_id = $1", [P]);
  const purged = (await one("select public.purge_unverified_families() n")).n;
  check(purged === 6 && !(await one("select 1 x from public.child_profiles where parent_id = $1", [P])) && !!(await one("select 1 x from public.profiles where id = $1", [P])),
    "cut-off: after the delete date and 14 days after the notice, the unverified parent's children (and their data) are deleted; the parent's own account stays", purged);
  await db.exec("update public.app_settings set parent_verify_by = date '2027-03-31', parent_delete_after = date '2027-04-30'");

  // ── Removing a child (the family function, P7; remove_child() isn't the parent's to call directly) ──
  await r("authenticated", P2, "select public.set_parent_pin('1357') r");
  const k9u = await kidUser("b9");
  const k9 = await add(P2, k9u, "Neel", "8642");
  await db.query("insert into public.progress (user_id, key, value) values ($1, 'sat-prep-daily', '{}')", [k9u]);
  check(/permission denied/.test((await r("authenticated", P2, "select public.remove_child($1) r", [k9.id])).error || ""), "remove: not callable from the page (the family function removes children)");
  await db.query("delete from auth.users where id = $1", [k9u]);
  check(!(await one("select 1 x from public.child_profiles where id = $1", [k9.id])) && !(await one("select 1 x from public.progress where user_id = $1", [k9u])),
    "remove: the child's linked user and all their progress go");
  // ── Minor accounts off: no PIN is checked, nothing family is written ──
  const k8u = await kidUser("b8");
  const k8 = await add(P2, k8u, "Mira", "8642");
  check(val(await r("authenticated", P2, "select public.check_child_pin($1, '8642') r", [k8.id])).state === "ok", "off test: Mira in child mode first");
  await setOn(false);
  const offSave = await save(P2, k8.id, "sat-prep-daily", {}, 0), offPin = val(await r("authenticated", P2, "select public.check_child_pin($1, '8642') r", [k8.id])), offPP = val(await r("authenticated", P2, "select public.check_parent_pin('1357') r"));
  const offRep = await r("authenticated", P2, "select public.child_submit_report($1, 'neet:q9', 1, 'neet', 'typo', 'web-1') r", [k8.id]);
  check(/consent_required/.test(offSave.error || "") && offPin.state === "feature-off" && offPP.state === "feature-off" && !!offRep.error, "minor accounts off: no child progress or report is written, no PIN is checked", [offSave.error, offPin, offPP, offRep.error]);
  check(await one("select public.account_held($1) h", [k8u]).then(x => x.h) === true && await one("select public.account_held($1) h", [S]).then(x => x.h) === false, "minor accounts off: a child profile is held; an adult student isn't");
  await setOn(true);

  // ── "Forgot PIN?" (20261127000001_parent_pin_reset.sql; the family function drives it, tests/family-pin-reset-edge-test.js) ──
  {
    await setOn(true);
    const PR = await id("reset-parent@example.com", { birth_year: Y - 42, country: "IN", account_role: "parent" });
    await r("authenticated", PR, "select public.set_parent_pin('2468') r");
    const kr = await add(PR, await kidUser("r1"), "Tara", "5937");
    check(kr.state === "ok", "reset setup: a child (Tara, 5937)");
    await r("authenticated", PR, "select public.check_child_pin($1, '5937') r", [kr.id]);   // child mode
    const denied = [];
    for (const sql of ["select public.parent_pin_reset_apply($1, 'x', '1357', 'password') r", "select public.parent_pin_reset_token_add($1, repeat('a', 64)) r", "select public.parent_pin_reset_allowed($1, 'password') r"])
      denied.push((await r("authenticated", PR, sql, [PR])).error || "allowed");
    denied.push((await r("authenticated", PR, "select public.parent_pin_reset_redeem(repeat('a', 64), 'x', $1, '1357') r", [PR])).error || "allowed");
    denied.push((await r("authenticated", PR, "select * from public.parent_pin_reset_tokens")).error || "allowed");
    check(denied.every(e => /permission denied/.test(e)), "reset: only the service role (the family function) can reset, issue or redeem; the tokens and log can't be read", denied);
    const svc = (sql, params) => r("service_role", null, sql, params);
    const apply = async (pin, session) => val(await svc("select public.parent_pin_reset_apply($1, $2, $3, 'password') r", [PR, session, pin]));
    check((await apply("5937", SESS(PR))).state === "pin-child" && (await apply("1111", SESS(PR))).state === "pin", "reset: a child's PIN or a trivial one is refused");
    check(val(await r("authenticated", PR, "select public.family_session_state() r")).child !== null, "reset: a refused reset leaves child mode on");
    await db.query("update public.family_pins set failed_attempts = 5, locked_until = now() + interval '15 minutes' where parent_id = $1", [PR]);
    check((await apply("1357", SESS(PR))).state === "ok", "reset: a good PIN is set");
    const after = await one("select failed_attempts, locked_until, public.pin_matches('1357', pin_hash) ok from public.family_pins where parent_id = $1", [PR]);
    const ss = val(await r("authenticated", PR, "select public.family_session_state() r"));
    check(after.ok && after.failed_attempts === 0 && after.locked_until === null && ss.unlocked === true && ss.child === null, "reset: the lockout is cleared, the session unlocked and child mode ended", { after, ss });
    const log = (await db.query("select route, outcome from public.parent_pin_reset_log where parent_id = $1 order by id", [PR])).rows.map(x => x.route + ":" + x.outcome);
    check(JSON.stringify(log) === JSON.stringify(["password:pin-child", "password:pin", "password:ok"]), "reset: every attempt is logged", log);
    for (let i = 0; i < 2; i++) await svc("select public.parent_pin_reset_log_add($1, 'password', 'wrong-password')", [PR]);
    check(val(await svc("select public.parent_pin_reset_allowed($1, 'password') r", [PR])) === false, "reset: 5 password tries an hour (refused attempts count)");
    const hash = "b".repeat(64);
    await svc("select public.parent_pin_reset_token_add($1, $2)", [PR, hash]);
    const red = async (h, pin, caller) => val(await svc("select public.parent_pin_reset_redeem($1, $2, $3, $4) r", [h, SESS(PR), caller, pin]));
    await r("authenticated", PR, "select public.check_child_pin($1, '5937') r", [kr.id]);
    const other = await red(hash, "7531", P2);
    const ss2 = val(await r("authenticated", PR, "select public.family_session_state() r"));
    check(other.state === "ok" && ss2.child !== null, "reset link: redeemed by someone else's session, the PIN is set but the parent's session isn't unlocked (child mode stays)", { other, ss2 });
    check((await red(hash, "8642", PR)).state === "invalid", "reset link: once only");
    await svc("select public.parent_pin_reset_token_add($1, $2)", [PR, "c".repeat(64)]);
    await svc("select public.parent_pin_reset_token_add($1, $2)", [PR, "d".repeat(64)]);
    check((await red("c".repeat(64), "8642", PR)).state === "invalid", "reset link: a newer link replaces an older unused one");
    await db.query("update public.parent_pin_reset_tokens set expires_at = now() - interval '2 days' where token_hash = $1", ["d".repeat(64)]);
    check((await red("d".repeat(64), "8642", PR)).state === "invalid", "reset link: expired after 30 minutes");
    await db.query("update public.parent_pin_reset_log set at = now() - interval '91 days' where parent_id = $1", [PR]);
    await svc("select public.purge_parent_pin_resets()");
    check(!(await one("select 1 x from public.parent_pin_reset_tokens where token_hash = $1", ["d".repeat(64)])) && (await one("select count(*)::int n from public.parent_pin_reset_log where parent_id = $1", [PR])).n === 0, "reset: links a day after expiry and the log after 90 days are purged");
    // Round 3 (20261128000001): attempts are claimed atomically, before the password is checked or the email sent.
    const PC2 = await id("claim-parent@example.com", { birth_year: Y - 44, country: "IN", account_role: "parent" });
    const claims = await Promise.all(Array.from({ length: 12 }, () => svc("select public.parent_pin_reset_claim($1, 'password') r", [PC2])));
    const got = claims.map(val).filter(x => x !== null && x !== undefined && typeof x !== "string");
    check(got.length === 5, "claim: 12 at once, at most 5 password attempts claimed (pending ones count)", claims.map(val));
    const ec = await Promise.all(Array.from({ length: 6 }, () => svc("select public.parent_pin_reset_claim($1, 'email') r", [PC2])));
    check(ec.map(val).filter(x => x !== null && typeof x !== "string").length === 3, "claim: at most 3 emailed links an hour", ec.map(val));
    const pend = await one("select count(*)::int n from public.parent_pin_reset_log where parent_id = $1 and outcome = 'pending'", [PC2]);
    const lim = await one("select count(*)::int n from public.parent_pin_reset_log where parent_id = $1 and outcome = 'rate-limited'", [PC2]);
    check(pend.n === 8 && lim.n === 10, "claim: the claimed attempts are pending, the refused ones logged as rate-limited", { pend, lim });
    await svc("select public.parent_pin_reset_finish($1, 'wrong-password')", [got[0]]);
    await svc("select public.parent_pin_reset_finish($1, 'ok')", [got[0]]);
    check((await one("select outcome from public.parent_pin_reset_log where id = $1", [got[0]])).outcome === "wrong-password", "claim: an attempt's outcome is set once (a finished one doesn't change)");
    check(val(await svc("select public.parent_pin_reset_claim($1, 'password') r", [S])) === null, "claim: not for an adult student");
    const exb = fs.readFileSync(path.join(MIG, "20261128000001_family_limits_atomic.sql"), "utf8");
    check(/pg_advisory_xact_lock\(hashtext\('exam_build_rate:'/.test(exb), "request_exam_build: a lock per caller before its daily count");
    await setOn(false);
    check((await apply("9753", SESS(PR))).state === "feature-off" && val(await svc("select public.parent_pin_reset_allowed($1, 'password') r", [PR])) === false, "reset, minor accounts off: nothing");
    await setOn(true);
  }

  // ── Consent records: deleted 3 years after the profile was deleted or consent withdrawn (20261129000001) ──
  {
    await db.query(`insert into public.consent_records (subject_hash, country, age_band, method, notice_version, share_allowed, deleted_at, withdrawn_at) values
      ('old-deleted', 'IN', '13-17', 'email_plus', '2026-12-a', false, now() - interval '3 years 1 day', null),
      ('old-withdrawn', 'IN', '13-17', 'email_plus', '2026-12-a', false, null, now() - interval '3 years 2 days'),
      ('recent-deleted', 'IN', '13-17', 'email_plus', '2026-12-a', false, now() - interval '2 years', null),
      ('live', 'IN', '13-17', 'email_plus', '2026-12-a', false, null, null)`);
    const ret = (await one("select public.run_retention() r")).r;
    const left = (await db.query("select subject_hash from public.consent_records where subject_hash in ('old-deleted', 'old-withdrawn', 'recent-deleted', 'live') order by 1")).rows.map(x => x.subject_hash);
    check(ret.consent_records === 2 && JSON.stringify(left) === JSON.stringify(["live", "recent-deleted"]), "retention: consent records go 3 years after the profile was deleted or consent withdrawn; others stay", { ret, left });
  }

  // ── The switch-on migration (held back from the suites' databases, which model the server before it) ──
  {
    await setOn(false);
    const sw = fs.readdirSync(MIG).filter(f => /_switch_on_/.test(f));
    await db.exec(fs.readFileSync(path.join(MIG, sw[0]), "utf8"));
    check(sw.length === 1 && sw[0] === "20261130000001_switch_on_minor_accounts.sql" && (await one("select public.minor_accounts_enabled() v")).v === true,
      "switch-on: 20261130000001_switch_on_minor_accounts.sql turns app_settings.minor_accounts on (and only that)", sw);
    check(!/create |alter |drop |grant |revoke /i.test(fs.readFileSync(path.join(MIG, sw[0]), "utf8").replace(/--.*$/gm, "")), "switch-on: the migration only updates the setting");
  }

  process.exit(summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
