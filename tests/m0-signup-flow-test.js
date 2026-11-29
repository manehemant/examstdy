#!/usr/bin/env node
/*
 * M0 (where adult sign-ups came from) through the real pages in Chrome, on a
 * Render-like build (tests/route-server.js, M0_PORT, default 5613, so exam
 * paths such as /upsc-pre/ exist) with the in-browser mock. Every request
 * that isn't to 127.0.0.1 is aborted. Adapted from the tester's probes
 * (reports/testing/2026-11-18-m0-acquisition.md):
 *   - an ad visitor starts as a guest; Sign up -> adult birth year -> Google
 *     (mock) -> the birth-year panel -> saved: the in-page sign-in restart
 *     keeps the utm tags (tester bug 1: account.js dropped location.search);
 *   - email sign-up at 1440 and 360 px: fbclid gone from the address bar, the
 *     tags saved and in the export, nothing in browser storage, no errors;
 *   - an under-18 birth year never reaches sign-up and leaves nothing;
 *   - Do Not Track, Global Privacy Control and "Don't count my visits":
 *     nothing saved (compliance 2026-11-18 finding 4);
 *   - values that aren't ours are dropped.
 *   node tests/m0-signup-flow-test.js
 */
const L = require("./lib");
const RS = require("./route-server");
const { check, summary } = L;
const PORT = Number(process.env.M0_PORT || 5613);
const Y = new Date().getFullYear();
const AD = "upsc-pre/?utm_source=fb&utm_medium=paid&utm_campaign=in-launch-upsc-2612&utm_content=a-v1&fbclid=abc";
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
let BASE = "";

async function open(ctx, opts) {
  const o = opts || {};
  const page = await ctx.newPage();
  const log = L.instrument(page);
  log.blocked = [];
  await page.setRequestInterception(true);
  page.on("request", r => {
    const u = new URL(r.url());
    if (u.hostname !== "127.0.0.1" && !/^(data|blob):/.test(u.protocol)) { log.blocked.push(r.url()); return r.abort(); }
    r.continue();
  });
  await page.evaluateOnNewDocument((h, dnt, gpc, nocount) => {
    window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, h);
    if (dnt) Object.defineProperty(Navigator.prototype, "doNotTrack", { get: () => "1", configurable: true });
    if (gpc) Object.defineProperty(Navigator.prototype, "globalPrivacyControl", { get: () => true, configurable: true });
    if (nocount) { try { localStorage.setItem("examstdy.nocount", "1"); } catch (_) {} }
  }, { backend: "mock", features: { firstVisit: true } }, !!o.dnt, !!o.gpc, !!o.nocount);
  await page.setViewport(o.viewport || { width: 1440, height: 900 });
  return { page, log };
}
const panelShown = (page, n, timeout = 15000) => page.waitForFunction((n) => {
  const auth = document.getElementById("authScreen");
  if (n === "app") return auth && auth.hidden && !document.getElementById("appMain").hidden;
  const p = document.querySelector(`#authScreen [data-panel="${n}"]`);
  return auth && !auth.hidden && p && !p.hidden;
}, { timeout }, n).then(() => true).catch(() => false);
const fill = async (page, panel, values) => {
  for (const [name, v] of Object.entries(values)) {
    // One-step sign-up (landing release, 2026-11-29): the sign-up panel has no birth year, country or grade.
    if (panel === "signup" && ["birthYear", "country", "grade"].includes(name)) continue;
    await page.$eval(`[data-panel="${panel}"] [name="${name}"]`, (el, val) => {
      el.value = val;
      el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    }, String(v));
  }
};
const submit = (page, panel) => page.click(`[data-panel="${panel}"] button[type=submit]`);
const storage = (page) => page.evaluate(() => {
  const all = {};
  for (const s of [localStorage, sessionStorage]) for (let i = 0; i < s.length; i++) all[s.key(i)] = s.getItem(s.key(i));
  return JSON.stringify(all);
});
const TAG_RE = /in-launch-upsc-2612|a-v1|utm_|fbclid/;
const acq = async (page) => {
  const p = (await page.evaluate(async () => (await SATPREP_ACCOUNT.backend.exportMyData()).profile));
  return [p.acqSource || null, p.acqCampaign || null, p.acqContent || null];
};
async function guestToSignup(page, birthYear) {
  await page.waitForSelector('[data-guest-act="signup"]', { timeout: 30000 });
  await L.clickVisible(page, '#examPicker [data-guest-act="signup"], #examHome:not([hidden]) [data-guest-act="signup"], #pfGuest [data-guest-act="signup"]');
  check(await panelShown(page, "signup"), "the age step shows");
  await fill(page, "signup", { birthYear, country: "IN" });
  await submit(page, "signup");
}
const errorsOf = (log) => log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|mock email|ERR_FAILED|net::/.test(c)));

// Guest -> Sign up -> Google (mock) -> birth year, all in one page (no reload).
async function google(ctx, url, label, expect, opts) {
  const { page, log } = await open(ctx, opts);
  await page.goto(BASE + url, { waitUntil: "networkidle0" });
  await guestToSignup(page, Y - 30);
  check(await panelShown(page, "signup"), label + ": an adult reaches sign-up");
  await page.click('[data-panel="signup"] [data-act="google"]');
  check(await panelShown(page, "google-mock"), label + ": the mock Google panel");
  await fill(page, "google-mock", { email: "g-" + label + "@example.com" });
  await submit(page, "google-mock");
  check(await panelShown(page, "complete", 20000), label + ": after the sign-in restart, the birth-year panel");
  const href = await page.evaluate(() => location.href);
  if (!opts || !opts.dnt) check(new URL(href).searchParams.get("utm_campaign") === new URL(BASE + url).searchParams.get("utm_campaign") && !/fbclid/.test(href),
    label + ": the sign-in restart keeps the utm tags in the address (and not fbclid)", href);
  await fill(page, "complete", { birthYear: Y - 30, country: "IN" });
  await submit(page, "complete");
  check(await panelShown(page, "app", 20000), label + ": in the app after the birth year");
  await sleep(800);
  const got = await acq(page);
  check(JSON.stringify(got) === JSON.stringify(expect), label + ": saved " + JSON.stringify(expect), got);
  const again = await page.evaluate(() => SATPREP_ACCOUNT.backend.recordAcquisition());
  check(again.saved === false, label + ": a second call saves nothing (write once)", again);
  check(!TAG_RE.test(await storage(page)), label + ": nothing about the tags in localStorage or sessionStorage");
  check(errorsOf(log).length === 0 && log.blocked.every(b => /accounts\.google|fonts|desmos/.test(b)), label + ": no page errors; nothing non-local requested", { e: errorsOf(log), b: log.blocked });
  await page.close();
}

async function email(ctx, viewport, label) {
  const { page, log } = await open(ctx, { viewport });
  await page.goto(BASE + AD, { waitUntil: "networkidle0" });
  await sleep(500);
  const u = new URL(await page.evaluate(() => location.href));
  check(!u.searchParams.has("fbclid") && u.searchParams.get("utm_content") === "a-v1" && u.searchParams.get("utm_medium") === "paid" && u.pathname === "/upsc-pre/",
    label + ": fbclid gone from the address bar; the path and the other parameters stay", u.href);
  await guestToSignup(page, Y - 25);
  check(await panelShown(page, "signup"), label + ": an adult reaches sign-up");
  const em = "e-" + label + "@example.com";
  await fill(page, "signup", { email: em, password: "adult-pass-1" });
  await submit(page, "signup");
  check(await panelShown(page, "check-email"), label + ": check your email");
  const mail = await page.evaluate(async (to) => (await SATPREP_ACCOUNT.backend.outbox()).find(m => m.to === to), em);
  check(!!mail && !TAG_RE.test(JSON.stringify(mail.links || [])), label + ": the confirmation link carries no tags", mail && mail.links);
  check(new URL(mail.links[0].url).pathname.startsWith("/upsc-pre/"), label + ": the confirmation link returns to the exam path signed up on (live report finding 5)", mail.links[0].url);
  await page.goto(mail.links[0].url, { waitUntil: "networkidle0" });
  check(await panelShown(page, "app", 30000), label + ": signed in after confirming");
  check(await page.evaluate(() => location.pathname) === "/upsc-pre/", label + ": in the app on /upsc-pre/ after confirming", await page.evaluate(() => location.pathname));
  const got = await acq(page);
  check(JSON.stringify(got) === JSON.stringify(["facebook", "in-launch-upsc-2612", "a-v1"]), label + ": saved facebook / in-launch-upsc-2612 / a-v1 (export)", got);
  check(!TAG_RE.test(await storage(page)), label + ": nothing about the tags in localStorage or sessionStorage");
  check(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) <= 0, label + ": no horizontal scroll");
  check(errorsOf(log).length === 0, label + ": no page errors", errorsOf(log));
  await page.close();
}

// With parent accounts on: an Indian under-13 (B2) practises without an
// account (adult-only panel); an Indian 13-17 goes to "ask a parent" (the ad
// address stays in the bar there; tests/minors-launch-adtags-probe.js follows
// that path to the parent's sign-up). Neither keeps the tags anywhere.
async function under18(ctx, age) {
  const { page } = await open(ctx);
  await page.goto(BASE + AD, { waitUntil: "networkidle0" });
  await guestToSignup(page, Y - age);
  await sleep(800);
  const shown = await page.evaluate(() => [...document.querySelectorAll("#authScreen [data-panel]")].filter(p => !p.hidden).map(p => p.dataset.panel));
  check(!shown.includes("signup"), "under 18 (" + age + "): the birth year doesn't reach sign-up", shown);
  if (age <= 12) {
    // Sign up first (2026-11-21): no practising without an account; the adult-only panel says so and offers nothing to start.
    check(shown.includes("adult-only"), "under 13 (" + age + ") in India: the adult-only message (can't practise yet)", shown);
    const btn = await page.$('[data-panel="adult-only"] [data-act="device-guest"]');
    check(!btn, "under 13: no 'practise without an account' button any more");
    check(!TAG_RE.test(await storage(page)), "under 13: no tags in localStorage or sessionStorage");
  } else {
    check(shown.includes("parent-needed"), "under 18 (" + age + ") in India: ask a parent", shown);
    check(!TAG_RE.test(await storage(page)), "under 18 (" + age + "), ask a parent: no tags in localStorage or sessionStorage");
  }
  const prof = await page.evaluate(async () => { try { return (await SATPREP_ACCOUNT.backend.exportMyData()).profile; } catch (e) { return "no-session:" + e.code; } });
  check(typeof prof === "string" || !prof.acqSource, "under 18 (" + age + "): no account, nothing saved", prof);
  await page.close();
}

(async () => {
  const PUB = RS.build();
  const { server } = await RS.start({ port: PORT, dir: PUB });
  BASE = "http://127.0.0.1:" + PORT + "/";
  const { browser } = await L.launch({ autologin: false, exam: null, viewport: { width: 1440, height: 900 } });
  const ctx = () => browser.createBrowserContext();
  try {
    await google(await ctx(), AD.replace("utm_source=fb", "utm_source=ig"), "google", ["instagram", "in-launch-upsc-2612", "a-v1"]);
    await email(await ctx(), { width: 1440, height: 900 }, "email-1440");
    await email(await ctx(), { width: 360, height: 640 }, "email-360");
    await under18(await ctx(), 16);
    await under18(await ctx(), 11);
    await google(await ctx(), AD, "dnt", [null, null, null], { dnt: true });
    await google(await ctx(), AD, "gpc", [null, null, null], { gpc: true });
    await google(await ctx(), AD, "nocount", [null, null, null], { nocount: true });
    await google(await ctx(), "upsc-pre/?utm_source=FB&utm_campaign=In-Launch&utm_content=" + encodeURIComponent("<script>alert(1)</script>"), "junk", ["facebook", null, null]);
  } catch (e) { check(false, "run crashed", e.stack); }
  await browser.close();
  server.close();
  process.exit(summary() ? 1 : 0);
})();
