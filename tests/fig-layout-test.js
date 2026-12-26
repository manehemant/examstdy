#!/usr/bin/env node
// Figures in the quiz: one of each kind at 360/1280, light/dark, M/L text: overflow,
// accessible name + data table, SVG text contrast, table scroll region; screenshots.
//   node tests/fig-layout-test.js
const L = require("./lib");
const { check, info, sleep, BASE } = L;
const KINDS = [["math", "geo"], ["math", "xy-line"], ["math", "xy-quad"], ["math", "scatter"], ["math", "bar"], ["math", "hist"], ["math", "table"], ["reading", "table"], ["reading", "bar"], ["reading", "line"]];
(async () => {
  const issues = [];
  for (const [vp, theme, fs] of [[[360, 640], "light", "m"], [[360, 640], "dark", "l"], [[1280, 800], "dark", "m"], [[1280, 800], "light", "l"]]) {
    const tag = `${theme}-${fs}-${vp[0]}`;
    const { browser } = await L.launch();
    const page = await browser.newPage();
    await page.setViewport({ width: vp[0], height: vp[1], isMobile: vp[0] < 800, hasTouch: vp[0] < 800 });
    const log = L.instrument(page);
    await page.goto(BASE + "x", { waitUntil: "domcontentloaded" }).catch(() => {});
    await page.evaluate((theme, fs) => { localStorage.clear(); localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true })); localStorage.setItem("sat-prep-settings", JSON.stringify({ theme, fontSize: fs })); }, theme, fs);
    await page.goto(BASE, { waitUntil: "networkidle0" });
    await page.click(".section-card[data-section=math]"); await L.waitScreen(page, "quiz", 60000);
    await page.evaluate(() => loadSections(["reading", "writing"]));
    for (const [sec, kind] of KINDS) {
      const ok = await page.evaluate((sec, kind) => {
        const want = (q) => q.fig && (kind === "xy-line" ? q.fig.type === "xy" && q.fig.curves.some(c => c.k === "line") : kind === "xy-quad" ? q.fig.type === "xy" && q.fig.curves.some(c => c.k === "quad") : q.fig.type === kind);
        const pool = sectionData[sec].questions.filter(want);
        if (!pool.length) return false;
        // the widest table / longest labels make the hardest case
        const q = pool.slice().sort((a, b) => JSON.stringify(b.fig).length - JSON.stringify(a.fig).length)[0];
        currentQuestions[0] = { ...q }; qStates[0] = newQState(q); currentIndex = 0; renderQuestion(); window.scrollTo(0, 0);
        return true;
      }, sec, kind);
      if (!ok) { info(`${tag}: no ${sec} ${kind} figure`); continue; }
      await sleep(250);
      const a = await page.evaluate(() => {
        const box = document.getElementById("figureBox");
        const svg = box.querySelector("svg"); const tbl = box.querySelector("table:not(.fig-sr-table)");
        const sr = box.querySelector(".fig-sr-table, .sr-only table");
        const vw = document.documentElement.clientWidth;
        const br = box.getBoundingClientRect();
        // svg text contrast against the card background
        const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return p; };
        const lum = (p) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(p[0]) + 0.7152 * f(p[1]) + 0.0722 * f(p[2]); };
        let bgEl = box; let bg = null; while (bgEl) { const c = parse(getComputedStyle(bgEl).backgroundColor); if (c && (c.length < 4 || c[3] > 0.5)) { bg = c; break; } bgEl = bgEl.parentElement; }
        let worst = 99, smallest = 99;
        for (const t of box.querySelectorAll("svg text")) {
          const c = parse(getComputedStyle(t).fill); if (!c || !bg) continue;
          const r = (Math.max(lum(c), lum(bg)) + 0.05) / (Math.min(lum(c), lum(bg)) + 0.05); worst = Math.min(worst, r);
          const h = t.getBoundingClientRect().height; if (h) smallest = Math.min(smallest, h);
        }
        const lines = [...box.querySelectorAll("svg line, svg path, svg polyline, svg circle, svg polygon")].map(e => parse(getComputedStyle(e).stroke)).filter(Boolean).filter(c => c.length < 4 || c[3] > 0);
        const strokeMin = lines.length && bg ? Math.min(...lines.map(c => (Math.max(lum(c), lum(bg)) + 0.05) / (Math.min(lum(c), lum(bg)) + 0.05))) : null;
        return { type: svg ? "svg" : tbl ? "table" : "?", name: svg ? svg.getAttribute("aria-label") : (box.querySelector("[role=region]") || {}).getAttribute && box.querySelector("[role=region]").getAttribute("aria-label"),
          srRows: sr ? sr.querySelectorAll("tr").length : null, overflow: br.right > vw + 1 || br.left < -1, boxW: Math.round(br.width), vw,
          tableScroll: tbl ? { sw: tbl.parentElement.scrollWidth, cw: tbl.parentElement.clientWidth, focusable: tbl.parentElement.tabIndex === 0 } : null,
          svgTextContrast: worst === 99 ? null : Math.round(worst * 100) / 100, smallestTextPx: smallest === 99 ? null : Math.round(smallest * 10) / 10, strokeContrastMin: strokeMin && Math.round(strokeMin * 100) / 100,
          docOverflow: document.documentElement.scrollWidth > vw };
      });
      await L.shot(page, `p2c-fig-${tag}-${sec}-${kind}`, false);
      const bad = [];
      if (a.overflow || a.docOverflow) bad.push("overflow");
      if (!a.name || a.name.length < 10) bad.push("no accessible name");
      if (a.type === "svg" && kind !== "geo" && !(a.srRows > 1)) bad.push("no data table for screen readers");
      if (a.svgTextContrast !== null && a.svgTextContrast < 4.5) bad.push("svg text contrast " + a.svgTextContrast);
      if (a.smallestTextPx !== null && a.smallestTextPx < 9) bad.push("tiny svg text " + a.smallestTextPx + "px");
      if (a.tableScroll && a.tableScroll.sw > a.tableScroll.cw && !a.tableScroll.focusable) bad.push("table scrolls but isn't keyboard-focusable");
      info(`${tag} ${sec} ${kind}: ${JSON.stringify(a).slice(0, 300)}`);
      if (bad.length) issues.push(`${tag} ${sec} ${kind}: ${bad.join(", ")}`);
    }
    check(log.errors.length === 0, `${tag}: no page errors`, log.errors);
    await browser.close();
  }
  check(issues.length === 0, "figures: no overflow, accessible names + data tables, readable text", issues);
  process.exit(L.summary() ? 1 : 0);
})();
