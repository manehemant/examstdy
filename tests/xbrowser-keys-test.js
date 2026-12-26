#!/usr/bin/env node
/*
 * Keyboard scrolling of the quiz panes in Firefox and WebKit (Playwright), where
 * scroll areas don't behave alike: WebKit doesn't make them focusable or scroll
 * them from the keyboard on its own. Like xbrowser-test.js, point PLAYWRIGHT at an install:
 *   PLAYWRIGHT=/path/to/node_modules/playwright BASE_URL=http://127.0.0.1:5500/ node tests/xbrowser-keys-test.js
 * At 1280x800 (split panes) and 900x900 (one scrolling question area):
 *  - Tab reaches the passage and question panes, which are labelled regions
 *  - PageDown, Space, the arrows and End scroll the focused pane, and only it
 *  - a click in the passage text, then PageDown, scrolls the passage
 *  - after Next, focus is on the question pane (not scrolled), and A–D / Enter still work
 *  - Space on a focused pane scrolls; it doesn't select a choice
 */
const pw = require("./lib").playwright(); // PLAYWRIGHT, else tests/ or SATPREP_TOOLS
const BASE = process.env.BASE_URL || "http://127.0.0.1:5500/";
let pass = 0, fail = 0; const fails = [];
const check = (c, n, d) => { if (c) { pass++; console.log("  PASS " + n); } else { fail++; fails.push(n); console.log("  FAIL " + n + (d !== undefined ? "  " + JSON.stringify(d).slice(0, 500) : "")); } };

async function run(name, vp) {
  const browser = await pw[name].launch();
  const ctx = await browser.newContext({ viewport: { width: vp[0], height: vp[1] } });
  // Phase 4c: the app needs an account; the mock backend's test hook signs in (see tests/lib.js).
  // SAT as offered and opened at the root (paused since 2026-12-08: tests/lib.js's exam: "sat" and paused: false).
  await ctx.addInitScript(() => { window.SATPREP_TEST_HOOK = { backend: "mock", autologin: "9", exam: "sat", paused: false }; });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(String(e.message || e)));
  page.on("dialog", d => d.accept());
  await page.route(/desmos\.com/, r => r.abort());
  await page.goto(BASE + "x").catch(() => {});
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true })); });
  await page.goto(BASE, { waitUntil: "networkidle" });
  const tag = `${name}-${vp.join("x")}`;
  await page.click(".section-card[data-section=rw]");
  await page.waitForFunction(() => !document.getElementById("quiz").hidden, null, { timeout: 60000 });
  // Question 1: a very long passage; question 2: another passage question.
  await page.evaluate(() => {
    const qs = sectionData.reading.questions.filter(q => q.passage);
    let q = qs[0]; for (const x of qs) if (x.passage.length > q.passage.length) q = x;
    const long = { ...q, passage: Array(Math.max(5, Math.ceil(5000 / q.passage.length))).fill(q.passage).join("\n\n") }; // fixture: at least ~5000 characters (several pages tall)
    currentQuestions[0] = long; qStates[0] = newQState(long);
    currentQuestions[1] = { ...long, _id: long._id + "b" }; qStates[1] = newQState(currentQuestions[1]);
    renderQuestion(); focusQuestion();
  });
  await page.waitForTimeout(200);
  const split = vp[0] >= 1024;
  const regionOf = split ? "stimulusPane" : "questionCard";
  const info = await page.evaluate(() => ({ stimTab: stimulusPane.tabIndex, itemTab: itemPane.tabIndex, roles: [stimulusPane.getAttribute("role"), itemPane.getAttribute("role")], labels: [stimulusPane.getAttribute("aria-label"), itemPane.getAttribute("aria-label")], focus: document.activeElement.id }));
  check(info.stimTab === 0 && info.itemTab === 0 && info.roles.join() === "region,region" && info.labels.join() === "Passage,Question", `${tag}: both panes are focusable, labelled regions`, info);
  check(info.focus === "itemPane", `${tag}: the question pane has focus when the question opens`, info.focus);

  // Tab from the Menu button reaches the passage pane.
  await page.focus("#backBtn");
  const stops = [];
  for (let i = 0; i < 12; i++) { await page.keyboard.press("Tab"); stops.push(await page.evaluate(() => document.activeElement.id || document.activeElement.className.split(" ")[0])); }
  check(stops.includes("stimulusPane") && stops.includes("itemPane"), `${tag}: Tab reaches the passage and question panes`, stops);

  // Keys on the focused passage pane (or the one question area below 1024px).
  const top = () => page.evaluate((id) => document.getElementById(id).scrollTop, regionOf);
  await page.evaluate((id) => { document.getElementById(id).scrollTop = 0; stimulusPane.focus(); }, regionOf);
  await page.keyboard.press("PageDown"); await page.waitForTimeout(150);
  const a = await top();
  await page.keyboard.press("ArrowDown"); await page.waitForTimeout(150);
  const b = await top();
  await page.keyboard.press("Space"); await page.waitForTimeout(150);
  const c = await top();
  await page.keyboard.press("End"); await page.waitForTimeout(150);
  const d = await top();
  await page.keyboard.press("Home"); await page.waitForTimeout(150);
  const e = await top();
  const other = await page.evaluate(() => ({ item: itemPane.scrollTop, win: scrollY, sel: qStates[currentIndex].selected }));
  check(a > 0 && b > a && c > b && d >= c && e === 0, `${tag}: PageDown, ↓, Space, End and Home scroll the passage`, { a, b, c, d, e });
  check(other.win === 0 && other.sel === null && (!split || other.item === 0), `${tag}: only that pane scrolls; Space doesn't pick a choice`, other);

  // Click in the passage text, then PageDown.
  await page.evaluate((id) => { document.getElementById(id).scrollTop = 0; document.activeElement.blur(); }, regionOf);
  const box = await page.locator("#passageBox").boundingBox();
  await page.mouse.click(box.x + 30, box.y + 20);
  await page.waitForTimeout(150);
  await page.keyboard.press("PageDown"); await page.waitForTimeout(150);
  const afterClick = await page.evaluate((id) => ({ top: document.getElementById(id).scrollTop, focus: document.activeElement.id }), regionOf);
  check(afterClick.top > 0, `${tag}: after a click in the passage, PageDown scrolls it`, afterClick);

  // Shortcuts still work with a pane focused: B, Enter (submit), Enter (next).
  await page.evaluate(() => itemPane.focus());
  await page.keyboard.press("b"); await page.keyboard.press("Enter"); await page.waitForTimeout(200);
  const sub = await page.evaluate(() => ({ answered: !!qStates[0].answer, picked: qStates[0].answer && qStates[0].answer.picked }));
  check(sub.answered && sub.picked === 1, `${tag}: with a pane focused, B then Enter submits choice B`, sub);
  await page.waitForTimeout(450);
  await page.focus("#nextBtn"); await page.keyboard.press("Enter"); await page.waitForTimeout(250);
  const nx = await page.evaluate(() => ({ idx: currentIndex, focus: document.activeElement.id, itemTop: itemPane.scrollTop, cardTop: questionCard.scrollTop }));
  check(nx.idx === 1 && nx.focus === "itemPane" && nx.itemTop === 0 && nx.cardTop === 0, `${tag}: after Next, focus is on the question pane, scrolled to the top`, nx);
  await page.keyboard.press("PageDown"); await page.waitForTimeout(150);
  const after = await page.evaluate((id) => document.getElementById(id === "stimulusPane" ? "itemPane" : id).scrollTop, regionOf);
  const scrollable = await page.evaluate((id) => { const el = document.getElementById(id === "stimulusPane" ? "itemPane" : id); return el.scrollHeight > el.clientHeight + 1; }, regionOf);
  check(!scrollable || after > 0, `${tag}: PageDown right after Next scrolls the question side`, { scrollable, after });
  check(errors.length === 0, `${tag}: no page errors`, errors);
  await browser.close();
}

(async () => {
  for (const name of ["webkit", "firefox"]) {
    console.log("\n== " + name + " ==");
    for (const vp of [[1280, 800], [900, 900]]) {
      try { await run(name, vp); } catch (e) { check(false, `${name} ${vp.join("x")} crashed`, String(e.message || e).slice(0, 400)); }
    }
  }
  console.log(`\n${pass} passed, ${fail} failed`); fails.forEach(f => console.log("  - " + f));
  process.exit(fail ? 1 : 0);
})();
