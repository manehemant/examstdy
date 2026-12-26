#!/usr/bin/env node
/*
 * Tester probe for 20261203000001_dashboard_days.sql (admin_traffic_days):
 * random traffic over 12 days (adult tabs and bare counts, own and not, many
 * sources, campaigns and devices), then per day and per key reconciliation
 * against admin_traffic_stats(), before and after a partial rollup; access
 * (anon, non-admin, aal1 with a verified factor), privileges, aggregates-only
 * output, filter validation edges (200/201 chars, empty key, dim without key).
 *   node tests/dashboard-v2-sql-probe.js
 */
const path = require("path");
const fs = require("fs");
const { pathToFileURL } = require("url");
const { check, info, summary, pgliteDir } = require("./lib");
const ROOT = path.resolve(__dirname, "..");
const MIG = path.join(ROOT, "supabase", "migrations");
const STUBS = /const STUBS = `([\s\S]*?)`;/.exec(fs.readFileSync(path.join(__dirname, "phase4c-sql-test.js"), "utf8"))[1];
const SESSION = (n) => n.toString(16).padStart(32, "0");

(async () => {
  const { PGlite } = await import(pathToFileURL(path.join(pgliteDir(), "dist", "index.js")).href);
  const { pgcrypto } = await import(pathToFileURL(path.join(pgliteDir(), "dist", "contrib", "pgcrypto.js")).href);
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(STUBS);
  await db.exec("alter table auth.users add column raw_app_meta_data jsonb default '{}'::jsonb");
  const files = fs.readdirSync(MIG).filter(f => f.endsWith(".sql") && !/_switch_on_/.test(f)).sort();
  for (const f of files) await db.exec(fs.readFileSync(path.join(MIG, f), "utf8").replace(/create extension if not exists (pg_cron|pg_net)[^;]*;/g, ""));
  const all = fs.readdirSync(MIG).filter(f => f.endsWith(".sql")).sort();
  check(all[all.length - 1] === "20261203000001_dashboard_days.sql", "migration timestamp sorts after every existing migration (switch-on files included)", all.slice(-3));

  const q = async (sql, params) => { try { return { rows: (await db.query(sql, params)).rows }; } catch (e) { return { error: e.message }; } };
  const as = async (role, uid, fn) => {
    await db.exec(`set role ${role}; select set_config('request.jwt.claim.sub', '${uid || ""}', false);`);
    try { return await fn(); } finally { await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false);"); }
  };
  const Y = new Date().getFullYear();
  const mk = async (email) => (await db.query("insert into auth.users (email, raw_user_meta_data, raw_app_meta_data) values ($1, $2, $3) returning id",
    [email, JSON.stringify({ birth_year: Y - 30, country: "IN" }), JSON.stringify({ provider: "email" })])).rows[0].id;
  const ADMIN = await mk("owner@example.com"), STU = await mk("s@example.com");
  await db.query("insert into public.staff (user_id) values ($1)", [ADMIN]);
  const adm = (sql, p) => as("authenticated", ADMIN, () => q(sql, p));
  const today = (await db.query("select public.ist_today()::text d")).rows[0].d;
  const day = (n) => { const d = new Date(today + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const FROM = day(-11);

  // ── Random traffic ──
  let seed = 12345;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const pick = (xs) => xs[Math.floor(rnd() * xs.length)];
  const SRC = [null, "facebook", "instagram", "google"], CAMP = [null, "c-upsc", "c-neet", "c-jee"], DEV = ["mobile", "desktop", "tablet", null];
  const rows = [];
  let sid = 1;
  for (let k = 0; k <= 11; k++) {
    const D = day(-11 + k);
    const tabs = 5 + Math.floor(rnd() * 10);
    for (let t = 0; t < tabs; t++) {
      const bare = rnd() < 0.3, s = bare ? null : SESSION(sid++), own = !bare && rnd() < 0.15;
      const src = pick(SRC), camp = pick(CAMP), dev = pick(DEV), ref = rnd() < 0.3 ? "bing.com" : null;
      const landed = bare || rnd() < 0.9;
      let m = 0;
      const ev = (type, extra) => rows.push(Object.assign({ type, day: D, session: s, own, device: dev, utm_source: src, utm_campaign: camp, ref_host: ref, value: 0, minute: m++ }, extra || {}));
      if (landed) ev("page_view", { value: 1 });
      for (let i = 0; i < Math.floor(rnd() * 3); i++) ev("page_view", { value: 0, utm_source: null, utm_campaign: null, ref_host: null });
      if (rnd() < 0.6) ev("exam_picked", { exam: "neet" });
      if (rnd() < 0.5) ev("first_question", { exam: "neet" });
      if (rnd() < 0.15) ev("free_limit_reached", { exam: "neet" });
      if (!bare && rnd() < 0.25) { ev("signup_started"); ev("signup_completed"); }
    }
  }
  for (const e of rows) {
    const bare = e.session === null;
    await db.query(`insert into public.site_events (ts, day, type, path, exam, ref_host, utm_source, utm_campaign, session, device, lang, country, is_returning, own, value)
      values (($2::date + time '06:00') + make_interval(mins => $14::int), $2::date, $1, '/', $3, $4, $5, $6, $7, $8, $9, 'IN', $10, $11, $12)`.replace("$14", "$13"),
    [e.type, e.day, e.exam || null, e.ref_host, e.utm_source, e.utm_campaign, e.session, e.device, bare ? null : "en", bare ? null : false, e.own, e.value, e.minute]);
  }
  info("events inserted: " + rows.length);

  const days = async (from, to, own, dim, key) => adm("select public.admin_traffic_days($1::date, $2::date, $3, $4, $5) r", [from, to, !!own, dim === undefined ? null : dim, key === undefined ? null : key]);
  const traffic = async (from, to, own) => (await adm("select public.admin_traffic_stats($1::date, $2::date, $3) r", [from, to, !!own])).rows[0].r;

  async function reconcile(label) {
    for (const own of [false, true]) {
      const d = (await days(FROM, today, own)).rows[0].r;
      const bad = [];
      for (const x of d.days) {
        const t = await traffic(x.day, x.day, own);
        const f = (k, b) => Number((t.funnel.find(s => s.step === k) || {})[b] || 0);
        const exp = { visits: t.totals.page_loads, page_views: t.totals.page_views, exams_picked: f("exam_picked", "events"), practice_starts: f("first_question", "events"),
          free_limit: f("free_limit_reached", "events"), signups: f("signup_completed", "sessions") };
        for (const k in exp) if (Number(x[k]) !== Number(exp[k])) bad.push({ day: x.day, k, got: x[k], exp: exp[k] });
        // independent count from the raw events
        const raw = rows.filter(e => e.day === x.day && (own || !e.own));
        const indep = { visits: raw.filter(e => e.type === "page_view" && e.value === 1).length, page_views: raw.filter(e => e.type === "page_view").length,
          practice_starts: raw.filter(e => e.type === "first_question").length, exams_picked: raw.filter(e => e.type === "exam_picked").length,
          free_limit: raw.filter(e => e.type === "free_limit_reached").length, signups: new Set(raw.filter(e => e.type === "signup_completed").map(e => e.session)).size };
        for (const k in indep) if (Number(x[k]) !== indep[k]) bad.push({ day: x.day, k, got: x[k], indep: indep[k] });
      }
      check(d.days.length === 12 && bad.length === 0, `${label} own=${own}: every day's six counts equal admin_traffic_stats() for that day and an independent count of the raw events`, bad.slice(0, 5));
      // every key of every dim over the whole range
      const t = await traffic(FROM, today, own);
      const mism = [];
      for (const dim of ["source", "campaign", "device"]) for (const x of (t.top[dim] || [])) {
        const f = (await days(FROM, today, own, dim, x.key)).rows[0].r;
        const fv = f.days.reduce((s, y) => s + Number(y.f_visits), 0), fs = f.days.reduce((s, y) => s + Number(y.f_signups), 0);
        if (fv !== Number(x.events) || fs !== Number(x.value)) mism.push({ dim, key: x.key, fv, ev: x.events, fs, val: x.value });
        // the unfiltered columns don't change with a filter
        if (f.days.some((y, i) => y.visits !== d.days[i].visits && !own)) mism.push({ dim, key: x.key, note: "unfiltered column changed" });
      }
      check(mism.length === 0, `${label} own=${own}: for every source, campaign and device key, filtered visits and sign-ups add up to admin_traffic_stats()' top list`, mism.slice(0, 5));
      const unknown = (await days(FROM, today, own, "source", "no-such-source")).rows[0].r;
      check(unknown.days.every(y => y.f_visits === 0 && y.f_signups === 0), `${label} own=${own}: an unknown key gives zeros, not nulls`);
    }
  }
  await reconcile("live");
  // Roll up all days but the last 3 (the daily job only rolls finished days; simulate a partial state).
  const m = await q("select public.site_stats_maintain() r");
  info("rollup: " + JSON.stringify(m.rows && m.rows[0].r || m.error));
  await reconcile("after rollup");

  // ── Shape: aggregates only ──
  const d = (await days(FROM, today, false, "campaign", "c-upsc")).rows[0].r;
  const ks = new Set(); for (const x of d.days) Object.keys(x).forEach(k => ks.add(k));
  check(JSON.stringify(Object.keys(d).sort()) === JSON.stringify(["days", "filter", "include_own", "range"]) &&
    JSON.stringify([...ks].sort()) === JSON.stringify(["day", "exams_picked", "f_signups", "f_visits", "free_limit", "page_views", "practice_starts", "signups", "visits"]) &&
    !/[0-9a-f]{32}/.test(JSON.stringify(d)), "output: only the range, filter, include_own and per-day counts; no session id anywhere", { top: Object.keys(d), day: [...ks] });

  // ── Validation edges ──
  const e = async (...a) => (await days(...a)).error || "ok";
  const v = {
    k200: await e(FROM, today, false, "source", "x".repeat(200)), k201: await e(FROM, today, false, "source", "x".repeat(201)),
    empty: await e(FROM, today, false, "source", ""), nullkey: await e(FROM, today, false, "device", null), lang: await e(FROM, today, false, "lang", "en"),
    keyNoDim: await e(FROM, today, false, null, "facebook"), caseDim: await e(FROM, today, false, "Source", "facebook"),
    reversed: await e(today, FROM), long: await e(day(-801), today), maxok: await e(day(-800), today), nullFrom: await e(null, today),
    inj: await e(FROM, today, false, "source", "x' or '1'='1"),
  };
  info("validation: " + JSON.stringify(v));
  check(v.k200 === "ok" && /invalid filter/.test(v.k201) && /invalid filter/.test(v.nullkey) && /invalid filter/.test(v.lang) && /invalid filter/.test(v.caseDim) &&
    v.keyNoDim === "ok" && /invalid range/.test(v.reversed) && /invalid range/.test(v.long) && v.maxok === "ok" && /invalid range/.test(v.nullFrom) && v.inj === "ok",
    "validation: key up to 200 chars, 201 refused; null key, other or mis-cased dim refused; key without dim ignored; ranges as admin_check_range (801 days refused, 800 ok)", v);
  check(v.empty === "ok", "validation: an empty-string key with a dim is accepted by SQL (backend.js refuses it client-side) [informational]", v.empty);

  // ── Access ──
  const anon = await as("anon", null, () => q("select public.admin_traffic_days(current_date, current_date, false, null, null) r"));
  const stu = await as("authenticated", STU, () => q("select public.admin_traffic_days(current_date, current_date, false, null, null) r"));
  check(/permission denied/.test(anon.error || "") && /not_admin/.test(stu.error || ""), "access: anon has no execute privilege; a signed-in non-admin gets not_admin", [anon.error, stu.error]);
  const priv = (await db.query(`select has_function_privilege('anon', 'public.admin_traffic_days(date,date,boolean,text,text)', 'execute') a,
    has_function_privilege('authenticated', 'public.admin_traffic_days(date,date,boolean,text,text)', 'execute') u,
    (select prosecdef from pg_proc where proname = 'admin_traffic_days') sd, (select proconfig from pg_proc where proname = 'admin_traffic_days') cfg,
    (select provolatile from pg_proc where proname = 'admin_traffic_days') vol`)).rows[0];
  check(priv.a === false && priv.u === true && priv.sd === true && JSON.stringify(priv.cfg).includes("search_path") && priv.vol === "s", "privileges: anon none, authenticated execute (guarded inside), security definer with empty search_path, stable", priv);
  await db.exec(`create table auth.mfa_factors (id uuid primary key default gen_random_uuid(), user_id uuid, status text);`);
  await db.query("insert into auth.mfa_factors (user_id, status) values ($1, 'verified')", [ADMIN]);
  await db.exec(`select set_config('request.jwt.claims', '{"aal":"aal1"}', false)`);
  const a1 = await days(today, today);
  await db.exec(`select set_config('request.jwt.claims', '{"aal":"aal2"}', false)`);
  const a2 = await days(today, today);
  check(/aal2_required/.test(a1.error || "") && !a2.error, "two-step: an admin with a verified factor is refused on aal1, served on aal2", [a1.error, a2.error]);
  // The guard runs before the filter check (no information from validation errors to non-admins).
  const stuBad = await as("authenticated", STU, () => q("select public.admin_traffic_days(current_date, current_date, false, 'lang', 'x') r"));
  check(/not_admin/.test(stuBad.error || ""), "access: a non-admin with a bad filter gets not_admin (guard first)", stuBad.error);
  process.exit(summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
