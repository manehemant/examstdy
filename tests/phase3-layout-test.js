#!/usr/bin/env node
// Phase 3 UI layout: Today card, goal + badges dialogs, hint, wrong-choice notes, review.
// 360x640 and 1280x800, light and dark, M and L text. Overflow, tap targets, WCAG AA contrast.
//   node tests/phase3-layout-test.js
const L = require("./lib");
const { check, info, sleep, BASE } = L;
async function contrastIssues(page) {
  return page.evaluate(() => {
    const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
    const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const bgOf = (el) => {
      for (let e = el; e; e = e.parentElement) {
        const cs = getComputedStyle(e);
        if (cs.backgroundImage && cs.backgroundImage !== "none") return null;
        const c = parse(cs.backgroundColor);
        if (c && c.a > 0.5) return c;
      }
      return parse(getComputedStyle(document.documentElement).backgroundColor) || { r: 255, g: 255, b: 255, a: 1 };
    };
    const out = [];
    for (const el of document.querySelectorAll("body *")) {
      if (el.closest("[hidden]") || el.closest("dialog:not([open])") || el.closest(".calc-container")) continue;
      const own = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().replace(/[\p{Extended_Pictographic}️\s]/gu, ""));
      if (!own) continue;
      const r = el.getBoundingClientRect(); if (!r.width) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) continue;
      const fg = parse(cs.color), bg = bgOf(el);
      if (!fg || !bg) continue;
      const ratio = (Math.max(lum(fg), lum(bg)) + 0.05) / (Math.min(lum(fg), lum(bg)) + 0.05);
      const size = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight, 10) >= 700;
      const need = (size >= 24 || (bold && size >= 18.66)) ? 3 : 4.5;
      if (ratio < need) out.push(`${el.tagName.toLowerCase()}.${[...el.classList].join(".")}#${el.id} '${el.textContent.trim().slice(0, 25)}' ${ratio.toFixed(2)}`);
    }
    // SVG text/strokes in the reference sheet and chart
    for (const t of document.querySelectorAll("#refPanel:not([hidden]) svg text, #refPanel:not([hidden]) svg circle, #refPanel:not([hidden]) svg polygon")) {
      const cs = getComputedStyle(t); const col = parse(t.tagName === "text" ? cs.fill : cs.stroke); const bg = bgOf(t.closest("svg"));
      if (col && bg) { const r = (Math.max(lum(col), lum(bg)) + 0.05) / (Math.min(lum(col), lum(bg)) + 0.05); if (r < 3) { out.push(`ref svg ${t.tagName} ${r.toFixed(2)}`); break; } }
    }
    return out;
  });
}


(async () => {
  const { browser } = await L.launch();
  const issues = { overflow: [], small: [], contrast: new Map() };
  for (const [vp, theme, fs] of [[[360, 640], "light", "m"], [[360, 640], "dark", "m"], [[360, 640], "light", "l"], [[360, 640], "dark", "l"], [[1280, 800], "light", "m"], [[1280, 800], "dark", "m"]]) {
    const tag = `${theme}-${fs}-${vp[0]}`;
    const page = await browser.newPage();
    await page.setViewport({ width: vp[0], height: vp[1], isMobile: vp[0] < 800, hasTouch: vp[0] < 800 });
    const log = L.instrument(page);
    await page.goto(BASE + "p", { waitUntil: "domcontentloaded" }).catch(() => {});
    await page.evaluate((theme, fs) => { localStorage.clear(); localStorage.setItem("sat-prep-settings", JSON.stringify({ theme, fontSize: fs })); localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true, test: "sat", targetScore: 1300, testDate: "2026-12-05" })); }, theme, fs);
    await page.goto(BASE, { waitUntil: "networkidle0" });
    const audit = async (name) => {
      await sleep(300);
      const o = await L.overflowReport(page);
      const c = await contrastIssues(page);
      await L.shot(page, `p3-layout-${tag}-${name}`, false);
      if (o.scrollWidth > o.vw || o.offenders.length) issues.overflow.push(`${tag} ${name}: ${o.offenders.slice(0, 3).join("; ")}`);
      if (vp[0] < 800) for (const s of o.smallTargets) issues.small.push(`${tag} ${name}: ${s}`);
      for (const x of c) { const k = theme + " " + x.split(" '")[0]; if (!issues.contrast.has(k)) issues.contrast.set(k, `${x} @${tag}/${name}`); }
    };
    await page.evaluate(() => document.getElementById("planTasks").scrollIntoView());
    await audit("today");
    await page.click("#goalEditPlan"); await audit("goal-dialog"); await page.keyboard.press("Escape");
    await page.click("#badgesBtn"); await audit("badges-dialog"); await page.keyboard.press("Escape");
    // a math set: hint, wrong answer with notes, toast
    await page.click(".section-card[data-section=math]"); await L.waitScreen(page, "quiz", 60000);
    await page.evaluate(() => { const j = currentQuestions.findIndex(q => !q._spr && q._why && q._why.some(Boolean)); if (j >= 0) goToQuestion(j); });
    await page.keyboard.press("h"); await audit("hint");
    await L.answer(page, false); await audit("feedback-notes");
    await L.next(page);
    for (let i = 1; i < 10; i++) { await L.answer(page, i % 2 === 0); await L.next(page); }
    await L.waitScreen(page, "results");
    await page.evaluate(() => { document.querySelector(".review-details").open = true; document.querySelectorAll(".review-inline-details").forEach(d => d.open = true); });
    await audit("results-review");
    await page.click("#menuBtn");
    await audit("landing-after-set");
    // R&W blank question: completed text
    await page.click(".section-card[data-section=rw]"); await L.waitScreen(page, "quiz", 60000);
    await page.evaluate(() => { const j = currentQuestions.findIndex(q => q.passage && q.passage.includes("______")); if (j >= 0) goToQuestion(j); });
    await L.answer(page, false); await audit("rw-completed-text");
    check(log.errors.length === 0, `${tag}: no page errors`, log.errors);
    await page.close();
  }
  check(issues.overflow.length === 0, "no horizontal overflow on Phase 3 screens", issues.overflow.slice(0, 5));
  check(issues.small.length === 0, "tap targets ≥ 44px on phones", [...new Set(issues.small.map(s => s.replace(/^[^:]+: /, "")))].slice(0, 8));
  check(issues.contrast.size === 0, "no WCAG AA contrast failures", [...issues.contrast.values()].slice(0, 10));
  await browser.close();
  process.exit(L.summary() ? 1 : 0);
})();
