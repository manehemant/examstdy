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
  for (const f of fs.readdirSync(MIG).filter(f => f.endsWith(".sql")).sort()) {
    await db.exec(fs.readFileSync(path.join(MIG, f), "utf8").replace(/create extension if not exists (pg_cron|pg_net)[^;]*;/g, ""));
  }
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
    check(made <= 64, "a student can't create more than 64 progress keys", { created: made });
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
  info("functions anon may execute: " + JSON.stringify((await db.query("select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and has_function_privilege('anon', p.oid, 'execute') order by 1")).rows.map(r => r.proname)));
  const authFns = (await db.query("select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and has_function_privilege('authenticated', p.oid, 'execute') order by 1")).rows.map(r => r.proname);
  info("functions authenticated may execute: " + JSON.stringify(authFns));
  check(JSON.stringify(authFns) === JSON.stringify(["complete_profile", "consent_age_for", "consent_method_for", "consent_status_for", "save_progress"]), "signed-in students can execute only the five app functions", authFns);
  process.exit(summary() ? 1 : 0);
})();
