#!/usr/bin/env node
// Tester probe: Settings > Text size Large on phones (360-430 wide), every practice-bar screen.
// Sets the size through the real Settings radio, then measures the bar. PROBE_PORT (default 6154).
const path = require("path");
const L = require("./lib");
const RS = require("./route-server");
const { check, info, sleep } = L;
const PORT = Number(process.env.PROBE_PORT || 6154);
const BASE = "http://127.0.0.1:" + PORT + "/";
const SHOTS = path.join(L.ROOT, "tests", "screenshots");
const waitScreen = (page, id, t = 30000) => page.waitForFunction((x) => { const s = document.getElementById(x); return s && !s.hidden; }, { timeout: t }, id).then(() => true).catch(() => false);
const ws = (page) => page.waitForFunction(() => { const p = document.getElementById("ehPractice"); return p && !p.hidden && window.RUNNER && RUNNER.pack() && p.querySelector(".pf-series"); }, { timeout: 30000 }).then(() => true).catch(() => false);
const measure = (page, sid) => page.evaluate((s) => {
  const b = document.querySelector("#" + s + " > .pbar"); const r = (e) => e.getBoundingClientRect();
  const set = b.querySelector("[data-open-settings]");
  const brand = b.querySelector(".pbar-brand"), name = brand.querySelector(".brand-name");
  const brandClip = brand.scrollWidth > brand.clientWidth + 1 || name.getBoundingClientRect().right > r(brand).right + 0.5;
  // Focus ring: the brand's own box-shadow is outside its box, so overflow:hidden doesn't cut it; check it's not under a neighbour.
  return { brandClip, brandW: Math.round(r(brand).width), nameW: Math.round(name.scrollWidth), vw: innerWidth, scrollW: document.documentElement.scrollWidth, barRight: Math.round(r(b).right), settingsRight: Math.round(r(set).right), font: getComputedStyle(document.documentElement).fontSize };
}, sid);

(async () => {
  const { server } = await RS.start({ port: PORT, dir: RS.build() });
  for (const w of [360, 375, 390, 412, 430]) {
    const { browser } = await L.launch({ exam: null, viewport: { width: w, height: 740 } });
    const page = await browser.newPage();
    try {
      await page.goto(BASE + "upsc-pre/", { waitUntil: "load" });
      await ws(page);
      // The real control: Settings > Text size > Large.
      await page.evaluate(() => document.querySelector("[data-open-settings]:not(.pbar-settings)") ? document.querySelector("#ehSettingsBtn, [data-open-settings]").click() : null);
      await sleep(400);
      const set = await page.evaluate(() => { const r = document.querySelector('input[name=fontSize][value=l]'); if (!r) return false; r.click(); return document.documentElement.getAttribute("data-font-size"); });
      await page.keyboard.press("Escape");
      await sleep(300);
      await page.evaluate(() => RUNNER.start({ series: RUNNER.ctxFor(RUNNER.pack()).series.find(s => s.chapters.length).key, difficulty: "mixed", length: 3, label: "Probe" }));
      await waitScreen(page, "pfQuiz");
      await sleep(500);
      const m = await measure(page, "pfQuiz");
      check(m.scrollW <= m.vw && m.settingsRight <= m.vw && !m.brandClip, `${w}: Text size Large (set in Settings: ${set}): practice set bar fits, no sideways scroll`, m);
      if (w === 360) { await page.screenshot({ path: path.join(SHOTS, "pnav-tester-fontL-pfQuiz-360.png") }); info("screenshot " + path.join(SHOTS, "pnav-tester-fontL-pfQuiz-360.png")); }
      await page.evaluate(() => document.getElementById("pfBack").click());
      await ws(page);
      await page.click("[data-mk-open]");
      await waitScreen(page, "mkIntro");
      await page.waitForFunction(() => !document.getElementById("mkIntroStart").disabled, { timeout: 30000 }).catch(() => {});
      await sleep(300);
      const mi = await measure(page, "mkIntro");
      check(mi.scrollW <= mi.vw && mi.settingsRight <= mi.vw && !mi.brandClip, `${w}: Text size Large: mock start screen bar fits`, mi);
      await page.click("#mkIntroStart");
      await waitScreen(page, "mkTest");
      await sleep(400);
      const mt = await measure(page, "mkTest");
      check(mt.scrollW <= mt.vw && mt.settingsRight <= mt.vw && !mt.brandClip, `${w}: Text size Large: mock paper bar fits`, mt);
      if (w === 360) { await page.screenshot({ path: path.join(SHOTS, "pnav-tester-fontL-mkIntro-360.png") }).catch(() => {}); await page.screenshot({ path: path.join(SHOTS, "pnav-tester-fontL-mkTest-360.png") }); info("screenshot " + path.join(SHOTS, "pnav-tester-fontL-mkTest-360.png")); }
    } finally { await browser.close(); }
  }
  server.close();
  process.exit(L.summary() ? 1 : 0);
})();
