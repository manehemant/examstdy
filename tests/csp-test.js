#!/usr/bin/env node
/*
 * Phase 4c fix round 4 (compliance N3, T1, H1): the pages under the
 * Content-Security-Policy that render.yaml sends, in Chrome.
 *  - Every inline script's hash is in the CSP's script-src (and no inline
 *    event handler or javascript: URL is used, which a hash can't allow).
 *  - tests/csp-server.js serves the repository with render.yaml's headers
 *    (plus a report-uri). The app (mock backend), a practice set with the
 *    Desmos calculator and the results, Settings, the full-test intro, the
 *    sign-in screen, confirm.html, privacy.html and checkout.html (P7) are opened; the browser
 *    must report no violation and log no CSP error.
 *  - Directory pages (scholar-r14): the exam paths, /auth/confirm/ and
 *    /trademarks/ get the same headers at /x/, /x/index.html and /x, with
 *    render.yaml's paths matched as Render does (tests/csp-server.js).
 *  - "Continue with Google" (Google Identity Services): only the app's pages
 *    allow accounts.google.com/gsi/ (script, style, frame, connect); the
 *    others keep frame-src 'none'. (tests/adults-first-test.js gis loads the
 *    pages under this CSP with Google's script stubbed.)
 *  - T1: after sign-in, the dashboard badge, the results title and the
 *    full-test intro carry the marks, and each of those screens shows the
 *    non-affiliation footnote.
 *  - H1: confirm.html takes the token out of the address bar and keeps it in
 *    sessionStorage for this tab (a reload still has it); decision (a): the
 *    manage link is used up only by "Open my settings", not by loading.
 *   node tests/csp-test.js        (Chrome; needs network for Desmos)
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const L = require("./lib");
const { check, info, sleep } = L;
const { start, dirPages, dirHeaderProblems } = require("./csp-server");

const ROOT = path.resolve(__dirname, "..");
const PORT = Number(process.env.CSP_PORT || 5520);
const BASE = `http://127.0.0.1:${PORT}/`;

(async () => {
  // ── Static: the hashes and no handlers ──
  const { server, reports, headers } = await start(PORT, { quiet: false });
  const cspOf = (p) => (headers.find(h => h.name === "Content-Security-Policy" && h.path === p) || {}).value || "";
  const dir = (csp, d) => (new RegExp("(?:^|;\\s*)" + d + " ([^;]+)").exec(csp) || [])[1] || "";
  const PAGES = { "index.html": ["/", "/index.html"], "confirm.html": ["/confirm.html"], "privacy.html": ["/privacy.html"], "checkout.html": ["/checkout.html"] };
  check(Object.values(PAGES).flat().every(p => cspOf(p)), "render.yaml sends a Content-Security-Policy for every page (/, /index.html, /confirm.html, /privacy.html, /checkout.html)", headers.map(h => h.path + " " + h.name));
  check(cspOf("/") === cspOf("/index.html"), "/ and /index.html get the same policy");
  check(!!cspOf("/terms.html") && cspOf("/terms.html") === cspOf("/privacy.html"), "/terms.html (the sign-up consent line's Terms page) gets privacy.html's policy: its inline theme script is the same");
  // Directory pages (scholar-r14; deploy report scholar-r12 D3: live, /auth/confirm/ had no CSP,
  // as Render doesn't match a rule written "/x/" to /x/). Every page served from a directory index
  // gets the same headers at /x/, /x/index.html and /x, matched as Render does: every
  // "/x/index.html" or "/x/" rule has its "/x/*" twin, the CSP included.
  check(dirPages().length === 9 && dirHeaderProblems().length === 0, "directory pages (the 7 exam paths, /auth/confirm/, /trademarks/) and the root: the same headers, a CSP among them, at /x/, /x/index.html and /x (render.yaml: \"/x/*\" and \"/x/\")", { dirs: dirPages(), problems: dirHeaderProblems() });
  for (const [f, paths] of Object.entries(PAGES)) {
    const csp = cspOf(paths[0]);
    const scriptSrc = dir(csp, "script-src");
    const html = fs.readFileSync(path.join(ROOT, f), "utf8");
    const want = [];
    for (const m of html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
      const attrs = m[1] || "";
      if (/\bsrc=/.test(attrs) || /type="text\/plain"/.test(attrs)) continue;
      want.push("'sha256-" + crypto.createHash("sha256").update(m[2]).digest("base64") + "'");
    }
    const missing = want.filter(h => !scriptSrc.includes(h));
    // checkout.html (P7) has no inline script at all: nothing to hash, and its script-src lists none.
    if (f === "checkout.html") check(want.length === 0 && !/sha256-/.test(scriptSrc), "checkout.html: no inline script, and no hash in its script-src", want);
    else check(want.length > 0 && missing.length === 0, `${f}: every inline script's sha256 is in its script-src (edit one: put the new hash in render.yaml)`, missing);
    check(!/\son[a-z]+\s*=\s*["']/i.test(html.replace(/<script[\s\S]*?<\/script>/g, "")) && !/javascript:/i.test(html), `${f}: no inline event handlers or javascript: URLs (the CSP would block them)`);
    check(!/'unsafe-inline'|\*(?!\.)/.test(scriptSrc) && /'self'/.test(scriptSrc), `${f}: script-src has no unsafe-inline and no wildcard`, scriptSrc);
    check(/https:\/\/(\*|[a-z0-9-]+)\.supabase\.co/.test(dir(csp, "connect-src")) && /frame-ancestors 'none'/.test(csp) && /object-src 'none'/.test(csp) && /base-uri 'self'/.test(csp) && /form-action 'self'/.test(csp) && /default-src 'self'/.test(csp),
      `${f}: connect-src allows the Supabase project; framing, plugins, <base> and form targets are locked down`, csp);
    if (f === "index.html") check(/https:\/\/www\.desmos\.com/.test(scriptSrc) && /'unsafe-eval'/.test(scriptSrc), "index.html: Desmos and the 'unsafe-eval' its calculator needs, nothing else from outside", scriptSrc);
    else check(!/desmos|unsafe-eval/.test(csp), `${f}: no Desmos and no unsafe-eval`, csp);
  }
  // "Continue with Google" through Google Identity Services (account.js gisMount): the
  // app's pages (they show the sign-in and sign-up panels, the exam paths too) allow its
  // script, stylesheet, button frame and calls, at accounts.google.com/gsi/ only; every
  // other page keeps frame-src 'none' (checkout.html: Razorpay's frames) and no Google.
  {
    const cspPaths = [...new Set(headers.filter(h => h.name === "Content-Security-Policy").map(h => h.path))];
    // The app: the root and each exam path ("/<id>/*", and "/<id>/" for /<id> since scholar-r14), not
    // the other directory pages (/trademarks/*).
    const exams = new Set(dirPages().filter(d => !d.includes("/") && d !== "trademarks"));
    const appPaths = cspPaths.filter(p => p === "/" || p === "/index.html" || (/^\/([a-z0-9-]+)\/\*?$/.test(p) && exams.has(p.split("/")[1])));
    const gisOk = (csp) => dir(csp, "script-src").split(" ").includes("https://accounts.google.com/gsi/client") &&
      dir(csp, "style-src").split(" ").includes("https://accounts.google.com/gsi/style") &&
      dir(csp, "connect-src").split(" ").includes("https://accounts.google.com/gsi/") &&
      dir(csp, "frame-src") === "https://accounts.google.com/gsi/" &&
      (csp.match(/accounts\.google\.com[^\s;]*/g) || []).every(u => /^accounts\.google\.com\/gsi\/(client|style)?$/.test(u));
    const badApp = appPaths.filter(p => !gisOk(cspOf(p)));
    check(appPaths.length === 16 && badApp.length === 0, "GIS: the app's pages (/, /index.html, the 7 exam paths with and without their slash) allow Google Identity Services at accounts.google.com/gsi/ only (script, style, frame, connect)", { appPaths, badApp });
    const others = cspPaths.filter(p => !appPaths.includes(p));
    const badOther = others.filter(p => /accounts\.google\.com/.test(cspOf(p)) || (p !== "/checkout.html" && dir(cspOf(p), "frame-src") !== "'none'"));
    check(others.length >= 5 && badOther.length === 0, "GIS: the other pages (confirm, privacy, admin, trademarks, checkout) allow nothing from Google, and keep frame-src 'none' (checkout: Razorpay only)", { others, badOther });
    const cc = require(path.join(ROOT, "tools", "csp-connect.js"));
    check(cc.problems().length === 0 && cc.rewrite(fs.readFileSync(path.join(ROOT, "render.yaml"), "utf8"), "https://abcdefgh.supabase.co").match(/connect-src [^;"]+/g).filter(l => l.includes("https://accounts.google.com/gsi/")).length === appPaths.length,
      "GIS: tools/csp-connect.js keeps accounts.google.com/gsi/ in the app's connect-src when it rewrites the Supabase host", cc.problems());
  }

  const { browser } = await L.launch();
  const cspConsole = [];
  const open = async (url) => {
    const page = await browser.newPage();
    const log = L.instrument(page);
    page.on("console", m => { if (/Content Security Policy|Content-Security-Policy/i.test(m.text())) cspConsole.push(page.url() + " :: " + m.text()); });
    await page.goto(url, { waitUntil: "networkidle0" });
    return { page, log };
  };
  try {
    // ── The app, signed in (mock) ──
    // E1.8: SAT has no path of its own (compliance F1); L.launch's test hook
    // opens SAT at the root, where a new visitor would otherwise get the picker.
    const { page, log } = await open(BASE);
    // First run: the onboarding screen names the tests (with their marks) and has the footnote.
    // (PSAT 8/9 left the site, owner 2026-11-29: PSAT/NMSQT & PSAT 10 is the default test.)
    await L.waitScreen(page, "onboarding");
    const ob = await page.evaluate(() => ({
      opts: [...document.querySelectorAll("#onboardTest option")].map(o => o.textContent).join("|"),
      footShown: !!document.querySelector("#onboarding [data-tm-short]") && document.querySelector("#onboarding [data-tm-short]").getClientRects().length > 0,
    }));
    check(ob.opts === "PSAT/NMSQT® & PSAT™ 10|SAT®" && ob.footShown, "T1: onboarding names the tests with their marks and shows the footnote", ob);
    await page.click("#onboardSkip");
    await L.waitScreen(page, "landing");
    const land = await page.evaluate(() => ({
      badge: document.getElementById("heroBadge").textContent,
      foot: !!document.querySelector("#landing [data-tm-short]") && document.querySelector("#landing [data-tm-short]").textContent,
      meta: document.querySelector('meta[name="description"]').content,
    }));
    check(/™|®/.test(land.badge) && / practice$/.test(land.badge) && /not affiliated with any exam body\. SAT®.*PSAT\/NMSQT® is a registered trademark of the College Board and the National Merit Scholarship Corporation.*this product\. Trademarks and disclaimers →/.test(land.foot || ""), "T1: the dashboard badge carries the mark (adjective: \"… practice\") and the footnote is on the dashboard", land);
    check(!/SAT|NMSQT|®|™/.test(land.meta), "C2: the meta description names no College Board mark", land.meta);
    await L.clickVisible(page, "#settingsBtn, #appNav [data-nav=settings]");
    await sleep(300);
    const opt = await page.$$eval("#settingsTest option", os => os.map(o => o.textContent));
    check(opt.join("|") === "PSAT/NMSQT® & PSAT™ 10|SAT®", "T1: the test picker names the tests with their marks", opt);
    await page.click("#settingsClose");
    await sleep(200);

    // A math set: the Desmos calculator, feedback, then the results.
    await page.click(".section-card[data-section=math]");
    await L.waitScreen(page, "quiz");
    await page.click("#calcBtn");
    const desmos = await page.waitForFunction(() => typeof calculator !== "undefined" && calculator, { timeout: 30000 }).then(() => true).catch(() => false);
    check(desmos, "Desmos loads and runs under the CSP");
    if (desmos) {
      await page.evaluate(() => calculator.setExpression({ id: "csp", latex: "y=x^2" }));
      await sleep(1500);
    }
    await page.click("#calcClose").catch(() => {});
    for (let i = 0; i < 30; i++) {
      if (!(await page.evaluate(() => document.getElementById("results").hidden))) break;
      await L.answer(page, i % 2 === 0);
      await page.waitForSelector("#nextBtn", { visible: true, timeout: 10000 }).catch(() => {});
      await L.next(page);
      await sleep(150);
    }
    await L.waitScreen(page, "results");
    const res = await page.evaluate(() => ({
      title: document.getElementById("psatTitle").textContent,
      foot: (document.querySelector("#results [data-tm-short]") || {}).textContent || "",
      footShown: !!document.querySelector("#results [data-tm-short]") && document.querySelector("#results [data-tm-short]").getClientRects().length > 0,
      how: (document.querySelector("#results .score-how p") || {}).textContent || "",
    }));
    check(/PSAT\/NMSQT® & PSAT™ 10 Math score estimate/.test(res.title) && res.footShown && /not affiliated with any exam body/.test(res.foot), "T1: the results title carries the mark and the results screen shows the footnote", res);
    check(/digital SAT®, PSAT\/NMSQT® and PSAT™ 10 tests are scored/.test(res.how), "T2: \"how scoring works\" names each test in full, as an adjective", res.how);
    await page.click("#menuBtn");
    await L.waitScreen(page, "landing");

    // The full-test intro.
    await page.click("#ftStart");
    await L.waitScreen(page, "testIntro");
    const ti = await page.evaluate(() => ({
      label: document.getElementById("tiLabel").textContent,
      footShown: !!document.querySelector("#testIntro [data-tm-short]") && document.querySelector("#testIntro [data-tm-short]").getClientRects().length > 0,
    }));
    check(ti.label === "PSAT/NMSQT® & PSAT™ 10 practice test" && ti.footShown, "T1: the full-test intro carries the mark and shows the footnote", ti);
    for (const w of [360, 1280]) {
      await page.setViewport({ width: w, height: 800 });
      await sleep(250);
      const o = await L.overflowReport(page);
      check(o.scrollWidth <= o.vw, `test intro at ${w}px: the footnote doesn't widen the page`, { vw: o.vw, sw: o.scrollWidth });
    }
    await page.setViewport({ width: 1280, height: 800 });
    check(log.errors.length === 0, "the app: no page errors", log.errors);
    await page.close();

    // ── The sign-in screen (no test account) ──
    {
      const b2 = await L.launch({ autologin: false });
      const p2 = await b2.browser.newPage();
      const log2 = L.instrument(p2);
      p2.on("console", m => { if (/Content Security Policy/i.test(m.text())) cspConsole.push(p2.url() + " :: " + m.text()); });
      await p2.goto(BASE, { waitUntil: "networkidle0" });
      // With the first-visit flow on (PRODUCTION, launch 2026-11-17) a visitor starts at the exam search; open sign-in from there.
      await p2.evaluate(() => { if (document.getElementById("authScreen").hidden && window.SATPREP_GUEST && SATPREP_GUEST.signIn) SATPREP_GUEST.signIn(); }).catch(() => {});
      await p2.waitForFunction(() => !document.getElementById("authScreen").hidden, { timeout: 15000 }).catch(() => {});
      check(await p2.evaluate(() => !document.getElementById("authScreen").hidden), "the sign-in screen shows under the CSP");
      check(log2.errors.length === 0, "sign-in: no page errors", log2.errors);
      await b2.browser.close();
    }

    // ── confirm.html (H1) and privacy.html ──
    {
      // A parent who consented (mock backend, email plus), and two of their manage links.
      // No test hook here: the mock keeps its data in IndexedDB, as for a real parent.
      const b3 = await L.launch({ autologin: false });
      const open3 = async (url) => {
        const page = await b3.browser.newPage();
        const log = L.instrument(page);
        page.on("console", m => { if (/Content Security Policy|Content-Security-Policy/i.test(m.text())) cspConsole.push(page.url() + " :: " + m.text()); });
        await page.goto(url, { waitUntil: "networkidle0" });
        return { page, log };
      };
      const { page: cp, log: clog } = await open3(BASE + "confirm.html?a=parent&backend=mock");
      const links = await cp.evaluate(async () => {
        // A consent request needs minor accounts on (adults first: FEATURES.minorAccounts is off by default).
        // The student-consent path is for accounts made before the family picker: the mock's earlier rules (backend.js legacyMinors).
        window.SATPREP_TEST_HOOK = { features: { minorAccounts: true }, legacyMinorRules: true };
        const be = SATPREP_BACKEND.create();
        await be.init();
        await be.signInWithGoogle({ email: "csp-kid@example.com" });
        await be.completeProfile({ birthYear: new Date().getFullYear() - 14, country: "FR", grade: 9 });
        await be.requestConsent("csp-mum@example.com");
        const box = async () => (await be.outbox()).filter(m => m.to === "csp-mum@example.com");
        const t = new URLSearchParams(new URL((await box())[0].links[0].url).hash.slice(1)).get("t");
        await be.confirmLink("consent", (await be.confirmLink("open", t, false, { purpose: "consent" })).session, false, {});
        await be.runConsentFollowUps({ now: Date.now() + 60000 });
        await be.confirmLink("parent-access", "", false, { email: "csp-mum@example.com" });
        await be.signOut();
        return (await box()).flatMap(m => m.links).filter(l => /a=manage/.test(l.url)).map(l => l.url);
      });
      const tokOf = (u) => new URLSearchParams(new URL(u).hash.slice(1)).get("t");
      const tok = tokOf(links[0]);
      const settled = (p) => p.waitForFunction(() => !/Checking/.test(document.getElementById("cfTitle").textContent), { timeout: 10000 }).catch(() => {});
      const pressOpen = async (p) => {
        await p.waitForFunction(() => /Your consent settings/.test(document.getElementById("cfTitle").textContent), { timeout: 10000 }).catch(() => {});
        await p.click("#cfGo");
        await p.waitForFunction(() => /Manage your consent/.test(document.getElementById("cfTitle").textContent), { timeout: 10000 }).catch(() => {});
      };
      await cp.goto(links[0], { waitUntil: "networkidle0" });
      await settled(cp);
      // Decision (a): loading only checks the link; it waits in this tab until "Open my settings".
      const st0 = await cp.evaluate(() => ({ href: location.href, kept: sessionStorage.getItem("satprep:link:manage"), fresh: sessionStorage.getItem("satprep:fresh:manage"), title: document.getElementById("cfTitle").textContent, go: document.getElementById("cfGo").textContent }));
      check(!st0.href.includes("#") && !st0.href.includes(tok) && st0.kept === null && st0.fresh === tok && st0.title === "Your consent settings" && st0.go === "Open my settings",
        "decision (a): on load the token leaves the address, no session is started, and the page waits for \"Open my settings\" (under the CSP)", st0);
      await pressOpen(cp);
      const st = await cp.evaluate(() => ({ href: location.href, kept: sessionStorage.getItem("satprep:link:manage"), fresh: sessionStorage.getItem("satprep:fresh:manage"), title: document.getElementById("cfTitle").textContent }));
      check(links.length === 2 && !st.href.includes("#") && !st.href.includes(tok) && /^[0-9a-f]{48}$/.test(st.kept || "") && st.kept !== tok && st.fresh === null && st.title === "Manage your consent",
        "H1: the press exchanges the link for a page session and this tab's sessionStorage keeps only that", st);
      await cp.reload({ waitUntil: "networkidle0" });
      await cp.waitForFunction(() => !/Checking/.test(document.getElementById("cfTitle").textContent), { timeout: 10000 }).catch(() => {});
      const st2 = await cp.evaluate(() => ({ kept: sessionStorage.getItem("satprep:link:manage"), title: document.getElementById("cfTitle").textContent, histLen: history.length }));
      check(st2.kept === st.kept && st2.title === st.title, "H1: a reload still has the page (its session)", st2);
      // Another email link opened in this tab: a fragment change, which reloads the page.
      await cp.goto(links[1], { waitUntil: "networkidle0" });
      await sleep(800);
      await settled(cp);
      await pressOpen(cp);
      const st3 = await cp.evaluate(() => ({ href: location.href, kept: sessionStorage.getItem("satprep:link:manage"), title: document.getElementById("cfTitle").textContent }));
      check(!st3.href.includes("#") && st3.kept !== st.kept && /^[0-9a-f]{48}$/.test(st3.kept || "") && st3.title === "Manage your consent", "H1: a link opened again in the same tab is read (the hashchange reload) and leaves the address clean", st3);
      // The first link again in a new tab (as from the browser's history): used.
      const { page: hp } = await open3(links[0]);
      await hp.waitForFunction(() => !/Checking/.test(document.getElementById("cfTitle").textContent), { timeout: 10000 }).catch(() => {});
      check(await hp.$eval("#cfTitle", e => e.textContent) === "This link has been used", "H1: a used link (from history) opens nothing, under the CSP");
      await hp.close();
      await cp.bringToFront();
      await cp.goto(BASE + "confirm.html?a=parent&backend=mock", { waitUntil: "networkidle0" });
      await cp.type("#cfExtra input[type=email]", "nobody@example.com");
      await cp.click("#cfExtra button[type=submit]");
      await cp.waitForFunction(() => /Check your email/.test(document.getElementById("cfTitle").textContent), { timeout: 10000 }).catch(() => {});
      check(/Check your email/.test(await cp.$eval("#cfTitle", e => e.textContent)), "confirm.html?a=parent works under the CSP");
      await cp.goto(BASE + "privacy.html", { waitUntil: "networkidle0" });
      check(await cp.evaluate(() => document.title.length > 0 && !!document.querySelector("[data-tm-short]").textContent), "privacy.html works under the CSP (brand and footnote filled in)");
      // The full trademark notice's page (owner, 2026-11-17), linked from every footer.
      await cp.goto(BASE + "trademarks/", { waitUntil: "networkidle0" });
      const tmp = await cp.evaluate(() => ({ title: document.title, notice: (document.querySelector("[data-tm-notice]") || {}).textContent || "", updated: (document.querySelector("[data-trademarks-updated]") || {}).textContent || "",
        theme: document.documentElement.getAttribute("data-theme"), back: (document.querySelector("a.back") || {}).getAttribute ? document.querySelector("a.back").getAttribute("href") : "" }));
      check(/Trademarks and disclaimers/.test(tmp.title) && tmp.notice.includes("PSAT/NMSQT® is a registered trademark of the College Board and the National Merit Scholarship Corporation, which are not affiliated with, and do not endorse, this product.") &&
        /National Medical Commission/.test(tmp.notice) && /^\d{4}-\d{2}-\d{2}$/.test(tmp.updated) && !!tmp.theme && tmp.back === "/", "/trademarks/ works under its CSP: the full notice, Last updated, the theme script, a link back", tmp);
      // P7: checkout.html under its own CSP (Razorpay isn't loaded locally). Since scholar-r12 it stops at
      // once while FEATURES.plans is false (PRODUCTION's, here), and its footer is the Trademarks link alone.
      await cp.goto(BASE + "checkout.html?plan=exam-yearly&pack=neet&backend=mock", { waitUntil: "networkidle0" });
      await cp.waitForFunction(() => document.getElementById("coTitle").textContent !== "Checkout" || !/Loading/.test(document.getElementById("coText").textContent), { timeout: 10000 }).catch(() => {});
      check(await cp.evaluate(() => /Payments aren't set up yet|Sign in to continue/.test(document.getElementById("coTitle").textContent) && !!document.querySelector("[data-tm-short]").textContent && /\S/.test(document.querySelector("[data-brand]").textContent)), "checkout.html works under its CSP (brand, footer link, its script runs)");
      check(clog.errors.length === 0, "confirm.html, privacy.html and checkout.html: no page errors", clog.errors);
      await b3.browser.close();
    }
    await sleep(500);
    check(reports.length === 0 && cspConsole.length === 0, "no CSP violation reported and no CSP error in the console", { reports: reports.slice(0, 10), console: cspConsole.slice(0, 10) });
  } finally {
    await browser.close();
    server.close();
  }
  process.exit(L.summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
