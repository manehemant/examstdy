#!/usr/bin/env node
/*
 * The content agents' tables and functions (20261120000001_content_agents.sql)
 * in PGlite, with the Supabase stand-ins of phase4c-sql-test.js (copied from
 * that file at run time), in the style of family-sql-test.js:
 *   - access: the tables are closed to anon and authenticated (RLS, no grants);
 *     the agent_* functions are the service role's only; the admin_* functions
 *     refuse anon and a signed-in non-admin, and, once the admin has two-step
 *     sign-in set up, an aal1 session (aal2_required);
 *   - agents never approve: a batch starts pending; only admin_decide_batch()
 *     moves it to approved or rejected (the service role's direct update is
 *     refused by the trigger), the jobs move it only along their own edges,
 *     and decision fields can't be forged;
 *   - decisions: a rejection needs a note, a new exam's approval needs a
 *     display name; a decided batch can't be decided again (a failed one can);
 *   - signals: traffic per exam (own left out), open reports as counts with no
 *     comment text, the request queue, practice accuracy per chapter only with
 *     5+ learners and staff left out;
 *   - spend and the cost ledger: today's spend from agent_runs (dry runs left
 *     out), one cost_entries row per day upserted and removed at 0;
 *   - the publish lease; retention (expired, priorities, runs); the cron job.
 *   node tests/content-agents-sql-test.js   (PGlite: PGLITE_DIR, tests/node_modules or SATPREP_TOOLS)
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { check, info, summary, pgliteDir, fileUrl } = require("./lib");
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
  // Written before sign-ups were limited to India (20261207000001): other countries allowed here (tests/lib.js anySignupCountry).
  await require("./lib").anySignupCountry(db);
  check(files.includes("20261120000001_content_agents.sql") && files.includes("20261121000001_exam_hold.sql"), "every migration runs, the content agents' and the exam hold among them", files.slice(-2));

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
  const today = (await one("select public.ist_today()::text d")).d;
  const adm = (sql, params) => as("authenticated", ADMIN, () => q(sql, params));
  const stu = (sql, params) => as("authenticated", STUDENT, () => q(sql, params));
  const svc = (sql, params) => as("service_role", null, () => q(sql, params));
  const anon = (sql, params) => as("anon", null, () => q(sql, params));

  // ── A run and batches, as the jobs write them (service role) ──
  const run = (await svc("insert into public.agent_runs (job, budget_usd, cost_usd, model) values ('build', 10, 2.5, 'claude-opus-5-5') returning id")).rows[0].id;
  // Spend lives in reservations (settled at cost): 2.5 today, 0.75 yesterday.
  await svc(`insert into public.agent_reservations (run_id, max_usd, cost_usd, settled_at) values (${run}, 3, 2.5, now())`);
  await svc("insert into public.agent_reservations (max_usd, cost_usd, settled_at, day) values (1, 0.75, now(), public.ist_today() - 1)");
  await svc("insert into public.agent_runs (job, cost_usd, day) values ('prioritise', 0.75, public.ist_today() - 1)");
  const PATCH = "From 0000 Mon Sep 17 00:00:00 2001\nSubject: [PATCH] Content batch\n\n--- a/content/phy/x.jsonl\n+++ b/content/phy/x.jsonl\n";
  const sha = (t) => crypto.createHash("sha256").update(t, "utf8").digest("hex");
  const BASE = "f".repeat(40);
  const mkBatch = async (branch, extra) => { const r = await svc(
    "insert into public.content_batches (run_id, kind, bank, chapter, branch, summary, samples, verdicts, solver_agreement, cost_usd, pack_id, base_sha, patch, patch_sha256) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) returning id, status",
    [run, (extra && extra.kind) || "chapter", "phy", "phy.work-energy-power", branch, JSON.stringify({ items_added: 8, banks: ["phy"], item_ids: ["phy:abcdefghij"] }),
      JSON.stringify([{ id: "phy:abcdefghij", stem: "<img src=x onerror=alert(1)> $v^2$", options: ["a", "b", "c", "d"], key: [1], explanation: "e" }]),
      JSON.stringify({ solver: { verdict: "agree 8/8" }, quality: { verdict: "PASS" } }), 1, 2.5, (extra && extra.pack) || null, BASE, PATCH + branch, (extra && extra.sha) || sha(PATCH + branch)]); if (r.error) throw new Error(r.error); return r.rows[0]; };
  const b1 = await mkBatch("content/2026-11-20-phy-work-energy-power");
  const b2 = await mkBatch("content/2026-11-20-phy-gravitation");
  const b3 = await mkBatch("content/2026-11-20-new-cuet", { kind: "new-exam", pack: "cuet" });
  check(b1.status === "pending_approval", "a batch is inserted pending approval");
  const badHash = await svc("insert into public.content_batches (kind, bank, chapter, branch, base_sha, patch, patch_sha256) values ('chapter', 'phy', 'phy.x', 'content/2026-11-20-phy-badhash', $1, 'x', $2)", [BASE, "0".repeat(64)]);
  check(/patch_sha256 does not match/.test(badHash.error || ""), "a batch whose patch doesn't match its SHA-256 is refused", badHash.error);
  const noPatch = await svc("insert into public.content_batches (kind, bank, chapter, branch) values ('chapter', 'phy', 'phy.x', 'content/2026-11-20-phy-nopatch')");
  check(!!noPatch.error, "a batch must carry its patch, hash and base (not null)", noPatch.error && noPatch.error.slice(0, 80));

  // ── Access: tables closed, functions by role ──
  const tables = ["agent_runs", "content_priorities", "content_batches", "agent_locks", "agent_reservations"];
  const reads = [];
  for (const t of tables) { reads.push(await anon(`select * from public.${t}`)); reads.push(await stu(`select * from public.${t}`)); reads.push(await adm(`select * from public.${t}`)); }
  check(reads.every(r => !!r.error), "RLS/grants: anon, a student and even the admin can't read the tables directly (functions only)", reads.map(r => r.error ? "denied" : r.rows.length));
  const writes = [await stu("insert into public.content_batches (kind, bank, chapter, branch) values ('chapter', 'phy', 'phy.x', 'content/2026-11-20-x')"),
    await adm(`update public.content_batches set status = 'approved' where id = '${b1.id}'`), await anon("insert into public.agent_runs (job) values ('build')")];
  check(writes.every(r => !!r.error), "RLS/grants: nobody but the service role writes the tables", writes.map(r => r.error));
  const svcFns = ["select public.agent_priority_signals(28) r", "select public.agent_spend(null) r", `select public.agent_sync_cost('${today}'::date, 88) r`,
    "select public.agent_try_lock('publish', 'x', 60) r", "select public.agent_unlock('publish', 'x') r", "select public.agent_reserve(null, 1, 10) r", "select public.agent_settle(1, 1) r",
    `select public.agent_batch_transition('${b1.id}', 'approved', 'publishing', '{}') r`, "select public.purge_content_agents() r"];
  const fnDenied = [];
  for (const s of svcFns) { fnDenied.push(await anon(s)); fnDenied.push(await stu(s)); fnDenied.push(await adm(s)); }
  check(fnDenied.every(r => /permission denied/.test(r.error || "")), "agent_* functions: the service role's only (anon, a student and the admin are refused)", fnDenied.map(r => r.error || "ran"));
  const adminFns = ["select public.admin_list_batches(30) r", `select public.admin_get_batch('${b1.id}') r`, `select public.admin_decide_batch('${b1.id}', 'approve', null, null) r`];
  const aDenied = [];
  for (const s of adminFns) { aDenied.push(await anon(s)); aDenied.push(await stu(s)); }
  check(aDenied.filter((_, i) => i % 2 === 0).every(r => /permission denied/.test(r.error || "")) && aDenied.filter((_, i) => i % 2 === 1).every(r => /not_admin/.test(r.error || "")),
    "admin_* functions: anon has no grant; a signed-in non-admin gets not_admin", aDenied.map(r => r.error));

  // ── Agents never approve ──
  const direct = await svc(`update public.content_batches set status = 'approved' where id = '${b1.id}'`);
  check(/only the admin decides/.test(direct.error || ""), "the service role can't approve a batch by updating it (trigger)", direct.error);
  const skip = await svc(`update public.content_batches set status = 'published' where id = '${b1.id}'`);
  const skip2 = await svc(`update public.content_batches set status = 'publishing' where id = '${b1.id}'`);
  check(/invalid batch transition/.test(skip.error || "") && /invalid batch transition/.test(skip2.error || ""), "the service role can't move a pending batch to publishing or published", [skip.error, skip2.error]);
  const forged = await svc(`update public.content_batches set decided_by = '${ADMIN}', decided_at = now() where id = '${b1.id}'`);
  check(/decision fields/.test(forged.error || ""), "the service role can't forge the decision fields", forged.error);
  const insApproved = await svc("insert into public.content_batches (kind, bank, chapter, branch, status) values ('chapter', 'phy', 'phy.x', 'content/2026-11-20-phy-x', 'approved')");
  check(/starts as pending_approval/.test(insApproved.error || ""), "a batch can't be inserted already approved", insApproved.error);
  const tr = await svc(`select public.agent_batch_transition('${b1.id}', 'approved', 'publishing', '{}') r`);
  check(tr.rows && tr.rows[0].r === null, "agent_batch_transition: approved -> publishing is a no-op while the batch is still pending (compare and set)", tr.rows);
  const trBad = await svc(`select public.agent_batch_transition('${b1.id}', 'pending_approval', 'approved', '{}') r`);
  check(/invalid batch transition/.test(trBad.error || ""), "agent_batch_transition refuses pending -> approved", trBad.error);

  // ── The owner decides ──
  const list0 = (await adm("select public.admin_list_batches(30) r")).rows[0].r;
  check(list0.pending.length === 3 && list0.pending[0].samples.length === 1 && list0.pending[0].samples[0].stem.includes("<img") && Number(list0.spend.today_usd) === 2.5 && Number(list0.spend.cap_usd) === 10 && Number(list0.spend.yesterday_usd) === 0.75,
    "admin_list_batches: pending with samples (stored as text, as written), today's spend (dry runs left out), yesterday's, the cap", { n: list0.pending.length, spend: list0.spend });
  const rejNoNote = await adm(`select public.admin_decide_batch('${b2.id}', 'reject', '  ', null) r`);
  check(/needs a note/.test(rejNoNote.error || ""), "a rejection needs a note", rejNoNote.error);
  const newNoName = await adm(`select public.admin_decide_batch('${b3.id}', 'approve', null, null) r`);
  const newBadName = await adm(`select public.admin_decide_batch('${b3.id}', 'approve', null, '<b>x</b>') r`);
  check(/needs the name/.test(newNoName.error || "") && /needs the name/.test(newBadName.error || ""), "approving a new exam's batch needs a display name (no markup)", [newNoName.error, newBadName.error]);
  const ok3 = (await adm(`select public.admin_decide_batch('${b3.id}', 'approve', null, '  CUET   (UG) ') r`)).rows[0].r;
  check(ok3.status === "approved" && ok3.display_name === "CUET (UG)", "a new exam's batch approved with its curated name (spaces squeezed)", ok3);
  const ok1 = (await adm(`select public.admin_decide_batch('${b1.id}', 'approve', 'looks good', null) r`)).rows[0].r;
  const row1 = await one("select status, decided_by, decided_at, decision_note from public.content_batches where id = $1", [b1.id]);
  check(ok1.status === "approved" && row1.decided_by === ADMIN && !!row1.decided_at && row1.decision_note === "looks good", "admin_decide_batch approve: approved, by the admin, now", row1);
  const rej = (await adm(`select public.admin_decide_batch('${b2.id}', 'reject', 'Too easy for JEE Advanced; harder multi-concept items', null) r`)).rows[0].r;
  check(rej.status === "rejected" && rej.decision_note.startsWith("Too easy"), "admin_decide_batch reject: rejected with the note kept for the next author", rej);
  const again = await adm(`select public.admin_decide_batch('${b2.id}', 'approve', null, null) r`);
  check(/nothing to decide/.test(again.error || ""), "a decided batch can't be decided again", again.error);
  const badDecision = await adm(`select public.admin_decide_batch('${b1.id}', 'publish', null, null) r`);
  check(/invalid decision/.test(badDecision.error || ""), "only approve or reject", badDecision.error);

  // ── What the owner reviewed is frozen ──
  const frozen = [];
  for (const [what, set] of [["patch", "patch = 'evil'"], ["hash", `patch_sha256 = '${"1".repeat(64)}'`], ["base", `base_sha = '${"e".repeat(40)}'`], ["samples", "samples = '[]'::jsonb"],
    ["item ids", "summary = jsonb_set(summary, '{item_ids}', '[\"phy:zzzzzzzzzz\"]')"], ["branch", "branch = 'content/2026-11-20-phy-other'"], ["chapter", "chapter = 'phy.waves'"],
    ["file list", "summary = jsonb_set(summary, '{files}', '[]')"], ["pack.json", "summary = jsonb_set(summary, '{pack_json}', '\"{}\"')"]]) {
    frozen.push([what, (await svc(`update public.content_batches set ${set} where id = '${b1.id}'`)).error || "", (await adm(`update public.content_batches set ${set} where id = '${b1.id}'`)).error || ""]);
  }
  await db.query("alter table public.content_batches disable row level security");
  const asOwnerDb = (await q(`update public.content_batches set patch = 'evil' where id = '${b1.id}'`)).error || "";
  await db.query("alter table public.content_batches enable row level security");
  check(frozen.every(f => /frozen/.test(f[1])) && /frozen/.test(asOwnerDb), "frozen: patch, hash, base, samples, item IDs, file list, pack.json, branch and chapter can't change after the batch is made (even directly in the database)", { frozen, asOwnerDb });
  const tSum = (await svc(`select public.agent_batch_transition('${b1.id}', 'approved', 'publishing', $1) r`, [JSON.stringify({ summary: { item_ids: ["phy:zzzzzzzzzz"] } })])).rows[0].r;
  check(tSum && tSum.summary.item_ids[0] === "phy:abcdefghij", "agent_batch_transition can't change the item IDs through the summary", tSum && tSum.summary);
  await svc(`update public.content_batches set status = 'approved' where id = '${b1.id}'`).catch(() => null);
  // (the transition above moved b1 to publishing; put it back for the next checks)
  await db.query("alter table public.content_batches disable trigger content_batches_guard");
  await db.query(`update public.content_batches set status = 'approved', publish_started_at = null where id = '${b1.id}'`);
  await db.query("alter table public.content_batches enable trigger content_batches_guard");

  // ── The jobs move approved batches on ──
  const p1 = (await svc(`select public.agent_batch_transition('${b1.id}', 'approved', 'publishing', '{}') r`)).rows[0].r;
  const p1again = (await svc(`select public.agent_batch_transition('${b1.id}', 'approved', 'publishing', '{}') r`)).rows[0].r;
  check(p1 && p1.status === "publishing" && !!p1.publish_started_at && p1again === null, "publish: approved -> publishing once (a second runner gets null)", { p1: p1 && p1.status, p1again });
  const commit = "a".repeat(40);
  const pub = (await svc(`select public.agent_batch_transition('${b1.id}', 'publishing', 'published', $1) r`, [JSON.stringify({ published_commit: commit, phase4c_commit: commit, summary: { reports_closed: 2 } })])).rows[0].r;
  check(pub.status === "published" && pub.published_commit === commit && pub.phase4c_commit === commit && !!pub.published_at && pub.summary.items_added === 8 && pub.summary.reports_closed === 2, "publishing -> published with the commit; summary merged", pub);
  const p3 = (await svc(`select public.agent_batch_transition('${b3.id}', 'approved', 'publishing', '{}') r`)).rows[0].r;
  const f3 = (await svc(`select public.agent_batch_transition('${b3.id}', 'publishing', 'failed', $1) r`, [JSON.stringify({ fail_reason: "merge conflict in packs/registry.js" })])).rows[0].r;
  check(p3.status === "publishing" && f3.status === "failed" && f3.fail_reason.startsWith("merge conflict"), "publishing -> failed with the reason", f3 && f3.fail_reason);
  const retry = (await adm(`select public.admin_decide_batch('${b3.id}', 'approve', null, 'CUET (UG)') r`)).rows[0].r;
  check(retry.status === "approved" && retry.fail_reason === null, "the owner can approve a failed batch again (retry)", retry.status);
  const used = (await svc(`select public.agent_batch_transition('${b2.id}', 'rejected', 'rejected', $1) r`, [JSON.stringify({ note_used_at: new Date().toISOString() })])).rows[0].r;
  check(used && !!used.note_used_at && used.status === "rejected", "the build marks a rejection note as handed to the author", used && used.note_used_at);
  const hist = (await adm("select public.admin_list_batches(30) r")).rows[0].r;
  check(hist.history.length === 2 && hist.history.every(h => Array.isArray(h.samples) && h.samples.length === 0) && hist.pending.length === 1, "admin_list_batches: history (published, rejected) without samples; pending holds the approved one", { h: hist.history.map(h => h.status), p: hist.pending.map(p => p.status) });
  const got = (await adm(`select public.admin_get_batch('${b1.id}') r`)).rows[0].r;
  check(got.status === "published" && got.verdicts.quality.verdict === "PASS" && got.samples.length === 1, "admin_get_batch: the full batch", got.status);

  // The dashboard's test data (tests/fixtures/admin-batches-fixture.js) has the function's shape.
  const FIXB = require(path.join(__dirname, "fixtures", "admin-batches-fixture.js"))();
  const keys = (o) => Object.keys(o || {}).sort().join();
  const diffs = [];
  if (keys(FIXB) !== keys(hist)) diffs.push("top: " + keys(FIXB) + " vs " + keys(hist));
  if (keys(FIXB.spend) !== keys(hist.spend)) diffs.push("spend: " + keys(FIXB.spend) + " vs " + keys(hist.spend));
  if (keys(FIXB.pending[0]) !== keys(hist.pending[0])) diffs.push("batch: " + keys(FIXB.pending[0]) + " vs " + keys(hist.pending[0]));
  if (keys(FIXB.runs[0]) !== keys((hist.runs || [])[0])) diffs.push("run: " + keys(FIXB.runs[0]) + " vs " + keys((hist.runs || [])[0]));
  check(diffs.length === 0, "the Approvals tab's test data has the same keys as admin_list_batches()", diffs);

  // ── Two-step sign-in ──
  await db.exec("create table auth.mfa_factors (id uuid primary key default gen_random_uuid(), user_id uuid, status text);");
  await db.query("insert into auth.mfa_factors (user_id, status) values ($1, 'verified')", [ADMIN]);
  const claims = async (aal) => db.exec(`select set_config('request.jwt.claims', '${JSON.stringify({ aal })}', false)`);
  await claims("aal1");
  const mf = [];
  for (const s of adminFns) mf.push(await adm(s));
  check(mf.every(r => /aal2_required/.test(r.error || "")), "MFA: with a verified factor, every admin batch function refuses an aal1 session", mf.map(r => r.error));
  await claims("aal2");
  check(!(await adm("select public.admin_list_batches(5) r")).error, "MFA: an aal2 session gets the batches");
  await db.exec("drop table auth.mfa_factors; select set_config('request.jwt.claims', '', false);");

  // ── Signals ──
  await db.query("insert into public.site_events (type, exam, own, value) values ('page_view', 'neet', false, 1), ('exam_picked', 'neet', false, 0), ('page_view', 'jee-main', false, 1)")
  await db.query("insert into public.site_events (type, exam, own, value, session) values ('page_view', 'neet', true, 1, $1)", ["f".repeat(32)]);;
  // Reports go in as the signed-in student (the insert trigger checks the sender).
  await as("authenticated", STUDENT, () => q("insert into public.content_reports (item_id, item_rev, pack, reason, comment, app_version) values ('phy:aaaaaaaaaa', 1, 'neet', 'wrong-answer', 'secret comment text 98765 43210', '1'), ('phy:aaaaaaaaaa', 1, 'neet', 'typo', '', '1')"));
  const nReports = (await one("select count(*)::int n from public.content_reports")).n;
  const users = [];
  for (let i = 0; i < 6; i++) users.push(await mk("learner" + i + "@example.com"));
  for (const [i, u] of users.entries()) {
    const chapters = { "phy.kinematics": { n: 10, c: i < 3 ? 2 : 4, r: "" } };
    if (i < 4) chapters["bio.cell"] = { n: 5, c: 5, r: "" };
    await db.query("insert into public.progress (user_id, key, value) values ($1, 'xp.neet.practice', $2)", [u, JSON.stringify({ chapters, length: 10 })]);
  }
  await db.query("insert into public.progress (user_id, key, value) values ($1, 'xp.neet.practice', $2)", [ADMIN, JSON.stringify({ chapters: { "phy.kinematics": { n: 1000, c: 0 } } })]);
  const sig = (await svc("select public.agent_priority_signals(28) r")).rows[0].r;
  const neet = sig.exam_traffic.find(x => x.exam === "neet");
  check(neet && Number(neet.views) === 2 && sig.exam_traffic.some(x => x.exam === "jee-main"), "signals: traffic per exam from the visit counts, our own left out", sig.exam_traffic);
  const rep = sig.open_reports.find(x => x.item_id === "phy:aaaaaaaaaa");
  check(nReports >= 2 && rep && Number(rep.open) === nReports && Number(rep.wrong_answer) >= 1 && !JSON.stringify(sig).includes("secret comment") && !JSON.stringify(sig).includes("98765"),
    "signals: open reports per item as counts (wrong-answer count, packs), never a comment's text", rep);
  const kin = sig.struggle.find(x => x.chapter === "phy.kinematics");
  check(kin && Number(kin.learners) === 6 && Number(kin.answered) === 60 && Number(kin.correct) === 18 && !sig.struggle.some(x => x.chapter === "bio.cell"),
    "signals: accuracy per chapter only with 5+ learners (bio.cell has 4: left out), staff left out", sig.struggle);
  check(Array.isArray(sig.requests), "signals: the request queue (exam builder table present)", sig.requests);
  // Parent accounts phase 0 (20261124000001_minors_phase0.sql; owner 2026-11-19): the content agents never read a
  // child's or an under-18's data, in either switch position. Five children and under-18s practise a new chapter
  // (enough learners to show) and report an item; neither appears, and the adults' numbers don't move.
  {
    await db.exec("update public.app_settings set minor_accounts = true, updated_at = now();");
    const PAR = (await db.query("insert into auth.users (email, raw_user_meta_data) values ('parent@example.com', $1) returning id", [JSON.stringify({ birth_year: Y - 40, country: "IN", account_role: "parent" })])).rows[0].id;
    const young = [];
    for (let i = 0; i < 3; i++) {
      const kid = (await db.query("insert into auth.users (email, raw_user_meta_data) values ($1, '{}') returning id", [`child-${i}0000000-0000-4000-8000-000000000000@children.invalid`])).rows[0].id;
      await db.query("insert into public.family_pins (parent_id, pin_hash) values ($1, extensions.crypt('2580', extensions.gen_salt('bf', 4))) on conflict do nothing", [PAR]);
      await require("./lib").unlockParent(db, PAR);
      const r = (await one("select public.add_family_child($1::uuid, $2, 'Kid', '4826', array['neet'], '2026-11-e', 'weekly', 'uid:' || $1::uuid::text, '13-17') r", [PAR, kid])).r;
      if (r.state === "ok") young.push(kid);
    }
    // Under-18 students' accounts made before (the family picker refuses new ones; they are held).
    for (let i = 0; i < 2; i++) {
      const t = (await db.query("insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id", [`teen${i}@example.com`, JSON.stringify({ birth_year: Y - 30, country: "GB" })])).rows[0].id;
      await db.exec("alter table public.profiles disable trigger profiles_adults_only");
      await db.query("update public.profiles set birth_year = $2 where id = $1", [t, Y - 16]);
      await db.exec("alter table public.profiles enable trigger profiles_adults_only");
      young.push(t);
    }
    // Their reports go in directly (as if sent before the switch went off; the insert trigger checks the sender).
    await db.exec("alter table public.content_reports disable trigger content_report_limit");
    for (const u of young) {
      await db.query("insert into public.progress (user_id, key, value) values ($1, 'xp.neet.practice', $2)", [u, JSON.stringify({ chapters: { "chem.mole": { n: 10, c: 1 }, "phy.kinematics": { n: 100, c: 100 } }, length: 10 })]);
      await db.query("insert into public.content_reports (user_id, item_id, item_rev, pack, reason, app_version) values ($1, 'chem:bbbbbbbbbb', 1, 'neet', 'wrong-answer', '1')", [u]);
    }
    await db.exec("alter table public.content_reports enable trigger content_report_limit");
    for (const on of [true, false]) {
      await db.exec(`update public.app_settings set minor_accounts = ${on}, updated_at = now();`);
      const s2 = (await svc("select public.agent_priority_signals(28) r")).rows[0].r;
      const kin2 = s2.struggle.find(x => x.chapter === "phy.kinematics");
      const rep2 = s2.open_reports.find(x => x.item_id === "phy:aaaaaaaaaa");
      check(young.length === 5 && !s2.struggle.some(x => x.chapter === "chem.mole") && kin2 && Number(kin2.learners) === 6 && Number(kin2.answered) === 60 && Number(kin2.correct) === 18,
        "phase 0 (minor accounts " + (on ? "on" : "off") + "): children's and under-18s' practice never reaches the agents' signals", s2.struggle);
      check(!s2.open_reports.some(x => x.item_id === "chem:bbbbbbbbbb") && rep2 && Number(rep2.open) === nReports,
        "phase 0 (minor accounts " + (on ? "on" : "off") + "): nor their reports", s2.open_reports);
    }
    await db.query("delete from auth.users where id = any($1)", [[PAR, ...young]]);
    await db.exec("update public.app_settings set minor_accounts = false, updated_at = now();");
  }
  // Exam requests on hold (20261121000001): 'queued' keeps a reason; the requester still sees no reason.
  const rq = (await db.query("insert into public.exam_build_requests (name_norm, display_name) values ('cuet ug', 'CUET UG') returning id")).rows[0].id;
  await db.query("insert into public.exam_build_waiters (request_id, user_id) values ($1, $2)", [rq, STUDENT]);
  await svc("select public.set_exam_build_status($1, 'queued', 'cuet-ug', 'on hold: current focus is UPSC, MPSC and GRE', null)", [rq]);
  const held = await one("select status, reason, pack_id from public.exam_build_requests where id = $1", [rq]);
  const mine = (await stu("select * from public.my_exam_requests()")).rows || [];
  await svc("select public.set_exam_build_status($1, 'building', null, 'x', null)", [rq]);
  const moved = await one("select status, reason from public.exam_build_requests where id = $1", [rq]);
  check(held.status === "queued" && /^on hold:/.test(held.reason) && held.pack_id === "cuet-ug" && mine.length === 1 && mine[0].status === "queued" && mine[0].reason === null && moved.status === "building" && moved.reason === null,
    "exam hold: a queued request keeps its hold reason (admin only); the requester sees 'queued' and no reason; building clears it", { held, mine, moved });

  // ── Spend and the cost ledger ──
  const spend = Number((await svc("select public.agent_spend(null) r")).rows[0].r);
  check(spend === 2.5, "agent_spend: today's settled reservations", spend);
  // Reservations: the cap is enforced in the database.
  const r1 = (await svc("select public.agent_reserve($1, 3, 10) r", [run])).rows[0].r;
  const r2 = (await svc("select public.agent_reserve($1, 3, 10) r", [run])).rows[0].r;
  const r3 = (await svc("select public.agent_reserve($1, 3, 10) r", [run])).rows[0].r;
  check(!!r1 && !!r2 && r3 === null && Number((await svc("select public.agent_spend(null) r")).rows[0].r) === 8.5,
    "agent_reserve: 2.5 spent + two open reservations of 3 = 8.5; a third 3 would pass the 10 cap: refused", { r1, r2, r3 });
  const s1 = (await svc("select public.agent_settle($1, 0.5) r", [r1])).rows[0].r;
  const s1again = (await svc("select public.agent_settle($1, 0.1) r", [r1])).rows[0].r;
  const r4 = (await svc("select public.agent_reserve($1, 3, 10) r", [run])).rows[0].r;
  check(s1 === true && s1again === false && !!r4 && Number((await svc("select public.agent_spend(null) r")).rows[0].r) === 9,
    "agent_settle: once, to the actual cost (0.5), which frees room; an unsettled reservation (a crashed step) still counts at its maximum", (await svc("select public.agent_spend(null) r")).rows[0].r);
  const many = await Promise.all([0, 1, 2].map(() => svc("select public.agent_reserve(null, 0.6, 10) r")));
  check(many.filter(m => m.rows && m.rows[0].r).length === 1, "agent_reserve: of three concurrent 0.6 reservations with 1.0 left, exactly one is granted", many.map(m => m.rows && m.rows[0].r));
  await db.query("delete from public.agent_reservations where day = public.ist_today() and settled_at is null");
  await db.query("update public.agent_reservations set cost_usd = 2.5 where id = $1", [r1]);
  await db.query(`delete from public.agent_reservations where day = public.ist_today() and id <> ${r1}`);
  const inr1 = Number((await svc(`select public.agent_sync_cost('${today}'::date, 88) r`)).rows[0].r);
  await svc(`update public.agent_reservations set cost_usd = 4 where id = ${r1}`);
  const inr2 = Number((await svc(`select public.agent_sync_cost('${today}'::date, 88) r`)).rows[0].r);
  const rows = (await db.query("select amount_inr, category, source, note from public.cost_entries where day = $1", [today])).rows;
  check(inr1 === 220 && inr2 === 352 && rows.length === 1 && Number(rows[0].amount_inr) === 352 && rows[0].category === "ai" && rows[0].source === "Anthropic (content agents)" && /USD 4/.test(rows[0].note),
    "agent_sync_cost: one ai row per day in rupees, updated in place", { inr1, inr2, rows });
  const money = (await adm("select public.admin_money_stats($1::date, $1::date, false) r", [today])).rows[0].r;
  check(Number(money.costs.by_category.ai) === 352, "the Money tab shows the agents' AI cost", money.costs.by_category);
  await svc(`delete from public.agent_reservations where day = public.ist_today()`);
  const inr0 = Number((await svc(`select public.agent_sync_cost('${today}'::date, 88) r`)).rows[0].r);
  check(inr0 === 0 && (await one("select count(*)::int n from public.cost_entries where day = $1", [today])).n === 0, "agent_sync_cost: removes the row when the day's spend is 0", inr0);

  // ── The publish lease ──
  const l1 = (await svc("select public.agent_try_lock('publish', 'run-1', 60) r")).rows[0].r;
  const l2 = (await svc("select public.agent_try_lock('publish', 'run-2', 60) r")).rows[0].r;
  const l1b = (await svc("select public.agent_try_lock('publish', 'run-1', 60) r")).rows[0].r;
  await db.query("update public.agent_locks set expires_at = now() - interval '1 second'");
  const l3 = (await svc("select public.agent_try_lock('publish', 'run-2', 60) r")).rows[0].r;
  const u1 = (await svc("select public.agent_unlock('publish', 'run-1') r")).rows[0].r;
  const u2 = (await svc("select public.agent_unlock('publish', 'run-2') r")).rows[0].r;
  check(l1 === true && l2 === false && l1b === true && l3 === true && u1 === false && u2 === true, "lease: one holder at a time; renewable by its holder; taken over once lapsed; only the holder unlocks", { l1, l2, l1b, l3, u1, u2 });

  // ── Retention ──
  const b4 = await mkBatch("content/2026-10-01-phy-old");
  await db.query("alter table public.content_batches disable trigger content_batches_guard");
  await db.query("update public.content_batches set created_at = now() - interval '31 days' where id = $1", [b4.id]);
  await db.query("alter table public.content_batches enable trigger content_batches_guard");
  await svc("insert into public.content_priorities (rank, kind, bank, chapter, score, created_at) values (1, 'chapter', 'phy', 'phy.kinematics', 1, now() - interval '61 days'), (2, 'chapter', 'phy', 'phy.waves', 1, now())");
  await db.query("insert into public.agent_runs (job, started_at) values ('digest', now() - interval '401 days')");
  const purged = (await svc("select public.purge_content_agents() r")).rows[0].r;
  const st4 = (await one("select status from public.content_batches where id = $1", [b4.id])).status;
  check(purged.expired === 1 && st4 === "expired" && purged.priorities === 1 && purged.runs === 1 && (await one("select count(*)::int n from public.content_priorities")).n === 1,
    "retention: an undecided batch expires after 30 days; priorities after 60 days; runs after 400 days", { purged, st4 });
  const job = await one("select schedule, command from cron.jobs where name = 'examstdy-content-agents-retention'");
  check(job && job.schedule === "0 4 * * *" && /purge_content_agents/.test(job.command), "pg_cron: retention daily at 04:00 UTC", job);

  // ── Constraints ──
  const badBranch = await svc("insert into public.content_batches (kind, bank, chapter, branch) values ('chapter', 'phy', 'phy.x', 'main')");
  const tooMany = await svc("insert into public.content_batches (kind, bank, chapter, branch, samples) values ('chapter', 'phy', 'phy.x', 'content/2026-11-20-phy-y', $1)", [JSON.stringify([1, 2, 3, 4, 5, 6])]);
  const badPri = await svc("insert into public.content_priorities (rank, kind, score) values (1, 'chapter', 1)");
  check(!!badBranch.error && !!tooMany.error && !!badPri.error, "constraints: branch names content/<date>-..., at most 5 samples, a chapter priority names its bank and chapter", [badBranch.error, tooMany.error, badPri.error].map(e => e && e.slice(0, 60)));

  info("content_batches rows: " + (await one("select count(*)::int n from public.content_batches")).n);
  process.exit(summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
