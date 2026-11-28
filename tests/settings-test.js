#!/usr/bin/env node
// Settings dialog: System theme follows the OS live, persistence, Esc/backdrop close,
// plus a weak-spot topic containing a null entry.   node tests/settings-test.js
const L = require("./lib");
const { check, info, sleep, BASE } = L;

(async () => {
  const { browser } = await L.launch();
  const page = await browser.newPage();
  const log = L.instrument(page);
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "dark" }]);
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await page.click("#onboardSkip");
  check(await page.evaluate(() => document.documentElement.dataset.theme) === "dark", "System theme follows OS dark on first load");
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }]);
  await sleep(200);
  check(await page.evaluate(() => document.documentElement.dataset.theme) === "light", "System theme follows OS change live");
  await L.clickVisible(page, "#settingsBtn, #appNav [data-nav=settings]");
  check(await page.evaluate(() => settingsForm.elements.theme.value) === "system", "dialog shows System selected by default");
  await page.click('.segmented input[value=dark] + span');
  await page.click('.segmented input[value=l] + span');
  const st = await page.evaluate(() => ({ theme: document.documentElement.dataset.theme, fs: document.documentElement.dataset.fontSize, meta: document.querySelector('meta[name="theme-color"]').content, stored: localStorage.getItem("sat-prep-settings") }));
  check(st.theme === "dark" && st.fs === "l", "Dark + Large applied immediately", st);
  info("theme-color meta in dark: " + st.meta);
  await page.keyboard.press("Escape");
  check(await page.evaluate(() => !settingsDialog.open), "Esc closes settings");
  await L.clickVisible(page, "#settingsBtn, #appNav [data-nav=settings]");
  await page.mouse.click(5, 5); // backdrop
  await sleep(100);
  check(await page.evaluate(() => !settingsDialog.open), "backdrop click closes settings");
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }]);
  await page.reload({ waitUntil: "networkidle0" });
  const firstPaint = await page.evaluate(() => [document.documentElement.dataset.theme, document.documentElement.dataset.fontSize]);
  check(firstPaint[0] === "dark" && firstPaint[1] === "l", "Dark/Large persist across reload (OS light)", firstPaint);
  // Light explicit while OS dark
  await L.clickVisible(page, "#settingsBtn, #appNav [data-nav=settings]");
  await page.click('.segmented input[value=light] + span');
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "dark" }]);
  await sleep(200);
  check(await page.evaluate(() => document.documentElement.dataset.theme) === "light", "explicit Light ignores OS dark");
  await page.keyboard.press("Escape");
  // Goal save error in settings
  await L.clickVisible(page, "#settingsBtn, #appNav [data-nav=settings]");
  await page.$eval("#settingsTarget", el => { el.value = "1445"; });
  await page.click("#settingsForm button[type=submit]");
  check(await page.evaluate(() => !document.getElementById("settingsError").hidden), "settings rejects target 1445");
  await page.$eval("#settingsTarget", el => { el.value = "1440"; });
  await page.click("#settingsForm button[type=submit]");
  check(await page.evaluate(() => document.getElementById("settingsError").hidden && !document.getElementById("settingsSaved").hidden), "settings accepts 1440 and shows Saved");
  await page.keyboard.press("Escape");

  // Weak-spot topic with a null entry (schema already 2)
  await page.evaluate(() => { localStorage.setItem("sat-prep-schema", "2"); localStorage.setItem("sat-prep-mistakes", JSON.stringify({ geometry: [null, { id: "mdeadbeef00", timesMissed: 1, timesFixed: 0 }] })); });
  await page.reload({ waitUntil: "networkidle0" });
  await page.click('.mb-topic[data-bank-topic="geometry"]');
  await sleep(2000);
  const r = await page.evaluate(() => ({ screen: ["landing", "loading", "quiz"].filter(i => !document.getElementById(i).hidden)[0], err: document.getElementById("loadingError").hidden ? null : document.getElementById("loadingError").textContent, label: document.getElementById("sectionLabel").textContent }));
  info("weak-spot topic with [null, unknown id]: " + JSON.stringify(r) + " console: " + log.console.join(" | "));
  const after = await page.evaluate(() => localStorage.getItem("sat-prep-mistakes"));
  info("stored mistakes after clicking it: " + after);
  check(!r.err, "weak-spot with null/unknown entries shows no bogus connection error", r);
  check(!after || !after.includes("mdeadbeef00"), "unresolvable weak-spot ID pruned", after);
  // a topic with one real + one unknown ID
  await page.click("#backBtn").catch(() => {});
  await page.evaluate(() => { const q = sectionData.math.byTopic.geometry[0]; localStorage.setItem("sat-prep-mistakes", JSON.stringify({ geometry: [{ id: q._id, timesMissed: 1, timesFixed: 0 }, { id: "m0000000000", timesMissed: 1, timesFixed: 0 }, null, 7, { id: 5 }], bogusTopic: [{ id: q._id }] })); });
  await page.reload({ waitUntil: "networkidle0" });
  const cnt = await page.$$eval(".mb-topic", b => b.map(x => x.dataset.bankTopic + ":" + x.querySelector(".mb-topic-count").textContent));
  info("landing bank before review: " + cnt.join(" | "));
  check(cnt.length === 1 && cnt[0].startsWith("geometry"), "unknown topic and malformed entries ignored on landing", cnt);
  await page.click('.mb-topic[data-bank-topic="geometry"]');
  await L.waitScreen(page, "quiz", 10000).catch(() => {});
  const lab = await page.$eval("#sectionLabel", e => e.textContent);
  check(/1 missed(, 1 due)? \+ 9 new/.test(lab), "review contains the 1 real missed question + 9 new", lab);
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("sat-prep-mistakes")));
  check(JSON.stringify(Object.keys(stored)) === '["geometry"]' && stored.geometry.length === 1, "storage pruned to the resolvable entry", stored);
  check(log.errors.length === 0, "no page errors in settings test", log.errors);
  process.exit(L.summary() ? 1 : 0);
})();
