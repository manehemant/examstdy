#!/usr/bin/env node
/*
 * Layout / theme / text-size checks on every screen, phone and desktop widths.
 * Saves screenshots to tests/screenshots/layout-<theme>-<size>-<w>x<h>-<screen>.png
 *   node tests/layout-test.js [--quick]
 */
const L = require("./lib");
const { check, info, sleep, BASE } = L;

const VIEWPORTS = [[360, 640], [375, 667], [390, 844], [412, 915], [430, 900], [1280, 800]];
const quick = process.argv.includes("--quick");

function seedData() {
  const d = (off) => { const x = new Date(); x.setDate(x.getDate() + off); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
  const history = {};
  for (let i = -13; i <= 0; i++) history[d(i)] = { reading: [400 + (i + 13) * 20], writing: [380 + (i + 13) * 15], math: [300 + (i + 13) * 25] };
  return {
    "sat-prep-history": JSON.stringify(history),
    "sat-prep-profile": JSON.stringify({ testDate: d(45), targetScore: 1180, onboarded: true }),
    "sat-prep-schema": "2",
  };
}

// Contrast of leaf text against the effective background.
async function contrastIssues(page) {
  return page.evaluate(() => {
    const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
    const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const bgOf = (el) => {
      for (let e = el; e; e = e.parentElement) {
        const cs = getComputedStyle(e);
        if (cs.backgroundImage && cs.backgroundImage !== "none") return null; // gradients: skip
        const c = parse(cs.backgroundColor);
        if (c && c.a > 0.5) return c;
      }
      return parse(getComputedStyle(document.documentElement).backgroundColor) || { r: 255, g: 255, b: 255, a: 1 };
    };
    const out = [];
    const els = document.querySelectorAll("body *");
    for (const el of els) {
      if (el.closest("[hidden]") || el.closest("dialog:not([open])")) continue;
      const own = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().replace(/[\p{Extended_Pictographic}️\s]/gu, ""));
      if (!own) continue;
      const r = el.getBoundingClientRect(); if (!r.width) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) continue;
      const fg = parse(cs.color), bg = bgOf(el);
      if (!fg || !bg) continue;
      const L1 = lum(fg), L2 = lum(bg);
      const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
      const size = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight, 10) >= 700;
      const need = (size >= 24 || (bold && size >= 18.66)) ? 3 : 4.5;
      if (ratio < need) out.push(`${el.tagName.toLowerCase()}.${[...el.classList].join(".")} '${el.textContent.trim().slice(0, 30)}' ${ratio.toFixed(2)} (${cs.color} on rgb(${bg.r},${bg.g},${bg.b}))`);
    }
    // SVG chart text
    for (const t of document.querySelectorAll("#progressSvg text")) {
      const fill = parse(getComputedStyle(t).fill); const bg = bgOf(t.closest("svg"));
      if (fill && bg) { const r = (Math.max(lum(fill), lum(bg)) + 0.05) / (Math.min(lum(fill), lum(bg)) + 0.05); if (r < 3) { out.push(`svg text '${t.textContent}' ${r.toFixed(2)}`); break; } }
    }
    return out;
  });
}

async function setupPage(browser, vp, theme, fontSize) {
  const page = await browser.newPage();
  await page.setViewport({ width: vp[0], height: vp[1], deviceScaleFactor: 1, isMobile: vp[0] < 800, hasTouch: vp[0] < 800 });
  const log = L.instrument(page);
  await page.goto(BASE + "x-origin-probe", { waitUntil: "domcontentloaded" }).catch(() => {});
  await page.evaluate((seed, theme, fontSize) => {
    localStorage.clear();
    for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, v);
    localStorage.setItem("sat-prep-settings", JSON.stringify({ theme, fontSize }));
  }, seedData(), theme, fontSize);
  log.console.length = 0; log.failed.length = 0;
  return { page, log };
}

async function audit(page, tag, screenName, results) {
  await sleep(350);
  const o = await L.overflowReport(page);
  const c = await contrastIssues(page);
  const file = await L.shot(page, `layout-${tag}-${screenName}`);
  const hscroll = o.scrollWidth > o.vw || o.bodyScrollWidth > o.vw;
  results.push({ tag, screenName, hscroll, offenders: o.offenders, clipped: o.clipped, small: o.smallTargets, contrast: c });
  if (hscroll || o.offenders.length) check(false, `${tag} ${screenName}: no horizontal overflow`, { scrollWidth: o.scrollWidth, vw: o.vw, offenders: o.offenders.slice(0, 6) });
  if (o.clipped.length) info(`${tag} ${screenName} clipped text: ${o.clipped.slice(0, 5).join(" | ")}`);
  return file;
}

(async () => {
  const { browser } = await L.launch();
  const results = [];
  const combos = [];
  for (const vp of VIEWPORTS) combos.push([vp, "light", "m"]);
  for (const vp of quick ? [[360, 640], [1280, 800]] : VIEWPORTS) combos.push([vp, "dark", "m"]);
  combos.push([[360, 640], "light", "l"], [[360, 640], "dark", "l"], [[1280, 800], "light", "s"], [[430, 900], "light", "l"]);

  for (const [vp, theme, fs] of combos) {
    const tag = `${theme}-${fs}-${vp[0]}x${vp[1]}`;
    console.log("\n--- " + tag);
    const { page, log } = await setupPage(browser, vp, theme, fs);
    await page.goto(BASE, { waitUntil: "networkidle0" });
    const attrs = await page.evaluate(() => ({ theme: document.documentElement.dataset.theme, fs: document.documentElement.dataset.fontSize, rootPx: getComputedStyle(document.documentElement).fontSize, qPx: null }));
    check(attrs.theme === theme && attrs.fs === fs, `${tag}: theme/font attrs applied`, attrs);
    info(`${tag}: root font-size ${attrs.rootPx}`);
    await audit(page, tag, "landing", results);

    // settings dialog
    await L.clickVisible(page, "#settingsBtn, #appNav [data-nav=settings]");
    await audit(page, tag, "settings", results);
    const dlg = await page.evaluate(() => { const r = document.getElementById("settingsDialog").getBoundingClientRect(); return { top: r.top, bottom: r.bottom, h: innerHeight, scrollH: document.getElementById("settingsDialog").scrollHeight, clientH: document.getElementById("settingsDialog").clientHeight }; });
    if (dlg.bottom > dlg.h + 1 || dlg.top < -1) check(false, `${tag}: settings dialog fits viewport`, dlg);
    await page.keyboard.press("Escape");

    // update banner (forced)
    await page.evaluate(() => showUpdateBanner({ postMessage() {} }));
    await audit(page, tag, "landing-update-banner", results);
    await page.click("#updateDismiss");

    // quiz: longest passage + feedback (Phase 2B: the Reading and Writing card)
    await page.click(".section-card[data-section=rw]");
    await L.waitScreen(page, "quiz");
    await page.evaluate(() => {
      const qs = sectionData.reading.questions;
      let best = qs[0]; for (const q of qs) if ((q.passage || "").length > (best.passage || "").length) best = q;
      let longOpt = qs[0]; for (const q of qs) if (Math.max(...q.options.map(o => o.length)) > Math.max(...longOpt.options.map(o => o.length))) longOpt = q;
      currentQuestions[0] = { ...best }; currentQuestions[1] = { ...longOpt };
      renderQuestion();
    });
    await audit(page, tag, "quiz-long-passage", results);
    await L.answer(page, false);
    await audit(page, tag, "quiz-feedback-wrong", results);
    await L.next(page);
    await L.answer(page, true);
    await audit(page, tag, "quiz-feedback-correct-longest-option", results);
    // Bank label (long section label)
    // finish set
    await L.next(page);
    for (let i = 2; i < 10; i++) { await L.answer(page, i % 2 === 0); await L.next(page); }
    await L.waitScreen(page, "results");
    await page.evaluate(() => { document.querySelector(".review-details").open = true; document.querySelectorAll(".review-inline-details").forEach(d => d.open = true); });
    await audit(page, tag, "results-review-open", results);
    await page.click("#menuBtn");
    // weak-spot quiz with long label
    const topicBtn = await page.$(".mb-topic");
    if (topicBtn) {
      await topicBtn.click();
      await L.waitScreen(page, "quiz");
      await audit(page, tag, "quiz-weak-spot", results);
      await page.click("#backBtn");
    }
    // loading error (forced via blocked fetch with SW bypass)
    await page.setBypassServiceWorker(true);
    await page.setRequestInterception(true);
    const h = r => (r.url().includes("/data/v4/math.json") ? r.abort() : r.continue());
    page.on("request", h);
    await page.click(".section-card[data-section=math]");
    await page.waitForFunction(() => !document.getElementById("loadingError").hidden, { timeout: 10000 }).catch(() => {});
    await audit(page, tag, "loading-error", results);
    page.off("request", h);
    await page.setRequestInterception(false);
    await page.click("#loadingBack");
    // onboarding
    await page.evaluate(() => { localStorage.clear(); localStorage.setItem("sat-prep-settings", JSON.stringify({ theme: document.documentElement.dataset.theme, fontSize: document.documentElement.dataset.fontSize })); });
    await page.evaluate(() => showScreen("onboarding"));
    await page.type("#onboardTarget", "5");
    await page.click("#onboardForm button[type=submit]");
    await audit(page, tag, "onboarding-error", results);
    const errs = log.errors.concat(log.failed.filter(u => !u.includes("x-origin-probe") && !u.includes("favicon") && !u.includes("math.json")));
    check(errs.length === 0, `${tag}: no page errors`, errs);
    await page.close();
  }

  // Summaries
  const smallAll = new Map();
  const contrastAll = new Map();
  for (const r of results) {
    if (r.tag.includes("1280")) continue;
    for (const s of r.small) { const k = s.replace(/ \d+x\d+/, ""); if (!smallAll.has(k)) smallAll.set(k, `${s} @${r.tag}/${r.screenName}`); }
  }
  for (const r of results) for (const c of r.contrast) { const k = r.tag.split("-")[0] + " " + c.split(" '")[0] + " " + (c.match(/ ([\d.]+) \(/) || [])[1]; if (!contrastAll.has(k)) contrastAll.set(k, `${c} @${r.tag}/${r.screenName}`); }
  console.log("\nTap targets under 44px on phone widths (first occurrence each):");
  for (const v of smallAll.values()) console.log("   " + v);
  console.log("\nContrast below WCAG AA (first occurrence each):");
  for (const v of contrastAll.values()) console.log("   " + v);
  const hs = results.filter(r => r.hscroll || r.offenders.length);
  console.log(`\nHorizontal overflow on ${hs.length}/${results.length} screen checks`);
  await browser.close();
  process.exit(L.summary() ? 1 : 0);
})();
