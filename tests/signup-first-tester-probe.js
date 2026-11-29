#!/usr/bin/env node
/*
 * Tester probe for signup-first (61649de): layout of the visitor pages and the
 * new panels at phone and desktop widths, edge cases around sign-up, the
 * former device guest, corrupted storage, and old trial answers moving into a
 * new account. Render-like build (tests/route-server.js) with the mock.
 *   PROBE_PORT (default 6351)   node tests/signup-first-tester-probe.js
 */
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const RS = require("./route-server");
const { check, info, summary } = L;
const PORT = Number(process.env.PROBE_PORT || 6351);
const Y = new Date().getFullYear();
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const SHOTS = path.join(__dirname, "screenshots", "signup-first");
fs.mkdirSync(SHOTS, { recursive: true });
let BASE = "";
const VIEWS = [[1280, 800], [360, 640], [390, 844], [430, 900]];

async function open(browser, viewport, tz) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  const log = L.instrument(page);
  page._dialogAction = "accept";
  if (tz) await page.emulateTimezone(tz);
  await page.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { backend: "mock", features: { firstVisit: true } }); });
  await page.setViewport({ width: viewport[0], height: viewport[1] });
  return { ctx, page, log };
}
const errorsOf = (log) => log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|mock email/.test(c)), log.failed.filter(f => !/favicon/.test(f)));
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
      el.value = val; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    }, String(v));
  }
};
const submit = (page, panel, n = 1) => page.click(`[data-panel="${panel}"] button[type=submit]`, { clickCount: n });
async function layout(page, name) {
  const r = await L.overflowReport(page);
  const file = path.join(SHOTS, name + ".png");
  await page.screenshot({ path: file, fullPage: true });
  // Overlap: visible text blocks in the active auth panel or guest card that intersect each other.
  const overlaps = await page.evaluate(() => {
    const scope = [...document.querySelectorAll('#authScreen:not([hidden]) .auth-panel:not([hidden]), #pfGuest, #examHome:not([hidden]) .eh-card')];
    const out = [];
    for (const s of scope) {
      const els = [...s.querySelectorAll("h1,h2,p,button,a,label,select,input")].filter(e => e.getClientRects().length && !e.closest("[hidden]"));
      for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
        if (els[i].contains(els[j]) || els[j].contains(els[i])) continue;
        const a = els[i].getBoundingClientRect(), b = els[j].getBoundingClientRect();
        const ix = Math.min(a.right, b.right) - Math.max(a.left, b.left), iy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (ix > 2 && iy > 2) out.push(els[i].tagName + ":" + els[i].textContent.trim().slice(0, 25) + " x " + els[j].tagName + ":" + els[j].textContent.trim().slice(0, 25));
      }
    }
    return out.slice(0, 5);
  });
  check(r.scrollWidth <= r.vw + 1 && r.offenders.length === 0, `${name}: no horizontal scroll`, { sw: r.scrollWidth, vw: r.vw, off: r.offenders.slice(0, 3) });
  r.clipped = r.clipped.filter(c => !/sr-only/.test(c));
  check(r.clipped.length === 0 && overlaps.length === 0, `${name}: no clipped or overlapping text`, { clipped: r.clipped.slice(0, 3), overlaps });
  return file;
}
async function toAge(page, route) {
  await page.goto(BASE + route, { waitUntil: "networkidle0" });
  await page.waitForSelector('#pfGuest [data-guest-act="signup"]', { timeout: 30000 });
  await page.click('#pfGuest [data-guest-act="signup"]');
  return panelShown(page, "signup");
}

(async () => {
  const PUB = RS.build();
  const { server } = await RS.start({ port: PORT, dir: PUB });
  BASE = "http://127.0.0.1:" + PORT + "/";
  const { browser } = await L.launch({ exam: null, autologin: false });
  try {
    // ── 1. Layout: visitor pages and the new panels, 4 widths ──
    for (const v of VIEWS) {
      const tag = v.join("x");
      const { ctx, page, log } = await open(browser, v, "Asia/Kolkata");
      await page.goto(BASE, { waitUntil: "networkidle0" });
      await page.waitForSelector("#homeQuick", { timeout: 30000 }).catch(() => {});
      await layout(page, `${tag}-home`);
      const cta = await page.evaluate(() => { const b = document.querySelector(".home-cta-btn"); return b ? { text: b.textContent.trim(), jump: b.dataset.homeJump, vis: b.getClientRects().length > 0 } : null; });
      // r2 (93ff197): production's "Start your climb" CTA (jumps to the exam list) was taken in the merge.
      check(cta && cta.text === "Start your climb" && cta.jump === "exams" && cta.vis, `${tag} home: the CTA is "Start your climb" (jumps to the exams)`, cta);
      for (const r of ["neet/", "upsc-pre/", "jee-adv/"]) {
        await page.goto(BASE + r, { waitUntil: "networkidle0" });
        await page.waitForSelector("#pfGuest", { timeout: 30000 });
        await layout(page, `${tag}-${r.replace("/", "")}-signed-out`);
      }
      // SAT's card from the home page.
      await page.goto(BASE, { waitUntil: "networkidle0" });
      await page.click('.exam-option[data-exam="sat"]');
      await page.waitForSelector("#pfGuest", { timeout: 20000 });
      await layout(page, `${tag}-sat-signed-out`);
      // Panels
      await toAge(page, "neet/");
      await layout(page, `${tag}-age`);
      await fill(page, "signup", { birthYear: Y - 30, country: "US" });
      await submit(page, "signup");            // time zone in India: asks once
      await sleep(300);
      await submit(page, "signup");
      check(await panelShown(page, "region"), `${tag}: US adult (tz India, asked once) gets the region panel`);
      await layout(page, `${tag}-region`);
      await toAge(page, "neet/");
      await fill(page, "signup", { birthYear: Y - 12, country: "IN" });
      await submit(page, "signup");
      check(await panelShown(page, "adult-only"), `${tag}: India 12 gets the adult-only panel`);
      await layout(page, `${tag}-adult-only-12`);
      await toAge(page, "neet/");
      await fill(page, "signup", { birthYear: Y - 15, country: "IN" });
      await submit(page, "signup");
      const pn = await page.evaluate(() => { const p = [...document.querySelectorAll("#authScreen .auth-panel")].find(p => !p.hidden); return p ? p.dataset.panel : null; });
      check(pn === "parent-needed" || pn === "parent-signup", `${tag}: India 15 is sent to a parent`, pn);
      await layout(page, `${tag}-india-15`);
      check(errorsOf(log).length === 0, `${tag}: no console errors or failed requests`, errorsOf(log).slice(0, 4));
      await ctx.close();
    }

    // ── 2. Panel texts: region, India 12, India 15 ──
    {
      const { ctx, page } = await open(browser, [1280, 800], "Asia/Kolkata");
      await toAge(page, "upsc-pre/");
      await fill(page, "signup", { birthYear: Y - 15, country: "IN" });
      await submit(page, "signup");
      await sleep(500);
      info("India 15 panel: " + (await page.evaluate(() => [...document.querySelectorAll("#authScreen .auth-panel")].find(p => !p.hidden).innerText.replace(/\s+/g, " "))));
      await toAge(page, "upsc-pre/");
      await fill(page, "signup", { birthYear: Y - 12, country: "IN" });
      await submit(page, "signup");
      await panelShown(page, "adult-only");
      info("India 12 panel: " + (await page.evaluate(() => document.querySelector('[data-panel="adult-only"]').innerText.replace(/\s+/g, " "))));
      const card = await page.evaluate(() => { location.hash = ""; return 1; });
      await page.goto(BASE + "upsc-pre/", { waitUntil: "networkidle0" });
      await page.waitForSelector("#pfGuest");
      info("UPSC sign-up card: " + (await page.$eval("#pfGuest", e => e.innerText.replace(/\s+/g, " "))));
      info("home CTA note: " + (await page.goto(BASE, { waitUntil: "networkidle0" }).then(() => page.$eval("#homeCtaNote", e => e.textContent))));
      await ctx.close();
    }

    // ── 3. Region panel: Keep browsing, Change it → India → sign-up form ──
    {
      const { ctx, page, log } = await open(browser, [1280, 800], "Europe/London");
      await toAge(page, "neet/?utm_source=fb&utm_campaign=x");
      await fill(page, "signup", { birthYear: Y - 30, country: "GB" });
      await submit(page, "signup");
      check(await panelShown(page, "region"), "GB adult, tz London: region panel at once (no prompt)");
      const ls = await page.evaluate(() => JSON.stringify(Object.assign({}, localStorage)));
      check(!/"GB"|birth|minor-seen/i.test(ls), "region: nothing about the country or birth year in storage", ls.slice(0, 300));
      await page.click('[data-panel="region"] [data-act="region-browse"]');
      await sleep(800);
      const back = await page.evaluate(() => ({ auth: !document.getElementById("authScreen").hidden, path: location.pathname, home: !document.getElementById("examHome").hidden, card: !!document.getElementById("pfGuest") }));
      check(!back.auth && back.path === "/neet/" && back.home && back.card, "Keep browsing: back on NEET's overview with the sign-up card", back);
      await page.click('#pfGuest [data-guest-act="signup"]');
      await panelShown(page, "signup");
      await fill(page, "signup", { birthYear: Y - 30, country: "GB" });
      await submit(page, "signup");
      await panelShown(page, "region");
      await page.click('[data-panel="region"] [data-act="age-change"]');
      check(await panelShown(page, "signup"), "Change it: back to the age step");
      await fill(page, "signup", { birthYear: Y - 30, country: "IN" });
      await submit(page, "signup");
      if (!(await panelShown(page, "signup", 1500))) await submit(page, "signup"); // tz London vs India: asked once
      check(await panelShown(page, "signup"), "Change it → India: the sign-up form");
      check(errorsOf(log).length === 0, "region flows: no errors", errorsOf(log).slice(0, 3));
      await ctx.close();
    }

    // ── 4. Indian adult from SAT's card, double-clicks; old trial answers move in ──
    {
      const { ctx, page, log } = await open(browser, [1280, 800], "Asia/Kolkata");
      await page.goto(BASE + "trademarks/", { waitUntil: "load" });
      await page.evaluate(() => localStorage.setItem("satprep:guest", JSON.stringify({ v: 1, exam: "neet", answers: [{ p: "neet", id: "bio:ohi180lkcg", ok: false, h: false }] })));
      await page.goto(BASE, { waitUntil: "networkidle0" });
      await page.click('.exam-option[data-exam="sat"]');
      await page.waitForSelector('#pfGuest [data-guest-act="signup"]');
      await page.click('#pfGuest [data-guest-act="signup"]', { clickCount: 2 });
      check(await panelShown(page, "signup"), "SAT card: Sign up free (double-click) opens the age step");
      await fill(page, "signup", { birthYear: Y - 22, country: "IN" });
      await submit(page, "signup", 2);
      check(await panelShown(page, "signup"), "India 22: the sign-up form");
      await fill(page, "signup", { email: "sat-adult@example.com", password: "adult-pass-1" });
      await submit(page, "signup", 2);
      check(await panelShown(page, "check-email"), "double-clicked submit: check your email");
      await sleep(800);
      const mails = await page.evaluate(async () => (await SATPREP_ACCOUNT.backend.outbox()).filter(m => m.to === "sat-adult@example.com"));
      check(mails.length === 1, "double-clicked submit: one confirmation email", mails.length);
      await page.goto(mails[0].links[0].url, { waitUntil: "networkidle0" });
      check(await panelShown(page, "app", 30000), "confirmed: signed in, app open");
      await sleep(2500);
      const st = await page.evaluate(() => ({ path: location.pathname, ws: window.WORKSPACE && WORKSPACE.current ? WORKSPACE.current() : null,
        sat: ["landing", "onboarding"].filter(id => !document.getElementById(id).hidden), guest: localStorage.getItem("satprep:guest"), card: !!document.getElementById("pfGuest") && !document.getElementById("examHome").hidden }));
      info("after confirm: " + JSON.stringify(st));
      check(!st.card && (st.sat.length > 0 || st.ws), "Indian adult: straight into practice (no sign-up card)", st);
      check(st.guest === null, "old trial answers: satprep:guest removed after sign-up", st.guest);
      const xp = await page.evaluate(() => Object.keys(localStorage).filter(k => k !== "satprep:guest" && /bio:ohi180lkcg/.test(localStorage.getItem(k))).map(k => k + "=" + localStorage.getItem(k).slice(0, 120)));
      info("trial id (level not checked) found in keys: " + xp.length + " (carry-over from SAT's card with servable ids: tests/sf-import-debug-probe.js)");
      await L.shot(page, "signup-first/1280-sat-after-signup");
      // Reload keeps the session.
      await page.reload({ waitUntil: "networkidle0" });
      check(await panelShown(page, "app", 30000), "reload: still signed in");
      check(errorsOf(log).length === 0, "Indian adult flow: no errors", errorsOf(log).slice(0, 3));
      await ctx.close();
    }

    // ── 5. Corrupted storage on a visitor's browser ──
    for (const [k, v] of [["satprep:guest", "{not json"], ["satprep:account", "{not json"], ["satprep:device-guest", "yes"], ["satprep:owner", "~device"], ["satprep:guest-exam", "[1,2]"], ["satprep:weak-levels", "{"]]) {
      const { ctx, page, log } = await open(browser, [360, 640], "Asia/Kolkata");
      await page.goto(BASE + "trademarks/", { waitUntil: "load" });
      await page.evaluate((k, v) => localStorage.setItem(k, v), k, v);
      await page.goto(BASE + "neet/", { waitUntil: "networkidle0" });
      await sleep(1500);
      const s = await page.evaluate(() => ({ auth: !document.getElementById("authScreen").hidden && ([...document.querySelectorAll("#authScreen .auth-panel")].find(p => !p.hidden) || {}).dataset,
        card: !!document.getElementById("pfGuest"), q: [...document.querySelectorAll(".option")].filter(e => e.getClientRects().length).length }));
      check(errorsOf(log).length === 0 && (s.card || s.auth) && s.q === 0, `corrupt ${k}=${v}: loads (visitor page or a panel), no errors, no question`, { s, e: errorsOf(log).slice(0, 2) });
      await ctx.close();
    }

    // ── 6. Former device guest: the kept panel at 360, Create an account ──
    {
      const { ctx, page, log } = await open(browser, [360, 640], "Asia/Kolkata");
      await page.goto(BASE + "trademarks/", { waitUntil: "load" });
      await page.evaluate(() => {
        localStorage.setItem("satprep:device-guest", "1"); localStorage.setItem("satprep:owner", "~device");
        localStorage.setItem("sat-prep-stats", JSON.stringify({ total: 7, correct: 4 }));
      });
      await page.goto(BASE + "neet/", { waitUntil: "networkidle0" });
      check(await panelShown(page, "adult-only"), "former device guest: the adult-only panel");
      const t = await page.evaluate(() => document.querySelector('[data-panel="adult-only"]').innerText.replace(/\s+/g, " "));
      info("kept panel: " + t);
      check(/Remove it from this device/.test(t) && /Create an account/.test(t) && /Sign in/.test(t), "kept panel: Remove, Create an account, Sign in", t);
      await layout(page, "360x640-kept-panel");
      const browse = await page.evaluate(() => [...document.querySelectorAll('#authScreen button')].filter(b => b.getClientRects().length).map(b => b.textContent.trim()));
      info("kept panel buttons: " + browse.join(" | "));
      await page.click('[data-panel="adult-only"] [data-go="signup"]');
      const p2 = await page.evaluate(() => ([...document.querySelectorAll("#authScreen .auth-panel")].find(p => !p.hidden) || {}).dataset.panel);
      check(p2 === "signup" || p2 === "age", "Create an account: the sign-up step", p2);
      if (p2 === "age") { await fill(page, "signup", { birthYear: Y - 40, country: "IN" }); await submit(page, "signup"); await panelShown(page, "signup"); }
      const fields = await page.evaluate(() => [...document.querySelectorAll('[data-panel="signup"] [name]')].filter(e => e.getClientRects().length).map(e => e.name));
      info("signup fields: " + fields.join(","));
      await fill(page, "signup", Object.assign({ email: "parent-dev@example.com", password: "adult-pass-1" }, fields.includes("birthYear") ? { birthYear: Y - 40, country: "IN" } : {}));
      await submit(page, "signup");
      check(await panelShown(page, "check-email"), "former device guest's browser: an Indian adult can sign up");
      const mail = await page.evaluate(async () => (await SATPREP_ACCOUNT.backend.outbox()).find(m => m.to === "parent-dev@example.com"));
      await page.goto(mail.links[0].url, { waitUntil: "networkidle0" });
      check(await panelShown(page, "app", 30000), "adult on that browser: signed in");
      await sleep(1500);
      const after = await page.evaluate(() => ({ stats: localStorage.getItem("sat-prep-stats"), stash: localStorage.getItem("satprep:stash:~device"), owner: localStorage.getItem("satprep:owner") }));
      check(!(after.stats || "").includes('"total":7') && !!after.stash, "the device guest's progress is set aside, not added to the new account", after);
      check(errorsOf(log).length === 0, "former device guest: no errors", errorsOf(log).slice(0, 3));
      await ctx.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
  process.exit(summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
