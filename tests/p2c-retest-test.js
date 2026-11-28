#!/usr/bin/env node
/*
 * Phase 2C fix round: the progress chart with old (fraction-right) and new
 * (IRT) days, and the practice-estimate cap as the student sees it.
 *
 *   chart: 14 days mixing old-only, new-only and both-kinds days, plus an old
 *          and a new full test, at 360x640 / 430x900 / 1280x800, light and dark,
 *          M and L text. Checks: hollow vs filled counts per section, trend line
 *          only through new points, legend shown (and hidden with no old data),
 *          hollow markers have a text alternative and ≥ 3:1 contrast against
 *          the card, chart has an accessible name, no horizontal overflow,
 *          legend not clipped. Screenshots p2c-chart-*.
 *   cap:   SAT, Math: 10/10 easy shows the "try harder questions" note and a
 *          lower score than uncapped; 10/10 hard: no note; then, in the same
 *          session, a hard set after the easy one never lowers the estimate;
 *          a set with misses: no note. Screenshots p2c-cap-*.
 *
 *   dblbar: double click / double tap on the floating Submit bar must not skip the feedback.
 *
 * Usage: node tests/p2c-retest-test.js [chart|cap|dblbar]   (BASE_URL to test another server)
 */
const L = require("./lib");
const { check, info } = L;
const BASE = L.BASE;

async function fresh(opts = {}) {
  const { browser } = await L.launch();
  const page = await browser.newPage();
  await page.setViewport(opts.viewport || { width: 1280, height: 800 });
  const log = L.instrument(page);
  await page.goto(BASE + "probe-404", { waitUntil: "domcontentloaded" }).catch(() => {});
  await page.evaluate((o) => {
    localStorage.clear();
    localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true, test: o.test || "sat" }));
    localStorage.setItem("sat-prep-settings", JSON.stringify({ theme: o.theme || "light", fontSize: o.fontSize || "m" }));
    for (const [k, v] of Object.entries(o.extra || {})) localStorage.setItem(k, v);
  }, opts);
  log.console.length = 0; log.failed.length = 0; log.errors.length = 0;
  await page.goto(BASE, { waitUntil: "networkidle0" });
  return { browser, page, log };
}
const realErrors = (log) => log.errors.concat(log.console.filter(c => /^error/.test(c) && !/404|favicon/.test(c)));
const day = (n) => { const x = new Date(); x.setDate(x.getDate() + n); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };

const scen = {};

scen.chart = async () => {
  // Days −13…−6: old only (math and/or rw); −5: both kinds; −4…0: new only (some gaps).
  const scores = {};
  for (let n = -13; n <= -6; n++) scores[day(n)] = { reading: n === -13 ? [0.5] : [], writing: [], math: n % 2 ? [0.6 + (n + 13) * 0.05] : [], rw: n % 3 ? [0.55 + (n + 13) * 0.04] : [] };
  scores[day(-5)] = { reading: [], writing: [], math: [1], rw: [0.9], irt: { rw: [0.58], math: [0.6] } };
  for (const n of [-4, -2, -1, 0]) scores[day(n)] = { reading: [], writing: [], math: [], irt: { rw: n === -2 ? [] : [0.55 + n * -0.01], math: [0.6 + (n + 4) * 0.02] } };
  // Expected per section (new wins on a both-kinds day).
  const exp = { rw: { old: 0, now: 0 }, math: { old: 0, now: 0 } };
  for (const rec of Object.values(scores)) {
    const nowRw = rec.irt && rec.irt.rw.length, nowM = rec.irt && rec.irt.math.length;
    if (nowRw) exp.rw.now++; else if ((rec.rw || []).length || (rec.reading || []).length || (rec.writing || []).length) exp.rw.old++;
    if (nowM) exp.math.now++; else if ((rec.math || []).length) exp.math.old++;
  }
  const oldTest = { v: 1, id: 7, date: day(-8), completedAt: 1, test: "sat", sections: { rw: { correct: 40, total: 54, route: "harder" }, math: { correct: 30, total: 44, route: "harder" } }, modules: [] };
  const extra = { "sat-prep-scores": JSON.stringify(scores), "sat-prep-tests": JSON.stringify([oldTest]) };

  for (const [vp, theme, fs] of [[[360, 640], "light", "m"], [[360, 640], "dark", "l"], [[430, 900], "dark", "m"], [[1280, 800], "light", "m"], [[1280, 800], "dark", "l"]]) {
    const tag = `${vp[0]}-${theme}-${fs}`;
    const { browser, page, log } = await fresh({ viewport: { width: vp[0], height: vp[1] }, theme, fontSize: fs, extra });
    await page.$eval("#progressChart", el => el.scrollIntoView({ block: "center" }));
    await L.sleep(300);
    const c = await page.evaluate(() => {
      const svg = document.getElementById("progressSvg");
      // Phase 4: series colours are theme tokens (--chart-rw / --chart-math), so a
      // series is found by its class (chart-rw / chart-math), and its contrast is
      // measured from the colour actually drawn.
      const pink = "chart-rw", green = "chart-math";
      const pts = (cls, series) => [...svg.querySelectorAll("circle." + cls + "." + series)];
      const lines = [...svg.querySelectorAll("path:not(.chart-test)")].map(p => ({ col: p.classList.contains("chart-rw") ? "chart-rw" : p.classList.contains("chart-math") ? "chart-math" : null, n: p.getAttribute("d").split(/[ML]/).filter(Boolean).length }));
      const drawn = (series) => { const e = svg.querySelector(".chart-dot-old." + series) || svg.querySelector(".chart-dot." + series); return e ? getComputedStyle(e)[e.classList.contains("chart-dot-old") ? "stroke" : "fill"] : null; };
      const hollow = [...svg.querySelectorAll("circle.chart-dot-old")];
      // Effective background colour behind the chart.
      const bgOf = (el) => { while (el) { const b = getComputedStyle(el).backgroundColor; if (b && !/rgba\(0, 0, 0, 0\)|transparent/.test(b)) return b; el = el.parentElement; } return "rgb(255, 255, 255)"; };
      const legend = document.getElementById("legendOld");
      const lr = legend.getBoundingClientRect(), card = document.getElementById("progressChart").getBoundingClientRect();
      const hr = legend.querySelector(".legend-hollow");
      return {
        rwNew: pts("chart-dot", pink).length, mathNew: pts("chart-dot", green).length,
        rwOld: pts("chart-dot-old", pink).length, mathOld: pts("chart-dot-old", green).length,
        lines,
        hollowTitled: hollow.every(h => /Old scoring/.test((h.querySelector("title") || {}).textContent || "")),
        hollowFillOpacity: [...new Set(hollow.map(h => h.getAttribute("fill-opacity")))],
        hollowStroke: [...new Set(hollow.map(h => h.getAttribute("stroke") + "/" + h.getAttribute("stroke-width")))],
        hollowR: [...new Set(hollow.map(h => h.getAttribute("r")))],
        newTitled: [...svg.querySelectorAll("circle.chart-dot")].filter(h => h.querySelector("title")).length,
        oldDiamonds: svg.querySelectorAll(".chart-test-old").length,
        diamondsTitled: [...svg.querySelectorAll(".chart-test")].every(d => d.querySelector("title")),
        bg: bgOf(document.getElementById("progressSvg")),
        legendShown: !legend.hidden && lr.height > 0, legendText: legend.textContent.trim(),
        legendInside: lr.left >= card.left - 1 && lr.right <= card.right + 1,
        legendHollowBorder: hr ? getComputedStyle(hr).borderTopColor : null,
        svgRole: svg.getAttribute("role"), svgLabel: svg.getAttribute("aria-label") || svg.getAttribute("aria-labelledby") || (svg.querySelector(":scope > title") || {}).textContent || null,
        svgW: svg.getBoundingClientRect().width,
        rwColor: drawn("chart-rw"), mathColor: drawn("chart-math"),
        scrollW: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth,
      };
    });
    info(tag + " " + JSON.stringify(c));
    check(c.rwNew === exp.rw.now && c.mathNew === exp.math.now && c.rwOld === exp.rw.old && c.mathOld === exp.math.old,
      `${tag}: filled = IRT days, hollow = old-only days per section (a day with both shows the new one)`, { got: [c.rwNew, c.mathNew, c.rwOld, c.mathOld], exp });
    check(c.lines.length === 2 && c.lines.find(l => l.col === "chart-rw").n === exp.rw.now && c.lines.find(l => l.col === "chart-math").n === exp.math.now,
      `${tag}: trend lines go through the new points only`, c.lines);
    check(c.hollowTitled && c.hollowFillOpacity.join() === "0", `${tag}: hollow markers are unfilled and each has an "Old scoring" title`, c);
    check(c.oldDiamonds === 2 && c.diamondsTitled, `${tag}: the old full test is a hollow diamond per section, with a title`, c.oldDiamonds);
    check(c.legendShown && /Old scoring/.test(c.legendText) && c.legendInside, `${tag}: legend shows the old-scoring entry, inside the card`, [c.legendText, c.legendInside]);
    check(c.scrollW <= c.vw, `${tag}: no horizontal overflow`, [c.scrollW, c.vw]);
    // Contrast of the hollow strokes (non-text graphic, WCAG 1.4.11: 3:1).
    const contrast = await page.evaluate((bg, rw, math) => {
      const rgb = (s) => { const m = s.match(/[\d.]+/g).map(Number); return m.slice(0, 3); };
      const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return Math.round((x + 0.05) / (y + 0.05) * 100) / 100; };
      return { pink: ratio(rgb(rw), rgb(bg)), green: ratio(rgb(math), rgb(bg)) };
    }, c.bg, c.rwColor, c.mathColor);
    info(`${tag}: stroke contrast against ${c.bg}: pink ${contrast.pink}, green ${contrast.green}`);
    check(contrast.pink >= 3 && contrast.green >= 3, `${tag}: hollow marker strokes have ≥ 3:1 contrast with the chart background`, contrast);
    if (tag === "360-light-m") {
      check(!!(c.svgRole === "img" && c.svgLabel) || !!c.svgLabel, "chart SVG has an accessible name or text alternative", { role: c.svgRole, label: c.svgLabel });
      info("filled (new) points with a title: " + c.newTitled);
    }
    const el = await page.$("#progressChart");
    await el.screenshot({ path: L.SHOTS + `/p2c-chart-${tag}.png` });
    check(realErrors(log).length === 0, `${tag}: no page errors`, realErrors(log));
    await browser.close();
  }

  // No old data at all: the legend entry stays hidden, every dot filled.
  const onlyNew = {};
  for (const n of [-2, -1, 0]) onlyNew[day(n)] = { reading: [], writing: [], math: [], irt: { rw: [0.5], math: [0.6] } };
  const { browser, page, log } = await fresh({ extra: { "sat-prep-scores": JSON.stringify(onlyNew) } });
  const r = await page.evaluate(() => ({ legend: document.getElementById("legendOld").hidden, old: document.querySelectorAll("#progressSvg .chart-dot-old, #progressSvg .chart-test-old").length, filled: document.querySelectorAll("#progressSvg circle.chart-dot").length }));
  check(r.legend && r.old === 0 && r.filled === 6, "new-only history: no old-scoring legend, no hollow markers", r);
  // Malformed irt fields don't break the page.
  await page.evaluate((d) => localStorage.setItem("sat-prep-scores", JSON.stringify({ [d]: { math: [0.5], irt: { rw: "x", math: [2, -1, "a", null, 0.4] } }, "2026-01-01": { irt: [] } })), day(0));
  await page.reload({ waitUntil: "networkidle0" });
  const r2 = await page.evaluate(() => ({ filled: document.querySelectorAll("#progressSvg circle.chart-dot").length, hollow: document.querySelectorAll("#progressSvg circle.chart-dot-old").length, landing: !document.getElementById("landing").hidden, plan: (document.getElementById("planLevel") || document.body).textContent.slice(0, 80) }));
  check(r2.landing && r2.filled === 1 && realErrors(log).length === 0, "malformed irt values are dropped (only 0.4 kept) and the page loads without errors", { r2, errs: realErrors(log) });
  await browser.close();
};

scen.cap = async () => {
  const runSet = async (page, diff, rights) => {
    await page.evaluate((d) => savePractice("math", { topics: [], difficulty: d, length: 10 }), diff);
    await page.click(".section-card[data-section=math]");
    await L.waitScreen(page, "quiz", 60000);
    for (let i = 0; i < 10; i++) { await L.answer(page, rights[i]); await L.next(page); }
    await L.waitScreen(page, "results");
    return page.evaluate(() => ({
      score: +document.getElementById("psatTotal").textContent, band: document.getElementById("psatMathRange").textContent,
      note: document.getElementById("psatRangeNote").textContent,
      raw: IRT.estimate(sessionStats.responses.math, TESTS.sat).score,
      capped: IRT.practiceEstimate(sessionStats.responses.math, TESTS.sat).capped,
      n: sessionStats.responses.math.length,
    }));
  };
  const back = async (page) => { await page.click("#menuBtn").catch(() => {}); await L.waitScreen(page, "landing").catch(() => {}); };
  const all = Array(10).fill(true);
  // Easy 10/10, then hard 10/10 in the same session.
  {
    const { browser, page, log } = await fresh({ viewport: { width: 390, height: 844 } });
    const a = await runSet(page, "easy", all);
    info("10/10 easy: " + JSON.stringify(a));
    check(a.capped === "high" && /try harder questions/.test(a.note), "10/10 easy: the cap applies and the note says so", a);
    // A saved "easy" set runs at medium since the difficulty floor (owner, 2026-11-20), so the capped score is higher than the old 500s.
    check(a.score < a.raw && a.score >= 500 && a.score <= 750, "10/10 on a saved easy set (medium questions now): shown score is below the uncapped estimate, 500–750", a);
    const [lo, hi] = a.band.split("–").map(Number);
    check(lo <= a.score && hi > a.score, "10/10 easy: the range still shows the upside", a.band);
    await page.$eval("#psatBlock", el => el.scrollIntoView({ block: "center" }));
    await L.shot(page, "p2c-cap-easy-390", false);
    const ov = await L.overflowReport(page);
    check(ov.scrollWidth <= ov.vw && ov.offenders.length === 0, "results with the cap note: no horizontal overflow at 390", ov.offenders);
    await back(page);
    const b = await runSet(page, "hard", all);
    info("then 10/10 hard (same session, 20 answers): " + JSON.stringify(b));
    check(b.n === 20 && b.score >= a.score, "a hard set after the easy one never lowers the session estimate", [a.score, b.score]);
    check(!/try harder questions/.test(b.note), "after 20/20 including hard questions: no 'try harder' note", b.note);
    check(realErrors(log).length === 0, "cap: no page errors", realErrors(log));
    await browser.close();
  }
  // Hard 10/10 alone; mixed with misses.
  {
    const { browser, page, log } = await fresh({ viewport: { width: 1280, height: 800 }, theme: "dark" });
    const h = await runSet(page, "hard", all);
    info("10/10 hard: " + JSON.stringify(h));
    check(h.capped === null && !/try harder/.test(h.note), "10/10 hard: not capped, no note", h);
    await page.$eval("#psatBlock", el => el.scrollIntoView({ block: "center" }));
    await L.shot(page, "p2c-cap-hard-1280-dark", false);
    check(realErrors(log).length === 0, "hard: no page errors", realErrors(log));
    await browser.close();
  }
  {
    const { browser, page, log } = await fresh({ viewport: { width: 360, height: 640 } });
    const m = await runSet(page, "mixed", [true, false, true, true, false, true, false, true, true, false]);
    info("6/10 mixed: " + JSON.stringify(m));
    check(!/try harder/.test(m.note), "6/10 mixed: no 'try harder' note", m);
    check(realErrors(log).length === 0, "mixed: no page errors", realErrors(log));
    await browser.close();
  }
};

// Double-click / double-tap on the floating bar: the first click submits; the second must not
// skip the feedback (the real Next button ignores the second click of a double-click).
scen.dblbar = async () => {
  for (const [vp, how] of [[[360, 640], "mouse"], [[390, 844], "mouse"], [[360, 640], "touch"]]) {
    const tag = `${vp[0]}x${vp[1]}-${how}`;
    const { browser, page, log } = await fresh({ viewport: { width: vp[0], height: vp[1], hasTouch: how === "touch", isMobile: how === "touch" } });
    await page.click(".section-card[data-section=rw]");
    await L.waitScreen(page, "quiz", 60000);
    let tried = 0, results = [];
    for (let q = 0; q < 10 && tried < 3; q++) {
      // pick a choice with the real UI, then check whether the bar is up (Submit row off-screen)
      const { correct } = await page.evaluate(() => ({ correct: currentQuestions[currentIndex].correct }));
      await page.evaluate(() => scrollTo(0, 0)); await L.sleep(100);
      const opt = (await page.$$("#options .option"))[correct];
      await opt.evaluate(el => el.scrollIntoView({ block: "nearest" }));
      await opt.click();
      await L.sleep(250);
      const barUp = await page.evaluate(() => !(document.getElementById("floatDock") || document.getElementById("floatAction")).hidden);
      if (!barUp) { await page.evaluate(() => { document.getElementById("submitBtn").click(); }); await L.sleep(100); await page.evaluate(() => nextQuestion()); await L.sleep(150); continue; }
      tried++;
      const before = await page.evaluate(() => ({ idx: currentIndex, n: answerHistory.length }));
      const box = await (await page.$("#floatAction")).boundingBox();
      const x = box.x + box.width / 2, y = box.y + box.height / 2;
      if (how === "touch") { await page.touchscreen.tap(x, y); await L.sleep(60); await page.touchscreen.tap(x, y); }
      else { await page.mouse.click(x, y, { clickCount: 1 }); await page.mouse.click(x, y, { clickCount: 2 }); }
      await L.sleep(300);
      const after = await page.evaluate(() => ({ idx: currentIndex, n: answerHistory.length, feedback: !document.getElementById("feedback").hidden, label: document.getElementById("floatAction").textContent, bar: !(document.getElementById("floatDock") || document.getElementById("floatAction")).hidden }));
      results.push({ before, after });
      const ok = after.idx === before.idx && after.n === before.n + 1 && after.feedback;
      check(ok, `${tag}: double ${how === "touch" ? "tap" : "click"} on the floating Submit records one answer and stays on the feedback`, { before, after });
      if (!ok) await L.shot(page, `p2c-dblbar-${tag}`, false);
      // move on
      if (after.idx === before.idx) { await page.evaluate(() => nextQuestion()); await L.sleep(150); }
    }
    if (!tried) info(`${tag}: the bar never showed on the first 10 questions`);
    check(realErrors(log).length === 0, `${tag}: no page errors`, realErrors(log));
    await browser.close();
  }
};

(async () => {
  const which = process.argv[2] ? [process.argv[2]] : Object.keys(scen);
  for (const k of which) {
    console.log("\n== " + k + " ==");
    try { await scen[k](); } catch (e) { check(false, k + " crashed", String(e && e.stack || e).slice(0, 400)); }
  }
  process.exit(L.summary() ? 1 : 0);
})();
