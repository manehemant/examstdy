#!/usr/bin/env node
/*
 * First-time guidance (core/tour.js, platform E1.8) in real Chrome.
 *   node tests/tour-test.js [scenario ...]
 * Scenarios: once returning esc keyboard overflow showme demo notour
 * Needs the site at BASE_URL (default http://127.0.0.1:5500/); starts its own
 * static server there when nothing answers.
 * The tour is off in automated runs, so every page here opts in through the
 * test hook (tour: true), except where a scenario checks that it stays off.
 * Screenshots: tests/screenshots/tour-*.png
 */
const L = require("./lib");
const { check, info, sleep, BASE } = L;

const ON = { hook: { tour: true } };
const scenarios = {};

const tourState = (page) => page.evaluate(() => {
  const d = document.querySelector("dialog.tour");
  if (!d || !d.open) return { open: false };
  const card = d.querySelector(".tour-card"), spot = d.querySelector(".tour-spot");
  const r = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
  return {
    open: true,
    role: d.getAttribute("role"),
    live: d.querySelector(".tour-body").getAttribute("aria-live"),
    count: d.querySelector(".tour-count").hidden ? "" : d.querySelector(".tour-count").textContent,
    text: d.querySelector(".tour-text").textContent,
    next: d.querySelector(".tour-next").textContent,
    backShown: !d.querySelector(".tour-back").hidden, skipShown: !d.querySelector(".tour-skip").hidden,
    focusInside: d.contains(document.activeElement),
    focusNext: document.activeElement === d.querySelector(".tour-next"),
    side: card.dataset.side, card: r(card), spot: spot.hidden ? null : r(spot),
    vw: document.documentElement.clientWidth, vh: innerHeight,
    scrollW: document.documentElement.scrollWidth,
  };
});
const rectOf = (page, sel) => page.$eval(sel, e => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom }; });
// The spot is the target's box plus 6px on each side.
const spotsOn = (s, r) => !!s.spot && Math.abs(s.spot.l + 6 - r.l) < 2 && Math.abs(s.spot.t + 6 - r.t) < 2 && Math.abs(s.spot.r - 6 - r.r) < 2;
const settle = () => sleep(700); // smooth scrolling and the card's move

async function freshDashboard(opts = ON, url = BASE, viewport) {
  const { browser } = await L.launch({ ...opts, viewport });
  const page = await browser.newPage();
  const log = L.instrument(page);
  await page.goto(url, { waitUntil: "networkidle0" });
  await L.waitScreen(page, "onboarding");
  return { browser, page, log };
}
async function skipOnboarding(page) {
  await page.click("#onboardSkip");
  await L.waitScreen(page, "landing");
  await settle();
}

// ── A new profile sees the tour once; every step; Back, Skip, the profile flag ──
scenarios.once = async () => {
  const { browser, page, log } = await freshDashboard();
  check((await tourState(page)).open === false, "no tour on the onboarding screen");
  await skipOnboarding(page);
  let s = await tourState(page);
  check(s.open, "tour opens right after onboarding", s);
  check(s.role === "dialog" && s.live === "polite", "role=dialog and an aria-live step line", s);
  check(s.count === "Step 1 of 5", "step counter reads Step 1 of 5", s.count);
  check(s.focusInside, "focus moves into the step");
  check(s.focusNext, "the tour opens with focus on Next, so Enter moves it on");
  check(s.backShown && s.skipShown, "Back and Skip tour are shown");
  check(spotsOn(s, await rectOf(page, "#todayCard")), "step 1 highlights #todayCard", s.spot);
  check(/Start here/.test(s.text), "step 1 text", s.text);
  await L.shot(page, "tour-1280-step1", false);
  const want = ["#progressChart", "#fullTest", "#settingsBtn", "#planTasks .task-start"];
  const texts = [s.text];
  for (let i = 0; i < want.length; i++) {
    await page.click("dialog.tour .tour-next");
    await settle();
    s = await tourState(page);
    texts.push(s.text);
    check(s.count === `Step ${i + 2} of 5`, `step ${i + 2} counter`, s.count);
    check(spotsOn(s, await rectOf(page, want[i])), `step ${i + 2} highlights ${want[i]}`, s.spot);
    check(s.side && s.side !== "sheet", `step ${i + 2} is a pop-over on desktop (${s.side})`);
    if (i === 1) await L.shot(page, "tour-1280-step3", false);
  }
  info("texts: " + texts.join(" | "));
  // PSAT 8/9 was taken off the offer (tests/no-psat89-test.js): the pack's default test names the exam.
  check(/follow the PSAT\/NMSQT & PSAT 10 format/.test(texts[2]), "mock step names the exam from the pack", texts[2]);
  check(s.next === "Start today's practice", "last step's button is Start today's practice", s.next);
  await page.click("dialog.tour .tour-back");
  await settle();
  check((await tourState(page)).count === "Step 4 of 5", "Back goes to the step before");
  await page.click("dialog.tour .tour-skip");
  await sleep(200);
  check(!(await tourState(page)).open, "Skip tour closes it");
  const prof = await page.evaluate(() => JSON.parse(localStorage.getItem("sat-prep-profile")));
  check(prof.tourSeen === 1, "profile stores tourSeen: 1", prof);
  await page.reload({ waitUntil: "networkidle0" });
  await L.waitScreen(page, "landing");
  await settle();
  check(!(await tourState(page)).open, "not shown again after a reload");
  check(log.errors.length === 0 && log.console.length === 0, "no page errors or console errors", log.errors.concat(log.console));
  await browser.close();
};

// ── Returning users who have scores never get it ──
scenarios.returning = async () => {
  const { browser } = await L.launch(ON);
  const page = await browser.newPage();
  const log = L.instrument(page);
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await page.evaluate(() => {
    const d = new Date().toISOString().slice(0, 10);
    localStorage.setItem("sat-prep-scores", JSON.stringify({ [d]: { irt: { rw: [0.4], math: [0.4] } } }));
  });
  await page.reload({ waitUntil: "networkidle0" });
  await L.waitScreen(page, "landing");
  await settle();
  check(!(await tourState(page)).open, "returning user with scores lands on the dashboard without a tour");
  // Even where the tour would start (onboarding done, demo landing), scores count as seen.
  await page.evaluate(() => maybeStartTour());
  await settle();
  check(!(await tourState(page)).open, "maybeStartTour() does nothing when there are scores");
  const prof = await page.evaluate(() => localStorage.getItem("sat-prep-profile"));
  check(!prof || !/tourSeen/.test(prof), "nothing written to the profile for them", prof);
  check(log.errors.length === 0, "no page errors", log.errors);
  await browser.close();
};

// ── Esc closes it and focus goes back; replay from Settings ──
scenarios.esc = async () => {
  const { browser, page, log } = await freshDashboard();
  await skipOnboarding(page);
  check((await tourState(page)).open, "tour open");
  await page.click("dialog.tour .tour-next");
  await settle();
  await page.keyboard.press("Escape");
  await sleep(200);
  check(!(await tourState(page)).open, "Esc closes the tour");
  check(await page.evaluate(() => !document.querySelector("dialog.tour").contains(document.activeElement)), "focus left the closed tour");
  // Replay
  await L.clickVisible(page, "#settingsBtn, #appNav [data-nav=settings]");
  await sleep(200);
  check(await L.visible(page, "#helpTour") && await L.visible(page, "#helpFind"), "Settings shows Take the tour and Where do I find…?");
  await page.click("#helpTour");
  await settle();
  const s = await tourState(page);
  check(s.open && s.count === "Step 1 of 5", "Take the tour replays it from step 1", s);
  check(await page.evaluate(() => !document.getElementById("settingsDialog").open), "Settings closes for the replay");
  await page.keyboard.press("Escape");
  await sleep(200);
  check(await page.evaluate(() => document.activeElement && document.activeElement.id), "focus returns to the page after the replay") ;
  info("focus after replay: #" + await page.evaluate(() => document.activeElement.id));
  check(log.errors.length === 0 && log.console.length === 0, "no page errors or console errors", log.errors.concat(log.console));
  await browser.close();
};

// ── Keyboard only: onboarding, every step, Start today's practice ──
scenarios.keyboard = async () => {
  const { browser, page, log } = await freshDashboard();
  await page.focus("#onboardSkip");
  await page.keyboard.press("Enter");
  await L.waitScreen(page, "landing");
  await settle();
  check((await tourState(page)).focusInside, "focus is in the tour");
  // Tab cycles inside the modal tour (Skip, Back, Next).
  const seen = new Set();
  for (let i = 0; i < 4; i++) { await page.keyboard.press("Tab"); seen.add(await page.evaluate(() => document.querySelector("dialog.tour").contains(document.activeElement))); }
  check(seen.size === 1 && seen.has(true), "Tab keeps focus inside the tour");
  await page.focus("dialog.tour .tour-next");
  for (let i = 0; i < 4; i++) { await page.keyboard.press("Enter"); await settle(); }
  const s = await tourState(page);
  check(s.count === "Step 5 of 5", "Enter on Next reaches the last step", s.count);
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => !document.getElementById("quiz").hidden || !document.getElementById("loading").hidden, { timeout: 10000 }).catch(() => {});
  await L.waitScreen(page, "quiz").catch(() => {});
  const scr = (await L.screen(page)).join();
  check(scr === "quiz", "Start today's practice opens today's first set", scr);
  check(!(await tourState(page)).open, "tour closed");
  check(log.errors.length === 0, "no page errors", log.errors);
  await browser.close();
};

// ── No horizontal scroll at 390 and 1280 with the tour open (light and dark) ──
scenarios.overflow = async () => {
  for (const [w, h] of [[390, 844], [1280, 800]]) {
    for (const theme of ["light", "dark"]) {
      const { browser, page, log } = await freshDashboard(ON, BASE, { width: w, height: h });
      await page.evaluate((t) => localStorage.setItem("sat-prep-settings", JSON.stringify({ theme: t })), theme);
      await page.reload({ waitUntil: "networkidle0" });
      await L.waitScreen(page, "onboarding");
      await skipOnboarding(page);
      const bad = [];
      for (let i = 1; i <= 5; i++) {
        const s = await tourState(page);
        if (!s.open) { bad.push("closed at step " + i); break; }
        const inView = s.card.l >= -0.5 && s.card.r <= s.vw + 0.5 && s.card.t >= -0.5 && s.card.b <= s.vh + 0.5;
        if (s.scrollW > s.vw || !inView) bad.push({ step: i, scrollW: s.scrollW, vw: s.vw, card: s.card });
        if (w < 1024 && s.side !== "sheet") bad.push({ step: i, side: s.side });
        // Phones: the sheet doesn't cover the target: a bottom sheet below it, or
        // (web layout) a top sheet above a target in the bottom tab bar.
        if (w < 1024 && s.spot && s.spot.t + 6 > s.card.t && s.spot.t + 6 < s.card.b) bad.push({ step: i, spotTop: s.spot.t, sheetTop: s.card.t, sheetBottom: s.card.b });
        if (theme === "light" && (i === 1 || i === 3)) await L.shot(page, `tour-${w}-step${i}`, false);
        if (theme === "dark" && i === 2) await L.shot(page, `tour-${w}-dark-step${i}`, false);
        if (i < 5) { await page.click("dialog.tour .tour-next"); await settle(); }
      }
      check(bad.length === 0, `${w}px ${theme}: no horizontal scroll, the card on screen${w < 1024 ? ", a bottom sheet below the target" : ""}`, bad);
      check(log.errors.length === 0, `${w}px ${theme}: no page errors`, log.errors);
      await browser.close();
    }
  }
};

// ── "Where do I find…?": search, Show me on the dashboard and in Settings ──
scenarios.showme = async () => {
  for (const [w, h] of [[1280, 800], [390, 844]]) {
    const { browser, page, log } = await freshDashboard(ON, BASE, { width: w, height: h });
    await skipOnboarding(page);
    await page.keyboard.press("Escape");
    await sleep(200);
    await L.clickVisible(page, "#settingsBtn, #appNav [data-nav=settings]");
    await sleep(200);
    await page.click("#helpFind");
    await sleep(200);
    const items = await page.$$eval("dialog.tour-find [data-find-item]", els => els.map(e => e.querySelector(".find-name").textContent));
    info(w + "px tasks: " + items.join(", "));
    check(items.length >= 7 && items.includes("See my mistakes") && items.includes("Download my data"), w + "px: the panel lists the tasks", items);
    if (w === 1280) await L.shot(page, "tour-find-1280", false);
    await page.type("dialog.tour-find [data-find-q]", "mistake");
    const vis = await page.$$eval("dialog.tour-find [data-find-item]", els => els.filter(e => !e.hidden).map(e => e.querySelector(".find-name").textContent));
    check(vis.length === 1 && vis[0] === "See my mistakes", w + "px: search narrows the list", vis);
    await page.click("dialog.tour-find [data-find='find.mistakes']");
    await settle();
    let s = await tourState(page);
    check(s.open && !s.count && !s.backShown && s.next === "Got it", w + "px: Show me opens one highlight", s);
    check(await page.evaluate(() => !document.getElementById("settingsDialog").open), w + "px: Settings closed to show a dashboard card");
    check(spotsOn(s, await rectOf(page, "#mistakeBank")), w + "px: Show me highlights #mistakeBank", s.spot);
    if (w === 1280) await L.shot(page, "tour-showme-mistakes-1280", false);
    await page.click("dialog.tour .tour-next");
    await sleep(200);
    // A task inside Settings
    await L.clickVisible(page, "#settingsBtn, #appNav [data-nav=settings]");
    await sleep(200);
    await page.click("#helpFind");
    await sleep(200);
    await page.type("dialog.tour-find [data-find-q]", "download");
    await page.click("dialog.tour-find [data-find='find.export']");
    await settle();
    s = await tourState(page);
    check(await page.evaluate(() => document.getElementById("settingsDialog").open), w + "px: Settings opens for a Settings task");
    check(spotsOn(s, await rectOf(page, "#acctExport")), w + "px: Show me highlights #acctExport", s.spot);
    check(s.scrollW <= s.vw, w + "px: no horizontal scroll", s);
    await L.shot(page, `tour-showme-export-${w}`, false);
    await page.keyboard.press("Escape");
    await sleep(200);
    check(await page.evaluate(() => document.activeElement && document.activeElement.id) === "acctExport", w + "px: focus goes to the shown control");
    // The last link in Settings (Privacy notice) must still show above the sheet.
    await page.click("#helpFind");
    await sleep(200);
    await page.type("dialog.tour-find [data-find-q]", "privacy");
    await page.click("dialog.tour-find [data-find='find.privacy']");
    await settle();
    s = await tourState(page);
    {
      const pr = await rectOf(page, "#accountSettings a[href^='privacy.html']");
      check(spotsOn(s, pr) && (s.side !== "sheet" || pr.b <= s.card.t), w + "px: Show me Privacy notice keeps the link above the sheet", { link: pr, card: s.card, side: s.side });
    }
    await page.keyboard.press("Escape");
    await sleep(200);
    // Nothing found
    await page.click("#helpFind");
    await sleep(200);
    await page.type("dialog.tour-find [data-find-q]", "zzzz");
    check(await L.visible(page, "dialog.tour-find [data-find-none]"), w + "px: a line says nothing matches");
    check(log.errors.length === 0 && log.console.length === 0, w + "px: no page errors or console errors", log.errors.concat(log.console));
    await browser.close();
  }
};

// ── A new demo visitor (no onboarding) gets it on the first dashboard ──
// Demo mode needs DEMO_MODE on a non-local host; here only the page's view of
// it (SATPREP_BACKEND.isDemo, what script.js reads) is switched on.
scenarios.demo = async () => {
  const { browser } = await L.launch(ON);
  const page = await browser.newPage();
  const log = L.instrument(page);
  await page.evaluateOnNewDocument(() => {
    let b;
    Object.defineProperty(window, "SATPREP_BACKEND", { configurable: true, get: () => b, set: (v) => { b = v; if (v) v.isDemo = () => true; } });
  });
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await L.waitScreen(page, "landing");
  await settle();
  const s = await tourState(page);
  check(s.open && s.count === "Step 1 of 5", "demo visitor: tour on the first dashboard view", s);
  await page.keyboard.press("Escape");
  await page.reload({ waitUntil: "networkidle0" });
  await L.waitScreen(page, "landing");
  await settle();
  check(!(await tourState(page)).open, "demo visitor: not again on the next visit");
  check(log.errors.length === 0, "no page errors", log.errors);
  await browser.close();
};

// ── Off under ?notour=1 and in automated runs without the hook ──
scenarios.notour = async () => {
  const sep = BASE.includes("?") ? "&" : "?";
  for (const [label, opts, url] of [["?notour=1", ON, BASE + sep + "notour=1"], ["automation, no hook", {}, BASE]]) {
    const { browser, page, log } = await freshDashboard(opts, url);
    await skipOnboarding(page);
    check(!(await tourState(page)).open, label + ": no tour after onboarding");
    check(await page.evaluate(() => document.getElementById("settingsHelp").hidden), label + ": no help links in Settings");
    const prof = await page.evaluate(() => localStorage.getItem("sat-prep-profile"));
    check(!/tourSeen/.test(prof || ""), label + ": profile untouched", prof);
    check(log.errors.length === 0, label + ": no page errors", log.errors);
    await browser.close();
  }
};

(async () => {
  const port = Number(new URL(BASE).port || 80);
  if (!(await L.waitServer(BASE, 500))) { L.serveStatic(L.ROOT, port); await L.waitServer(BASE); }
  const want = process.argv.slice(2);
  for (const name of want.length ? want : Object.keys(scenarios)) {
    console.log("\n== " + name);
    try { await scenarios[name](); } catch (e) { check(false, name + " crashed", String(e && e.stack || e)); }
  }
  process.exit(L.summary() ? 1 : 0);
})();
