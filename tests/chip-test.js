#!/usr/bin/env node
// Topic chips in the practice dialog: does any label spill outside its chip? Tools row height at phone widths.
const L = require("./lib");
const { check, info, sleep, BASE } = L;
(async () => {
  const { browser } = await L.launch();
  for (const [w, h] of [[360, 640], [375, 667], [390, 844], [430, 900]]) for (const fs of ["s", "m", "l"]) {
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: h, isMobile: true, hasTouch: true });
    await page.goto(BASE + "p", { waitUntil: "domcontentloaded" }).catch(() => {});
    await page.evaluate((fs) => { localStorage.clear(); localStorage.setItem("sat-prep-settings", JSON.stringify({ theme: "light", fontSize: fs })); localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true })); }, fs);
    await page.goto(BASE, { waitUntil: "networkidle0" });
    await page.click('[data-options-for="math"]');
    await sleep(400);
    const spill = await page.evaluate(() => [...document.querySelectorAll(".topic-chip")].map(c => {
      const cr = c.getBoundingClientRect(); const range = document.createRange(); const span = c.querySelector("span"); range.selectNodeContents(span);
      const tr = range.getBoundingClientRect(); return { t: span.textContent, over: Math.round(tr.right - cr.right) };
    }).filter(x => x.over > 0));
    const tag = `${w}x${h}-${fs}`;
    check(spill.length === 0, `${tag}: topic chip labels stay inside their chips`, spill);
    if (spill.length && fs === "l") await L.shot(page, `bug-chip-overflow-${tag}`, false);
    await page.keyboard.press("Escape");
    await page.click(".section-card[data-section=math]");
    await L.waitScreen(page, "quiz");
    const rows = await page.evaluate(() => { const t = document.querySelector(".q-tools"); const tops = new Set([...t.children].filter(c => c.getBoundingClientRect().height).map(c => Math.round(c.getBoundingClientRect().top))); return { rows: tops.size, h: Math.round(t.getBoundingClientRect().height) }; });
    info(`${tag}: tools row ${rows.rows} line(s), ${rows.h}px`);
    await page.close();
  }
  await browser.close();
  process.exit(L.summary() ? 1 : 0);
})();
