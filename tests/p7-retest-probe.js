#!/usr/bin/env node
/*
 * Independent re-test of P7 (origin/p7-payments @ fd870fc), written by the
 * tester, separate from the developer-updated tests/p7-release-probe.js.
 *
 *   SATPREP_TOOLS=... BASE_URL=http://127.0.0.1:<port>/ node tests/p7-retest-probe.js [parts...]
 *   parts: billcancel race remove delete minors again consent childsignin flags
 *
 * BASE_URL must be a tests/route-server.js build of this tree on 127.0.0.1.
 * Parent and child flows are tested: build it with SATPREP_MINOR_ACCOUNTS=on
 * (adults first: FEATURES.minorAccounts is off in the committed config.js).
 * Mock backend only; every page is watched for requests to supabase.co / razorpay.
 *
 * Updated on p7-payments (developer, 2026-11-16) for the compliance re-check:
 * the N3 dialog wording, the longer N4 "Plans and limits" item, a load race
 * (waits for script.js's showScreen) and scrolling before measuring in "race";
 * waits that survive the reload after a child signs in (window.SATPREP_ACCOUNT).
 *
 * Updated 2026-12-09 for the scholarship-only site: the exams used here are
 * paused, so every page has the test switch (SATPREP_TEST_HOOK.paused ===
 * false); children are a name and a PIN behind a parent PIN (no birth year);
 * a child practises in child mode from the family picker (the child code
 * sign-in is gone); "flags" builds its own demo copy on BASE's port + 1 and
 * uses this PC's Chrome (tests/lib.js CHROME).
 */
const L = require("./lib");
const { check, info, sleep } = L;

const BASE = L.BASE;
const PARTS = process.argv.slice(2).length ? process.argv.slice(2) : ["billcancel", "race", "remove", "delete", "minors", "again", "consent", "childsignin", "flags"];
const Y = new Date().getFullYear();
const pad = (n) => String(n).padStart(2, "0");
const today = () => { const d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
const allLogs = [];

function watch(page) {
  const log = L.instrument(page);
  allLogs.push(log);
  page.evaluateOnNewDocument(() => { document.addEventListener("securitypolicyviolation", (e) => console.error("CSPV " + e.violatedDirective + " " + e.blockedURI)); });
  return log;
}
const errs = (log) => log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|mock email/.test(c)));
const external = (log) => log.requests.filter(u => /supabase\.co|razorpay/.test(u));

async function mockBrowser(features) {
  const { browser } = await L.launch({ exam: null, autologin: false, viewport: { width: 1280, height: 900 } });
  const np = browser.newPage.bind(browser);
  const f = features || { plans: true, paywall: true, firstVisit: true };
  // paused: false, the test switch (NEET, JEE Main and UPSC are paused on the scholarship-only site);
  // legacyMinorRules: the 17-year-old's own account is one made before the family picker (backend.js legacyMinors).
  browser.newPage = async () => { const p = await np(); await p.evaluateOnNewDocument((f) => { window.SATPREP_TEST_HOOK = { backend: "mock", persist: true, paused: false, legacyMinorRules: true, features: f }; }, f); return p; };
  return browser;
}
// The family picker (account.js enterFamily, showPicker): a parent with a PIN and children gets
// "Who's practising?" unless the session is still unlocked (then the parent page).
const PPIN = "3691";
const panelNow = (page) => page.evaluate(() => {
  const auth = document.getElementById("authScreen");
  if (auth && !auth.hidden) { const p = [...auth.querySelectorAll("[data-panel]")].find(x => !x.hidden); return p ? p.dataset.panel : "auth"; }
  return !document.getElementById("parentMain").hidden ? "parent" : "app";
});
async function pick(page, who, pin) {
  await page.waitForSelector(`[data-panel="picker"]:not([hidden]) [data-pick="${who}"]`, { timeout: 20000 });
  await page.click(`[data-panel="picker"] [data-pick="${who}"]`);
  await page.$eval("[data-picker-pin] [name=pin]", (el, v) => { el.value = v; }, pin);
  await Promise.all([page.waitForNavigation({ waitUntil: "load", timeout: 8000 }).catch(() => {}), page.click("[data-picker-pin] button[type=submit]")]);
}
async function toPickerFromParent(page) {
  await page.waitForFunction(() => document.querySelector('[data-panel="picker"]:not([hidden])') || !document.getElementById("parentMain").hidden, { timeout: 20000 });
  if ((await panelNow(page)) === "parent") await Promise.all([page.waitForNavigation({ waitUntil: "load", timeout: 8000 }).catch(() => {}), page.click("#parentPicker")]);
  await page.waitForSelector('[data-panel="picker"]:not([hidden])', { timeout: 20000 });
}
// Child mode for kidId from the picker, in the parent's (signed-in) session.
async function childMode(page, kidId, pin) {
  await toPickerFromParent(page);
  await pick(page, kidId, pin);
  await page.waitForFunction(() => window.PLANS && window.SATPREP_ACCOUNT && SATPREP_ACCOUNT.user && SATPREP_ACCOUNT.user() && SATPREP_ACCOUNT.user().role === "child" && window.WORKSPACE && typeof window.showScreen === "function", { timeout: 30000 });
}
async function boot(page) {
  await page.goto(BASE + "privacy.html", { waitUntil: "load" });
  await page.goto(BASE, { waitUntil: "load" });
  await page.waitForFunction(() => window.SATPREP_BACKEND && window.SATPREP_ACCOUNT && window.PLANS_CORE && window.CONSENT, { timeout: 20000 });
}
// A parent (IN, 42) with children; opts.monthly: names that get a monthly plan; opts.yearly likewise.
async function setupParent(page, email, kids, opts) {
  return page.evaluate(async (Y, email, kids, opts) => {
    const be = SATPREP_BACKEND.create(); await be.init();
    const confirm = async (em) => { const m = (await be.outbox()).find(x => x.to === em && x.links && x.links.length); const u = new URL(m.links[0].url); await be.handleAuthLink(u.searchParams.get("mocklink"), u.searchParams.get("token")); };
    await be.signOut().catch(() => null);
    await be.signUpParent({ email, password: "parent-pass-1", birthYear: Y - 42, country: "IN" });
    await confirm(email);
    await be.signInWithPassword({ email, password: "parent-pass-1" }).catch(() => null);
    const out = {};
    // The family picker: a parent PIN, then a child is a name and a PIN (no birth year).
    await be.setParentPin({ pin: "3691" });   // PPIN
    for (const k of kids) {
      const c = await be.addChild({ name: k.name, exams: [k.exam], pin: k.pin, noticeVersion: CONSENT.CONSENT_NOTICE_VERSION, ageBand: "13-17" });
      out[k.name] = { id: c.id, userId: c.userId, code: c.code };
      if ((opts.monthly || []).includes(k.name)) { const o = await be.createOrder({ plan: "exam-monthly", pack: k.exam, child: c.userId }); await be.mockPayOrder(o.subscription_id || o.order_id, true); out[k.name].sub = o.subscription_id; }
      if ((opts.yearly || []).includes(k.name)) { const o = await be.createOrder({ plan: "exam-yearly", pack: k.exam, child: c.userId }); await be.mockPayOrder(o.order_id, true); }
    }
    return out;
  }, Y, email, kids, opts || {});
}
const planLines = (page) => page.$$eval(".ph-plan", els => els.map(e => e.innerText.replace(/\s+/g, " ")));
async function openParent(page) {
  await page.goto(BASE, { waitUntil: "load" });
  await page.waitForFunction(() => document.querySelector('[data-panel="picker"]:not([hidden])') || document.querySelector(".ph-plan"), { timeout: 20000 });
  if ((await panelNow(page)) === "picker") await pick(page, "parent", PPIN);
  await page.waitForSelector(".ph-plan", { timeout: 20000 });
  await page.waitForFunction(() => /Plan and billing/.test((document.getElementById("acctBilling") || {}).textContent || ""), { timeout: 15000 });
  await sleep(400);
}

// ── billcancel: cancel from the parent's Plan and billing section (not the line), note survives the redraw, double-click ──
async function billcancel() {
  const browser = await mockBrowser(); const page = await browser.newPage(); const log = watch(page);
  try {
    await boot(page);
    const k = await setupParent(page, "bc-parent@example.com", [{ name: "Asha", exam: "jee-main", pin: "1357" }, { name: "Dev", exam: "neet", pin: "2468" }], { monthly: ["Asha", "Dev"] });
    await openParent(page);
    const b = await page.$$eval('#acctBilling [data-pl="cancel"]', els => els.map(e => e.textContent));
    info("billing cancel buttons: " + JSON.stringify(b));
    check(b.length === 2 && b.some(t => /for Asha/.test(t)) && b.some(t => /for Dev/.test(t)), "billcancel: Plan and billing has a Cancel per child's monthly plan, labelled with the child", b);
    const lc = await page.$$eval('.ph-plan [data-pl="cancel"]', els => els.length);
    check(lc === 2, "billcancel: each child's plan line has its own Cancel", lc);
    // Layout with Cancel + Plans on each line, at phone widths and desktop.
    for (const [w, h] of [[360, 640], [390, 844], [430, 900], [1280, 800]]) {
      await page.setViewport({ width: w, height: h }); await sleep(300);
      const o = await L.overflowReport(page);
      const clip = await page.$$eval(".ph-plan button, #acctBilling button", els => els.filter(e => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > innerWidth).map(e => e.textContent));
      check(o.scrollWidth <= w && o.offenders.length === 0 && clip.length === 0, `billcancel layout ${w}: no horizontal scroll, no clipped buttons`, { sw: o.scrollWidth, off: o.offenders.slice(0, 3), clip });
      await page.evaluate(() => document.querySelector(".ph-plan").scrollIntoView({ block: "center" }));
      await L.shot(page, `p7rt-parent-lines-${w}`, false);
    }
    await page.setViewport({ width: 1280, height: 900 });
    // Double-click the billing Cancel for Asha.
    let dialogs = 0; page.on("dialog", () => dialogs++);
    await page.evaluate(() => { const btn = [...document.querySelectorAll('#acctBilling [data-pl="cancel"]')].find(e => /Asha/.test(e.textContent)); btn.click(); btn.click(); });
    await page.waitForFunction(() => /won't renew/.test((document.getElementById("plCancelNote") || {}).textContent || ""), { timeout: 15000 });
    await sleep(1200);
    const st = await page.evaluate(() => ({ note: document.getElementById("plCancelNote").textContent, noteHidden: document.getElementById("plCancelNote").hidden, bill: [...document.querySelectorAll('#acctBilling [data-pl="cancel"]')].map(e => e.textContent), lines: [...document.querySelectorAll(".ph-plan")].map(e => e.innerText.replace(/\s+/g, " ")) }));
    info("after billing cancel: " + JSON.stringify(st));
    check(!st.noteHidden && /won't renew/.test(st.note), "billcancel: the 'won't renew' note is shown after the parent page redraws", st.note);
    check(st.bill.length === 1 && /Dev/.test(st.bill[0]), "billcancel: only Dev's Cancel is left in billing", st.bill);
    check(st.lines.some(l => /Asha/.test(l) || true) && st.lines.some(l => /JEE Main · until/.test(l)) && st.lines.some(l => /NEET-UG · renews/.test(l)), "billcancel: Asha's line says 'until', Dev's still 'renews'", st.lines);
    info("confirm dialogs on double-click: " + dialogs);
    const ents = await page.evaluate(async () => (await SATPREP_ACCOUNT.backend.loadEntitlements()).map(r => ({ u: r.user_id, ar: r.auto_renew, ref: r.source_ref })));
    check(ents.filter(r => r.ar).length === 1, "billcancel: server state has exactly one renewing plan left", ents);
    // Dev's line cancel; dismissing the confirm keeps it.
    page._dialogAction = "dismiss";
    await page.click('.ph-plan [data-pl="cancel"]'); await sleep(800);
    check(await page.$$eval('.ph-plan [data-pl="cancel"]', e => e.length) === 1, "billcancel: dismissing the confirm leaves the plan renewing");
    page._dialogAction = "accept";
    await L.shot(page, "p7rt-billcancel-1280", false);
    // Reload: Asha's state persists.
    await openParent(page);
    const after = await planLines(page);
    check(after.some(l => /JEE Main · until/.test(l)) && after.some(l => /NEET-UG · renews/.test(l)), "billcancel: after reload the cancelled plan stays 'until'", after);
    check(external(log).length === 0, "billcancel: no request to supabase.co or Razorpay", external(log).slice(0, 3));
    check(errs(log).length === 0, "billcancel: no console errors or CSP violations", errs(log).slice(0, 5));
  } finally { await browser.close(); }
}

// ── race: Cancel, then "Plans" on the same line at various delays ──
// Two variants: "aim" clicks where the Plans button was when Cancel was clicked
// (a user moving the mouse there); "fresh" clicks the Plans button wherever it is now.
async function race() {
  const browser = await mockBrowser(); const page = await browser.newPage(); const log = watch(page);
  try {
    await boot(page);
    const kids = [1, 2, 3, 4, 5, 6].map(i => ({ name: "Kid" + i, exam: "jee-main", pin: "135" + i }));
    await setupParent(page, "race-parent@example.com", kids, { monthly: kids.map(k => k.name) });
    await page.evaluateOnNewDocument(() => {
      window.__dlg = [];
      document.addEventListener("DOMContentLoaded", () => {
        const d = document.getElementById("plansDialog");
        if (d) { new MutationObserver(() => window.__dlg.push((d.open ? "open " : "close ") + Math.round(performance.now()))).observe(d, { attributes: true, attributeFilter: ["open"] }); }
      });
    });
    // Focus and scroll after cancelling from a line, by keyboard.
    await openParent(page);
    await page.setViewport({ width: 1280, height: 600 });
    const lastCancel = (await page.$$('.ph-plan [data-pl="cancel"]')).pop();
    await lastCancel.evaluate(e => e.scrollIntoView({ block: "center" }));
    const y0 = await page.evaluate(() => scrollY);
    await lastCancel.focus(); await page.keyboard.press("Enter");
    await page.waitForFunction(() => /won't renew/.test((document.getElementById("plCancelNote") || {}).textContent || ""), { timeout: 15000 });
    await sleep(500);
    const fsd = await page.evaluate(() => ({ y: scrollY, active: document.activeElement.tagName + "#" + document.activeElement.id + "." + document.activeElement.className }));
    info("after keyboard Cancel on a line: scroll " + y0 + " -> " + fsd.y + ", focus " + fsd.active);
    check(!/^BODY/.test(fsd.active), "cancel (keyboard): focus isn't dropped to <body> after the line redraws", fsd.active);
    check(Math.abs(fsd.y - y0) < 50, "cancel: the page doesn't jump after the redraw", { y0, y: fsd.y });
    await page.setViewport({ width: 1280, height: 900 });
    const results = [];
    const plan = [["aim", 0], ["aim", 60], ["aim", 300], ["fresh", 40], ["fresh", 200]];
    for (const [mode, delay] of plan) {
      await openParent(page);
      const c = await page.$('.ph-plan [data-pl="cancel"]');
      if (!c) { results.push({ mode, delay, skipped: true }); continue; }
      // Scroll first, so "before" is where the button is when Cancel is clicked (c.click() would scroll after measuring).
      await c.evaluate(e => e.scrollIntoView({ block: "center" }));
      const line = await c.evaluate(e => e.closest(".ph-plan").dataset.phPlan);
      const sel = `.ph-plan[data-ph-plan="${line}"] [data-pl="pricing"]`;
      const before = await page.$eval(sel, e => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
      const t0 = await page.evaluate(() => { window.__dlg = []; return performance.now(); });
      await c.click();
      await sleep(delay);
      let at = before;
      if (mode === "fresh") at = await page.$eval(sel, e => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }).catch(() => before);
      const under = await page.evaluate((p) => { const e = document.elementFromPoint(p.x, p.y); return e ? (e.dataset && e.dataset.pl ? "[data-pl=" + e.dataset.pl + "]" : e.tagName + "." + e.className) : null; }, at);
      await page.mouse.click(at.x, at.y);
      await sleep(2500);
      const s = await page.evaluate((t0) => { const d = document.getElementById("plansDialog"); return { open: !!d && d.open, title: (document.getElementById("plansTitle") || {}).textContent || "", events: window.__dlg.map(x => x.replace(/(\d+)$/, (m) => String(Math.round(m - t0)))) }; }, t0);
      results.push({ mode, delay, moved: Math.round(at.x - before.x), under, ...s });
      await page.keyboard.press("Escape"); await sleep(200);
    }
    results.forEach(r => info("race: " + JSON.stringify(r)));
    const freshLost = results.filter(r => r.mode === "fresh" && !r.open);
    const aimLost = results.filter(r => r.mode === "aim" && !r.open);
    const closedAfterOpen = results.filter(r => r.events && r.events.some(e => /^close/.test(e)) && r.events.some(e => /^open/.test(e)));
    check(freshLost.length === 0, "race: clicking the Plans button where it is right after a Cancel opens the dialog", freshLost);
    check(aimLost.length === 0, "race: a click aimed at the Plans button as it was before Cancel isn't lost when the line redraws", aimLost);
    check(closedAfterOpen.length === 0, "race: the redraw never closes a Plans dialog that opened", closedAfterOpen);
    check(external(log).length === 0 && errs(log).length === 0, "race: no external requests, no console errors", errs(log).slice(0, 5));
  } finally { await browser.close(); }
}

// ── remove: remove a child with a monthly plan (and one without) through the parent page ──
async function remove() {
  const browser = await mockBrowser(); const page = await browser.newPage(); const log = watch(page);
  try {
    await boot(page);
    const k = await setupParent(page, "rm-parent@example.com", [{ name: "Ira", exam: "neet", pin: "1357" }, { name: "Om", exam: "upsc-pre", pin: "2468" }, { name: "Tara", exam: "jee-main", pin: "9753" }], { monthly: ["Ira", "Tara"] });
    await openParent(page);
    const before = await page.evaluate(async () => SATPREP_ACCOUNT.backend.mockRazorpayCancels());
    check(before.length === 0, "remove: no Razorpay cancels before", before);
    // Open remove for Om (no plan): the plan note still shows (it's conditional wording) — record it.
    await page.click(`[data-ph="remove"][data-id="${k.Om.id}"]`);
    const omForm = await page.$eval('[data-ph-form="remove"]', f => f.innerText);
    info("remove form (Om, no plan): " + omForm.replace(/\n+/g, " | "));
    check(/monthly plan .*is cancelled now, so it won.t renew/.test(omForm) && !/legal review/.test(omForm), "remove: the remove dialog says a monthly plan is cancelled now (plans on; N3 wording, no review marker)");
    await page.click('[data-ph-form="remove"] input[name="sure"]');
    await page.click('[data-ph-form="remove"] button[type="submit"]');
    await page.waitForFunction(() => /was removed/.test(document.getElementById("parentHome").textContent), { timeout: 15000 });
    const c1 = await page.evaluate(async () => SATPREP_ACCOUNT.backend.mockRazorpayCancels());
    check(c1.length === 0, "remove: removing a child with no plan cancels nothing", c1);
    // Remove Ira (monthly).
    await page.click(`[data-ph="remove"][data-id="${k.Ira.id}"]`);
    await page.click('[data-ph-form="remove"] input[name="sure"]');
    // Double-submit.
    await page.evaluate(() => { const b = document.querySelector('[data-ph-form="remove"] button[type="submit"]'); b.click(); b.click(); });
    await page.waitForFunction(() => /Ira was removed/.test(document.getElementById("parentHome").textContent), { timeout: 15000 });
    await sleep(800);
    const st = await page.evaluate(async (ids) => {
      const be = SATPREP_ACCOUNT.backend;
      return { cancels: await be.mockRazorpayCancels(), ents: (await be.loadEntitlements()).map(r => ({ u: r.user_id, ar: r.auto_renew, ref: r.source_ref })), pays: (await be.loadPayments()).map(p => ({ sub: p.rzp_subscription_id, st: p.status, ben: p.beneficiary_id })), kids: (await be.listChildren()).map(c => c.name), err: (document.querySelector('[data-error]:not([hidden])') || {}).textContent || "" };
    }, k);
    info("after removing Ira: " + JSON.stringify(st));
    check(st.cancels.length === 1 && st.cancels[0].sub === k.Ira.sub && st.cancels[0].atCycleEnd === 0, "remove: Ira's subscription was cancelled at Razorpay at once (atCycleEnd 0), and only hers", st.cancels);
    check(!st.ents.some(r => r.ref === k.Ira.sub) || !st.ents.some(r => r.ref === k.Ira.sub && r.ar), "remove: Ira's plan no longer renews / is gone", st.ents);
    check(st.ents.some(r => r.ref === k.Tara.sub && r.ar), "remove: Tara's monthly plan is untouched", st.ents);
    check(st.pays.some(p => p.sub === k.Ira.sub), "remove: the parent keeps the payment record for Ira's plan", st.pays);
    check(st.kids.length === 1 && st.kids[0] === "Tara", "remove: only Tara is left", st.kids);
    check(!st.err, "remove: no error after a double submit", st.err);
    const bill = await page.$eval("#acctBilling", e => e.innerText);
    check(!/Cancel .*for Ira/.test(bill), "remove: no stale Cancel for Ira in billing", bill.slice(0, 300));
    // Plans off: the remove note is hidden.
    await L.shot(page, "p7rt-remove-1280", false);
    check(external(log).length === 0 && errs(log).length === 0, "remove: no external requests, no console errors", errs(log).slice(0, 5));
  } finally { await browser.close(); }
  // Plans off: the remove and delete confirmations don't mention plans.
  const b2 = await mockBrowser({ plans: false, paywall: false, firstVisit: true }); const p2 = await b2.newPage(); const log2 = watch(p2);
  try {
    await boot(p2);
    const k = await setupParent(p2, "rm-off@example.com", [{ name: "Neel", exam: "neet", pin: "1357" }], {});
    await p2.goto(BASE, { waitUntil: "load" });
    await p2.waitForFunction(() => document.querySelector('[data-panel="picker"]:not([hidden])') || document.querySelector('[data-ph="remove"]'), { timeout: 20000 });
    if ((await panelNow(p2)) === "picker") await pick(p2, "parent", PPIN);
    await p2.waitForSelector(`[data-ph="remove"]`, { timeout: 20000 });
    check(!(await p2.$(".ph-plan")) && !(await p2.$("#parentMain #acctBilling")), "plans off: no plan lines and no billing on the parent page");
    await p2.click(`[data-ph="remove"][data-id="${k.Neel.id}"]`);
    const t = await p2.$eval('[data-ph-form="remove"]', f => f.innerText);
    check(!/plan/i.test(t), "plans off: the remove confirmation doesn't mention plans", t);
    await p2.click('[data-ph="delete-open"]');
    const d = await p2.$eval('[data-ph-form="delete"]', f => f.innerText);
    check(!/plan/i.test(d), "plans off: the parent's delete confirmation doesn't mention plans", d);
    // Remove still works with plans off (family function path in mock).
    await p2.click(`[data-ph="remove"][data-id="${k.Neel.id}"]`);
    await p2.click('[data-ph-form="remove"] input[name="sure"]');
    await p2.click('[data-ph-form="remove"] button[type="submit"]');
    await p2.waitForFunction(() => /was removed/.test(document.getElementById("parentHome").textContent), { timeout: 15000 });
    check(true, "plans off: removing a child still works");
    check(errs(log2).length === 0, "plans off: no console errors", errs(log2).slice(0, 5));
  } finally { await b2.close(); }
}

// ── delete: an adult student with a monthly plan deletes the account; a parent deletes theirs ──
async function del() {
  const browser = await mockBrowser(); const page = await browser.newPage(); const log = watch(page);
  try {
    await boot(page);
    const sub = await page.evaluate(async (Y) => {
      const be = SATPREP_BACKEND.create(); await be.init();
      const confirm = async (em) => { const m = (await be.outbox()).find(x => x.to === em && x.links && x.links.length); const u = new URL(m.links[0].url); await be.handleAuthLink(u.searchParams.get("mocklink"), u.searchParams.get("token")); };
      await be.signOut().catch(() => null);
      await be.signUp({ email: "del-adult@example.com", password: "adult-pass-1", birthYear: Y - 25, country: "IN", grade: 12 });
      await confirm("del-adult@example.com");
      await be.signInWithPassword({ email: "del-adult@example.com", password: "adult-pass-1" }).catch(() => null);
      const o = await be.createOrder({ plan: "exam-monthly", pack: "neet" }); await be.mockPayOrder(o.subscription_id || o.order_id, true);
      return o.subscription_id;
    }, Y);
    await page.goto(BASE, { waitUntil: "load" });
    await page.waitForFunction(() => window.PLANS && SATPREP_ACCOUNT.user && SATPREP_ACCOUNT.user() && window.WORKSPACE, { timeout: 30000 });
    await page.waitForFunction(() => ["examPicker", "examHome", "landing", "onboarding"].some(x => !document.getElementById(x).hidden), { timeout: 30000 });
    await page.evaluate(() => WORKSPACE.openExam("neet"));
    await page.waitForFunction(() => [...document.querySelectorAll("#ehSettingsBtn, #appNav [data-nav=settings]")].some(e => e.getClientRects().length), { timeout: 20000 });
    await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]");
    await page.waitForFunction(() => /Current plan/.test((document.getElementById("acctBilling") || {}).textContent || ""), { timeout: 15000 });
    const bill = await page.$eval("#acctBilling", e => ({ t: e.innerText, cancel: e.querySelectorAll('[data-pl="cancel"]').length }));
    check(bill.cancel === 1, "delete: the adult's own monthly plan has a Cancel in Settings", bill);
    await page.click("#acctDelete");
    await page.waitForFunction(() => document.getElementById("deleteDialog").open, { timeout: 5000 });
    const note = await page.evaluate(() => { const n = document.getElementById("deletePlanNote"); return { hidden: n.hidden, vis: n.getClientRects().length > 0, text: n.textContent }; });
    check(!note.hidden && note.vis, "delete: the delete dialog shows the plan-cancel note (plans on)", note);
    await L.shot(page, "p7rt-delete-dialog-1280", false);
    await page.click("#deleteSure");
    // Capture the mock DB before it goes (the account is signed out after).
    await page.evaluate(() => { const b = document.getElementById("deleteConfirm"); b.click(); b.click(); });
    await sleep(3000);
    const cancels = await page.evaluate(async () => { const be = SATPREP_BACKEND.create(); await be.init(); return be.mockRazorpayCancels(); });
    info("after delete, razorpay cancels: " + JSON.stringify(cancels));
    check(cancels.some(c => c.sub === sub && c.atCycleEnd === 0), "delete: the adult's subscription was cancelled at Razorpay at once before deletion", cancels);
    check(errs(log).filter(e => !/deleted/.test(e)).length === 0, "delete: no console errors", errs(log).slice(0, 5));
  } finally { await browser.close(); }
  // Parent deletes the account: every child's monthly plan is cancelled.
  const b2 = await mockBrowser(); const p2 = await b2.newPage(); const log2 = watch(p2);
  try {
    await boot(p2);
    const k = await setupParent(p2, "del-parent@example.com", [{ name: "Ana", exam: "neet", pin: "1357" }, { name: "Ben", exam: "jee-main", pin: "2468" }], { monthly: ["Ana", "Ben"] });
    await openParent(p2); await sleep(1500);   // the parent page redraws more than once on load (see the report)
    await p2.click('[data-ph="delete-open"]');
    const d = await p2.$eval('[data-ph-form="delete"]', f => f.innerText);
    check(/monthly plan you pay for is cancelled now/.test(d) && !/legal review/.test(d), "delete (parent): the confirmation says monthly plans are cancelled (N3 wording)", d);
    await p2.click('[data-ph-form="delete"] input[name="sure"]');
    const sb = await p2.$eval('[data-ph-form="delete"] button[type="submit"]', b => ({ disabled: b.disabled, text: b.textContent }));
    info("parent delete submit button: " + JSON.stringify(sb));
    await p2.click('[data-ph-form="delete"] button[type="submit"]');
    const gone = await p2.waitForFunction(() => /deleted=1/.test(location.search), { timeout: 15000 }).then(() => true).catch(() => false);
    info("parent delete: reached ?deleted=1: " + gone + "; url " + p2.url() + "; error: " + await p2.evaluate(() => { const e = document.querySelector('[data-ph-form="delete"] [data-error]'); return e ? e.textContent : "(form gone)"; }).catch(() => "?"));
    await sleep(1500);
    const cancels = await p2.evaluate(async () => { const be = SATPREP_BACKEND.create(); await be.init(); return be.mockRazorpayCancels(); });
    info("parent delete cancels: " + JSON.stringify(cancels));
    check([k.Ana.sub, k.Ben.sub].every(s => cancels.some(c => c.sub === s && c.atCycleEnd === 0)), "delete (parent): both children's subscriptions were cancelled at once", cancels);
    check(errs(log2).length === 0, "delete (parent): no console errors", errs(log2).slice(0, 5));
  } finally { await b2.close(); }
}

// ── minors: under-18 and child; mock limit, results screen, checkout, openPricing ──
async function minors() {
  const browser = await mockBrowser(); const page = await browser.newPage(); const log = watch(page);
  const bad = /plan|parent|guardian|₹|price|buy|upgrade/i;
  try {
    await boot(page);
    const r = await page.evaluate(async (Y) => {
      const be = SATPREP_BACKEND.create(); await be.init();
      const confirm = async (em) => { const m = (await be.outbox()).find(x => x.to === em && x.links && x.links.length); const u = new URL(m.links[0].url); await be.handleAuthLink(u.searchParams.get("mocklink"), u.searchParams.get("token")); };
      await be.signOut().catch(() => null);
      await be.signUp({ email: "mn-teen@example.com", password: "teen-pass-1", birthYear: Y - 17, country: "GB", grade: 12 });
      await confirm("mn-teen@example.com").catch(() => null);
      await be.signOut().catch(() => null);
      await be.signUpParent({ email: "mn-parent@example.com", password: "parent-pass-1", birthYear: Y - 40, country: "IN" });
      await confirm("mn-parent@example.com");
      await be.signInWithPassword({ email: "mn-parent@example.com", password: "parent-pass-1" }).catch(() => null);
      // The family picker: a parent PIN, then a child is a name and a PIN (no birth year, no child sign-in code).
      await be.setParentPin({ pin: "3691" });   // PPIN
      const kid = await be.addChild({ name: "Ravi", exams: ["neet"], pin: "4826", noticeVersion: CONSENT.CONSENT_NOTICE_VERSION, ageBand: "13-17" });
      await be.signOut();
      return { kidId: kid.id };
    }, Y);
    const signInAs = (email, password) => page.evaluate(async (email, password) => { const be = SATPREP_BACKEND.create(); await be.init(); await be.signOut().catch(() => null); await be.signInWithPassword({ email, password }); }, email, password);
    const who = [
      ["under-18 (17, GB)", async () => { await signInAs("mn-teen@example.com", "teen-pass-1"); await page.goto(BASE, { waitUntil: "load" }); }],
      // A child practises in child mode from the family picker (the child code sign-in is gone).
      ["child", async () => { await signInAs("mn-parent@example.com", "parent-pass-1"); await page.goto(BASE, { waitUntil: "load" }); await childMode(page, r.kidId, "4826"); }],
    ];
    for (const [label, fn] of who) {
      await fn();
      await page.waitForFunction(() => window.PLANS && window.SATPREP_ACCOUNT && SATPREP_ACCOUNT.user && SATPREP_ACCOUNT.user() && window.WORKSPACE && typeof window.showScreen === "function", { timeout: 30000 });
      const u = await page.evaluate(() => ({ role: SATPREP_ACCOUNT.user().role, by: SATPREP_ACCOUNT.user().profile && SATPREP_ACCOUNT.user().profile.birthYear }));
      info(label + ": " + JSON.stringify(u));
      const st = await page.evaluate(() => ["examPicker", "examHome", "landing", "onboarding", "authScreen"].filter(x => { const e = document.getElementById(x); return e && !e.hidden; }));
      info(label + " screens: " + st.join(","));
      await page.waitForFunction(() => ["examPicker", "examHome", "landing", "onboarding"].some(x => !document.getElementById(x).hidden), { timeout: 30000 });
      await page.evaluate(() => WORKSPACE.openExam("neet"));
      await page.waitForFunction(() => { const p = document.getElementById("ehPractice"); return p && !p.hidden && p.querySelector("[data-pf-auto]"); }, { timeout: 30000 });
      // Results screen, then New set like this at the cap.
      await page.evaluate((d) => localStorage.setItem("xp.pf.usage", JSON.stringify({ day: d, q: 18, mocks: {} })), today());
      await page.select("#pfLength", "5"); await page.click("[data-pf-auto]");
      for (let i = 0; i < 10; i++) {
        if (await page.evaluate(() => !document.getElementById("pfResults").hidden)) break;
        await page.waitForFunction(() => !document.getElementById("pfQuiz").hidden, { timeout: 15000 });
        await page.evaluate(() => { const o = document.querySelector("#pfOptions .option"); if (o) o.click(); else { const i = document.querySelector("#sprInput"); if (i) { i.value = "1"; i.dispatchEvent(new Event("input", { bubbles: true })); } } });
        await sleep(60); await page.evaluate(() => document.getElementById("pfSubmit").click()); await sleep(60);
        await page.click("#pfNext"); await sleep(80);
      }
      await page.waitForFunction(() => !document.getElementById("pfResults").hidden, { timeout: 10000 });
      await page.click("#pfAgain"); await sleep(1200);
      const c = await page.evaluate(() => { const c = document.getElementById("plUpgrade"); return c ? { text: c.innerText, vis: c.getClientRects().length > 0 && !c.closest("[hidden]"), focus: document.activeElement === c, inResults: !!c.closest("#pfResults"), btns: [...c.querySelectorAll("button")].map(b => b.textContent) } : null; });
      info(label + " results-screen card: " + JSON.stringify(c));
      check(c && c.vis && c.inResults && /^You've reached today's practice limit\. More tomorrow\./.test(c.text) && !bad.test(c.text) && c.btns.join() === "OK", `${label}: 'New set like this' at the cap shows the neutral message on the results screen, OK only`, c);
      await L.shot(page, `p7rt-minor-results-${label.split(" ")[0]}-1280`, false);
      await page.keyboard.press("Enter"); await sleep(300);   // OK has focus? Enter on the card does nothing; click OK.
      await page.click('#plUpgrade [data-pl="dismiss"]').catch(() => {}); await sleep(300);
      const af = await page.evaluate(() => document.activeElement && (document.activeElement.id || document.activeElement.tagName));
      check(af !== "BODY", `${label}: after OK focus isn't on <body>`, af);
      // Mock limit.
      await page.click("#pfHome").catch(() => {}); await sleep(500);
      await page.evaluate((m) => localStorage.setItem("xp.pf.usage", JSON.stringify({ day: m + "-01", q: 0, mocks: { neet: { month: m, n: 1 } } })), today().slice(0, 7));
      await page.click("[data-mk-open]");
      await page.waitForSelector("#plUpgrade", { timeout: 15000 });
      const mc = await page.$eval("#plUpgrade", e => e.innerText);
      info(label + " mock card: " + mc.replace(/\n+/g, " | "));
      check(/^You've reached this month's mock test limit for NEET-UG\. More on 1 /.test(mc) && !bad.test(mc), `${label}: the mock limit message is neutral`, mc);
      // openPricing does nothing; Settings has no See plans, no prices.
      await page.evaluate(() => PLANS.openPricing({ pack: "neet" })); await sleep(800);
      check(!(await page.evaluate(() => { const d = document.getElementById("plansDialog"); return !!d && d.open; })), `${label}: PLANS.openPricing() doesn't open for them`);
      await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]");
      await page.waitForFunction(() => /Current plan/.test((document.getElementById("acctBilling") || {}).textContent || ""), { timeout: 15000 });
      const bill = await page.$eval("#acctBilling", e => ({ t: e.innerText, seePlans: !!e.querySelector('[data-pl="pricing"]') }));
      info(label + " billing: " + bill.t.replace(/\n+/g, " | "));
      check(!bill.seePlans && !/₹/.test(bill.t), `${label}: Settings billing has no See plans and no prices`, bill);
      const del = await page.evaluate(() => { const n = document.getElementById("deletePlanNote"); return n ? { hidden: n.hidden, text: n.textContent } : null; });
      info(label + " deletePlanNote: " + JSON.stringify(del));
      await page.evaluate(() => document.getElementById("settingsDialog").close());
      // checkout.html directly.
      await page.goto(BASE + "checkout.html?plan=exam-yearly&pack=neet", { waitUntil: "load" });
      await page.waitForFunction(() => document.getElementById("coText").textContent !== "Loading…", { timeout: 15000 });
      const co = await page.evaluate(() => ({ title: document.getElementById("coTitle").textContent, text: document.getElementById("coText").textContent, pay: !document.getElementById("coPay").hidden, summary: (document.getElementById("coSummary") || {}).innerText || "", rz: !!document.querySelector('script[src*="razorpay"]') }));
      info(label + " checkout: " + JSON.stringify(co));
      check(!co.pay && !co.rz && !/₹/.test(co.text + co.summary) && !/parent|guardian|ask/i.test(co.text), `${label}: checkout.html refuses with no price, no pay button, no ask-your-parent`, co);
      await page.goto(BASE, { waitUntil: "load" });
    }
    check(external(log).length === 0, "minors: no request to supabase.co or Razorpay", external(log).slice(0, 3));
    check(errs(log).length === 0, "minors: no console errors or CSP violations", errs(log).slice(0, 5));
  } finally { await browser.close(); }
}

// ── again: adult, results-screen card, Not now (mouse and keyboard) focus, stale card ──
async function again() {
  const { browser } = await L.launch({ exam: null, hook: { persist: true, features: { plans: true, paywall: true } }, viewport: { width: 1280, height: 900 } });
  const page = await browser.newPage(); const log = watch(page);
  try {
    await page.goto(BASE, { waitUntil: "load" });
    await page.waitForFunction(() => window.WORKSPACE && window.RUNNER && typeof window.showScreen === "function" && ["examPicker", "examHome", "landing", "onboarding"].some(x => !document.getElementById(x).hidden), { timeout: 30000 });
    await page.evaluate(() => WORKSPACE.openExam("jee-main"));
    await page.waitForFunction(() => { const p = document.getElementById("ehPractice"); return p && !p.hidden && p.querySelector("[data-pf-auto]"); }, { timeout: 30000 });
    const play = async () => {
      for (let i = 0; i < 12; i++) {
        if (await page.evaluate(() => !document.getElementById("pfResults").hidden)) return;
        await page.waitForFunction(() => !document.getElementById("pfQuiz").hidden, { timeout: 15000 });
        await page.evaluate(() => { const o = document.querySelector("#pfOptions .option"); if (o) o.click(); else { const i = document.querySelector("#sprInput"); if (i) { i.value = "1"; i.dispatchEvent(new Event("input", { bubbles: true })); } } });
        await sleep(60); await page.evaluate(() => document.getElementById("pfSubmit").click()); await sleep(60);
        await page.click("#pfNext"); await sleep(80);
      }
    };
    await page.evaluate((d) => localStorage.setItem("xp.pf.usage", JSON.stringify({ day: d, q: 18, mocks: {} })), today());
    await page.select("#pfLength", "5"); await page.click("[data-pf-auto]");
    await play();
    for (const w of [[1280, 800], [360, 640]]) {
      await page.setViewport({ width: w[0], height: w[1] });
      await page.evaluate(() => document.getElementById("pfAgain").scrollIntoView({ block: "center" }));
      await page.click("#pfAgain"); await sleep(1200);
      const c = await page.evaluate(() => { const c = document.getElementById("plUpgrade"); if (!c) return null; const r = c.getBoundingClientRect(); return { text: c.innerText.slice(0, 120), inResults: !!c.closest("#pfResults"), vis: r.height > 0 && !c.closest("[hidden]"), inView: r.top >= 0 && r.bottom <= innerHeight + 1, focus: document.activeElement === c, n: document.querySelectorAll("#plUpgrade").length, sw: document.documentElement.scrollWidth }; });
      info(`again ${w[0]}: ` + JSON.stringify(c));
      check(c && c.vis && c.inResults && c.focus && c.n === 1 && /today's free practice/.test(c.text), `again ${w[0]}: the card shows on the results screen, focused, once`, c);
      check(c && c.inView, `again ${w[0]}: the card is in view`, c);
      check(c && c.sw <= w[0], `again ${w[0]}: no horizontal scroll`, c && c.sw);
      await L.shot(page, `p7rt-again-${w[0]}`, false);
      // Not now by mouse: focus back to #pfAgain.
      await page.click('#plUpgrade [data-pl="dismiss"]'); await sleep(300);
      const af = await page.evaluate(() => document.activeElement && (document.activeElement.id || document.activeElement.tagName));
      check(af === "pfAgain", `again ${w[0]}: 'Not now' (mouse) returns focus to 'New set like this'`, af);
    }
    await page.setViewport({ width: 1280, height: 800 });
    // Keyboard: Enter on New set like this, Tab to Not now, Enter.
    await page.focus("#pfAgain"); await page.keyboard.press("Enter"); await sleep(1000);
    await page.focus('#plUpgrade [data-pl="dismiss"]'); await page.keyboard.press("Enter"); await sleep(300);
    const kf = await page.evaluate(() => document.activeElement && (document.activeElement.id || document.activeElement.tagName));
    check(kf === "pfAgain", "again: 'Not now' (keyboard) returns focus to 'New set like this'", kf);
    // Card left on the results screen, then Back to the exam: is there a stale card later?
    await page.click("#pfAgain"); await sleep(1000);
    await page.click("#pfHome"); await sleep(600);
    const home = await page.evaluate(() => ({ cards: document.querySelectorAll("#plUpgrade").length, inResults: !!document.querySelector("#pfResults #plUpgrade"), ehVis: !document.getElementById("ehPractice").hidden }));
    info("after Back to the exam with the card on results: " + JSON.stringify(home));
    // Next day: a full set, results without a stale card.
    await page.evaluate(() => localStorage.setItem("xp.pf.usage", JSON.stringify({ day: "2000-01-01", q: 20, mocks: {} })));
    await page.select("#pfLength", "5"); await page.click("[data-pf-auto]");
    await play();
    const res = await page.evaluate(() => ({ stale: !!document.querySelector("#pfResults #plUpgrade"), results: !document.getElementById("pfResults").hidden }));
    check(res.results && !res.stale, "again: a later results screen has no stale limit card", res);
    // Not now from the practice home (no results): focus goes somewhere sensible.
    await page.click("#pfHome"); await sleep(500);
    await page.evaluate((d) => localStorage.setItem("xp.pf.usage", JSON.stringify({ day: d, q: 20, mocks: {} })), today());
    await page.focus("[data-pf-auto]"); await page.keyboard.press("Enter");
    await page.waitForSelector("#plUpgrade", { timeout: 15000 });
    await page.focus('#plUpgrade [data-pl="dismiss"]'); await page.keyboard.press("Enter"); await sleep(300);
    const hf = await page.evaluate(() => { const a = document.activeElement; return a && (a.tagName + (a.dataset && "pfAuto" in a.dataset ? "[data-pf-auto]" : "#" + a.id)); });
    check(/data-pf-auto/.test(hf), "again: 'Not now' on the practice home returns focus to the button that started the set", hf);
    // Card opened by mock button then Not now.
    await page.evaluate((m) => localStorage.setItem("xp.pf.usage", JSON.stringify({ day: m + "-01", q: 0, mocks: { "jee-main": { month: m, n: 1 } } })), today().slice(0, 7));
    await page.focus("[data-mk-open]"); await page.keyboard.press("Enter");
    await page.waitForSelector("#plUpgrade", { timeout: 15000 });
    await page.focus('#plUpgrade [data-pl="dismiss"]'); await page.keyboard.press("Enter"); await sleep(300);
    const mf = await page.evaluate(() => { const a = document.activeElement; return a && (a.tagName + ("mkOpen" in (a.dataset || {}) ? "[data-mk-open]" : "#" + a.id)); });
    check(mf !== "BODY#", "again: 'Not now' on the mock card doesn't drop focus to <body>", mf);
    info("after mock-card Not now focus: " + mf);
    check(external(log).length === 0 && errs(log).length === 0, "again: no external requests, no console errors", errs(log).slice(0, 5));
  } finally { await browser.close(); }
}

// ── consent: a new child through the parent page's form, notice 2026-11-e, old version refused ──
async function consent() {
  const browser = await mockBrowser(); const page = await browser.newPage(); const log = watch(page);
  try {
    await boot(page);
    await page.evaluate(async (Y) => {
      const be = SATPREP_BACKEND.create(); await be.init();
      const confirm = async (em) => { const m = (await be.outbox()).find(x => x.to === em && x.links && x.links.length); const u = new URL(m.links[0].url); await be.handleAuthLink(u.searchParams.get("mocklink"), u.searchParams.get("token")); };
      await be.signOut().catch(() => null);
      await be.signUpParent({ email: "cs-parent@example.com", password: "parent-pass-1", birthYear: Y - 38, country: "IN" });
      await confirm("cs-parent@example.com");
      await be.signInWithPassword({ email: "cs-parent@example.com", password: "parent-pass-1" }).catch(() => null);
    }, Y);
    await page.goto(BASE, { waitUntil: "load" });
    // "Add a child" is hidden (parent.js ADD_CHILD_OPEN, 2026-12-09), and with it the form's family
    // notice (its checks are retired); a child is added through the backend with the current notice.
    await page.waitForSelector("#parentHome .parent-intro", { timeout: 20000 });
    const addUi = await page.evaluate(() => ({ form: (document.getElementById("phAdd") || {}).outerHTML || null, button: (document.querySelector('[data-ph="add-open"]') || {}).outerHTML || null, intro: document.querySelector("#parentHome .parent-intro").innerText.slice(0, 160) }));
    check(!addUi.form && !addUi.button, "consent: the parent page offers no add-child form", { form: addUi.form && addUi.form.slice(0, 200), button: addUi.button, intro: addUi.intro });
    await L.seedFamily(page, { ppin: "3691", kids: [{ name: "Nia", pin: "8642", exams: ["neet"] }] });
    const added = await page.evaluate(async () => {
      const be = SATPREP_ACCOUNT.backend;
      const mails = (await be.outbox()).filter(m => /Nia/.test(m.subject + (m.text || m.body || "")));
      return { kids: (await be.listChildren()).map(k => k.name), mail: mails.map(m => m.subject), notice: CONSENT.CONSENT_NOTICE_VERSION };
    });
    info("added: " + JSON.stringify(added));
    check(added.kids.includes("Nia"), "consent: a new child is added with the current notice (" + added.notice + ")", added);
    // The old notice version is refused.
    const old = await page.evaluate(async () => { try { await SATPREP_ACCOUNT.backend.addChild({ name: "Old", exams: ["neet"], pin: "1111", noticeVersion: "2026-11-b", ageBand: "13-17" }); return "accepted"; } catch (e) { return e.code + ": " + e.message; } });
    check(old !== "accepted", "consent: addChild with the old notice version 2026-11-b is refused", old);
    check(errs(log).length === 0 && external(log).length === 0, "consent: no console errors, no external requests", errs(log).slice(0, 5));
  } finally { await browser.close(); }
}

// ── childsignin: a child's tile and PIN in the family picker (the child code sign-in screen is gone); wrong PIN ──
async function childsignin() {
  const browser = await mockBrowser(); const page = await browser.newPage(); const log = watch(page);
  try {
    await boot(page);
    const k = await setupParent(page, "ci-parent@example.com", [{ name: "Leo", exam: "neet", pin: "4826" }], { yearly: ["Leo"] });
    await page.goto(BASE, { waitUntil: "load" });
    await toPickerFromParent(page);
    await page.click(`[data-panel="picker"] [data-pick="${k.Leo.id}"]`);
    await page.$eval("[data-picker-pin] [name=pin]", (el) => { el.value = "1111"; });
    await page.click("[data-picker-pin] button[type=submit]"); await sleep(1500);
    const e1 = await page.$eval('[data-panel="picker"] [data-error]', e => (e.hidden ? "" : e.textContent)).catch(() => "");
    check(/isn't right/.test(e1) && (await panelNow(page)) === "picker", "childsignin: a wrong PIN is refused in the picker ('isn't right')", e1);
    await page.$eval("[data-picker-pin] [name=pin]", (el) => { el.value = "4826"; });
    await Promise.all([page.waitForNavigation({ waitUntil: "load", timeout: 8000 }).catch(() => {}), page.click("[data-picker-pin] button[type=submit]")]);
    // window.: the page reloads into the app in child mode; a bare name would throw mid-navigation.
    await page.waitForFunction(() => window.SATPREP_ACCOUNT && SATPREP_ACCOUNT.user && SATPREP_ACCOUNT.user() && SATPREP_ACCOUNT.user().role === "child", { timeout: 20000 });
    await page.waitForFunction(() => ["examPicker", "examHome", "landing", "onboarding"].some(x => !document.getElementById(x).hidden), { timeout: 30000 });
    const s = await page.evaluate(() => ({ role: SATPREP_ACCOUNT.user().role, name: SATPREP_ACCOUNT.user().profile && SATPREP_ACCOUNT.user().profile.name, screens: ["examPicker", "examHome", "landing", "onboarding"].filter(x => !document.getElementById(x).hidden) }));
    info("child mode: " + JSON.stringify(s));
    check(s.role === "child", "childsignin: the child's tile and PIN open child mode", s);
    // A child with a parent-bought yearly plan sees it in Settings, no price.
    await page.waitForFunction(() => window.WORKSPACE && typeof window.showScreen === "function" && window.RUNNER, { timeout: 30000 });
    await page.evaluate(() => WORKSPACE.openExam("neet"));
    await page.waitForFunction(() => [...document.querySelectorAll("#ehSettingsBtn, #appNav [data-nav=settings]")].some(e => e.getClientRects().length), { timeout: 20000 });
    await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]");
    await page.waitForFunction(() => /Current plan/.test((document.getElementById("acctBilling") || {}).textContent || ""), { timeout: 15000 });
    const bill = await page.$eval("#acctBilling", e => e.innerText);
    info("child billing: " + bill.replace(/\n+/g, " | "));
    check(/One exam, yearly/.test(bill) && !/₹/.test(bill) && !/See plans/.test(bill), "childsignin: the child sees their plan with no price and no See plans", bill);
    // Entitled: a full set past the cap.
    await page.evaluate(() => document.getElementById("settingsDialog").close());
    await page.evaluate((d) => localStorage.setItem("xp.pf.usage", JSON.stringify({ day: d, q: 20, mocks: {} })), today());
    await page.select("#pfLength", "5"); await page.click("[data-pf-auto]");
    await page.waitForFunction(() => !document.getElementById("pfQuiz").hidden || document.getElementById("plUpgrade"), { timeout: 15000 });
    const n = await page.evaluate(() => ({ len: RUNNER.state() ? RUNNER.state().questions.length : 0, card: !!document.getElementById("plUpgrade") }));
    check(n.len === 5 && !n.card, "childsignin: a child with a plan isn't capped", n);
    check(errs(log).length === 0 && external(log).length === 0, "childsignin: no console errors, no external requests", errs(log).slice(0, 5));
  } finally { await browser.close(); }
}

// ── flags: paywallReady, PRODUCTION plans false, the demo ──
async function flags() {
  // Node: plans-core.
  const PC = require("../supabase/functions/_shared/plans-core.js");
  const P = JSON.parse(require("fs").readFileSync(require("path").join(__dirname, "../supabase/functions/_shared/plans.json"), "utf8"));
  const set = JSON.parse(JSON.stringify(P)); for (const p of PC.paidPlans(set)) p.placeholder = false;
  const half = JSON.parse(JSON.stringify(P)); PC.paidPlans(half)[0].placeholder = false;
  const cases = [
    ["rzp_test_abc", set, false], ["rzp_live_abc", P, false], ["rzp_live_abc", half, false], ["rzp_live_abc", set, true],
    ["", set, false], [null, set, false], ["rzp_live_", set, false], ["xrzp_live_abc", set, false], ["rzp_live_abc", null, false],
  ];
  for (const [k, p, want] of cases) check(PC.paywallReady(k, p) === want, `flags: paywallReady(${JSON.stringify(k)}, ${p === P ? "placeholders" : p === set ? "all set" : p === half ? "one set" : "null"}) = ${want}`);
  check(PC.paidPlans(P).every(p => p.placeholder !== false), "flags: plans.json still ships placeholder prices");
  check(PC.noOffers({ role: "student", birthYear: Y - 17 }) && PC.noOffers({ role: "child", birthYear: Y - 30 }) && !PC.noOffers({ role: "parent", birthYear: Y - 17 }) && !PC.noOffers({ role: "student", birthYear: Y - 19 }), "flags: noOffers for under-18 and child, not for adult or parent");
  check(PC.noOffers({ role: "student" }), "flags: no birth year: no offers");
  // Browser: a demo deployment of this tree on BASE's port + 1 (tests/lib.js configAsDemo: the mock, never the
  // live project; FEATURES as in PRODUCTION). BASE's own PRODUCTION profile is live now (DEMO_MODE false), so a
  // demo host name on BASE would reach the real Supabase project.
  const fs = require("fs"), os = require("os"), path = require("path");
  const RS = require("./route-server");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-p7rtdemo-"));
  fs.cpSync(await RS.build(), dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "config.js"), L.configAsDemo(fs.readFileSync(path.join(dir, "config.js"), "utf8")));
  const port = Number(new URL(BASE).port) + 1;
  const { server } = await RS.start({ port, dir });
  // No hook at all: the demo's config. Map a demo host to 127.0.0.1.
  const pptr = L.requireTool("puppeteer-core");
  const b = await pptr.launch({ executablePath: L.CHROME, headless: true, userDataDir: fs.mkdtempSync(path.join(os.tmpdir(), "satprep-prof-")), args: ["--host-resolver-rules=MAP demo.examstdy.test 127.0.0.1", "--no-first-run"] });
  await L.guardDownloads(b); // downloads into a temp folder, never ~/Downloads
  try {
    const page = await b.newPage(); const log = watch(page);
    page.on("dialog", d => d.accept());
    await page.goto(`http://demo.examstdy.test:${port}/`, { waitUntil: "load" });
    await page.waitForFunction(() => window.PLANS && window.SATPREP_CONFIG, { timeout: 30000 });
    const f = await page.evaluate(() => ({ f: PLANS.flags(), cfgPlans: SATPREP_CONFIG.FEATURES && SATPREP_CONFIG.FEATURES.plans, key: SATPREP_CONFIG.RAZORPAY_KEY_ID || "", profile: SATPREP_CONFIG.PROFILE || SATPREP_CONFIG.name || "" }));
    info("demo flags: " + JSON.stringify(f));
    check(f.f.plans === false && f.f.paywall === false && f.cfgPlans === false, "flags: PRODUCTION (demo host): plans off, paywall off", f);
    // The delete-account note stays hidden in production.
    const dn = await page.evaluate(() => { const n = document.getElementById("deletePlanNote"); return n ? n.hidden : "missing"; });
    check(dn === true, "flags: PRODUCTION: the delete dialog's plan note is hidden", dn);
    // ?paywall=preview turns plans on in this tab.
    await page.goto(`http://demo.examstdy.test:${port}/?paywall=preview`, { waitUntil: "load" });
    await page.waitForFunction(() => window.PLANS, { timeout: 30000 });
    const pv = await page.evaluate(() => PLANS.flags());
    info("preview flags: " + JSON.stringify(pv));
    await page.goto(`http://demo.examstdy.test:${port}/?paywall=off`, { waitUntil: "load" });
    check(external(log).length === 0, "flags: no request to supabase.co or Razorpay on the demo host", external(log).slice(0, 3));
    check(errs(log).length === 0, "flags: no console errors on the demo host", errs(log).slice(0, 5));
  } finally { await b.close(); server.close(); }
}

(async () => {
  const map = { billcancel, race, remove, delete: del, minors, again, consent, childsignin, flags };
  for (const p of PARTS) {
    console.log("\n== " + p);
    try { await map[p](); } catch (e) { check(false, p + ": threw", String(e && e.stack || e).slice(0, 600)); }
  }
  const ext = allLogs.flatMap(external);
  check(ext.length === 0, "all parts: no request reached supabase.co or Razorpay", ext.slice(0, 5));
  process.exit(L.summary() ? 1 : 0);
})();
