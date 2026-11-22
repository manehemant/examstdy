#!/usr/bin/env node
/* Tester probe (content-release-1, 9350b10): production-noted levels that this release made stale.
   The P2 fixture (cr1-returning-probe.js) with the two still-servable weak spots already reviewed (due in 3 days):
   what does the student see? BASE_URL=http://127.0.0.1:5561/ node tests/cr1-stale-due-probe.js */
const fs = require("fs"), path = require("path"); const L = require("./lib"); const { check, info, sleep, BASE } = L;
(async () => {
  const st = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "cr1-returning-p2.json"), "utf8"));
  const m = JSON.parse(st["sat-prep-mistakes"]); const later = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);
  for (const arr of Object.values(m)) for (const x of arr) if (x.id === "mbd47ef121c" || x.id === "mbfb5c4d0e2") { x.due = later; x.timesFixed = 1; }
  st["sat-prep-mistakes"] = JSON.stringify(m);
  const { browser } = await L.launch({ autologin: "8", viewport: { width: 1280, height: 900 } });
  const page = await browser.newPage(); const log = L.instrument(page);
  await page.goto(BASE, { waitUntil: "load" }); await L.skipOnboarding(page).catch(() => {}); await L.waitScreen(page, "landing");
  await page.evaluate((st) => { for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v); }, st);
  await page.reload({ waitUntil: "load" }); await L.waitScreen(page, "landing"); await sleep(6000);
  const due0 = await page.evaluate(() => document.getElementById("mbDue").textContent.trim());
  await L.shot(page, "cr1/stale-due-landing-1280", false);
  info("landing due: " + due0);
  const outs = [];
  for (let i = 0; i < 3; i++) {
    await page.evaluate(() => { showScreen("landing"); startDueReview(); }); await sleep(4000);
    outs.push(await page.evaluate(() => ({ sec: currentSection, n: (currentQuestions || []).length, due: dueItems().length,
      msg: [...document.querySelectorAll("*")].filter(e => /Reload to review|Nothing due|set aside|retired in a/.test(e.textContent) && e.children.length < 4 && e.offsetParent).map(e => e.textContent.trim().slice(0, 220)).slice(0, 2) })));
    await L.shot(page, "cr1/stale-due-review-" + i, false);
  }
  info(JSON.stringify(outs));
  const due1 = await page.evaluate(() => { showScreen("landing"); renderLanding(); return document.getElementById("mbDue").textContent.trim(); });
  info("landing due after: " + due1);
  check(!/due today/.test(due1), "after the reviews nothing unreviewable is still 'due today'", due1);
  check(!outs.some(o => o.msg.some(t => /newer version/.test(t))), "no 'from a newer version' message", outs.map(o => o.msg));
  check(log.errors.length === 0, "no page errors", log.errors.slice(0, 3));
  await browser.close(); process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
