#!/usr/bin/env node
/*
 * Tester probe for "Dashboard fixes" (32f52bc), on the mock in real Chrome:
 *   - Money: more than 500 cost rows; "before GST" ad costs in October and on an
 *     earlier November day (older than the newest 500): the statement's GST,
 *     ads, AI, fixed lines and profit reconcile by hand in every column;
 *   - Traffic: a campaign chosen while it was in the 7-day top list, then 30
 *     days where it isn't: tiles = the chart's sums, change chip from the
 *     previous 30 days' admin_traffic_days; also a top-list campaign;
 *   - add-cost form: a cost dated tomorrow refused, max = today;
 *   - Practice wording; every tab at 1280x800 and 360x740, light and dark:
 *     no page-level sideways scroll, screenshots; no console errors.
 *   node tests/dashboard-fixes-probe.js
 */
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const { check, info, sleep } = L;
const RS = require("./route-server");

const PORT = Number(process.env.PROBE_PORT || 5612);
const SHOTDIR = path.join(L.SHOTS, "dashboard-fixes");
const FIXTURE_SRC = fs.readFileSync(path.join(__dirname, "fixtures", "admin-stats-fixture.js"), "utf8");
const FIX = require("./fixtures/admin-stats-fixture.js");
const VIEWS = ["traffic", "money", "campaigns", "practice", "feedback", "accounts", "content", "approvals", "deploys"];
const cleanLog = (log) => log.errors.concat(log.console.filter(m => !/Desmos|desmos|apple-mobile-web-app-capable/.test(m)), log.failed.filter(f => !/favicon|desmos/i.test(f)));
const nf = new Intl.NumberFormat("en-IN");
const istToday = () => new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
const addDays = (iso, n) => { const d = new Date(iso + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const rupees = (s) => { const t = String(s).replace(/est\./, "").trim(); const neg = /^[−-]/.test(t); const v = Number(t.replace(/[^0-9.]/g, "")); return neg ? -v : v; };
const R = (v) => Math.round(v);
// The fixture, but "old-campaign" is in the traffic top list for 7-day ranges only.
const HOOK = FIXTURE_SRC + `;
  window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { adminStats: (n, a) => {
    const out = ADMIN_FIXTURE(n, a);
    if (n === "traffic" && out && out.top && (Date.parse(a.to) - Date.parse(a.from)) / 864e5 === 6) out.top.campaign = out.top.campaign.concat([{ key: "old-campaign", events: 3, value: 1 }]);
    return out;
  } });`;
async function statsReady(page, after) {
  await page.waitForFunction((n) => Number(document.body.dataset.statsReady || 0) > n, { timeout: 30000 }, after || 0);
  return page.evaluate(() => Number(document.body.dataset.statsReady));
}

(async () => {
  fs.mkdirSync(SHOTDIR, { recursive: true });
  const PUB = RS.build();
  const { server } = await RS.start({ port: PORT, dir: PUB });
  const BASE = "http://127.0.0.1:" + PORT + "/";
  const { browser } = await L.launch({ exam: null, viewport: { width: 1280, height: 800 }, hook: { persist: true } });
  const today = istToday(), cm = today.slice(0, 7);
  try {
    const page = await browser.newPage();
    const log = L.instrument(page);
    await page.goto(BASE, { waitUntil: "load" });
    await page.waitForFunction(() => { const p = document.getElementById("examPicker"); return p && !p.hidden; }, { timeout: 30000 });
    const appBe = await page.evaluate(() => [...document.scripts].map(s => s.getAttribute("src")).filter(s => /^backend\.js/.test(s || "")).join());
    check(appBe === "backend.js?v=46", "app page loads backend.js?v=46", appBe);
    await page.evaluate(() => { localStorage.setItem("examstdy.admin", "1"); return SATPREP_ACCOUNT.backend.mockGrantAdmin(); });

    const adm = await browser.newPage();
    const alog = L.instrument(adm);
    adm.on("dialog", d => d.accept());
    await adm.evaluateOnNewDocument(HOOK);
    await adm.goto(BASE + "admin.html", { waitUntil: "load" });
    let ready = await statsReady(adm, 0);

    // ── Traffic filter: chosen in 7 days (in the top list), kept for 30 days (not in it) ──
    await adm.select("#admFCampaign", "old-campaign");
    ready = await statsReady(adm, ready);
    await adm.click('[data-range="30"]');
    ready = await statsReady(adm, ready);
    const r30 = { from: addDays(today, -29), to: today }, p30 = { from: addDays(today, -59), to: addDays(today, -30) };
    const tiles = () => adm.evaluate(() => Object.fromEntries([...document.querySelectorAll("#trKpis .adm-kpi")].map(k => [k.dataset.kpi,
      { v: k.querySelector(".adm-kpi-value").textContent, chip: (k.querySelector(".adm-delta") || {}).textContent || null }])));
    const chartSum = () => adm.evaluate(() => [...document.querySelectorAll("#trTrendTableT tbody tr")].reduce((s, r) => s + Number(r.children[1].textContent.replace(/,/g, "")), 0));
    const expect = (key) => {
      const s = (rg, k) => FIX("days", Object.assign({}, rg, { dim: "campaign", key })).days.reduce((t, x) => t + x[k], 0);
      const v = s(r30, "f_visits"), su = s(r30, "f_signups"), pv = s(p30, "f_visits"), ps = s(p30, "f_signups");
      const chip = (c, p) => !p ? (c ? "new (none before)" : "no change") : Math.abs((c - p) / p) < 0.0005 ? "no change" : ((c - p) > 0 ? "▲ " : "▼ ") + Math.abs((c - p) / p * 100).toFixed(1) + "%";
      const rate = (a, b) => (b > 0 ? a / b : null), pts = (rate(su, v) - rate(ps, pv)) * 100;
      return { visits: nf.format(v), vChip: chip(v, pv), signups: nf.format(su), sChip: chip(su, ps), rate: (su / v * 100).toFixed(1) + "%",
        rChip: Math.abs(pts) < 0.05 ? "no change" : (pts > 0 ? "▲ " : "▼ ") + Math.abs(pts).toFixed(1) + " pts", v };
    };
    {
      const t = await tiles(), e = expect("old-campaign"), cs = await chartSum();
      const sel = await adm.evaluate(() => ({ v: document.getElementById("admFCampaign").value, opts: [...document.getElementById("admFCampaign").options].map(o => o.value) }));
      const top30 = FIX("traffic", r30).top.campaign.map(x => x.key);
      check(!top30.includes("old-campaign") && sel.v === "old-campaign" && t.visits.v === e.visits && cs === e.v && t.visits.chip === e.vChip && t.signups.v === e.signups && t.signups.chip === e.sChip && t.rate.v === e.rate && t.rate.chip === e.rChip,
        "Traffic, campaign kept from 7 days but outside the 30-day top list: tiles = chart sums, chips vs the previous 30 days' days", { t, e, cs, sel: sel.v });
      await adm.screenshot({ path: path.join(SHOTDIR, "traffic-filter-outside-top-1280.png"), fullPage: true });
    }
    {
      const key = FIX("traffic", r30).top.campaign[0].key;
      await adm.select("#admFCampaign", key);
      ready = await statsReady(adm, ready);
      const t = await tiles(), e = expect(key), cs = await chartSum();
      check(t.visits.v === e.visits && cs === e.v && t.visits.chip === e.vChip && t.signups.v === e.signups && t.signups.chip === e.sChip && t.rate.chip === e.rChip,
        "Traffic, top-list campaign " + key + ": tiles = chart sums, chips from days", { t, e, cs });
      await adm.select("#admFCampaign", "");
      ready = await statsReady(adm, ready);
    }

    // ── Money: > 500 cost rows, older "before GST" ad costs ──
    const oct = addDays(cm + "-01", -1).slice(0, 7);  // previous month
    const early = cm + "-0" + Math.max(1, Math.min(5, Number(today.slice(8)) - 1));
    const seed = [
      [oct + "-03", "ads", 2000, "Meta Ads before GST", ""], [oct + "-10", "ads", 500, "Meta", "spend BEFORE  gst"], [oct + "-12", "ads", 1500, "Meta invoice", "incl. GST"],
      [oct + "-15", "ai", 300, "Claude", "before GST"], [oct + "-20", "hosting", 700, "Render", ""],
      [early, "ads", 1000, "Meta Ads beforeGST", ""], [early, "hosting", 800, "Render", ""], [early, "ads", 400, "Meta invoice", ""],
    ];
    const n = await adm.evaluate(async (seed, d) => {
      const be = SATPREP_BACKEND.createAdmin();
      for (const [day, category, amount, source, note] of seed) await be.addCost({ day, category, amount: String(amount), source, note });
      for (let i = 0; i < 520; i++) await be.addCost({ day: d, category: "other", amount: "1", source: "bulk", note: "" });
      const m = await be.adminStats("money", { from: "2026-10-01", to: d });
      return { entries: m.costs.entries.length, all: m.costs.entries_all_time, oldestShown: m.costs.entries[m.costs.entries.length - 1].day };
    }, seed, today);
    await adm.click("#tab-money");
    await adm.click("#admRefresh");
    ready = await statsReady(adm, ready);
    const pnl = await adm.evaluate(() => Object.fromEntries([...document.querySelectorAll("#mnPnlTable tbody tr[data-line]")].map(r => [r.dataset.line, [...r.querySelectorAll("td")].map(t => t.childNodes[0] ? t.childNodes[0].textContent : "")])));
    const heads = await adm.$$eval("#mnPnlTable thead th", x => x.map(e => e.textContent));
    const P = Object.fromEntries(Object.entries(pnl).map(([k, v]) => [k, v.map(rupees)]));
    const dIn = new Date(Date.UTC(Number(cm.slice(0, 4)), Number(cm.slice(5)), 0)).getUTCDate(), f = dIn / Number(today.slice(8));
    // By hand: before-GST ads Oct 2500, Nov 1000 (both older than the newest 500 rows).
    const want = {
      gst: [360 + 90, 180, 180 * f, 630].map(R), ads: [4000, 1400, 1400 * f, 5400].map(R), ai: [300, 0, 0, 300],
      hosting: [700, 800, 800, 1500], other: [0, 520, 520, 520],
    };
    const hand = [0, 1, 2, 3].map(i => ({ variable: P.ai[i] + P.ads[i] + P.gst[i], fixed: P.hosting[i] + P.email[i] + P.domain[i] + P.other[i] }));
    const recon = [0, 1, 2, 3].every(i => Math.abs(P.contribution[i] - (P.net[i] - hand[i].variable)) <= 1.5 && Math.abs(P.profit[i] - (P.contribution[i] - hand[i].fixed)) <= 1.5);
    info("money rows: " + JSON.stringify(n) + " heads: " + JSON.stringify(heads));
    info("pnl: " + JSON.stringify(pnl));
    check(n.entries === 500 && n.all >= 528 && n.oldestShown === today, "ledger: over 500 rows, admin_money_stats() returns the newest 500 (all today's bulk rows)", n);
    for (const k of Object.keys(want)) check(JSON.stringify(P[k]) === JSON.stringify(want[k]), `P&L line ${k} by hand (prev month, MTD, at this pace, total)`, { got: P[k], want: want[k] });
    check(recon, "P&L: contribution = net - (AI + ads + GST), profit = contribution - fixed, in every column", { P, hand });
    const cards = await adm.evaluate(() => Object.fromEntries([...document.querySelectorAll("#mnTopKpis .adm-kpi")].map(k => [k.dataset.kpi, k.querySelector(".adm-kpi-value").textContent])));
    check(rupees(cards["profit-month"]) === P.profit[1] && rupees(cards.pace) === P.profit[2], "cards: operating profit this month and at this pace = the statement", { cards, profit: P.profit });
    await adm.screenshot({ path: path.join(SHOTDIR, "money-over-500-1280.png"), fullPage: true });

    // ── A cost dated tomorrow ──
    const tomorrow = addDays(today, 1);
    const before = await adm.evaluate(async (d) => (await SATPREP_BACKEND.createAdmin().adminStats("money", { from: d, to: d })).costs.entries.length, tomorrow);
    await adm.evaluate((d) => { const fm = document.getElementById("mnForm"); fm.elements.day.value = d; fm.elements.category.value = "ads"; fm.elements.amount.value = "50"; fm.elements.source.value = "x"; }, tomorrow);
    await adm.click("#mnForm button[type=submit]");
    await sleep(600);
    const fut = await adm.evaluate(async (d) => ({ msg: document.getElementById("mnFormMsg").textContent, max: document.getElementById("mnForm").elements.day.max,
      valid: document.getElementById("mnForm").elements.day.validity.rangeOverflow,
      saved: (await SATPREP_BACKEND.createAdmin().adminStats("money", { from: d, to: d })).costs.entries.length }), tomorrow);
    check(before === 0 && fut.saved === 0 && fut.max === today && /today or an earlier day/.test(fut.msg), "add-cost: tomorrow refused (message, nothing saved, max = today)", fut);
    // Today still allowed.
    await adm.evaluate((d) => { const fm = document.getElementById("mnForm"); fm.elements.day.value = d; fm.elements.amount.value = "2"; fm.elements.category.value = "other"; }, today);
    await adm.click("#mnForm button[type=submit]");
    await sleep(1500);
    const todayOk = await adm.evaluate(() => document.getElementById("mnFormMsg").textContent);
    check(!/today or an earlier day/.test(todayOk), "add-cost: today is accepted", todayOk);

    // ── Practice wording ──
    await adm.click("#tab-practice");
    await sleep(300);
    const words = await adm.evaluate(() => ({ exams: document.querySelector("#lnExamsTitle").parentElement.querySelector("p").textContent,
      starts: (document.querySelector('[data-kpi="starts"] .adm-kpi-note') || {}).textContent }));
    check(/^Picked: counted visits that opened the exam, signed in or not\. Sets and mocks finished: in fully counted visits \(someone signed in, or gave a birth year at sign-up\)\./.test(words.exams) &&
      /a minor's, one with Do Not Track or Global Privacy Control on, or one that turned counting off\.$/.test(words.exams) && words.starts === "Counted visits that answered a first question, signed in or not",
      "Practice wording (exams card, practice-started tile)", words);

    // ── Every tab, 1280 and 360, light and dark ──
    const bad = [];
    for (const vp of [{ width: 1280, height: 800 }, { width: 360, height: 740 }]) for (const scheme of ["light", "dark"]) {
      await adm.setViewport(vp);
      await adm.emulateMediaFeatures([{ name: "prefers-color-scheme", value: scheme }]);
      await adm.reload({ waitUntil: "load" });
      await adm.waitForFunction(() => Number(document.body.dataset.statsReady || 0) > 0, { timeout: 30000 });
      await sleep(400);
      for (const v of VIEWS) {
        await adm.click("#tab-" + v); await sleep(150);
        const o = await adm.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, bsw: document.body.scrollWidth, bg: getComputedStyle(document.body).backgroundColor, theme: document.documentElement.dataset.theme,
          clipped: [...document.querySelectorAll(".adm-kpi-value,.adm-kpi-label,h1,h2")].filter(e => e.offsetParent && e.clientWidth > 2 && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.slice(0, 30)) }));
        if (o.sw > o.cw || o.bsw > o.cw || o.clipped.length) bad.push({ v, vp: vp.width, scheme, o });
        if (o.theme !== scheme || (scheme === "dark" && /250, 250, 253|255, 255, 255/.test(o.bg))) bad.push({ v, scheme, bg: o.bg });
        await adm.screenshot({ path: path.join(SHOTDIR, `${v}-${vp.width}-${scheme}.png`), fullPage: true });
      }
    }
    check(bad.length === 0, "every tab at 1280 and 360, light and dark: no page-level sideways scroll, no clipped tile/heading text, dark background in dark", bad);
    const errs = cleanLog(log).concat(cleanLog(alog));
    check(errs.length === 0, "no console errors, failed requests (app and dashboard)", errs.slice(0, 8));
    info("screenshots: " + SHOTDIR);
  } finally {
    await browser.close();
    server.close();
  }
  process.exitCode = L.summary() ? 1 : 0;
})().catch((e) => { console.error(e); process.exit(1); });
