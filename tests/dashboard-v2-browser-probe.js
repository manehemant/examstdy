#!/usr/bin/env node
/*
 * Tester probe for dashboard v2 (admin.html / admin.js, de48637) in real
 * Chrome on a Render-like build with the mock backend and the made-up
 * numbers of tests/fixtures/admin-stats-fixture.js:
 *   - every tab at 1280x800 and 360x740, light and dark: renders, no NaN /
 *     undefined / [object, no page-level sideways scroll, no clipped text in
 *     tiles, tabs and table cells; screenshots;
 *   - tiles vs "Show as a table" vs funnel: visits, sign-ups;
 *   - date pills (Today, 7, 30, 90), Custom (valid, reversed, > 400 days);
 *   - Source / Campaign / Device filter (one at a time, kept on reload,
 *     what the RPC is asked), test-traffic toggle (includeOwn sent), Refresh;
 *   - "Show as a table" on every tab; keyboard tab navigation;
 *   - old saved tabs (overview, learning) and a corrupt saved value;
 *   - Content, Approvals (#approvals), Deploys (#deploys);
 *   - Money: costs added through the form, then the P&L, "before GST" and
 *     "at this pace" recomputed independently;
 *   - the app pages (index, confirm, checkout, auth/confirm) load backend.js?v=45.
 *   node tests/dashboard-v2-browser-probe.js   (PROBE_SHOTS: screenshots dir)
 */
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const { check, info, sleep } = L;
const RS = require("./route-server");

const PORT = Number(process.env.PROBE_PORT || 5597);
const SHOTDIR = process.env.PROBE_SHOTS || path.join(L.SHOTS, "dashboard-v2-probe");
const FIXTURE_SRC = fs.readFileSync(path.join(__dirname, "fixtures", "admin-stats-fixture.js"), "utf8");
const BATCH_SRC = fs.readFileSync(path.join(__dirname, "fixtures", "admin-batches-fixture.js"), "utf8");
const OPS_SRC = fs.readFileSync(path.join(__dirname, "fixtures", "admin-ops-issues-fixture.js"), "utf8");
const VIEWS = ["traffic", "money", "campaigns", "practice", "feedback", "accounts", "content", "approvals", "deploys"];
const nf = new Intl.NumberFormat("en-IN");
const istToday = () => new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
const addDays = (iso, n) => { const d = new Date(iso + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const cleanLog = (log) => log.errors.concat(log.console.filter(m => !/Desmos|desmos|apple-mobile-web-app-capable/.test(m)), log.failed.filter(f => !/favicon|desmos/i.test(f)));

const injectHook = (page) => page.evaluateOnNewDocument(FIXTURE_SRC + ";\n" + BATCH_SRC + ";\n" + OPS_SRC + `;
  window.__calls = [];
  window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { adminStats: (n, a) => { window.__calls.push([n, JSON.parse(JSON.stringify(a))]); return ADMIN_FIXTURE(n, a); }, adminBatches: ADMIN_BATCHES(), adminOpsIssues: ADMIN_OPS_ISSUES() });
  window.SATPREP_TEST_HOOK.track = { sink: () => {} };`);

async function statsReady(page, after) {
  await page.waitForFunction((n) => Number(document.body.dataset.statsReady || 0) > n, { timeout: 30000 }, after || 0);
  return page.evaluate(() => Number(document.body.dataset.statsReady));
}
const kpi = (page, view, id) => page.$eval(`#view-${view} [data-kpi="${id}"] .adm-kpi-value`, e => e.textContent).catch(() => null);
const parseNum = (s) => Number(String(s).replace(/[₹,\s]/g, "").replace("−", "-").replace(/est\.$/, ""));

// Layout audit of the visible view: page sideways scroll, clipped text, bad tokens.
const audit = (page, view) => page.evaluate((v) => {
  const root = document.getElementById("view-" + v);
  const de = document.documentElement;
  const clipped = [];
  const els = [...document.querySelectorAll("#admTabs [role=tab], #admControls button, #admControls label")].concat([...root.querySelectorAll(".adm-kpi-value, .adm-kpi-label, .adm-kpi-note, h2, h3, .adm-bar-label, .adm-legend span, summary, button")]);
  for (const e of els) {
    if (!e.getClientRects().length || e.closest("[hidden]") || e.closest(".sr-only")) continue;
    const cs = getComputedStyle(e);
    if ((cs.overflow !== "visible" || cs.textOverflow === "ellipsis") && e.scrollWidth > e.clientWidth + 1) clipped.push((e.id || e.className || e.tagName) + ": " + e.textContent.trim().slice(0, 40));
    const r = e.getBoundingClientRect();
    if (r.right > de.clientWidth + 1 && !e.closest(".adm-table-wrap, .adm-tabs, .adm-chart")) clipped.push("off-screen " + (e.id || e.className || e.tagName) + ": " + e.textContent.trim().slice(0, 40) + " right=" + Math.round(r.right));
  }
  // KPI tiles: the value must sit inside its tile.
  for (const t of root.querySelectorAll(".adm-kpi")) {
    const tr = t.getBoundingClientRect();
    for (const c of t.children) { const r = c.getBoundingClientRect(); if (r.width && (r.right > tr.right + 1 || r.left < tr.left - 1)) clipped.push("kpi overflow " + t.dataset.kpi); }
  }
  const text = root.innerText;
  const bad = (text.match(/\bNaN\b|\bundefined\b|\[object|Infinity|\bnull\b/g) || []);
  return { sw: de.scrollWidth, cw: de.clientWidth, bodySw: document.body.scrollWidth, clipped: [...new Set(clipped)], bad, empty: text.trim().length < 20, hidden: root.hidden };
}, view);

(async () => {
  fs.mkdirSync(SHOTDIR, { recursive: true });
  const PUB = RS.build();
  const { server } = await RS.start({ port: PORT, dir: PUB });
  const BASE = "http://127.0.0.1:" + PORT + "/";
  const { browser } = await L.launch({ exam: null, viewport: { width: 1280, height: 800 }, hook: { persist: true } });
  try {
    // ── App pages with the new backend.js ──
    const page = await browser.newPage();
    const log = L.instrument(page);
    await page.goto(BASE, { waitUntil: "load" });
    await page.waitForFunction(() => { const p = document.getElementById("examPicker"); return p && !p.hidden; }, { timeout: 30000 });
    const be = await page.evaluate(() => [...document.scripts].map(s => s.getAttribute("src")).filter(s => /backend\.js/.test(s || "")));
    const sw = await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); return r ? true : false; }).catch(() => "n/a");
    check(be.join() === "backend.js?v=45" && cleanLog(log).length === 0, "app index: loads backend.js?v=45, no console errors or failed requests", { be, errs: cleanLog(log), sw });
    for (const p of ["confirm.html", "checkout.html", "auth/confirm/"]) {
      const pg = await browser.newPage();
      const pl = L.instrument(pg);
      const resp = await pg.goto(BASE + p, { waitUntil: "load" });
      await sleep(1200);
      const r = await pg.evaluate(() => ({ be: [...document.scripts].map(s => s.getAttribute("src")).filter(s => /backend\.js/.test(s || "")), B: !!window.SATPREP_BACKEND, text: document.body.innerText.trim().slice(0, 80) }));
      check(resp.status() === 200 && r.be.join() === "backend.js?v=45" && r.B && cleanLog(pl).length === 0, p + ": 200, loads backend.js?v=45 (SATPREP_BACKEND defined), no console errors", { status: resp.status(), r, errs: cleanLog(pl) });
      await pg.close();
    }
    await page.evaluate(() => { localStorage.setItem("examstdy.admin", "1"); return SATPREP_ACCOUNT.backend.mockGrantAdmin(); });

    // ── Old saved tabs and a corrupt saved value ──
    const adm = await browser.newPage();
    const alog = L.instrument(adm);
    adm._dialogAction = "accept";
    await injectHook(adm);
    await adm.goto(BASE + "admin.html", { waitUntil: "load" });
    let ready = await statsReady(adm, 0);
    const selected = () => adm.evaluate(() => ({ sel: document.querySelector('#admTabs [aria-selected="true"]').dataset.view, shown: VIEWS_SHOWN() })).catch(() => adm.evaluate(() => ({ sel: document.querySelector('#admTabs [aria-selected="true"]').dataset.view })));
    for (const [saved, want] of [[{ view: "overview", range: "30" }, "traffic"], [{ view: "learning", range: "7" }, "practice"], ["{not json", "traffic"], [{ view: "nonsense", range: "999", filter: { dim: "lang", key: "en" } }, "traffic"]]) {
      await adm.evaluate((s) => sessionStorage.setItem("examstdy.admin.view", typeof s === "string" ? s : JSON.stringify(s)), saved);
      await adm.reload({ waitUntil: "load" });
      ready = await statsReady(adm, 0);
      const s = await adm.evaluate(() => ({ sel: document.querySelector('#admTabs [aria-selected="true"]').dataset.view,
        visible: [...document.querySelectorAll("[role=tabpanel]")].filter(p => !p.hidden).map(p => p.id), range: document.querySelector('[data-range][aria-pressed="true"]').dataset.range,
        filter: document.querySelector(".adm-filters select[data-dim]") && [...document.querySelectorAll(".adm-filters select")].map(x => x.value).join("|") }));
      check(s.sel === want && s.visible.join() === "view-" + want && (typeof saved === "string" || saved.range !== "999" || s.range === "7") && s.filter === "||",
        "saved tab " + JSON.stringify(saved) + " opens " + want, s);
    }
    await adm.evaluate(() => sessionStorage.removeItem("examstdy.admin.view"));
    await adm.reload({ waitUntil: "load" });
    ready = await statsReady(adm, 0);

    // ── Date pills and Custom ──
    const today = istToday();
    const addDaysB = (d) => addDays(d, -1);
    const lastCall = (name) => adm.evaluate((n) => window.__calls.filter(c => c[0] === n).slice(-1)[0], name);
    for (const [rg, n] of [["today", 1], ["7", 7], ["30", 30], ["90", 90]]) {
      await adm.evaluate(() => { window.__calls = []; });
      await adm.click(`[data-range="${rg}"]`);
      ready = await statsReady(adm, ready);
      const r = await adm.evaluate(() => ({ label: document.getElementById("admRangeLabel").textContent, rows: document.querySelectorAll("#trTrendTableT tbody tr").length,
        visits: document.querySelector('#trKpis [data-kpi="visits"] .adm-kpi-value').textContent, pressed: document.querySelector('[data-range][aria-pressed="true"]').dataset.range }));
      const c = await lastCall("days"), t = await adm.evaluate(() => window.__calls.filter(c => c[0] === "traffic").map(c => c[1]));
      const rows = await adm.$$eval("#trTrendTableT tbody tr", rs => rs.map(r => [...r.children].map(c => c.textContent)));
      const sumVisits = rows.reduce((s, x) => s + parseNum(x[1]), 0), sumSignups = rows.reduce((s, x) => s + parseNum(x[4]), 0);
      const signupTile = parseNum(await kpi(adm, "traffic", "signups"));
      const funnelVisits = await adm.$eval('#trFunnel [data-key="landing"]', e => e.textContent).catch(() => "");
      check(r.pressed === rg && r.rows === n && c && c[1].from === addDays(today, -(n - 1)) && c[1].to === today && t.some(x => x.from === c[1].from && x.to === c[1].to) && t.some(x => x.to === addDaysB(c[1].from)) &&
        sumVisits === parseNum(r.visits) && sumSignups === signupTile && funnelVisits.includes(r.visits),
        `dates ${rg}: ${n} rows, RPC from/to right, daily table visits sum (${sumVisits}) = Visits tile (${r.visits}) = funnel; sign-ups column sum = tile`, { r, call: c && c[1], sumVisits, sumSignups, signupTile });
    }
    // Practice tile vs table (fixture: funnel first_question vs days.practice_starts come from different formulas)
    {
      const rows = await adm.$$eval("#trTrendTableT tbody tr", rs => rs.map(r => [...r.children].map(c => c.textContent)));
      const sumP = rows.reduce((s, x) => s + parseNum(x[3]), 0), tile = parseNum(await kpi(adm, "traffic", "practice"));
      info(`practice: tile ${tile} vs table sum ${sumP} (the real server makes them equal; dashboard-v2-sql-probe checks that; the fixture does not)`);
    }
    await adm.click('[data-range="custom"]');
    const cust = await adm.evaluate(() => ({ shown: !document.getElementById("admCustom").hidden, from: document.getElementById("admFrom").value, to: document.getElementById("admTo").value, max: document.getElementById("admTo").max }));
    check(cust.shown && cust.from && cust.to && cust.max === today, "Custom: the date fields show, prefilled, max today", cust);
    const setDates = (f, t) => adm.evaluate((a, b) => { document.getElementById("admFrom").value = a; document.getElementById("admTo").value = b; }, f, t);
    await setDates(addDays(today, -3), addDays(today, -10));
    await adm.click("#admApply");
    const m1 = await adm.evaluate(() => document.getElementById("admMsg").hidden ? "" : document.getElementById("admMsg").textContent);
    await setDates(addDays(today, -500), today);
    await adm.click("#admApply");
    const m2 = await adm.evaluate(() => document.getElementById("admMsg").hidden ? "" : document.getElementById("admMsg").textContent);
    check(/start date on or before/.test(m1) && /at most 400 days/.test(m2), "Custom: reversed dates and more than 400 days are refused with a message", { m1, m2 });
    await setDates("2026-11-01", "2026-11-10");
    await adm.evaluate(() => { window.__calls = []; });
    await adm.click("#admApply");
    ready = await statsReady(adm, ready);
    const cc = await lastCall("days"), cp = await adm.evaluate(() => window.__calls.filter(c => c[0] === "traffic").map(c => c[1]));
    const cl = await adm.evaluate(() => ({ label: document.getElementById("admRangeLabel").textContent, rows: document.querySelectorAll("#trTrendTableT tbody tr").length, msg: document.getElementById("admMsg").hidden }));
    check(cc[1].from === "2026-11-01" && cc[1].to === "2026-11-10" && cl.rows === 10 && cl.msg && cp.some(x => x.from === "2026-10-22" && x.to === "2026-10-31") && /1 Nov – 10 Nov.*compared with the 10 days before/.test(cl.label),
      "Custom 1-10 Nov: 10 days, compared with 22-31 Oct; the message cleared", { cc: cc[1], cp, cl });
    await adm.reload({ waitUntil: "load" });
    ready = await statsReady(adm, 0);
    const keptCustom = await adm.evaluate(() => ({ r: document.querySelector('[data-range][aria-pressed="true"]').dataset.range, rows: document.querySelectorAll("#trTrendTableT tbody tr").length }));
    check(keptCustom.r === "custom" && keptCustom.rows === 10, "Custom dates kept after a reload (this tab)", keptCustom);
    await adm.click('[data-range="7"]');
    ready = await statsReady(adm, ready);

    // ── Filters ──
    const FIX = require("./fixtures/admin-stats-fixture.js");
    const r7 = { from: addDays(today, -6), to: today };
    for (const [sel, dim, key] of [["#admFSource", "source", "facebook"], ["#admFCampaign", "campaign", "in-launch-mpsc-2612"], ["#admFDevice", "device", "mobile"]]) {
      await adm.evaluate(() => { window.__calls = []; });
      await adm.select(sel, key);
      ready = await statsReady(adm, ready);
      const c = await lastCall("days");
      const s = await adm.evaluate(() => ({ vals: [...document.querySelectorAll(".adm-filters select")].map(x => x.value), tiles: [...document.querySelectorAll("#trKpis .adm-kpi")].map(t => t.dataset.kpi),
        visits: document.querySelector('#trKpis [data-kpi="visits"] .adm-kpi-value').textContent, rate: document.querySelector('#trKpis [data-kpi="rate"] .adm-kpi-value').textContent,
        signups: document.querySelector('#trKpis [data-kpi="signups"] .adm-kpi-value').textContent,
        rows: [...document.querySelectorAll("#trTrendTableT tbody tr")].map(r => [...r.children].map(c => c.textContent)) }));
      const row = FIX("traffic", r7).top[dim].find(x => x.key === key);
      const sumF = s.rows.reduce((a, x) => a + parseNum(x[1]), 0);
      check(c[1].dim === dim && c[1].key === key && s.vals.filter(Boolean).length === 1 && s.tiles.join() === "visits,signups,rate" && s.visits === nf.format(row.events) &&
        s.rate === (row.value / row.events * 100).toFixed(1) + "%",
        `filter ${dim}=${key}: one select set, RPC asked with dim/key, tiles from the top list`, { call: c[1], s: { vals: s.vals, visits: s.visits, signups: s.signups, rate: s.rate }, row });
      info(`filter ${dim}=${key}: tile visits ${s.visits} vs daily filtered sum ${sumF} (fixture rounding per day; real data: dashboard-v2-sql-probe)`);
    }
    await adm.reload({ waitUntil: "load" });
    ready = await statsReady(adm, 0);
    const keptF = await adm.evaluate(() => [...document.querySelectorAll(".adm-filters select")].map(x => x.value).join("|"));
    check(keptF === "||mobile", "the filter is kept after a reload (this tab)", keptF);
    // A saved filter that isn't in the dates' top list still shows (as a choice), with zeros.
    await adm.evaluate(() => { const v = JSON.parse(sessionStorage.getItem("examstdy.admin.view")); v.filter = { dim: "source", key: "not-in-top" }; sessionStorage.setItem("examstdy.admin.view", JSON.stringify(v)); });
    await adm.reload({ waitUntil: "load" });
    ready = await statsReady(adm, 0);
    const nf1 = await adm.evaluate(() => ({ val: document.getElementById("admFSource").value, visits: document.querySelector('#trKpis [data-kpi="visits"] .adm-kpi-value').textContent, rate: document.querySelector('#trKpis [data-kpi="rate"] .adm-kpi-value').textContent }));
    check(nf1.val === "not-in-top" && nf1.visits === "0" && nf1.rate === "–", "a saved filter key not in the top list: shown as the choice, zeros and a dash (no NaN)", nf1);
    await adm.select("#admFSource", "");
    ready = await statsReady(adm, ready);
    check(await adm.evaluate(() => document.getElementById("trFilterNote").hidden && document.querySelectorAll("#trKpis .adm-kpi").length === 5), "All: every tile back");

    // ── Test traffic toggle and Refresh ──
    await adm.evaluate(() => { window.__calls = []; });
    const v0 = await kpi(adm, "traffic", "visits");
    await adm.click("#admIncOwn");
    ready = await statsReady(adm, ready);
    const own = await adm.evaluate(() => ({ calls: window.__calls.map(c => c[0] + ":" + c[1].includeOwn), hidden: document.getElementById("admHidden").textContent }));
    check(own.calls.filter(c => !/^content:/.test(c)).every(c => /:true$/.test(c)) && own.calls.length > 5, "Show test traffic: every stats call asks with includeOwn", own);
    await adm.click("#admIncOwn");
    ready = await statsReady(adm, ready);
    await adm.evaluate(() => { window.__calls = []; });
    await adm.click("#admRefresh");
    const disabledDuring = await adm.evaluate(() => document.getElementById("admRefresh").disabled);
    const ready2 = await statsReady(adm, ready);
    const rf = await adm.evaluate(() => ({ n: window.__calls.length, disabled: document.getElementById("admRefresh").disabled }));
    check(ready2 > ready && rf.n >= 10 && !rf.disabled, "Refresh: reloads every stats call, the button enabled again", { disabledDuring, rf, v0 });
    ready = ready2;
    // Double-click Refresh: no error, last result wins.
    await adm.evaluate(() => { document.getElementById("admRefresh").click(); document.getElementById("admRefresh").click(); });
    ready = await statsReady(adm, ready);
    await sleep(500);

    // ── Keyboard ──
    await adm.focus("#tab-traffic");
    const seq = [];
    for (let i = 0; i < 9; i++) { await adm.keyboard.press("ArrowRight"); seq.push(await adm.evaluate(() => document.activeElement.dataset.view + "/" + document.querySelector('#admTabs [aria-selected="true"]').dataset.view)); }
    await adm.keyboard.press("ArrowLeft");
    const left = await adm.evaluate(() => document.activeElement.dataset.view);
    await adm.keyboard.press("Tab");
    const afterTab = await adm.evaluate(() => document.activeElement.id || document.activeElement.tagName);
    check(seq.map(s => s.split("/")[0]).join() === VIEWS.slice(1).concat(["traffic"]).join() && seq.every(s => s.split("/")[0] === s.split("/")[1]) && left === "deploys",
      "keyboard: ArrowRight walks all nine tabs and wraps; ArrowLeft wraps back; focus and selection agree", { seq, left, afterTab });
    await adm.click("#tab-traffic");

    // ── Money: costs through the form, then the statement recomputed ──
    await adm.click("#tab-money");
    const prevMonthDay = (() => { const [y, m] = today.split("-").map(Number); const pm = m === 1 ? (y - 1) + "-12" : y + "-" + String(m - 1).padStart(2, "0"); return pm + "-15"; })();
    const costs = [[today, "ads", "1000", "Meta", "before GST"], [today, "ai", "500", "Anthropic", ""], [today, "hosting", "800", "Render", ""], [prevMonthDay, "hosting", "1000", "Render", ""], [today, "ads", "200", "Meta", "incl GST"]];
    for (const [d, cat, amt, src, note] of costs) {
      await adm.evaluate((d, cat, amt, src, note) => { const f = document.getElementById("mnForm"); f.elements.day.value = d; f.elements.category.value = cat; f.elements.amount.value = amt; f.elements.source.value = src; f.elements.note.value = note; }, d, cat, amt, src, note);
      await adm.click('#mnForm button[type=submit]');
      ready = await statsReady(adm, ready);
      const msg = await adm.$eval("#mnFormMsg", e => e.textContent);
      if (!/^Added/.test(msg)) info("add cost: " + msg);
    }
    const pnl = await adm.evaluate(() => {
      const out = {};
      for (const tr of document.querySelectorAll("#mnPnlTable tbody tr[data-line]")) out[tr.dataset.line] = [...tr.querySelectorAll("td")].map(td => td.firstChild ? td.firstChild.textContent : "");
      return { out, heads: [...document.querySelectorAll("#mnPnlTable thead th")].map(t => t.textContent),
        kpis: Object.fromEntries([...document.querySelectorAll("#mnTopKpis .adm-kpi")].map(t => [t.dataset.kpi, t.querySelector(".adm-kpi-value").textContent])) };
    });
    // Independent: cols prev, mtd, proj, total.
    const dSoFar = Number(today.slice(8, 10)), [Y, M] = today.split("-").map(Number), dIn = new Date(Date.UTC(Y, M, 0)).getUTCDate(), f = dIn / dSoFar;
    const r = (x) => { const v = Math.round(Math.abs(x)); return v === 0 ? "₹0" : (x < 0 ? "−" : "") + "₹" + nf.format(v); };
    const mtd = { ai: 500, ads: 1200, gst: 180, hosting: 800 }; mtd.profit = -(mtd.ai + mtd.ads + mtd.gst + mtd.hosting);
    const proj = { ai: 500 * f, ads: 1200 * f, gst: 180 * f, hosting: Math.max(800, 1000) }; proj.profit = -(proj.ai + proj.ads + proj.gst + proj.hosting);
    const prev = { hosting: 1000, profit: -1000 };
    const total = { ai: 500, ads: 1200, gst: 180, hosting: 1800, profit: -(500 + 1200 + 180 + 1800) };
    const today$ = -(500 + 1200 + 180) - proj.hosting / dIn;
    const want = { ai: ["₹0", r(mtd.ai), r(proj.ai), r(total.ai)], ads: ["₹0", r(mtd.ads), r(proj.ads), r(total.ads)], gst: ["₹0", r(mtd.gst), r(proj.gst), r(total.gst)],
      hosting: [r(prev.hosting), r(mtd.hosting), r(proj.hosting), r(total.hosting)], profit: [r(prev.profit), r(mtd.profit), r(proj.profit), r(total.profit)] };
    const diffs = [];
    for (const k in want) for (let i = 0; i < 4; i++) if ((pnl.out[k] || [])[i] !== want[k][i]) diffs.push({ line: k, col: i, got: (pnl.out[k] || [])[i], want: want[k][i] });
    check(diffs.length === 0, `Money P&L: AI, Meta ads, 18% GST only on the "before GST" ad cost, hosting (last month's when higher), operating profit, for last month / month to date / at this pace (x${f.toFixed(3)}) / total`, { diffs, heads: pnl.heads });
    check(pnl.kpis["profit-today"] === r(today$) && pnl.kpis["profit-month"] === r(mtd.profit) && pnl.kpis.pace === r(proj.profit) && pnl.kpis["revenue-month"] === "₹0",
      "Money tiles: profit today (today's AI+ads+GST + one day's share of the month's bills), this month, at this pace, revenue", { kpis: pnl.kpis, want: [r(today$), r(mtd.profit), r(proj.profit)] });
    const rangeCosts = await kpi(adm, "money", "costs");
    check(rangeCosts === "₹2,500", "Money: costs in the 7-day range exclude last month's bill (500+1000+800+200)", rangeCosts);
    // Remove what was added.
    for (let i = 0; i < costs.length; i++) {
      const b = await adm.$("[data-cost-delete]");
      if (!b) break;
      await b.click();
      ready = await statsReady(adm, ready).catch(() => ready);
    }

    // ── Approvals and Deploys by address, Content ──
    for (const h of ["approvals", "deploys"]) {
      await adm.goto(BASE + "admin.html#" + h, { waitUntil: "load" });
      await adm.reload({ waitUntil: "load" });
      await adm.waitForFunction((v) => { const e = document.getElementById("view-" + v); return e && !e.hidden && e.innerText.length > 50; }, { timeout: 30000 }, h);
      const s = await adm.evaluate((v) => ({ sel: document.querySelector('#admTabs [aria-selected="true"]').dataset.view, controls: document.getElementById("admControls").hidden, len: document.getElementById("view-" + v).innerText.length }), h);
      check(s.sel === h && s.controls, `#${h} opens its tab, no dates`, s);
    }
    await adm.click("#tab-content");
    await adm.waitForFunction(() => document.getElementById("view-content").innerText.length > 100, { timeout: 30000 });
    check(true, "Content tab renders");

    // ── Every tab: 1280 and 360, light and dark; "Show as a table" ──
    const results = [];
    for (const theme of ["light", "dark"]) {
      await adm.evaluate((t) => localStorage.setItem("sat-prep-settings", JSON.stringify({ theme: t })), theme);
      for (const [w, h] of [[1280, 800], [360, 740]]) {
        await adm.setViewport({ width: w, height: h });
        await adm.evaluate(() => sessionStorage.removeItem("examstdy.admin.view"));
        await adm.goto(BASE + "admin.html", { waitUntil: "load" });
        await statsReady(adm, 0);
        const th = await adm.evaluate(() => document.documentElement.dataset.theme);
        for (const v of VIEWS) {
          await adm.click("#tab-" + v).catch(async () => adm.evaluate((x) => document.getElementById("tab-" + x).click(), v));
          await adm.waitForFunction((x) => !document.getElementById("view-" + x).hidden && document.getElementById("view-" + x).innerText.length > 30, { timeout: 20000 }, v).catch(() => {});
          await sleep(250);
          // open every "Show as a table"
          const det = await adm.evaluate((x) => { const ds = [...document.querySelectorAll("#view-" + x + " details.adm-details")]; ds.forEach(d => { d.open = true; }); return ds.map(d => d.querySelectorAll("tbody tr").length || (d.querySelector(".adm-empty") ? "empty-state" : 0)); }, v);
          await sleep(100);
          const a = await audit(adm, v);
          const file = path.join(SHOTDIR, `${v}-${w}x${h}-${theme}.png`);
          await adm.screenshot({ path: file, fullPage: true });
          results.push({ v, w, theme, th, det, a });
          await adm.evaluate((x) => document.querySelectorAll("#view-" + x + " details.adm-details").forEach(d => { d.open = false; }), v);
        }
      }
    }
    const badLayout = results.filter(x => x.a.sw > x.a.cw || x.a.clipped.length || x.a.bad.length || x.a.empty || x.th !== x.theme || x.det.some(n => n === 0));
    check(badLayout.length === 0, "every tab x {1280, 360} x {light, dark}: renders, theme applied, no page sideways scroll, no clipped text, no NaN/undefined/null, every 'Show as a table' has rows",
      badLayout.map(x => ({ v: x.v, w: x.w, theme: x.theme, th: x.th, det: x.det, sw: x.a.sw, cw: x.a.cw, clipped: x.a.clipped.slice(0, 6), bad: x.a.bad })));
    info("screenshots: " + SHOTDIR);
    check(cleanLog(alog).length === 0, "dashboard: no console errors, failed requests or CSP violations across the whole run", cleanLog(alog).slice(0, 10));
  } finally {
    await browser.close();
    server.close();
  }
  process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
