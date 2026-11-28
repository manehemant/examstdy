#!/usr/bin/env node
/*
 * Platform P8: "Report a problem" on the server. Runs every Supabase migration
 * in PGlite with phase4c-sql-test.js's stand-ins for Supabase (auth schema,
 * roles, Vault, pg_cron, pg_net), then checks content_reports and staff
 * (supabase/migrations/20261116000002_content_reports.sql):
 *   - a signed-in student inserts their own reports and reads none back;
 *     never as someone else, never with a status, never while consent is
 *     pending; anon can't insert or read;
 *   - the table's checks: reason, comment length (500), item ID, rev, pack,
 *     app version;
 *   - limits: 3 a day for one item, 20 a day per account;
 *   - the admin role (public.staff, written by the service role only): reads
 *     every report but never user_id, lists them grouped by item and triages
 *     them (open, triaged, fixed); anyone else gets not_admin and no rows;
 *   - deleting the account deletes its reports; retention; the cron job.
 *
 * Needs PGlite: cd tests && npm i --no-save @electric-sql/pglite
 * (or PGLITE_DIR / SATPREP_TOOLS, as tests/lib.js resolves it).
 */
const fs = require("fs");
const path = require("path");
const { check, info, summary, pgliteDir, fileUrl } = require("./lib");

const ROOT = path.resolve(__dirname, "..");
const MIG = path.join(ROOT, "supabase", "migrations");
const STUBS = /const STUBS = `([\s\S]*?)`;/.exec(fs.readFileSync(path.join(__dirname, "phase4c-sql-test.js"), "utf8"))[1];

(async () => {
  let PGlite, pgcrypto;
  try {
    const dir = pgliteDir();
    ({ PGlite } = await import(fileUrl(path.join(dir, "dist", "index.js"))));
    ({ pgcrypto } = await import(fileUrl(path.join(dir, "dist", "contrib", "pgcrypto.js"))));
  } catch (e) {
    console.log("PGlite not found. Install it: cd tests && npm i --no-save @electric-sql/pglite");
    process.exit(2);
  }
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(STUBS);
  const files = fs.readdirSync(MIG).filter(f => f.endsWith(".sql") && !/_switch_on_/.test(f)).sort();
  check(files.includes("20261116000002_content_reports.sql"), "the content_reports migration is there", files);
  for (const f of files) {
    const sql = fs.readFileSync(path.join(MIG, f), "utf8").replace(/create extension if not exists (pg_cron|pg_net)[^;]*;/g, "");
    try { await db.exec(sql); } catch (e) { check(false, "migration runs: " + f, e.message); process.exit(summary() ? 1 : 0); }
  }
  check(true, "all " + files.length + " migrations run");
  // Parent and child accounts and parental consent are what this suite tests: on (tests/lib.js minorAccountsOn).
  await require("./lib").minorAccountsOn(db);
  // Written for the student-consent path: what accounts made before it ended go through (tests/lib.js legacyMinorRules).
  await require("./lib").legacyMinorRules(db);

  const year = new Date().getFullYear();
  const mkUser = async (email, meta) => (await db.query("insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id", [email, JSON.stringify(meta)])).rows[0].id;
  const A = await mkUser("a@example.com", { birth_year: year - 30, country: "US", grade: 9 });
  const B = await mkUser("b@example.com", { birth_year: year - 25, country: "US" });
  const KID = await mkUser("kid@example.com", { birth_year: year - 15, country: "IN", grade: 9 });   // consent pending
  const OWNER = await mkUser("owner@example.com", { birth_year: year - 40, country: "IN" });
  await db.query("insert into public.staff (user_id) values ($1)", [OWNER]);

  const as = async (role, uid, fn) => {
    await db.exec(`set role ${role}; select set_config('request.jwt.claim.sub', '${uid || ""}', false);`);
    try { return await fn(); } finally { await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false);"); }
  };
  const q = async (sql, params) => { try { return { rows: (await db.query(sql, params)).rows }; } catch (e) { return { error: e.message }; } };
  const ins = (item, extra) => {
    const r = Object.assign({ item_id: item, item_rev: 1, pack: "neet", reason: "wrong-answer", comment: "", app_version: "web-31" }, extra || {});
    const cols = Object.keys(r);
    return q(`insert into public.content_reports (${cols.join(", ")}) values (${cols.map((_, i) => "$" + (i + 1)).join(", ")})`, cols.map(c => r[c]));
  };

  // ── A student ──
  await as("authenticated", A, async () => {
    const ok = await ins("phy:f9jlscq05h", { comment: "  Option B is also right.  " });
    check(!ok.error, "a signed-in student inserts a report (item, rev, pack, reason, comment, app version)", ok.error);
    const read = await q("select * from public.content_reports");
    check(!!read.error || read.rows.length === 0, "the student can't read reports back, not even their own", read.rows || read.error);
    const cols = await q("select id, item_id, status from public.content_reports");
    check(!cols.error && cols.rows.length === 0, "selecting the readable columns gives no rows (RLS: admin only)", cols);
    check(!!(await ins("phy:x1", { user_id: B })).error, "a student can't insert as someone else (no grant on user_id)");
    check(!!(await ins("phy:x1", { status: "fixed" })).error, "a student can't set a report's status");
    check(!!(await ins("phy:x1", { created_at: "2020-01-01T00:00:00Z" })).error, "a student can't set a report's date");
    const bad = {
      "an unknown reason": { reason: "spam" }, "a comment over 500 characters": { comment: "x".repeat(501) }, "a bad item ID": { item_id: "Bad ID!" },
      "rev 0": { item_rev: 0 }, "a bad pack": { pack: "NEET" }, "a bad app version": { app_version: "web 31; drop" },
    };
    for (const [what, extra] of Object.entries(bad)) check(!!(await ins(extra.item_id || "phy:bad1", extra)).error, "the table refuses " + what);
    check(!(await ins("phy:x500", { comment: "y".repeat(500) })).error, "a 500-character comment is accepted");
    const upd = await q("update public.content_reports set status = 'fixed' returning id");
    check(!!upd.error || upd.rows.length === 0, "a student can't triage (no row is theirs to update)", upd);
    check(!!(await q("delete from public.content_reports")).error, "a student can't delete reports");
    check((await q("select public.is_content_admin() a")).rows[0].a === false, "is_content_admin(): false for a student");
    const list = await q("select public.admin_content_reports()");
    check(!!list.error && /not_admin/.test(list.error), "admin_content_reports(): refused for a student (not_admin)", list);
    const tri = await q("select public.admin_set_report_status('phy:f9jlscq05h', 'fixed')");
    check(!!tri.error && /not_admin/.test(tri.error), "admin_set_report_status(): refused for a student", tri);
    check(!!(await q("select * from public.staff")).error, "a student can't read staff");
    check(!!(await q(`insert into public.staff (user_id) values ('${A}')`)).error, "a student can't make themselves admin");
    check(!!(await q("select public.purge_content_reports()")).error, "a student can't run retention");
  });
  const stored = (await db.query("select * from public.content_reports where item_id = 'phy:f9jlscq05h'")).rows[0];
  check(stored && stored.user_id === A && stored.status === "open" && stored.comment === "Option B is also right." && stored.item_rev === 1 && stored.pack === "neet" && stored.app_version === "web-31" && stored.created_at,
    "stored with the user's id (server side), status open, the comment trimmed, rev, pack, app version and date", stored);

  // ── Limits ──
  await as("authenticated", A, async () => {
    const r2 = await ins("phy:f9jlscq05h", { reason: "typo" });
    const r3 = await ins("phy:f9jlscq05h", { reason: "unclear" });
    const r4 = await ins("phy:f9jlscq05h", { reason: "other" });
    check(!r2.error && !r3.error && !!r4.error && /rate_limited/.test(r4.error) && /item/.test(r4.error), "limit: 3 reports a day for one item (the 4th is rate_limited)", [r2.error, r3.error, r4.error]);
  });
  const n = (await db.query("select count(*)::int n from public.content_reports where user_id = $1", [A])).rows[0].n;
  await as("authenticated", A, async () => {
    const results = [];
    for (let i = 0; i < 20; i++) results.push(await ins("chem:k" + i));
    const firstFail = results.findIndex(r => r.error);
    info("A's reports before the loop: " + n + "; the loop's first refusal at " + firstFail);
    check(firstFail === 20 - n && results.slice(firstFail).every(r => /rate_limited/.test(r.error)), "limit: 20 reports a day per account", { n, firstFail, err: results[firstFail] && results[firstFail].error });
  });
  // Yesterday's reports don't count.
  await db.query("update public.content_reports set created_at = now() - interval '25 hours' where user_id = $1", [A]);
  await as("authenticated", A, async () => check(!(await ins("phy:f9jlscq05h", { reason: "other" })).error, "limit: reports older than a day don't count"));

  // ── Consent pending, anon ──
  await as("authenticated", KID, async () => {
    const r = await ins("bio:a1");
    check(!!r.error && /consent_required/.test(r.error), "a student waiting for a parent can't send reports (consent_required)", r.error);
  });
  await as("anon", null, async () => {
    check(!!(await ins("bio:a2")).error, "anon can't insert reports");
    const r = await q("select * from public.content_reports");
    check(!!r.error || r.rows.length === 0, "anon can't read reports");
    check(!!(await q("select public.admin_content_reports()")).error && !!(await q("select public.is_content_admin()")).error, "anon can't call the admin functions");
  });
  await as("authenticated", B, async () => { await ins("phy:f9jlscq05h", { reason: "explanation", item_rev: 2, pack: "jee-main", comment: "Step 2 drops a sign." }); });

  // ── The admin role ──
  await as("authenticated", OWNER, async () => {
    check((await q("select public.is_content_admin() a")).rows[0].a === true, "is_content_admin(): true for the owner (public.staff)");
    const all = await q("select id, item_id, reason, status from public.content_reports");
    check(!all.error && all.rows.length === (await db.query("select count(*)::int n from public.content_reports").catch(() => ({ rows: [{ n: -1 }] }))).rows[0].n, "the admin reads every report", all.error || all.rows.length);
    const uid = await q("select user_id from public.content_reports");
    check(!!uid.error, "the admin can't read who sent a report (no grant on user_id)", uid);
    const star = await q("select * from public.content_reports");
    check(!!star.error, "select * is refused too (user_id isn't readable)");
    const list = (await q("select public.admin_content_reports() r")).rows[0].r;
    const g = list.find(x => x.item_id === "phy:f9jlscq05h");
    check(Array.isArray(list) && g && g.count === 5 && g.open === 5 && g.status === "open" && g.reasons["wrong-answer"] === 1 && g.reasons.explanation === 1 &&
      JSON.stringify(g.packs) === '["jee-main","neet"]' && JSON.stringify(g.revs) === "[1,2]" && g.comments.length === 2 && g.comments[0].comment === "Step 2 drops a sign." && !JSON.stringify(list).includes(A),
      "admin_content_reports(): grouped by item with counts, reasons, packs, revs and comments (newest first), and no user ids", g);
    const n = (await q("select public.admin_set_report_status('phy:f9jlscq05h', 'triaged') n")).rows[0].n;
    check(n === 5, "admin_set_report_status(): triages every report of the item", n);
    const g2 = (await q("select public.admin_content_reports() r")).rows[0].r.find(x => x.item_id === "phy:f9jlscq05h");
    check(g2.status === "triaged" && g2.triaged === 5 && g2.open === 0, "the item now shows triaged", g2);
    check((await q("select public.admin_set_report_status('phy:f9jlscq05h', 'fixed') n")).rows[0].n === 5 &&
      (await q("select public.admin_content_reports() r")).rows[0].r.find(x => x.item_id === "phy:f9jlscq05h").status === "fixed", "and then fixed");
    check(!!(await q("select public.admin_set_report_status('phy:f9jlscq05h', 'deleted')")).error, "an unknown status is refused");
    check(!!(await q("update public.content_reports set comment = 'x'")).error, "the admin can change only the status");
    check(!!(await q("delete from public.content_reports")).error, "the admin can't delete reports (retention does)");
  });
  const after = (await db.query("select status, status_at from public.content_reports where item_id = 'phy:f9jlscq05h'")).rows;
  check(after.every(r => r.status === "fixed" && r.status_at), "status and status_at stored", after);

  // ── Retention, account deletion, cron ──
  await db.query("update public.content_reports set status_at = now() - interval '91 days' where item_id = 'phy:f9jlscq05h'");
  await db.query("update public.content_reports set created_at = now() - interval '13 months' where item_id = 'chem:k0'");
  const purge = (await db.query("select public.purge_content_reports() r")).rows[0].r;
  check(purge.fixed === 5 && purge.expired >= 1 && (await db.query("select count(*)::int n from public.content_reports where item_id in ('phy:f9jlscq05h', 'chem:k0')")).rows[0].n === 0,
    "retention: fixed reports go 90 days after the fix, every report after 12 months", purge);
  const before = (await db.query("select count(*)::int n from public.content_reports where user_id = $1", [A])).rows[0].n;
  await db.query("delete from auth.users where id = $1", [A]);
  check(before > 0 && (await db.query("select count(*)::int n from public.content_reports where user_id = $1", [A])).rows[0].n === 0, "deleting the account deletes its reports", before);
  await db.query("delete from auth.users where id = $1", [OWNER]);
  check((await db.query("select count(*)::int n from public.staff")).rows[0].n === 0, "deleting the owner's account removes the admin role");
  check((await db.query("select schedule, command from cron.jobs where name = 'satprep-content-reports-retention'")).rows.some(r => /purge_content_reports/.test(r.command)), "retention runs daily (cron)");
  const anonFns = (await db.query("select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and has_function_privilege('anon', p.oid, 'execute') and p.proname in ('is_content_admin', 'admin_content_reports', 'admin_set_report_status', 'purge_content_reports', 'content_report_limit')")).rows;
  check(anonFns.length === 0, "anon can execute none of the report functions", anonFns);
  process.exit(summary() ? 1 : 0);
})();
