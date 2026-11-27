#!/usr/bin/env node
/*
 * Sign-ups in India only (owner, 2026-11-21: "Whole site: India only" for
 * now). Visitors anywhere browse every exam; new accounts only for a country
 * in consent.js SIGNUP_COUNTRIES / the database's signup_countries().
 *
 *   node tests/india-signup-test.js [unit] [sql] [browser]
 *
 *   unit     the JS list and the SQL list agree (one change opens a country);
 *            no "for adults" / "adults only" / "18 and over" framing in the
 *            app's copy or the privacy notice; the privacy notice says
 *            accounts are open to students in India
 *   sql      every migration in PGlite, the production switch (family
 *            accounts on) included: an adult in India signs up; an adult in
 *            the US or the UK is refused (region_closed, no auth user kept);
 *            complete_profile() after a Google sign-up refuses another
 *            country and accepts India; a parent sign-up in India works; an
 *            account made outside India BEFORE the migration keeps working
 *            (syncs, its birth year can still be corrected, other fields change)
 *   browser  the site at BASE_URL (default http://127.0.0.1:5500/) with the
 *            mock: another country at the age step gets the "region" panel
 *            before the age is looked at (an under-18 year leaves no
 *            satprep:minor-seen), with no account made; Keep browsing returns to
 *            the exam; Change it, then India: sign-up; the time zone asks once
 *            "Is your country right?" both ways; a Google sign-in finished with
 *            another country is deleted and says so; an account from outside
 *            India made before (the autologin test account, US) opens and syncs;
 *            no 18-and-over wording on the visitor pages, the age step or the panel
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

function unit() {
  const C = require(path.join(ROOT, "consent.js"));
  const sql = fs.readFileSync(path.join(MIG, NEW_MIG), "utf8");
  const m = /function public\.signup_countries\(\)[\s\S]*?select array\[([^\]]*)\]::text\[\]/.exec(sql);
  const sqlList = m ? m[1].split(",").map(x => x.trim().replace(/'/g, "")).filter(Boolean) : null;
  check(JSON.stringify(sqlList) === JSON.stringify([...C.SIGNUP_COUNTRIES]) && JSON.stringify([...C.SIGNUP_COUNTRIES]) === '["IN"]',
    "the sign-up countries: consent.js SIGNUP_COUNTRIES and the migration's signup_countries() agree (India only)", { js: C.SIGNUP_COUNTRIES, sql: sqlList });
  check(C.signupOpen("IN") && !C.signupOpen("US") && !C.signupOpen("GB") && !C.signupOpen("") && !C.signupOpen(undefined), "consent.js signupOpen: India yes; the US, the UK and nothing no");
  // User-facing strings only (comments are left out).
  const strings = (src) => (src.match(/"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`|'(?:[^'\\]|\\.)*'/g) || []).join("\n");
  const stripTags = (html) => html.replace(/<!--[\s\S]*?-->/g, "").replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
  const files = { "account.js": strings(fs.readFileSync(path.join(ROOT, "account.js"), "utf8")), "backend.js": strings(fs.readFileSync(path.join(ROOT, "backend.js"), "utf8")),
    "core/runner.js": strings(fs.readFileSync(path.join(ROOT, "core/runner.js"), "utf8")), "core/workspace.js": strings(fs.readFileSync(path.join(ROOT, "core/workspace.js"), "utf8")),
    "index.html": stripTags(fs.readFileSync(path.join(ROOT, "index.html"), "utf8")), "privacy.html": stripTags(fs.readFileSync(path.join(ROOT, "privacy.html"), "utf8")) };
  const hits = Object.entries(files).flatMap(([f, t]) => (t.match(new RegExp(".{0,60}(?:" + FRAMING_RE.source + ").{0,40}", "gi")) || []).map(x => f + ": " + x.trim()));
  check(hits.length === 0, "no 'for adults' / 'adults only' / '18 and over' framing in the app's copy or the privacy notice", hits.slice(0, 6));
  const priv = files["privacy.html"];
  check(/Accounts are open to students in India for now/.test(priv) && /isn't for children under 13/.test(priv) && /Outside India:/.test(priv) && /Accounts made before keep working/.test(priv),
    "privacy.html: accounts open to students in India for now (with India's age rules), not under 13, outside India no new accounts and existing ones keep working");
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
  if (counting) check((await counted(g)) === 0, "sql (with 20261206 real sign-ups): an email-link sign-up refused for another country isn't counted");
  const cpIN = await as(g, () => q("select public.complete_profile($1, 'IN', 12, null, null) s", [Y - 30]));
  check(!cpIN.error && cpIN.rows[0].s === "not_required", "sql: complete_profile() accepts India", cpIN.error);
  if (counting) check((await counted(g)) === 1, "sql (with 20261206 real sign-ups): the email-link sign-up is counted once complete_profile() gives it an Indian birth year");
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
  const panelOf = (page) => page.evaluate(() => {
    if (document.getElementById("authScreen").hidden) return "app";
    const p = [...document.querySelectorAll("#authScreen [data-panel]")].find(x => !x.hidden);
    return p ? p.dataset.panel : null;
  });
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
  const toAge = async (page, exam) => {
    await page.goto(BASE + (exam ? "" : ""), { waitUntil: "networkidle0" });
    await page.waitForSelector(".exam-option", { timeout: 30000 });
    await page.click('.exam-option[data-exam="neet"]');
    await page.waitForSelector('#pfGuest [data-guest-act="signup"]', { timeout: 30000 });
    const card = await page.$eval("#pfGuest", e => e.innerText);
    await page.click('#pfGuest [data-guest-act="signup"]');
    await waitPanel(page, "signup");
    return card;
  };
  try {
    // 1. Another country (time zone agrees): the region panel, nothing kept, age not looked at.
    {
      const { page, log } = await open({ tz: "America/New_York" });
      const card = await toAge(page);
      check(/open to students in India/.test(card) && !FRAMING_RE.test(card), "visitor: the exam's sign-up card says accounts are open to students in India (no 18-and-over line)", card);
      const age = await page.$eval('[data-panel="signup"]', e => e.innerText);
      check(!FRAMING_RE.test(age), "the age step: no 18-and-over wording", age);
      await fill(page, "signup", { birthYear: Y - 15, country: "US" });
      await submit(page, "signup");
      check(await waitPanel(page, "region"), "US (time zone agrees): the region panel at once");
      const reg = await page.evaluate(() => ({ text: document.querySelector('[data-panel="region"]').innerText, seen: localStorage.getItem("satprep:minor-seen"), inputs: document.querySelectorAll('[data-panel="region"] input, [data-panel="region"] select').length }));
      check(/open to students in India for now/.test(reg.text) && /open other countries soon/.test(reg.text) && /keep browsing/i.test(reg.text) && !FRAMING_RE.test(reg.text) && !/under 18|years old|age/i.test(reg.text.replace(/pages?/gi, "")) && reg.inputs === 0,
        "the region panel: kind, India only for now, keep browsing; nothing about age; no fields", reg.text);
      check(reg.seen === null, "another country: the age isn't looked at (no satprep:minor-seen for a 15-year-old's year)", reg.seen);
      check((await mockUsers(page)).length === 0, "another country: no account on the (mock) server");
      check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "region panel: no horizontal scroll");
      await page.click('[data-panel="region"] [data-act="region-browse"]');
      check(await waitPanel(page, "app") && await page.evaluate(() => !document.getElementById("examHome").hidden), "Keep browsing: back to the exam page");
      // Change the country: India, an adult: sign-up.
      await page.click('#pfGuest [data-guest-act="signup"]');
      await waitPanel(page, "signup");
      await fill(page, "signup", { birthYear: Y - 30, country: "US" });
      await submit(page, "signup");
      await waitPanel(page, "region");
      await page.click('[data-panel="region"] [data-act="age-change"]');
      check(await waitPanel(page, "signup"), "Change it: back to the age step");
      await fill(page, "signup", { birthYear: Y - 30, country: "IN" });
      await submit(page, "signup");
      // Time zone (New York) vs India: asked once, then on.
      await sleep(300);
      const ask = await page.evaluate(() => { const e = document.querySelector('[data-panel="signup"] [data-error]'); return e && !e.hidden ? e.textContent : ""; });
      check(/Is your country right\?/.test(ask) && /outside India/.test(ask) && (await panelOf(page)) === "signup", "India chosen with a time zone outside India: asked once 'Is your country right?'", ask);
      await submit(page, "signup");
      check(await waitPanel(page, "signup"), "pressed again: on to the sign-up form");
      await fill(page, "signup", { email: "in-adult@example.com", password: "adult-pass-1" });
      await submit(page, "signup");
      check(await waitPanel(page, "check-email"), "India, 30: the account is made (confirm your email)");
      check((await mockUsers(page)).includes("in-adult@example.com"), "the (mock) server has the account");
      check(log.errors.length === 0, "no page errors (region panel and sign-up)", log.errors);
    }
    // 2. Time zone in India, another country chosen: asked once, then the region panel.
    {
      const { page } = await open({ tz: "Asia/Kolkata" });
      await toAge(page);
      await fill(page, "signup", { birthYear: Y - 30, country: "AE" });
      await submit(page, "signup");
      await sleep(300);
      const ask = await page.evaluate(() => { const e = document.querySelector('[data-panel="signup"] [data-error]'); return e && !e.hidden ? e.textContent : ""; });
      check(/Is your country right\?/.test(ask) && /in India/.test(ask), "another country with a time zone in India: asked once 'Is your country right?'", ask);
      await submit(page, "signup");
      check(await waitPanel(page, "region"), "pressed again with the same country: the region panel");
    }
    // 3. Google (mock), finished with another country: that sign-in is deleted.
    {
      const { page } = await open({ tz: "Europe/London" });
      await page.goto(BASE, { waitUntil: "networkidle0" });
      await page.waitForSelector(".exam-option", { timeout: 30000 });
      await page.evaluate(() => SATPREP_GUEST.signIn());
      await waitPanel(page, "signin");
      await page.click('[data-panel="signin"] [data-act="google"]');
      await waitPanel(page, "google-mock");
      await fill(page, "google-mock", { email: "g-uk@example.com" });
      await submit(page, "google-mock");
      check(await waitPanel(page, "complete", 20000), "Google: the profile step (birth year and country)");
      await fill(page, "complete", { birthYear: Y - 30, country: "GB", grade: 12 });
      await submit(page, "complete");
      check(await waitPanel(page, "region", 20000), "Google finished with the UK: the region panel");
      const started = await page.evaluate(() => !document.querySelector('[data-panel="region"] [data-region-started]').hidden);
      const users = await mockUsers(page);
      check(started && !users.includes("g-uk@example.com"), "the Google sign-in is deleted, and the panel says so", { started, users });
    }
    // 4. An account from outside India made before (the autologin account is a US adult): it opens and syncs.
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
