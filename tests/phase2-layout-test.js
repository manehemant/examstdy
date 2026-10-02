#!/usr/bin/env node
/*
 * Phase 2A UI layout: practice dialog, tools row, navigator, eliminator, calculator
 * and reference panels, results flag; light/dark; S/M/L; 360/430/1280.
 * Checks overflow, tap targets, WCAG AA contrast and where Submit sits at 360x640.
 *   node tests/phase2-layout-test.js
 * Desmos is blocked here (deterministic); live Desmos is covered in phase2-extra-test.js.
 */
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

async function audit(page, tag, name, results) {
  await sleep(300);
  const o = await L.overflowReport(page);
  const c = await contrastIssues(page);
  await L.shot(page, `p2layout-${tag}-${name}`, false);
  results.push({ tag, name, o, c });
  if (o.scrollWidth > o.vw || o.offenders.length) check(false, `${tag} ${name}: no horizontal overflow`, o.offenders.slice(0, 5));
}

(async () => {
  const { browser } = await L.launch();
  const results = [];
  const fold = [];
  const combos = [];
  for (const vp of [[360, 640], [430, 900], [1280, 800]]) for (const theme of ["light", "dark"]) combos.push([vp, theme, "m"]);
  combos.push([[360, 640], "light", "l"], [[360, 640], "dark", "l"], [[360, 640], "light", "s"], [[1280, 800], "dark", "l"]);
  for (const [vp, theme, fs] of combos) {
    const tag = `${theme}-${fs}-${vp[0]}x${vp[1]}`;
    const page = await browser.newPage();
    await page.setViewport({ width: vp[0], height: vp[1], isMobile: vp[0] < 800, hasTouch: vp[0] < 800 });
    const log = L.instrument(page);
    await page.setRequestInterception(true);
    page.on("request", r => (r.url().includes("desmos.com") ? r.abort() : r.continue()));
    await page.goto(BASE + "probe-x", { waitUntil: "domcontentloaded" }).catch(() => {});
    await page.evaluate((theme, fs) => { localStorage.clear(); localStorage.setItem("sat-prep-settings", JSON.stringify({ theme, fontSize: fs })); localStorage.setItem("sat-prep-profile", JSON.stringify({ test: "sat", targetScore: 1400, testDate: "2026-12-05", onboarded: true })); }, theme, fs);
    await page.goto(BASE, { waitUntil: "networkidle0" });
    await audit(page, tag, "landing", results);
    // practice dialog (Math: 13 topics)
    await page.click('[data-options-for="math"]');
    await page.waitForFunction(() => /match/.test(document.getElementById("practiceAvail").textContent), { timeout: 20000 }).catch(() => {});
    const dlg = await page.evaluate(() => { const d = document.getElementById("practiceDialog"); const r = d.getBoundingClientRect(); const s = document.getElementById("practiceStart").getBoundingClientRect(); return { top: r.top, bottom: r.bottom, vh: innerHeight, scrollable: d.scrollHeight > d.clientHeight || getComputedStyle(d).overflowY, startBottom: s.bottom }; });
    if (dlg.top < -1 || dlg.bottom > dlg.vh + 1) check(false, `${tag}: practice dialog within viewport`, dlg);
    await audit(page, tag, "practice-dialog", results);
    // scroll dialog to bottom: can Start be reached?
    await page.evaluate(() => { const d = document.getElementById("practiceDialog"); d.scrollTop = d.scrollHeight; });
    const startVisible = await page.evaluate(() => { const s = document.getElementById("practiceStart").getBoundingClientRect(); return s.bottom <= innerHeight && s.top >= 0; });
    check(startVisible, `${tag}: practice Start reachable`, dlg);
    await page.keyboard.press("Escape");
    // math quiz: tools row, fold position
    await page.click(".section-card[data-section=math]");
    await L.waitScreen(page, "quiz");
    await L.choiceFirst(page); // measure a choice question (Phase 2B sets also have typed answers)
    const f = await page.evaluate(() => { const s = document.getElementById("submitBtn").getBoundingClientRect(); const o = [...document.querySelectorAll(".option")].map(x => x.getBoundingClientRect().bottom); return { submitTop: Math.round(s.top), submitBottom: Math.round(s.bottom), lastOptionBottom: Math.round(Math.max(...o)), vh: innerHeight, q: currentQuestions[0].question.slice(0, 40) }; });
    fold.push({ tag, kind: "math", ...f });
    await audit(page, tag, "quiz-math", results);
    await page.click("#strikeModeBtn");
    await page.keyboard.press("f");
    await page.click("#navToggle");
    await audit(page, tag, "quiz-nav-strike", results);
    await page.click("#navToggle");
    // strike two options + select one
    await page.evaluate(() => { toggleStrike(0); toggleStrike(1); selectOption(2); });
    await audit(page, tag, "quiz-struck", results);
    // calculator (blocked) and reference
    await page.click("#calcBtn");
    await page.waitForFunction(() => document.getElementById("calcStatus").classList.contains("error"), { timeout: 25000 }).catch(() => {});
    await audit(page, tag, "calc-blocked", results);
    await page.click("#calcClose");
    await page.click("#refBtn");
    await audit(page, tag, "reference", results);
    const refFit = await page.evaluate(() => { const p = document.getElementById("refPanel"); const r = p.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), left: Math.round(r.left), vw: innerWidth, vh: innerHeight, scroll: p.scrollHeight > p.clientHeight || p.querySelector(".ref-body").scrollHeight > p.querySelector(".ref-body").clientHeight }; });
    info(`${tag} reference panel ${JSON.stringify(refFit)}`);
    await page.keyboard.press("Escape");
    check(await page.evaluate(() => document.getElementById("refPanel").hidden && !document.getElementById("quiz").hidden), `${tag}: Esc closes reference, stays in quiz`);
    // reading fold
    page._dialogAction = "accept";
    await page.click("#backBtn");
    await L.waitScreen(page, "landing");
    await page.click(".section-card[data-section=rw]");
    await L.waitScreen(page, "quiz");
    const fr = await page.evaluate(() => { const s = document.getElementById("submitBtn").getBoundingClientRect(); return { submitTop: Math.round(s.top), submitBottom: Math.round(s.bottom), vh: innerHeight, passageLen: (currentQuestions[0].passage || "").length }; });
    fold.push({ tag, kind: "reading", ...fr });
    // finish a set with a flag for the results screen
    await page.keyboard.press("f");
    for (let i = 0; i < 10; i++) { await L.answer(page, i % 3 === 0); await L.next(page); }
    await L.waitScreen(page, "results");
    await page.evaluate(() => { document.querySelector(".review-details").open = true; });
    await audit(page, tag, "results", results);
    check(log.errors.length === 0, `${tag}: no page errors`, log.errors);
    await page.close();
  }
  // Summaries
  const small = new Map(), contrast = new Map();
  for (const r of results) {
    if (!r.tag.includes("1280")) for (const s of r.o.smallTargets) { const k = s.replace(/ \d+x\d+.*$/, ""); if (!small.has(k)) small.set(k, `${s} @${r.tag}/${r.name}`); }
    for (const c of r.c) { const k = r.tag.split("-")[0] + " " + c.split(" '")[0]; if (!contrast.has(k)) contrast.set(k, `${c} @${r.tag}/${r.name}`); }
  }
  console.log("\nTap targets < 44px (phones):"); for (const v of small.values()) console.log("   " + v);
  console.log("\nContrast below AA:"); for (const v of contrast.values()) console.log("   " + v);
  console.log("\nSubmit position on first question:");
  for (const f of fold) console.log(`   ${f.tag} ${f.kind}: submit ${f.submitTop}-${f.submitBottom} of viewport ${f.vh}${f.submitBottom > f.vh ? "  BELOW FOLD" : ""}${f.passageLen !== undefined ? " passage " + f.passageLen : ""}`);
  check(small.size === 0, "all new controls ≥ 44px on phones", [...small.values()]);
  check(contrast.size === 0, "no AA contrast failures on new UI", [...contrast.values()]);
  await browser.close();
  process.exit(L.summary() ? 1 : 0);
})();
