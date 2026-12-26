#!/usr/bin/env node
/*
 * Sign-ups and countries. Until 2026-11-29 new accounts were for India only
 * (owner, 2026-11-21); the landing release's one-step sign-up (owner: "Make it
 * one step") asks no country, so student sign-ups are open everywhere. The
 * database's signup_countries() stays India only for profiles that ARE given a
 * country with a birth year (the parent's family account form).
 *
 *   node tests/india-signup-test.js [unit] [sql] [browser]
 *
 *   unit     the JS list and the SQL list agree (India, for the parent form);
 *            no "for adults" / "adults only" / "18 and over" framing in the
 *            app's copy or the privacy notice; the privacy notice says anyone
 *            can sign up and no age or country is asked, and no longer says
 *            accounts are for India only
 *   sql      every migration in PGlite, the production switch (family
 *            accounts on) included: an adult in India with a birth year signs
 *            up; a profile given another country with a birth year is still
 *            refused (region_closed, no auth user kept); a sign-up with no
 *            country from anywhere is accepted and counted once confirmed;
 *            complete_profile() still refuses another country; a parent
 *            sign-up in India works; an account made outside India BEFORE
 *            keeps working (syncs, its birth year can still be corrected)
 *   browser  the site at BASE_URL (default http://127.0.0.1:5500/) with the
 *            mock: an exam's sign-up card has no India-only line; the sign-up
 *            panel has no country or birth year; an email sign-up from a US
 *            time zone makes an account; an account from outside India made
 *            before (the autologin test account, US) opens and syncs
 */
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");
const L = require("./lib");
const { check, info, summary, sleep, pgliteDir, BASE } = L;
const ROOT = path.resolve(__dirname, "..");
const MIG = path.join(ROOT, "supabase", "migrations");
const NEW_MIG = "20261207000001_india_signups.sql";
const Y = new Date().getFullYear();
const parts = process.argv.slice(2);
const want = (p) => parts.length === 0 || parts.includes(p);
// ("adults-only" alone is an error code's name, not copy.)
const FRAMING_RE = /for adults|adults only|18 and over/i;
const INDIA_ONLY_RE = /open to students in India|India for now|Open to students in India/;

function unit() {
  const C = require(path.join(ROOT, "consent.js"));
  const sql = fs.readFileSync(path.join(MIG, NEW_MIG), "utf8");
  const m = /function public\.signup_countries\(\)[\s\S]*?select array\[([^\]]*)\]::text\[\]/.exec(sql);
  const sqlList = m ? m[1].split(",").map(x => x.trim().replace(/'/g, "")).filter(Boolean) : null;
  check(JSON.stringify(sqlList) === JSON.stringify([...C.SIGNUP_COUNTRIES]) && JSON.stringify([...C.SIGNUP_COUNTRIES]) === '["IN"]',
    "the countries for profiles given one (the parent form): consent.js SIGNUP_COUNTRIES and the migration's signup_countries() agree (India)", { js: C.SIGNUP_COUNTRIES, sql: sqlList });
  check(C.signupOpen("IN") && !C.signupOpen("US") && !C.signupOpen("GB") && !C.signupOpen("") && !C.signupOpen(undefined), "consent.js signupOpen: India yes; the US, the UK and nothing no");
  // User-facing strings only (comments are left out).
  // A small lexer, not a regex over the whole file: an apostrophe in a comment ("Google's") must not pair with
  // a quote further down and swallow code (it did once comments about Facebook were added, 2026-12-13).
  const strings = (src) => {
    const out = [];
    for (let i = 0; i < src.length;) {
      const c = src[i], n = src[i + 1];
      if (c === "/" && n === "/") { while (i < src.length && src[i] !== "\n") i++; continue; }
      if (c === "/" && n === "*") { const e = src.indexOf("*/", i + 2); i = e < 0 ? src.length : e + 2; continue; }
      if (c === '"' || c === "'" || c === "`") {
        let j = i + 1;
        while (j < src.length && src[j] !== c) j += src[j] === "\\" ? 2 : 1;
        out.push(src.slice(i, j + 1));
        i = j + 1;
        continue;
      }
      i++;
    }
    return out.join("\n");
  };
  const stripTags = (html) => html.replace(/<!--[\s\S]*?-->/g, "").replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
  const files = { "account.js": strings(fs.readFileSync(path.join(ROOT, "account.js"), "utf8")), "backend.js": strings(fs.readFileSync(path.join(ROOT, "backend.js"), "utf8")),
    "core/runner.js": strings(fs.readFileSync(path.join(ROOT, "core/runner.js"), "utf8")), "core/workspace.js": strings(fs.readFileSync(path.join(ROOT, "core/workspace.js"), "utf8")),
    "index.html": stripTags(fs.readFileSync(path.join(ROOT, "index.html"), "utf8")), "privacy.html": stripTags(fs.readFileSync(path.join(ROOT, "privacy.html"), "utf8")) };
  const hits = Object.entries(files).flatMap(([f, t]) => (t.match(new RegExp(".{0,60}(?:" + FRAMING_RE.source + ").{0,40}", "gi")) || []).map(x => f + ": " + x.trim()));
  check(hits.length === 0, "no 'for adults' / 'adults only' / '18 and over' framing in the app's copy or the privacy notice", hits.slice(0, 6));
  const priv = files["privacy.html"];
  check(/Anyone can make a free account/.test(priv) && /We don't ask your age or country when you sign up/.test(priv) && /isn't for children under 13/.test(priv) && !INDIA_ONLY_RE.test(priv) && !/Outside India:/.test(priv),
    "privacy.html: anyone can sign up, no age or country asked, not under 13; no India-only line left");
  const app = files["account.js"] + files["core/runner.js"] + files["core/workspace.js"] + files["index.html"];
  // Allowed: the server's region_closed message (only a parent form with another country can get it) and the parent form's note.
  const hits2 = (app.match(new RegExp(".{0,40}(?:" + INDIA_ONLY_RE.source + ").{0,30}", "g")) || []).filter(x => !/We'll open other cou|parents and guardians/.test(x));
  check(hits2.length === 0, "no India-only sign-up line in the app's copy (the region_closed message and the parent form's note stay)", hits2.slice(0, 4));
}

async function pg({ upTo } = {}) {
  const { PGlite } = await import(pathToFileURL(path.join(pgliteDir(), "dist", "index.js")).href);
  const { pgcrypto } = await import(pathToFileURL(path.join(pgliteDir(), "dist", "contrib", "pgcrypto.js")).href);
  const db = new PGlite({ extensions: { pgcrypto } });
  const STUBS = /const STUBS = `([\s\S]*?)`;/.exec(fs.readFileSync(path.join(__dirname, "phase4c-sql-test.js"), "utf8"))[1];
  await db.exec(STUBS);
  const files = fs.readdirSync(MIG).filter(f => f.endsWith(".sql")).sort();
  const apply = async (f) => db.exec(fs.readFileSync(path.join(MIG, f), "utf8").replace(/create extension if not exists (pg_cron|pg_net)[^;]*;/g, ""));
  for (const f of files) { if (upTo && f >= upTo) break; await apply(f); }
  return { db, apply, rest: files.filter(f => upTo && f >= upTo) };
}

async function sql() {
  const { db, apply, rest } = await pg({ upTo: NEW_MIG });
  const q = async (s, p) => { try { return { rows: (await db.query(s, p)).rows }; } catch (e) { return { error: e.message }; } };
  // Dashboard sign-up counting (20261206000001_real_signups.sql, production): a finished sign-up in
  // India is still counted once with this migration on top; a refused one never is. Checked once
  // that migration is in this branch (it comes with the merge of production).
  const counting = !(await q("select 1 from public.signup_counted limit 0")).error;
  if (counting) await db.exec("alter table auth.users add column if not exists email_confirmed_at timestamptz");
  const confirm = (uid) => q("update auth.users set email_confirmed_at = now() where id = $1", [uid]);
  const counted = async (uid) => (await q("select count(*)::int n from public.signup_counted where user_id = $1", [uid])).rows[0].n;
  const mk = (email, meta) => q("insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id", [email, JSON.stringify(meta || {})]);
  const as = async (uid, fn) => {
    await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${uid}', false);`);
    try { return await fn(); } finally { await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false);"); }
  };
  // Before the migration: an adult in the US with an account (accounts were open everywhere).
  const usOld = (await mk("us-old@example.com", { birth_year: Y - 30, country: "US" })).rows[0].id;
  for (const f of rest) await apply(f);
  check((await q("select public.minor_accounts_enabled() v")).rows[0].v === true, "sql: the production switch is on (family accounts), as live");
  check(JSON.stringify((await q("select public.signup_countries() c")).rows[0].c) === '["IN"]', "sql: signup_countries() is India only");
  const inAdult = await mk("in-adult@example.com", { birth_year: Y - 25, country: "IN" });
  check(!inAdult.error && (await q("select consent_status, role from public.profiles where id = $1", [inAdult.rows[0].id])).rows[0].consent_status === "not_required", "sql: an adult in India signs up (not_required)", inAdult.error);
  for (const c of ["US", "GB", "DE"]) {
    const r = await mk(c.toLowerCase() + "-adult@example.com", { birth_year: Y - 30, country: c });
    const kept = (await q("select count(*)::int n from auth.users where email = $1", [c.toLowerCase() + "-adult@example.com"])).rows[0].n;
    check(!!r.error && /region_closed/.test(r.error) && kept === 0, `sql: an adult in ${c} can't sign up (region_closed; no auth user kept)`, r.error);
  }
  const minorUS = await mk("us-15@example.com", { birth_year: Y - 15, country: "US" });
  check(!!minorUS.error, "sql: a 15-year-old in the US gets no account either");
  const parent = await mk("parent-in@example.com", { birth_year: Y - 40, country: "IN", account_role: "parent" });
  check(!parent.error && (await q("select role from public.profiles where id = $1", [parent.rows[0].id])).rows[0].role === "parent", "sql: a parent in India signs up (parent account)", parent.error);
  if (counting) {
    const before = (await q("select count(*)::int n from public.signup_counted")).rows[0].n;
    await confirm(inAdult.rows[0].id); await confirm(parent.rows[0].id);
    const after = (await q("select count(*)::int n from public.signup_counted")).rows[0].n;
    check(before === 0 && (await counted(inAdult.rows[0].id)) === 1 && (await counted(parent.rows[0].id)) === 1 && after === 2,
      "sql (with 20261206 real sign-ups): the Indian adult and parent are counted once each when their email is confirmed; the refused US, GB, DE and US-15 sign-ups never are", { before, after });
  } else info("sql: 20261206000001_real_signups.sql isn't in this branch yet: sign-up counting not checked");
  // Google / email link: the profile is finished later.
  const g = (await mk("g@example.com", {})).rows[0].id;
  if (counting) await confirm(g);
  const cpUS = await as(g, () => q("select public.complete_profile($1, 'US', null, null, null) s", [Y - 30]));
  check(!!cpUS.error && /region_closed/.test(cpUS.error) && (await q("select birth_year from public.profiles where id = $1", [g])).rows[0].birth_year === null, "sql: complete_profile() refuses another country (nothing saved)", cpUS.error);
  if (counting) check((await counted(g)) === 1, "sql (one-step sign-up, 20261209): an email-link sign-up is counted once confirmed, without a birth year (the refused country changes nothing)");
  const cpIN = await as(g, () => q("select public.complete_profile($1, 'IN', 12, null, null) s", [Y - 30]));
  check(!cpIN.error && cpIN.rows[0].s === "not_required", "sql: complete_profile() accepts India", cpIN.error);
  if (counting) check((await counted(g)) === 1, "sql: still counted once after complete_profile() gives it an Indian birth year");
  const nowhere = await mk("us-onestep@example.com", { timezone: "America/New_York" });
  check(!nowhere.error && (await q("select consent_status from public.profiles where id = $1", [nowhere.rows[0].id])).rows[0].consent_status === "not_required", "sql: a one-step sign-up (no country, from anywhere) is accepted", nowhere.error);
  // The account made outside India before keeps working.
  check((await q("select public.can_sync($1) v", [usOld])).rows[0].v === true && (await q("select public.account_held($1) v", [usOld])).rows[0].v === false, "sql: the US account made before still syncs and isn't held");
  const by = await as(usOld, () => q("select public.update_my_birth_year($1) r", [Y - 31]));
  check(!by.error && by.rows[0].r.changed === true, "sql: its birth year can still be corrected (to another adult year)", by.error);
  const gr = await q("update public.profiles set grade = 11, timezone = 'America/New_York' where id = $1 returning grade", [usOld]);
  check(!gr.error && gr.rows[0].grade === 11, "sql: other changes to it still work", gr.error);
  const mv = await q("update public.profiles set country = 'GB' where id = $1", [usOld]);
  check(!!mv.error && /region_closed/.test(mv.error), "sql: moving a profile to a closed country isn't possible (no client can change the country anyway)", mv.error);
}

async function browser() {
  const opened = [];
  const open = async ({ hook, tz } = {}) => {
    const { browser } = await L.launch({ autologin: false, exam: null });
    opened.push(browser);
    const page = await browser.newPage();
    const log = L.instrument(page);
    if (tz) await page.emulateTimezone(tz);
    await page.evaluateOnNewDocument((h) => { window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, h); }, hook || { backend: "mock", features: { firstVisit: true } });
    return { page, log };
  };
  const waitPanel = (page, n, timeout = 15000) => page.waitForFunction((n) => {
    const auth = document.getElementById("authScreen");
    if (n === "app") return auth && auth.hidden && !document.getElementById("appMain").hidden;
    const p = document.querySelector(`#authScreen [data-panel="${n}"]`);
    return auth && !auth.hidden && p && !p.hidden;
  }, { timeout }, n).then(() => true).catch(() => false);
  const fill = async (page, panel, values) => {
    for (const [name, v] of Object.entries(values)) {
      await page.$eval(`[data-panel="${panel}"] [name="${name}"]`, (el, val) => { el.value = val; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); }, String(v));
    }
  };
  const submit = (page, panel) => page.click(`[data-panel="${panel}"] button[type=submit]`);
  const mockUsers = (page) => page.evaluate(() => new Promise((res) => {
    const r = indexedDB.open("satprep-mock", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("kv");
    r.onsuccess = () => { const t = r.result.transaction("kv", "readonly").objectStore("kv").get("db"); t.onsuccess = () => res(Object.values((t.result || {}).users || {}).map(u => u.email)); t.onerror = () => res([]); };
  }));
  try {
    // 1. A visitor from New York: the exam's card, the one-step sign-up, an account.
    {
      const { page, log } = await open({ tz: "America/New_York" });
      await page.goto(BASE, { waitUntil: "networkidle0" });
      await page.waitForSelector(".exam-option", { timeout: 30000 });
      await page.click('.exam-option[data-exam="neet"]');
      await page.waitForSelector('#pfGuest [data-guest-act="signup"]', { timeout: 30000 });
      const card = await page.$eval("#pfGuest", e => e.innerText);
      check(!INDIA_ONLY_RE.test(card) && !FRAMING_RE.test(card), "visitor: the exam's sign-up card has no India-only or 18-and-over line", card);
      await page.click('#pfGuest [data-guest-act="signup"]');
      await waitPanel(page, "signup");
      const f = await page.evaluate(() => [...document.querySelectorAll('[data-panel="signup"] input, [data-panel="signup"] select')].filter(e => e.getClientRects().length).map(e => e.name));
      check(JSON.stringify(f) === '["agree","email","password"]', "the sign-up panel: the consent box, email and password, no country or birth year", f);
      await fill(page, "signup", { email: "ny-adult@example.com", password: "adult-pass-1" });
      await submit(page, "signup");
      check(await waitPanel(page, "check-email"), "a sign-up from a US time zone: the account is made (confirm your email)");
      check((await mockUsers(page)).includes("ny-adult@example.com"), "the (mock) server has the account");
      check(log.errors.length === 0, "no page errors (sign-up)", log.errors);
    }
    // 2. An account from outside India made before (the autologin account is a US adult): it opens and syncs.
    {
      const { page, log } = await open({ hook: { backend: "mock", autologin: "9", exam: "sat" } });
      await page.goto(BASE, { waitUntil: "networkidle0" });
      const ok = await waitPanel(page, "app", 20000);
      const st = await page.evaluate(async () => ({ country: (SATPREP_ACCOUNT.user() || {}).profile && SATPREP_ACCOUNT.user().profile.country, sync: !!SATPREP_ACCOUNT.engine }));
      check(ok && st.country === "US" && st.sync, "an account outside India made before (US): the app opens and syncs as before", st);
      check(log.errors.length === 0, "no page errors (US account)", log.errors);
    }
  } finally {
    for (const b of opened) await b.close().catch(() => {});
  }
}

(async () => {
  if (want("unit")) unit();
  if (want("sql")) await sql();
  if (want("browser")) {
    if (!(await L.waitServer(BASE, 3000))) check(false, "site reachable at " + BASE);
    else await browser();
  }
  process.exit(summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
