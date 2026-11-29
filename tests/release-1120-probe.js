#!/usr/bin/env node
/*
 * Tester probe (2026-11-20, release-2026-11-20 be36c75), Chrome, mock backend,
 * Render-faithful build (config.js as committed):
 *   - /auth/confirm/ open redirect: next values that pass the same-origin check
 *     but resolve to another host ("//host/..." paths), with a made-up token
 *     (the "Go to ExamStdy" link after the failure) and with a real token
 *     (the button's location.replace);
 *   - token reuse: the same confirm link a second time;
 *   - existing account at sign-up: no second account, no second email, the
 *     sign-in form says so;
 *   - per-tab under-18 memory after the device lock's removal (reload, new tab,
 *     the Google script and visit counts).
 *   node tests/release-1120-probe.js
 */
const L = require("./lib");
const { check, info, summary, sleep } = L;
const RS = require("./route-server");
const PORT = Number(process.env.REL_PORT || 5685);
const BASE = `http://127.0.0.1:${PORT}/`;
const year = new Date().getFullYear();
const HOOK = { backend: "mock", authLinks: "confirm", features: { firstVisit: true, examSwitcher: true } };
const fill = (page, panel, values) => page.evaluate((panel, values) => {
  for (const [name, v] of Object.entries(values)) {
    const el = document.querySelector(`[data-panel="${panel}"] [name="${name}"]`);
    if (!el && panel === "signup") continue;   // one-step sign-up (2026-11-29): no birth year, country or grade
    if (el.type === "checkbox") el.checked = v === "true"; else el.value = v;
    el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
  }
}, panel, Object.fromEntries(Object.entries(values).map(([k, v]) => [k, String(v)])));
const shown = (page, n, t = 15000) => page.waitForFunction((n) => { const p = document.querySelector(`#authScreen [data-panel="${n}"]`); return p && !p.hidden && !document.getElementById("authScreen").hidden; }, { timeout: t }, n).then(() => true).catch(() => false);
const outbox = (page) => page.evaluate(() => SATPREP_ACCOUNT.backend.outbox());
async function adultSignUp(page, email) {
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await L.waitScreen(page, "examPicker");
  await L.clickVisible(page, '#examPicker [data-guest-act="signup"]');
  await shown(page, "signup");
  await fill(page, "signup", { birthYear: year - 30, country: "IN" });
  await page.click('[data-panel="signup"] button[type=submit]');
  await shown(page, "signup");
  await fill(page, "signup", { email, password: "adult-pass-1", birthYear: year - 30, country: "IN" });
  await page.click('[data-panel="signup"] button[type=submit]');
}
(async () => {
  const { server } = await RS.start({ port: PORT, compat: true });
  const { browser } = await L.launch({ autologin: false, exam: null });
  try {
    // ── Open redirect with a made-up token: the failure page's "Go to" link ──
    for (const nxt of ["/.//example.org/phish", BASE + "/example.org/phish", BASE + "..//example.org/phish"]) {
      const page = await browser.newPage();
      await page.evaluateOnNewDocument((h) => { window.SATPREP_TEST_HOOK = h; }, HOOK);
      const hosts = [];
      await page.setRequestInterception(true);
      page.on("request", r => { const u = new URL(r.url()); if (u.hostname === "example.org") { hosts.push(r.url()); r.respond({ status: 200, contentType: "text/html", body: "<title>phish</title>PHISH" }); } else r.continue(); });
      await page.goto(BASE + "auth/confirm/?backend=mock&token_hash=deadbeefdeadbeef&type=signup&next=" + nxt, { waitUntil: "networkidle0" });
      await page.waitForFunction(() => document.body.dataset.authConfirm === "ready", { timeout: 10000 }).catch(() => {});
      await page.click("#acGo").catch(() => {});
      await page.waitForFunction(() => document.body.dataset.authConfirm === "failed", { timeout: 10000 }).catch(() => {});
      const home = await page.evaluate(() => ({ href: document.getElementById("acHome").href, text: document.getElementById("acHome").textContent, title: document.getElementById("acTitle").textContent }));
      await L.shot(page, "rel-confirm-failed-1280");
      await Promise.all([page.waitForNavigation({ timeout: 8000 }).catch(() => {}), page.click("#acHome").catch(() => {})]);
      const landed = page.url();
      info(`next=${nxt}: failure page "${home.title}", "${home.text}" -> ${home.href}; clicking it lands on ${landed}`);
      check(!/example\.org/.test(landed) && hosts.length === 0, `SAFE: /auth/confirm/ with next=${nxt} and a made-up token can't send the visitor to another site`, { href: home.href, landed, hosts });
      await page.close();
    }
    // ── With a real token: sign up, take the emailed link, swap next ──
    {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.evaluateOnNewDocument((h) => { window.SATPREP_TEST_HOOK = h; }, HOOK);
      await adultSignUp(page, "redir@example.com");
      await shown(page, "check-email");
      const m = (await outbox(page)).find(x => x.to === "redir@example.com");
      const url = m && m.links[0].url;
      info("confirm link: " + url);
      const evil = url.replace(/next=.*$/, "next=/.//example.org/phish");
      const hosts = [];
      await page.setRequestInterception(true);
      page.on("request", r => { const u = new URL(r.url()); if (u.hostname === "example.org") { hosts.push(r.url()); r.respond({ status: 200, contentType: "text/html", body: "PHISH" }); } else r.continue(); });
      await page.goto(evil, { waitUntil: "networkidle0" });
      await page.waitForFunction(() => document.body.dataset.authConfirm === "ready", { timeout: 10000 }).catch(() => {});
      await Promise.all([page.waitForNavigation({ timeout: 10000 }).catch(() => {}), page.click("#acGo")]);
      await sleep(800);
      info("real token, next swapped: lands on " + page.url());
      check(!/example\.org/.test(page.url()) && hosts.length === 0, "SAFE: a real confirm link with next swapped to /.//example.org can't redirect off-site after confirming", { landed: page.url(), hosts });
      // Token reuse (the link's token was spent above): a fresh page, no interception
      await page.close();
      const page2 = await ctx.newPage();
      await page2.evaluateOnNewDocument((h) => { window.SATPREP_TEST_HOOK = h; }, HOOK);
      await page2.goto(url, { waitUntil: "networkidle0" });
      await page2.waitForFunction(() => document.body.dataset.authConfirm === "ready", { timeout: 10000 }).catch(() => {});
      await page2.click("#acGo").catch(() => {});
      await page2.waitForFunction(() => ["failed", "done"].includes(document.body.dataset.authConfirm), { timeout: 10000 }).catch(() => {});
      const st = await page2.evaluate(() => document.body.dataset.authConfirm).catch(() => "navigated");
      info("same confirm link a second time -> " + st);
      check(st === "failed", "the confirm link works once (second use: expired or already used)", st);
      await ctx.close();
    }
    // ── Existing account at sign-up ──
    {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.evaluateOnNewDocument((h) => { window.SATPREP_TEST_HOOK = h; }, HOOK);
      await adultSignUp(page, "dup@example.com");
      await shown(page, "check-email");
      let m = (await outbox(page)).find(x => x.to === "dup@example.com");
      // Unconfirmed: a second sign-up for the same email
      await adultSignUp(page, "dup@example.com");
      await sleep(800);
      const p1 = await page.evaluate(() => { const p = [...document.querySelectorAll("#authScreen [data-panel]")].find(x => !x.hidden); return p && p.dataset.panel; });
      info("second sign-up while the first is unconfirmed -> panel " + p1 + "; emails to dup@: " + (await outbox(page)).filter(x => x.to === "dup@example.com").length);
      m = (await outbox(page)).filter(x => x.to === "dup@example.com" && /Confirm/.test(x.subject)).pop();
      await page.goto(m.links[0].url, { waitUntil: "networkidle0" });
      await page.waitForFunction(() => document.body.dataset.authConfirm === "ready", { timeout: 10000 }).catch(() => {});
      await Promise.all([page.waitForNavigation({ timeout: 10000 }).catch(() => {}), page.click("#acGo").catch(() => {})]);
      await sleep(1500);
      await page.evaluate(async () => { try { await SATPREP_ACCOUNT.backend.signOut(); } catch (_) {} localStorage.clear(); sessionStorage.clear(); }).catch(() => {});
      const before = (await outbox(page)).length;
      const usersBefore = await page.evaluate(async () => (await SATPREP_ACCOUNT.backend.mockUsers ? (await SATPREP_ACCOUNT.backend.mockUsers()).length : null)).catch(() => null);
      await adultSignUp(page, "dup@example.com");
      await sleep(1000);
      const s = await page.evaluate(() => { const p = [...document.querySelectorAll("#authScreen [data-panel]")].find(x => !x.hidden); return { panel: p && p.dataset.panel, note: (p && p.querySelector("[data-note]") || {}).textContent || "", email: p && p.elements && p.elements.email ? p.elements.email.value : "", pw: p && p.elements && p.elements.password ? p.elements.password.value : "" }; });
      const after = (await outbox(page)).length;
      await L.shot(page, "rel-existing-account-1280");
      check(s.panel === "signin" && /already have an account/.test(s.note) && /Forgot password/.test(s.note) && s.email === "dup@example.com" && s.pw === "", "confirmed account: sign-up shows the sign-in form with \"You already have an account\" and Forgot password, email filled, password empty", s);
      check(after === before, "no email is sent for the second sign-up", { before, after });
      // The same at 360
      await page.setViewport({ width: 360, height: 640 });
      await L.shot(page, "rel-existing-account-360");
      const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth }));
      check(o.sw <= o.vw, "existing-account message at 360: no horizontal scroll", o);
      // Parent sign-up with the adult's email
      await page.setViewport({ width: 1280, height: 800 });
      await page.goto(BASE, { waitUntil: "networkidle0" });
      await L.waitScreen(page, "examPicker");
      await L.clickVisible(page, '#examPicker [data-guest-act="signup"]');
      await shown(page, "signup");
      await fill(page, "signup", { birthYear: year - 15, country: "IN" });
      await page.click('[data-panel="signup"] button[type=submit]');
      await shown(page, "parent-needed");
      await page.click('[data-panel="parent-needed"] [data-go="parent-signup"]');
      await shown(page, "parent-signup");
      await page.evaluate(() => { const f = document.querySelector('[data-panel="parent-signup"]'); if (f) f.dataset.tzWarned = "1"; });
      await fill(page, "parent-signup", { email: "dup@example.com", password: "parent-pass-1", birthYear: year - 40, country: "IN", agree: "true" });
      const b2 = (await outbox(page)).length;
      await page.click('[data-panel="parent-signup"] button[type=submit]');
      await sleep(1000);
      const s2 = await page.evaluate(() => { const p = [...document.querySelectorAll("#authScreen [data-panel]")].find(x => !x.hidden); return { panel: p && p.dataset.panel, note: (p && p.querySelector("[data-note]") || {}).textContent || "" }; });
      const role = await page.evaluate(async () => { try { await SATPREP_ACCOUNT.backend.signInWithPassword({ email: "dup@example.com", password: "adult-pass-1" }); return (await SATPREP_ACCOUNT.backend.currentUser()).role; } catch (e) { return e.code; } });
      check(s2.panel === "signin" && /already have an account/.test(s2.note) && (await outbox(page)).length === b2 && role === "student", "parent sign-up with an existing adult's email: the same message, no email, the account stays a student (no parent made)", { s2, role });
      await ctx.close();
    }
    // ── Under-18 memory per tab after the lock's removal ──
    {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.evaluateOnNewDocument((h) => { window.SATPREP_TEST_HOOK = h; }, HOOK);
      const g = [];
      page.on("request", r => { if (/accounts\.google\.com|functions\/v1\/track/.test(r.url())) g.push(r.url()); });
      await page.goto(BASE, { waitUntil: "networkidle0" });
      await page.evaluate(() => localStorage.setItem("satprep:age-entry", JSON.stringify({ y: 2012, c: "IN" })));
      await page.reload({ waitUntil: "networkidle0" });
      check((await page.evaluate(() => localStorage.getItem("satprep:age-entry"))) === null, "the old device lock key (satprep:age-entry) is deleted on load");
      await L.waitScreen(page, "examPicker");
      await L.clickVisible(page, '#examPicker [data-guest-act="signup"]');
      await shown(page, "signup");
      await fill(page, "signup", { birthYear: year - 15, country: "IN" });
      await page.click('[data-panel="signup"] button[type=submit]');
      await shown(page, "parent-needed");
      const inTab = await page.evaluate(() => ({ minor: SATPREP_ACCOUNT.minorHere(), blocked: window.TRACK ? TRACK.blocked() : null, keys: Object.keys(localStorage).filter(k => /age|minor|guest/.test(k)) }));
      await page.click("[data-act=guest-back]").catch(() => {});
      await L.clickVisible(page, '#examPicker [data-guest-act="signup"]').catch(() => {});
      const again = await page.evaluate(() => { const p = [...document.querySelectorAll("#authScreen [data-panel]")].find(x => !x.hidden); return p && p.dataset.panel; });
      await page.reload({ waitUntil: "networkidle0" });
      const afterReload = await page.evaluate(() => ({ minor: SATPREP_ACCOUNT.minorHere(), blocked: window.TRACK ? TRACK.blocked() : null }));
      info("under-18 (15, IN) in this tab: " + JSON.stringify(inTab) + "; Sign up again in the tab -> " + again + "; after a reload: " + JSON.stringify(afterReload) + "; google/track requests: " + g.length);
      check(inTab.minor === true && inTab.blocked === "minor", "in the tab: a known minor (no visit counts)", inTab);
      check(again === "signup", "Sign up again in the same tab asks the age again (nothing sticks)", again);
      info("after a reload the device no longer knows: minorHere=" + afterReload.minor + " (owner decision; the Google script and visit counts follow)");
      await L.clickVisible(page, '#examPicker [data-guest-act="signup"]');
      await shown(page, "signup");
      await fill(page, "signup", { birthYear: year - 30, country: "IN" });
      await page.click('[data-panel="signup"] button[type=submit]');
      check(await shown(page, "signup"), "after a reload, the same visitor can enter an adult year and reach the sign-up form (owner decision: no device lock)");
      await ctx.close();
    }
  } catch (e) { check(false, "probe ran to the end", e.stack); }
  await browser.close(); server.close();
  process.exit(summary() ? 1 : 0);
})();
