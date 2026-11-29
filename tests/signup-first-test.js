#!/usr/bin/env node
/*
 * Sign up first (owner, 2026-11-21: "I don't want the user to try the sample
 * questions without sign ups. Remove them and force the user to sign up
 * first. Just like Khan Academy."), on a Render-like build
 * (tests/route-server.js, SIGNUP_FIRST_PORT, default 5621, so exam paths such
 * as /upsc-pre/ exist) with the in-browser mock; nothing but 127.0.0.1 is
 * requested.
 *   - Signed out, on every route (/, each exam path and alias, an ad link with utm
 *     tags, the exam search's cards and popular-exam buttons): the exam's
 *     overview (pattern, syllabus) and a Sign up / Sign in card show; no
 *     question renders, by any button on the page or by the app's own entry
 *     points called directly (RUNNER.start with every kind of spec, the old
 *     guest-trial spec, MOCK.open, the SAT practice, full test and reviews);
 *     no "free questions without an account" wording anywhere on the page.
 *   - Old trial answers in satprep:guest stay on the device (not shown).
 *   - An ad visitor on /upsc-pre/?utm_... who signs up by email lands, after
 *     the confirmation link, in UPSC practice on /upsc-pre/ with the campaign
 *     saved to the account (acquisition), and nothing about the tags in storage.
 *   - The owner's preview mode (core/preview.js, examstdy.preview = "1"): signed
 *     out, practice opens (NEET's practice home and a set, a UPSC past paper's
 *     "Take timed paper", SAT's dashboard and a set); off, or an
 *     EXAMSTDY_PREVIEW() that throws, keeps the gate (past papers included).
 *   - Under 18: India 13-17 is sent to a parent; under 13 in India gets the
 *     kind adult-only message; another country gets the "region" panel
 *     (sign-ups in India only), each with nothing to start and no field to fill.
 *   node tests/signup-first-test.js
 */
const L = require("./lib");
const RS = require("./route-server");
const { check, info, summary } = L;
const PORT = Number(process.env.SIGNUP_FIRST_PORT || 5621);
const Y = new Date().getFullYear();
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const AD = "upsc-pre/?utm_source=fb&utm_medium=paid&utm_campaign=in-starter-upsc-2612&utm_content=a-v1";
const PACKS = ["jee-main", "jee-adv", "neet", "upsc-pre", "mpsc-pre", "gre"];
let BASE = "";

async function open(ctx, viewport) {
  const page = await ctx.newPage();
  const log = L.instrument(page);
  log.blocked = [];
  await page.setRequestInterception(true);
  page.on("request", r => {
    const u = new URL(r.url());
    if (u.hostname !== "127.0.0.1" && !/^(data|blob):/.test(u.protocol)) { log.blocked.push(r.url()); return r.abort(); }
    r.continue();
  });
  page._dialogAction = "accept";
  await page.evaluateOnNewDocument((h) => { window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, h); }, { backend: "mock", features: { firstVisit: true } });
  await page.setViewport(viewport || { width: 1280, height: 900 });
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
const errorsOf = (log) => log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|mock email|ERR_FAILED|net::/.test(c)));

// Nothing to answer on screen: no quiz screen of any kind and no visible answer choices or answer box.
// A click may have started a navigation (the page reloads into the same sign-up wall): wait for it and look again.
const questionsOnScreen = (page) => look(page).catch(async () => { await sleep(2000); await page.waitForFunction(() => document.readyState === "complete", { timeout: 30000 }).catch(() => {}); await sleep(1500); return look(page); });
const look = (page) => page.evaluate(() => {
  const vis = (el) => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
  const screens = ["quiz", "pfQuiz", "mkTest", "testIntro", "mkIntro"].filter(id => vis(document.getElementById(id)) && !document.getElementById(id).hidden);
  const choices = [...document.querySelectorAll(".option, #sprInput, .spr-input, [data-mk-opt]")].filter(vis).length;
  return { screens, choices, run: !!(window.RUNNER && RUNNER.state()), mock: !!(window.MOCK && MOCK.state && MOCK.state()), sat: typeof currentQuestions !== "undefined" && !document.getElementById("quiz").hidden };
});
const none = (q) => q.screens.length === 0 && q.choices === 0 && !q.run && !q.mock && !q.sat;
const PROMISE_RE = /without an account|try up to|free questions?|try \d+ (free )?questions|keep practising (here|on this device)/i;

// Every entry point the page has, pressed or called while signed out.
async function pokeEverything(page, exam) {
  // Buttons on the page that would start practice.
  for (const sel of ["[data-pf-auto]", "[data-pf-start]", "[data-pf-task]", "[data-pf-guest-try]", "[data-mk-open]", "#ftStart", ".section-card", "#mbReviewDue"]) {
    for (const el of await page.$$(sel)) { await el.evaluate(b => b.click()).catch(() => {}); await sleep(150); }
  }
  // The app's own functions, called directly.
  await page.evaluate(async (ex) => {
    const tryIt = async (f) => { try { await f(); } catch (_) {} };
    if (window.RUNNER) {
      for (const p of ["jee-main", "jee-adv", "neet", "upsc-pre", "mpsc-pre"]) {
        await tryIt(() => RUNNER.start({ pack: p, difficulty: "auto", length: 10 }));
        await tryIt(() => RUNNER.start({ pack: p, guest: true, cap: 10, length: 10, difficulty: "mixed" }));
        await tryIt(() => RUNNER.start({ pack: p, difficulty: "hard", length: 5, review: true, ids: ["phy:x"] }));
      }
    }
    if (window.MOCK) for (const k of ["paper", "gs1", "csat", "p1", "p2"]) await tryIt(() => MOCK.open(k));
    if (typeof startSection === "function") for (const s of ["rw", "math", "mixed"]) await tryIt(() => startSection(s, { allowShort: true }));
    if (typeof startFullTest === "function") await tryIt(() => startFullTest());
    if (typeof startDueReview === "function") await tryIt(() => startDueReview());
    if (typeof startBankReview === "function") await tryIt(() => startBankReview("geometry"));
    if (typeof beginSet === "function") await tryIt(() => { currentQuestions = (window.sectionData && sectionData.math ? sectionData.math.questions.slice(0, 3) : []); beginSet("x"); });
  }, exam);
  await sleep(1500);
}

(async () => {
  const PUB = RS.build();
  info("build: " + PUB);
  const { server } = await RS.start({ port: PORT, dir: PUB });
  BASE = "http://127.0.0.1:" + PORT + "/";
  const { browser } = await L.launch({ exam: null, autologin: false });
  try {
    // ── Signed out, every route ──
    // SAT and GRE have no path of their own (core/exam-router.js NO_PATH): reached from the home page's cards below.
    const routes = [""].concat(PACKS.filter(p => p !== "gre").map(p => p + "/"), ["jee/", "upsc/", AD, "neet/?utm_source=ig&utm_campaign=x"]);
    for (const r of routes) {
      const ctx = await browser.createBrowserContext();
      const { page, log } = await open(ctx);
      // Answers from the old 10-question trial on this device (they stay, unseen, until sign-up).
      await page.goto(BASE + "trademarks/", { waitUntil: "load" });
      await page.evaluate(() => localStorage.setItem("satprep:guest", JSON.stringify({ v: 1, exam: "neet", answers: [{ p: "neet", id: "bio:abcdefghij", ok: true, h: false }] })));
      await page.goto(BASE + r, { waitUntil: "networkidle0" });
      await page.waitForFunction(() => ["examPicker", "examHome"].some(id => { const e = document.getElementById(id); return e && !e.hidden; }), { timeout: 30000 });
      const label = "/" + r.replace(/\?.*$/, "");
      const where = await page.evaluate(() => ({ guest: document.body.dataset.guest || null, picker: !document.getElementById("examPicker").hidden, home: !document.getElementById("examHome").hidden,
        exam: window.WORKSPACE && WORKSPACE.current ? WORKSPACE.current() : null }));
      check(where.guest === "1", `${label}: signed out, the visitor page (guest mode)`, where);
      if (where.home && r) {
        await page.waitForSelector("#pfGuest", { timeout: 20000 }).catch(() => {});
        const card = await page.evaluate(() => ({ text: (document.getElementById("pfGuest") || {}).textContent || "", signup: !!document.querySelector('#pfGuest [data-guest-act="signup"]'),
          signin: !!document.querySelector('#pfGuest [data-guest-act="signin"]'), pattern: !document.getElementById("ehPattern").hidden, syllabus: !document.getElementById("ehSyllabus").hidden }));
        check(card.signup && card.signin && !PROMISE_RE.test(card.text), `${label}: the sign-up card (Sign up, Sign in), no free-questions offer`, card.text.slice(0, 200));
        check(card.pattern && card.syllabus, `${label}: the overview stays (pattern and syllabus)`, card);
      }
      const page0 = await page.evaluate(() => document.body.innerText);
      check(!PROMISE_RE.test(page0.replace(/Students under 13[^.]*\./g, "")), `${label}: no wording that promises questions without an account`, (page0.match(PROMISE_RE) || [])[0]);
      await pokeEverything(page, where.exam);
      const q = await questionsOnScreen(page);
      check(none(q), `${label}: no question renders, by any button or entry point`, q);
      check(await page.evaluate(() => !!localStorage.getItem("satprep:guest")), `${label}: old trial answers stay on the device`);
      // The popular-exam buttons and the exam cards, from the home page.
      if (r === "") {
        for (const id of PACKS.concat(["sat"])) {
          await page.goto(BASE, { waitUntil: "networkidle0" });
          await page.waitForSelector(`.exam-option[data-exam="${id}"]`, { timeout: 20000 });
          await page.click(`.exam-option[data-exam="${id}"]`);
          await page.waitForFunction(() => !document.getElementById("examHome").hidden, { timeout: 20000 });
          await page.waitForSelector("#pfGuest", { timeout: 20000 });
          await pokeEverything(page, id);
          const q2 = await questionsOnScreen(page);
          check(none(q2), `/ → ${id} card: no question renders`, q2);
        }
      }
      check(errorsOf(log).length === 0, `${label}: no page errors`, errorsOf(log).slice(0, 3));
      await ctx.close();
    }

    // ── An ad visitor signs up and lands in that exam's practice, credited to the campaign ──
    {
      const ctx = await browser.createBrowserContext();
      const { page, log } = await open(ctx);
      await page.goto(BASE + AD, { waitUntil: "networkidle0" });
      await page.waitForSelector('#pfGuest [data-guest-act="signup"]', { timeout: 30000 });
      await page.click('#pfGuest [data-guest-act="signup"]');
      check(await panelShown(page, "signup"), "ad visitor, 26: their own sign-up");
      await fill(page, "signup", { email: "ad-visitor@example.com", password: "adult-pass-1", birthYear: Y - 26, country: "IN" });
      await submit(page, "signup");
      check(await panelShown(page, "check-email"), "ad visitor: check your email");
      const mail = await page.evaluate(async () => (await SATPREP_ACCOUNT.backend.outbox()).find(m => m.to === "ad-visitor@example.com"));
      check(!!mail && new URL(mail.links[0].url).pathname.startsWith("/upsc-pre/"), "ad visitor: the confirmation link returns to /upsc-pre/", mail && mail.links[0].url);
      await page.goto(mail.links[0].url, { waitUntil: "networkidle0" });
      check(await panelShown(page, "app", 30000), "ad visitor: signed in after confirming");
      await page.waitForFunction(() => window.RUNNER && RUNNER.pack() && RUNNER.pack().id === "upsc-pre" && document.querySelector("#ehPractice:not([hidden]) [data-pf-auto]"), { timeout: 30000 }).catch(() => {});
      const land = await page.evaluate(() => ({ path: location.pathname, pack: window.RUNNER && RUNNER.pack() ? RUNNER.pack().id : null, auto: !!document.querySelector("#ehPractice:not([hidden]) [data-pf-auto]"), card: !!document.getElementById("pfGuest") }));
      check(land.path === "/upsc-pre/" && land.pack === "upsc-pre" && land.auto && !land.card, "ad visitor: lands in UPSC Prelims practice (Auto set ready), not the sign-up card", land);
      const p = await page.evaluate(async () => (await SATPREP_ACCOUNT.backend.exportMyData()).profile);
      check(p.acqSource === "facebook" && p.acqCampaign === "in-starter-upsc-2612" && p.acqContent === "a-v1", "ad visitor: the sign-up is credited to the campaign (facebook / in-starter-upsc-2612 / a-v1)", [p.acqSource, p.acqCampaign, p.acqContent]);
      const st = await page.evaluate(() => { const all = {}; for (const s of [localStorage, sessionStorage]) for (let i = 0; i < s.length; i++) all[s.key(i)] = s.getItem(s.key(i)); return JSON.stringify(all); });
      check(!/in-starter-upsc-2612|a-v1|utm_/.test(st), "ad visitor: nothing about the tags in localStorage or sessionStorage");
      await page.click("[data-pf-auto]");
      await page.waitForFunction(() => !document.getElementById("pfQuiz").hidden, { timeout: 30000 });
      check(await page.evaluate(() => RUNNER.state().questions.length > 0), "ad visitor: signed in, practice starts");
      check(errorsOf(log).length === 0, "ad visitor: no page errors", errorsOf(log).slice(0, 3));
      await ctx.close();
    }

    // ── The owner's preview mode (core/preview.js): on (examstdy.preview = "1",
    // as a checked ?preview= token leaves it), signed out, practice, mocks and
    // past papers open; off, or an EXAMSTDY_PREVIEW() that throws, keeps the gate. ──
    for (const mode of ["on", "off", "throws"]) {
      const ctx = await browser.createBrowserContext();
      const { page, log } = await open(ctx);
      await page.evaluateOnNewDocument((m) => {
        if (m === "on") { try { localStorage.setItem("examstdy.preview", "1"); } catch (_) {} }
        // preview.js's own assignment is ignored: every caller gets a function that throws.
        if (m === "throws") Object.defineProperty(window, "EXAMSTDY_PREVIEW", { configurable: false, get: () => Object.assign(() => { throw new Error("no token"); }, { ready: Promise.resolve(), exit() {} }), set() {} });
      }, mode);
      await page.goto(BASE + "neet/", { waitUntil: "networkidle0" });
      await page.waitForFunction(() => window.RUNNER && RUNNER.pack() && (document.getElementById("pfGuest") || document.querySelector("#ehPractice:not([hidden]) [data-pf-auto]")), { timeout: 30000 });
      const home = await page.evaluate(() => ({ guest: document.body.dataset.guest || null, deviceGuest: document.body.dataset.deviceGuest || null, card: !!document.getElementById("pfGuest"), auto: !!document.querySelector("#ehPractice:not([hidden]) [data-pf-auto]") }));
      await page.evaluate(() => RUNNER.start({ pack: "neet", difficulty: "auto", length: 5 }));
      await sleep(1500);
      const pack = await questionsOnScreen(page);
      // Past papers (core/pyq.js): UPSC Prelims' "Take timed paper" (signed out: called directly).
      await page.goto(BASE + "upsc-pre/", { waitUntil: "networkidle0" });
      await page.waitForFunction(() => window.RUNNER && RUNNER.pack() && RUNNER.pack().id === "upsc-pre" && (document.getElementById("pfGuest") || document.querySelector("[data-pyq-start]")), { timeout: 30000 });
      const pyqBtn = await page.$("[data-pyq-start]");
      if (pyqBtn) await pyqBtn.click();
      else await page.evaluate(() => { const keys = [...(window.PYQ ? PYQ.homeHtml(RUNNER.pack()) : "").matchAll(/data-pyq-start="([^"]+)"/g)].map(m => m[1]); if (keys[0]) PYQ.startPaper(keys[0]); });
      await sleep(4000);
      const pyq = await questionsOnScreen(page);
      const pyqKeys = await page.evaluate(() => [...(window.PYQ ? PYQ.homeHtml(RUNNER.pack()) : "").matchAll(/data-pyq-start="([^"]+)"/g)].length);
      // SAT through the home page's card.
      await page.goto(BASE, { waitUntil: "networkidle0" });
      await page.waitForSelector('.exam-option[data-exam="sat"]', { timeout: 30000 });
      await page.click('.exam-option[data-exam="sat"]');
      await sleep(2000);
      const satHome = await page.evaluate(() => ({ landing: !document.getElementById("landing").hidden || !document.getElementById("onboarding").hidden, card: !!document.getElementById("pfGuest") && !document.getElementById("examHome").hidden }));
      await page.evaluate(() => { try { startSection("math", { allowShort: true }); } catch (_) {} });
      await sleep(2500);
      const sat = await questionsOnScreen(page);
      if (mode === "on") {
        check(home.guest !== "1" && home.deviceGuest === "1" && !home.card && home.auto, "preview on, signed out: NEET shows its practice home (Auto set), not the sign-up card", home);
        check(pack.screens.includes("pfQuiz") && pack.choices > 0, "preview: a NEET set starts and shows questions", pack);
        check(pyqKeys > 0 && !!pyqBtn && (pyq.screens.includes("mkIntro") || pyq.screens.includes("mkTest") || pyq.mock), "preview: UPSC Prelims' 'Take timed paper' opens the past paper", { pyqKeys, button: !!pyqBtn, pyq });
        check(satHome.landing && !satHome.card, "preview: SAT opens its own workspace (first-run screen or dashboard), not the sign-up offer", satHome);
        check(sat.screens.includes("quiz") && sat.choices > 0, "preview: a SAT set starts and shows questions", sat);
      } else {
        check(home.card && !home.auto && none(pack) && !pyqBtn && none(pyq) && satHome.card && none(sat), `preview ${mode === "off" ? "off" : "helper throws"}: the sign-up gate holds (cards, no question) for NEET, a UPSC past paper and SAT`, { home, pack, pyqKeys, pyq, satHome, sat });
      }
      check(errorsOf(log).length === 0, `preview (${mode}): no page errors`, errorsOf(log).slice(0, 3));
      await ctx.close();
    }

    // ── Under 18: kind messages, nothing to start ──
    for (const [age, country, want] of [[15, "IN", "parent-needed"], [12, "IN", "adult-only"], [17, "GB", "region"]]) {
      const ctx = await browser.createBrowserContext();
      const { page, log } = await open(ctx, { width: 360, height: 780 });
      await page.goto(BASE + "neet/", { waitUntil: "networkidle0" });
      await page.waitForSelector('#pfGuest [data-guest-act="signup"]', { timeout: 30000 });
      await page.click('#pfGuest [data-guest-act="signup"]');
      await panelShown(page, "signup");
      await fill(page, "signup", { birthYear: Y - age, country });
      await submit(page, "signup");
      // Sign-ups are in India only: the time zone may ask once "Is your country right?" first.
      if (want === "region" && !(await panelShown(page, want, 1500))) await submit(page, "signup");
      check(await panelShown(page, want), `${age} in ${country}: the ${want} panel`);
      const pnl = await page.evaluate((w) => { const p = document.querySelector(`[data-panel="${w}"]`); return { text: p.innerText, inputs: p.querySelectorAll("input, select").length, practise: !!p.querySelector('[data-act="device-guest"]') }; }, want);
      check(!pnl.practise && !/keep practising|without an account/i.test(pnl.text), `${age} in ${country}: no "practise without an account"`, pnl.text);
      if (want === "region") check(pnl.inputs === 0 && /open to students in India for now/.test(pnl.text) && !/18 and over|for adults/i.test(pnl.text), `${age} in ${country}: sign-ups are in India only (no age wording), and no field to fill`, pnl.text);
      else if (want === "adult-only") check(pnl.inputs === 0 && /under 13 can't practise[\s\S]*From 13, a parent or guardian in India/.test(pnl.text), `${age} in ${country}: the kind message, and no field to fill`, pnl.text);
      else check(/13 to 17/.test(pnl.text), `${age} in ${country}: a parent or guardian adds you`, pnl.text);
      await page.evaluate(() => { const b = document.querySelector('[data-act="guest-back"]'); if (b) b.click(); });
      await sleep(500);
      const q = await questionsOnScreen(page);
      check(none(q) && await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${age} in ${country}: back to the exam, still no question; no horizontal scroll at 360`, q);
      check(errorsOf(log).length === 0, `${age} in ${country}: no page errors`, errorsOf(log).slice(0, 3));
      await ctx.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
  process.exit(summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
