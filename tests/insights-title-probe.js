#!/usr/bin/env node
/*
 * Tester probe for "Admin page renamed Insights" (dfd564f): admin.html's <title>
 * and heading, and the static alias redirects/insights/index.html (a meta
 * refresh to /admin.html). On a Render-like build (tests/route-server.js):
 *   - public/insights/index.html exists and equals the source;
 *   - /insights answers 301 -> /insights/, /insights/ 200 with the meta refresh;
 *   - in Chrome /insights and /insights/ end on /admin.html, no CSP violation,
 *     console error or failed request on the alias or the admin page;
 *   - title "ExamStdy · Insights", h1 "ExamStdy Insights" at 1280x800 and
 *     360x740, light and dark, heading not clipped, no sideways scroll;
 *   - brand swap: brand.js served with another name renames title and heading.
 *   node tests/insights-title-probe.js [--dir <public dir>]
 */
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const { check, info, sleep } = L;
const RS = require("./route-server");

const argv = process.argv.slice(2);
const DIR = argv.includes("--dir") ? argv[argv.indexOf("--dir") + 1] : null;
const PORT = Number(process.env.PROBE_PORT || 5597);
const SHOTDIR = path.join(L.SHOTS, "insights-title");
const cleanLog = (log) => log.errors.concat(log.console.filter(m => !/apple-mobile-web-app-capable/.test(m)), log.failed.filter(f => !/favicon/i.test(f)));

const head = (page) => page.evaluate(() => {
  const h = document.querySelector(".adm-head h1");
  const r = h.getBoundingClientRect();
  return { title: document.title, h1: h.textContent.trim(), theme: document.documentElement.dataset.theme,
    clipped: h.scrollWidth > h.clientWidth + 1 || r.right > document.documentElement.clientWidth + 1 || r.left < 0,
    sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
    color: getComputedStyle(h).color, bg: getComputedStyle(document.body).backgroundColor,
    ready: document.body.dataset.ready, path: location.pathname, csp: window.__csp.slice() };
});

(async () => {
  fs.mkdirSync(SHOTDIR, { recursive: true });
  const PUB = DIR || RS.build();
  const src = fs.readFileSync(path.join(L.ROOT, "redirects", "insights", "index.html"), "utf8");
  const built = path.join(PUB, "insights", "index.html");
  check(fs.existsSync(built) && fs.readFileSync(built, "utf8") === src, "build: public/insights/index.html exists and equals redirects/insights/index.html", built);
  check(!/<script/i.test(src) && src.includes('<meta http-equiv="refresh" content="0; url=/admin.html" />') && /noindex/.test(src), "alias page: meta refresh to /admin.html, noindex, no script");
  const { server, requests } = await RS.start({ port: PORT, dir: PUB });
  const BASE = "http://127.0.0.1:" + PORT;
  let r = await fetch(BASE + "/insights", { redirect: "manual" });
  check(r.status === 301 && r.headers.get("location") === "/insights/", "/insights -> 301 /insights/", { status: r.status, loc: r.headers.get("location") });
  r = await fetch(BASE + "/insights/", { redirect: "manual" });
  const aliasHdr = Object.fromEntries(r.headers);
  check(r.status === 200 && /text\/html/.test(aliasHdr["content-type"]), "/insights/ -> 200 html", aliasHdr);
  info("/insights/ headers: " + JSON.stringify(aliasHdr));
  r = await fetch(BASE + "/insights/index.html", { redirect: "manual" });
  check(r.status === 200, "/insights/index.html -> 200");

  const { browser } = await L.launch({ exam: null, viewport: { width: 1280, height: 800 }, hook: { persist: true } });
  try {
    const page = await browser.newPage();
    await page.goto(BASE + "/", { waitUntil: "load" });
    await page.waitForFunction(() => { const p = document.getElementById("examPicker"); return p && !p.hidden; }, { timeout: 30000 });
    await page.evaluate(() => { localStorage.setItem("examstdy.admin", "1"); return SATPREP_ACCOUNT.backend.mockGrantAdmin(); });

    for (const entry of ["/insights", "/insights/"]) {
      const p = await browser.newPage();
      await p.evaluateOnNewDocument(() => { window.__csp = []; document.addEventListener("securitypolicyviolation", e => window.__csp.push(e.violatedDirective + " " + e.blockedURI)); });
      const log = L.instrument(p);
      const navs = [];
      p.on("framenavigated", f => { if (f === p.mainFrame()) navs.push(new URL(f.url()).pathname); });
      await p.goto(BASE + entry, { waitUntil: "load" });
      await p.waitForFunction(() => location.pathname === "/admin.html" && document.body.dataset.ready === "1", { timeout: 20000 }).catch(() => {});
      await sleep(500);
      const h = await head(p);
      const bad = cleanLog(log);
      check(h.path === "/admin.html" && h.ready === "1" && h.title === "ExamStdy · Insights" && h.h1 === "ExamStdy Insights" && !h.csp.length && !bad.length,
        `${entry} reaches /admin.html (dashboard ready), title and heading say Insights, no CSP violation, console error or failed request`, { navs, h, bad });
      await p.close();
    }

    for (const vp of [{ width: 1280, height: 800 }, { width: 360, height: 740 }]) {
      for (const scheme of ["light", "dark"]) {
        const tag = `${vp.width}x${vp.height}-${scheme}`;
        const p = await browser.newPage();
        await p.setViewport(vp);
        await p.emulateMediaFeatures([{ name: "prefers-color-scheme", value: scheme }]);
        await p.evaluateOnNewDocument(() => { window.__csp = []; document.addEventListener("securitypolicyviolation", e => window.__csp.push(e.violatedDirective + " " + e.blockedURI)); });
        const log = L.instrument(p);
        await p.goto(BASE + "/insights/", { waitUntil: "load" });
        await p.waitForFunction(() => location.pathname === "/admin.html" && document.body.dataset.ready === "1", { timeout: 20000 }).catch(() => {});
        await sleep(400);
        const h = await head(p);
        const bad = cleanLog(log);
        await p.screenshot({ path: path.join(SHOTDIR, `admin-${tag}.png`) });
        check(h.title === "ExamStdy · Insights" && h.h1 === "ExamStdy Insights" && h.theme === scheme && !h.clipped && h.sw <= h.cw && !h.csp.length && !bad.length,
          `[${tag}] title/heading Insights, theme ${scheme}, heading not clipped, no sideways scroll, clean console`, { h, bad });
        await p.close();
      }
    }

    // Brand swap: serve brand.js with another name; title and heading follow it.
    const p = await browser.newPage();
    await p.evaluateOnNewDocument(() => { window.__csp = []; });
    await p.setBypassServiceWorker(true); // the root visit installed sw.js, which would serve the cached brand.js
    await p.setRequestInterception(true);
    p.on("request", async (req) => {
      if (/\/supabase\/functions\/_shared\/brand\.js/.test(req.url())) {
        const body = fs.readFileSync(path.join(PUB, "supabase/functions/_shared/brand.js"), "utf8").replace(/name: "ExamStdy",/, 'name: "Zebrand",').replace(/const NAME = "ExamStdy";/, 'const NAME = "Zebrand";');
        req.respond({ status: 200, contentType: "text/javascript; charset=utf-8", body });
      } else req.continue();
    });
    await p.goto(BASE + "/admin.html", { waitUntil: "load" });
    await p.waitForFunction(() => document.body.dataset.ready === "1", { timeout: 20000 }).catch(() => {});
    const h = await head(p);
    check(h.title === "Zebrand · Insights" && h.h1 === "Zebrand Insights", "brand swap: data-brand renames title and heading", h);
    await p.close();
  } finally {
    await browser.close();
    server.close();
  }
  info("alias requests: " + JSON.stringify(requests.filter(x => /insights/.test(x.path))));
  process.exitCode = L.summary() ? 1 : 0;
})().catch((e) => { console.error(e); process.exit(1); });
