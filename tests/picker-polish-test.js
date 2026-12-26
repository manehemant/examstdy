#!/usr/bin/env node
/*
 * The exam picker after the owner's "Olympiad" search (picker polish, 2026-11-17):
 *   unit      EXAM_SEARCH.family: every Olympiad alias (English, codes, Hindi and
 *             Marathi) is the "olympiads" family; offered exams and near words
 *             ("maths", "science", "ias", "olive") are not.
 *   nomatch   signed out, "xyz": the exam builder's card ("We don't have “xyz”
 *             yet", "Request xyz") right under the search, sent in one click
 *             (counted by name), and "All exams" with every card.
 *   olympiad  signed in, "Olympiad": "We don't have Olympiads yet", "Request
 *             Olympiads", every card; Enter opens no exam.
 *   (the exam builder's other states: tests/exam-builder-test.js)
 *   shell     signed in: the picker has the sidebar at 1440 and the bottom tab
 *             bar at 390 (Settings only: no exam is chosen yet), 3 columns at
 *             1440, no horizontal scroll at 360; the SAT dashboard at 390 has
 *             Settings in the tab bar, not in its header.
 *   node tests/picker-polish-test.js [unit|nomatch|olympiad|shell ...]   (BASE_URL: a route-server)
 */
const path = require("path");
const L = require("./lib");
const { check, info, sleep } = L;
const BASE = L.BASE;
// paused: false: the paused UPSC and MPSC as offered (tests only; the pause: civil-pause-test.js).
const GUEST_HOOK = { backend: "mock", paused: false, features: { firstVisit: true } };
// Every offered exam: the seven, plus each scholarship exam once its practice opens (approved content).
const ALL_N = 7 + ["msse-4", "msse-7"].filter(id => require("fs").existsSync(path.join(L.ROOT, "packs", id, "manifest.json"))).length;

async function guestPage(viewport) {
  const { browser } = await L.launch({ autologin: false, exam: null, viewport });
  const page = await browser.newPage();
  const log = L.instrument(page);
  await page.evaluateOnNewDocument((h) => { window.SATPREP_TEST_HOOK = h; }, GUEST_HOOK);
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await L.waitScreen(page, "examPicker");
  return { browser, page, log };
}
async function signedInPicker(viewport) {
  const { browser } = await L.launch({ exam: null, viewport });
  const page = await browser.newPage();
  const log = L.instrument(page);
  if (viewport.width < 600) await page.emulate({ viewport: { ...viewport, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }, userAgent: await browser.userAgent() });
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await L.waitScreen(page, "examPicker");
  await sleep(300);
  return { browser, page, log };
}
const search = (page, q) => page.$eval("#examSearch", (el, v) => { el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); }, q);
const pickerState = (page) => page.evaluate(() => {
  const vis = (el) => !!el && el.getClientRects().length > 0;
  const card = document.querySelector("#examBuild [data-build-card]");
  return {
    status: document.getElementById("examSearchStatus").textContent,
    title: document.getElementById("examListTitle").textContent,
    titleShown: vis(document.getElementById("examListTitle")),
    cards: document.querySelectorAll("#examList .exam-option").length,
    card: card ? card.querySelector(".xb-title").textContent : "", cardShown: vis(card),
    // The card sits right under the search box, above the grid.
    cardUnderSearch: !!card && card.getBoundingClientRect().top >= document.getElementById("examSearch").getBoundingClientRect().bottom - 1
      && card.getBoundingClientRect().top < document.getElementById("examList").getBoundingClientRect().top,
    go: (document.getElementById("examBuildGo") || {}).textContent || "",
    findBtn: !!document.querySelector(".exam-search-go"),
    vote: /vote/i.test(document.getElementById("examPicker").textContent),
  };
});
const realErrors = (log) => [...log.errors, ...log.console.filter(c => /^error/.test(c) && !/desmos|favicon/i.test(c))];

const scenarios = {};

scenarios.unit = async () => {
  const S = require(path.join(__dirname, "..", "core", "exam-search.js"));
  const yes = ["Olympiad", "Olympiads", "olympiad", "science olympiad", "Science Olympiad", "maths olympiad", "NSO", "IMO", "IEO", "NSEP", "NSEC", "NSEJS", "INMO", "IOQM",
    "ओलंपियाड", "ऑलिंपियाड", "olympaid", "IMO 2027", "preparing for nso"];
  const no = ["maths", "math", "science", "neet", "jee", "upsc", "mpsc", "sat", "gre", "ias", "iit", "physics", "olive", "olym", "xyz", "Bank PO", "medical"];
  const missed = yes.filter(q => !(S.family(q) && S.family(q).id === "olympiads"));
  const wrong = no.filter(q => S.family(q));
  check(missed.length === 0, "family: every Olympiad alias is the Olympiads family (English, codes, Hindi, Marathi, a typo)", missed);
  check(wrong.length === 0, "family: offered exams and near words are not", wrong);
  check(S.family("Olympiad").name === "Olympiads" && S.FAMILIES.length === 1 && !S.ALIASES.olympiads, "family: named Olympiads, a family only (no pack aliases)");
  // Offered exams still search as before.
  check(S.search("IIT", [{ id: "jee-main", name: "JEE Main" }, { id: "jee-adv", name: "JEE Advanced" }]).map(r => r.id).join() === "jee-main,jee-adv", "search: IIT still finds JEE Main, then JEE Advanced");
};

scenarios.nomatch = async () => {
  const { browser, page, log } = await guestPage({ width: 1280, height: 800 });
  await search(page, "xyz");
  const s = await pickerState(page);
  check(s.card === "We don't have “xyz” yet" && s.cardShown && s.cardUnderSearch && s.go === "Request xyz", "no match: the request card right under the search, \"Request xyz\"", s);
  check(!s.findBtn && !s.vote, "no match: no \"Find my exam\" button (results update as you type) and no vote wording", s);
  check(s.titleShown && s.title === "All exams" && s.cards === ALL_N, "no match: \"All exams\" with every card, never an empty band", s);
  // One click sends it; counted by name only (mock server) and kept on the device.
  await page.click("#examBuildGo");
  await sleep(300);
  const after = await page.evaluate(async () => ({ local: JSON.parse(localStorage.getItem("satprep:exam-requests") || "[]").map(r => r.name),
    mock: await SATPREP_ACCOUNT.backend.mockExamRequests(), done: (document.getElementById("examBuildDone") || {}).textContent || "", focus: document.activeElement.id }));
  check(after.local.includes("xyz") && JSON.stringify(after.mock).includes("xyz") && /Request received/.test(after.done) && after.focus === "examBuildDone",
    "no match: one click sends the request (on the device and counted on the server), the confirmation gets focus", after);
  // A match again: the card goes.
  await search(page, "neet");
  const back = await pickerState(page);
  check(!back.cardShown && back.cards === 1 && back.title === "Matching exams", "a match again: the card goes, the matching card shows", back);
  await page.screenshot({ path: path.join(L.SHOTS, "picker-polish-nomatch-1280.png") });
  check(realErrors(log).length === 0, "no match: no console errors", realErrors(log));
  await browser.close();
};

scenarios.olympiad = async () => {
  const { browser, page, log } = await signedInPicker({ width: 1440, height: 900 });
  for (const q of ["Olympiad", "ओलंपियाड", "IOQM"]) {
    await search(page, q);
    const s = await pickerState(page);
    check(s.card === "We don't have Olympiads yet" && s.go === "Request Olympiads" && s.title === "All exams" && s.cards === ALL_N && !s.vote,
      `signed in, "${q}": not offered yet, "Request Olympiads", all exams`, s);
  }
  await search(page, "Olympiad");
  await page.focus("#examSearch");
  await page.keyboard.press("Enter");
  await sleep(400);
  check(await page.evaluate(() => !document.getElementById("examPicker").hidden), "Olympiad: Enter opens no exam");
  check(await page.evaluate(() => document.querySelectorAll('.exam-option[data-exam*="olymp"]').length === 0), "Olympiad: no Olympiad card");
  check(realErrors(log).length === 0, "Olympiad: no console errors", realErrors(log));
  await browser.close();
};

scenarios.shell = async () => {
  for (const [w, h] of [[1440, 900], [390, 844], [360, 640]]) {
    const { browser, page, log } = await signedInPicker({ width: w, height: h });
    const g = await page.evaluate(() => {
      const nav = document.getElementById("appNav"), r = nav.getBoundingClientRect();
      const items = [...nav.querySelectorAll("[data-nav]")].filter(b => b.getClientRects().length).map(b => b.dataset.nav);
      const cols = getComputedStyle(document.getElementById("examList")).gridTemplateColumns.split(" ").filter(Boolean).length;
      const head = document.querySelector("#examPicker [data-open-settings]");
      return { shell: document.body.dataset.shell, navShown: nav.getClientRects().length > 0, left: r.left, top: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), vh: innerHeight, vw: innerWidth,
        items, cols, hscroll: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1, headSettings: !!head && head.getClientRects().length > 0,
        mainLeft: Math.round(document.querySelector("#examPicker .home-hero").getBoundingClientRect().left) };
    });
    check(g.shell === "picker" && g.navShown && g.items.join() === "settings", `${w}: the signed-in picker has the app nav, with only Settings while no exam is chosen`, g);
    check(!g.headSettings, `${w}: Settings isn't repeated in the page's header`, g);
    if (w >= 1024) {
      check(g.left === 0 && g.top === 0 && g.h === g.vh && g.w >= 200 && g.w <= 300 && g.mainLeft >= g.w - 1, `${w}: the sidebar on the left, the page beside it`, g);
      check(g.cols === 3, `${w}: the exam grid in 3 columns`, g);
    } else {
      check(g.left === 0 && g.w === g.vw && g.top + g.h === g.vh, `${w}: the bottom tab bar`, g);
    }
    check(!g.hscroll, `${w}: no horizontal scroll`, g);
    if (w === 390) {
      // Settings from the tab bar opens Settings.
      await page.click("#appNav [data-nav=settings]");
      await page.waitForFunction(() => document.getElementById("settingsDialog").open, { timeout: 5000 }).then(() => check(true, "390: the tab bar's Settings opens Settings"), () => check(false, "390: the tab bar's Settings opens Settings"));
    }
    check(realErrors(log).length === 0, `${w}: no console errors`, realErrors(log));
    await browser.close();
  }
  // With an exam chosen, Home goes back to it.
  {
    const { browser, page } = await signedInPicker({ width: 1440, height: 900 });
    await page.click('.exam-option[data-exam="neet"]');
    await L.waitScreen(page, "examHome");
    await page.waitForSelector("#ehPractice:not([hidden]) .pf-series", { timeout: 30000 });
    await L.clickVisible(page, "[data-eh-pick], #ehPick");
    await L.waitScreen(page, "examPicker");
    await sleep(200);
    const items = await page.$$eval("#appNav [data-nav]", bs => bs.filter(b => b.getClientRects().length).map(b => b.dataset.nav));
    check(items.join() === "home,settings", "picker with an exam chosen: Home and Settings", items);
    await page.click("#appNav [data-nav=home]");
    await L.waitScreen(page, "examHome");
    check(await page.evaluate(() => WORKSPACE.current() === "neet"), "picker: Home goes back to the chosen exam's dashboard");
    await browser.close();
  }
  // SAT dashboard at 390: Settings in the tab bar, not in the header; it opens Settings.
  {
    const { browser } = await L.launch({ viewport: { width: 390, height: 844 } });
    const page = await browser.newPage();
    await page.emulate({ viewport: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }, userAgent: await browser.userAgent() });
    await page.evaluateOnNewDocument(() => { try { if (!localStorage.getItem("sat-prep-profile")) localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true, test: "psat89", grade: 9 })); } catch (_) {} });
    await page.goto(BASE, { waitUntil: "networkidle0" });
    await L.waitScreen(page, "landing");
    const s = await page.evaluate(() => ({ head: document.getElementById("settingsBtn").getClientRects().length > 0, tab: document.querySelector("#appNav [data-nav=settings]").getClientRects().length > 0 }));
    check(!s.head && s.tab, "SAT at 390: Settings in the tab bar, not repeated in the header", s);
    await page.click("#appNav [data-nav=settings]");
    await page.waitForFunction(() => document.getElementById("settingsDialog").open, { timeout: 5000 }).then(() => check(true, "SAT at 390: the tab bar's Settings opens Settings"), () => check(false, "SAT at 390: the tab bar's Settings opens Settings"));
    await browser.close();
    const d = await L.launch({ viewport: { width: 1280, height: 800 } });
    const p2 = await d.browser.newPage();
    await p2.evaluateOnNewDocument(() => { try { if (!localStorage.getItem("sat-prep-profile")) localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true, test: "psat89", grade: 9 })); } catch (_) {} });
    await p2.goto(BASE, { waitUntil: "networkidle0" });
    await L.waitScreen(p2, "landing");
    check(await p2.evaluate(() => document.getElementById("settingsBtn").getClientRects().length > 0), "SAT at 1280: the header keeps Settings (no tab bar there)");
    await d.browser.close();
  }
};

(async () => {
  const want = process.argv.slice(2);
  for (const [name, fn] of Object.entries(scenarios)) {
    if (want.length && !want.includes(name)) continue;
    console.log("\n" + name);
    try { await fn(); } catch (e) { check(false, name + ": ran without throwing", String(e && e.stack || e)); }
  }
  info("done");
  process.exit(L.summary() ? 1 : 0);
})();
