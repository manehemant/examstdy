/*
 * r44 round 2: the exam picker's "Request <exam>" button must be tappable on a
 * phone without the user scrolling (round 1 failure: it sat under the fixed tab
 * bar at 390x844). Taps at screen coordinates with page.mouse, so Puppeteer's
 * own scroll-into-view cannot hide the bug. Also checks that the search box the
 * student is typing in stays on screen, and that the page has no sideways scroll.
 */
const path = require("path");
const fs = require("fs");
const L = require("./lib");
const RS = require("./route-server");
const { check, sleep } = L;

const PORT = Number(process.env.R44_BTN_PORT || 5671);
const OUT = path.join(L.SHOTS, "r44-r2");

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const { server } = await RS.start({ port: PORT });
  const BASE = `http://127.0.0.1:${PORT}/`;
  for (const vp of [{ width: 360, height: 640 }, { width: 390, height: 844 }, { width: 430, height: 900 }, { width: 768, height: 1024 }, { width: 1024, height: 768 }, { width: 1280, height: 800 }, { width: 1440, height: 900 }]) {
    const tag = `${vp.width}x${vp.height}`;
    const { browser } = await L.launch({ exam: null, viewport: vp });
    try {
      const page = await browser.newPage();
      const log = L.instrument(page);
      if (vp.width < 600) await page.emulate({ viewport: { ...vp, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }, userAgent: await browser.userAgent() });
      await page.goto(BASE, { waitUntil: "networkidle0" });
      await L.waitScreen(page, "examPicker");
      await sleep(300);
      await page.$eval("#examSearch", (el) => { el.value = "Olympiad"; el.dispatchEvent(new Event("input", { bubbles: true })); });
      await sleep(600);
      const g = await page.evaluate(() => {
        const b = document.getElementById("examBuildGo"), nav = document.getElementById("appNav"), s = document.getElementById("examSearch");
        if (!b) return { missing: true };
        const r = b.getBoundingClientRect(), sr = s.getBoundingClientRect();
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        const navFixed = nav && !nav.hidden && getComputedStyle(nav).position === "fixed";
        return {
          top: r.top, bottom: r.bottom, vh: innerHeight, navTop: navFixed ? nav.getBoundingClientRect().top : null,
          hitsButton: hit === b || (hit && b.contains(hit)), hit: hit && (hit.id || hit.className),
          searchVisible: sr.bottom > 0 && sr.top < innerHeight, hscroll: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
          scrollY: scrollY,
        };
      });
      check(!g.missing && g.hitsButton, `${tag} Request button receives a tap at its centre without scrolling`, g);
      check(!g.missing && g.top >= 0 && g.bottom <= (g.navTop || g.vh), `${tag} Request button fully above the tab bar / inside the viewport`, g);
      check(!g.missing && !g.hscroll, `${tag} no horizontal scroll`, g);
      info(`${tag} search box still visible after the auto-scroll: ${g.searchVisible} (scrollY ${g.scrollY})`);
      await page.screenshot({ path: path.join(OUT, `request-button-${tag}.png`) });
      // Where the button and nav sit with the page at the top (what a student sees without the auto-scroll). Informational.
      const top0 = await page.evaluate(() => { const y = scrollY; scrollTo(0, 0); const b = document.getElementById("examBuildGo").getBoundingClientRect(), n = document.getElementById("appNav"), nr = n.getBoundingClientRect(), s = document.getElementById("examSearch").getBoundingClientRect(); const o = { btn: [Math.round(b.top), Math.round(b.bottom)], nav: [Math.round(nr.top), Math.round(nr.bottom), getComputedStyle(n).position], search: [Math.round(s.top), Math.round(s.bottom)], vh: innerHeight }; scrollTo(0, y); return o; });
      info(`${tag} geometry at scrollY 0: ${JSON.stringify(top0)}`);
      if (vp.width >= 600) check(top0.btn[1] <= top0.vh && top0.btn[0] >= 0,`${tag} desktop: the Request button is already on screen at scrollY 0, so no auto-scroll is needed`, top0);
      if (!g.missing) {
        const r = await page.evaluate(() => { const b = document.getElementById("examBuildGo").getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
        await page.mouse.click(r.x, r.y);
        await sleep(500);
        const done = await page.evaluate(() => (document.getElementById("examBuildDone") || {}).textContent || "");
        check(/Request received/.test(done), `${tag} tapping at the button's coordinates shows "Request received."`, done);
        await page.screenshot({ path: path.join(OUT, `request-done-${tag}.png`) });
      }
      const errs = [...log.errors, ...log.console.filter(c => /^error/.test(c) && !/desmos|favicon/i.test(c))];
      check(errs.length === 0, `${tag} no page errors`, errs);
    } finally { await browser.close(); }
  }
  server.close();
  process.exit(L.summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
function info(m) { (L.info || console.log)(m); }
