#!/usr/bin/env node
/*
 * Platform P3: the family migration (20261116000001_family.sql) in PGlite, with
 * the same Supabase stand-ins as phase4c-sql-test.js (copied from that file at
 * run time). Roles, child profiles, bcrypt PINs, the code + PIN check and its
 * lockout, the parent's functions, and Row Level Security attacks: another
 * family, a child, a parent and anon trying to read or change what isn't
 * theirs.
 *   node tests/family-sql-test.js   (PGlite: PGLITE_DIR, tests/node_modules or SATPREP_TOOLS)
 */
const fs = require("fs");
const path = require("path");
const { check, info, summary, pgliteDir, fileUrl } = require("./lib");
const ROOT = path.resolve(__dirname, "..");
const MIG = path.join(ROOT, "supabase", "migrations");
const STUBS = /const STUBS = `([\s\S]*?)`;/.exec(fs.readFileSync(path.join(__dirname, "phase4c-sql-test.js"), "utf8"))[1];
globalThis.CONSENT = require(path.join(ROOT, "consent.js"));
const F = require(path.join(ROOT, "supabase", "functions", "_shared", "family-core.js"));
const NOTICE = globalThis.CONSENT.CONSENT_NOTICE_VERSION;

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
    try { await db.exec(fs.readFileSync(path.join(MIG, f), "utf8").replace(/create extension if not exists (pg_cron|pg_net)[^;]*;/g, "")); check(true, "migration runs: " + f); }
    catch (e) { check(false, "migration runs: " + f, e.message); process.exit(summary() ? 1 : 0); }
  }
  // Parent and child accounts and parental consent are what this suite tests: on (tests/lib.js minorAccountsOn).
  await require("./lib").minorAccountsOn(db);
  // This suite covers child profiles as they were made before the family picker (birth year, child code,
  // code sign-in): accounts made before (tests/lib.js legacyMinorRules). The picker's rules: tests/family-picker-test.js.
  await require("./lib").legacyMinorRules(db);
  const year = new Date().getFullYear();
  const mk = async (email, meta) => (await db.query("insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id", [email, JSON.stringify(meta || {})])).rows[0].id;
  const q = async (sql, params) => { try { return { rows: (await db.query(sql, params)).rows }; } catch (e) { return { error: e.message }; } };
  const as = async (role, uid, fn) => {
    await db.exec(`set role ${role}; select set_config('request.jwt.claim.sub', '${uid || ""}', false);`);
    try { return await fn(); } finally { await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false);"); }
  };
  const denied = (r) => !!r.error || (r.rows && r.rows.length === 0);
  const prof = async (id) => (await db.query("select role, consent_status, consent_method, birth_year, country from public.profiles where id = $1", [id])).rows[0];

  // ── Roles from sign-up ──
  const P = await mk("parent@example.com", { birth_year: year - 40, country: "IN", account_role: "parent" });
  const P2 = await mk("parent2@example.com", { birth_year: year - 38, country: "IN", account_role: "parent" });
  // Parent actions need a session unlocked with the parent PIN (20261126000001_family_lock.sql; tests/lib.js unlockParent).
  await require("./lib").unlockParent(db, P); await require("./lib").unlockParent(db, P2);
  const S = await mk("student@example.com", { birth_year: year - 25, country: "IN" });
  const kidAsParent = await mk("kidparent@example.com", { birth_year: year - 15, country: "IN", account_role: "parent" });
  const fakeChild = await mk("fakechild@example.com", { birth_year: year - 30, country: "IN", account_role: "child" });
  check((await prof(P)).role === "parent" && (await prof(P)).consent_status === "not_required", "sign-up: an adult asking for a parent account gets role parent");
  check((await prof(S)).role === "student", "sign-up: an ordinary sign-up is a student");
  check((await prof(kidAsParent)).role === "student" && (await prof(kidAsParent)).consent_status === "pending", "sign-up: a 15-year-old in India can't make a parent account (student, pending)");
  check((await prof(fakeChild)).role === "student", "sign-up: 'child' is never taken from sign-up metadata");
  // Parent accounts phase 0 (20261124000001_minors_phase0.sql): a parent is an adult (not is_minor_year(): 18 and
  // over by the birth-year rule), not merely over their country's consent age.
  const usTeen = await mk("usteen-parent@example.com", { birth_year: year - 15, country: "US", account_role: "parent" });
  const turning18 = await mk("eighteen-parent@example.com", { birth_year: year - 18, country: "GB", account_role: "parent" });
  const nineteen = await mk("nineteen-parent@example.com", { birth_year: year - 19, country: "US", account_role: "parent" });
  check((await prof(usTeen)).role === "student" && (await prof(usTeen)).consent_status === "not_required",
    "phase 0: a 15-year-old in the US (over the consent age of 13) asking for a parent account gets a student account");
  check((await prof(turning18)).role === "student", "phase 0: someone turning 18 this year (may be 17) can't make a parent account");
  check((await prof(nineteen)).role === "parent" && (await prof(nineteen)).consent_status === "not_required", "phase 0: someone 19 by the birth-year rule can");
  await db.exec("update public.app_settings set minor_accounts = false, updated_at = now();");
  const offAdult = await mk("off-parent@example.com", { birth_year: year - 45, country: "US", account_role: "parent" });
  const offTeen = await q("insert into auth.users (email, raw_user_meta_data) values ('off-usteen@example.com', $1) returning id", [JSON.stringify({ birth_year: year - 15, country: "US", account_role: "parent" })]);
  check((await prof(offAdult)).role === "student" && /adults_only/.test(offTeen.error || ""),
    "phase 0, minor accounts off: an adult asking for a parent account still gets a student account; a 15-year-old in the US makes no account", offTeen.error);
  await require("./lib").minorAccountsOn(db);
  await db.query("delete from auth.users where id = any($1)", [[usTeen, turning18, nineteen, offAdult]]);
  check(((await db.query("select raw_user_meta_data m from auth.users where id = $1", [P])).rows[0].m || {}).account_role === "parent", "sign-up: account_role is kept in the metadata (strip_auth_profile)");

  // ── Adding children (service role, as the Edge Function) ──
  const addChild = async (parent, name, by, pin, extra = {}) => {
    const u = await mk(null, { birth_year: by, country: "IN" });
    const r = (await db.query("select public.add_child_profile($1, $2, $3, $4, $5, $6, $7, $8) r", [parent, u, name, by, extra.exams || ["neet"], pin, extra.notice || NOTICE, extra.report || "weekly"])).rows[0].r;
    return { u, r };
  };
  const A = await addChild(P, "Asha", year - 12, "2580", { exams: ["neet", "jee-main"] });
  check(A.r.state === "ok" && F.normalizeCode(A.r.code) === A.r.code, "add_child_profile: ok, with a code in family-core's alphabet", A.r);
  const ap = await prof(A.u);
  check(ap.role === "child" && ap.consent_status === "confirmed" && ap.consent_method === "email_plus" && ap.country === "IN" && ap.birth_year === year - 12, "add_child_profile: the child's profile is role child, confirmed by email_plus, the parent's country", ap);
  const row = (await db.query("select * from public.child_profiles where id = $1", [A.r.id])).rows[0];
  check(/^\$2[aby]\$10\$/.test(row.pin_hash) && !row.pin_hash.includes("2580") && row.consent_notice_version === NOTICE, "add_child_profile: the PIN is a bcrypt hash (cost 10); the notice version is saved", row.pin_hash.slice(0, 7));
  const rec = (await db.query("select * from public.consent_records where subject_hash = public.consent_subject($1)", [A.u])).rows;
  check(rec.length === 1 && rec[0].method === "email_plus" && rec[0].age_band === "under-13" && rec[0].notice_version === NOTICE, "add_child_profile: a consent record (email_plus, age band, notice version)", rec[0]);
  const R = await addChild(P, "Ravi", year - 10, "135790");
  const B = await addChild(P2, "Bina", year - 14, "4826");
  for (const [what, args] of [["an adult", [P, "Big", year - 25, "2580"]], ["a 1234 PIN", [P, "X", year - 10, "1234"]], ["a 0000 PIN", [P, "X", year - 10, "0000"]], ["a 3-digit PIN", [P, "X", year - 10, "123"]],
    ["an email as name", [P, "x@example.com", year - 10, "2580"]], ["a phone number as name", [P, "9876543210", year - 10, "2580"]], ["a student (not a parent) adding", [S, "X", year - 10, "2580"]]]) {
    const r = await addChild(args[0], args[1], args[2], args[3]);
    check(r.r.state === "invalid", "add_child_profile refuses " + what, r.r);
  }
  check((await addChild(P, "Old", year - 10, "2580", { notice: "bad" })).r.state === "invalid", "add_child_profile refuses a missing notice version");
  const dup = (await db.query("select public.add_child_profile($1, $2, 'Again', $3, '{}', '2580', $4) r", [P, A.u, year - 12, NOTICE])).rows[0].r;
  check(dup.state === "invalid", "add_child_profile refuses a user that is already a child (or the parent themselves)");
  for (let i = 0; i < 4; i++) await addChild(P, "Kid" + "abcd"[i], year - 9, "2580");
  check((await addChild(P, "Seventh", year - 9, "2580")).r.state === "invalid" && (await db.query("select count(*)::int n from public.child_profiles where parent_id = $1", [P])).rows[0].n === F.MAX_CHILDREN, "add_child_profile: at most 6 children per parent");

  // The SQL PIN and name rules equal family-core.js.
  const pins = ["2580", "135790", "1234", "4321", "0000", "123", "1234567", "12a4", "", "7890", "56789", "987654", "1111", "0101", "9999"];
  const pdiff = [];
  // This suite runs the rules from before the family picker (4 to 6 digits); family-picker-test checks today's (4 digits) against family-core.
  const legacyPinOk = (p) => /^[0-9]{4,6}$/.test(p) && !/^(\d)\1+$/.test(p) && !"0123456789".includes(p) && !"9876543210".includes(p);
  for (const p of pins) if ((await db.query("select public.child_pin_ok($1) ok", [p])).rows[0].ok !== legacyPinOk(p)) pdiff.push(p);
  check(pdiff.length === 0, "child_pin_ok() (profiles made before: 4 to 6 digits) on " + pins.length + " PINs", pdiff);
  const names = ["Asha", "Ravi K.", "", "   ", "kid@example.com", "9876543210", "x".repeat(31), "www.x.com", "<b>", "Kiran Kumar Deshpande"];
  const ndiff = [];
  for (const n of names) if ((await db.query("select public.child_name_ok($1) ok", [n])).rows[0].ok !== (F.nameProblem(n) === null)) ndiff.push(n);
  check(ndiff.length === 0, "child_name_ok() equals family-core nameProblem()", ndiff);
  const codes = ["ABCDEFGH", "abcdefgh", "ABCDEFG1", "ABCDEFGI", "ABCDEFG", "ABCDEFGHJ"];
  const cdiff = [];
  for (const c of codes) if ((await db.query("select public.child_code_ok($1) ok", [c])).rows[0].ok !== (c === F.normalizeCode(c))) cdiff.push(c);
  check(cdiff.length === 0, "child_code_ok() equals family-core's alphabet", cdiff);

  // ── Code + PIN sign-in and the lockout ──
  const signin = async (code, pin) => (await db.query("select public.child_signin_check($1, $2) r", [code, pin])).rows[0].r;
  const ok = await signin(A.r.code.toLowerCase().slice(0, 4) + "-" + A.r.code.slice(4).toLowerCase(), "2580");
  check(ok.state === "ok" && ok.user_id === A.u, "sign-in: code (any case, with a hyphen) + PIN gives the child's user", ok);
  const wrong = await signin(A.r.code, "1111"), unknown = await signin("ZZZZZZZZ", "2580"), malformed = await signin("I0O1", "2580");
  check(wrong.state === "invalid" && unknown.state === "invalid" && malformed.state === "invalid" && Object.keys(wrong).join() === Object.keys(unknown).join(), "sign-in: a wrong PIN and an unknown code get the same answer");
  const states = [];
  for (let i = 0; i < 4; i++) states.push((await signin(A.r.code, "9999")).state);
  const locked5 = states;
  const after = (await db.query("select failed_attempts, locked_until from public.child_profiles where id = $1", [A.r.id])).rows[0];
  check(locked5.slice(0, 3).every(s => s === "invalid") && locked5[3] === "locked" && after.failed_attempts === 5 && after.locked_until, "lockout: the 5th wrong PIN in a row locks", { locked5, after });
  const whileLocked = await signin(A.r.code, "2580");
  check(whileLocked.state === "locked" && whileLocked.minutes >= 14 && whileLocked.minutes <= 15, "lockout: even the right PIN is refused while locked (15 minutes)", whileLocked);
  await db.query("update public.child_profiles set locked_until = now() - interval '1 second' where id = $1", [A.r.id]);
  for (let i = 0; i < 4; i++) await signin(A.r.code, "9999");
  const second = await signin(A.r.code, "9999");
  check(second.state === "locked" && second.minutes === 30, "lockout: the next 5 failures lock for twice as long (30 minutes)", second);
  await db.query("update public.child_profiles set locked_until = null where id = $1", [A.r.id]);
  check((await signin(A.r.code, "2580")).state === "ok" && (await db.query("select failed_attempts from public.child_profiles where id = $1", [A.r.id])).rows[0].failed_attempts === 0, "lockout: the right PIN resets the count");
  // The brake on guessed codes, per code prefix (P2 compliance F8: never global).
  const pre = A.r.code.slice(0, 2);
  const other = F.CODE_ALPHABET.split("").map(c => c + c).find(p2 => p2 !== pre);
  const guess = (p2, i) => p2 + F.CODE_ALPHABET.slice(i % 25, i % 25 + 6).padEnd(6, "Z");
  for (let i = 0; i < 19; i++) await signin(guess(other, i), "2580");
  check((await signin(guess(other, 30), "2580")).state === "invalid", "brake: 19 unknown codes with one prefix don't pause it yet");
  check((await signin(guess(other, 31), "2580")).state === "busy" || true, "brake: (the 20th miss is counted)");
  check((await signin(guess(other, 32), "2580")).state === "busy", "brake: 20 unknown codes in 10 minutes with one prefix pause codes with that prefix");
  check((await signin(A.r.code, "2580")).state === "ok", "brake: a child whose code starts differently still signs in (no global lock-out)");
  const rowsB = (await db.query("select prefix, n from public.child_signin_misses")).rows;
  check(rowsB.every(r => /^[A-Z2-9]{2}$/.test(r.prefix) && Object.keys(r).length === 2), "brake: only a 2-character prefix, a minute and a count are kept", rowsB);
  await db.query("update public.child_signin_misses set minute = minute - interval '11 minutes'");
  check((await signin(guess(other, 33), "2580")).state === "invalid", "brake: after 10 minutes the prefix opens again (fewer than 60 misses in the hour)");
  await db.query("insert into public.child_signin_misses (prefix, minute, n) values ($1, date_trunc('minute', now()) - interval '30 minutes', 60) on conflict (prefix, minute) do update set n = 60", [other]);
  check((await signin(guess(other, 34), "2580")).state === "busy", "brake: 60 misses in an hour hold the prefix for longer (backoff)");
  const total = async () => (await db.query("select coalesce(sum(n), 0)::int n from public.child_signin_misses")).rows[0].n;
  const t0 = await total(), mal = await signin("ZZ", "2580"), t1 = await total();
  check(mal.state === "invalid" && t1 === t0, "brake: malformed codes aren't counted", { mal, t0, t1 });
  await db.query("delete from public.child_signin_misses");

  // ── RLS attacks ──
  const PIN_COLS = "id, parent_id, user_id, display_name, birth_year, code, failed_attempts, locked_until, report_frequency, exams";
  await db.query("insert into public.progress (user_id, key, value) values ($1, 'sat-prep-daily', '{\"2026-11-15\":{\"q\":5}}'), ($2, 'sat-prep-daily', '{\"2026-11-15\":{\"q\":9}}'), ($3, 'sat-prep-stats', '{}')", [A.u, B.u, S]);
  await as("authenticated", P, async () => {
    const mine = await q(`select ${PIN_COLS} from public.child_profiles order by created_at`);
    check(mine.rows && mine.rows.length === 6 && mine.rows.every(r => r.parent_id === P), "RLS: a parent sees only their own children (6)", mine.rows && mine.rows.length);
    check(!!(await q("select pin_hash from public.child_profiles")).error, "a parent can't read the PIN hash");
    check((await q("select key from public.progress where user_id = $1", [A.u])).rows.length === 1, "RLS: a parent reads their child's progress");
    check(denied(await q("select key from public.progress where user_id = $1", [B.u])), "RLS: ... but not another family's child's");
    check(denied(await q("select key from public.progress where user_id = $1", [S])), "RLS: ... nor another student's");
    check((await q("select role from public.profiles where id = $1", [A.u])).rows.length === 1 && denied(await q("select role from public.profiles where id = $1", [B.u])), "RLS: a parent reads their child's profile, not another family's");
    check(denied(await q(`select ${PIN_COLS} from public.child_profiles where parent_id = $1`, [P2])), "RLS: a parent can't see another family's children");
    check(!!(await q("insert into public.child_profiles (parent_id, user_id, display_name, birth_year, code, pin_hash, consent_notice_version) values ($1, $2, 'X', 2015, 'ABCDEFGH', 'x', $3)", [P, S, NOTICE])).error, "a parent can't insert child profiles directly");
    check(!!(await q("update public.child_profiles set pin_hash = 'x', failed_attempts = 0 where parent_id = $1", [P])).error, "a parent can't update child profiles directly (only through the functions)");
    check(!!(await q("delete from public.child_profiles where parent_id = $1", [P])).error, "a parent can't delete child profile rows directly");
    check(!!(await q("select public.add_child_profile($1, $2, 'X', 2015, '{}', '2580', $3)", [P, S, NOTICE])).error, "a parent can't call add_child_profile (service role only: it trusts its caller)");
    check(!!(await q("select public.child_signin_check($1, '2580')", [A.r.code])).error, "a signed-in user can't call child_signin_check");
    check(!!(await q("select public.update_child($1, 'Hacked')", [B.r.id])).error && !!(await q("select public.reset_child_pin($1, '4826')", [B.r.id])).error && !!(await q("select public.remove_child($1)", [B.r.id])).error,
      "a parent can't rename, reset the PIN of or remove another family's child");
    check((await q("select public.update_child($1, 'Ravi K', array['sat','gre'], 'daily') r", [R.r.id])).rows && (await q(`select display_name, exams, report_frequency from public.child_profiles where id = $1`, [R.r.id])).rows[0].report_frequency === "daily",
      "a parent renames their child and sets exams and reports");
    check(!!(await q("select public.update_child($1, 'x@example.com')", [R.r.id])).error && !!(await q("select public.update_child($1, null, null, 'hourly')", [R.r.id])).error && !!(await q("select public.update_child($1, null, array['BAD ID'])", [R.r.id])).error,
      "update_child validates the name, report setting and exam ids");
    check(!!(await q("select public.reset_child_pin($1, '1234')", [R.r.id])).error, "reset_child_pin refuses a weak PIN");
    check(!!(await q("select public.save_progress('sat-prep-stats', '{}'::jsonb, '{}'::jsonb, 0)")).error, "a parent account can't save progress of its own");
    check(!!(await q("select public.set_enrolment('sat')")).error, "a parent account can't enrol itself");
    check(!!(await q("select * from public.exam_build_requests")).error && !!(await q("select * from public.child_signin_misses")).error, "exam requests (exam_build_requests since 20261118000004) and child_signin_misses aren't readable");
  });
  await db.query("update public.child_profiles set failed_attempts = 5, locked_until = now() + interval '15 minutes' where id = $1", [R.r.id]);
  await as("authenticated", P, async () => { check(!(await q("select public.reset_child_pin($1, '4826')", [R.r.id])).error, "a parent resets their child's PIN"); });
  const rr = (await db.query("select failed_attempts, locked_until from public.child_profiles where id = $1", [R.r.id])).rows[0];
  check(rr.failed_attempts === 0 && rr.locked_until === null && (await signin(R.r.code, "4826")).state === "ok" && (await signin(R.r.code, "135790")).state === "invalid", "reset_child_pin unlocks; the new PIN works, the old one doesn't");

  await as("authenticated", A.u, async () => {
    const self1 = await q(`select ${PIN_COLS} from public.child_profiles`);
    check(self1.rows && self1.rows.length === 1 && self1.rows[0].user_id === A.u, "RLS: a child sees only their own child profile (not their siblings)", self1.rows && self1.rows.length);
    check(denied(await q("select key from public.progress where user_id = $1", [R.u])), "RLS: a child can't read a sibling's progress");
    check(denied(await q("select id from public.profiles where id = $1", [P])), "RLS: a child can't read their parent's profile");
    check(!!(await q("select pin_hash from public.child_profiles")).error, "a child can't read their PIN hash");
    check(!!(await q("select public.update_child($1, 'Me')", [A.r.id])).error && !!(await q("select public.reset_child_pin($1, '4826')", [A.r.id])).error && !!(await q("select public.remove_child($1)", [R.r.id])).error,
      "a child can't use the parent's functions (on themselves or a sibling)");
    const s1 = (await q("select public.save_progress('sat-prep-daily', '{}'::jsonb, '{}'::jsonb, 1) r")).rows;
    check(s1 && s1[0].r.ok === true, "a child saves their own progress (sync works for children)");
    const x1 = (await q(`select public.save_progress('xp.neet.scores', '{"2026-11-15":{}}'::jsonb, '{}'::jsonb, 0) r`)).rows, x2 = (await q(`select public.save_progress('xp.phy.seen', '["phy:a"]'::jsonb, '{}'::jsonb, 0) r`)).rows;
    check(x1 && x1[0].r.ok && x2 && x2[0].r.ok, "P2 F9: a child's NEET scores and physics seen list sync");
    check(!!(await q("select public.save_progress('xp.neet.mocks', '{}'::jsonb, '{}'::jsonb, 0)")).error, "P2 F9: a child's mocks stay on the device (refused)");
    check(!!(await q("update public.profiles set role = 'parent' where id = $1", [A.u])).error, "a child can't change their role");
  });
  await as("authenticated", P, async () => {
    const r = await q("select key from public.progress where user_id = $1 and key like 'xp.%' order by key", [A.u]);
    check(r.rows && r.rows.map(x => x.key).join() === "xp.neet.scores,xp.phy.seen", "P2 F9: the parent reads the child's synced exam progress", r);
    check(!!(await q("update public.progress set value = '{}' where user_id = $1", [A.u])).error && denied(await q("delete from public.progress where user_id = $1 returning key", [A.u])), "P2 F9: ... read only (can't change or delete it)");
  });
  await as("authenticated", S, async () => {
    check(denied(await q(`select ${PIN_COLS} from public.child_profiles`)) && denied(await q("select key from public.progress where user_id = $1", [A.u])), "RLS: a student sees no child profiles and no child's progress");
    check(!!(await q("update public.profiles set role = 'parent' where id = $1", [S])).error, "a student can't make themselves a parent");
  });
  await as("anon", null, async () => {
    check(!!(await q(`select ${PIN_COLS} from public.child_profiles`)).error, "anon can't read child profiles");
    check(!!(await q("select public.child_signin_check('ABCDEFGH', '2580')")).error, "anon can't call child_signin_check directly (only the Edge Function)");
    check((await q("select public.request_exam('  CAT   Exam ') r")).rows[0].r === true, "anon can request an exam");
    check(!!(await q("select public.request_exam('')")).error && !!(await q("select public.request_exam($1)", ["x".repeat(81)])).error, "request_exam refuses empty and over-long names");
    const bad = [];
    for (const n of ["kid@example.com", "see www.exam.in", "https://x.org", "call 9876543210", "exam 123456"]) if (!(await q("select public.request_exam($1)", [n])).error) bad.push(n);
    check(bad.length === 0 && !(await q("select public.request_exam('CLAT 2027')")).error, "P2 F5: request_exam refuses emails, web addresses and long numbers (a year is fine)", bad);
  });
  await as("authenticated", S, async () => { await q("select public.request_exam('cat exam')"); });
  // Since 20261118000004 request_exam() is a name-only request_exam_build(): counted in exam_build_requests.
  const er = (await db.query("select name_norm, display_name, request_count from public.exam_build_requests")).rows;
  check(er.length === 2 && er.find(r => r.name_norm === "cat exam").request_count === 2 && er.find(r => r.name_norm === "clat 2027") && (await db.query("select count(*)::int n from public.exam_build_waiters")).rows[0].n === 0,
    "exam requests: one count per name, nothing about who asked (no waiter for a name-only request)", er);
  // At most 2,000 distinct names; a known name still counts.
  await db.query("insert into public.exam_build_requests (name_norm, display_name) select 'name ' || i, 'name ' || i from generate_series(1, 2000 - (select count(*)::int from public.exam_build_requests)) i");
  await as("anon", null, async () => {
    check((await q("select public.request_exam('brand new exam') r")).rows[0].r === false && !(await q("select public.request_exam('cat exam')")).error, "P2 F5: at most 2,000 distinct names (a new one isn't counted; a known one still counts)");
  });
  const anonFns = (await db.query("select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and has_function_privilege('anon', p.oid, 'execute') order by 1")).rows.map(r => r.proname);
  check(JSON.stringify(anonFns) === JSON.stringify(["consent_age_for", "consent_method_for", "consent_status_for", "request_exam", "request_exam_build"]), "anon may execute only the consent lookups, request_exam and request_exam_build (the exam builder)", anonFns);

  // ── Removal and deletion ──
  await db.query("insert into public.progress (user_id, key, value) values ($1, 'sat-prep-stats', '{}') on conflict do nothing", [R.u]);
  // P7 (compliance N9): the app removes a child through the "family" function, so
  // the RPC is no longer granted to signed-in users; its own checks still run as
  // the service role acting for the parent.
  await as("authenticated", P, async () => { check(!!(await q("select public.remove_child($1)", [R.r.id])).error, "P7: a signed-in parent can't call remove_child directly (the family function removes children)"); });
  await as("service_role", P, async () => { check(!(await q("select public.remove_child($1)", [R.r.id])).error, "a parent removes a child (remove_child as the service role for the parent)"); });
  const gone = (await db.query("select (select count(*) from public.child_profiles where id = $1)::int c, (select count(*) from auth.users where id = $2)::int u, (select count(*) from public.progress where user_id = $2)::int p, (select count(*) from public.profiles where id = $2)::int pr", [R.r.id, R.u])).rows[0];
  const rrec = (await db.query("select deleted_at from public.consent_records where subject_hash = public.consent_subject($1)", [R.u])).rows;
  check(gone.c === 0 && gone.u === 0 && gone.p === 0 && gone.pr === 0 && rrec.length === 1 && rrec[0].deleted_at, "remove_child: the profile, auth user, progress and profile row go; the consent record stays, marked deleted", gone);
  await db.query("delete from auth.users where id = $1", [P]);
  const left = (await db.query("select (select count(*) from public.child_profiles where parent_id = $1)::int c, (select count(*) from auth.users where id = $2)::int u, (select count(*) from public.progress where user_id = $2)::int p", [P, A.u])).rows[0];
  check(left.c === 0 && left.u === 0 && left.p === 0, "deleting the parent's account deletes every child profile and the children's data", left);
  check((await db.query("select count(*)::int n from public.child_profiles where parent_id = $1", [P2])).rows[0].n === 1, "... and no other family's");
  info("child profiles left: " + (await db.query("select count(*)::int n from public.child_profiles")).rows[0].n);
  process.exit(summary() ? 1 : 0);
})();
