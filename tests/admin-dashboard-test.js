#!/usr/bin/env node
/*
 * The owner's admin dashboard (admin.html, admin.js) and the visit counts
 * (track.js) in Chrome, on a Render-like build (tests/route-server.js, port
 * ADMIN_PORT, default 5596, 127.0.0.1) with the mock backend:
 *   - the app sends its events to the test sink only (SATPREP_TEST_HOOK.track):
 *     a page view with a per-tab session id, exam_picked when an exam is
 *     picked, first_question once; nothing goes to the network;
 *   - nothing is sent with Do Not Track or for a known minor (a device guest),
 *     even to the sink; without the sink, nothing at all on 127.0.0.1;
 *   - admin.html without the local flag: "not available" and no numbers;
 *     with the flag but not an admin of the mock: the Content tab only;
 *   - a mock admin with made-up numbers (tests/fixtures/admin-stats-fixture.js):
 *     every tab's tiles, charts and tables match the data; values with markup
 *     show as text (no element, no script); the tables sort; this browser is
 *     tagged as our own; "Include our own"; the cost ledger's empty state, a
 *     cost added and removed; "Payments are off"; the build queue;
 *   - Approvals (tests/fixtures/admin-batches-fixture.js): pending batches with
 *     summary, verdicts, cost and samples (agent text with markup as text,
 *     maths drawn by KaTeX), today's spend against the cap, history; Reject
 *     needs a note, a new exam's Approve needs a display name; decisions saved;
 *     a new exam's file list and pack.json shown (as text), the patch hash;
 *     #approvals opens the tab;
 *   - Deploys (tests/fixtures/admin-ops-issues-fixture.js): open issues first,
 *     oldest first, with release, commit, options and recommendation; the
 *     agent's body, title and options with markup show as text (no element, no
 *     script) and wrap; Resolve with a note and Dismiss save and move the issue
 *     to Decided (the note as text); #deploys opens the tab; no dates there;
 *   - every tab at 1440×900, 1280×800 and 390×844 (screenshots: ADMIN_SHOTS, default
 *     tests/screenshots/admin) with no sideways scroll, also at 360 px;
 *     no console errors, failed requests or CSP violations.
 *   node tests/admin-dashboard-test.js
 */
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const { check, info, sleep } = L;
const RS = require("./route-server");

const ROOT = L.ROOT;
const PORT = Number(process.env.ADMIN_PORT || 5596);
const SHOTDIR = process.env.ADMIN_SHOTS || path.join(L.SHOTS, "admin");
const FIXTURE_SRC = fs.readFileSync(path.join(__dirname, "fixtures", "admin-stats-fixture.js"), "utf8");
const FIX = require("./fixtures/admin-stats-fixture.js");
const BATCH_SRC = fs.readFileSync(path.join(__dirname, "fixtures", "admin-batches-fixture.js"), "utf8");
const OPS_SRC = fs.readFileSync(path.join(__dirname, "fixtures", "admin-ops-issues-fixture.js"), "utf8");
const VIEWS = ["overview", "traffic", "learning", "accounts", "money", "content", "approvals", "deploys"];
const cleanLog = (log) => log.errors.concat(log.console.filter(m => !/Desmos|desmos/.test(m)), log.failed.filter(f => !/favicon|desmos/i.test(f)));
const nf = new Intl.NumberFormat("en-IN");
const istToday = () => new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
const addDays = (iso, n) => { const d = new Date(iso + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

// The fixture as the mock's numbers, and the events into window.__trackSent.
const injectHook = (page, { stats = true, sink = true } = {}) => page.evaluateOnNewDocument(FIXTURE_SRC + ";\n" + BATCH_SRC + ";\n" + OPS_SRC + `;
  window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, ${stats ? "{ adminStats: (n, a) => ADMIN_FIXTURE(n, a), adminBatches: ADMIN_BATCHES(), adminOpsIssues: ADMIN_OPS_ISSUES() }" : "{}"});
  ${sink ? "window.SATPREP_TEST_HOOK.track = { sink: (e) => { (window.__trackSent = window.__trackSent || []).push(e); } };" : ""}`);

async function mcqIds(page, pack, n) {
  return page.evaluate((p, k) => {
    const st = LOADER.forPack(p);
    return Promise.all(st.chunkIds().map(c => st.loadChunk(c))).then(ds => [].concat(...ds.map(d => d.questions))
      .filter(q => q._levels && q._levels[p] && q.qtype === "mcq-single" && !q._set).slice(0, k).map(q => q._id));
  }, pack, n);
}
const shown = (page, id) => page.waitForFunction((x) => { const e = document.getElementById(x); return !!e && !e.hidden; }, { timeout: 30000 }, id);
const sentTypes = (page) => page.evaluate(() => (window.__trackSent || []).map(e => e.type));
const trackRequests = (log) => log.requests.filter(u => /functions\/v1\/track/.test(u));
async function statsReady(page, after) {
  await page.waitForFunction((n) => Number(document.body.dataset.statsReady || 0) > n, { timeout: 30000 }, after || 0);
  return page.evaluate(() => Number(document.body.dataset.statsReady));
}
const kpi = (page, view, id) => page.$eval(`#view-${view} [data-kpi="${id}"] .adm-kpi-value`, e => e.textContent).catch(() => null);
const overflow = (page) => page.evaluate(() => ({ sw: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth }));

(async () => {
  fs.mkdirSync(SHOTDIR, { recursive: true });
  const PUB = RS.build();
  info("build: " + PUB);
  const { server } = await RS.start({ port: PORT, dir: PUB });
  const BASE = "http://127.0.0.1:" + PORT + "/";
  const { browser } = await L.launch({ exam: null, viewport: { width: 1440, height: 900 }, hook: { persist: true } });
  try {
    // ── The app: events to the sink ──
    const page = await browser.newPage();
    const log = L.instrument(page);
    await injectHook(page);
    await page.goto(BASE, { waitUntil: "load" });
    await shown(page, "examPicker");
    await page.waitForFunction(() => (window.__trackSent || []).some(e => e.type === "page_view"), { timeout: 15000 });
    const pv = await page.evaluate(() => window.__trackSent.find(e => e.type === "page_view"));
    check(pv.path === "/" && pv.device === "desktop" && pv.landing === true && !("ip" in pv) && (pv.session === undefined ? !("lang" in pv) && !("returning" in pv) : /^[0-9a-f]{32}$/.test(pv.session)),
      "app: the page view (bare until the account is known to be an adult: no session, language or returning)", pv);
    await page.waitForFunction(() => window.TRACK && TRACK.mode() === "full", { timeout: 15000 });
    const stored0 = await page.evaluate(() => ({ cookies: document.cookie, mode: TRACK.mode() }));
    check(stored0.mode === "full" && stored0.cookies === "", "app: an adult account signed in makes the tab's events full; no cookie", stored0);
    await page.click('.exam-option[data-exam="neet"]');
    await page.waitForFunction(() => window.RUNNER && RUNNER.pack() && RUNNER.pack().id === "neet" && document.querySelector(".pf-series"), { timeout: 30000 });
    await page.waitForFunction(() => (window.__trackSent || []).some(e => e.type === "exam_picked"), { timeout: 5000 }).catch(() => {});
    const picked = await page.evaluate(() => (window.__trackSent || []).filter(e => e.type === "exam_picked"));
    check(picked.length === 1 && picked[0].exam === "neet" && /^[0-9a-f]{32}$/.test(picked[0].session) && typeof picked[0].lang === "string", "app: picking NEET sends one exam_picked (a full event: exam neet, the tab session)", picked);
    const stored = await page.evaluate(() => ({ tab: sessionStorage.getItem("examstdy.tab"), visited: Number(localStorage.getItem("examstdy.visited")) }));
    check(!!stored.tab && stored.visited > Date.now() - 600000, "app: the session id in sessionStorage, the first full visit's time in localStorage", stored);
    const ids = await mcqIds(page, "neet", 2);
    await page.evaluate((x) => RUNNER.start({ ids: x, label: "Track test" }), ids);
    await shown(page, "pfQuiz");
    for (let i = 0; i < 2; i++) {
      await page.evaluate(() => { const q = RUNNER.state().questions[RUNNER.state().index]; document.querySelectorAll("#pfOptions .option")[q.correct].click(); });
      await page.click("#pfSubmit");
      await page.waitForFunction(() => !document.getElementById("pfFeedback").hidden);
      if (i === 0) await page.click("#pfNext");
    }
    const first = await page.evaluate(() => (window.__trackSent || []).filter(e => e.type === "first_question"));
    check(first.length === 1 && first[0].exam === "neet" && !!first[0].session, "app: first_question once per tab (two answers, one event)", first);
    check(trackRequests(log).length === 0, "app: with the test sink nothing goes to the network", trackRequests(log));
    await page.evaluate(() => { localStorage.setItem("examstdy.admin", "1"); return SATPREP_ACCOUNT.backend.mockGrantAdmin(); });

    // ── Age not known (a guest on the exam search): bare counts only; "Don't count my visits" ──
    {
      const ctx = await browser.createBrowserContext();
      const p = await ctx.newPage();
      const plog = L.instrument(p);
      await p.evaluateOnNewDocument((h) => { window.SATPREP_TEST_HOOK = h; }, { backend: "mock" });
      await injectHook(p, { stats: false });
      await p.goto(BASE, { waitUntil: "load" });
      await shown(p, "examPicker");
      await p.waitForFunction(() => (window.__trackSent || []).some(e => e.type === "page_view"), { timeout: 15000 });
      await p.click('.exam-option[data-exam="neet"]');
      await p.waitForFunction(() => (window.__trackSent || []).some(e => e.type === "exam_picked"), { timeout: 8000 }).catch(() => {});
      await sleep(800);
      const g = await p.evaluate(() => ({ mode: TRACK.mode(), sent: window.__trackSent || [], tab: sessionStorage.getItem("examstdy.tab"), visited: localStorage.getItem("examstdy.visited") }));
      const keysOk = g.sent.every(e => !("session" in e) && !("lang" in e) && !("returning" in e) && !("own" in e) && !("value" in e));
      check(g.mode === "bare" && g.sent.some(e => e.type === "page_view") && g.sent.some(e => e.type === "exam_picked" && e.exam === "neet") && keysOk &&
        g.sent.every(e => ["page_view", "exam_picked", "first_question", "free_limit_reached"].includes(e.type)) && g.tab === null && g.visited === null,
        "guest (age not known): only bare counts (page view, exam picked), no session, language, returning or time; nothing stored", g);
      await p.goto(BASE, { waitUntil: "load" });
      await shown(p, "examPicker");
      const btn = await p.$eval(".home-foot [data-count-optout]", b => ({ text: b.textContent, pressed: b.getAttribute("aria-pressed") }));
      await p.evaluate(() => { const b = document.querySelector(".home-foot [data-count-optout]"); b.scrollIntoView(); b.click(); });
      const after = await p.evaluate(() => ({ flag: localStorage.getItem("examstdy.nocount"), text: document.querySelector(".home-foot [data-count-optout]").textContent, blocked: TRACK.blocked(),
        settings: [...document.querySelectorAll("#accountSettings [data-count-optout]")].map(b => b.textContent) }));
      await p.evaluate(() => { window.__trackSent = []; });
      await p.reload({ waitUntil: "load" });
      await shown(p, "examPicker");
      await sleep(800);
      const quiet = await p.evaluate(() => (window.__trackSent || []).length);
      check(btn.text === "Don't count my visits" && after.flag === "1" && after.text === "Count my visits again" && after.blocked === "opt-out" && after.settings[0] === "Count my visits again" && quiet === 0,
        "\"Don't count my visits\" (footer; Settings shows the same): stored in this browser, every event stops, even after a reload", { btn, after, quiet });
      check(cleanLog(plog).length === 0, "guest page: no console errors", cleanLog(plog));
      await ctx.close();
    }

    // ── Suppression in a real page ──
    for (const [name, pre, why] of [
      ["Do Not Track", () => Object.defineProperty(Navigator.prototype, "doNotTrack", { get: () => "1" }), "dnt"],
      ["Global Privacy Control", () => Object.defineProperty(Navigator.prototype, "globalPrivacyControl", { get: () => true }), "dnt"],
      ["a known minor (practising without an account)", () => localStorage.setItem("satprep:device-guest", "1"), "minor"],
    ]) {
      const ctx = await browser.createBrowserContext();
      const p = await ctx.newPage();
      const plog = L.instrument(p);
      await p.evaluateOnNewDocument((h) => { window.SATPREP_TEST_HOOK = h; }, { backend: "mock" });
      await injectHook(p, { stats: false });
      await p.evaluateOnNewDocument(pre);
      await p.goto(BASE, { waitUntil: "load" });
      await p.waitForFunction(() => !!window.TRACK, { timeout: 15000 });
      await sleep(600);
      const r = await p.evaluate(() => ({ blocked: TRACK.blocked(), sent: (window.__trackSent || []).length, tab: sessionStorage.getItem("examstdy.tab"), visited: localStorage.getItem("examstdy.visited") }));
      check(r.blocked === why && r.sent === 0 && r.tab === null && r.visited === null && trackRequests(plog).length === 0, "suppression: nothing sent or stored with " + name + " (even to the test sink)", r);
      await ctx.close();
    }
    {
      const ctx = await browser.createBrowserContext();
      const p = await ctx.newPage();
      const plog = L.instrument(p);
      await p.goto(BASE, { waitUntil: "load" });
      await p.waitForFunction(() => !!window.TRACK, { timeout: 15000 });
      await sleep(600);
      const r = await p.evaluate(() => ({ blocked: TRACK.blocked(), endpoint: TRACK.endpoint(), tab: sessionStorage.getItem("examstdy.tab") }));
      check(r.blocked !== null && r.tab === null && trackRequests(plog).length === 0, "suppression: on 127.0.0.1 (the mock backend, automation) nothing is sent at all", r);
      // Not an admin: not available (no flag), or the Content tab only (flag, not an admin of the mock).
      await p.goto(BASE + "admin.html", { waitUntil: "load" });
      await p.waitForFunction(() => /available/.test(document.getElementById("admGate").textContent), { timeout: 30000 });
      const g = await p.evaluate(() => ({ gate: document.getElementById("admGate").textContent, body: document.getElementById("admBody").hidden, kpis: document.getElementById("ovKpis").children.length }));
      check(g.gate === "This page isn't available." && g.body && g.kpis === 0, "admin page: without the local flag nothing is shown", g);
      await p.evaluate(() => localStorage.setItem("examstdy.admin", "1"));
      await p.reload({ waitUntil: "load" });
      await p.waitForFunction(() => document.body.dataset.ready === "1", { timeout: 30000 });
      const d = await p.evaluate(() => ({ overview: !document.getElementById("tab-overview").hidden, content: !document.getElementById("view-content").hidden, controls: !document.getElementById("admControls").hidden, kpis: document.getElementById("ovKpis").children.length, own: localStorage.getItem("examstdy.own") }));
      check(!d.overview && d.content && !d.controls && d.kpis === 0 && d.own === null, "admin page: with the flag but not an admin, only the Content tab (no numbers; the browser isn't tagged)", d);
      check(cleanLog(plog).length === 0, "not-admin pages: no console errors or CSP violations", cleanLog(plog));
      await ctx.close();
    }

    // ── The dashboard with made-up numbers ──
    const adm = await browser.newPage();
    const alog = L.instrument(adm);
    adm._dialogAction = "accept";
    await injectHook(adm);
    await adm.goto(BASE + "admin.html", { waitUntil: "load" });
    let ready = await statsReady(adm, 0);
    const gate = await adm.evaluate(() => document.getElementById("admGate").textContent);
    check(/Local view \(mock backend\)/.test(gate), "dashboard: a mock admin sees the numbers (local view)", gate);
    check(await adm.evaluate(() => localStorage.getItem("examstdy.own")) === "1", "dashboard: this browser is tagged as our own traffic (examstdy.own)");
    await adm.click('[data-range="30"]');
    ready = await statsReady(adm, ready);
    const range = { from: addDays(istToday(), -29), to: istToday() };
    const F = { traffic: FIX("traffic", range), learning: FIX("learning", range), accounts: FIX("accounts", range), content: FIX("content", range) };
    const ov = { visits: await kpi(adm, "overview", "visits"), signups: await kpi(adm, "overview", "signups"), revenue: await adm.$eval('#view-overview [data-kpi="revenue"]', e => e.textContent), tiles: await adm.$$eval("#ovKpis .adm-kpi", x => x.length) };
    check(ov.tiles === 10 && ov.visits === nf.format(F.traffic.totals.sessions) && ov.signups === nf.format(F.accounts.totals.signups) && /Payments are off/.test(ov.revenue),
      "Overview: ten tiles; adult visits and sign-ups match the data (30 days); revenue says payments are off", ov);
    const labels = await adm.$$eval("#ovKpis .adm-kpi-label", x => x.map(e => e.textContent));
    check(labels.includes("Page loads (all visitors, counts only)") && labels.includes("Adult visits (after age is known)") && labels.includes("Returning (adults, after age is known)"),
      "Overview: counts are labelled all visitors (counts only), per-visit numbers adults (after age is known)", labels);
    const ovChart = await adm.evaluate(() => ({ lines: document.querySelectorAll("#ovTrend polyline").length, funnel: [...document.querySelectorAll("#ovFunnel .adm-bar")].map(b => b.dataset.key),
      flabels: [...document.querySelectorAll("#ovFunnel .adm-bar-label")].map(b => b.textContent) }));
    check(ovChart.flabels.slice(0, 4).every(t => /\(count, all visitors\)$/.test(t)) && ovChart.flabels.slice(4).every(t => /\(adult visits\)$/.test(t)), "funnel: steps 1-4 say they are counts from all visitors, 5-7 adult visits", ovChart.flabels);
    check(ovChart.lines === 3 && ovChart.funnel.join() === "landing,exam_picked,first_question,free_limit_reached,signup_started,signup_completed,set_completed", "Overview: the daily chart (3 lines) and the 7-step funnel", ovChart);

    await adm.click("#tab-traffic");
    const tr = await adm.evaluate(() => ({
      imgs: document.querySelectorAll("#view-traffic img, #view-traffic script, #view-traffic b").length,
      xssPage: [...document.querySelectorAll("#trPagesTable tbody th")].some(t => t.textContent === "/<img src=x onerror=alert(1)>"),
      xssSource: [...document.querySelectorAll("#trSourcesTable tbody th")].some(t => t.textContent === "<b>bold</b>"),
      sources: document.querySelectorAll("#trSourcesTable tbody tr").length, campaigns: document.querySelectorAll("#trCampaignsTable tbody tr").length,
      ads: document.querySelectorAll("#trContentsTable tbody tr").length, devices: [...document.querySelectorAll("#trDevice .adm-bar")].map(b => b.dataset.key),
      country: (document.querySelector('#trCountry [data-key="IN"] .adm-bar-label') || {}).textContent, engaged: document.querySelectorAll("#trEngaged .adm-bar").length,
      lines: document.querySelectorAll("#trTrend polyline").length, median: (document.querySelector('#trKpis [data-kpi="median"] .adm-kpi-value') || {}).textContent,
    }));
    check(tr.imgs === 0 && tr.xssPage && tr.xssSource && !(await adm.evaluate(() => window.__alerted)) && !alog.lastDialog, "Traffic: a path and a source with markup show as text (no element made, no script run)", tr);
    check(tr.sources === 6 && tr.campaigns === 3 && tr.ads === 3 && tr.devices.join() === "mobile,desktop,tablet" && tr.country === "India" && tr.engaged === 6 && tr.lines === 3 && tr.median === "1.0 min",
      "Traffic: sources, campaigns, ads, devices, countries (names), engaged time, the trend and the median", tr);
    const order = async () => adm.$$eval("#trSourcesTable tbody tr", rs => rs.map(r => r.querySelector("th").textContent));
    const o1 = await order();
    await adm.click('#trSourcesTable [data-sort="events"]');
    const o2 = await order();
    const sortAttr = await adm.$eval('#trSourcesTable th[aria-sort]', t => t.getAttribute("aria-sort"));
    check(o1[0] === "facebook" && o2[0] === "<b>bold</b>" && sortAttr === "ascending", "Traffic: the tables sort (page loads: most first, then fewest first)", { o1, o2, sortAttr });

    await adm.click("#tab-learning");
    const ln = await adm.evaluate(() => ({ exams: [...document.querySelectorAll("#lnExamsTable tbody tr")].map(r => r.dataset.exam), mau: (document.querySelector('#lnKpis [data-kpi="mau"] .adm-kpi-value') || {}).textContent,
      upsc: (document.querySelector('#lnExamsTable tr[data-exam="upsc-pre"] th') || {}).textContent, days: document.querySelectorAll("#lnDaysTable tbody tr").length }));
    check(ln.exams[0] === "upsc-pre" && ln.exams.includes("jee-main") && ln.mau === "241" && /UPSC/.test(ln.upsc || "") && ln.days === 30, "Learning: by exam (synced and from visits, exam names), active monthly, 30 days", ln);

    await adm.click("#tab-accounts");
    const ac = { signups: await kpi(adm, "accounts", "signups"), held: await kpi(adm, "accounts", "held"), unfinished: await kpi(adm, "accounts", "unfinished"), rows: await adm.$$eval("#acDaysTable tbody tr", x => x.length) };
    check(ac.signups === nf.format(F.accounts.totals.signups) && ac.held === "3" && ac.unfinished === String(F.accounts.totals.unfinished_signups_deleted) && ac.rows === 30, "Accounts: sign-ups, held, unfinished sign-ups deleted and the days", ac);
    // Parent accounts phase 0: admin_account_stats' now.parents and now.children, counts only, under the held tile.
    const heldNote = await adm.$eval('#view-accounts [data-kpi="held"] .adm-kpi-note', e => e.textContent).catch(() => null);
    check(heldNote === "0 parent and 0 child accounts", "Accounts (phase 0): the held tile notes the parent and child account counts", heldNote);
    // M0: where adult sign-ups came from (admin_acquisition_stats).
    const FA = FIX("acquisition", range);
    const aq = await adm.evaluate(() => ({ rows: [...document.querySelectorAll("#acAcqTable tbody tr")].map(tr => [...tr.children].map(c => c.textContent)),
      note: document.getElementById("acAcqNote").textContent, imgs: document.querySelectorAll("#acAcq img").length }));
    const fbRow = aq.rows.find(r => r[0] === "facebook" && r[2] === "a-v1");
    check(aq.rows.length === FA.rows.length && fbRow && fbRow[3] === nf.format(FA.rows[0].signups) && fbRow[4] === nf.format(FA.rows[0].confirmed) && fbRow[5] === nf.format(FA.rows[0].activated) && /%$/.test(fbRow[6]) &&
      aq.rows.some(r => r[0] === "(none)" && r[5] === "–" && r[6] === "–") &&
      aq.rows.some(r => r[0] === "(none)" && r[1] === "(none)") && aq.rows.some(r => r[2] === "/<img src=x onerror=alert(1)>") && aq.imgs === 0 && new RegExp("^" + FA.totals.tagged_signups + " of " + FA.totals.signups + " adult sign-ups").test(aq.note),
    "Accounts: where adult sign-ups came from: source, campaign, ad, sign-ups, confirmed, activated and rate per row; untagged as (none) with sign-ups only; markup in an ad name shown as text", aq);

    // Team accounts (left out of the numbers): the panel, add by email, remove; text only.
    const toggle = await adm.$eval("#admIncOwn", x => x.parentNode.textContent.trim());
    check(toggle === "Include our own visits, staff and team accounts", "dashboard: the toggle says it includes staff and team accounts", toggle);
    await page.evaluate(() => Promise.all([SATPREP_ACCOUNT.backend.mockAddUser("teammate@example.org"), SATPREP_ACCOUNT.backend.mockAddUser("qa@examstdy.com")]));
    const teamAdd = async (email, note) => {
      await adm.$eval("#acTeamForm [name=email]", (e, v) => { e.value = v; }, email);
      await adm.$eval("#acTeamForm [name=note]", (e, v) => { e.value = v; }, note);
      await adm.click("#acTeamForm button[type=submit]");
      await adm.waitForFunction(() => document.getElementById("acTeamMsg").textContent, { timeout: 15000 });
      await sleep(400);
      const m = await adm.$eval("#acTeamMsg", e => e.textContent);
      await adm.$eval("#acTeamMsg", e => { e.textContent = ""; });
      return m;
    };
    const mAdd = await teamAdd("Teammate@Example.org", "<b>QA</b> phone");
    const mAdmin = await teamAdd(await page.evaluate(() => SATPREP_ACCOUNT.user().email), "");
    const mNone = await teamAdd("nobody@example.org", "");
    const team = await adm.evaluate(() => ({ rows: [...document.querySelectorAll("#acTeamTable tbody tr")].map(r => [...r.children].map(c => c.textContent)), bold: document.querySelectorAll("#acTeam b").length,
      removes: document.querySelectorAll("#acTeam [data-team-remove]").length, intro: document.querySelector("#acTeamCard p").textContent }));
    const mate = team.rows.find(r => r[0] === "te•••@example.org"), qa = team.rows.find(r => r[0] === "qa•••@examstdy.com");
    check(/^Added/.test(mAdd) && /admin account/.test(mAdmin) && /No account has that email/.test(mNone) && mate && mate[1] === "<b>QA</b> phone" && qa && qa[2] === "always (@examstdy.com)" &&
      team.bold === 0 && team.removes === 1 && /@examstdy\.com address are always treated as team/.test(team.intro) && /no admin rights/.test(team.intro),
      "Accounts: the team panel adds an account by email (masked, its note as text), refuses an admin and an unknown email, lists @examstdy.com accounts as always team", { mAdd, mAdmin, mNone, team });
    await adm.click("#acTeam [data-team-remove]");
    await adm.waitForFunction(() => /Removed/.test(document.getElementById("acTeamMsg").textContent), { timeout: 15000 });
    const left = await adm.$$eval("#acTeamTable tbody tr", rs => rs.map(r => r.children[0].textContent));
    check(left.join() === "qa•••@examstdy.com", "Accounts: removing takes the account off the team list (the @examstdy.com one stays)", left);
    await adm.waitForFunction(() => !document.getElementById("admRefresh").disabled, { timeout: 30000 });
    await sleep(500);
    ready = await adm.evaluate(() => Number(document.body.dataset.statsReady));

    await adm.click("#tab-money");
    const m0 = await adm.evaluate(() => ({ info: document.getElementById("mnPayments").hidden ? "" : document.getElementById("mnPayments").textContent, empty: document.getElementById("mnEntries").textContent, costs: (document.querySelector('#mnKpis [data-kpi="costs"] .adm-kpi-value') || {}).textContent }));
    check(/^Payments are off/.test(m0.info) && /No costs yet/.test(m0.empty) && m0.costs === "₹0", "Money: payments are off, an empty ledger says how to add the first cost", m0);
    await adm.evaluate((d) => { const f = document.getElementById("mnForm"); f.elements.day.value = d; f.elements.category.value = "ads"; }, addDays(istToday(), -3));
    await adm.type("#mnForm [name=amount]", "1500.50");
    await adm.type("#mnForm [name=source]", "Meta Ads");
    await adm.type("#mnForm [name=note]", "<i>launch</i> test");
    await adm.click("#mnForm button[type=submit]");
    ready = await statsReady(adm, ready);
    const m1 = await adm.evaluate(() => ({ rows: [...document.querySelectorAll("#mnEntriesTable tbody tr")].map(r => [...r.children].map(c => c.textContent)), italics: document.querySelectorAll("#mnEntries i").length,
      costs: document.querySelector('#mnKpis [data-kpi="costs"] .adm-kpi-value').textContent, perSignup: document.querySelector('#mnKpis [data-kpi="per-signup"] .adm-kpi-value').textContent,
      months: document.querySelectorAll("#mnMonthsTable tbody tr").length, bars: document.querySelectorAll("#mnChart rect").length, msg: document.getElementById("mnFormMsg").textContent }));
    const expectPer = "₹" + new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(Math.round(1500.5 / F.accounts.totals.signups * 100) / 100);
    check(m1.rows.length === 1 && m1.rows[0][1] === "Ads" && m1.rows[0][2] === "₹1,500.5" && m1.rows[0][3] === "Meta Ads" && m1.rows[0][4] === "<i>launch</i> test" && m1.italics === 0 &&
      m1.costs === "₹1,500.5" && m1.perSignup === expectPer && m1.months === 1 && m1.bars === 1 && /^Added/.test(m1.msg), "Money: a cost added through the form shows in the ledger (its note as text), the totals, cost per sign-up and the month chart", m1);
    await adm.click("#mnEntriesTable [data-cost-delete]");
    ready = await statsReady(adm, ready);
    check(await adm.$$eval("#mnEntriesTable tbody tr", x => x.length).catch(() => 0) === 0 && /No costs yet/.test(await adm.$eval("#mnEntries", e => e.textContent)), "Money: the cost is removed again (the ledger is empty again)");
    // The screenshots' Money tab: a few costs.
    for (const [d, cat, amt, src] of [[-40, "hosting", "1650", "Render"], [-35, "domain", "899", "Hostinger"], [-12, "ads", "7000", "Meta Ads"], [-10, "ai", "2400", "Anthropic"], [-5, "email", "0", ""], [-4, "ads", "3500", "Meta Ads"], [-2, "hosting", "1650", "Render"]]) {
      if (amt === "0") continue;
      await adm.evaluate((c) => SATPREP_BACKEND.createAdmin().addCost(c), { day: addDays(istToday(), d), category: cat, amount: amt, source: src, note: "" });
    }

    await adm.click("#tab-content");
    const ct = await adm.evaluate(() => ({ queue: !document.getElementById("ctQueueCard").hidden, gate: [...document.querySelectorAll("#ctQueueTable tbody th")].map(t => t.textContent), scripts: document.querySelectorAll("#view-content script").length,
      open: (document.querySelector('#ctKpis [data-kpi="open"] .adm-kpi-value') || {}).textContent, banks: !!document.getElementById("admBankTable"), packs: document.querySelectorAll(".adm-pack").length, reports: !!document.getElementById("admServer") || !!document.getElementById("admServerEmpty") }));
    check(ct.queue && ct.gate.includes("GATE <script>") && ct.scripts === 0 && ct.open === "6" && ct.banks && ct.packs >= 6 && ct.reports, "Content: reports by status, the build queue (names as text), and the content status of this build", ct);

    // Our own traffic: included on request; the browser tag can be stopped.
    await adm.click("#admIncOwn");
    ready = await statsReady(adm, ready);
    const ownOn = await adm.evaluate(() => ({ inc: ADMIN_DASH.state().includeOwn, note: document.getElementById("admHidden").textContent }));
    await adm.click("#admIncOwn");
    ready = await statsReady(adm, ready);
    const ownOff = await adm.evaluate(() => document.getElementById("admHidden").textContent);
    check(ownOn.inc && /included/.test(ownOn.note) && /Left out: [\d,]+ of our own adult visits/.test(ownOff), "dashboard: 'Include our own' brings our visits in; off, it says how many were left out", { ownOn, ownOff });
    await adm.click("#admOwnToggle");
    const flag = await adm.evaluate(() => ({ own: localStorage.getItem("examstdy.own"), text: document.getElementById("admOwnFlag").textContent }));
    await adm.click("#admOwnToggle");
    check(flag.own === "0" && /count as a visitor's/.test(flag.text) && await adm.evaluate(() => localStorage.getItem("examstdy.own")) === "1", "dashboard: the admin can stop and restart tagging this browser", flag);
    // (satprep:mock-session is the mock backend's own sign-in, which a local page shares with the app.)
    const kept = await adm.evaluate(() => ({ local: Object.keys(localStorage).filter(k => /admin|auth|session/i.test(k) && !/^satprep:mock-/.test(k)), view: sessionStorage.getItem("examstdy.admin.view") }));
    check(kept.local.join() === "examstdy.admin" && /"view"/.test(kept.view || ""), "dashboard: its state is in sessionStorage; localStorage holds only the local flag (no key or session of its own)", kept);

    // ── Approvals ──
    const apReady = (n) => adm.waitForFunction((x) => Number(document.body.dataset.approvalsReady || 0) > x, { timeout: 30000 }, n).then(() => adm.evaluate(() => Number(document.body.dataset.approvalsReady)));
    await adm.click("#tab-approvals");
    let apn = await apReady(0);
    await adm.waitForFunction(() => document.querySelector('#apPending [data-sample="phy:aaaaaaaaaa"] .katex'), { timeout: 15000 }).catch(() => {});
    const ap = await adm.evaluate(() => ({
      hash: location.hash, cards: [...document.querySelectorAll("#apPending [data-batch]")].map(c => c.dataset.batch.slice(-1)),
      today: (document.querySelector('#apKpis [data-kpi="today"] .adm-kpi-value') || {}).textContent, cap: (document.querySelector('#apKpis [data-kpi="today"] .adm-kpi-note') || {}).textContent,
      waiting: (document.querySelector('#apKpis [data-kpi="waiting"] .adm-kpi-value') || {}).textContent,
      meta: (document.querySelector('#apPending [data-batch$="1"] .adm-meta') || {}).textContent,
      stem: (document.querySelector('[data-sample="phy:aaaaaaaaaa"] .ap-stem') || {}).textContent, imgs: document.querySelectorAll("#view-approvals img, #view-approvals script, #view-approvals li b, #view-approvals h3 script, #view-approvals td i").length,
      katex: document.querySelectorAll('#view-approvals .katex').length, key: (document.querySelector('[data-sample="phy:aaaaaaaaaa"] .ap-key') || {}).textContent,
      statements: document.querySelectorAll('[data-sample="phy:bbbbbbbbbb"] ol')[0] ? document.querySelectorAll('[data-sample="phy:bbbbbbbbbb"] ol')[0].children.length : 0,
      newExamName: (document.querySelector('[data-decide$="2"] [name=display_name]') || {}).value, title2: (document.querySelector('#apPending [data-batch$="2"] h3') || {}).textContent,
      history: [...document.querySelectorAll("#apHistoryTable tbody tr")].map(r => r.children[1].textContent), note: [...document.querySelectorAll("#apHistoryTable tbody td")].some(t => t.textContent === "Too easy <i>for</i> NEET"),
      retry: !!document.querySelector('[data-decide$="5"] [data-decision=approve]'), runs: document.querySelectorAll("#apRunsTable tbody tr").length }));
    check(ap.hash === "#approvals" && ap.cards.join() === "1,2,5" && ap.waiting === "2" && ap.today === "$6.42" && /cap \$10\.00/.test(ap.cap),
      "Approvals: pending batches (and the failed one to retry), today's spend against the cap, the #approvals address", ap);
    check(/Items: 8/.test(ap.meta) && /88% agree/.test(ap.meta) && /Quality: PASS/.test(ap.meta) && /Copyright: clear/.test(ap.meta) && /Cost: \$6\.42/.test(ap.meta),
      "Approvals: a batch's summary, checker verdicts, solver agreement and cost", ap.meta);
    check(ap.imgs === 0 && /<img src=x/.test(ap.stem) && !(await adm.evaluate(() => window.__alerted)) && /CUET UG <script>/.test(ap.title2), "Approvals: agent and visitor text with markup shows as text (no element, no script)", { stem: ap.stem, t: ap.title2 });
    check(ap.katex >= 3 && ap.statements === 2 && ap.key.length > 0, "Approvals: sample maths drawn by KaTeX, statements listed, the key marked", ap);
    check(ap.history.length === 3 && ap.note && ap.retry && ap.runs === 1 && /CUET UG/.test(ap.newExamName || ""), "Approvals: history (published, rejected with its note as text, failed), recent runs; a new exam's form suggests the requested name", ap);
    const pj = await adm.evaluate(() => ({ files: [...document.querySelectorAll('#apPending [data-batch$="2"] [data-file]')].map(l => l.textContent),
      pre: (document.querySelector('#apPending [data-batch$="2"] .ap-packjson pre') || {}).textContent, open: !!(document.querySelector('#apPending [data-batch$="2"] .ap-packjson') || {}).open,
      imgs: document.querySelectorAll("#apPending img").length, hash: (document.querySelector('#apPending [data-batch$="1"] .ap-mono') || {}).textContent }));
    check(pj.files.length === 5 && pj.files[0] === "new  packs/cuet-ug/pack.json" && pj.files[3] === "changed  packs/registry.js" && /"id": "cuet-ug"/.test(pj.pre || "") && /CUET <img/.test(pj.pre || "") && pj.open && pj.imgs === 0 && /patch SHA-256 9f2c/.test(pj.hash || ""),
      "Approvals: a new exam's files (new or changed) and its whole pack.json are shown, as text; each batch shows its pinned patch hash", pj);
    // Reject without a note: refused on the page; with one: saved.
    await adm.click('[data-decide$="1"] [data-decision=reject]');
    const noNote = await adm.$eval('[data-decide-msg$="1"]', e => e.textContent);
    await adm.type('[data-decide$="1"] [name=note]', "Harder <b>items</b>, please");
    await adm.click('[data-decide$="1"] [data-decision=reject]');
    apn = await apReady(apn);
    // New exam: Approve without a name is refused; with the curated name it is approved.
    await adm.evaluate(() => { document.querySelector('[data-decide$="2"] [name=display_name]').value = ""; });
    await adm.click('[data-decide$="2"] [data-decision=approve]');
    const noName = await adm.$eval('[data-decide-msg$="2"]', e => e.textContent);
    await adm.type('[data-decide$="2"] [name=display_name]', "CUET (UG)");
    await adm.click('[data-decide$="2"] [data-decision=approve]');
    apn = await apReady(apn);
    const after = await adm.evaluate(async () => {
      const d = await SATPREP_BACKEND.createAdmin().listBatches();
      return { b1: (d.history.find(b => b.id.endsWith("1")) || {}).status, note1: (d.history.find(b => b.id.endsWith("1")) || {}).decision_note, b2: (d.pending.find(b => b.id.endsWith("2")) || {}).status,
        name2: (d.pending.find(b => b.id.endsWith("2")) || {}).display_name, tag2: (document.querySelector('#apPending [data-batch$="2"] .adm-tag') || {}).textContent, form2: !!document.querySelector('[data-decide$="2"]') };
    });
    check(/note/.test(noNote) && /name/.test(noName) && after.b1 === "rejected" && after.note1 === "Harder <b>items</b>, please" && after.b2 === "approved" && after.name2 === "CUET (UG)" && /approved/.test(after.tag2) && !after.form2,
      "Approvals: Reject needs a note, a new exam's Approve needs the name; both decisions saved and shown (no form once decided)", { noNote, noName, after });
    await adm.reload({ waitUntil: "load" });
    await adm.waitForFunction(() => document.body.dataset.ready === "1", { timeout: 30000 });
    await adm.goto(BASE + "admin.html#approvals", { waitUntil: "load" });
    await adm.waitForFunction(() => Number(document.body.dataset.approvalsReady || 0) > 0, { timeout: 30000 });
    check(await adm.evaluate(() => !document.getElementById("view-approvals").hidden && document.getElementById("tab-approvals").getAttribute("aria-selected") === "true"), "Approvals: admin.html#approvals opens the tab");
    ready = await statsReady(adm, 0);
    check(await adm.evaluate(() => document.getElementById("admControls").hidden), "Approvals: the dates and filters (for the numbers) are hidden on this tab");

    // ── Deploys ──
    const dpReady = (n) => adm.waitForFunction((x) => Number(document.body.dataset.deploysReady || 0) > x, { timeout: 30000 }, n).then(() => adm.evaluate(() => Number(document.body.dataset.deploysReady)));
    await adm.click("#tab-deploys");
    let dpn = await dpReady(0);
    const dp = await adm.evaluate(() => ({
      hash: location.hash, controls: document.getElementById("admControls").hidden, cards: [...document.querySelectorAll("#dpOpen [data-issue]")].map(c => c.dataset.issue),
      open: (document.querySelector('#dpKpis [data-kpi="open"] .adm-kpi-value') || {}).textContent, blocked: (document.querySelector('#dpKpis [data-kpi="blocked"] .adm-kpi-value') || {}).textContent,
      decided: (document.querySelector('#dpKpis [data-kpi="decided"] .adm-kpi-value') || {}).textContent,
      title1: (document.querySelector('#dpOpen [data-issue="1"] h3') || {}).textContent, meta1: (document.querySelector('#dpOpen [data-issue="1"] .adm-meta') || {}).textContent,
      body1: (document.querySelector('[data-issue-body="1"]') || {}).textContent, opts1: [...document.querySelectorAll('[data-issue-options="1"] li')].map(l => l.textContent),
      rec1: (document.querySelector('#dpOpen [data-issue="1"] .dp-rec') || {}).textContent, tag1: (document.querySelector('#dpOpen [data-issue="1"] .adm-tag') || {}).textContent,
      bad: document.querySelectorAll("#view-deploys img, #view-deploys script, #view-deploys h2 ~ div b b, #view-deploys li b, #view-deploys td i, #view-deploys strong").length,
      closed: [...document.querySelectorAll("#dpClosedTable tbody tr")].map(r => r.children[3].textContent), closedNote: [...document.querySelectorAll("#dpClosedTable tbody td")].some(t => t.textContent === "Seen <i>thanks</i>"),
      forms: document.querySelectorAll("#dpOpen [data-resolve]").length }));
    check(dp.hash === "#deploys" && dp.controls && dp.cards.join() === "1,2" && dp.open === "2" && dp.blocked === "1" && dp.decided === "2" && dp.forms === 2,
      "Deploys: open issues first, oldest first, with counts (open, blocked, decided in 7 days); the #deploys address; no dates or filters", dp);
    check(/release blocked/.test(dp.tag1) && /minors-launch/.test(dp.meta1) && /6dc6c04/.test(dp.meta1) && dp.opts1.length === 2 && /re-run/.test(dp.rec1),
      "Deploys: an issue shows its kind, release, commit, options and recommendation", dp);
    check(dp.bad === 0 && /<script>/.test(dp.title1) && /<img src=x/.test(dp.body1) && /\*\*bold\?\*\*/.test(dp.body1) && dp.opts1[1].includes("<b>off</b>") && !(await adm.evaluate(() => window.__alerted)),
      "Deploys: the agent's title, body (markdown source) and options with markup show as text (no element, no script)", { t: dp.title1, b: (dp.body1 || "").slice(0, 80) });
    check(dp.closed.join() === "dismissed,resolved" && dp.closedNote, "Deploys: decided issues below, newest first, the owner's note as text", dp.closed);
    // The open issues (a long unbroken line in a body) at 1280 and 360 px: no sideways scroll; screenshots.
    for (const [w, h] of [[1280, 800], [360, 740]]) {
      await adm.setViewport({ width: w, height: h });
      await sleep(300);
      const o = await overflow(adm);
      const wrapped = await adm.evaluate(() => { const b = document.querySelector('[data-issue-body="1"]'); const c = document.querySelector('#dpOpen [data-issue="1"]'); return !!b && b.getBoundingClientRect().right <= c.getBoundingClientRect().right + 1; });
      check(o.sw <= o.vw && wrapped, `Deploys with open issues at ${w} px: no sideways scroll, the body wraps inside its card`, o);
      await adm.screenshot({ path: path.join(SHOTDIR, `deploys-open-${w}x${h}.png`), fullPage: true });
    }
    await adm.setViewport({ width: 1440, height: 900 });
    // Resolve with a note; dismiss without one.
    await adm.type('[data-resolve="2"] [name=note]', "Secret set <b>today</b>");
    await adm.click('[data-resolve="2"] [data-status=resolved]');
    dpn = await dpReady(dpn);
    await adm.click('[data-resolve="1"] [data-status=dismissed]');
    dpn = await dpReady(dpn);
    const dpAfter = await adm.evaluate(async () => {
      const d = await SATPREP_BACKEND.createAdmin().listOpsIssues();
      return { open: d.open.length, i2: d.closed.find(i => i.id === 2), i1: d.closed.find(i => i.id === 1), none: !!document.getElementById("dpNone"),
        rows: [...document.querySelectorAll("#dpClosedTable tbody tr")].length, noteShown: [...document.querySelectorAll("#dpClosedTable tbody td")].some(t => t.textContent === "Secret set <b>today</b>"),
        decided: (document.querySelector('#dpKpis [data-kpi="decided"] .adm-kpi-value') || {}).textContent };
    });
    check(dpAfter.open === 0 && dpAfter.i2 && dpAfter.i2.status === "resolved" && dpAfter.i2.owner_note === "Secret set <b>today</b>" && dpAfter.i2.resolved_by_me && dpAfter.i1 && dpAfter.i1.status === "dismissed" && dpAfter.i1.owner_note === null &&
      dpAfter.none && dpAfter.rows === 4 && dpAfter.noteShown && dpAfter.decided === "4", "Deploys: Resolve (with its note) and Dismiss saved; both move to Decided, nothing left open", dpAfter);
    const twice = await adm.evaluate(async () => { try { await SATPREP_BACKEND.createAdmin().resolveOpsIssue({ id: 2, status: "dismissed" }); return "saved"; } catch (e) { return e.code; } });
    check(twice === "invalid", "Deploys: a decided issue can't be decided again", twice);
    await adm.goto(BASE + "admin.html#deploys", { waitUntil: "load" });
    await adm.waitForFunction(() => Number(document.body.dataset.deploysReady || 0) > 0, { timeout: 30000 });
    check(await adm.evaluate(() => !document.getElementById("view-deploys").hidden && document.getElementById("tab-deploys").getAttribute("aria-selected") === "true"), "Deploys: admin.html#deploys opens the tab");
    ready = await statsReady(adm, 0);

    // ── Every tab at 1440×900, 1280×800 and 390×844 ──
    await adm.click("#tab-overview");
    await adm.click('[data-range="30"]');
    ready = await statsReady(adm, ready);
    for (const [w, h] of [[1440, 900], [1280, 800], [390, 844]]) {
      await adm.setViewport({ width: w, height: h });
      await sleep(400);
      for (const v of VIEWS) {
        await adm.click("#tab-" + v);
        await sleep(150);
        const ov2 = await overflow(adm);
        check(ov2.sw <= ov2.vw, `${v} at ${w} px: no sideways scroll`, ov2);
        await adm.screenshot({ path: path.join(SHOTDIR, `${v}-${w}x${h}.png`), fullPage: true });
      }
    }
    await adm.setViewport({ width: 360, height: 740 });
    await sleep(400);
    const bad = [];
    for (const v of VIEWS) { await adm.click("#tab-" + v); await sleep(100); const o = await overflow(adm); if (o.sw > o.vw) bad.push(v + " " + JSON.stringify(o)); }
    check(bad.length === 0, "every tab at 360 px: no sideways scroll", bad);
    info("screenshots: " + SHOTDIR);
    check(cleanLog(log).length === 0 && cleanLog(alog).length === 0, "no console errors, failed requests or CSP violations (app and dashboard)", cleanLog(log).concat(cleanLog(alog)));
  } finally {
    await browser.close();
    server.close();
  }
  process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); L.summary(); process.exit(1); });
