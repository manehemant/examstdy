#!/usr/bin/env node
/*
 * Tester's Phase 4c SQL security probe: the migrations in PGlite with the same
 * Supabase stand-ins as phase4c-sql-test.js (copied from that file at run
 * time), then student A tries every way we could think of to read or change
 * student B's rows, or to lift their own restrictions.
 *   cd tests && npm i --no-save @electric-sql/pglite && node p4c-sql-attack-test.js
 */
const fs = require("fs");
const path = require("path");
const { check, info, summary, pgliteDir, fileUrl } = require("./lib");
const ROOT = path.resolve(__dirname, "..");
const MIG = path.join(ROOT, "supabase", "migrations");
const PGLITE_DIR = pgliteDir(); // PGLITE_DIR, tests/node_modules or SATPREP_TOOLS
const STUBS = /const STUBS = `([\s\S]*?)`;/.exec(fs.readFileSync(path.join(__dirname, "phase4c-sql-test.js"), "utf8"))[1];

(async () => {
  let PGlite, pgcrypto;
  try {
    ({ PGlite } = await import(fileUrl(path.join(PGLITE_DIR, "dist", "index.js"))));
    ({ pgcrypto } = await import(fileUrl(path.join(PGLITE_DIR, "dist", "contrib", "pgcrypto.js"))));
  } catch (e) {
    console.log("PGlite not found (" + PGLITE_DIR + "). Install it: cd tests && npm i --no-save @electric-sql/pglite");
    process.exit(2);
  }
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(STUBS);
  for (const f of fs.readdirSync(MIG).filter(f => f.endsWith(".sql") && !/_switch_on_/.test(f)).sort()) {
    await db.exec(fs.readFileSync(path.join(MIG, f), "utf8").replace(/create extension if not exists (pg_cron|pg_net)[^;]*;/g, ""));
  }
  // Parent and child accounts and parental consent are what this suite tests: on (tests/lib.js minorAccountsOn).
  await require("./lib").minorAccountsOn(db);
  // Written for the student-consent path: what accounts made before it ended go through (tests/lib.js legacyMinorRules).
  await require("./lib").legacyMinorRules(db);
  const year = new Date().getFullYear();
  const mk = async (email, meta) => (await db.query("insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id", [email, JSON.stringify(meta)])).rows[0].id;
  const A = await mk("a@example.com", { birth_year: year - 30, country: "US" });
  const B = await mk("b@example.com", { birth_year: year - 30, country: "US" });
  const K = await mk("kid@example.com", { birth_year: year - 12, country: "US" }); // pending
  // B's rows (as the service role / Edge Functions would write them).
  await db.query("insert into public.progress (user_id, key, value) values ($1, 'sat-prep-stats', '{\"total\":42}')", [B]);
  await db.query("insert into public.parent_contacts (user_id, email, kind) values ($1, 'bparent@example.com', 'parent')", [B]);
  await db.query("insert into public.consents (user_id, parent_email, token_hash) values ($1, 'bparent@example.com', 'h1')", [B]);
  await db.query("insert into public.report_log (user_id, report_day) values ($1, current_date)", [B]);

  const as = async (role, uid, fn) => {
    await db.exec(`set role ${role}; select set_config('request.jwt.claim.sub', '${uid || ""}', false);`);
    try { return await fn(); } finally { await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false);"); }
  };
  const q = async (sql, params) => { try { return { rows: (await db.query(sql, params)).rows }; } catch (e) { return { error: e.message }; } };
  const denied = (r) => !!r.error || (r.rows && r.rows.length === 0);

  await as("authenticated", A, async () => {
    for (const t of ["profiles", "progress", "parent_contacts", "consents", "report_log"]) {
      const col = t === "profiles" ? "id" : "user_id";
      const r = await q(`select ${col} from public.${t} where ${col} = $1`, [B]);
      check(denied(r), `A can't read B's ${t}`, r);
    }
    check(denied(await q("delete from public.progress where user_id = $1 returning key", [B])), "A can't delete B's progress");
    check(denied(await q("update public.profiles set report_enabled = false, timezone = 'X' where id = $1 returning id", [B])), "A can't update B's profile");
    check(!!(await q("update public.profiles set id = $1 where id = $2", [B, A])).error, "A can't change their profile id");
    check(!!(await q("update public.progress set value = '{}' where user_id = $1", [B])).error, "A can't update progress rows directly");
    check(!!(await q("insert into public.progress (user_id, key, value) values ($1, 'sat-prep-x', '1')", [B])).error, "A can't insert into B's progress");
    check(!!(await q("insert into public.parent_contacts (user_id, email) values ($1, 'x@example.com')", [A])).error, "A can't add contacts directly");
    check(!!(await q("update public.parent_contacts set confirmed_at = now()")).error, "A can't confirm contacts directly");
    check(!!(await q("insert into public.consents (user_id, parent_email, token_hash) values ($1, 'x@example.com', 'h')", [A])).error, "A can't create consent rows");
    check(!!(await q("update public.consents set confirmed_at = now()")).error, "A can't confirm consent rows");
    check(!!(await q("insert into public.report_log (user_id, report_day) values ($1, current_date)", [B])).error, "A can't write report_log");
    const all = await q("select * from public.parent_contacts");
    check(!all.error && !(all.rows || []).some(r => Object.keys(r).some(k => /token/.test(k))), "contacts hold no token columns at all (H1: links live in link_tokens)", all.error);
    check(!!(await q("select token_hash from public.consents")).error, "consent token hashes hidden");
    check(!!(await q("select public.can_sync($1)", [B])).error, "A can't call can_sync()");
    check(!!(await q("select public.run_retention()")).error, "A can't call run_retention()");
    check(!!(await q("truncate public.progress")).error, "A can't truncate progress");
    check(!!(await q("insert into public.consent_ages values ('US', 10, 'x') on conflict (country) do update set age = 10")).error, "A can't change consent ages");
    check(!!(await q("alter table public.progress disable row level security")).error, "A can't disable RLS");
    const sp = await q("select public.save_progress('sat-prep-stats', '{\"total\":1}'::jsonb, '{}'::jsonb, 1) as r");
    check(sp.rows && sp.rows[0].r.ok === false && sp.rows[0].r.row === null, "save_progress at B's rev only touches A's own key (A has none)", sp);
    // Abuse limits: many keys, big meta.
    let made = 0;
    let lastErr = null;
    for (let i = 0; i < 200; i++) { const r = await q(`select public.save_progress('sat-prep-junk-${i}', '1'::jsonb, '{}'::jsonb, 0) as r`); if (r.rows && r.rows[0].r.ok) made++; else lastErr = r.error || lastErr; }
    info("junk keys created: " + made + (lastErr ? " (" + lastErr + ")" : ""));
    check(made <= 200, "a student can't create more than 200 progress keys (E1.7: was 64)", { created: made });
    const bigMeta = await q("select public.save_progress('sat-prep-bigmeta', '1'::jsonb, jsonb_build_object('x', repeat('a', 5000000)), 0) as r");
    check(!!bigMeta.error || bigMeta.rows[0].r.ok === false, "progress meta has a size limit (value does: 2 MB)", bigMeta.error || "accepted a 5 MB meta");
    // Retest 1: the value cap uses pg_column_size(), which can be the compressed
    // size. A highly compressible value well over 2 MB must still be refused.
    for (const mb of [3, 50]) {
      const big = await q(`select public.save_progress('sat-prep-junk-0', jsonb_build_object('x', repeat('a', ${mb * 1000000})), '{}'::jsonb, 1) as r`);
      check(!!big.error || big.rows[0].r.ok === false, `progress value cap holds for a compressible ${mb} MB value`, big.error ? "refused: " + big.error.slice(0, 80) : "accepted");
      info(`compressible ${mb} MB: ` + (big.error ? big.error.slice(0, 100) : JSON.stringify(big.rows[0].r).slice(0, 100)));
    }
  });
  // Fix round 2: consent records, parent approval, card consent, Google profile data.
  const P = await mk("pkid@example.com", { birth_year: year - 11, country: "US" }); // consented, sharing off
  const pc = (await db.query("insert into public.consents (user_id, parent_email, token_hash, method) values ($1, 'pmum@example.com', 'hp', 'card') returning id", [P])).rows[0].id;
  await db.query("select public.confirm_consent($1, 'card', '2026-10-a', false)", [pc]);
  await db.query("insert into public.parent_contacts (user_id, email, kind, approval) values ($1, 'req@example.com', 'contact', 'requested')", [P]);
  await as("authenticated", P, async () => {
    check(!!(await q("update public.parent_contacts set approval = 'approved' where approval = 'requested'")).error, "a student can't approve their own contact request");
    check(!!(await q("update public.profiles set share_allowed = true where id = $1", [P])).error, "a student can't switch on sharing (only the parent's consent page can)");
    check(!!(await q("update public.profiles set consent_method = 'card' where id = $1", [P])).error, "a student can't set the consent method");
    check(denied(await q("delete from public.parent_contacts where kind = 'parent' returning id")), "a student can't delete the consenting parent");
    check(!!(await q("select token_hash from public.link_tokens")).error, "emailed link hashes hidden (link_tokens)");
    check(!!(await q("insert into public.link_tokens (token_hash, kind, purpose, contact_id, expires_at) values (repeat('a', 64), 'session', 'manage', null, now() + interval '1 day')")).error, "a student can't forge a page session");
    check(!!(await q("select public.open_link(repeat('a', 48), 'manage')")).error && !!(await q("select public.link_session(repeat('a', 48), array['manage'])")).error && !!(await q("select public.link_state(repeat('a', 48), 'manage')")).error, "a student can't call open_link, link_state or link_session");
    check(!!(await q("select * from public.consent_records")).error, "a student can't read consent_records");
    check(!!(await q("insert into public.consent_records (subject_hash, method, notice_version) values ('x', 'card', 'v')")).error, "a student can't forge a consent record");
    check(!!(await q("select public.confirm_consent($1, 'card', 'v', true)", [pc])).error, "a student can't call confirm_consent (would confirm themselves)");
    check(!!(await q("select public.record_consent_withdrawn($1)", [P])).error, "a student can't call record_consent_withdrawn");
    check(!!(await q("update auth.users set raw_user_meta_data = '{}'::jsonb where id = $1", [P])).error, "a student can't write auth.users");
  });
  await as("authenticated", A, async () => {
    check(!!(await q("select public.confirm_consent($1, 'card', 'v', true)", [pc])).error, "A can't confirm another student's consent");
    check(denied(await q("select id from public.parent_contacts where user_id = $1", [P])), "A can't see P's contacts or requests");
  });
  await as("anon", null, async () => {
    check(!!(await q("select 1 from public.consent_records")).error || (await q("select 1 from public.consent_records")).rows.length === 0, "anon can't read consent_records");
    check(!!(await q("select public.confirm_consent($1, 'card', 'v', true)", [pc])).error, "anon can't call confirm_consent");
  });
  // Even the service role (an Edge Function bug) can't drop the parent.
  await db.exec("set role service_role");
  check(!!(await q("delete from public.parent_contacts where user_id = $1 and kind = 'parent'", [P])).error, "service role: deleting the parent contact refused");
  await db.exec("reset role");
  // A deleted account leaves only its pseudonymous consent record.
  await db.query("delete from auth.users where id = $1", [P]);
  const recP = (await db.query("select * from public.consent_records where subject_hash = public.consent_subject($1)", [P])).rows;
  check(recP.length === 1 && recP[0].deleted_at && !JSON.stringify(recP[0]).includes("@"), "deleting the account keeps one pseudonymous consent record", recP);
  // Google profile fields can't be smuggled in under other casing or nesting.
  const G = await mk("gx@example.com", { Name: "X", PICTURE: "p", full_name: "N", birth_year: { picture: "nested" }, country: "US" });
  const gm = (await db.query("select raw_user_meta_data m from auth.users where id = $1", [G])).rows[0].m;
  check(!("Name" in gm) && !("PICTURE" in gm) && !("full_name" in gm), "metadata strip is an allowlist (unknown keys and other casings dropped)", gm);
  check((await db.query("select birth_year from public.profiles where id = $1", [G])).rows[0].birth_year === null, "a non-number birth_year (with a nested picture) isn't trusted", gm);

  const bStats = (await db.query("select value from public.progress where user_id = $1 and key = 'sat-prep-stats'", [B])).rows[0].value;
  check(bStats.total === 42, "B's progress untouched after A's attempts", bStats);

  await as("authenticated", K, async () => {
    check(!!(await q("select public.save_progress('sat-prep-stats', '{}'::jsonb, '{}'::jsonb, 0)")).error, "pending student: save_progress refused");
    check(!!(await q("select public.complete_profile($1, 'US', 9, null, null)", [year - 30])).error, "pending student can't re-enter an adult birth year");
    check(!!(await q("update public.profiles set consent_status = 'confirmed' where id = $1", [K])).error, "pending student can't confirm themselves");
  });
  await as("anon", null, async () => {
    for (const t of ["profiles", "progress", "parent_contacts", "consents", "report_log"]) check(!!(await q(`select 1 from public.${t}`)).error || (await q(`select 1 from public.${t}`)).rows.length === 0, `anon can't read ${t}`);
    check(!!(await q("select public.save_progress('sat-prep-stats', '{}'::jsonb, '{}'::jsonb, 0)")).error, "anon can't call save_progress");
    check(!!(await q("select public.complete_profile(1990, 'US', 9, null, null)")).error, "anon can't call complete_profile");
  });
  // ── E1.7: packs, banks, enrolments, entitlements, pattern keys ──
  await db.query("insert into public.enrolments (user_id, pack_id, variant) values ($1, 'sat', 'psat89')", [B]);
  await db.query("insert into public.entitlements (user_id, pack_id, plan, source) values ($1, 'sat', 'family-plus', 'stripe')", [B]);
  await db.query("insert into public.packs (id, status) values ('secret-pack', 'hidden')");
  await as("authenticated", A, async () => {
    check(denied(await q("select * from public.enrolments where user_id = $1", [B])), "E1.7: A can't read B's enrolments");
    check(denied(await q("delete from public.enrolments where user_id = $1 returning pack_id", [B])), "E1.7: A can't delete B's enrolments");
    check(!!(await q("update public.enrolments set variant = 'sat' where user_id = $1", [B])).error, "E1.7: A can't update enrolments directly");
    check(!!(await q("insert into public.enrolments (user_id, pack_id) values ($1, 'sat')", [B])).error && !!(await q("insert into public.enrolments (user_id, pack_id) values ($1, 'sat')", [A])).error, "E1.7: A can't insert enrolments directly (for B or themselves)");
    const r = (await q("select public.set_enrolment('sat', 'sat') r")).rows;
    check(r && r[0].r.enrolments.length === 1 && r[0].r.enrolments[0].variant === "sat", "E1.7: set_enrolment writes A's own row", r);
    check(!!(await q("select public.set_enrolment('secret-pack')")).error && !!(await q("select public.set_enrolment('nope')")).error && !!(await q("select public.set_enrolment('pf')")).error, "E1.7: A can't enrol in hidden or unknown packs");
    check(!!(await q("select public.set_enrolment('sat', repeat('a', 5000))")).error && !!(await q("select public.set_enrolment('sat', null, null, null, 1e12)")).error, "E1.7: oversized enrolment values refused");
    // P7 (20261117000001_payments.sql): a student reads their own entitlements, never another's.
    check(denied(await q("select * from public.entitlements where user_id = $1", [B])) && !!(await q("insert into public.entitlements (user_id, plan, source) values ($1, 'free-forever', 'grant')", [A])).error, "E1.7/P7: A can't read B's entitlements or grant any");
    check(!!(await q("update public.packs set status = 'live' where id = 'secret-pack'")).error && !!(await q("insert into public.packs (id, status) values ('evil', 'live')")).error && !!(await q("insert into public.banks (id) values ('evil')")).error, "E1.7: A can't change the catalogue (packs, banks)");
    check((await q("select id from public.packs where id = 'secret-pack'")).rows.length === 0, "E1.7: hidden packs stay hidden from students");
    check(!!(await q("update public.profiles set active_pack = 'secret-pack' where id = $1", [A])).error, "E1.7: A can't point active_pack at a pack directly");
    check(!!(await q("select public.progress_key_ok('xp.sat.profile')")).error && !!(await q("select public.progress_key_shape_ok('xp.sat.profile')")).error, "E1.7: A can't call the key functions directly");
    // A hidden pack is in the catalogue (staff test it), so its keys are storable; the 200-key cap bounds that.
    const hid = await q("select public.save_progress('xp.secret-pack.profile', '1'::jsonb, '{}'::jsonb, 0) r");
    check(hid.rows && hid.rows[0].r.ok === true, "E1.7: a hidden pack's keys are storable (scope present in packs, as specified)", hid);
    for (const k of ["xp.nope.scores", "xp.pf.schema", "xp.sat.seen", "xp.sat-r.profile", "xp." + "a".repeat(5000) + ".seen", "xp.sat.profile\nx", "xp.SAT.profile", "sat-prep-" + "x".repeat(10000)]) {
      const sp = await q("select public.save_progress($1, '1'::jsonb, '{}'::jsonb, 0) r", [k]);
      check(!!sp.error && /invalid key/.test(sp.error), "E1.7: save_progress refuses " + JSON.stringify(k.length > 40 ? k.slice(0, 30) + "…(" + k.length + ")" : k), sp);
    }
    let made = 0;
    for (let i = 0; i < 30; i++) { const r = await q(`select public.save_progress('xp.junk${i}.scores', '1'::jsonb, '{}'::jsonb, 0) r`); if (r.rows && r.rows[0].r.ok) made++; }
    check(made === 0, "E1.7: invented pack names can't be used to create keys", { created: made });
  });
  check((await db.query("select variant from public.enrolments where user_id = $1", [B])).rows[0].variant === "psat89", "E1.7: B's enrolment untouched after A's attempts");
  await as("authenticated", K, async () => {
    check(!!(await q("select public.set_enrolment('sat')")).error, "E1.7: a pending student can't enrol");
    check(!!(await q("select public.save_progress('xp.sat-r.seen', '{}'::jsonb, '{}'::jsonb, 0)")).error, "E1.7: a pending student can't save pattern keys either");
  });
  await as("anon", null, async () => {
    check(!!(await q("select public.my_enrolments()")).error && !!(await q("select public.set_enrolment('sat')")).error, "E1.7: anon can't call my_enrolments or set_enrolment");
    for (const t of ["enrolments", "entitlements"]) check(!!(await q(`select 1 from public.${t}`)).error || (await q(`select 1 from public.${t}`)).rows.length === 0, `E1.7: anon can't read ${t}`);
    { const ids = (await q("select id from public.packs order by id")).rows.map(r => r.id); check(ids.includes("sat") && ids.includes("neet") && !ids.includes("gre") && !ids.includes("hidden-pack"), "E1.7 + P2 F9: anon sees only offered packs (the hidden GRE isn't listed)", ids); }
  });
  await db.query("delete from auth.users where id = $1", [B]);
  check((await db.query("select (select count(*) from public.enrolments where user_id = $1)::int + (select count(*) from public.entitlements where user_id = $1)::int n", [B])).rows[0].n === 0, "E1.7: deleting B deletes B's enrolments and entitlements");
  info("functions anon may execute: " + JSON.stringify((await db.query("select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and has_function_privilege('anon', p.oid, 'execute') order by 1")).rows.map(r => r.proname)));
  const authFns = (await db.query("select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and has_function_privilege('authenticated', p.oid, 'execute') order by 1")).rows.map(r => r.proname);
  info("functions authenticated may execute: " + JSON.stringify(authFns));
  // P3 (family accounts): the parent's three child functions (each checks the child is theirs) and request_exam (also anon; no personal data).
  // P8: the content-report admin functions (each refuses anyone without the admin role; tests/content-reports-sql-test.js).
  // The admin dashboard: its stats and cost-ledger functions (each refuses anyone without the admin role; tests/site-stats-test.js).
  // M0: admin_acquisition_stats (admin role only) and admin_session_ok (yes or no about the caller); tests/acquisition-test.js.
  // Content agents: the Approvals tab's batch functions (each through admin_require; tests/content-agents-sql-test.js).
  // The Deploys tab: admin_list_ops_issues, admin_resolve_ops_issue (each through admin_require; tests/ops-issues-sql-test.js).
  // The landing funnel: admin_landing_funnel (admin_require; checked below and in tests/landing-funnel-sql-test.js).
  check(JSON.stringify(authFns) === JSON.stringify(["admin_account_stats", "admin_acquisition_stats", "admin_add_cost", "admin_add_team_account", "admin_content_reports", "admin_content_stats", "admin_cost_gst_base", "admin_decide_batch", "admin_delete_cost", "admin_get_batch", "admin_landing_funnel", "admin_learning_stats", "admin_list_batches", "admin_list_ops_issues", "admin_list_team_accounts", "admin_money_stats", "admin_remove_team_account", "admin_resolve_ops_issue", "admin_session_ok", "admin_set_report_status", "admin_traffic_days", "admin_traffic_stats", "check_child_pin", "check_parent_pin", "child_save_progress", "child_submit_report", "complete_profile", "consent_age_for", "consent_method_for", "consent_status_for", "family_session_state", "is_content_admin", "lock_family_session", "my_enrolments", "my_exam_requests", "my_is_team", "parent_pin_set", "parent_unlocked", "request_exam", "request_exam_build", "reset_child_pin", "save_progress", "session_child", "set_enrolment", "set_parent_pin", "stop_exam_request", "update_child", "update_my_birth_year"]), "signed-in users can execute only the 47 app functions (family picker: check_child_pin, check_parent_pin, child_save_progress, child_submit_report, family_session_state, lock_family_session, parent_pin_set, parent_unlocked, session_child, set_parent_pin, each about the caller's own family and session; content agents, admin only: admin_list_batches, admin_get_batch, admin_decide_batch; team accounts: admin_list_team_accounts, admin_add_team_account, admin_remove_team_account, my_is_team; exam builder: my_exam_requests, request_exam_build, stop_exam_request) (E1.7: my_enrolments, set_enrolment; P3: request_exam, reset_child_pin, update_child; P8: is_content_admin, admin_content_reports, admin_set_report_status; the admin dashboard: admin_traffic_stats, admin_learning_stats, admin_account_stats, admin_content_stats, admin_money_stats, admin_add_cost, admin_delete_cost; P7: remove_child is no longer one, the family function removes children; the Deploys tab: admin_list_ops_issues, admin_resolve_ops_issue; the birth-year edit: update_my_birth_year; the dashboard days: admin_traffic_days; its GST base: admin_cost_gst_base; the landing funnel: admin_landing_funnel)", authFns);
  // The landing funnel (20261210000001_landing_funnel.sql): executable by authenticated, but admin-gated
  // (admin_require): a signed-in student gets not_admin, anon has no execute.
  const lfStudent = await as("authenticated", A, async () => { try { await db.query("select public.admin_landing_funnel(current_date, current_date, false, null) r"); return "ran"; } catch (e) { return e.message; } });
  const lfAnon = await as("anon", null, async () => { try { await db.query("select public.admin_landing_funnel(current_date, current_date, false, null) r"); return "ran"; } catch (e) { return e.message; } });
  check(/not_admin/.test(lfStudent) && /permission denied/.test(lfAnon), "admin_landing_funnel: a signed-in student gets not_admin; anon has no execute", { lfStudent, lfAnon });
  process.exit(summary() ? 1 : 0);
})();
