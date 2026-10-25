#!/usr/bin/env node
// Contrast of the button-style links on confirm.html ("Get new links",
// "Withdraw consent and delete the account") and its primary button, in light
// and dark colour schemes. Usage: node tests/r5-contrast-probe.js [base]
const L = require("./lib");
const BASE = process.argv[2] || "http://127.0.0.1:5520/";
(async () => {
  const { browser } = await L.launch({ autologin: false });
  const p = await browser.newPage();
  for (const scheme of ["light", "dark"]) {
    await p.emulateMediaFeatures([{ name: "prefers-color-scheme", value: scheme }]);
    await p.goto(BASE + "confirm.html?a=manage&backend=mock#t=" + "ab".repeat(24), { waitUntil: "networkidle0" });
    await L.sleep(800);
    const out = await p.evaluate(() => {
      const rgb = (s) => (s.match(/[\d.]+/g) || []).map(Number);
      const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
      return [...document.querySelectorAll("#cfExtra a.btn, #cfGo")].filter(e => e.offsetParent).map(e => {
        const cs = getComputedStyle(e);
        return { text: e.textContent, tag: e.tagName, cls: e.className, color: cs.color, bg: cs.backgroundColor, ratio: +ratio(rgb(cs.color), rgb(cs.backgroundColor)).toFixed(2) };
      });
    });
    for (const o of out) console.log(scheme, JSON.stringify(o));
    await L.shot(p, "r5-contrast-getlinks-" + scheme, false);
    // the app's own primary button for comparison
    const ref = await p.evaluate(() => { const b = document.createElement("button"); b.className = "btn btn-primary"; b.textContent = "x"; document.querySelector(".confirm-card").appendChild(b); const cs = getComputedStyle(b); return { color: cs.color, bg: cs.backgroundColor }; });
    console.log(scheme, "button.btn-primary for comparison", JSON.stringify(ref));
  }
  await browser.close();
})();
