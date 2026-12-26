#!/usr/bin/env node
/*
 * Width sweep of the landing dashboard and quiz screens (tester's independent check).
 *   node tests/width-sweep-test.js        (BASE_URL to test another server)
 * For each viewport: landing uses the width (content spans >= 80% of the viewport on desktop,
 * no wide empty side gutters), dashboard columns side by side at >= 1024, no horizontal scroll,
 * no clipped text in visible elements, no overlapping sibling cards; R&W quiz screen fits;
 * fresh and corrupted localStorage still load. Screenshots tests/screenshots/sweep-*.png
 */
const L = require("./lib");
const { check, info, sleep, BASE } = L;
const VPS = [[1920, 1080], [1680, 1050], [1440, 900], [1366, 768], [1280, 800], [1024, 768], [820, 1180], [768, 1024], [430, 900], [390, 844], [360, 640]];

async function open(vp, seed) {
  const { browser } = await L.launch();
  const page = await browser.newPage();
  const mobile = vp[0] < 768;
  await page.setViewport({ width: vp[0], height: vp[1], isMobile: mobile, hasTouch: mobile });
  const log = L.instrument(page);
  await page.setRequestInterception(true);
  page.on("request", r => (r.url().includes("desmos.com") ? r.abort() : r.continue()));
  await page.goto(BASE + "x", { waitUntil: "domcontentloaded" }).catch(() => {});
  await page.evaluate((s) => { localStorage.clear(); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); }, seed);
  await page.goto(BASE, { waitUntil: "networkidle0" });
  return { browser, page, log };
}

const LAYOUT = () => {
  const vw = document.documentElement.clientWidth;
  const vis = el => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && !el.closest("[hidden]"); };
  const scr = ["onboarding", "landing", "quiz", "results"].find(id => !document.getElementById(id).hidden);
  const root = document.getElementById(scr);
  let minL = 1e9, maxR = -1e9;
  for (const el of root.querySelectorAll("section, .card, .dash > *, .dash-main > *, .dash-side > *")) {
    if (!vis(el)) continue; const r = el.getBoundingClientRect(); minL = Math.min(minL, r.left); maxR = Math.max(maxR, r.right);
  }
  const clipped = [];
  for (const el of root.querySelectorAll("button, h1, h2, h3, p, span, label, a, li, td, th")) {
    if (!vis(el) || !el.textContent.trim() || el.children.length > 3 || el.closest(".sr-only")) continue;
    const cs = getComputedStyle(el);
    if ((cs.overflow === "hidden" || cs.overflowX === "hidden" || cs.textOverflow === "ellipsis") && el.scrollWidth > el.clientWidth + 1 && cs.whiteSpace !== "normal")
      clipped.push(el.tagName + "." + el.className + ": " + el.textContent.trim().slice(0, 40));
    const r = el.getBoundingClientRect(); if (r.right > vw + 1 || r.left < -1) clipped.push("offscreen " + el.tagName + "." + el.className + ": " + el.textContent.trim().slice(0, 40));
  }
  // sibling overlap among direct children of the dashboard containers
  const overlaps = [];
  for (const c of root.querySelectorAll(".dash, .dash-main, .dash-side")) {
    const kids = [...c.children].filter(vis);
    for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) {
      const a = kids[i].getBoundingClientRect(), b = kids[j].getBoundingClientRect();
      const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ox > 2 && oy > 2) overlaps.push((kids[i].className || kids[i].id) + " x " + (kids[j].className || kids[j].id));
    }
  }
  const m = document.querySelector(".dash-main"), s = document.querySelector(".dash-side");
  const side = m && s && vis(m) && vis(s) ? s.getBoundingClientRect().left >= m.getBoundingClientRect().right - 1 : null;
  return { scr, vw, span: maxR - minL, minL, maxR, hscroll: document.documentElement.scrollWidth > vw + 1, clipped: clipped.slice(0, 8), overlaps, side };
};

(async () => {
  const seed = { "sat-prep-profile": JSON.stringify({ onboarded: true, test: "sat", targetScore: 1200, testDate: "2027-03-01" }) };
  for (const vp of VPS) {
    const tag = vp.join("x");
    const { browser, page, log } = await open(vp, seed);
    try {
      const l = await page.evaluate(LAYOUT);
      await page.screenshot({ path: `${L.SHOTS}/sweep-${tag}-landing.png`, fullPage: true });
      check(l.scr === "landing", `${tag}: landing shown`, l.scr);
      check(!l.hscroll, `${tag}: landing no horizontal scroll`);
      check(!l.clipped.length, `${tag}: landing no clipped/offscreen text`, l.clipped);
      check(!l.overlaps.length, `${tag}: landing no overlapping cards`, l.overlaps);
      if (vp[0] >= 1024) {
        check(l.side === true, `${tag}: dashboard main/side in two columns`, l.side);
        check(l.span / l.vw >= 0.8, `${tag}: landing content spans >= 80% of width`, { span: Math.round(l.span), vw: l.vw, left: Math.round(l.minL) });
      }
      info(`${tag} landing span ${Math.round(l.span)}/${l.vw} (left ${Math.round(l.minL)})`);
      // R&W quiz
      await page.click(".section-card[data-section=rw]");
      await L.waitScreen(page, "quiz", 60000); await sleep(400);
      const q = await page.evaluate(LAYOUT);
      await page.screenshot({ path: `${L.SHOTS}/sweep-${tag}-rw.png` });
      check(!q.hscroll, `${tag}: R&W quiz no horizontal scroll`);
      check(!q.clipped.length, `${tag}: R&W quiz no clipped/offscreen text`, q.clipped);
      const errs = [...log.errors, ...log.console.filter(c => /^error/.test(c) && !/desmos|404/i.test(c)), ...log.failed.filter(f => !/desmos|\/x$|\/x |favicon/i.test(f))];
      check(!errs.length, `${tag}: no console errors / failed requests`, errs.slice(0, 5));
    } catch (e) { check(false, `${tag}: run`, String(e)); }
    await browser.close();
  }
  for (const [name, seedX] of [["fresh", {}], ["corrupt", { "sat-prep-profile": "{not json", "sat-prep-settings": "[[[", "sat-prep-scores": "garbage", "sat-prep-mistakes": "{\"x\":" }]]) {
    const { browser, page, log } = await open([1440, 900], seedX);
    const s = await L.screen(page);
    check(s.length === 1 && (s[0] === "landing" || s[0] === "onboarding"), `${name} localStorage loads (1440)`, s);
    check(!log.errors.length, `${name} localStorage: no page errors`, log.errors);
    await page.screenshot({ path: `${L.SHOTS}/sweep-${name}-1440.png` });
    await browser.close();
  }
  process.exit(L.summary() ? 1 : 0);
})();
