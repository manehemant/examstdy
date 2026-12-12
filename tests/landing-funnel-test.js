#!/usr/bin/env node
/*
 * The landing funnel (owner, 2026-12-02: "track every click and show where users
 * drop off"; 20261210000001_landing_funnel.sql for the server side, tested in
 * tests/landing-funnel-sql-test.js):
 *   track    track.js in a VM: the new types are bare counts; TRACK.once counts
 *            once per page load for each type AND value (lp_answered 1 and 2 are
 *            two steps, a second lp_answered 1 is none; full events once per
 *            tab the same way, an old valueless entry still dedupes); a bare
 *            count keeps its value only for the landing's valued steps and the
 *            sign-up's outcome (0-99), never for a page view or qlink_answered
 *   events   the landing in Chrome (test sink): lp_shown and lp_q_shown 1 when
 *            the first question draws; lp_answered n, lp_next n and lp_q_shown
 *            n+1 for each question, each once; lp_score_shown, lp_try_again; a
 *            second round after Try again adds nothing; qlink_answered still
 *            once; lp_signup_click 10 (the slim bar), n (the lock on question n),
 *            20 (the score card); then the sign-up from the landing:
 *            signup_opened, signup_error 1 (a short password), signup_submitted,
 *            signup_created 1, each once; every event a bare count (no session)
 *            with the exam and no personal data
 *   admin    admin.html as the mock admin with made-up numbers: ADMIN_DASH.
 *            landingFunnel()'s maths on a small known input (counts, % of
 *            landing shown, who left before the next step, the detail rows, the
 *            headline "X completed all 5, Y left in between, Z signed up"); the
 *            Traffic tab's Landing funnel table and headline from the fixture;
 *            a device filter asks for that device; a source filter says the
 *            steps can't be split that way; no console errors
 *   scholarship  /msse-4/ and /msse-7/ (the ads' pages) record the same lp_* events, each with
 *            its own path and exam; the admin panel asks for those two paths (p_paths)
 *   node tests/landing-funnel-test.js [track|events|scholarship|admin ...]
 * A Render-like build (tests/route-server.js) on LANDING_FUNNEL_PORT (default
 * 5676), the mock backend; nothing but 127.0.0.1; test emails @example.com.
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const L = require("./lib");
const RS = require("./route-server");
const { check, info, sleep } = L;
const ROOT = path.resolve(__dirname, "..");
const PORT = Number(process.env.LANDING_FUNNEL_PORT || 5676);
const BASE = "http://127.0.0.1:" + PORT + "/";
const FIX_SRC = fs.readFileSync(path.join(__dirname, "fixtures", "admin-stats-fixture.js"), "utf8");
const FIX = require("./fixtures/admin-stats-fixture.js");

const scenarios = {};

// ── track.js in a VM (the live site's rules: our host, the real backend) ──
function trackPage(opts) {
  const o = opts || {};
  const store = (init) => { const m = new Map(Object.entries(init || {})); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), _m: m }; };
  const fetched = [];
  const w = {
    location: { protocol: "https:", hostname: "examstdy.com", host: "examstdy.com", pathname: "/upsc-pre/", search: "" },
    navigator: { language: "en-IN", webdriver: false }, localStorage: store(o.local), sessionStorage: store(o.session),
    SATPREP_CONFIG: { SUPABASE_URL: "https://proj.supabase.co" }, SATPREP_BACKEND: { choose: () => ({ kind: "supabase" }) },
    SATPREP_ACCOUNT: o.adult ? { minorHere: () => false, adultHere: () => true } : undefined,
    CONSENT: require(path.join(ROOT, "consent.js")), crypto: require("crypto").webcrypto,
    fetch: (url, init) => { fetched.push({ url, init }); return Promise.resolve({}); },
    matchMedia: () => ({ matches: false }), innerWidth: 1440, innerHeight: 900,
    Intl, URL, URLSearchParams, Blob, Math, JSON, Date, Array, Object, String, Number, Set, isFinite, Uint8Array, setTimeout, clearTimeout, setInterval: () => 0,
    document: { referrer: "", readyState: "complete", visibilityState: "visible", hasFocus: () => true, body: { dataset: {} }, addEventListener() {}, querySelectorAll: () => [] },
    addEventListener() {},
  };
  w.self = w;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, "track.js"), "utf8"), w);
  return { w, T: w.TRACK, sent: () => fetched.map(f => JSON.parse(f.init.body)) };
}

scenarios.track = async () => {
  const NEW = ["lp_shown", "lp_q_shown", "lp_answered", "lp_next", "lp_score_shown", "lp_try_again", "lp_signup_click", "signup_created", "signup_error"];
  const p = trackPage();
  check(NEW.every(t => p.T.TYPES.has(t) && p.T.BARE.has(t)), "track: the nine new types are known and bare counts", NEW.filter(t => !p.T.BARE.has(t)));
  check(JSON.stringify([...p.T.VALUED].sort()) === JSON.stringify(["lp_answered", "lp_next", "lp_q_shown", "lp_signup_click", "signup_created", "signup_error"]), "track: only the landing's numbered steps and the sign-up's outcome keep a value", [...p.T.VALUED]);
  const r = [p.T.once("lp_answered", { exam: "upsc-pre", value: 1 }), p.T.once("lp_answered", { exam: "upsc-pre", value: 2 }), p.T.once("lp_answered", { exam: "upsc-pre", value: 1 }),
    p.T.once("lp_shown", { exam: "upsc-pre" }), p.T.once("lp_shown", { exam: "upsc-pre" }), p.T.once("qlink_answered", { exam: "upsc-pre" }), p.T.once("qlink_answered", { exam: "upsc-pre" })];
  check(JSON.stringify(r) === "[true,true,false,true,false,true,false]", "track: once per page load for each type and value (lp_answered 1, 2 count; a second 1 doesn't; lp_shown and qlink_answered once)", r);
  const s = p.sent();
  check(s.length === 4 && s[0].value === 1 && s[1].value === 2 && !("value" in s[2]) && !("value" in s[3]) && s.every(e => !("session" in e) && !("lang" in e) && !("returning" in e) && e.exam === "upsc-pre"),
    "track: bare counts with the question as their value; lp_shown and qlink_answered carry no value; no session, language or returning", s);
  p.T.event("page_view", { value: 7 }); p.T.event("signup_opened", { value: 7 }); p.T.event("lp_signup_click", { value: 10 }); p.T.event("signup_error", { value: 3 });
  p.T.event("lp_q_shown", { value: 100 }); p.T.event("lp_next", { value: 2.5 }); p.T.event("lp_answered", { value: -1 });
  const t = p.sent().slice(4);
  check(!("value" in t[0]) && !("value" in t[1]) && t[2].value === 10 && t[3].value === 3 && t.slice(4).every(e => !("value" in e)),
    "track: no value on a bare page view or signup_opened; the slim bar's 10 and error 3 kept; out of range (100), not whole (2.5) or negative: dropped", t.map(e => e.type + ":" + e.value));
  // Full events: the tab's list, the same keys; an entry from before (the type alone) still dedupes.
  const a = trackPage({ adult: true, session: { "examstdy.tab": JSON.stringify({ id: "0".repeat(31) + "1", ret: false, once: ["qlink_answered"] }) } });
  const fr = [a.T.once("qlink_answered", { exam: "upsc-pre" }), a.T.once("lp_answered", { value: 3 }), a.T.once("lp_answered", { value: 3 }), a.T.once("lp_answered", { value: 4 })];
  const tab = JSON.parse(a.w.sessionStorage.getItem("examstdy.tab"));
  check(JSON.stringify(fr) === "[false,true,false,true]" && JSON.stringify(tab.once) === JSON.stringify(["qlink_answered", "lp_answered:3", "lp_answered:4"]) && a.sent().every(e => e.session === tab.id),
    "track: full events once per tab for each type and value (the old 'qlink_answered' entry still counts)", { fr, once: tab.once });
};

// ── The landing in Chrome ──
async function newPage(browser, viewport) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  const log = L.instrument(page);
  await page.setRequestInterception(true);
  page.on("request", r => (new URL(r.url()).hostname === "127.0.0.1" || /^(data|blob):/.test(r.url()) ? r.continue() : r.abort()));
  await page.evaluateOnNewDocument(() => {
    window.SATPREP_TEST_HOOK = { backend: "mock", paused: false, features: { firstVisit: true }, track: { sink: (e) => { (window.__ev = window.__ev || []).push(e); } } };
  });
  await page.setViewport(viewport || { width: 1280, height: 900 });
  return { ctx, page, log };
}
const evs = (page) => page.evaluate(() => (window.__ev || []).filter(e => e.type !== "page_view").map(e => e.type + (e.value !== undefined ? ":" + e.value : "")));
const tap = async (page, k) => { await page.$eval(`#lpCard [data-lp-opt="${k}"]`, b => b.click()); await page.waitForSelector("#lpResult", { timeout: 5000 }); };
const next = async (page) => { const i = await page.evaluate(() => LANDING.state().i); await page.$eval("#lpNext", b => b.click()); await page.waitForFunction((i) => LANDING.state().i === i + 1, { timeout: 5000 }, i); };
const waitPanel = (page, n) => page.waitForFunction((n) => { const a = document.getElementById("authScreen"); const p = a && a.querySelector(`[data-panel="${n}"]`); return a && !a.hidden && p && !p.hidden; }, { timeout: 20000 }, n).then(() => true).catch(() => false);
const errs = (log) => log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|mock email|ERR_FAILED|net::|404/.test(c)));

scenarios.events = async (browser) => {
  const { ctx, page, log } = await newPage(browser);
  await page.goto(BASE + "upsc-pre/?q=hs8k43xuyy&utm_source=fb", { waitUntil: "networkidle0" });
  check(await page.waitForSelector("#lpCard", { timeout: 30000 }).then(() => true).catch(() => false), "events: the landing draws");
  await sleep(200);
  check(JSON.stringify(await evs(page)) === JSON.stringify(["lp_shown", "lp_q_shown:1"]), "events: the first question drew: lp_shown and lp_q_shown 1", await evs(page));
  for (let k = 0; k < 5; k++) { await tap(page, k === 1 ? 0 : 1); await next(page); }
  await sleep(100);
  const want = ["lp_shown", "lp_q_shown:1"];
  for (let n = 1; n <= 5; n++) {
    if (n === 1) want.push("qlink_answered");
    want.push("lp_answered:" + n, "lp_next:" + n, n < 5 ? "lp_q_shown:" + (n + 1) : "lp_score_shown");
  }
  check(JSON.stringify(await evs(page)) === JSON.stringify(want), "events: each question's answered, Next and the next question shown, in order, once; then lp_score_shown; qlink_answered once (first answer)", await evs(page));
  check(errs(log).length === 0, "events: no page errors", errs(log).slice(0, 3));
  await ctx.close();

  // A fresh page load: the slim bar's Sign up twice (back to the landing between), then the lock's.
  const b = await newPage(browser);
  const p2 = b.page;
  await p2.goto(BASE + "upsc-pre/?q=hs8k43xuyy", { waitUntil: "networkidle0" });
  await p2.waitForSelector("#lpCard", { timeout: 30000 });
  const back = async () => { await p2.$eval('#authScreen [data-act="guest-back"]', el => el.click()); await p2.waitForFunction(() => document.getElementById("authScreen").hidden && !!document.getElementById("lpCard"), { timeout: 10000 }); };
  for (let k = 0; k < 2; k++) {
    await p2.$eval("#lpTop [data-lp-cta]", el => el.click());
    check(await waitPanel(p2, "signup"), `events: the slim bar's Sign up opens sign-up (${k + 1})`);
    await back();
  }
  const e1 = await evs(p2);
  check(e1.filter(x => x === "lp_signup_click:10").length === 1 && e1.filter(x => x === "signup_opened").length === 1, "events: the slim bar's Sign up: lp_signup_click 10 and signup_opened, once each however often it's tapped", e1);
  await tap(p2, 0); await next(p2); await tap(p2, 1);
  await p2.$eval(".lp-lockmsg [data-lp-cta]", el => el.click());
  const e2 = await evs(p2);
  check(e2.includes("lp_signup_click:2") && !e2.includes("lp_signup_click:1"), "events: the lock's Sign up free to see on question 2: lp_signup_click 2", e2);
  check(await waitPanel(p2, "signup"), "events: it opens sign-up");
  // A short password first (the form's own check), then a real sign-up: one of each.
  const fill = (v) => p2.evaluate((v) => { const f = document.querySelector('[data-panel="signup"]'); f.elements.email.value = v.email; f.elements.password.value = v.password; }, v);
  await fill({ email: "funnel@example.com", password: "short" });
  await p2.click('[data-panel="signup"] button[type=submit]');
  await sleep(300);
  await p2.click('[data-panel="signup"] button[type=submit]');
  await sleep(300);
  await fill({ email: "funnel@example.com", password: "funnel-pass-12" });
  await p2.click('[data-panel="signup"] button[type=submit]');
  check(await waitPanel(p2, "check-email"), "events: the sign-up goes through ('Check your email')");
  await sleep(300);
  const e3 = await evs(p2);
  const n = (k) => e3.filter(x => x === k).length;
  check(n("signup_submitted") === 1 && n("signup_error:1") === 1 && n("signup_created:1") === 1 && n("signup_opened") === 1,
    "events: signup_submitted, signup_error 1 (the short password, twice: counted once) and signup_created 1, each once; signup_opened still once", e3);
  const all = await p2.evaluate(() => (window.__ev || []).filter(e => e.type !== "page_view"));
  const keys = [...new Set(all.flatMap(e => Object.keys(e)))].sort();
  check(all.every(e => !("session" in e) && !("lang" in e) && !("returning" in e) && !("own" in e)) && all.filter(e => /^lp_|qlink/.test(e.type)).every(e => e.exam === "upsc-pre") &&
    keys.every(k => ["country", "device", "exam", "path", "type", "value"].includes(k)), "events: every one a bare count: type, value, path, exam, device, country; no session, language, returning or own", keys);
  check(errs(b.log).length === 0, "events: no page errors", errs(b.log).slice(0, 3));
  await b.ctx.close();

  // Try again and the score card's button on a third page load.
  const c = await newPage(browser);
  await c.page.goto(BASE + "mpsc-pre/", { waitUntil: "networkidle0" });
  await c.page.waitForSelector("#lpCard", { timeout: 30000 });
  for (let k = 0; k < 5; k++) { await tap(c.page, 0); await next(c.page); }
  await c.page.$eval("[data-lp-again]", el => el.click());
  await c.page.waitForFunction(() => LANDING.state().i === 0 && !LANDING.state().picks.length);
  for (let k = 0; k < 5; k++) { await tap(c.page, 1); await next(c.page); }
  await c.page.$eval("[data-lp-again]", el => el.click());
  const e4 = await evs(c.page);
  const cnt = (k) => e4.filter(x => x === k).length;
  check(cnt("lp_try_again") === 1 && cnt("lp_score_shown") === 1 && cnt("lp_answered:3") === 1 && cnt("lp_q_shown:1") === 1 && cnt("qlink_answered") === 1,
    "events: Try again counted once; a second round counts no step again (score shown, answered 3, Q1 shown once each)", e4);
  check(errs(c.log).length === 0, "events (MPSC): no page errors", errs(c.log).slice(0, 3));
  await c.ctx.close();

  // The score card's Sign up free: 20.
  const d = await newPage(browser);
  await d.page.goto(BASE + "upsc-pre/", { waitUntil: "networkidle0" });
  await d.page.waitForSelector("#lpCard", { timeout: 30000 });
  for (let k = 0; k < 5; k++) { await tap(d.page, 2); await next(d.page); }
  await d.page.$eval("#lpScore [data-lp-cta]", el => el.click());
  await sleep(150);
  const e5 = await evs(d.page);
  check(e5.includes("lp_signup_click:20") && !e5.some(x => /^lp_signup_click:(10|[1-5])$/.test(x)), "events: the score card's Sign up free: lp_signup_click 20", e5);
  await d.ctx.close();
};

// The scholarship landings (the exams the ads send people to): the same lp_* events, each
// written with its own path, which is what the admin funnel's p_paths picks on.
scenarios.scholarship = async (browser) => {
  for (const id of ["msse-4", "msse-7"]) {
    const s = await newPage(browser, { width: 375, height: 700 });
    await s.page.goto(BASE + id + "/?utm_source=fb&utm_medium=paid_social", { waitUntil: "networkidle0" });
    check(await s.page.waitForSelector("#lpCard", { timeout: 30000 }).then(() => true).catch(() => false), `scholarship ${id}: the landing draws`);
    await tap(s.page, 1); await next(s.page);
    await s.page.$eval("#lpTop [data-lp-cta]", el => el.click());
    await sleep(200);
    const all = await s.page.evaluate(() => (window.__ev || []).filter(e => e.type !== "page_view"));
    const lp = all.filter(e => /^lp_|qlink/.test(e.type));
    const names = all.map(e => e.type + (e.value !== undefined ? ":" + e.value : ""));
    check(["lp_shown", "lp_q_shown:1", "lp_answered:1", "lp_next:1", "lp_q_shown:2", "lp_signup_click:10"].every(x => names.includes(x)), `scholarship ${id}: lp_shown, lp_q_shown 1, lp_answered 1, lp_next 1, lp_q_shown 2 and the slim bar's lp_signup_click 10 are recorded`, names);
    check(lp.length > 0 && lp.every(e => e.path === "/" + id + "/" && e.exam === id), `scholarship ${id}: each lp_* event carries path /${id}/ and exam ${id}`, lp.map(e => [e.type, e.path, e.exam]));
    check(errs(s.log).length === 0, `scholarship ${id}: no page errors`, errs(s.log).slice(0, 3));
    await s.ctx.close();
  }
};

// ── The admin Traffic tab ──
scenarios.admin = async () => {
  const { browser } = await L.launch({ exam: null, viewport: { width: 1440, height: 900 }, hook: { persist: true } });
  try {
    const page = await browser.newPage();
    const log = L.instrument(page);
    const asked = [];
    await page.exposeFunction("__asked", (n, a) => { asked.push([n, a]); });
    await page.evaluateOnNewDocument(FIX_SRC + `;
      window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { adminStats: (n, a) => { if (n === "landing") window.__asked(n, JSON.stringify(a)); return ADMIN_FIXTURE(n, a); } });`);
    await page.goto(BASE, { waitUntil: "load" });
    await page.waitForFunction(() => window.SATPREP_ACCOUNT && SATPREP_ACCOUNT.backend && SATPREP_ACCOUNT.backend.mockGrantAdmin, { timeout: 30000 });
    await sleep(1000);
    await page.evaluate(() => { localStorage.setItem("examstdy.admin", "1"); return SATPREP_ACCOUNT.backend.mockGrantAdmin(); });
    await page.goto(BASE + "admin.html", { waitUntil: "load" });
    await page.waitForFunction(() => Number(document.body.dataset.statsReady || 0) > 0, { timeout: 30000 });

    // The maths on a small known input.
    const m = await page.evaluate(() => ADMIN_DASH.landingFunnel({ loads: 400, steps: {
      "lp_shown:0": 100, "lp_answered:1": 40, "lp_q_shown:2": 36, "lp_answered:2": 30, "lp_q_shown:3": 28, "lp_answered:3": 25, "lp_q_shown:4": 24, "lp_answered:4": 20,
      "lp_q_shown:5": 19, "lp_answered:5": 15, "lp_score_shown:0": 14, "lp_signup_click:10": 3, "lp_signup_click:2": 2, "lp_signup_click:20": 5, "lp_try_again:0": 4,
      "signup_opened:0": 12, "signup_submitted:0": 6, "signup_created:1": 3, "signup_created:2": 1, "signup_error:1": 2 } }));
    const row = (k) => m.rows.find(r => r.key === k) || {};
    check(JSON.stringify(m.rows.filter(r => r.step).map(r => r.key)) === JSON.stringify(["loads", "lp_shown", "lp_answered:1", "lp_q_shown:2", "lp_answered:2", "lp_q_shown:3", "lp_answered:3", "lp_q_shown:4", "lp_answered:4",
      "lp_q_shown:5", "lp_answered:5", "lp_score_shown", "signup_opened", "signup_submitted", "signup_created"]), "admin maths: the steps in order: the landing pages' page loads, landing shown, Q1 answered, Q2 shown/answered ... Q5 answered, score shown, sign-up opened, submitted, completed (taps are not a step)", m.rows.map(r => r.key));
    check(row("loads").left === 300 && row("lp_shown").left === 60 && row("lp_answered:1").left === 4 && row("lp_answered:5").left === 1 && row("lp_score_shown").left === 2 && row("lp_signup_click").n === 10 && row("lp_signup_click").left === null && !row("lp_signup_click").step &&
      row("signup_opened").left === 6 && row("signup_submitted").left === 2 && row("signup_created").n === 4 && row("signup_created").left === null,
      "admin maths: who left before the next step, between steps only (400 loads - 100 shown = 300; 100 - 40 = 60; score 14 - opened 12 = 2); the taps (10 over the places) a detail row with no 'left'", m.rows.map(r => [r.key, r.n, r.left]));
    check(Math.abs(row("lp_answered:1").share - 0.4) < 1e-9 && row("lp_shown").share === 1 && Math.abs(row("signup_created").share - 0.04) < 1e-9, "admin maths: each step as a share of landing shown (Q1 answered 40%, completed 4%)");
    check(JSON.stringify(m.rows.filter(r => !r.step).map(r => [r.key, r.n])) === JSON.stringify([["lp_signup_click", 10], ["lp_signup_click:10", 3], ["lp_signup_click:2", 2], ["lp_signup_click:20", 5], ["lp_try_again", 4], ["signup_error:1", 2]]) && m.rows.filter(r => !r.step).every(r => r.left === null),
      "admin maths: the detail rows (all taps, taps by place, Try again, errors by kind), no 'left'", m.rows.filter(r => !r.step).map(r => r.key));
    check(m.headline.completed === 15 && m.headline.left === 85 && m.headline.signedUp === 4 && m.headline.shown === 100, "admin maths: the headline: 15 completed all 5, 85 left in between, 4 signed up", m.headline);
    const empty = await page.evaluate(() => ADMIN_DASH.landingFunnel({ loads: 0, steps: {} }));
    check(empty.rows.filter(r => r.step).every(r => r.n === 0 && r.share === null) && empty.headline.left === 0, "admin maths: no visits: zeros and no shares (no division by zero)", empty.headline);

    // The panel from the fixture (the dashboard's default dates).
    const range = await page.evaluate(() => ADMIN_DASH.state().data.range);
    const F = FIX("landing", { from: range.from, to: range.to, includeOwn: false });
    const shown = await page.evaluate(() => ({ head: document.getElementById("trLpHead").textContent, title: document.getElementById("trLandingTitle").textContent,
      rows: [...document.querySelectorAll("#trLandingTable tbody tr")].map(tr => [tr.dataset.key, ...[...tr.children].map(c => c.textContent)]), note: document.getElementById("trLpNote").textContent }));
    const nf = new Intl.NumberFormat("en-IN");
    const fs5 = F.steps["lp_answered:5"], fShown = F.steps["lp_shown:0"], fSigned = F.steps["signup_created:1"];
    check(shown.title === "Landing funnel" && shown.head === `${nf.format(fs5)} completed all 5, ${nf.format(fShown - fs5)} left in between, ${nf.format(fSigned)} signed up.`, "admin panel: 'Landing funnel' with the headline from the numbers", shown.head);
    const r1 = shown.rows.find(r => r[0] === "lp_answered:1");
    check(shown.rows[0][1] === "Page loads of the landing pages" && shown.rows[0][2] === nf.format(F.loads) && r1 && r1[2] === nf.format(F.steps["lp_answered:1"]) && r1[3] === (F.steps["lp_answered:1"] / fShown * 100).toFixed(1) + "%" &&
      r1[4] === nf.format(F.steps["lp_answered:1"] - F.steps["lp_q_shown:2"]), "admin panel: each row's count, share of landing shown and who left before the next step", { r0: shown.rows[0], r1 });
    check(asked.length >= 1 && JSON.parse(asked[asked.length - 1][1]).device === null, "admin panel: asked for every device without a filter", asked.slice(-1));
    // The pages come from the pack registry (the scholarship exams), not the server's UPSC/MPSC default.
    check(JSON.stringify(JSON.parse(asked[asked.length - 1][1]).paths) === JSON.stringify(["/msse-4/", "/msse-7/"]), "admin panel: asks for the scholarship landings /msse-4/ and /msse-7/ (p_paths, from the registry)", asked.slice(-1));
    check(/\/msse-4\/ and \/msse-7\//.test(await page.$eval("#trLpNote", e => e.textContent)) && !/upsc|mpsc/i.test(await page.$eval("#trLandingTitle + p", e => e.textContent)), "admin panel: the notes name the scholarship pages, not UPSC/MPSC");
    // A device filter: asked for that device.
    const ready = await page.evaluate(() => Number(document.body.dataset.statsReady));
    await page.select("#admFDevice", "mobile");
    await page.waitForFunction((n) => Number(document.body.dataset.statsReady || 0) > n, { timeout: 30000 }, ready);
    const dev = JSON.parse(asked[asked.length - 1][1]);
    const note = await page.$eval("#trLpNote", e => e.textContent);
    const loads = await page.$eval('#trLandingTable tbody tr[data-key="loads"] td', e => e.textContent);
    check(dev.device === "mobile" && /^Device: Phone only\. Everything here happened on the landing pages/.test(note) && loads === nf.format(FIX("landing", { from: range.from, to: range.to, device: "mobile" }).loads), "admin panel: the device filter asks for mobile only and says so", { dev, note, loads });
    // A source filter: not split, said plainly.
    const ready2 = await page.evaluate(() => Number(document.body.dataset.statsReady));
    const srcKey = await page.evaluate(() => [...document.getElementById("admFSource").options].map(o => o.value).find(Boolean));
    await page.select("#admFSource", srcKey);
    await page.waitForFunction((n) => Number(document.body.dataset.statsReady || 0) > n, { timeout: 30000 }, ready2);
    const s2 = await page.evaluate(() => ({ note: document.getElementById("trLpNote").textContent, rows: document.querySelectorAll("#trLandingTable tbody tr").length, head: document.getElementById("trLpHead").textContent }));
    check(/can't be split by source/.test(s2.note) && s2.rows === 0 && s2.head === "", "admin panel: a source filter: the steps aren't split that way, and it says so", { srcKey, s2 });
    const bad = log.errors.concat(log.console.filter(c => /^error/i.test(c) && !/favicon|Desmos/i.test(c)));
    check(bad.length === 0, "admin panel: no console errors", bad.slice(0, 3));
    await page.screenshot({ path: path.join(L.SHOTS, "landing-funnel-admin.png"), fullPage: true });
  } finally { await browser.close(); }
};

(async () => {
  const want = process.argv.slice(2);
  const run = want.length ? want : Object.keys(scenarios);
  let server = null;
  if (run.some(n => n !== "track")) { const PUB = RS.build(); ({ server } = await RS.start({ port: PORT, dir: PUB })); }
  try {
    for (const name of run) {
      if (!scenarios[name]) { check(false, "unknown scenario " + name); continue; }
      console.log("\n== " + name);
      try {
        if (name === "events" || name === "scholarship") {
          const { browser } = await L.launch({ exam: null, autologin: false });
          try { await scenarios[name](browser); } finally { await browser.close(); }
        } else await scenarios[name]();
      } catch (e) { check(false, name + " crashed", String(e && e.stack || e).slice(0, 600)); }
    }
  } finally { if (server) server.close(); }
  process.exit(L.summary() ? 1 : 0);
})();
