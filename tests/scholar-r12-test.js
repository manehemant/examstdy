#!/usr/bin/env node
/*
 * Release 12 (scholar-r12, 2026-12-09), from compliance r10 (findings 1 and 3) and r11 (N5, N6):
 *   1. privacy.html names no College Board mark or programme (no ®, ™, SAT, PSAT, NMSQT, "Suite"),
 *      so its footer has no College Board line (data-tm-line), only the Trademarks link; every page
 *      that still shows a mark keeps the line;
 *   2. checkout.html shows no mark and has no footer line (a comment says a SAT plan sale brings it
 *      back, and checkout.js examName() must then keep ®/™); confirm.html shows the line only while
 *      the page shows a mark (the old consent request's BRAND.testsLine);
 *   3. privacy.html's "On the parent page": a paused exam isn't shown or offered, but stays saved and
 *      in the data download, removable by email to privacy@examstdy.com (or by removing the child);
 *   4. checkout.js: a child's practice gets the neutral PC.PROBLEM_TEXT.child ("This account can't buy
 *      plans."), never "Ask your parent or guardian"; with FEATURES.plans false the page stops at once;
 *   5. core/plans.js: in child mode (and for an under-18) Settings > Plan and billing shows only the
 *      plan line: no payments list, amounts, payment references or cancel buttons, even with Plans on;
 *   versions: checkout.js v6, core/plans.js v14, sw.js SHELL_VERSION 145 or later, confirm.html's
 *   inline script hash in render.yaml.
 *
 *   node tests/scholar-r12-test.js          Node checks, then the browser
 *   node tests/scholar-r12-test.js node     Node checks only
 *
 * Browser: a Render-like build (tests/route-server.js), port SCHOLAR_R12_PORT (default 5941), the
 * mock backend. privacy.html has no Marathi (it loads no core/i18n.js), so it is checked in English
 * with a Marathi choice stored too (it must stay the same page).
 */
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const L = require("./lib");
const { check, info } = L;
if (!process.env.SATPREP_MINOR_ACCOUNTS) process.env.SATPREP_MINOR_ACCOUNTS = "on";

const ROOT = L.ROOT;
const PORT = Number(process.env.SCHOLAR_R12_PORT || 5941);
const NODE_ONLY = process.argv[2] === "node";
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const noComments = (s) => s.replace(/<!--[\s\S]*?-->/g, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'])\/\/.*$/gm, "$1");
const PHONE = { width: 360, height: 740, deviceScaleFactor: 1 };
const Y = new Date().getFullYear();
// A College Board mark or programme name.
const CB = /[®™]|\bP?SAT\b|NMSQT|College Board|National Merit|SAT Suite/;
// The page's visible text: no scripts, styles or comments.
const textOf = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");

const NEW_70 = "Mock test results for the exams other than the paused practice for the US college-entrance tests (when you took each mock";
const NEW_71 = "The exam you chose to practise for (for example the Class 7 scholarship exam or JEE Main), once you pick one";
const NEW_78 = "The paused practice for the US college-entrance tests is never counted.";
const NEW_123 = "change their exams (an exam whose practice is paused isn't shown or offered, but stays saved with the child's profile and in the data download; to have it removed, email privacy@examstdy.com or remove the child), choose daily";

function nodeChecks() {
  // ── 1 ──
  const priv = read("privacy.html");
  const pt = textOf(priv);
  check(!CB.test(pt) && !CB.test(priv), "1: privacy.html names no College Board mark or programme (no ®, ™, SAT, PSAT, NMSQT, College Board, SAT Suite)", (priv.match(new RegExp(".{0,40}(?:" + CB.source + ").{0,40}")) || [])[0]);
  check([NEW_70, NEW_71, NEW_78].every(s => pt.includes(s)), "1: the three rows read without the marks (mock results, the exam-choice example, the free limits)");
  check(!/data-tm-line/.test(priv) && /<p class="tm-notice" data-tm-short><a class="tm-link" href="\/trademarks\/"[^>]*>Trademarks and disclaimers →<\/a><\/p>/.test(priv),
    "1: privacy.html's footer has no College Board line (data-tm-line), only \"Trademarks and disclaimers →\"");
  check(!/core\/i18n\.js|core\/strings\.js/.test(priv) && /<html lang="en">/.test(priv), "1: privacy.html is English only (no core/i18n.js), so there is no Marathi copy to check");
  // Every page: a page with no footer line shows no mark in its markup. confirm.html's line is
  // revealed when it shows one (browser check); index.html's SAT screens keep theirs.
  const PAGES = ["privacy.html", "checkout.html", "confirm.html", "auth/confirm/index.html", "admin.html", "trademarks/index.html", "index.html"];
  const lineless = PAGES.filter(f => !/data-tm-line|data-tm-notice/.test(read(f).replace(/<!--[\s\S]*?-->/g, "")));
  const marked = lineless.filter(f => CB.test(textOf(read(f))));
  check(lineless.includes("privacy.html") && lineless.includes("checkout.html") && marked.length === 0, "1: no page without the College Board line shows a mark in its text", { lineless, marked });
  check(/data-tm-notice/.test(read("trademarks/index.html")) && /<p data-tm-line><\/p>/.test(read("trademarks/index.html")), "1: trademarks/index.html keeps the full notice and its line");
  const idx = read("index.html");
  check((idx.match(/<span data-tm-line><\/span>/g) || []).length >= 10, "1: index.html's SAT screens keep their footer line (unchanged)", (idx.match(/<span data-tm-line><\/span>/g) || []).length);
  const BR = (() => { const ctx = {}; require("vm").runInNewContext(read("supabase/functions/_shared/brand.js"), Object.assign(ctx, { globalThis: ctx })); return ctx.SATPREP_BRAND; })();
  check(BR.privacyUpdated === "2026-12-13", "1/3: privacy.html's \"Last updated\" (brand.js PRIVACY_UPDATED) is the day of the latest privacy change, 2026-12-13 (2026-12-09 when this test was written)", BR.privacyUpdated);

  // ── 2 ──
  const co = read("checkout.html");
  check(!/<span data-tm-line>/.test(co) && /<p class="tm-notice" data-tm-short><a class="tm-link" href="\/trademarks\/"[^>]*>Trademarks and disclaimers →<\/a><\/p>/.test(co) && !CB.test(textOf(co)),
    "2: checkout.html shows no mark and has no College Board line, only the Trademarks link");
  check(/A SAT plan sale must bring the footnote back here/.test(co) && /checkout\.js examName\(\) must then stop stripping ®\/™/.test(co), "2: checkout.html's comment says a SAT plan sale brings the footnote back and checkout.js must keep ®/™");
  const cjs = read("checkout.js");
  check(/String\(e\.name\)\.replace\(\/\[®™\]\/g, ""\)/.test(cjs) && /If a SAT plan is ever sold, keep them/.test(cjs), "2: checkout.js examName() still strips ®/™, with the comment for a SAT sale");
  const cf = read("confirm.html");
  check(/<p class="tm-notice" data-tm-short><span id="cfTmLine" hidden><span data-tm-line><\/span> <\/span><a class="tm-link" href="\/trademarks\/"/.test(cf) && /\$\("cfTmLine"\)\.hidden = !\/\[®™\]\/\.test\(\$\("cfText"\)\.textContent \+ ul\.textContent\);/.test(cf),
    "2: confirm.html's College Board line is hidden, and show() reveals it only when the page's text has ® or ™");
  check(/BRAND\.testsLine/.test(cf) && /PSAT\/NMSQT®/.test(BR.testsLine), "2: confirm.html's old consent request still names the tests with marks (so the line must show there)", BR.testsLine);

  // ── 3 ──
  check(pt.includes(NEW_123) && /The parent can rename a child, reset their PIN, change their exams \(an exam whose practice is paused/.test(pt),
    "3: \"On the parent page\" says a paused exam isn't shown or offered, stays saved and in the data download, and is removed by email or by removing the child");

  // ── 4 ──
  const code = noComments(cjs);
  // ("parent or guardian" stays in the paying parent's own tick box, coAdultText.)
  check(!/Ask your parent|chosen by a parent|They choose plans/i.test(code) && /if \(!st \|\| st\.child\) return stop\("This plan can't be bought here", PC\.PROBLEM_TEXT\.child\);/.test(code),
    "4: checkout.js's child case uses PC.PROBLEM_TEXT.child, with no ask-your-parent wording");
  const PC = require(path.join(ROOT, "supabase", "functions", "_shared", "plans-core.js"));
  check(PC.PROBLEM_TEXT.child === "This account can't buy plans.", "4: PC.PROBLEM_TEXT.child is \"This account can't buy plans.\"");
  const off = code.indexOf("if (plansOff() && !B.isDemo())"), create = code.indexOf("be = B.create();"), userAt = code.indexOf("if (!user) return stop(");
  check(off > 0 && off < create && create < userAt && /return typeof hook\.plans === "boolean" \? !hook\.plans : f\.plans === false;/.test(code),
    "4: with FEATURES.plans false (the tests' hook first), checkout.js stops before the backend, sign-in or the family check");
  check(!/core\/i18n\.js|core\/strings\.js/.test(co), "4: checkout.html isn't translated (English only), so no Marathi string is needed");

  // ── 5 ──
  const pl = read("core/plans.js");
  check(/payments = minor\(\) \? \[\] : await backend\(\)\.loadPayments\(\)/.test(pl) && /if \(minor\(\)\) return `<h4 class="field-sub">Plan and billing<\/h4>\$\{current\}`;/.test(pl),
    "5: core/plans.js never loads or lists payments for a child or an under-18 (the plan line only)");

  // ── Versions ──
  check(/checkout\.js\?v=6"/.test(co), "versions: checkout.html loads checkout.js v6");
  check(/core\/plans\.js\?v=14"/.test(idx), "versions: index.html loads core/plans.js v14");
  const sw = /const SHELL_VERSION = "(\d+)"/.exec(read("sw.js"));
  check(sw && Number(sw[1]) >= 145, "versions: sw.js SHELL_VERSION 145 or later", sw && sw[1]);
  const csp = (require("./csp-server").renderHeaders().find(h => h.name === "Content-Security-Policy" && h.path === "/confirm.html") || {}).value || "";
  const missing = [...cf.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)].filter(m => !/\bsrc=/.test(m[1] || "")).map(m => "'sha256-" + crypto.createHash("sha256").update(m[2]).digest("base64") + "'").filter(h => !csp.includes(h));
  check(missing.length === 0, "versions: render.yaml's CSP for /confirm.html lists its inline scripts' hashes", missing);
}

// ── Browser ──
const settle = (ms = 300) => L.sleep(ms);
const HOOK = (features) => ({ backend: "mock", persist: true, paused: false, legacyMinorRules: true, features });

function watch(pp, errors, tag) {
  pp.on("pageerror", err => errors.push(tag + ": " + err.message));
  pp.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource|net::|mock email/.test(m.text())) errors.push(tag + ": " + m.text()); });
}
async function newPage(browser, errors, tag, hook, lang) {
  const bctx = await browser.createBrowserContext();
  const pp = await bctx.newPage();
  watch(pp, errors, tag);
  await pp.setViewport({ width: 1280, height: 900 });
  await pp.evaluateOnNewDocument((h, l) => { window.SATPREP_TEST_HOOK = h; try { if (l) localStorage.setItem("examstdy.lang", l); } catch (_) {} }, hook, lang || null);
  return { bctx, pp };
}

async function privacyChecks(browser, base, errors) {
  for (const lang of ["en", "mr"]) {
    const { bctx, pp } = await newPage(browser, errors, "privacy " + lang, HOOK({}), lang);
    await pp.goto(base + "privacy.html", { waitUntil: "networkidle0" });
    const r = await pp.evaluate(() => ({ text: document.body.innerText, foot: document.querySelector("[data-tm-short]").innerText.trim(), lines: document.querySelectorAll("[data-tm-line]").length, lang: document.documentElement.lang,
      href: document.querySelector("[data-tm-short] a").getAttribute("href"), updated: document.querySelector("[data-privacy-updated]").textContent }));
    const t = r.text.replace(/\s+/g, " ");
    check(!CB.test(t) && r.lines === 0 && r.foot === "Trademarks and disclaimers →" && r.href === "/trademarks/", `1 (${lang} stored): privacy.html shows no College Board mark or line; the footer is the Trademarks link alone`, { foot: r.foot, lines: r.lines, hit: (t.match(new RegExp(".{0,40}(?:" + CB.source + ").{0,40}")) || [])[0] });
    check([NEW_70, NEW_71, NEW_78, NEW_123].every(s => t.includes(s)), `1/3 (${lang} stored): the new wording shows on the page`);
    check(r.lang === "en" && r.updated === "2026-12-13", `1 (${lang} stored): the page is the English notice, last updated 2026-12-13`, { lang: r.lang, updated: r.updated });
    await pp.setViewport(PHONE);
    await settle();
    const over = await pp.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    check(over <= 0, `1 (${lang} stored): privacy.html at 360 has no sideways scroll`, over);
    await bctx.close();
  }
}

// confirm.html with its backend's link check answered by a stub (a consent request, which names the
// tests with their marks, and an approval, which names none).
async function confirmChecks(browser, base, errors) {
  for (const [action, marks] of [["consent", true], ["approve", false]]) {
    const { bctx, pp } = await newPage(browser, errors, "confirm " + action, HOOK({}));
    await pp.evaluateOnNewDocument(() => {
      let real = null, wrapped = null;
      Object.defineProperty(window, "SATPREP_BACKEND", { configurable: true, get: () => wrapped, set: (v) => {
        real = v;
        wrapped = Object.assign({}, v, { create() {
          const b = real.create();
          const orig = b.confirmLink.bind(b);
          b.confirmLink = (a, t, p, o) => a === "check" ? Promise.resolve({ ok: true, state: "ready", studentEmail: "kid@example.com", contactEmail: "tutor@example.com", method: "email_plus" }) : orig(a, t, p, o);
          return b;
        } });
      } });
    });
    await pp.goto(base + "confirm.html?a=" + action + "#t=r12fixture" + action, { waitUntil: "networkidle0" });
    await pp.waitForFunction(() => !document.getElementById("cfGo").hidden, { timeout: 15000 });
    const r = await pp.evaluate(() => ({ text: document.getElementById("cfText").textContent, lineShown: !document.getElementById("cfTmLine").hidden && document.getElementById("cfTmLine").getClientRects().length > 0,
      line: document.querySelector("[data-tm-line]").textContent, foot: document.querySelector("[data-tm-short]").innerText.trim() }));
    if (marks) check(/PSAT\/NMSQT®/.test(r.text) && r.lineShown && /PSAT\/NMSQT® is a registered trademark of the College Board and the National Merit Scholarship Corporation/.test(r.foot),
      "2: confirm.html's consent request names the tests with marks, and the College Board line shows under it", r);
    else check(!CB.test(r.text) && !r.lineShown && r.foot === "Trademarks and disclaimers →", "2: confirm.html's approval page shows no mark, and no College Board line (the Trademarks link alone)", r);
    await bctx.close();
  }
}

// A parent (IN) with a parent PIN and one child (NEET, a yearly plan the parent paid for).
async function setupFamily(pp, email) {
  return pp.evaluate(async (Y, email) => {
    const be = SATPREP_BACKEND.create(); await be.init();
    await be.signOut().catch(() => null);
    await be.signUpParent({ email, password: "parent-pass-12", birthYear: Y - 41, country: "IN" });
    const m = (await be.outbox()).find(x => x.to === email && x.links && x.links.length);
    const u = new URL(m.links[0].url); await be.handleAuthLink(u.searchParams.get("mocklink"), u.searchParams.get("token"));
    await be.signInWithPassword({ email, password: "parent-pass-12" }).catch(() => null);
    await be.setParentPin({ pin: "3691" });
    const c = await be.addChild({ name: "Leo", exams: ["neet"], pin: "4826", noticeVersion: CONSENT.CONSENT_NOTICE_VERSION, ageBand: "13-17" });
    const o = await be.createOrder({ plan: "exam-yearly", pack: "neet", child: c.userId });
    await be.mockPayOrder(o.order_id, true);
    return { id: c.id, userId: c.userId };
  }, Y, email);
}
const panelNow = (pp) => pp.evaluate(() => {
  const auth = document.getElementById("authScreen");
  if (auth && !auth.hidden) { const p = [...auth.querySelectorAll("[data-panel]")].find(x => !x.hidden); return p ? p.dataset.panel : "auth"; }
  return !document.getElementById("parentMain").hidden ? "parent" : "app";
});
async function pick(pp, who, pin) {
  await pp.waitForSelector(`[data-panel="picker"]:not([hidden]) [data-pick="${who}"]`, { timeout: 20000 });
  await pp.click(`[data-panel="picker"] [data-pick="${who}"]`);
  await pp.$eval("[data-picker-pin] [name=pin]", (el, v) => { el.value = v; }, pin);
  await Promise.all([pp.waitForNavigation({ waitUntil: "load", timeout: 8000 }).catch(() => {}), pp.click("[data-picker-pin] button[type=submit]")]);
}
const coState = (pp) => pp.evaluate(() => ({ title: document.getElementById("coTitle").textContent, text: document.getElementById("coText").textContent, pay: !document.getElementById("coPay").hidden,
  summary: document.getElementById("coSummary").hidden ? "" : document.getElementById("coSummary").innerText, rz: !!document.querySelector('script[src*="razorpay"]'), foot: document.querySelector("[data-tm-short]").innerText.trim(), lines: document.querySelectorAll("[data-tm-line]").length }));
async function openCheckout(pp, base) {
  await pp.goto(base + "checkout.html?plan=exam-yearly&pack=neet&backend=mock", { waitUntil: "load" });
  await pp.waitForFunction(() => document.getElementById("coText").textContent !== "Loading…", { timeout: 15000 });
  return coState(pp);
}

async function familyChecks(browser, base, errors) {
  const { bctx, pp } = await newPage(browser, errors, "family", HOOK({ plans: true, paywall: false, firstVisit: true }));
  await pp.goto(base, { waitUntil: "load" });
  await pp.waitForFunction(() => window.SATPREP_BACKEND && window.SATPREP_ACCOUNT && window.PLANS_CORE && window.CONSENT, { timeout: 20000 });
  const kid = await setupFamily(pp, "r12-parent@example.com");
  await pp.goto(base, { waitUntil: "load" });
  await pp.waitForFunction(() => document.querySelector('[data-panel="picker"]:not([hidden])') || !document.getElementById("parentMain").hidden, { timeout: 20000 });
  if ((await panelNow(pp)) === "picker") await pick(pp, "parent", "3691");
  // The parent's own billing (Plans on): the payment is listed, so the child-mode check below is real.
  await pp.waitForFunction(() => /Payments/.test((document.querySelector("#parentMain #acctBilling") || {}).textContent || ""), { timeout: 20000 });
  const pb = await pp.$eval("#parentMain #acctBilling", e => ({ t: e.innerText, items: e.querySelectorAll("#plInvoices li").length }));
  check(pb.items >= 1 && /pay_/.test(pb.t), "5: the parent's own Plan and billing lists the payment (with its reference)", pb);
  // Child mode.
  await Promise.all([pp.waitForNavigation({ waitUntil: "load", timeout: 8000 }).catch(() => {}), pp.click("#parentPicker")]);
  await pick(pp, kid.id, "4826");
  await pp.waitForFunction(() => window.PLANS && window.SATPREP_ACCOUNT && SATPREP_ACCOUNT.user && SATPREP_ACCOUNT.user() && SATPREP_ACCOUNT.user().role === "child" && window.WORKSPACE && typeof window.showScreen === "function", { timeout: 30000 });
  check(await pp.evaluate(() => PLANS.flags().plans === true), "5: Plans is on for this check (the test hook)");
  await pp.evaluate(() => WORKSPACE.openExam("neet"));
  await pp.waitForFunction(() => [...document.querySelectorAll("#ehSettingsBtn, #appNav [data-nav=settings]")].some(e => e.getClientRects().length), { timeout: 20000 });
  await L.clickVisible(pp, "#ehSettingsBtn, #appNav [data-nav=settings]");
  await pp.waitForFunction(() => /Current plan/.test((document.getElementById("acctBilling") || {}).textContent || ""), { timeout: 15000 });
  await settle(500);
  const cb = await pp.$eval("#acctBilling", e => ({ t: e.innerText, hidden: e.hidden, invoices: !!e.querySelector("#plInvoices"), cancel: e.querySelectorAll('[data-pl="cancel"]').length, pricing: !!e.querySelector('[data-pl="pricing"]') }));
  info("child billing: " + cb.t.replace(/\n+/g, " | "));
  check(!cb.hidden && /One exam, yearly/.test(cb.t) && !cb.invoices && cb.cancel === 0 && !cb.pricing && !/Payments|₹|pay_|order_|test payment|confirmation/i.test(cb.t),
    "5: child mode, Plans on: Plan and billing shows the child's plan line only (no payments list, amount, reference, cancel or See plans)", cb);
  await pp.setViewport(PHONE);
  await settle();
  check((await pp.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "5: child-mode Settings at 360 has no sideways scroll");
  await pp.setViewport({ width: 1280, height: 900 });
  await pp.evaluate(() => document.getElementById("settingsDialog").close());
  // checkout.html in child mode, Plans on.
  const c1 = await openCheckout(pp, base);
  check(c1.title === "This plan can't be bought here" && c1.text === "This account can't buy plans." && !c1.pay && !c1.rz && !c1.summary && !/parent|guardian|ask/i.test(c1.title + c1.text),
    "4: checkout.html in child mode (Plans on): the neutral \"This account can't buy plans.\", no pay button, no Razorpay, no ask-your-parent", c1);
  check(c1.lines === 0 && c1.foot === "Trademarks and disclaimers →" && !CB.test(c1.title + c1.text + c1.foot), "2: checkout.html shows no mark and no College Board line (the Trademarks link alone)", c1);
  await bctx.close();

  // Plans off (PRODUCTION's FEATURES.plans false; no hook value): the page stops at once, for a
  // visitor and a signed-in parent with a child alike (before any family check).
  for (const who of ["visitor", "parent"]) {
    const { bctx: b2, pp: p2 } = await newPage(browser, errors, "plans off " + who, HOOK({ firstVisit: true }));
    await p2.goto(base, { waitUntil: "load" });
    await p2.waitForFunction(() => window.SATPREP_BACKEND && window.SATPREP_ACCOUNT && window.CONSENT, { timeout: 20000 });
    if (who === "parent") {
      const k2 = await setupFamily(p2, "r12-off@example.com").catch(e => ({ err: String(e) }));
      // createOrder may refuse with Plans off; the family is what matters here.
      if (k2.err) info("plans off: setupFamily said " + k2.err);
    }
    const c2 = await openCheckout(p2, base);
    check(c2.title === "Payments aren't set up yet" && c2.text === "Plans can't be bought yet. Your practice is unchanged." && !c2.pay && !c2.rz && !c2.summary,
      `4: with Plans off, checkout.html stops at once (${who}): "Payments aren't set up yet"`, c2);
    await p2.setViewport(PHONE);
    await settle();
    check((await p2.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, `4: checkout.html at 360 has no sideways scroll (${who})`);
    await b2.close();
  }
}

async function browserChecks() {
  const RS = require("./route-server");
  const pub = RS.build();
  const { server } = await RS.start({ port: PORT, dir: pub, compat: true });
  const base = "http://127.0.0.1:" + PORT + "/";
  const errors = [];
  const { browser } = await L.launch({ autologin: false, exam: null, viewport: { width: 1280, height: 900 } });
  try {
    await privacyChecks(browser, base, errors);
    await confirmChecks(browser, base, errors);
    await familyChecks(browser, base, errors);
  } catch (e) { check(false, "ran to the end", e.stack); } finally {
    await browser.close();
    await new Promise(r => server.close(r));
  }
  check(errors.length === 0, "no console errors or page errors", errors.slice(0, 8));
}

(async () => {
  nodeChecks();
  if (!NODE_ONLY) await browserChecks();
  process.exit(L.summary() ? 1 : 0);
})().catch(err => { console.error(err); process.exit(1); });
