// Home page copy after 9d63f7f: no "try up to"/"10 questions" text, the new lines
// show, no overflow at 1440 and 390; a returning visitor on shell 92 moves to 93.
const L = require("./lib");
const RS = require("./route-server");
const path = require("path");
const PORT = Number(process.env.NFL_PORT || 6795);
const BASE = `http://127.0.0.1:${PORT}/`;
(async () => {
  const { server } = await RS.start({ port: PORT });
  const { browser } = await L.launch({ autologin: false, exam: null });
  try {
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      const page = await browser.newPage();
      const errs = [], bad = [];
      page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
      page.on("pageerror", e => errs.push(String(e)));
      page.on("requestfailed", r => bad.push(r.url() + " " + (r.failure() || {}).errorText));
      page.on("response", r => { if (r.status() >= 400) bad.push(r.status() + " " + r.url()); });
      await page.setViewport({ width: w, height: h });
      await page.goto(BASE, { waitUntil: "networkidle0" });
      await L.sleep(500);
      const r = await page.evaluate(() => {
        const vis = document.body.innerText;
        const html = document.documentElement.outerHTML;
        const sub = document.getElementById("pickerSub");
        const step1 = document.querySelector(".home-steps .home-step p");
        const box = el => { const b = el.getBoundingClientRect(); return { w: b.width, h: b.height, sw: el.scrollWidth, cw: el.clientWidth }; };
        return {
          tryUpVisible: /try up to/i.test(vis), tenVisible: /10 questions/i.test(vis),
          tryUpHtml: /try up to/i.test(html), tenHtml: /10 questions/i.test(html),
          sub: sub && sub.textContent, subShown: !!(sub && sub.offsetParent), subBox: sub && box(sub),
          step1: step1 && step1.textContent, step1Shown: !!(step1 && step1.offsetParent), step1Box: step1 && box(step1),
          vw: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth,
        };
      });
      const ov = await L.overflowReport(page);
      L.check(!r.tryUpVisible && !r.tenVisible && !r.tryUpHtml && !r.tenHtml, `${w}: no "try up to"/"10 questions" anywhere on the home page (text or HTML)`, r);
      L.check(r.sub === "Pick your exam and sign up free. Every set adjusts to how you're doing, and your progress follows you to every device." && r.subShown, `${w}: new hero sub-line shows`, r.sub);
      L.check(r.step1 === "Search for your exam and sign up free." && r.step1Shown, `${w}: new step 1 shows`, r.step1);
      L.check(r.sw <= r.vw && ov.offenders.length === 0, `${w}: no horizontal overflow`, { vw: r.vw, sw: r.sw, off: ov.offenders.slice(0, 5), clipped: ov.clipped.slice(0, 5) });
      L.check(r.subBox.sw <= r.subBox.cw + 1 && r.step1Box.sw <= r.step1Box.cw + 1, `${w}: new lines not clipped`, [r.subBox, r.step1Box]);
      L.check(errs.length === 0 && bad.length === 0, `${w}: no console errors / failed requests`, { errs, bad });
      await page.screenshot({ path: path.join(__dirname, "screenshots", `nfl-home-${w}.png`), fullPage: true });
      await page.close();
    }
    // Returning visitor: SW-controlled page; check the active SW is v93, cache names, and workspace.js v24 served from cache
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto(BASE, { waitUntil: "networkidle0" });
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload({ waitUntil: "networkidle0" });
    await L.sleep(800);
    const sw = await page.evaluate(async () => {
      const keys = await caches.keys();
      const shell = keys.find(k => /shell-/.test(k));
      const c = await caches.open(shell);
      const hit = await c.match("core/workspace.js", { ignoreSearch: true });
      const body = hit ? await hit.text() : "";
      return { controlled: !!navigator.serviceWorker.controller, keys, shell, hasWs: !!hit, wsNew: body.includes("sign up free"), wsOld: body.includes("try up to") };
    });
    L.check(sw.controlled && /shell-93$/.test(sw.shell) && sw.hasWs && sw.wsNew && !sw.wsOld, "returning visitor: SW controls page, shell cache is 93 and holds the new workspace.js", sw);
    await page.close();
  } finally { await browser.close(); server.close(); }
  L.summary && L.summary();
})().catch(e => { console.error(e); process.exit(1); });
