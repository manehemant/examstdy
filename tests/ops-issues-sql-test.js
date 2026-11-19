#!/usr/bin/env node
/*
 * The Deploys tab's review queue (20261201000001_ops_issues.sql) in PGlite,
 * with the Supabase stand-ins of phase4c-sql-test.js, in the style of
 * content-agents-sql-test.js:
 *   - access: anon and a signed-in non-admin read nothing and write nothing;
 *     staff read through the policy; nobody but the service role files
 *     (ops_issue_file); the admin_* functions refuse anon, a non-admin and,
 *     with two-step sign-in set up, an aal1 session;
 *   - filing: every field validated (kind, title, release, commit, sizes,
 *     options), markup kept as text, the same open issue returns its id, the
 *     rate limit (20 an hour);
 *   - deciding: resolve or dismiss once, with a note (2000 characters), by
 *     the admin; open issues first, oldest first; retention and the cron job.
 *   node tests/ops-issues-sql-test.js   (PGlite: PGLITE_DIR, tests/node_modules or SATPREP_TOOLS)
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
  await db.exec("alter table auth.users add column raw_app_meta_data jsonb default '{}'::jsonb");
  const files = fs.readdirSync(MIG).filter(f => f.endsWith(".sql") && !/_switch_on_/.test(f)).sort();
  for (const f of files) {
    try { await db.exec(fs.readFileSync(path.join(MIG, f), "utf8").replace(/create extension if not exists (pg_cron|pg_net)[^;]*;/g, "")); }
    catch (e) { check(false, "migration runs: " + f, e.message); process.exit(summary() ? 1 : 0); }
  }
  check(files[files.length - 1] === "20261201000001_ops_issues.sql", "every migration runs, the ops issues' last", files.slice(-2));

  const Y = new Date().getFullYear();
  const q = async (sql, params) => { try { return { rows: (await db.query(sql, params)).rows }; } catch (e) { return { error: e.message }; } };
  const one = async (sql, params) => (await db.query(sql, params)).rows[0];
  const as = async (role, uid, fn) => {
    await db.exec(`set role ${role}; select set_config('request.jwt.claim.sub', '${uid || ""}', false);`);
    try { return await fn(); } finally { await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false);"); }
  };
  const mk = async (email) => (await db.query("insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id", [email, JSON.stringify({ birth_year: Y - 30, country: "IN" })])).rows[0].id;
  const ADMIN = await mk("owner@example.com");
  const STUDENT = await mk("student@example.com");
  await db.query("insert into public.staff (user_id) values ($1)", [ADMIN]);
  const adm = (sql, params) => as("authenticated", ADMIN, () => q(sql, params));
  const stu = (sql, params) => as("authenticated", STUDENT, () => q(sql, params));
  const svc = (sql, params) => as("service_role", null, () => q(sql, params));
  const anon = (sql, params) => as("anon", null, () => q(sql, params));
  const file = (p) => svc("select public.ops_issue_file($1::jsonb) r", [JSON.stringify(p)]);

  // ── Filing (service role) ──
  const BODY = "## Blocked\n\nTester FAIL on `p2-release`.\n<script>alert(1)</script> <img src=x onerror=alert(2)>";
  const f1 = await file({ kind: "deploy-blocked", release: "minors-launch", commit: "71FF29E", title: "  Tester FAIL:\n adults-first  ", body_md: BODY,
    options: ["Fix and re-run", "Ship without the parent switch"], recommendation: "Fix and re-run." });
  check(f1.rows && f1.rows[0].r.id > 0 && f1.rows[0].r.duplicate === false, "the service role files an issue", f1);
  const row1 = await one("select * from public.ops_issues where id = $1", [f1.rows[0].r.id]);
  check(row1.title === "Tester FAIL: adults-first" && row1.commit === "71ff29e" && row1.body_md === BODY && row1.status === "open" && row1.options.length === 2,
    "stored as filed: title on one line, commit lower-case, body kept as text (markup and all), open", { title: row1.title, commit: row1.commit, status: row1.status });
  const dup = await file({ kind: "deploy-blocked", release: "minors-launch", commit: "71ff29e", title: "Tester FAIL: adults-first", body_md: "again" });
  check(dup.rows && dup.rows[0].r.duplicate === true && dup.rows[0].r.id === row1.id, "the same open issue filed again returns its id (no second row)", dup);
  const bad = [
    await file({ kind: "panic", title: "abc" }),
    await file({ kind: "info", title: "ab" }),
    await file({ kind: "info", title: "x".repeat(201) }),
    await file({ kind: "info", title: "abc", release: "bad release!" }),
    await file({ kind: "info", title: "abc", commit: "zzzzzzz" }),
    await file({ kind: "info", title: "abc", body_md: "x".repeat(20001) }),
    await file({ kind: "info", title: "abc", recommendation: "x".repeat(2001) }),
    await file({ kind: "info", title: "abc", options: "one" }),
    await file({ kind: "info", title: "abc", options: Array.from({ length: 11 }, (_, i) => "o" + i) }),
    await file({ kind: "info", title: "abc", options: [{ a: 1 }] }),
    await file({ kind: "info", title: "abc", options: ["x".repeat(301)] }),
    await svc("select public.ops_issue_file('[1]'::jsonb) r"),
  ];
  check(bad.every(r => /invalid/.test(r.error || "")), "filing validates kind, title (3-200), release, commit, body (20000), recommendation (2000) and options (10 strings of 1-300)", bad.map(r => r.error || "filed"));
  const fileDenied = [await anon("select public.ops_issue_file('{\"kind\":\"info\",\"title\":\"abc\"}'::jsonb) r"),
    await stu("select public.ops_issue_file('{\"kind\":\"info\",\"title\":\"abc\"}'::jsonb) r"),
    await adm("select public.ops_issue_file('{\"kind\":\"info\",\"title\":\"abc\"}'::jsonb) r"),
    await adm("select public.purge_ops_issues() r")];
  check(fileDenied.every(r => /permission denied/.test(r.error || "")), "ops_issue_file and purge_ops_issues: the service role's only (anon, a student, even the admin refused)", fileDenied.map(r => r.error || "ran"));

  // ── Access to the table ──
  const writes = [await anon("insert into public.ops_issues (kind, title) values ('info', 'abc')"), await stu("insert into public.ops_issues (kind, title) values ('info', 'abc')"),
    await adm("insert into public.ops_issues (kind, title) values ('info', 'abc')"), await adm(`update public.ops_issues set status = 'resolved', resolved_at = now() where id = ${row1.id}`),
    await stu(`delete from public.ops_issues where id = ${row1.id}`)];
  check(writes.every(r => !!r.error), "no client writes the table (anon, a student, the admin directly)", writes.map(r => r.error));
  const rAnon = await anon("select * from public.ops_issues"), rStu = await stu("select * from public.ops_issues"), rAdm = await adm("select id from public.ops_issues");
  check(!!rAnon.error && rStu.rows && rStu.rows.length === 0 && rAdm.rows && rAdm.rows.length === 1, "RLS: anon is refused, a student sees no rows, staff see the issue", [rAnon.error, rStu.rows, rAdm.rows]);
  const aDenied = [await anon("select public.admin_list_ops_issues(10) r"), await stu("select public.admin_list_ops_issues(10) r"),
    await anon(`select public.admin_resolve_ops_issue(${row1.id}, 'resolved', null) r`), await stu(`select public.admin_resolve_ops_issue(${row1.id}, 'resolved', null) r`)];
  check(/permission denied/.test(aDenied[0].error || "") && /not_admin/.test(aDenied[1].error || "") && /permission denied/.test(aDenied[2].error || "") && /not_admin/.test(aDenied[3].error || ""),
    "admin_* functions: anon has no grant; a signed-in non-admin gets not_admin", aDenied.map(r => r.error));

  // MFA: with a verified factor, aal1 is refused (functions and the policy).
  await db.exec("create table auth.mfa_factors (id uuid primary key default gen_random_uuid(), user_id uuid, status text);");
  await db.query("insert into auth.mfa_factors (user_id, status) values ($1, 'verified')", [ADMIN]);
  const claims = async (aal) => db.exec(`select set_config('request.jwt.claims', '${JSON.stringify({ aal })}', false)`);
  await claims("aal1");
  const mf = [await adm("select public.admin_list_ops_issues(10) r"), await adm(`select public.admin_resolve_ops_issue(${row1.id}, 'resolved', null) r`)];
  const mfRead = await adm("select id from public.ops_issues");
  check(mf.every(r => /aal2_required/.test(r.error || "")) && mfRead.rows && mfRead.rows.length === 0, "MFA: an aal1 session gets aal2_required from the functions and no rows from the table", [mf.map(r => r.error), mfRead.rows]);
  await claims("aal2");
  check(!(await adm("select public.admin_list_ops_issues(10) r")).error, "MFA: an aal2 session gets the issues");
  await db.exec("drop table auth.mfa_factors; select set_config('request.jwt.claims', '', false);");

  // ── Deciding ──
  const f2 = (await file({ kind: "owner-action", title: "Set OPS_ISSUE_TOKEN", body_md: "Run the secrets command." })).rows[0].r.id;
  const f3 = (await file({ kind: "info", release: "p2", title: "Staging deployed" })).rows[0].r.id;
  const list = (await adm("select public.admin_list_ops_issues(10) r")).rows[0].r;
  check(list.open.length === 3 && list.open[0].id === row1.id && list.open[2].id === f3 && list.counts.open === 3 && list.counts.blocked === 1 && list.closed.length === 0 && list.open[0].body_md === BODY,
    "admin_list_ops_issues: open issues oldest first with counts (blocked), the body as stored", { open: list.open.map(i => i.id), counts: list.counts });
  const badStatus = await adm(`select public.admin_resolve_ops_issue(${f2}, 'open', null) r`);
  const longNote = await adm(`select public.admin_resolve_ops_issue(${f2}, 'resolved', $1) r`, ["x".repeat(2001)]);
  const noSuch = await adm("select public.admin_resolve_ops_issue(999999, 'resolved', null) r");
  check(/invalid status/.test(badStatus.error || "") && /invalid note/.test(longNote.error || "") && /no such issue/.test(noSuch.error || ""), "resolve refuses a bad status, a note over 2000, an unknown id", [badStatus.error, longNote.error, noSuch.error]);
  const res = (await adm(`select public.admin_resolve_ops_issue(${row1.id}, 'resolved', $1) r`, ["  Fixed in 0a4eef5; re-run passed.  "])).rows[0].r;
  const dbRow = await one("select status, resolved_by, resolved_at, owner_note from public.ops_issues where id = $1", [row1.id]);
  check(res.status === "resolved" && res.resolved_by_me === true && dbRow.resolved_by === ADMIN && !!dbRow.resolved_at && dbRow.owner_note === "Fixed in 0a4eef5; re-run passed.",
    "the admin resolves with a note: resolved, by the admin, now, note trimmed", dbRow);
  const again = await adm(`select public.admin_resolve_ops_issue(${row1.id}, 'dismissed', null) r`);
  check(/nothing to decide/.test(again.error || ""), "a decided issue can't be decided again", again.error);
  const dis = (await adm(`select public.admin_resolve_ops_issue(${f3}, 'dismissed', null) r`)).rows[0].r;
  check(dis.status === "dismissed" && dis.owner_note === null, "dismiss with no note", dis);
  const refile = await file({ kind: "deploy-blocked", release: "minors-launch", commit: "71ff29e", title: "Tester FAIL: adults-first" });
  check(refile.rows && refile.rows[0].r.duplicate === false && refile.rows[0].r.id !== row1.id, "once resolved, the same issue filed again is a new row", refile.rows);
  const list2 = (await adm("select public.admin_list_ops_issues(10) r")).rows[0].r;
  check(list2.open.map(i => i.id).join() === [f2, refile.rows[0].r.id].join() && list2.closed.length === 2 && list2.closed[0].id === f3 && list2.counts.decided_7d === 2,
    "the list: still-open first, decided newest first", { open: list2.open.map(i => i.id), closed: list2.closed.map(i => i.id) });

  // ── Rate limit: 20 an hour across all callers ──
  const n0 = Number((await one("select count(*) n from public.ops_issues where created_at > now() - interval '1 hour'")).n);
  const burst = [];
  for (let i = 0; i < 25 - n0; i++) burst.push(await file({ kind: "info", title: "Burst issue " + i }));
  const ok = burst.filter(r => r.rows).length, limited = burst.filter(r => /rate_limited/.test(r.error || "")).length;
  check(ok === 20 - n0 && limited === 5, "rate limit: 20 issues an hour, the rest refused (rate_limited)", { before: n0, ok, limited });
  const dupWhileLimited = await file({ kind: "owner-action", title: "Set OPS_ISSUE_TOKEN" });
  check(dupWhileLimited.rows && dupWhileLimited.rows[0].r.duplicate === true, "a duplicate of an open issue still answers its id while the limit is reached", dupWhileLimited);

  // ── Retention and the cron job ──
  await db.query("update public.ops_issues set resolved_at = now() - interval '401 days' where id = $1", [f3]);
  const purged = (await svc("select public.purge_ops_issues() r")).rows[0].r;
  const left = await one("select count(*) n from public.ops_issues where id in ($1, $2)", [f3, f2]);
  check(purged.ops_issues === 1 && Number(left.n) === 1, "retention: decided issues go after 400 days, open ones stay", { purged, left });
  const job = await one("select schedule, command from cron.jobs where name = 'examstdy-ops-issues-retention'");
  check(job && /purge_ops_issues/.test(job.command), "the retention job is scheduled", job);

  process.exit(summary() ? 1 : 0);
})();
