#!/usr/bin/env node
/*
 * Adults-first launch (ops/launch-adults-first.md L1): with minor accounts off
 * (config.js FEATURES.minorAccounts and app_settings.minor_accounts, both
 * false by default), accounts are for students aged 18 and over only.
 *
 *   node tests/adults-first-test.js [part ...]
 *
 * Parts (all by default):
 *   unit     the flag's defaults (both config.js profiles, backend.js,
 *            core/exam-router.js), consent.js isUnder18 at the 18 boundary,
 *            the notice version, the privacy notice (no parent or child
 *            sections; the parked copy keeps them), SHELL_VERSION
 *   mock     the in-browser mock backend driven from Node: a 17-year-old (and
 *            one turning 18 this year) can't sign up or finish a profile;
 *            every family call is feature-off; no consent request; an
 *            under-18 account made before doesn't sync but exports and
 *            deletes; an adult signs up, syncs, exports and deletes; the flag
 *            on restores the consent flow
 *   sql      the migrations in PGlite: sign-up and birth-year changes refuse
 *            under-18s, consent_status_for says not_allowed, can_sync refuses
 *            held accounts, the family functions refuse, a parent sign-up is
 *            an ordinary student, the setting is private; turning it on
 *            restores each rule; account_held() (no daily reports for held
 *            accounts, 20261118000002) and purge_unfinished_signups() (an
 *            unfinished Google or email-link sign-up is deleted after a day,
 *            20261118000003)
 *   edge     the "family" and "account" Edge Functions in Node against PGlite:
 *            family answers feature-off to every action; account refuses
 *            consent requests and an under-18's contacts, still deletes;
 *            daily-report sends nothing for held accounts (an under-18, a
 *            parent, a child profile) but does for an adult, and deletes
 *            unfinished sign-ups older than a day
 *   browser  a Render-like build (tests/route-server.js, 127.0.0.1 only,
 *            ADULTS_PORT, default 5651; never 5500 or localhost): the age
 *            panel and the sign-up form send a 17-year-old to the neutral
 *            "adult-only" panel and never create an account; since sign up
 *            first (2026-11-21) there is no practising without an account:
 *            the panel says so kindly and starts nothing, a device that
 *            practised that way before gets the same message on reload (its
 *            progress untouched, no app), and that progress is set aside
 *            (never synced) when an adult signs in here; an adult signs up, syncs, exports and deletes; an under-18
 *            account made before is held (export, delete); parent and child
 *            entry points are hidden; no horizontal scroll at 360 and 1280 px;
 *            an under-18 birth year after a Google sign-in deletes that
 *            account, retrying a failed deletion (three tries, then signed
 *            out: the server's purge removes it)
 *   gis      "Continue with Google" through Google Identity Services (account.js
 *            gisMount), on a Render-like build (GIS_PORT, default 5652):
 *            with the mock (127.0.0.1) Google's script never loads and our own
 *            button stays; on the supabase profile (the page opened as
 *            http://examstdy.test:<port>, mapped to 127.0.0.1 with
 *            --host-resolver-rules, so it gets the real PRODUCTION config) every
 *            request to Supabase is answered or refused here (nothing reaches
 *            the live project: /auth/v1/settings says Google is on, the rest
 *            is aborted, the ID-token call gets an error) and Google's script is
 *            a stub served in its place: not loaded on the exam search, loaded
 *            when sign-in shows; initialize() gets the client id, a SHA-256
 *            nonce, popup mode, FedCM, no auto-select, and prompt() is never
 *            called; the official button is drawn on sign-in and sign-up (also
 *            at 360 px); the callback sends the ID token with the raw nonce
 *            (an error shows in the panel and sets GIS up with a new nonce;
 *            success reloads the page); a blocked script or a throwing
 *            initialize() leaves our own button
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
// This suite covers the switch-OFF state (adults first; and what turning parent
// accounts off again gives). config.js as committed has them ON in production
// (the switch-on release, 2026-11-19), so the build is served with them off
// (tests/route-server.js: SATPREP_MINOR_ACCOUNTS=off). The "unit" part checks
// the committed config itself; onboarding, family-pin-reset and the
// minors-picker probes cover the switch-on state.
process.env.SATPREP_MINOR_ACCOUNTS = "off";

async function pglite() {
  const { PGlite } = await import(pathToFileURL(path.join(pgliteDir(), "dist", "index.js")).href);
  const { pgcrypto } = await import(pathToFileURL(path.join(pgliteDir(), "dist", "contrib", "pgcrypto.js")).href);
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(STUBS);
  for (const f of fs.readdirSync(MIG).filter(f => f.endsWith(".sql") && !/_switch_on_/.test(f)).sort()) {
    await db.exec(fs.readFileSync(path.join(MIG, f), "utf8").replace(/create extension if not exists (pg_cron|pg_net)[^;]*;/g, ""));
  }
  return db;
}
const setMinor = (db, on) => db.exec(`update public.app_settings set minor_accounts = ${on ? "true" : "false"}`);

// ── unit ──
function unit() {
  const C = require(path.join(ROOT, "consent.js"));
  check(C.ADULT_AGE === 18 && C.isUnder18(Y - 17) && C.isUnder18(Y - 18) && !C.isUnder18(Y - 19) && C.isUnder18(2010, 2026) && C.isUnder18(2008, 2026) && !C.isUnder18(2007, 2026),
    "consent.js isUnder18: 17, and 18 this year (birthday maybe not yet), are under 18; 19 this year isn't (the needsConsent rule)");
  // Both profiles of config.js.
  const prof = (host) => { const self = { location: { hostname: host } }; Function("self", fs.readFileSync(path.join(ROOT, "config.js"), "utf8"))(self); return self.SATPREP_CONFIG; };
  const prod = prof("examstdy.com"), dev = prof("localhost");
  // Switch-on release (owner, 2026-11-19): parent accounts on in PRODUCTION (with migration 20261130000001_switch_on_minor_accounts.sql); DEVELOPMENT stays off.
  check(prod.FEATURES.minorAccounts === true && dev.FEATURES.minorAccounts === false && fs.existsSync(path.join(ROOT, "supabase", "migrations", "20261130000001_switch_on_minor_accounts.sql")),
    "config.js: FEATURES.minorAccounts is true in PRODUCTION (with the switch-on migration), false in DEVELOPMENT");
  check(prod.DEMO_MODE === false && dev.DEMO_MODE === false && /oegcdncigoicbfofmocl/.test(prod.SUPABASE_URL) && prof("127.0.0.1").SUPABASE_URL === "", "config.js: launch (2026-11-17): PRODUCTION is live on examstdy-prod (DEMO_MODE false); test hosts get no Supabase address");
  const T = fs.readFileSync(path.join(ROOT, "supabase", "functions", "_shared", "templates.js"), "utf8");
  check(C.CONSENT_NOTICE_VERSION === "2026-12-a" && /export const CONSENT_NOTICE_VERSION = "2026-12-a";/.test(T), "notice version 2026-12-a (parent accounts) in consent.js and templates.js");
  const priv = fs.readFileSync(path.join(ROOT, "privacy.html"), "utf8");
  // Parent accounts launch (2026-11-19): the notice covers them; under-18s elsewhere still practise without an account.
  check(/<h2>Under 18<\/h2>/.test(priv) && /<h2( id="parents")?>Parents and child profiles<\/h2>/.test(priv) && /13 to 17/.test(priv) && /Who's practising/.test(priv) && /without an account/.test(priv) && !/card check|Stripe|PARKED|\[legal/i.test(priv),
    "privacy.html: accounts for adults; parents in India add children aged 13 to 17; under-18s elsewhere practise without an account; no card-check text, no draft markers");
  check(!fs.existsSync(path.join(ROOT, "docs", "parked", "privacy-minor-accounts.html")), "the parked privacy draft is gone (published as privacy.html)");
  const ry = fs.readFileSync(path.join(ROOT, "render.yaml"), "utf8");
  check(!/docs\//.test(/buildCommand: >-([\s\S]*?)staticPublishPath/.exec(ry)[1]), "the parked notice isn't published (render.yaml copies no docs/)");
  const sw = /const SHELL_VERSION = "(\d+)"/.exec(fs.readFileSync(path.join(ROOT, "sw.js"), "utf8"));
  check(sw && Number(sw[1]) > 44, "sw.js SHELL_VERSION is above 44", sw && sw[1]);
  // The exam router's and the backend's defaults (no FEATURES at all: off).
  const g = { location: { protocol: "file:", hostname: "", search: "", pathname: "/", origin: "file://" } };
  const R = Function("self", "globalThis", "module", fs.readFileSync(path.join(ROOT, "core", "exam-router.js"), "utf8") + "; return self.EXAM_ROUTER;")(g, g, undefined);
  check(R.features().minorAccounts === false, "exam-router features(): minorAccounts defaults to false");
  g.SATPREP_TEST_HOOK = { features: { minorAccounts: true } };
  check(R.features().minorAccounts === true, "exam-router features(): a test hook can turn it on");
}

// ── mock (Node) ──
async function mock() {
  global.location = { protocol: "file:", hostname: "", origin: "file://", pathname: ROOT + "/index.html", search: "", hash: "" };
  global.CONSENT = require(path.join(ROOT, "consent.js"));
  global.SATPREP_TEST_HOOK = { backend: "mock", autologin: "9" };
  require(path.join(ROOT, "core", "storage-keys.js"));
  require(path.join(ROOT, "supabase", "functions", "_shared", "family-core.js"));
  require(path.join(ROOT, "backend.js"));
  const B = globalThis.SATPREP_BACKEND;
  check(B.minorAccounts() === false, "backend.js minorAccounts(): off by default");
  const be = B.create();
  await be.init();
  const code = async (fn) => { try { await fn(); return "ok"; } catch (e) { return e.code || String(e); } };
  check(await code(() => be.signUp({ email: "kid17@example.com", password: "kid-pass-1", birthYear: Y - 17, country: "IN" })) === "adults-only", "mock: a 17-year-old can't sign up (adults-only)");
  check(await code(() => be.signUp({ email: "kid18@example.com", password: "kid-pass-1", birthYear: Y - 18, country: "IN" })) === "adults-only", "mock: someone turning 18 this year can't either");
  check(await code(() => be.signUp({ email: "us30@example.com", password: "adult-pass-1", birthYear: Y - 30, country: "US" })) === "region-closed", "mock: sign-ups are in India only (an adult in the US: region-closed)");
  check((await be.outbox()).every(m => !/kid1[78]@|us30@/.test(m.to)), "mock: no email went out for them");
  await be.signInWithGoogle({ email: "gkid@example.com" });
  check(await code(() => be.completeProfile({ birthYear: Y - 15, country: "IN", grade: 9 })) === "adults-only", "mock: finishing a Google sign-up with an under-18 birth year is refused");
  check((await be.currentUser()).profile.birthYear === null, "mock: that account keeps no birth year (the page deletes it)");
  await be.deleteMyAccount();
  for (const [name, fn] of [["signUpParent", () => be.signUpParent({ email: "p@example.com", password: "parent-pass-1", birthYear: Y - 40, country: "IN" })],
    ["checkChildPin", () => be.checkChildPin({ id: "x", pin: "2580" })], ["checkParentPin", () => be.checkParentPin("2580")], ["setParentPin", () => be.setParentPin({ pin: "2580" })],
    ["parentPinSet", () => be.parentPinSet()], ["listChildren", () => be.listChildren()],
    ["addChild", () => be.addChild({ name: "Kid", exams: [], pin: "2580", noticeVersion: CONSENT.CONSENT_NOTICE_VERSION })],
    ["updateChild", () => be.updateChild({ id: "x", name: "Y" })], ["resetChildPin", () => be.resetChildPin({ id: "x", pin: "2580" })],
    ["removeChild", () => be.removeChild({ id: "x" })], ["childProgress", () => be.childProgress({ id: "x" })]]) {
    check(await code(fn) === "feature-off", "mock: " + name + " is feature-off");
  }
  // An adult, end to end.
  await be.signInWithGoogle({ email: "adult@example.com" });
  await be.completeProfile({ birthYear: Y - 25, country: "IN", grade: 12 });
  const me = await be.currentUser();
  check(me.profile.consentStatus === "not_required" && me.role === "student", "mock: a 25-year-old's account (not_required, student)", me.profile);
  check(await code(() => be.requestConsent("mum@example.com")) === "adults-only", "mock: no consent request while minor accounts are off");
  const saved = await be.saveProgress({ key: "sat-prep-stats", value: { total: 3 }, baseRev: 0 });
  check(saved.ok && (await be.loadProgress()).rows.some(r => r.key === "sat-prep-stats"), "mock: an adult's progress syncs");
  const ex = await be.exportMyData();
  check(ex && ex.account && ex.account.email === "adult@example.com" && ex.server_progress.some(r => r.key === "sat-prep-stats"), "mock: an adult exports their data");
  await be.deleteMyAccount();
  check((await be.currentUser()) === null, "mock: an adult deletes their account");
  // An under-18 account made before the switch (the test hook makes a 14-year-old in India, pending).
  global.SATPREP_TEST_HOOK = { backend: "mock", autologin: "9", consent: "pending" };
  const be2 = B.create();
  await be2.init();
  const kid = await be2.currentUser();
  check(kid && CONSENT.isUnder18(kid.profile.birthYear), "mock: an under-18 account from before the switch", kid && kid.profile);
  check(await code(() => be2.saveProgress({ key: "sat-prep-stats", value: { total: 1 }, baseRev: 0 })) === "consent-required", "mock: it doesn't sync (held read-only)");
  check(await code(() => be2.setParentContacts(["tutor@example.com"])) === "adults-only", "mock: its contacts don't change");
  const kex = await be2.exportMyData();
  check(kex && kex.profile && kex.profile.birthYear === kid.profile.birthYear, "mock: it can still export its data");
  check(await code(() => be2.deleteMyAccount()) === "ok" && (await be2.currentUser()) === null, "mock: it can still be deleted");
  // The flag on (family picker): an under-18 still makes no account of their own, in India too.
  global.SATPREP_TEST_HOOK = { backend: "mock", autologin: "9", features: { minorAccounts: true } };
  const be3 = B.create();
  await be3.init();
  await be3.signInWithGoogle({ email: "teen@example.com" });
  check(await code(() => be3.completeProfile({ birthYear: Y - 15, country: "IN", grade: 9 })) === "adults-only", "mock, flag on (family picker): a 15-year-old in India makes no account of their own (a parent adds them)");
  check(await code(() => be3.signUp({ email: "teen2@example.com", password: "teen-pass-1", birthYear: Y - 16, country: "US" })) === "region-closed", "mock, flag on: nor a 16-year-old in the US (sign-ups are in India only)");
  check(await code(() => be3.listChildren()) === "ok", "mock, flag on: the family calls answer");
  // Parent accounts phase 0: a parent is an adult (not under 18), whatever the country's consent age.
  await be3.signOut();
  check(await code(() => be3.signUpParent({ email: "usteen-parent@example.com", password: "parent-pass-1", birthYear: Y - 15, country: "US" })) === "invalid",
    "mock, flag on (phase 0): a 15-year-old in the US (over the consent age of 13) can't sign up as a parent");
  check(await code(() => be3.signUpParent({ email: "eighteen-parent@example.com", password: "parent-pass-1", birthYear: Y - 18, country: "GB" })) === "invalid",
    "mock, flag on (phase 0): nor someone turning 18 this year");
  check(await code(() => be3.signUpParent({ email: "adult-parent@example.com", password: "parent-pass-1", birthYear: Y - 19, country: "IN" })) === "ok",
    "mock, flag on (phase 0): someone 19 by the birth-year rule can (in India)");
  check(await code(() => be3.signUpParent({ email: "us-parent@example.com", password: "parent-pass-1", birthYear: Y - 40, country: "US" })) === "invalid",
    "mock, flag on (family picker): parent accounts are for India only");
  global.SATPREP_TEST_HOOK = { backend: "mock", autologin: "9" };
  const be4 = B.create();
  await be4.init();
  check(await code(() => be4.signUpParent({ email: "off-parent@example.com", password: "parent-pass-1", birthYear: Y - 40, country: "US" })) === "feature-off",
    "mock, flag off (phase 0): parent sign-up stays switched off");
}

// ── sql ──
async function sql() {
  const db = await pglite();
  // Accounts made with the switch on before the family picker (an under-18's own account, child codes): the
  // earlier rules (tests/lib.js legacyMinorRules). The picker's rules, both switch positions: tests/family-picker-sql-test.js.
  await require("./lib").legacyMinorRules(db);
  const q = async (s, p) => { try { return { rows: (await db.query(s, p)).rows }; } catch (e) { return { error: e.message }; } };
  const mk = (email, meta) => q("insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id", [email, JSON.stringify(meta || {})]);
  const as = async (role, uid, fn) => {
    await db.exec(`set role ${role}; select set_config('request.jwt.claim.sub', '${uid || ""}', false);`);
    try { return await fn(); } finally { await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false);"); }
  };
  check((await q("select public.minor_accounts_enabled() v")).rows[0].v === false, "sql: minor accounts are off by default (app_settings)");
  const st = async (by, c) => (await q("select public.consent_status_for($1, $2) s", [by, c])).rows[0].s;
  check(await st(Y - 17, "IN") === "not_allowed" && await st(Y - 18, "US") === "not_allowed" && await st(Y - 15, "US") === "not_allowed" && await st(Y - 19, "IN") === "not_required" && await st(Y - 40, "GB") === "not_required",
    "sql: consent_status_for says not_allowed for every under-18 (18 this year included, any country), not_required for adults");
  const k17 = await mk("kid17@example.com", { birth_year: Y - 17, country: "IN" });
  check(!!k17.error && /adults_only/.test(k17.error), "sql: signing up with a 17-year-old's birth year fails (no account)", k17.error);
  check((await q("select count(*)::int n from auth.users where email = 'kid17@example.com'")).rows[0].n === 0, "sql: the 17-year-old's auth user wasn't kept");
  const k18 = await mk("kid18@example.com", { birth_year: Y - 18, country: "US" });
  check(!!k18.error, "sql: nor one turning 18 this year");
  const adult = (await mk("adult@example.com", { birth_year: Y - 30, country: "IN" })).rows[0].id;
  const asParent = (await mk("p@example.com", { birth_year: Y - 40, country: "IN", account_role: "parent" })).rows[0].id;
  const prof = async (id) => (await q("select role, consent_status, birth_year from public.profiles where id = $1", [id])).rows[0];
  check((await prof(adult)).consent_status === "not_required" && (await prof(adult)).role === "student", "sql: an adult signs up (student, not_required)");
  check((await prof(asParent)).role === "student", "sql: a parent sign-up becomes an ordinary student account while minor accounts are off");
  // Google / email link: the profile is finished later.
  const g = (await mk("g@example.com", {})).rows[0].id;
  const cp = await as("authenticated", g, () => q("select public.complete_profile($1, 'IN', 9, null, null) s", [Y - 16]));
  check(!!cp.error && /adults_only/.test(cp.error) && (await prof(g)).birth_year === null, "sql: complete_profile refuses an under-18 birth year", cp.error);
  const cpOk = await as("authenticated", g, () => q("select public.complete_profile($1, 'IN', 12, null, null) s", [Y - 20]));
  check(cpOk.rows && cpOk.rows[0].s === "not_required", "sql: complete_profile accepts an adult");
  check(!!(await q("update public.profiles set birth_year = $1 where id = $2", [Y - 12, adult])).error, "sql: a birth-year change to under 18 is refused (profiles_adults_only)");
  // Sync.
  const sync = async (id) => (await q("select public.can_sync($1) v", [id])).rows[0].v;
  check(await sync(adult) === true, "sql: can_sync is true for an adult");
  const save = await as("authenticated", adult, () => q("select public.save_progress('sat-prep-stats', '{\"total\":1}'::jsonb, '{}'::jsonb, 0) r"));
  check(save.rows && save.rows[0].r.ok === true, "sql: an adult's save_progress works", save);
  // Accounts from before the switch: made with it on, then held.
  await setMinor(db, true);
  const teen = (await mk("teen@example.com", { birth_year: Y - 15, country: "GB" })).rows[0].id; // GB 13: not_required before
  const kidIN = (await mk("kidin@example.com", { birth_year: Y - 15, country: "IN" })).rows[0].id;
  const par = (await mk("realparent@example.com", { birth_year: Y - 40, country: "IN", account_role: "parent" })).rows[0].id;
  check((await prof(par)).role === "parent" && await sync(teen) === true && await st(Y - 15, "IN") === "pending", "sql, on: parent role, a 15-year-old in the UK syncs, consent pending in India, as before");
  const childUser = (await mk(null, { birth_year: Y - 10, country: "IN" })).rows[0].id;
  const add = (await q("select public.add_child_profile($1, $2, 'Asha', $3, '{neet}', '2580', '2026-11-e', 'weekly') r", [par, childUser, Y - 10])).rows[0].r;
  check(add.state === "ok", "sql, on: add_child_profile works", add);
  await setMinor(db, false);
  check(await sync(teen) === false && await sync(childUser) === false && await sync(kidIN) === false, "sql, off: can_sync refuses the under-18 and the child made before (held)");
  const tSave = await as("authenticated", teen, () => q("select public.save_progress('sat-prep-stats', '{\"total\":1}'::jsonb, '{}'::jsonb, 0) r"));
  check(!!tSave.error && /consent_required/.test(tSave.error), "sql, off: their save_progress is refused", tSave);
  check((await q("select count(*)::int n from public.profiles where id = any($1)", [[teen, kidIN, childUser, par]])).rows[0].n === 4, "sql, off: nothing of theirs was deleted or changed");
  const childUser2 = (await (async () => { await setMinor(db, true); const r = await mk(null, { birth_year: Y - 9, country: "IN" }); await setMinor(db, false); return r; })()).rows[0].id;
  const add2 = (await q("select public.add_child_profile($1, $2, 'Ravi', $3, '{}', '2580', '2026-11-e', 'weekly') r", [par, childUser2, Y - 9])).rows[0].r;
  check(add2.state === "invalid" && add2.reason === "feature-off", "sql, off: add_child_profile refuses (feature-off)", add2);
  const si = (await q("select public.child_signin_check($1, '2580') r", [add.code])).rows[0].r;
  check(si.state === "feature-off", "sql, off: child_signin_check refuses (feature-off), even with the right code and PIN", si);
  const upd = await as("authenticated", par, () => q("select public.update_child($1, 'New')", [add.id]));
  const pin = await as("authenticated", par, () => q("select public.reset_child_pin($1, '4826')", [add.id]));
  check(!!upd.error && !!pin.error && /feature-off/.test(upd.error + pin.error), "sql, off: update_child and reset_child_pin refuse", [upd.error, pin.error]);
  // Daily reports (20261118000002): held accounts get none.
  const heldOf = async (id) => (await q("select public.account_held($1) v", [id])).rows[0].v;
  check(await heldOf(adult) === false && await heldOf(g) === false && await heldOf(teen) === true && await heldOf(kidIN) === true && await heldOf(childUser) === true && await heldOf(par) === true,
    "sql, off: account_held is true for the under-18s, the child and the parent made before (no daily reports), false for adults");
  // Unfinished Google / email-link sign-ups (20261118000003): deleted after a day.
  const unOld = (await mk("unfinished-old@example.com", {})).rows[0].id, unNew = (await mk("unfinished-new@example.com", {})).rows[0].id;
  await q("update public.profiles set created_at = now() - interval '25 hours' where id = any($1)", [[unOld, g, adult]]);
  const purged = await q("select public.purge_unfinished_signups() n");
  const left = (await q("select id from auth.users where id = any($1)", [[unOld, unNew, g, adult, teen]])).rows.map(r => r.id);
  check(purged.rows && purged.rows[0].n === 1 && !left.includes(unOld) && [unNew, g, adult, teen].every(id => left.includes(id)),
    "sql: purge_unfinished_signups deletes an unfinished sign-up older than a day, not a newer one or a finished account", { purged, left: left.length });
  // The setting is private.
  for (const role of ["anon", "authenticated"]) {
    const r = await as(role, role === "anon" ? null : adult, () => q("select * from public.app_settings"));
    const w = await as(role, role === "anon" ? null : adult, () => q("update public.app_settings set minor_accounts = true"));
    const f = await as(role, role === "anon" ? null : adult, () => q("select public.minor_accounts_enabled()"));
    check(!!r.error && !!w.error && !!f.error, "sql: " + role + " can't read or change the setting, or call minor_accounts_enabled()");
    const h = await as(role, role === "anon" ? null : adult, () => q("select public.account_held($1)", [adult]));
    const pu = await as(role, role === "anon" ? null : adult, () => q("select public.purge_unfinished_signups()"));
    check(!!h.error && !!pu.error, "sql: " + role + " can't call account_held() or purge_unfinished_signups()", [h.error, pu.error]);
  }
  check((await q("select public.minor_accounts_enabled() v")).rows[0].v === false, "sql: the setting is still off");
  // On again: everything back.
  await setMinor(db, true);
  check(await sync(teen) === true && await sync(childUser) === true && (await q("select public.child_signin_check($1, '2580') r", [add.code])).rows[0].r.state === "ok", "sql, on again: the held accounts sync and the child signs in, as before");
  check(await heldOf(teen) === false && await heldOf(childUser) === false && await heldOf(par) === false, "sql, on again: account_held is false for them (reports as before)");
}

// ── edge ──
async function edge() {
  require("node:module").register(pathToFileURL(path.join(__dirname, "edge", "hooks.mjs")).href);
  const ENV = { SITE_URL: "https://app.test/", SITE_ORIGINS: "https://app.test", SUPABASE_URL: "https://proj.test", SUPABASE_SERVICE_ROLE_KEY: "service", SUPABASE_ANON_KEY: "anon",
    RESEND_API_KEY: "re_test", EMAIL_FROM: "App <reports@mail.test>", CRON_SECRET: "cron-secret", TOKEN_SECRET: "token-secret-test", RAZORPAY_KEY_ID: "", RAZORPAY_KEY_SECRET: "" };
  const handlers = {};
  globalThis.Deno = { env: { get: (k) => ENV[k] }, serve: (h) => { handlers.current = h; } };
  const mails = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, init = {}) => {
    if (String(url) === "https://api.resend.com/emails") { mails.push(JSON.parse(init.body)); return new Response(JSON.stringify({ id: "em" }), { status: 200 }); }
    return realFetch(url, init);
  };
  const db = await pglite();
  // Accounts made with the switch on before the family picker (an under-18's own account, child codes): the
  // earlier rules (tests/lib.js legacyMinorRules). The picker's rules, both switch positions: tests/family-picker-sql-test.js.
  await require("./lib").legacyMinorRules(db);
  globalThis.__EDGE_DB = db;
  for (const n of ["family", "account", "daily-report"]) { handlers.current = null; await import(pathToFileURL(path.join(ROOT, "supabase", "functions", n, "index.ts")).href); handlers[n] = handlers.current; }
  check(typeof handlers.family === "function" && typeof handlers.account === "function", "edge: the family and account functions load");
  const post = async (name, body, uid) => {
    const res = await handlers[name](new Request("https://proj.test/functions/v1/" + name, { method: "POST", headers: { "Content-Type": "application/json", Origin: "https://app.test", ...(uid ? { Authorization: "Bearer " + uid } : {}) }, body: JSON.stringify(body) }));
    return { status: res.status, body: await res.json().catch(() => null) };
  };
  const mk = async (email, meta) => (await db.query("insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id", [email, JSON.stringify(meta)])).rows[0].id;
  // Accounts from before the switch.
  await setMinor(db, true);
  const par = await mk("parent@example.com", { birth_year: Y - 40, country: "IN", account_role: "parent" });
  const kid = await mk("kid@example.com", { birth_year: Y - 15, country: "IN" });
  await setMinor(db, false);
  const adult = await mk("adult@example.com", { birth_year: Y - 30, country: "IN" });
  for (const action of ["child-signin", "add-child", "remove-child", "anything"]) {
    const r = await post("family", { action, code: "ABCDEFGH", pin: "2580", name: "Kid", birth_year: Y - 10, pin2: "", notice_version: "2026-11-e" }, action === "child-signin" ? null : par);
    check(r.status === 403 && r.body && r.body.error && r.body.error.code === "feature-off", "edge: family " + action + " answers 403 feature-off", r);
  }
  check((await db.query("select count(*)::int n from public.child_profiles")).rows[0].n === 0 && (await db.query("select count(*)::int n from auth.users where email like 'child-%'")).rows[0].n === 0, "edge: nothing was added (no child auth user, no child profile)");
  const rc = await post("account", { action: "request-consent", parent_email: "mum@example.com" }, kid);
  check(rc.status === 403 && rc.body.error.code === "adults-only" && mails.length === 0, "edge: account request-consent is refused for an under-18 (no email)", rc);
  const sc = await post("account", { action: "set-contacts", emails: ["tutor@example.com"] }, kid);
  check(sc.status === 403 && sc.body.error.code === "adults-only", "edge: an under-18's contacts can't change", sc);
  const ac = await post("account", { action: "set-contacts", emails: ["tutor@example.com"] }, adult);
  check(ac.status === 200 && (ac.body.contacts || []).some(c => c.email === "tutor@example.com"), "edge: an adult adds a tutor as before", ac);
  // Daily reports (20261118000002): none for held accounts.
  await setMinor(db, true);
  const teenGB = await mk("teen-gb@example.com", { birth_year: Y - 15, country: "GB" }); // not_required in the UK before the switch
  const childUser = await mk(null, { birth_year: Y - 10, country: "IN" });
  const addC = (await db.query("select public.add_child_profile($1, $2, 'Asha', $3, '{neet}', '2580', '2026-11-e', 'daily') r", [par, childUser, Y - 10])).rows[0].r;
  await setMinor(db, false);
  check(addC.state === "ok", "edge: a child profile from before the switch", addC);
  await db.query("update public.parent_contacts set confirmed_at = now() where user_id = $1", [adult]);
  for (const [uid, email] of [[teenGB, "teen-tutor@example.com"], [par, "par-tutor@example.com"]]) {
    await db.query("insert into public.parent_contacts (user_id, email, confirmed_at) values ($1, $2, now())", [uid, email]);
  }
  const days = {}; for (let i = -3; i <= 1; i++) days[new Date(Date.now() + i * 86400000).toISOString().slice(0, 10)] = { q: 5, c: 3, secs: 600, rw: [2, 1], math: [3, 2], est: { rw: 400, math: 420 } };
  for (const uid of [adult, teenGB, par, childUser]) {
    await db.query("insert into public.progress (user_id, key, value) values ($1, '_digest', $2) on conflict (user_id, key) do update set value = excluded.value", [uid, JSON.stringify({ v: 1, test: { key: "psat89", name: "PSAT 8/9", min: 120, max: 720 }, days })]);
  }
  const unOld = await mk("unfinished@example.com", {});
  await db.query("update public.profiles set created_at = now() - interval '2 days' where id = $1", [unOld]);
  const report = async () => {
    const res = await handlers["daily-report"](new Request("https://proj.test/functions/v1/daily-report?force=1", { method: "POST", headers: { "x-cron-secret": ENV.CRON_SECRET } }));
    return { status: res.status, body: await res.json().catch(() => null) };
  };
  let m0 = mails.length;
  const rep1 = await report();
  const to1 = mails.slice(m0).map(m => [].concat(m.to)[0]);
  check(rep1.status === 200 && to1.includes("tutor@example.com") && !to1.includes("teen-tutor@example.com") && !to1.includes("par-tutor@example.com") && !to1.includes("parent@example.com"),
    "edge: daily-report, off: the adult's tutor gets a report; nothing for the held under-18, the parent account or the child profile", { to1, body: rep1.body });
  check(rep1.body.held === 3 && rep1.body.childReports.held === 1, "edge: daily-report counts the held accounts it skipped (the under-18, the parent and the child as students; the child once more for the parent's report)", rep1.body);
  check(rep1.body.unfinishedSignups === 1 && (await db.query("select count(*)::int n from auth.users where id = $1", [unOld])).rows[0].n === 0,
    "edge: daily-report deletes an unfinished sign-up older than a day (purge_unfinished_signups)", rep1.body);
  await setMinor(db, true);
  m0 = mails.length;
  const rep2 = await report();
  const to2 = mails.slice(m0).map(m => [].concat(m.to)[0]);
  check(to2.includes("teen-tutor@example.com") && to2.includes("parent@example.com") && rep2.body.held === 0 && rep2.body.childReports.held === 0,
    "edge: daily-report, on: the under-18's and the child's reports go out as before", { to2, body: rep2.body });
  await setMinor(db, false);
  const del = await post("account", { action: "delete-account" }, kid);
  check(del.status === 200 && (await db.query("select count(*)::int n from auth.users where id = $1", [kid])).rows[0].n === 0, "edge: an under-18 account from before can still be deleted", del);
  await setMinor(db, true);
  const on = await post("family", { action: "child-signin", code: "ABCDEFGH", pin: "2580" });
  check(on.status === 410 && on.body.error.code === "removed", "edge, on: family child-signin is removed (410; children sign in on their parent's device)", on);
}

// ── browser ──
async function browser() {
  const RS = require("./route-server");
  const PORT = Number(process.env.ADULTS_PORT || 5651);
  const { server } = await RS.start({ port: PORT });
  const BASE = `http://127.0.0.1:${PORT}/`;
  const opened = [];
  async function open(hook, viewport) {
    const { browser } = await L.launch({ autologin: false, exam: null, viewport });
    opened.push(browser);
    const page = await browser.newPage();
    const log = L.instrument(page);
    page.on("dialog", d => d.accept());
    if (hook) await page.evaluateOnNewDocument((h) => { window.SATPREP_TEST_HOOK = h; }, hook);
    return { browser, page, log };
  }
  const panelOf = (page) => page.evaluate(() => {
    if (document.getElementById("authScreen").hidden) return "app";
    const p = [...document.querySelectorAll("#authScreen [data-panel]")].find(x => !x.hidden);
    return p ? p.dataset.panel : null;
  });
  const waitPanel = (page, n, timeout = 15000) => page.waitForFunction((n) => {
    const auth = document.getElementById("authScreen");
    // Not there yet: the page is reloading (a sign-in from guest mode starts it
    // again), and this check runs in the new document before its body is parsed.
    if (!auth) return false;
    if (n === "app") return auth.hidden && !document.getElementById("appMain").hidden && typeof showScreen === "function";
    const p = document.querySelector(`#authScreen [data-panel="${n}"]`);
    return !auth.hidden && p && !p.hidden;
  }, { timeout }, n).then(() => true).catch(() => false);
  const fill = async (page, panel, values) => {
    for (const [name, v] of Object.entries(values)) {
      // One-step sign-up (landing release, 2026-11-29): the sign-up panel has no birth year, country or grade.
      if (panel === "signup" && ["birthYear", "country", "grade"].includes(name)) continue;
      await page.$eval(`[data-panel="${panel}"] [name="${name}"]`, (el, val) => { el.value = val; el.dispatchEvent(new Event("change", { bubbles: true })); }, String(v));
    }
  };
  const submit = (page, panel) => page.click(`[data-panel="${panel}"] button[type=submit]`);
  const mockDb = (page) => page.evaluate(() => new Promise((res) => {
    const r = indexedDB.open("satprep-mock", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("kv");
    r.onsuccess = () => { const t = r.result.transaction("kv", "readonly").objectStore("kv").get("db"); t.onsuccess = () => { const d = t.result || {}; res({ users: Object.entries(d.users || {}).map(([id, u]) => ({ id, email: u.email, role: u.role || "student" })), progress: d.progress || {} }); }; t.onerror = () => res(null); };
    r.onerror = () => res(null);
  }));
  const visibleText = (page, sel) => page.$eval(sel, el => el.innerText);
  const noScroll = async (page, label) => {
    for (const w of [360, 1280]) {
      await page.setViewport({ width: w, height: 800 });
      await sleep(250);
      const o = await L.overflowReport(page);
      check(o.scrollWidth <= o.vw && o.offenders.length === 0, `layout ${w}px: no horizontal scroll (${label})`, { sw: o.scrollWidth, vw: o.vw, off: o.offenders.slice(0, 5) });
    }
    await page.setViewport({ width: 1280, height: 800 });
  };
  const errs = (log) => log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|mock email/.test(c)));

  try {
    // 0. The trademarks page (owner, 2026-11-17) is served the way Render serves it.
    {
      const r = await fetch(BASE + "trademarks/");
      const r2 = await fetch(BASE + "trademarks", { redirect: "manual" });
      check(r.status === 200 && /script-src 'self' 'sha256-/.test(r.headers.get("content-security-policy") || "") && r2.status === 301, "/trademarks/ is served (200, its CSP) and /trademarks redirects to it", { s: r.status, s2: r2.status });
      const t = await open(null);
      await t.page.goto(BASE + "trademarks/", { waitUntil: "networkidle0" });
      check(/National Merit Scholarship Corporation/.test(await t.page.$eval("[data-tm-notice]", e => e.textContent)), "/trademarks/ shows the full notice");
      await noScroll(t.page, "trademarks page");
      check(errs(t.log).length === 0, "/trademarks/: no console errors", errs(t.log));
    }
    // 1. First-visit flow: a 17-year-old never reaches sign-up.
    const FV = { backend: "mock", features: { firstVisit: true } };
    const a = await open(FV);
    await a.page.goto(BASE, { waitUntil: "networkidle0" });
    await L.waitScreen(a.page, "examPicker");
    await a.page.click('.exam-option[data-exam="neet"]');
    await L.waitScreen(a.page, "examHome");
    await a.page.waitForSelector("#pfGuest", { timeout: 20000 });
    const offer = await visibleText(a.page, "#pfGuest");
    check(!/child code|parent or guardian signs up/i.test(offer) && /open to students in India/.test(offer) && !/18 and over|for adults/i.test(offer) && !(await a.page.$('#pfGuest [data-guest-act="child"]')), "guest offer: no child code and no 'a parent signs up' line", offer);
    await a.page.click('#pfGuest [data-guest-act="signup"]');
    check(await waitPanel(a.page, "signup"), "guest: Sign up asks for the birth year first");
    check(!(await a.page.$('[data-go="child-signin"]')), "age panel: no child-code link (family picker)");
    await fill(a.page, "signup", { birthYear: Y - 17, country: "IN" });
    await submit(a.page, "signup");
    check(await waitPanel(a.page, "adult-only"), "age 17: the adult-only panel, not sign-up");
    const ao = await visibleText(a.page, '[data-panel="adult-only"]');
    check(ao.includes("We can't set up an account for you yet") && ao.includes("We can't open an account of their own for students under 18 yet") && !/18 and over|for adults|keep practising|without an account/i.test(ao) && !(await a.page.$('[data-panel="adult-only"] [data-act="device-guest"]')),
      "adult-only: the kind copy (no account of their own under 18 yet; no 18-and-over framing), and no 'keep practising' (sign up first)", ao);
    check(!/parent|guardian|plan|₹|price/i.test(ao) && !(await a.page.$('[data-panel="adult-only"] input')), "adult-only: no 'ask a parent', no email field, no plan offers", ao);
    await noScroll(a.page, "adult-only panel");
    check((await mockDb(a.page)).users.length === 0, "age 17: no account exists on the (mock) server");
    // Back to the exams and Sign up again: the birth year is asked again.
    await a.page.evaluate(() => document.querySelector('[data-act="guest-back"]').click());
    await a.page.evaluate(() => SATPREP_GUEST.signUp());
    // Nothing sticks (owner, 2026-11-19): the birth year is asked again; nothing is kept on the device.
    check(await waitPanel(a.page, "signup") && await a.page.evaluate(() => localStorage.getItem("satprep:age-entry")) === null, "guest: Sign up again asks for the birth year again (no device lock)");
    await fill(a.page, "signup", { birthYear: Y - 17, country: "IN" });
    await submit(a.page, "signup");
    check(await waitPanel(a.page, "adult-only"), "age 17 again: the adult-only panel");
    // A device that practised without an account before sign up first: its progress stays, but the app doesn't open.
    // (Seeded from a page without the app's write guard: guest mode drops progress-key writes.)
    await a.page.goto(BASE + "trademarks/", { waitUntil: "load" });
    await a.page.evaluate(() => {
      localStorage.setItem("satprep:device-guest", "1");
      localStorage.setItem("satprep:owner", "~device");
      localStorage.setItem("xp.neet.practice", JSON.stringify({ chapters: { "phy.kinematics": { n: 3, c: 2 } } }));
    });
    await a.page.goto(BASE, { waitUntil: "networkidle0" });
    check(await waitPanel(a.page, "adult-only", 20000), "a device guest from before: the adult-only message on reload, not the app");
    const back = await a.page.evaluate(() => ({ kept: !document.querySelector('[data-panel="adult-only"] [data-adult-only-kept]').hidden, app: !document.getElementById("appMain").hidden,
      runner: !!window.RUNNER, dg: document.body.dataset.deviceGuest || null, practice: localStorage.getItem("xp.neet.practice"), owner: localStorage.getItem("satprep:owner") }));
    check(back.kept && !back.app && !back.runner && !back.dg && !!back.practice && back.owner === "~device", "device guest from before: says the earlier practice is kept on this device; no app scripts, nothing removed", back);
    await noScroll(a.page, "adult-only panel (device guest from before)");
    const tools = await a.page.evaluate(() => ({ remove: !!document.querySelector('[data-panel="adult-only"] [data-act="device-remove"]') && document.querySelector('[data-panel="adult-only"] [data-act="device-remove"]').getClientRects().length > 0,
      signup: [...document.querySelectorAll('[data-panel="adult-only"] [data-go="signup"]')].some(b => b.getClientRects().length > 0) }));
    check(tools.remove && tools.signup, "device guest from before: 'Remove it from this device' and a way to create an account (not only Sign in)", tools);
    // Its title doesn't contradict "Create an account"; "Back to the exams" opens the exams as a visitor
    // (overviews and the sign-up card, no question), and the kept practice stays as it is (tester 2026-11-21).
    const keptTitle = await a.page.evaluate(() => document.querySelector('[data-panel="adult-only"] .auth-title').textContent.trim());
    check(keptTitle === "Practice now needs an account", "device guest from before: titled 'Practice now needs an account' (not 'We can't set up an account')", keptTitle);
    await a.page.click('[data-panel="adult-only"] [data-act="kept-browse"]');
    await a.page.waitForFunction(() => document.body.dataset.guest === "1" && window.RUNNER && !document.getElementById("examPicker").hidden, { timeout: 30000 }).catch(() => {});
    await a.page.click('.exam-option[data-exam="neet"]').catch(() => {});
    await a.page.waitForFunction(() => document.getElementById("pfGuest"), { timeout: 30000 }).catch(() => {});
    const browsed = await a.page.evaluate(() => ({ guest: document.body.dataset.guest || null, auth: !document.getElementById("authScreen").hidden, card: !!document.getElementById("pfGuest"),
      overview: !document.getElementById("examHome").hidden, choices: document.querySelectorAll(".choice, .option, .pf-choice").length,
      practice: localStorage.getItem("xp.neet.practice"), owner: localStorage.getItem("satprep:owner"), dg: localStorage.getItem("satprep:device-guest") }));
    check(browsed.guest === "1" && !browsed.auth && browsed.card && browsed.overview && browsed.choices === 0 && !!browsed.practice && browsed.owner === "~device" && browsed.dg === "1",
      "device guest from before: 'Back to the exams' opens NEET's overview with the sign-up card (no question); the kept practice and its note stay", browsed);
    await a.page.goto(BASE, { waitUntil: "networkidle0" });
    check(await waitPanel(a.page, "adult-only", 20000), "device guest from before: on reload, the same panel again");
    // Remove it (declined first: nothing changes).
    await a.page.evaluate(() => { window.confirm = () => false; });
    await a.page.click('[data-panel="adult-only"] [data-act="device-remove"]');
    await sleep(300);
    check(await a.page.evaluate(() => !!localStorage.getItem("xp.neet.practice")), "Remove, then Cancel: nothing removed");
    await a.page.evaluate(() => { window.confirm = () => true; });
    await Promise.all([a.page.waitForNavigation({ waitUntil: "networkidle0" }).catch(() => {}), a.page.click('[data-panel="adult-only"] [data-act="device-remove"]')]);
    const wiped = await a.page.evaluate(() => ({ practice: localStorage.getItem("xp.neet.practice"), dg: localStorage.getItem("satprep:device-guest"), owner: localStorage.getItem("satprep:owner"), seen: localStorage.getItem("satprep:minor-seen"),
      picker: !document.getElementById("examPicker").hidden, guest: document.body.dataset.guest || null }));
    check(!wiped.practice && !wiped.dg && wiped.owner === null && wiped.seen === "1" && wiped.picker && wiped.guest === "1",
      "Remove it from this device: the device-only progress and the note go; the browser stays known as an under-18's for the visit counts; the exam search (with Sign up) opens", wiped);
    // Seed it again for the adult sign-in step below.
    await a.page.goto(BASE + "trademarks/", { waitUntil: "load" });
    await a.page.evaluate(() => {
      localStorage.setItem("satprep:device-guest", "1");
      localStorage.setItem("satprep:owner", "~device");
      localStorage.setItem("xp.neet.practice", JSON.stringify({ chapters: { "phy.kinematics": { n: 3, c: 2 } } }));
    });
    await a.page.goto(BASE, { waitUntil: "networkidle0" });
    await waitPanel(a.page, "adult-only", 20000);
    // An adult signs in on the same browser: the device guest's progress is set aside, never synced.
    await a.page.evaluate(async () => {
      const be = SATPREP_ACCOUNT.backend;
      await be.signUp({ email: "parent-adult@example.com", password: "adult-pass-1", birthYear: new Date().getFullYear() - 45, country: "IN" });
    });
    const vm = await a.page.evaluate(async () => (await SATPREP_ACCOUNT.backend.outbox()).find(m => m.to === "parent-adult@example.com"));
    await a.page.goto(vm.links[0].url, { waitUntil: "networkidle0" });
    check(await waitPanel(a.page, "app", 25000), "an adult signs in on the same browser");
    await sleep(1500);
    const after = await a.page.evaluate(() => ({ owner: localStorage.getItem("satprep:owner"), stash: JSON.parse(localStorage.getItem("satprep:stash:~device") || "null"), practice: localStorage.getItem("xp.neet.practice"), marker: localStorage.getItem("satprep:device-guest"), id: SATPREP_ACCOUNT.user().id }));
    const srv2 = await mockDb(a.page);
    const theirs = srv2.progress[after.id] || {};
    check(after.owner === after.id && after.stash && after.stash.keys["xp.neet.practice"] && !after.practice && !theirs["xp.neet.practice"] && after.marker === null,
      "the device guest's progress is set aside on the device (stash:~device), not taken into the adult's account or synced", { owner: after.owner, stash: !!after.stash, practice: after.practice, serverKeys: Object.keys(theirs) });
    check(errs(a.log).length === 0, "no console errors (first-visit and the device guest from before)", errs(a.log).slice(0, 5));

    // 2. Sign-up form (first-visit flow off): a 17-year-old; then an adult end to end.
    const OFF = { backend: "mock", features: { firstVisit: false } };
    const b = await open(OFF);
    await b.page.goto(BASE, { waitUntil: "networkidle0" });
    check(await waitPanel(b.page, "signin"), "first-visit off: the sign-in screen");
    check(!(await b.page.$('[data-go="child-signin"]')), "sign-in: no child code link");
    await b.page.evaluate(() => document.querySelector('[data-panel="signin"] [data-go="signup"]').click());
    check(await waitPanel(b.page, "signup"), "Create an account: the sign-up form");
    await fill(b.page, "signup", { email: "kid@example.com", password: "kid-pass-12", birthYear: Y - 17, country: "IN" });
    await submit(b.page, "signup");
    check(await waitPanel(b.page, "adult-only"), "sign-up form, 17: the adult-only panel");
    const db0 = await mockDb(b.page);
    check(db0.users.length === 0 && (await b.page.evaluate(async () => (await SATPREP_ACCOUNT.backend.outbox()).length)) === 0, "sign-up form, 17: no account and no email", db0);
    // The parked panels don't open.
    await b.page.evaluate(() => { const x = document.createElement("button"); x.dataset.go = "child-signin"; document.querySelector('[data-panel="adult-only"]').append(x); x.click(); });
    check(await panelOf(b.page) !== "child-signin", "the child sign-in panel can't be opened");
    await b.page.evaluate(() => { const x = document.createElement("button"); x.dataset.go = "parent-signup"; document.querySelector('[data-panel="signin"]').append(x); x.click(); });
    check(await panelOf(b.page) !== "parent-signup", "the parent sign-up panel can't be opened");
    check(await b.page.evaluate(async () => { try { await SATPREP_ACCOUNT.backend.signUpParent({ email: "p@example.com", password: "parent-pass-1", birthYear: 1980, country: "IN" }); return "ok"; } catch (e) { return e.code; } }) === "feature-off", "the backend refuses a parent sign-up (feature-off)");
    const c = await open(OFF);
    await c.page.goto(BASE, { waitUntil: "networkidle0" });
    await waitPanel(c.page, "signin");
    await c.page.evaluate(() => document.querySelector('[data-panel="signin"] [data-go="signup"]').click());
    await waitPanel(c.page, "signup");
    await fill(c.page, "signup", { email: "adult2@example.com", password: "adult-pass-12", birthYear: Y - 22, country: "IN", grade: "12" });
    await submit(c.page, "signup");
    check(await waitPanel(c.page, "check-email"), "adult (22): sign-up goes on to the confirmation email");
    const cm = await c.page.evaluate(async () => (await SATPREP_ACCOUNT.backend.outbox()).find(m => m.to === "adult2@example.com"));
    await c.page.goto(cm.links[0].url, { waitUntil: "networkidle0" });
    check(await waitPanel(c.page, "app", 25000), "adult: signed in, the app opens");
    await c.page.evaluate(() => localStorage.setItem("sat-prep-stats", JSON.stringify({ total: 7 })));
    await c.page.evaluate(() => SATPREP_ACCOUNT.engine.syncNow());
    await sleep(800);
    const cdb = await mockDb(c.page);
    const cid = await c.page.evaluate(() => SATPREP_ACCOUNT.user().id);
    check(cdb.progress[cid] && cdb.progress[cid]["sat-prep-stats"], "adult: progress syncs to the (mock) server", Object.keys(cdb.progress[cid] || {}));
    await c.page.evaluate(() => document.getElementById("settingsBtn").click());
    await c.page.waitForSelector("#acctExport", { visible: true });
    await c.page.evaluate(() => document.getElementById("acctExport").click());
    await sleep(500);
    const cex = await c.page.evaluate(() => SATPREP_ACCOUNT.lastExport);
    check(cex && cex.server && cex.server.account.email === "adult2@example.com", "adult: Download my data includes the server's copy");
    await c.page.evaluate(() => document.getElementById("acctDelete").click());
    await c.page.evaluate(() => { const s = document.getElementById("deleteSure"); s.checked = true; s.dispatchEvent(new Event("change")); });
    await Promise.all([c.page.waitForNavigation({ waitUntil: "networkidle0" }), c.page.evaluate(() => document.getElementById("deleteConfirm").click())]);
    check((await mockDb(c.page)).users.length === 0, "adult: Delete my account removes it");

    // 3. An under-18 account from before the switch: held.
    const d = await open({ backend: "mock", autologin: "9", consent: "pending", persist: true });
    await d.page.goto(BASE, { waitUntil: "networkidle0" });
    check(await waitPanel(d.page, "hold", 20000), "an under-18 account from before: the hold panel, not the app");
    const hold = await visibleText(d.page, '[data-panel="hold"]');
    check(/because of your age, and nothing new/.test(hold) && !/country/.test(hold) && !/18 and over/.test(hold) && /Download my data/.test(hold) && /Delete my account/.test(hold) && !/email my parent/i.test(hold), "hold: why, Download my data, Delete my account; no consent request", hold);
    await noScroll(d.page, "hold panel");
    await d.page.click('[data-panel="hold"] [data-act="hold-export"]');
    await sleep(500);
    const hex = await d.page.evaluate(() => SATPREP_ACCOUNT.lastExport);
    check(hex && hex.server && hex.server.profile, "hold: the export includes the server's copy");
    const heldId = await d.page.evaluate(() => SATPREP_ACCOUNT.user().id);
    // The test hook's account comes back on the next load (autologin), as a new account: record what the page did.
    await d.page.evaluate(() => { const be = SATPREP_ACCOUNT.backend, del = be.deleteMyAccount.bind(be); be.deleteMyAccount = async () => { await del(); sessionStorage.setItem("held-deleted", "1"); }; });
    await d.page.click('[data-panel="hold"] [data-act="hold-delete"]');
    await d.page.evaluate(() => { const s = document.getElementById("deleteSure"); s.checked = true; s.dispatchEvent(new Event("change")); });
    await Promise.all([d.page.waitForNavigation({ waitUntil: "networkidle0" }), d.page.evaluate(() => document.getElementById("deleteConfirm").click())]);
    const gone = { flag: await d.page.evaluate(() => sessionStorage.getItem("held-deleted")), ids: (await mockDb(d.page)).users.map(u => u.id) };
    check(gone.flag === "1" && !gone.ids.includes(heldId), "hold: Delete my account deletes it", gone);

    // 5. An under-18 birth year after a Google sign-in (mock): that account
    // is deleted; a failed deletion is tried three times, then the page signs
    // out (the server's purge_unfinished_signups() removes it after a day).
    for (const [fails, want] of [[2, true], [99, false]]) {
      const gp = await open(FV);
      await gp.page.goto(BASE, { waitUntil: "networkidle0" });
      await L.waitScreen(gp.page, "examPicker");
      await gp.page.evaluate(() => SATPREP_GUEST.signIn());
      await waitPanel(gp.page, "signin");
      await gp.page.click('[data-panel="signin"] [data-act="google"]');
      await waitPanel(gp.page, "google-mock");
      await fill(gp.page, "google-mock", { email: `gteen${fails}@example.com` });
      await submit(gp.page, "google-mock");
      check(await waitPanel(gp.page, "complete"), `Google sign-in (deletion fails ${fails}x): asks for the birth year`);
      await gp.page.evaluate((n) => {
        const be = SATPREP_ACCOUNT.backend, del = be.deleteMyAccount.bind(be);
        let left = n; window.__delCalls = 0;
        be.deleteMyAccount = async () => { window.__delCalls++; if (left-- > 0) throw new Error("offline"); return del(); };
      }, fails);
      await fill(gp.page, "complete", { birthYear: Y - 16, country: "IN", grade: 11 });
      await submit(gp.page, "complete");
      check(await waitPanel(gp.page, "adult-only", 20000), `Google sign-in, under 18 (deletion fails ${fails}x): the adult-only panel`);
      const r = await gp.page.evaluate(async () => ({ drop: SATPREP_ACCOUNT.lastDropTries, calls: window.__delCalls, signedIn: !!(await SATPREP_ACCOUNT.backend.currentUser().catch(() => null)) }));
      const users = (await mockDb(gp.page)).users.map(u => u.email);
      if (want) check(r.calls === 3 && r.drop.deleted === true && !r.signedIn && !users.includes(`gteen${fails}@example.com`), "Google sign-in, under 18: two failed deletions are retried; the third deletes the account", { r, users });
      else check(r.calls === 3 && r.drop.deleted === false && !r.signedIn && users.includes(`gteen${fails}@example.com`), "Google sign-in, under 18: after three failed deletions the page signs out (the account is left for the server's purge)", { r, users });
      check(errs(gp.log).length === 0, `Google sign-in, under 18 (deletion fails ${fails}x): no console errors`, errs(gp.log));
    }

    // 4. The flag on (test hook): the family flow as before.
    const e = await open({ backend: "mock", features: { firstVisit: true, minorAccounts: true } });
    await e.page.goto(BASE, { waitUntil: "networkidle0" });
    await L.waitScreen(e.page, "examPicker");
    await e.page.evaluate(() => SATPREP_GUEST.signUp());
    await waitPanel(e.page, "signup");
    await fill(e.page, "signup", { birthYear: Y - 15, country: "IN" });
    await submit(e.page, "signup");
    check(await waitPanel(e.page, "parent-needed"), "flag on: a 15-year-old in India is sent to a parent, as before");
  } finally {
    for (const b of opened) await b.close().catch(() => {});
    server.close();
  }
}

// ── gis ──
async function gis() {
  const crypto = require("crypto");
  const RS = require("./route-server");
  const PORT = Number(process.env.GIS_PORT || 5652);
  const { server } = await RS.start({ port: PORT });
  const LOCAL = `http://127.0.0.1:${PORT}/`;
  const HOST = `http://examstdy.test:${PORT}`;
  const ARGS = ["--host-resolver-rules=MAP examstdy.test 127.0.0.1", `--unsafely-treat-insecure-origin-as-secure=${HOST}`];
  const box = { exports: {} };
  new Function("self", fs.readFileSync(path.join(ROOT, "config.js"), "utf8"))(Object.assign(box, { location: { hostname: "examstdy.com" } }));
  const CLIENT_ID = box.SATPREP_CONFIG.GOOGLE_CLIENT_ID;
  // Google's script, stubbed: records initialize(), renderButton() and prompt().
  const STUB = `window.__gis = { init: [], render: [], prompt: 0 };
    window.google = { accounts: { id: {
      initialize: function (c) { if (window.__gisThrow) throw new Error("stub"); __gis.init.push(c); },
      renderButton: function (el, o) { var p = el.closest("[data-panel]"); __gis.render.push({ o: o, panel: p && p.dataset.panel });
        el.innerHTML = '<div role="button" data-gis-stub style="height:40px;box-sizing:border-box;border:1px solid #888;width:' + o.width + 'px">Continue with Google</div>'; },
      prompt: function () { __gis.prompt++; } } } };`;
  const opened = [];
  // mode: stub | block | throw (initialize throws)
  async function open({ supa, mode = "stub", viewport } = {}) {
    const { browser } = await L.launch({ autologin: false, exam: null, viewport, args: supa ? ARGS : [] });
    opened.push(browser);
    const page = await browser.newPage();
    await page.setBypassServiceWorker(true);
    const log = L.instrument(page);
    const seen = { gsi: [], supabase: [], idToken: [], outside: [] };
    await page.setRequestInterception(true);
    page.on("request", (r) => {
      const u = new URL(r.url());
      if (u.host === "accounts.google.com") {
        seen.gsi.push(u.pathname);
        if (u.pathname === "/gsi/client" && mode !== "block") return r.respond({ status: 200, contentType: "text/javascript", body: STUB });
        return r.abort();
      }
      if (/\.supabase\.co$/.test(u.host)) {
        seen.supabase.push(r.method() + " " + u.pathname + u.search);
        if (r.method() === "OPTIONS") return r.respond({ status: 200, headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "apikey, authorization, content-type, x-client-info, x-supabase-api-version, x-retry-count", "Access-Control-Allow-Methods": "GET,POST" } });
        if (u.pathname === "/auth/v1/settings") return r.respond({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify({ external: { google: true, email: true } }) });
        if (u.pathname === "/auth/v1/token" && u.searchParams.get("grant_type") === "id_token") {
          seen.idToken.push(JSON.parse(r.postData() || "{}"));
          return r.respond({ status: 400, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify({ code: 400, error_code: "bad_jwt", msg: "Bad ID token" }) });
        }
        return r.abort();
      }
      if (u.hostname !== "127.0.0.1" && u.hostname !== "examstdy.test") { seen.outside.push(r.url()); return r.abort(); }
      r.continue();
    });
    if (mode === "throw") await page.evaluateOnNewDocument(() => { window.__gisThrow = true; });
    return { page, log, seen };
  }
  const panelShown = (page, n, timeout = 15000) => page.waitForFunction((n) => {
    const a = document.getElementById("authScreen"), p = document.querySelector(`#authScreen [data-panel="${n}"]`);
    return !!a && !a.hidden && !!p && !p.hidden;
  }, { timeout }, n).then(() => true).catch(() => false);
  const buttons = (page, n) => page.evaluate((n) => {
    const p = document.querySelector(`[data-panel="${n}"]`), ours = p.querySelector('[data-act="google"]'), gisBox = p.querySelector("[data-gis]");
    const shown = (el) => !!el && !el.closest("[hidden]") && el.getClientRects().length > 0;
    return { ours: shown(ours), gis: shown(gisBox), stub: shown(p.querySelector("[data-gis-stub]")), or: shown(p.querySelector(".auth-or")),
      boxW: gisBox ? Math.round(gisBox.getBoundingClientRect().width) : 0, sw: document.documentElement.scrollWidth, vw: innerWidth };
  }, n);
  // Errors other than the requests this test refuses on purpose.
  const errs = (log) => log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|Failed to load resource|ERR_FAILED/.test(c)));
  const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
  try {
    // 1. The mock (127.0.0.1): no Google script, our own button.
    {
      const m = await open({});
      await m.page.goto(LOCAL, { waitUntil: "networkidle0" });
      await L.waitScreen(m.page, "examPicker");
      await m.page.evaluate(() => SATPREP_GUEST.signIn());
      await panelShown(m.page, "signin");
      await sleep(500);
      const b = await buttons(m.page, "signin");
      const kind = await m.page.evaluate(() => SATPREP_ACCOUNT.backend.kind + " " + JSON.stringify((self.SATPREP_CONFIG || {}).GOOGLE_CLIENT_ID));
      check(kind === 'mock ""' && m.seen.gsi.length === 0 && b.ours && !b.gis, "GIS, mock: no Google script on the exam search or sign-in, no client id on 127.0.0.1, our own button (google-mock) stays", { kind, gsi: m.seen.gsi, b });
      check(errs(m.log).length === 0, "GIS, mock: no console errors", errs(m.log));
    }

    // 2. The supabase profile: the exam search loads nothing from Google; sign-in draws the official button.
    {
      const g = await open({ supa: true });
      await g.page.goto(HOST + "/", { waitUntil: "networkidle0" });
      await L.waitScreen(g.page, "examPicker");
      await sleep(800);
      const kind = await g.page.evaluate(() => SATPREP_ACCOUNT.backend.kind);
      check(kind === "supabase" && g.seen.gsi.length === 0 && g.seen.supabase.some(x => /\/auth\/v1\/settings/.test(x)), "GIS, supabase profile: the exam search doesn't load Google's script", { kind, gsi: g.seen.gsi, supabase: g.seen.supabase });
      await g.page.evaluate(() => SATPREP_GUEST.signIn());
      await panelShown(g.page, "signin");
      await g.page.waitForFunction(() => window.__gis && __gis.render.length > 0, { timeout: 10000 }).catch(() => {});
      const st = await g.page.evaluate(() => ({ init: __gis.init.map(c => ({ ...c, callback: typeof c.callback })), render: __gis.render, prompt: __gis.prompt }));
      const c = st.init[st.init.length - 1] || {};
      check(g.seen.gsi.filter(p => p === "/gsi/client").length === 1 && c.client_id === CLIENT_ID && /^[0-9a-f]{64}$/.test(c.nonce || "") && c.ux_mode === "popup" && c.use_fedcm_for_button === true &&
        c.auto_select === false && c.cancel_on_tap_outside === true && c.context === "signin" && c.callback === "function" && st.prompt === 0,
        "GIS: sign-in loads Google's script once; initialize() has the client id, a SHA-256 hex nonce, popup, FedCM, no auto-select; no One Tap", { gsi: g.seen.gsi, c, prompt: st.prompt });
      const r = st.render[st.render.length - 1] || {};
      const b = await buttons(g.page, "signin");
      check(r.panel === "signin" && r.o.type === "standard" && r.o.theme === "outline" && r.o.size === "large" && r.o.text === "continue_with" && r.o.shape === "rectangular" &&
        r.o.width >= 200 && r.o.width <= 400 && Math.abs(r.o.width - Math.min(400, b.boxW)) <= 1 && b.stub && !b.ours && b.or,
        "GIS: the official button is drawn on sign-in, as wide as the panel (200-400 px), in place of ours", { r, b });

      // The callback, an error from Supabase: the raw nonce was sent; the error shows; a new nonce is set up.
      await g.page.evaluate((c) => __gis.init[__gis.init.length - 1].callback({ credential: "header.payload.sig", select_by: "btn" }), c);
      await g.page.waitForFunction(() => { const e = document.querySelector('[data-panel="signin"] [data-error]'); return e && !e.hidden; }, { timeout: 10000 }).catch(() => {});
      await g.page.waitForFunction((n) => __gis.init.length > n, { timeout: 10000 }, st.init.length).catch(() => {});
      const sent = g.seen.idToken[0] || {};
      const after = await g.page.evaluate(() => ({ err: document.querySelector('[data-panel="signin"] [data-error]').textContent, nonces: __gis.init.map(c => c.nonce), panel: [...document.querySelectorAll("#authScreen [data-panel]")].find(p => !p.hidden).dataset.panel }));
      check(sent.provider === "google" && sent.id_token === "header.payload.sig" && /^[0-9a-f]{64}$/.test(sent.nonce || "") && sha(sent.nonce) === c.nonce,
        "GIS callback: signInWithIdToken sends Google's ID token and the raw nonce (its SHA-256 is the nonce given to initialize)", { sent: { ...sent, nonce: sent.nonce }, hashed: c.nonce });
      check(/Google sign-in didn't work/.test(after.err) && after.panel === "signin" && after.nonces.length === st.init.length + 1 && after.nonces[after.nonces.length - 1] !== c.nonce,
        "GIS callback: a refused token shows in the panel's error, and GIS is set up again with a new nonce", after);

      // Sign-up (after the birth year) draws it there too.
      await g.page.click('[data-panel="signin"] [data-go="signup"]').catch(() => {});
      if (await panelShown(g.page, "signup", 5000)) {
        await g.page.$eval('[data-panel="signup"] [name="birthYear"]', (el, v) => { el.value = v; el.dispatchEvent(new Event("change", { bubbles: true })); }, String(Y - 25));
        await g.page.$eval('[data-panel="signup"] [name="country"]', (el) => { el.value = "IN"; el.dispatchEvent(new Event("change", { bubbles: true })); });
        await g.page.click('[data-panel="signup"] button[type=submit]');
      }
      const onSignup = await panelShown(g.page, "signup");
      await g.page.waitForFunction(() => __gis.render.some(r => r.panel === "signup"), { timeout: 10000 }).catch(() => {});
      const bs = await buttons(g.page, "signup");
      check(onSignup && bs.stub && !bs.ours && g.seen.gsi.filter(p => p === "/gsi/client").length === 1, "GIS: the sign-up panel gets the official button too (the script isn't loaded again)", { onSignup, bs, gsi: g.seen.gsi });

      // Success: signInWithIdToken resolves, and the page reloads (boot() takes the session from there).
      const init = await g.page.evaluate(() => {
        const be = SATPREP_ACCOUNT.backend;
        be.signInWithIdToken = async (a) => { sessionStorage.setItem("gis-args", JSON.stringify(a)); };
        return __gis.init[__gis.init.length - 1].nonce;
      });
      await Promise.all([
        g.page.waitForNavigation({ waitUntil: "networkidle0", timeout: 15000 }).catch(() => null),
        g.page.evaluate(() => { __gis.init[__gis.init.length - 1].callback({ credential: "header.payload.ok" }); }),
      ]);
      const args = JSON.parse(await g.page.evaluate(() => sessionStorage.getItem("gis-args")) || "{}");
      check(args.token === "header.payload.ok" && sha(args.nonce || "") === init, "GIS callback: on success the page reloads, after signInWithIdToken({ token, nonce: raw })", { args, init });
      check(g.seen.outside.length === 0 && g.seen.supabase.every(x => /\/auth\/v1\/(settings|token\?grant_type=id_token)/.test(x)), "GIS, supabase profile: nothing but the stubbed settings and ID-token calls went to Supabase; nothing else left the machine", { supabase: g.seen.supabase, outside: g.seen.outside });
      check(errs(g.log).length === 0, "GIS, supabase profile: no console errors", errs(g.log));
    }

    // 3. At 360 px: the button fits the panel; no horizontal scroll.
    {
      const n = await open({ supa: true, viewport: { width: 360, height: 740 } });
      await n.page.goto(HOST + "/", { waitUntil: "networkidle0" });
      await L.waitScreen(n.page, "examPicker");
      await n.page.evaluate(() => SATPREP_GUEST.signIn());
      await panelShown(n.page, "signin");
      await n.page.waitForFunction(() => window.__gis && __gis.render.length > 0, { timeout: 10000 }).catch(() => {});
      const b = await buttons(n.page, "signin");
      const w = await n.page.evaluate(() => __gis.render[__gis.render.length - 1].o.width);
      check(b.stub && w >= 200 && w <= b.boxW + 1 && b.sw <= b.vw, "GIS at 360 px: the official button fits the panel, no horizontal scroll", { b, w });
      // Wider, then back: the button is drawn again at the panel's new width.
      await n.page.setViewport({ width: 1280, height: 800 });
      await sleep(600);
      const wide = { b: await buttons(n.page, "signin"), w: await n.page.evaluate(() => __gis.render[__gis.render.length - 1].o.width) };
      await n.page.setViewport({ width: 360, height: 740 });
      await sleep(600);
      const narrow = { b: await buttons(n.page, "signin"), w: await n.page.evaluate(() => __gis.render[__gis.render.length - 1].o.width), inits: await n.page.evaluate(() => __gis.init.length) };
      check(wide.w === Math.min(400, wide.b.boxW) && narrow.w === w && narrow.b.sw <= narrow.b.vw && narrow.inits === 1, "GIS: a resized window redraws the button at the panel's width (no new initialize())", { wide, narrow });
    }

    // 4. Fallback: Google's script blocked, or initialize() throwing: our own button (the OAuth redirect).
    for (const mode of ["block", "throw"]) {
      const f = await open({ supa: true, mode });
      await f.page.goto(HOST + "/", { waitUntil: "networkidle0" });
      await L.waitScreen(f.page, "examPicker");
      await f.page.evaluate(() => SATPREP_GUEST.signIn());
      await panelShown(f.page, "signin");
      await f.page.waitForFunction(() => { const b = document.querySelector('[data-panel="signin"] [data-act="google"]'); return b && !b.hidden; }, { timeout: 15000 }).catch(() => {});
      const b = await buttons(f.page, "signin");
      check(f.seen.gsi.includes("/gsi/client") && b.ours && !b.gis && b.or, `GIS fallback (${mode === "block" ? "script blocked" : "initialize() throws"}): our own "Continue with Google" button shows`, { gsi: f.seen.gsi, b });
      // Ours still starts the OAuth redirect (refused here, so it stays on the page).
      await f.page.evaluate(() => { const be = SATPREP_ACCOUNT.backend; be.signInWithGoogle = async () => { window.__oauth = 1; return { redirected: true }; }; });
      await f.page.click('[data-panel="signin"] [data-act="google"]');
      await sleep(300);
      check(await f.page.evaluate(() => window.__oauth === 1), `GIS fallback (${mode}): our button starts the OAuth redirect (signInWithGoogle)`);
    }

    // 5. Parent accounts phase 0: a device where a child signed in with their code (satprep:known-minor, set by
    // account.js after childSignIn) never loads Google's script, and its visit counts send nothing, after the
    // child signed out too. With minor accounts on and off (the flag is the device's, whatever the switch).
    for (const on of [true, false]) {
      const k = await open({ supa: true });
      await k.page.evaluateOnNewDocument((on) => {
        try { localStorage.setItem("satprep:known-minor", "1"); } catch (_) {}
        window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { features: { minorAccounts: on } });
      }, on);
      await k.page.goto(HOST + "/", { waitUntil: "networkidle0" });
      await L.waitScreen(k.page, "examPicker");
      await k.page.evaluate(() => SATPREP_GUEST.signIn());
      await panelShown(k.page, "signin");
      await sleep(1200);
      const b = await buttons(k.page, "signin");
      const st = await k.page.evaluate(() => ({ minor: SATPREP_ACCOUNT.minorHere(), adult: SATPREP_ACCOUNT.adultHere(), blocked: window.TRACK ? TRACK.blocked() : "no TRACK" }));
      check(k.seen.gsi.length === 0 && b.ours && !b.gis && st.minor === true && st.adult === false && st.blocked === "minor",
        `phase 0, known minor (minor accounts ${on ? "on" : "off"}): no Google script, our own button; minorHere(), and the visit counts send nothing`, { gsi: k.seen.gsi, b, st });
    }
  } finally {
    for (const b of opened) await b.close().catch(() => {});
    server.close();
  }
}

(async () => {
  if (want("unit")) unit();
  if (want("mock")) await mock();
  if (want("sql")) await sql();
  if (want("edge")) await edge();
  if (want("browser")) await browser();
  if (want("gis")) await gis();
  process.exit(summary() ? 1 : 0);
})().catch((e) => { check(false, "crashed", String(e && e.stack || e).slice(0, 800)); summary(); process.exit(1); });
