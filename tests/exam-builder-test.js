#!/usr/bin/env node
/*
 * The on-demand exam builder, phase 1 (owner 2026-11-17: no vote UI; a
 * search with no match asks to build the exam, and a signed-in adult may ask
 * to be emailed when it's ready).
 *
 *   node tests/exam-builder-test.js [part ...]
 *
 * Parts (all by default):
 *   unit     EXAM_SEARCH.classify (typo, family, unknown, match), the related
 *            exams, requestProblem (the server's name rules, no contact or
 *            personal details), no day promised, examReadyEmail (subject, link,
 *            brand footer and trademark lines), no vote wording, the privacy
 *            notice, SHELL_VERSION
 *   sql      20261118000004_exam_builder.sql in PGlite: request_exam_build's
 *            validation (the same answers as requestProblem), counting, the
 *            rate limit (5 a day per account and per IP code; the IP isn't
 *            stored), the adult-only waiter rule (no waiter for anon, a
 *            name-only request, an under-18 or held account, a parent, a
 *            rejected request; none with minor accounts on for a 15-year-old
 *            either), my_exam_requests and stop_exam_request (own rows only),
 *            the owner's RPCs (service role only; their checks), RLS denials
 *            on every table, retention (180 days, a stale claim, rate rows),
 *            cascade on account deletion, and the earlier exam_requests counts
 *            migrated in
 *   edge     the "daily-report" Edge Function in Node against PGlite (the
 *            mock backend for Edge Functions, tests/edge/): an adult waiting
 *            on a live request gets one email (subject, the exam's path, the
 *            footer) and the waiter goes; a held or under-18 waiter and a
 *            request not live get none; a failed send is released and sent
 *            next hour; nothing twice; retention runs
 *   mock     the in-browser mock backend from Node: the same rules, and its
 *            "ready" email into the mock inbox
 *   browser  a Render-like build (tests/route-server.js, 127.0.0.1 only,
 *            EXAM_BUILDER_PORT, default 5661; never 5500 or localhost): the
 *            UI states (typo, unknown, Olympiads, signed in with the email
 *            option, signed out, a known under-18, a held account), Settings'
 *            "Exams you asked for" with "Stop emails for this", phones (390,
 *            360) without horizontal scroll; screenshots at 1440x900 and
 *            390x844 in EXAM_BUILDER_SHOTS (default tests/screenshots/builder)
 */
const path = require("path");
const fs = require("fs");
const { spawnSync } = require("child_process");

if (!process.execArgv.includes("--experimental-strip-types")) {
  const r = spawnSync(process.execPath, ["--experimental-strip-types", "--no-warnings", __filename, ...process.argv.slice(2)], { stdio: "inherit" });
  process.exit(r.status === null ? 1 : r.status);
}

const { pathToFileURL } = require("url");
const L = require("./lib");
const { check, info, summary, sleep, pgliteDir } = L;
const ROOT = path.resolve(__dirname, "..");
const MIG = path.join(ROOT, "supabase", "migrations");
const STUBS = /const STUBS = `([\s\S]*?)`;/.exec(fs.readFileSync(path.join(__dirname, "phase4c-sql-test.js"), "utf8"))[1];
const WANT = process.argv.slice(2);
const want = (s) => !WANT.length || WANT.includes(s);
const Y = new Date().getFullYear();
delete process.env.SATPREP_MINOR_ACCOUNTS;

async function pglite(upTo) {
  const { PGlite } = await import(pathToFileURL(path.join(pgliteDir(), "dist", "index.js")).href);
  const { pgcrypto } = await import(pathToFileURL(path.join(pgliteDir(), "dist", "contrib", "pgcrypto.js")).href);
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(STUBS);
  for (const f of fs.readdirSync(MIG).filter(f => f.endsWith(".sql") && !/_switch_on_/.test(f)).sort()) {
    if (upTo && f > upTo) break;
    await db.exec(fs.readFileSync(path.join(MIG, f), "utf8").replace(/create extension if not exists (pg_cron|pg_net)[^;]*;/g, ""));
  }
  // Written before sign-ups were limited to India (20261207000001): other countries allowed here (tests/lib.js anySignupCountry).
  await require("./lib").anySignupCountry(db);
  return db;
}
// An under-18's account made before (the family picker refuses new ones in either switch position).
async function madeBeforeTeen(db, id, year) {
  await db.exec("alter table public.profiles disable trigger profiles_adults_only");
  await db.query("update public.profiles set birth_year = $2 where id = $1", [id, year]);
  await db.exec("alter table public.profiles enable trigger profiles_adults_only");
  return id;
}
const setMinor = (db, on) => db.exec(`update public.app_settings set minor_accounts = ${on ? "true" : "false"}`);
function loadSearch() {
  globalThis.self = globalThis;
  require(path.join(ROOT, "packs", "registry.js"));
  const S = require(path.join(ROOT, "core", "exam-search.js"));
  const cat = (globalThis.EXAM_CATALOG || []).filter(e => ["live", "beta", "coming-soon"].includes(e.status));
  return { S, cat };
}
// Names both sides must agree on: [name, ok]
const NAMES = [["CAT", true], ["SSC CGL (Tier-1)", true], ["B.Sc. Nursing", true], ["ओलंपियाड", true], ["Bank PO & Clerk", true], ["CLAT 2027", true],
  ["x", false], ["", false], ["   ", false], ["!!", false], ["12", false], ["kid@example.com", false], ["see www.exam.in", false], ["exam.in", false],
  ["https://x.org", false], ["call 9876543210", false], ["exam 123456", false], ["a".repeat(81), false], ["a".repeat(80), true], ["CAT; drop table", false],
  ["Call me Ravi", false], ["Mr Sharma exam", false], ["My name is Asha", false], ["WhatsApp group test", false], ["gmail exam", false], ["MS CIT", true], ["Dr. NTR UHS PGET", true]];

// ── unit ──
async function unit() {
  const { S, cat } = loadSearch();
  const c1 = S.classify("jee mian", cat);
  check(c1.kind === "typo" && c1.suggestions.join() === "jee-main,jee-adv", "classify: \"jee mian\" is a typo: Did you mean JEE Main, JEE Advanced", c1);
  for (const q of ["neeet", "upcs", "rajyseva"]) check(S.classify(q, cat).kind === "typo", `classify: "${q}" is a typo with suggestions`, S.classify(q, cat).suggestions);
  const c2 = S.classify("Olympiad", cat);
  check(c2.kind === "family" && c2.name === "Olympiads" && c2.related.map(r => r.id).join() === "jee-main,jee-adv,neet", "classify: \"Olympiad\" is the Olympiads family, with JEE Main, JEE Advanced and NEET-UG as related exams", c2);
  check(S.classify("maths olympiad", cat).kind === "family", "classify: a family wins over weaker matches (\"maths olympiad\" isn't JEE)");
  const c3 = S.classify("xyz exam", cat);
  check(c3.kind === "unknown" && c3.name === "xyz exam" && c3.related.length === 0, "classify: \"xyz exam\" is unknown, with no related exams", c3);
  for (const q of ["neet", "IIT", "medical", "jee", "preparing for neet 2027", "biology", "ne", "नीट"]) check(S.classify(q, cat).kind === "match", `classify: "${q}" is a match (the cards, as before)`);
  check(S.classify("  ", cat).kind === "empty", "classify: an empty query shows every exam");
  // The page cuts a name to 80 characters before asking (cleanRequest), so only the server sees a longer one.
  const disagree = NAMES.filter(([n, ok]) => n.length <= 80 && (S.requestProblem(n) === null) !== ok);
  check(disagree.length === 0, "requestProblem: names, codes, Devanagari and & ( ) - . are fine; contact details, symbols, too short aren't", disagree);
  check(S.cleanRequest("a".repeat(81)).length === 80, "the page cuts a name to 80 characters");
  const cfg = fs.readFileSync(path.join(ROOT, "config.js"), "utf8") + fs.readFileSync(path.join(ROOT, "core", "workspace.js"), "utf8");
  check(!/EXAM_BUILD_ETA_DAYS|etaDays|usually within/.test(cfg) && !S.etaDays, "no build time is promised (no EXAM_BUILD_ETA_DAYS, no \"usually within N days\")");
  const T = await import(pathToFileURL(path.join(ROOT, "supabase", "functions", "_shared", "templates.js")).href);
  const m = T.examReadyEmail({ examName: "CAT", examUrl: "https://examstdy.com/cat/", privacyUrl: "https://examstdy.com/privacy.html" });
  const B = globalThis.SATPREP_BRAND;
  check(m.subject === "CAT practice is ready on ExamStdy" && m.text.includes("https://examstdy.com/cat/") && m.html.includes('href="https://examstdy.com/cat/"'),
    "examReadyEmail: subject \"<Exam> practice is ready on ExamStdy\", a link to the exam's path", m.subject);
  check(B.trademarkEmailLines.every(l => m.text.includes(l)) && m.html.includes(B.trademarksUrl) && /only email about your request/.test(m.text) && !/<script|<img/i.test(m.html),
    "examReadyEmail: the brand footer and trademark lines; says it's the only email; no images or scripts");
  const xm = T.examReadyEmail({ examName: "<b>x</b>", examUrl: "https://examstdy.com/x/", privacyUrl: "https://examstdy.com/privacy.html" });
  check(!xm.html.includes("<b>x</b>"), "examReadyEmail: the exam's name is escaped in the HTML");
  const ui = ["index.html", "core/workspace.js", "core/exam-search.js", "account.js"].map(f => fs.readFileSync(path.join(ROOT, f), "utf8")).join("\n");
  check(!/\bvot(e|es|ed|ing)\b/i.test(ui), "no vote wording in the page or its scripts");
  const idx = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  check(!/exam-search-go|Find my exam|examRequestForm|examRequestName/.test(idx) && /id="examBuild"/.test(idx) && /id="acctExamRequests"/.test(idx),
    "index.html: no \"Find my exam\" button and no second text box; #examBuild and Settings' \"Exams you asked for\"");
  const priv = fs.readFileSync(path.join(ROOT, "privacy.html"), "utf8");
  check(/Email me … when it's ready/.test(priv) && /180 days/.test(priv) && /Exams you asked for/.test(priv) && /<b>180 days<\/b> after you asked/.test(priv),
    "privacy.html: the opt-in link, deleted after the email or 180 days, stopped in Settings; a retention row");
  check(/IP address \(its key changes every day, and after 2 days, when its key is deleted, it can't be linked to the address\) and, if you're signed in, your account's ID/.test(priv) && /IP code and account ID/.test(priv) && !/can't be turned back/.test(priv),
    "privacy.html: the request limit keeps the IP code AND (signed in) the account ID; unlinkable once the key is deleted");
  check(/<b>30 days<\/b> after we reject it/.test(priv) && /<b>180 days<\/b> after it was first made/.test(priv), "privacy.html: rejected requests go after 30 days, unacted ones after 180");
  const sw = /const SHELL_VERSION = "(\d+)"/.exec(fs.readFileSync(path.join(ROOT, "sw.js"), "utf8"));
  check(sw && Number(sw[1]) >= 57, "sw.js SHELL_VERSION bumped (57 or later)", sw && sw[1]);
}

// ── sql ──
async function sql() {
  const db = await pglite();
  const q = async (s, p) => { try { return { rows: (await db.query(s, p)).rows }; } catch (e) { return { error: e.message }; } };
  const mk = async (email, meta) => (await db.query("insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id", [email, JSON.stringify(meta || {})])).rows[0].id;
  const as = async (role, uid, fn, headers) => {
    await db.exec(`set role ${role}; select set_config('request.jwt.claim.sub', '${uid || ""}', false); select set_config('request.headers', '${headers ? JSON.stringify(headers).replace(/'/g, "''") : ""}', false);`);
    try { return await fn(); } finally { await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false); select set_config('request.headers', '', false);"); }
  };
  const req = (name, notify) => q("select public.request_exam_build($1, $2) r", [name, notify]).then(r => (r.error ? { error: r.error } : r.rows[0].r));
  const waiters = async () => (await db.query("select w.user_id, r.name_norm from public.exam_build_waiters w join public.exam_build_requests r on r.id = w.request_id order by 2")).rows;
  const reset = () => db.exec("delete from public.exam_build_rate; delete from public.exam_build_waiters; delete from public.exam_build_requests;");

  const adult = await mk("adult@example.com", { birth_year: Y - 30, country: "IN" });
  const adult2 = await mk("adult2@example.com", { birth_year: Y - 40, country: "GB" });
  await setMinor(db, true);
  const teen = await madeBeforeTeen(db, await mk("teen@example.com", { birth_year: Y - 30, country: "GB" }), Y - 15); // made before: held
  const par = await mk("parent@example.com", { birth_year: Y - 40, country: "IN", account_role: "parent" });
  await setMinor(db, false);

  // Validation: the same answers as the page's requestProblem.
  const { S } = loadSearch();
  const disagree = [];
  for (const [n, ok] of NAMES) {
    const r = await as("anon", null, () => req(n, false));
    if ((r.state === "ok") !== ok || (n.length <= 80 && (S.requestProblem(n) === null) !== ok)) disagree.push([n, r]);
  }
  check(disagree.length === 0, "request_exam_build: refuses (state invalid) exactly the names requestProblem refuses; Devanagari, codes and & ( ) - . pass", disagree);
  await reset();
  const r1 = await as("anon", null, () => req("  CAT   Exam ", false));
  const r2 = await as("authenticated", adult, () => req("cat exam", false));
  const row = (await db.query("select * from public.exam_build_requests")).rows;
  check(r1.state === "ok" && r1.status === "queued" && r1.notify === false && r2.state === "ok" && row.length === 1 && row[0].name_norm === "cat exam" && row[0].display_name === "CAT Exam" && row[0].request_count === 2,
    "request_exam_build: spaces squeezed, one row per name whatever the case, counted twice, queued", { r1, r2, row });
  check(!/adult|@|uuid/.test(JSON.stringify(Object.keys(row[0]))) && JSON.stringify(row[0]).indexOf(adult) < 0, "exam_build_requests: nothing about who asked", Object.keys(row[0]));

  // Rate limit: 5 a day per account.
  await reset();
  const per = [];
  for (let i = 0; i < 6; i++) per.push((await as("authenticated", adult, () => req("exam " + i, false))).state);
  check(per.slice(0, 5).every(s => s === "ok") && per[5] === "limited", "rate limit: an account's 6th request today is refused (limited)", per);
  check((await as("authenticated", adult2, () => req("exam 9", false))).state === "ok", "rate limit: another account still may");
  await db.query("update public.exam_build_rate set day = current_date - 1");
  check((await as("authenticated", adult, () => req("exam 7", false))).state === "ok", "rate limit: a new day, a new allowance");
  // ... and per IP address (as a keyed code; the address isn't stored).
  await reset();
  const ipA = { "x-forwarded-for": "203.0.113.5, 10.0.0.1" }, ipB = { "x-forwarded-for": "198.51.100.7" };
  const byIp = [];
  for (let i = 0; i < 6; i++) byIp.push((await as("anon", null, () => req("ip exam " + i, false), ipA)).state);
  check(byIp.slice(0, 5).every(s => s === "ok") && byIp[5] === "limited", "rate limit: the 6th request today from one IP address is refused, signed out", byIp);
  check((await as("authenticated", adult2, () => req("ip exam 9", false), ipA)).state === "limited", "rate limit: ... and signed in from that address (per IP as well as per account)");
  check((await as("anon", null, () => req("ip exam 8", false), ipB)).state === "ok", "rate limit: another IP address still may");
  const rate = (await db.query("select caller from public.exam_build_rate")).rows.map(r => r.caller);
  check(rate.some(c => /^ip:[0-9a-f]{64}$/.test(c)) && !rate.some(c => /203\.0\.113|198\.51/.test(c)), "rate limit: the IP is kept only as a 64-character keyed code, never the address", rate);
  check((await db.query("select count(*)::int n from public.exam_build_salt")).rows[0].n === 1, "rate limit: one key for today (exam_build_salt)");
  // No account and no IP: one shared allowance of 200.
  await reset();
  let anonOk = 0;
  for (let i = 0; i < 6; i++) if ((await as("anon", null, () => req("anon exam " + i, false))).state === "ok") anonOk++;
  check(anonOk === 6, "rate limit: a caller with no account and no IP shares the 'anon' allowance (more than 5)");
  await db.query("update public.exam_build_rate set n = 200 where caller = 'anon'");
  check((await as("anon", null, () => req("anon exam 99", false))).state === "limited", "rate limit: ... of 200 a day");

  // Waiters: adults only.
  await reset();
  const w1 = await as("authenticated", adult, () => req("Olympiads", true));
  const w0 = await as("authenticated", adult2, () => req("Olympiads", false));
  const wa = await as("anon", null, () => req("Olympiads", true));
  const wt = await as("authenticated", teen, () => req("Olympiads", true));
  const wp = await as("authenticated", par, () => req("Olympiads", true));
  let w = await waiters();
  check(w1.notify === true && w0.notify === false && wa.notify === false && wt.notify === false && wp.notify === false && w.length === 1 && w[0].user_id === adult,
    "waiters: only the adult who asked to be emailed; none for a name-only request, anon, an under-18 (held) or a parent account", { w1, w0, wa, wt, wp, w });
  check(wt.state === "ok" && wp.state === "ok" && (await db.query("select request_count from public.exam_build_requests")).rows[0].request_count === 5, "waiters: the others' requests still count");
  await setMinor(db, true);
  const wt2 = await as("authenticated", teen, () => req("Olympiads", true));
  check(wt2.notify === false && (await waiters()).length === 1, "waiters: with minor accounts on, a 15-year-old still gets no email (adults only)", wt2);
  await setMinor(db, false);
  const again = await as("authenticated", adult, () => req("olympiads", true));
  check(again.notify === true && (await waiters()).length === 1, "waiters: asking again keeps one waiter");
  const rid = (await db.query("select id from public.exam_build_requests where name_norm = 'olympiads'")).rows[0].id;

  // my_exam_requests / stop_exam_request.
  await as("authenticated", adult2, () => req("Bank PO", true));
  const mine = await as("authenticated", adult, () => q("select * from public.my_exam_requests()"));
  check(mine.rows && mine.rows.length === 1 && mine.rows[0].name === "Olympiads" && mine.rows[0].status === "queued" && mine.rows[0].reason === null && mine.rows[0].pack_id === null,
    "my_exam_requests: the caller's waiting requests with their status (not another account's)", mine);
  check(!!(await as("anon", null, () => q("select * from public.my_exam_requests()"))).error, "my_exam_requests: anon can't call it");
  const bankId = (await db.query("select id from public.exam_build_requests where name_norm = 'bank po'")).rows[0].id;
  check((await as("authenticated", adult, () => q("select public.stop_exam_request($1) r", [bankId]))).rows[0].r === false
    && (await waiters()).length === 2, "stop_exam_request: can't remove another account's waiter");
  check(!!(await as("anon", null, () => q("select public.stop_exam_request($1)", [rid]))).error, "stop_exam_request: anon can't call it");

  // The owner's RPCs: service role only, with their checks.
  for (const [role, uid] of [["anon", null], ["authenticated", adult]]) {
    const denied = [];
    for (const s of ["select * from public.list_exam_build_queue()", `select public.set_exam_build_status('${rid}', 'live', 'olympiads', null)`, "select * from public.exam_build_due(10)",
      `select public.exam_build_claim('${rid}', '${adult}')`, "select public.purge_exam_build_waiters()", "select public.exam_build_clean('x')", `select public.exam_build_adult('${adult}')`, "select public.exam_build_caller_ip()"]) {
      if (!(await as(role, uid, () => q(s))).error) denied.push(s);
    }
    check(denied.length === 0, `owner's RPCs and helpers: ${role} can't call any of them`, denied);
    const rls = [];
    for (const t of ["exam_build_requests", "exam_build_waiters", "exam_build_rate", "exam_build_salt"]) {
      const r = await as(role, uid, () => q(`select * from public.${t}`));
      const ins = await as(role, uid, () => q(`delete from public.${t} returning 1`));
      if (!r.error || !ins.error) rls.push(t);
    }
    check(rls.length === 0, `RLS: ${role} can't read or delete rows of the exam-builder tables`, rls);
    const up = await as(role, uid, () => q("update public.exam_build_requests set status = 'live', pack_id = 'x'"));
    const insW = await as(role, uid, () => q("insert into public.exam_build_waiters (request_id, user_id) values ($1, $2)", [rid, adult2]));
    check(!!up.error && !!insW.error, `RLS: ${role} can't change a request's status or add a waiter directly`);
  }
  const bad = [];
  for (const [st, pk, why, nm] of [["done", null, null, "X"], ["live", null, null, "X"], ["live", "Bad Id", null, "X"], ["live", "olympiads", null, null], ["live", "olympiads", null, " "], ["rejected", null, "  ", null]]) {
    if (!(await q("select public.set_exam_build_status($1, $2, $3, $4, $5)", [rid, st, pk, why, nm])).error) bad.push([st, pk, nm]);
  }
  if (!(await q("select public.set_exam_build_status(gen_random_uuid(), 'checking')")).error) bad.push("unknown id");
  check(bad.length === 0, "set_exam_build_status: refuses an unknown status, live without a pack id or a display name, rejected without a reason, an unknown request", bad);
  const okSet = (await q("select public.set_exam_build_status($1, 'checking') r", [rid])).rows[0].r;
  const queue = (await q("select * from public.list_exam_build_queue()")).rows;
  check(okSet.status === "checking" && queue[0].display_name === "Olympiads" && queue[0].waiters === 1 && queue.find(x => x.name_norm === "bank po").waiters === 1,
    "list_exam_build_queue: the owner's queue, with each request's waiting count (checking first)", queue.map(x => [x.name_norm, x.status, x.waiters]));
  await q("select public.set_exam_build_status($1, 'rejected', null, 'Not a public exam with an official syllabus') r", [bankId]);
  const rej = await as("authenticated", adult2, () => q("select * from public.my_exam_requests()"));
  check(rej.rows[0].status === "rejected" && /official syllabus/.test(rej.rows[0].reason), "my_exam_requests: a rejected request shows its reason", rej.rows);
  const wr = await as("authenticated", adult, () => req("Bank PO", true));
  check(wr.notify === false && wr.status === "rejected", "waiters: none for a rejected request", wr);
  const pre = await as("authenticated", adult, () => q("select * from public.my_exam_requests()"));
  check(pre.rows[0].name === "Olympiads", "my_exam_requests: the requested wording until it's live");
  await q("select public.set_exam_build_status($1, 'live', 'olympiads', null, 'Science and Maths Olympiads') r", [rid]);
  const live = await as("authenticated", adult, () => q("select * from public.my_exam_requests()"));
  check(live.rows[0].status === "live" && live.rows[0].pack_id === "olympiads" && live.rows[0].name === "Science and Maths Olympiads", "my_exam_requests: a live request shows its pack and the curated name");
  const due = (await q("select * from public.exam_build_due(50)")).rows;
  check(due.length === 1 && due[0].user_id === adult && due[0].pack_id === "olympiads" && due[0].display_name === "Science and Maths Olympiads", "exam_build_due: the adult waiting on the live request, with the curated name (not the visitor's text)", due);
  check((await q("select public.exam_build_claim($1, $2) c", [rid, adult])).rows[0].c === true && (await q("select public.exam_build_claim($1, $2) c", [rid, adult])).rows[0].c === false
    && (await q("select * from public.exam_build_due(50)")).rows.length === 0, "exam_build_claim: claims once; a claimed email isn't due again (for an hour)");
  const mineAfter = await as("authenticated", adult, () => q("select * from public.my_exam_requests()"));
  check(mineAfter.rows.length === 0, "my_exam_requests: a claimed (notified) request leaves the list");
  // A held account waiting on a live request is never due.
  await db.query("insert into public.exam_build_waiters (request_id, user_id) values ($1, $2)", [rid, teen]);
  check((await q("select * from public.exam_build_due(50)")).rows.length === 0, "exam_build_due: never a held or under-18 account (even with a waiter row)");
  check((await as("authenticated", adult, () => q("select public.stop_exam_request($1) r", [rid]))).rows[0].r === true, "stop_exam_request: removes the caller's own waiter");

  // Retention.
  await reset();
  await as("authenticated", adult, () => req("Old exam", true));
  await as("authenticated", adult2, () => req("Old exam", true));
  await as("authenticated", adult2, () => req("Newer exam", true));
  await db.query("update public.exam_build_waiters set created_at = now() - interval '181 days' where user_id = $1", [adult]);
  await db.query("update public.exam_build_waiters set created_at = now() - interval '179 days' where user_id = $1 and request_id = (select id from public.exam_build_requests where name_norm = 'old exam')", [adult2]);
  await db.query("update public.exam_build_waiters set notified_at = now() - interval '2 days' where request_id = (select id from public.exam_build_requests where name_norm = 'newer exam')");
  await db.exec("insert into public.exam_build_rate (caller, day, n) values ('anon', current_date - 3, 4); insert into public.exam_build_salt (day, salt) values (current_date - 3, 'x');");
  const n = (await q("select public.purge_exam_build_waiters() n")).rows[0].n;
  const left = await waiters();
  check(n === 2 && left.length === 1 && left[0].user_id === adult2 && left[0].name_norm === "old exam", "retention: a waiter 181 days old and a claim 2 days old go; one 179 days old stays", { n, left });
  check((await db.query("select count(*)::int n from public.exam_build_rate where day < current_date - 1")).rows[0].n === 0 && (await db.query("select count(*)::int n from public.exam_build_salt where day < current_date - 1")).rows[0].n === 0,
    "retention: rate counts and IP keys older than 2 days go");
  check((await db.query("select count(*)::int n from public.exam_build_requests")).rows[0].n === 2, "retention: recent requests (names and counts, no one in them) stay");
  await db.query("delete from auth.users where id = $1", [adult2]);
  check((await waiters()).every(w => w.user_id !== adult2), "deleting the account deletes its waiters (on delete cascade)");
  // Old requests: rejected 30 days ago, never acted on in 180 days.
  await db.query("delete from public.exam_build_rate");
  for (const n of ["Rej old", "Rej new", "Queued old", "Queued new", "Building old"]) await as("authenticated", adult, () => req(n, true));
  await db.query("update public.exam_build_requests set status = 'rejected', reason = 'x', status_at = now() - interval '31 days' where name_norm = 'rej old'");
  await db.query("update public.exam_build_requests set status = 'rejected', reason = 'x', status_at = now() - interval '29 days' where name_norm = 'rej new'");
  await db.query("update public.exam_build_requests set created_at = now() - interval '181 days' where name_norm in ('queued old', 'building old')");
  await db.query("update public.exam_build_requests set status = 'building' where name_norm = 'building old'");
  await q("select public.purge_exam_build_waiters()");
  const kept = (await db.query("select name_norm from public.exam_build_requests order by 1")).rows.map(r => r.name_norm);
  check(!kept.includes("rej old") && !kept.includes("queued old") && kept.includes("rej new") && kept.includes("queued new") && kept.includes("building old")
    && (await db.query("select count(*)::int n from public.exam_build_waiters w left join public.exam_build_requests r on r.id = w.request_id where r.id is null")).rows[0].n === 0,
    "retention: a request rejected 31 days ago and one queued for 181 days go (with their waiters); newer ones and one being built stay", kept);


  // request_exam(): the earlier name-only counter still works.
  check((await as("anon", null, () => q("select public.request_exam('Bank PO') r"))).rows[0].r === true && !!(await as("anon", null, () => q("select public.request_exam('me@x.com')"))).error,
    "request_exam (pages cached before this release): a name-only request; a contact-like name still raises");

  // The earlier counts migrated in.
  const old = await pglite("20261118000003_purge_unfinished_signups.sql");
  await old.query("insert into public.exam_requests (name, requests) values ('cat exam', 4), ('clat 2027', 2), ('mail me at x@y.com', 1), ('ओलंपियाड', 3)");
  await old.exec(fs.readFileSync(path.join(MIG, "20261118000004_exam_builder.sql"), "utf8"));
  const moved = (await old.query("select name_norm, request_count, status from public.exam_build_requests order by 1")).rows;
  check(JSON.stringify(moved.map(r => [r.name_norm, r.request_count, r.status])) === JSON.stringify([["cat exam", 4, "queued"], ["clat 2027", 2, "queued"], ["ओलंपियाड", 3, "queued"]])
    && !(await old.query("select to_regclass('public.exam_requests') t")).rows[0].t,
    "migration: the earlier exam_requests counts move into exam_build_requests (queued; a contact-like name is dropped), and exam_requests goes", moved);
  await old.exec(fs.readFileSync(path.join(MIG, "20261118000004_exam_builder.sql"), "utf8"));
  check((await old.query("select count(*)::int n from public.exam_build_requests")).rows[0].n === 3, "migration: runs twice without harm");
}

// ── edge ──
async function edge() {
  require("node:module").register(pathToFileURL(path.join(__dirname, "edge", "hooks.mjs")).href);
  const ENV = { SITE_URL: "https://app.test/", SITE_ORIGINS: "https://app.test", SUPABASE_URL: "https://proj.test", SUPABASE_SERVICE_ROLE_KEY: "service", SUPABASE_ANON_KEY: "anon",
    RESEND_API_KEY: "re_test", EMAIL_FROM: "App <reports@mail.test>", CRON_SECRET: "cron-secret", TOKEN_SECRET: "token-secret-test", RAZORPAY_KEY_ID: "", RAZORPAY_KEY_SECRET: "" };
  const handlers = {};
  globalThis.Deno = { env: { get: (k) => ENV[k] }, serve: (h) => { handlers.current = h; } };
  const mails = [];
  let failNext = 0;
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, init = {}) => {
    if (String(url) === "https://api.resend.com/emails") {
      if (failNext > 0) { failNext--; return new Response(JSON.stringify({ message: "rate limited" }), { status: 429 }); }
      mails.push(JSON.parse(init.body));
      return new Response(JSON.stringify({ id: "em" }), { status: 200 });
    }
    return realFetch(url, init);
  };
  const db = await pglite();
  globalThis.__EDGE_DB = db;
  handlers.current = null;
  await import(pathToFileURL(path.join(ROOT, "supabase", "functions", "daily-report", "index.ts")).href);
  const run = async () => {
    const res = await handlers.current(new Request("https://proj.test/functions/v1/daily-report", { method: "POST", headers: { "x-cron-secret": ENV.CRON_SECRET } }));
    return { status: res.status, body: await res.json().catch(() => null) };
  };
  const mk = async (email, meta) => (await db.query("insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id", [email, JSON.stringify(meta)])).rows[0].id;
  const adult = await mk("ready-adult@example.com", { birth_year: Y - 30, country: "IN" });
  const adult2 = await mk("ready-adult2@example.com", { birth_year: Y - 22, country: "IN" });
  await setMinor(db, true);
  const teen = await madeBeforeTeen(db, await mk("ready-teen@example.com", { birth_year: Y - 30, country: "GB" }), Y - 16);
  await setMinor(db, false);
  const ask = async (uid, name) => {
    await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${uid}', false);`);
    try { return (await db.query("select public.request_exam_build($1, true) r", [name])).rows[0].r; } finally { await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false);"); }
  };
  await ask(adult, "CAT");
  await ask(adult2, "CAT");
  await ask(adult, "Bank PO");
  const cat = (await db.query("select id from public.exam_build_requests where name_norm = 'cat'")).rows[0].id;
  await db.query("insert into public.exam_build_waiters (request_id, user_id) values ($1, $2)", [cat, teen]);   // a held account (not via the RPC)
  let m0 = mails.length;
  const r0 = await run();
  check(r0.status === 200 && mails.length === m0 && r0.body.examBuilds && r0.body.examBuilds.sent === 0, "notifier: nothing while no request is live", r0.body && r0.body.examBuilds);
  await db.query("select public.set_exam_build_status($1, 'live', 'cat', null, 'CAT (Common Admission Test)')", [cat]);
  failNext = 1;   // the first send fails
  m0 = mails.length;
  const r1 = await run();
  const sent1 = mails.slice(m0);
  check(r1.body.examBuilds.due === 2 && r1.body.examBuilds.sent === 1 && r1.body.examBuilds.failed === 1 && sent1.length === 1, "notifier: two adults due; one sent, one failed send", r1.body.examBuilds);
  const left1 = (await db.query("select user_id, notified_at from public.exam_build_waiters where request_id = $1 order by user_id", [cat])).rows;
  check(left1.length === 2 && left1.every(r => r.notified_at === null) && left1.some(r => r.user_id === teen), "notifier: the sent one's waiter is deleted; the failed one is released (notified_at null); the held one is untouched", left1);
  const msg = sent1[0];
  check(msg.subject === "CAT (Common Admission Test) practice is ready on ExamStdy" && msg.text.includes("https://app.test/cat/") && msg.html.includes("https://app.test/cat/") && /example\.com$/.test([].concat(msg.to)[0]),
    "notifier: subject with the curated name (\"CAT (Common Admission Test) practice is ready on ExamStdy\"), not the visitor's text, a link to the exam's path, to the account's address", { to: msg.to, subject: msg.subject });
  check(globalThis.SATPREP_BRAND.trademarkEmailLines.every(l => msg.text.includes(l)) && msg.html.includes("privacy.html"), "notifier: the brand footer, trademark lines and privacy link");
  m0 = mails.length;
  const r2 = await run();
  const sent2 = mails.slice(m0).map(m => [].concat(m.to)[0]);
  check(r2.body.examBuilds.sent === 1 && sent2.length === 1 && !sent2.includes("ready-teen@example.com"), "notifier: the failed one is sent the next hour", sent2);
  const all = mails.map(m => [].concat(m.to)[0]);
  check(all.filter(t => t === "ready-adult@example.com").length === 1 && all.filter(t => t === "ready-adult2@example.com").length === 1 && !all.includes("ready-teen@example.com"),
    "notifier: each adult exactly once; never the held under-18", all);
  m0 = mails.length;
  const r3 = await run();
  check(mails.length === m0 && r3.body.examBuilds.due === 0, "notifier: nothing twice", r3.body.examBuilds);
  check((await db.query("select count(*)::int n from public.exam_build_waiters w join public.exam_build_requests r on r.id = w.request_id where r.name_norm = 'bank po'")).rows[0].n === 1,
    "notifier: a request that isn't live keeps its waiter, unemailed");
  await db.query("update public.exam_build_waiters set created_at = now() - interval '200 days'");
  const r4 = await run();
  check(r4.body.examBuilds.purged === 2 && (await db.query("select count(*)::int n from public.exam_build_waiters")).rows[0].n === 0, "notifier run: retention deletes waiters older than 180 days", r4.body.examBuilds);
  const dry = await handlers.current(new Request("https://proj.test/functions/v1/daily-report?dry=1", { method: "POST", headers: { "x-cron-secret": ENV.CRON_SECRET } }));
  check(dry.status === 200 && !(await dry.json()).examBuilds, "notifier: a dry run sends nothing");
  const deny = await handlers.current(new Request("https://proj.test/functions/v1/daily-report", { method: "POST" }));
  check(deny.status === 403, "daily-report still needs the cron secret");
}

// ── mock (Node) ──
async function mock() {
  global.location = { protocol: "file:", hostname: "", origin: "file://", pathname: ROOT + "/index.html", search: "", hash: "" };
  global.CONSENT = require(path.join(ROOT, "consent.js"));
  global.SATPREP_TEST_HOOK = { backend: "mock", paused: false, autologin: "9" };
  require(path.join(ROOT, "core", "storage-keys.js"));
  require(path.join(ROOT, "supabase", "functions", "_shared", "family-core.js"));
  loadSearch();
  require(path.join(ROOT, "backend.js"));
  const B = globalThis.SATPREP_BACKEND;
  const be = B.create();
  await be.init();
  const r = await be.requestExamBuild("Olympiads", true);
  const bad = await be.requestExamBuild("kid@example.com", true);
  check(r.state === "ok" && r.notify === true && bad.state === "invalid", "mock: an adult's request with the email option makes a waiter; a contact-like name is invalid", { r, bad });
  let mine = await be.myExamRequests();
  check(mine.length === 1 && mine[0].name === "Olympiads" && mine[0].status === "queued", "mock: myExamRequests lists it", mine);
  const lim = [];
  for (let i = 0; i < 5; i++) lim.push((await be.requestExamBuild("exam " + i, false)).state);
  check(lim.slice(0, 4).every(s => s === "ok") && lim[4] === "limited", "mock: 5 requests a day per account", lim);
  let bad2 = "ok"; try { await be.mockSetExamBuildStatus("olympiads", "live", null, null, "Olympiads"); } catch (e) { bad2 = e.code; }
  let bad3 = "ok"; try { await be.mockSetExamBuildStatus("olympiads", "live", "olympiads"); } catch (e) { bad3 = e.code; }
  check(bad2 === "invalid" && bad3 === "invalid", "mock: live needs a pack id and a display name");
  await be.mockSetExamBuildStatus("olympiads", "live", "olympiads", null, "Science Olympiads");
  check((await be.myExamRequests())[0].status === "live" && (await be.myExamRequests())[0].name === "Science Olympiads", "mock: the owner's status change shows, with the curated name");
  const sent = await be.mockNotifyExamBuilds();
  const mail = (await be.outbox()).find(m => /practice is ready/.test(m.subject));
  check(sent === 1 && mail && mail.subject === "Science Olympiads practice is ready on ExamStdy" && /olympiads\//.test(mail.text) && (await be.myExamRequests()).length === 0,
    "mock: the ready email goes to the inbox once and the request leaves the list", mail && mail.subject);
  check((await be.mockNotifyExamBuilds()) === 0, "mock: nothing twice");
  await be.requestExamBuild("Bank PO", true).catch(() => null);
  const ex = await be.exportMyData();
  check(Array.isArray(ex.exam_requests), "mock: the data download has exam_requests", ex.exam_requests);
  // An under-18 account from before the switch: no waiter.
  global.SATPREP_TEST_HOOK = { backend: "mock", paused: false, autologin: "9", consent: "pending" };
  const be2 = B.create();
  await be2.init();
  const k = await be2.requestExamBuild("CAT", true);
  check(k.state === "ok" && k.notify === false && (await be2.myExamRequests()).length === 0, "mock: an under-18 account's request counts, with no waiter", k);
  await be2.signOut();
  const anon = await be2.requestExamBuild("CAT", true);
  check(anon.state === "ok" && anon.notify === false, "mock: signed out, a name-only request", anon);
}

// ── browser ──
async function browser() {
  const RS = require("./route-server");
  const PORT = Number(process.env.EXAM_BUILDER_PORT || 5661);
  const { server } = await RS.start({ port: PORT });
  const BASE = `http://127.0.0.1:${PORT}/`;
  const OUT = process.env.EXAM_BUILDER_SHOTS || path.join(L.SHOTS, "builder");
  fs.mkdirSync(OUT, { recursive: true });
  const realErrors = (log) => [...log.errors, ...log.console.filter(c => /^error/.test(c) && !/desmos|favicon/i.test(c))];
  const search = (page, q) => page.$eval("#examSearch", (el, v) => { el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); }, q);
  const state = (page) => page.evaluate(() => {
    const b = document.getElementById("examBuild");
    const vis = (el) => !!el && el.getClientRects().length > 0;
    return {
      shown: vis(b), text: b.innerText, chips: [...b.querySelectorAll(".xb-chip")].map(x => x.dataset.buildExam),
      related: [...b.querySelectorAll(".xb-rel")].map(x => x.dataset.buildExam), tick: document.getElementById("examBuildNotify"),
      ticked: !!(document.getElementById("examBuildNotify") || {}).checked, hasTick: !!document.getElementById("examBuildNotify"),
      label: (b.querySelector(".xb-check") || {}).textContent || "", go: (document.getElementById("examBuildGo") || {}).textContent || "",
      done: (document.getElementById("examBuildDone") || {}).textContent || "", title: document.getElementById("examListTitle").textContent,
      cards: document.querySelectorAll("#examList .exam-option").length, vote: /\bvot(e|ing)\b/i.test(document.getElementById("examPicker").innerText),
      hscroll: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1, find: !!document.querySelector(".exam-search-go"),
      extraBox: document.querySelectorAll("#examPicker input:not(#examSearch):not([type=checkbox])").length,
    };
  });
  const open = async (opts) => {
    const { browser } = await L.launch({ exam: null, viewport: opts.viewport, autologin: opts.signedIn ? undefined : false, hook: opts.hook });
    const page = await browser.newPage();
    const log = L.instrument(page);
    if (opts.viewport.width < 600) await page.emulate({ viewport: { ...opts.viewport, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }, userAgent: await browser.userAgent() });
    if (!opts.signedIn) await page.evaluateOnNewDocument((h) => { window.SATPREP_TEST_HOOK = Object.assign({}, window.SATPREP_TEST_HOOK || {}, h); }, { backend: "mock", paused: false, features: { firstVisit: true } });
    // A known under-18 on this device: a child practised here (satprep:known-minor; the device's age entry is gone, owner 2026-11-19).
    if (opts.minor) await page.evaluateOnNewDocument(() => { try { localStorage.setItem("satprep:known-minor", "1"); } catch (_) {} });
    await page.goto(BASE, { waitUntil: "networkidle0" });
    if (opts.held) await sleep(1500); else await L.waitScreen(page, "examPicker");
    await sleep(300);
    return { browser, page, log };
  };
  const shot = (page, name) => page.screenshot({ path: path.join(OUT, name + ".png") });

  try {
    for (const vp of [{ width: 1440, height: 900, tag: "1440" }, { width: 390, height: 844, tag: "390" }]) {
      const viewport = { width: vp.width, height: vp.height };
      // Signed in (an adult): "Olympiad", before and after Request.
      {
        const { browser: br, page, log } = await open({ viewport, signedIn: true });
        await search(page, "Olympiad");
        const s = await state(page);
        check(s.shown && /We don't have Olympiads yet/.test(s.text) && /We'll review the request, and if it's a public exam with an official syllabus, we'll build practice for it\./.test(s.text) && s.go === "Request Olympiads",
          `${vp.tag} signed in, "Olympiad": "We don't have Olympiads yet", "Request Olympiads"`, s.text);
        check(s.hasTick && !s.ticked && /^\s*Email me at au•••@example\.test when it's ready\s*$/.test(s.label), `${vp.tag} signed in: "Email me at <masked email> when it's ready", not ticked`, s.label);
        const pl = await page.evaluate(() => { const a = document.querySelector("#examBuild .xb-consent .xb-privacy"), c = document.querySelector("#examBuild .xb-check"); return a && c ? { href: a.getAttribute("href"), text: a.textContent, near: Math.abs(a.getBoundingClientRect().top - c.getBoundingClientRect().top) < 60 } : null; });
        check(pl && pl.href === "privacy.html" && pl.text === "Privacy notice" && pl.near, `${vp.tag} signed in: a "Privacy notice" link right next to the email checkbox`, pl);
        check(s.related.join() === "jee-main,jee-adv,neet" && /Meanwhile, these practise similar subjects/.test(s.text) && s.title === "All exams" && s.cards >= 7 /* 7 before the two MSSE exams were listed (2026-12-11): 9 */ && /See all exams/.test(s.text),
          `${vp.tag} Olympiad: related JEE Main, JEE Advanced, NEET-UG; then all exams`, s);
        check(!s.vote && !s.find && s.extraBox === 0 && !s.hscroll, `${vp.tag} Olympiad: no vote wording, no "Find my exam", no second text box, no horizontal scroll`, s);
        await shot(page, `olympiad-signed-in-before-${vp.tag}`);
        await page.click("#examBuildNotify");
        await page.click("#examBuildGo");
        await sleep(400);
        const d = await state(page);
        check(/Request received\./.test(d.done) && /If we can build practice for Olympiads, we'll email you once when it's ready\. This can take several weeks\. If it isn't ready within 180 days, we'll drop the request\./.test(d.done) && !/usually within/.test(d.done),
          `${vp.tag} after Request (ticked): the green confirmation, one email, several weeks, dropped after 180 days; no day promised`, d.done);
        const mb = await page.evaluate(async () => SATPREP_ACCOUNT.backend.mockExamBuilds());
        check(Object.keys(mb.requests).includes("olympiads") && mb.waiters.length === 1, `${vp.tag} after Request: counted, and the account waits for the email`, mb.waiters);
        check(await page.evaluate(() => document.activeElement && document.activeElement.id === "examBuildDone"), `${vp.tag} after Request: focus on the confirmation`);
        await shot(page, `olympiad-signed-in-after-${vp.tag}`);
        // Typing on with the same name keeps the confirmation.
        await search(page, "Olympiads");
        check(/Request received/.test((await state(page)).done), `${vp.tag} the confirmation stays while the search names the same exam`);
        // Settings: "Exams you asked for".
        await page.evaluate(() => document.querySelector("[data-open-settings], #settingsBtn, #appNav [data-nav=settings]").click());
        await page.waitForFunction(() => { const b = document.getElementById("acctExamRequests"); return b && !b.hidden; }, { timeout: 8000 }).catch(() => null);
        const st = await page.evaluate(() => ({ shown: !document.getElementById("acctExamRequests").hidden, items: [...document.querySelectorAll("#acctExamReqList li")].map(li => li.innerText.replace(/\s+/g, " ").trim()) }));
        check(st.shown && st.items.length === 1 && /Olympiads/.test(st.items[0]) && /Requested/.test(st.items[0]) && /Stop emails for this/.test(st.items[0]), `${vp.tag} Settings: "Exams you asked for" lists Olympiads, Requested, with "Stop emails for this"`, st);
        await page.evaluate(() => document.getElementById("acctExamRequests").scrollIntoView({ block: "center" }));
        await sleep(200);
        await shot(page, `settings-exams-you-asked-for-${vp.tag}`);
        await page.click("#acctExamReqList li button");
        await sleep(400);
        const after = await page.evaluate(async () => ({ hidden: document.getElementById("acctExamRequests").hidden, w: (await SATPREP_ACCOUNT.backend.mockExamBuilds()).waiters.length }));
        check(after.hidden && after.w === 0, `${vp.tag} "Stop emails for this" removes the waiter; the list hides when empty`, after);
        check(realErrors(log).length === 0, `${vp.tag} signed in: no console errors`, realErrors(log));
        await br.close();
      }
      // "jee mian": Did you mean.
      {
        const { browser: br, page, log } = await open({ viewport, signedIn: true });
        await search(page, "jee mian");
        const s = await state(page);
        check(/Did you mean/.test(s.text) && s.chips.join() === "jee-main,jee-adv" && /Not what you're looking for\? Request “jee mian”/.test(s.text) && !s.go && s.title === "All exams",
          `${vp.tag} "jee mian": Did you mean JEE Main, JEE Advanced; "Request “jee mian”" as a link`, s);
        await shot(page, `jee-mian-${vp.tag}`);
        await page.click("[data-build-show]");
        await sleep(200);
        const o = await state(page);
        check(/We don't have “jee mian” yet/.test(o.text) && o.go === "Request jee mian" && o.chips.length === 2, `${vp.tag} "jee mian": the link opens the request card under the suggestions`, o.text);
        await page.click("#examBuildGo");
        await sleep(400);
        const od = await state(page);
        check(/Request received/.test(od.done) && od.chips.length === 2, `${vp.tag} "jee mian": requesting it shows the confirmation under the suggestions`, od.text);
        await page.focus("#examSearch");
        await page.keyboard.press("Enter");
        await L.waitScreen(page, "examHome");
        check(await page.evaluate(() => WORKSPACE.current()) === "jee-main", `${vp.tag} "jee mian": Enter opens the first suggestion, JEE Main`);
        check(realErrors(log).length === 0, `${vp.tag} jee mian: no console errors`, realErrors(log));
        await br.close();
      }
      // Signed out: "xyz exam".
      {
        const { browser: br, page, log } = await open({ viewport, signedIn: false });
        await search(page, "xyz exam");
        const s = await state(page);
        check(/We don't have “xyz exam” yet/.test(s.text) && !s.hasTick && s.go === "Request xyz exam" && s.related.length === 0 && !s.hscroll, `${vp.tag} signed out, "xyz exam": the card, no email option, no related exams`, s);
        await shot(page, `xyz-exam-signed-out-${vp.tag}`);
        await page.click("#examBuildGo");
        await sleep(400);
        const d = await state(page);
        check(/Request received/.test(d.done) && /Sign in to get an email when it's ready/.test(d.done) && !/we'll email you/.test(d.done), `${vp.tag} signed out, after Request: "Request received" and "Sign in to get an email when it's ready"`, d.done);
        const mr = await page.evaluate(async () => SATPREP_ACCOUNT.backend.mockExamBuilds());
        check(mr.requests["xyz exam"] && mr.requests["xyz exam"].count === 1 && mr.waiters.length === 0, `${vp.tag} signed out: the name is counted, no waiter`, mr);
        await shot(page, `xyz-exam-signed-out-after-${vp.tag}`);
        check(realErrors(log).length === 0, `${vp.tag} signed out: no console errors`, realErrors(log));
        await br.close();
      }
    }
    // A known under-18 on this device (signed out, a child practised here): no email option at all.
    {
      const { browser: br, page, log } = await open({ viewport: { width: 1280, height: 800 }, signedIn: false, minor: true });
      await search(page, "Olympiad");
      const s = await state(page);
      check(s.go === "Request Olympiads" && !s.hasTick && !/email/i.test(s.text), "known under-18: a name-only request, no email option", s.text);
      await page.click("#examBuildGo");
      await sleep(400);
      const d = await state(page);
      check(/Request received/.test(d.done) && !/email|Sign in/i.test(d.done), "known under-18, after Request: just \"Request received\" (no sign-in or email prompt)", d.done);
      check(realErrors(log).length === 0, "known under-18: no console errors", realErrors(log));
      await br.close();
    }
    // A held account (an under-18's from before the switch): no email option.
    {
      const { browser: br, page, log } = await open({ viewport: { width: 1280, height: 800 }, signedIn: true, held: true, hook: { consent: "pending" } });
      const onPicker = await page.evaluate(() => !document.getElementById("examPicker").hidden);
      if (onPicker) {
        await search(page, "xyz exam");
        const s = await state(page);
        check(s.go === "Request xyz exam" && !s.hasTick, "held account: a name-only request, no email option", s.text);
        await page.click("#examBuildGo");
        await sleep(400);
        check(/Request received/.test((await state(page)).done) && !/email|Sign in/i.test((await state(page)).done), "held account, after Request: just \"Request received\"");
      } else info("held account: the picker isn't shown for it (held screen); skipped");
      check(realErrors(log).length === 0, "held account: no console errors", realErrors(log));
      await br.close();
    }
    // Typing then clearing: the card goes; with the email option ticked and unticked: just "Request received".
    {
      const { browser: br, page, log } = await open({ viewport: { width: 360, height: 640 }, signedIn: true });
      await search(page, "Some State Exam");
      check(!(await state(page)).hscroll, "360: the card fits without horizontal scroll");
      await page.click("#examBuildGo");
      await sleep(400);
      const d = await state(page);
      check(/^\s*Request received\.\s*If we can build it, it will appear here\.\s*$/.test(d.done), "signed in without ticking the email option: \"Request received. If we can build it, it will appear here.\"", d.done);
      await search(page, "");
      check(!(await state(page)).shown, "an empty search: no card");
      for (let i = 0; i < 5; i++) { await search(page, "Other exam " + i); await page.click("#examBuildGo").catch(() => null); await sleep(250); }
      const lim = await page.evaluate(() => (document.getElementById("examBuildError") || {}).textContent || "");
      check(/5 exam requests today/.test(lim), "the 6th request today shows the limit message", lim);
      check(realErrors(log).length === 0, "360: no console errors", realErrors(log));
      await br.close();
    }
  } finally {
    server.close();
  }
  info("screenshots: " + OUT);
}

(async () => {
  try {
    if (want("unit")) await unit();
    if (want("sql")) await sql();
    if (want("mock")) await mock();
    if (want("edge")) await edge();
    if (want("browser")) await browser();
  } catch (e) {
    check(false, "ran without throwing", String(e && e.stack || e).slice(0, 600));
  }
  process.exit(summary() ? 1 : 0);
})();
