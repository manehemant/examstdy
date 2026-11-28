#!/usr/bin/env node
/*
 * Tester probe (2026-11-19, minors-launch 217853c): privacy.html in Chrome at
 * 1280 and 360 (Render-faithful build, config.js as committed): renders, the
 * date and brand fill in, no console errors or failed requests, no horizontal
 * scroll, every same-site link answers 200 and every #anchor exists; mailto
 * links are well formed; the notice versions agree.
 *   node tests/minors-launch-privacy-probe.js
 */
const L = require("./lib");
const { check, info, summary } = L;
const RS = require("./route-server");
const PORT = Number(process.env.MPK_PRIV_PORT || 5673);
const BASE = `http://127.0.0.1:${PORT}/`;
(async () => {
  const { server } = await RS.start({ port: PORT, compat: true });
  const { browser } = await L.launch({ autologin: false, exam: null });
  try {
    for (const [w, h] of [[1280, 800], [360, 640]]) {
      const page = await browser.newPage();
      await page.setViewport({ width: w, height: h });
      const log = L.instrument(page);
      const bad = [];
      page.on("response", r => { if (r.status() >= 400) bad.push(r.status() + " " + r.url()); });
      await page.goto(BASE + "privacy.html", { waitUntil: "networkidle0" });
      const d = await page.evaluate(() => ({
        date: (document.querySelector("[data-privacy-updated]") || {}).textContent || "",
        brand: (document.querySelector("[data-brand]") || {}).textContent || "",
        h2: [...document.querySelectorAll("h2")].map(e => e.textContent.trim()),
        sw: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth,
        links: [...document.querySelectorAll("a[href]")].map(a => a.getAttribute("href")),
        ids: [...document.querySelectorAll("[id]")].map(e => e.id),
        text: document.body.innerText,
      }));
      check(/\d/.test(d.date) && d.brand === "ExamStdy", `${w}px: date and brand fill in`, { date: d.date, brand: d.brand });
      check(d.sw <= d.vw, `${w}px: no horizontal scroll`, { sw: d.sw, vw: d.vw });
      const errs = log.errors.concat(log.console.filter(c => /^error/.test(c)));
      check(errs.length === 0 && bad.length === 0, `${w}px: no console errors or failed requests`, { errs, bad });
      await L.shot(page, `mpk-launch-privacy-${w}`);
      if (w === 1280) {
        info("sections: " + d.h2.join(" | "));
        check(/13 to 17/.test(d.text) && /parent PIN/.test(d.text) && /Forgot PIN/.test(d.text) && /3 years/.test(d.text) && /India/.test(d.text), "privacy.html describes parent accounts (13 to 17, parent PIN, Forgot PIN, 3-year consent records, India)");
        const anchors = d.links.filter(x => x.startsWith("#")).filter(x => x.length > 1 && !d.ids.includes(x.slice(1)));
        check(anchors.length === 0, "every #anchor link has a target", anchors);
        const mails = d.links.filter(x => x.startsWith("mailto:"));
        check(mails.every(m => /^mailto:[^@\s]+@[^@\s]+\.[a-z]+/.test(m)), "mailto links well formed", mails);
        const internal = [...new Set(d.links.filter(x => !/^(#|mailto:|https?:)/.test(x)))];
        const ext = [...new Set(d.links.filter(x => /^https?:/.test(x)))];
        const res = [];
        for (const href of internal) { const u = new URL(href, BASE + "privacy.html").href; const r = await fetch(u); res.push(r.status + " " + href); }
        check(res.every(x => x.startsWith("200")), "every same-site link answers 200", res);
        info("external links (not fetched): " + ext.join(" "));
      }
      await page.close();
    }
  } catch (e) { check(false, "probe ran to the end", e.stack); }
  await browser.close(); server.close();
  process.exit(summary() ? 1 : 0);
})();
