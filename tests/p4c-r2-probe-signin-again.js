#!/usr/bin/env node
// Round-2 retest probe: the p4c-xbrowser-test.js flow (sign up, confirm, 3
// answers, sync, add a report contact, sign out, sign in with the password)
// in Chrome, Firefox or WebKit. Prints which panel shows after "sign in again"
// and samples it over 20 s.
//   PLAYWRIGHT=/path/to/playwright node tests/p4c-r2-probe-signin-again.js [chromium|firefox|webkit] [nocontact]
const pw = require("./lib").playwright(); // PLAYWRIGHT, else tests/ or SATPREP_TOOLS
const BASE = process.env.BASE_URL || "http://127.0.0.1:5500/";
const YEAR = new Date().getFullYear();
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const panelOf = (page) => page.evaluate(() => {
  if (document.getElementById("authScreen").hidden) return "app";
  const p = [...document.querySelectorAll("#authScreen [data-panel]")].find(x => !x.hidden);
  return p ? p.dataset.panel + (p.querySelector("[data-notice-title]") ? ": " + p.querySelector("[data-notice-title]").textContent : "") + (p.querySelector("[data-error]:not([hidden])") ? " err=" + p.querySelector("[data-error]").textContent : "") : null;
});
(async () => {
  const name = process.argv[2] || "chromium";
  const noContact = process.argv[3] === "nocontact";
  const browser = await pw[name].launch(name === "chromium" ? { channel: "chrome" } : {});
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errors = [];
  page.on("dialog", d => d.accept().catch(() => {}));
  page.on("pageerror", e => errors.push(String(e.message || e)));
  page.on("console", m => { if (m.type() === "error") errors.push("console: " + m.text()); });
  await page.goto(BASE, { waitUntil: "networkidle" });
  const email = `again-${name}-${Date.now()}@example.com`;
  await page.click('[data-panel="signin"] [data-go="signup"]');
  for (const [k, v] of Object.entries({ email, password: "correct-horse-1" })) await page.fill(`[data-panel="signup"] [name=${k}]`, v);
  await page.selectOption('[data-panel="signup"] [name=birthYear]', String(YEAR - 30));
  await page.selectOption('[data-panel="signup"] [name=country]', "US");
  await page.selectOption('[data-panel="signup"] [name=grade]', "10").catch(() => {});
  await page.click('[data-panel="signup"] .auth-submit');
  await sleep(800);
  let link = null;
  for (let i = 0; i < 30 && !link; i++) { const m = (await page.evaluate(() => SATPREP_ACCOUNT.backend.outbox())).find(x => x.to === email); if (m) link = m.links[0].url; else await sleep(200); }
  await page.goto(link, { waitUntil: "networkidle" });
  await page.waitForFunction(() => document.getElementById("authScreen").hidden && typeof showScreen === "function", null, { timeout: 20000 });
  if (await page.evaluate(() => !document.getElementById("onboarding").hidden)) await page.click("#onboardSkip");
  await page.click(".section-card[data-section=math]");
  await page.waitForFunction(() => !document.getElementById("quiz").hidden);
  for (let i = 0; i < 3; i++) {
    const { correct, spr, ans } = await page.evaluate(() => { const q = currentQuestions[currentIndex]; return { correct: q.correct, spr: !!q._spr, ans: q.answers && q.answers[0] }; });
    if (spr) await page.fill("#sprInput", i ? "99999" : String(ans));
    else { const opts = await page.$$("#options .option"); await opts[i ? (correct + 1) % opts.length : correct].click(); }
    await page.click("#submitBtn"); await sleep(300);
    if (i < 2) { await page.click("#nextBtn"); await sleep(150); }
  }
  await page.click("#backBtn").catch(() => {});
  await sleep(400);
  console.log("sync:", JSON.stringify(await page.evaluate(() => SATPREP_ACCOUNT.engine.syncNow().then(x => ({ ok: x.ok, pushed: x.pushed })))));
  await page.waitForFunction(() => !document.getElementById("landing").hidden, null, { timeout: 10000 }).catch(() => console.log("not on landing"));
  await page.click("#settingsBtn");
  if (!noContact) {
    await page.fill("#acctAddEmail", "tutor-" + name + "@example.com");
    await page.press("#acctAddEmail", "Enter");
    await page.waitForFunction(() => document.querySelectorAll("#acctContacts li").length === 1, null, { timeout: 8000 }).catch(() => console.log("contact not added"));
  }
  await page.click("#acctSignOut");
  await sleep(1500);
  console.log("after sign-out:", await panelOf(page), JSON.stringify(await page.evaluate(() => Object.keys(localStorage).sort())));
  await page.fill('[data-panel="signin"] [name=email]', email);
  await page.fill('[data-panel="signin"] [name=password]', "correct-horse-1");
  await page.click('[data-panel="signin"] .auth-submit');
  for (const t of [500, 2000, 5000, 12000]) { await sleep(t); console.log(`+${t}ms panel:`, await panelOf(page)); }
  console.log("state:", JSON.stringify(await page.evaluate(() => ({ appMainHidden: document.getElementById("appMain").hidden, showScreen: typeof showScreen, owner: localStorage.getItem("satprep:owner"), session: localStorage.getItem("satprep:mock-session"), locked: document.body.dataset.locked || null, keys: Object.keys(localStorage).sort() }))));
  console.log("errors:", JSON.stringify(errors));
  await page.screenshot({ path: __dirname + `/screenshots/p4c-r2-signin-again-${name}.png` });
  await browser.close();
})();
