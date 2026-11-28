#!/usr/bin/env node
/*
 * Tester, Phase 4c fix round 6: wording and layout of the new confirm.html
 * states at 360x640, 390x844 and 1280x800, light and dark (Chrome, mock on
 * R6_BASE_URL, default http://127.0.0.1:5520/). States: the remove page,
 * Removed, Already removed (reload), the used remove link in a new tab,
 * "This link was opened before", "This page has timed out" (unpressed, 31 min),
 * Withdraw opened in a new tab. Checks: no horizontal scroll, no text wider
 * than its box (html/body clip overflow, so scrollWidth alone misses it),
 * no overlapping boxes, the button fully on screen; prints each state's text.
 * Screenshots: tests/screenshots/p4c-r6t-<state>-<w>-<theme>.png
 */
const path = require("path");
const L = require("./lib");
const PW = L.playwright();
const { check, info, sleep } = L;
const { SETUP, load, st, BASE, YEAR, KEY } = require("./p4c-r6-tester-probe");
const SIZES = [[360, 640], [390, 844], [1280, 800]];

async function measure(p, name) {
  for (const theme of ["light", "dark"]) {
    await p.emulateMedia({ colorScheme: theme });
    for (const [w, h] of SIZES) {
      await p.setViewportSize({ width: w, height: h }); await sleep(250);
      const m = await p.evaluate(() => {
        const vis = (e) => e && !e.hidden && e.offsetParent !== null && e.getBoundingClientRect().width > 0;
        const els = ["cfIcon", "cfTitle", "cfText", "cfPoints", "cfError", "cfSaved", "cfSureRow", "cfGo", "cfAlt"].map(id => document.getElementById(id)).filter(vis);
        els.push(...[...document.querySelectorAll("#cfExtra a, #cfExtra button, #cfExtra p, #cfExtra h2")].filter(vis));
        const box = (e) => e.getBoundingClientRect();
        // Text wider than its box, whatever its overflow: html/body clip the
        // page (overflow hidden/clip), so the document never scrolls and a
        // long unbroken email in the title is cut off at the screen edge.
        const card = document.querySelector(".confirm-card"), cr = card && card.getBoundingClientRect();
        const clipped = els.filter(e => e.scrollWidth > e.clientWidth + 1 || (cr && e.getBoundingClientRect().left + e.scrollWidth > cr.right + 1)).map(e => (e.id || e.textContent.slice(0, 30)) + ` (${e.scrollWidth}>${e.clientWidth})`);
        const over = [];
        for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
          if (els[i].contains(els[j]) || els[j].contains(els[i])) continue;
          const a = box(els[i]), b = box(els[j]);
          const ix = Math.min(a.right, b.right) - Math.max(a.left, b.left), iy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (ix > 1 && iy > 1) over.push([els[i].id || els[i].textContent.slice(0, 20), els[j].id || els[j].textContent.slice(0, 20)]);
        }
        const btn = [...document.querySelectorAll("#cfGo, #cfExtra a.btn")].filter(vis).map(e => { const r = box(e); return { t: e.textContent, l: r.left | 0, r: r.right | 0, w: document.documentElement.clientWidth, fs: getComputedStyle(e).fontSize, color: getComputedStyle(e).color, bg: getComputedStyle(e).backgroundColor }; });
        return { sw: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth, clipped, over, btn, title: document.getElementById("cfTitle").textContent, text: document.getElementById("cfText").textContent };
      });
      const offscreen = m.btn.filter(b => b.l < 0 || b.r > b.w);
      check(m.sw <= m.vw && !m.clipped.length && !m.over.length && !offscreen.length, `${name} ${w}x${h} ${theme}: no horizontal scroll, clipping, overlap or off-screen button`, m);
      await p.screenshot({ path: path.join(L.SHOTS, `p4c-r6t-${name}-${w}-${theme}.png`), fullPage: true });
      if (w === 360 && theme === "light") info(`${name}: "${m.title}" | ${m.text} | buttons ${JSON.stringify(m.btn.map(b => b.t))}`);
    }
  }
  await p.emulateMedia({ colorScheme: "light" });
  await p.setViewportSize({ width: 1280, height: 800 });
}

(async () => {
  const browser = await PW.chromium.launch({ channel: "chrome", headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  ctx.on("page", (pg) => pg.on("pageerror", (e) => errors.push(String(e.message || e))));
  const p = await ctx.newPage();
  await p.goto(BASE + "confirm.html?a=parent&backend=mock", { waitUntil: "load" });
  const S = await p.evaluate(SETUP, { engine: "layout" + Date.now().toString(36), year: YEAR });
  check(S.remove && S.manage.length, "setup");
  // remove page, Removed, Already removed
  const r = await ctx.newPage();
  await load(r, S.remove); await measure(r, "remove");
  await r.click("#cfGo"); await r.waitForFunction(() => /Removed/.test(document.getElementById("cfTitle").textContent), null, { timeout: 10000 }).catch(() => {});
  await measure(r, "removed");
  await r.reload({ waitUntil: "load" }); await sleep(1200); await measure(r, "already-removed");
  const r2 = await ctx.newPage(); await load(r2, S.remove); await measure(r2, "remove-used");
  // opened before
  const a1 = await ctx.newPage(); await load(a1, S.approve);
  const a2 = await ctx.newPage(); await load(a2, S.approve); await measure(a2, "opened-before");
  // timed out (unpressed 31 min)
  const m1 = await ctx.newPage(); await load(m1, S.manage[0]);
  await m1.evaluate((k) => { const o = JSON.parse(localStorage.getItem(k)); for (const x of Object.values(o)) x.at -= 31 * 60000; localStorage.setItem(k, JSON.stringify(o)); }, KEY);
  await m1.reload({ waitUntil: "load" }); await sleep(1200); await measure(m1, "timed-out");
  // withdraw in a new tab
  const m2 = await ctx.newPage(); await load(m2, S.manage[1]); await m2.click("#cfGo");
  await m2.waitForFunction(() => /Manage your consent/.test(document.getElementById("cfTitle").textContent), null, { timeout: 10000 }).catch(() => {});
  await measure(m2, "manage");
  const href = await m2.$eval("#cfExtra a.btn-danger", a => a.href);
  const w = await ctx.newPage(); await w.goto(href, { waitUntil: "load" }); await sleep(1200); await measure(w, "withdraw-new-tab");
  check(errors.length === 0, "no page errors", errors);
  await browser.close();
  process.exit(L.summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
