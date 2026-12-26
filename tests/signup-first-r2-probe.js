#!/usr/bin/env node
/*
 * Tester probe (signup-first r2, 93ff197: merge of production 39e19c9). Real Chrome,
 * Render-like build (tests/route-server.js) with the mock backend, no autologin.
 * config.js's PREVIEW_HASH is swapped in the temporary build for a test token's hash
 * (as tests/preview-test.js), so the real token never appears here.
 *   1. Preview on, 1280 and 360: NEET practice starts; UPSC "Take timed paper" starts the
 *      paper; SAT opens with no sign-up card and a section starts; leaving preview via
 *      Sign in ends preview (flag gone, sign-in panel).
 *   2. Preview off, signed out: no question on any route: NEET/UPSC/SAT practice,
 *      MOCK.open, PYQ.startPaper and PYQ.startTopic (past papers), startSection.
 *   3. Intent: the former device guest's panel at /neet/ -> Create an account -> India
 *      adult -> confirm -> NEET is the active exam.
 *   4. Wording: no trial or 18+ wording in the visible text of home, /neet/, /upsc-pre/, SAT.
 *   PROBE_PORT (default 6461)   node tests/signup-first-r2-probe.js
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const L = require("./lib");
const RS = require("./route-server");
const { check, info, sleep } = L;
const PORT = Number(process.env.PROBE_PORT || 6461);
const BASE = "http://127.0.0.1:" + PORT + "/";
const REAL_HASH = "31f1eb169c1238854e4a361e6c236503981aa1e7f2736dfea242801930a8837e";
const TOKEN = "r2-probe-token-51c2";
const HASH = crypto.createHash("sha256").update(TOKEN).digest("hex");
const SHOTS = path.join(__dirname, "screenshots", "signup-first-r2");
fs.mkdirSync(SHOTS, { recursive: true });
const Y = new Date().getFullYear();
const BAD_WORDS = /free questions?|questions? left|10 free|trial|18\+|18 and over|adults? only|over 18 only|early practice|chapters so far|being added|not covered yet|limited coverage/i;

async function open(browser, vp) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  const log = L.instrument(page);
  page._dialogAction = "accept";
  await page.emulateTimezone("Asia/Kolkata");
  await page.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { backend: "mock", features: { firstVisit: true } }); });
  await page.setViewport({ width: vp[0], height: vp[1] });
  return { ctx, page, log };
}
const errsOf = (log) => log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|mock email/.test(c)), log.failed.filter(f => !/favicon/.test(f)));
const noQuestion = (page) => page.evaluate(() => {
  const vis = (id) => { const e = document.getElementById(id); return !!e && !e.hidden && e.getClientRects().length > 0; };
  return { pfQuiz: vis("pfQuiz"), quiz: vis("quiz"), mkTest: vis("mkTest"), mock: !!(self.MOCK && MOCK.state && MOCK.state()), runner: !!(self.RUNNER && RUNNER.state && RUNNER.state()),
    auth: vis("authScreen"), panel: (document.querySelector("#authScreen [data-panel]:not([hidden])") || {}).dataset ? (document.querySelector("#authScreen [data-panel]:not([hidden])") || { dataset: {} }).dataset.panel : null };
});
const overflow = async (page) => { const o = await L.overflowReport(page); return { ok: o.scrollWidth <= o.vw && o.offenders.length === 0, sw: o.scrollWidth, vw: o.vw, off: o.offenders.slice(0, 4) }; };
async function practiceHome(page, id) {
  await page.waitForFunction((x) => { const h = document.getElementById("examHome"); const p = document.getElementById("ehPractice");
    return h && !h.hidden && p && !p.hidden && self.RUNNER && RUNNER.pack() && RUNNER.pack().id === x && p.querySelector(".pf-series"); }, { timeout: 30000 }, id);
}
const waitPanel = (page, n, timeout = 20000) => page.waitForFunction((n) => {
  const a = document.getElementById("authScreen"); if (!a) return false;
  if (n === "app") return a.hidden && !document.getElementById("appMain").hidden && !!self.WORKSPACE;
  const p = document.querySelector(`#authScreen [data-panel="${n}"]`); return !a.hidden && p && !p.hidden;
}, { timeout }, n).then(() => true).catch(() => false);
const fill = async (page, panel, values) => {
  for (const [name, v] of Object.entries(values)) if (!(panel === "signup" && ["birthYear", "country", "grade"].includes(name))) await page.$eval(`[data-panel="${panel}"] [name="${name}"]`, (el, val) => { el.value = val; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); }, String(v));
};

(async () => {
  const dir = RS.build();
  const cfgPath = path.join(dir, "config.js");
  const cfg = fs.readFileSync(cfgPath, "utf8");
  check(cfg.split(REAL_HASH).length === 3, "build: config.js has the real preview hash twice before the swap");
  fs.writeFileSync(cfgPath, cfg.split(REAL_HASH).join(HASH));
  const { server } = await RS.start({ port: PORT, dir });
  const { browser } = await L.launch({ exam: null, autologin: false });
  let paperKey = null;
  try {
    // ── 1. Preview on ──
    for (const vp of [[1280, 800], [360, 640]]) {
      const tag = vp.join("x");
      const { ctx, page, log } = await open(browser, vp);
      await page.goto(BASE + "neet/?preview=" + TOKEN, { waitUntil: "load" });
      await practiceHome(page, "neet");
      check(!(await page.$("#pfGuest")), `${tag} preview NEET: no sign-up card`);
      await page.click("[data-pf-auto]");
      const q = await page.waitForFunction(() => { const q = document.getElementById("pfQuiz"); return q && !q.hidden && RUNNER.state(); }, { timeout: 30000 }).then(() => true).catch(() => false);
      check(q, `${tag} preview NEET: a practice set starts`);
      const ov = await overflow(page); check(ov.ok, `${tag} preview NEET question: no horizontal overflow`, ov);
      await page.screenshot({ path: path.join(SHOTS, tag + "-preview-neet-q.png") });

      await page.goto(BASE + "upsc-pre/", { waitUntil: "load" });
      await practiceHome(page, "upsc-pre");
      const keys = await page.$$eval("[data-pyq-start]", els => els.map(e => e.dataset.pyqStart));
      check(keys.length > 0, `${tag} preview UPSC: "Take timed paper" buttons (${keys.length})`, keys.slice(0, 3));
      if (keys.length) {
        paperKey = paperKey || keys[0];
        await page.evaluate((k) => { const b = document.querySelector(`[data-pyq-start="${k}"]`); b.scrollIntoView(); b.click(); }, keys[0]);
        await page.waitForFunction(() => { const i = document.getElementById("mkIntro"); return (i && !i.hidden) || (self.MOCK && MOCK.state()); }, { timeout: 30000 }).catch(() => {});
        if (await page.evaluate(() => { const i = document.getElementById("mkIntro"); return i && !i.hidden; })) {
          await page.waitForFunction(() => !document.getElementById("mkIntroStart").disabled, { timeout: 30000 }).catch(() => {});
          await page.click("#mkIntroStart");
        }
        const on = await page.waitForFunction(() => self.MOCK && MOCK.state() && !document.getElementById("mkTest").hidden, { timeout: 30000 }).then(() => true).catch(() => false);
        const n = await page.evaluate(() => self.MOCK && MOCK.state() ? MOCK.state().questions.length : 0);
        check(on && n > 0, `${tag} preview UPSC: "Take timed paper" starts the paper (${n} questions)`);
        const ov2 = await overflow(page); check(ov2.ok, `${tag} preview UPSC paper: no horizontal overflow`, ov2);
        await page.screenshot({ path: path.join(SHOTS, tag + "-preview-upsc-paper.png") });
        await page.evaluate(() => { try { MOCK.stop && MOCK.stop(); } catch (_) {} });
      }

      await page.goto(BASE + "?preview=" + TOKEN, { waitUntil: "load" });
      await page.waitForFunction(() => self.WORKSPACE && document.querySelector('.exam-option[data-exam="sat"]'), { timeout: 30000 }).catch(() => {});
      await page.evaluate(() => { const o = document.querySelector('.exam-option[data-exam="sat"]'); if (o) o.click(); else WORKSPACE.open && WORKSPACE.open("sat"); });
      await page.waitForFunction(() => ["onboarding", "landing"].some(id => { const e = document.getElementById(id); return e && !e.hidden; }), { timeout: 30000 }).catch(() => {});
      if (await page.evaluate(() => !document.getElementById("onboarding").hidden)) await L.skipOnboarding(page);
      const satHome = await page.evaluate(() => ({ landing: !document.getElementById("landing").hidden, card: !!document.getElementById("pfGuest") && document.getElementById("pfGuest").getClientRects().length > 0 }));
      check(satHome.landing && !satHome.card, `${tag} preview SAT: the SAT dashboard, no sign-up card`, satHome);
      await page.evaluate(() => startSection("rw"));
      const satQ = await page.waitForFunction(() => !document.getElementById("quiz").hidden, { timeout: 15000 }).then(() => true).catch(() => false);
      check(satQ, `${tag} preview SAT: a Reading and Writing set starts`);
      await page.screenshot({ path: path.join(SHOTS, tag + "-preview-sat-q.png") });

      // Leave preview via Sign in.
      await page.goto(BASE + "neet/", { waitUntil: "load" });
      await practiceHome(page, "neet");
      const signIn = await page.$("#acctSignIn, [data-guest-act=\"signin\"], #pvSignIn");
      const before = await page.evaluate(() => localStorage.getItem("examstdy.preview"));
      await Promise.all([page.waitForNavigation({ waitUntil: "load", timeout: 15000 }).catch(() => {}), page.evaluate(() => SATPREP_DEVICE_GUEST.signIn())]);
      const inPanel = await waitPanel(page, "signin", 15000);
      const after = await page.evaluate(() => ({ flag: localStorage.getItem("examstdy.preview"), banner: !!document.getElementById("previewBanner"), helper: typeof self.EXAMSTDY_PREVIEW === "function" ? self.EXAMSTDY_PREVIEW() : "missing" }));
      check(before && inPanel && !after.flag && !after.banner && after.helper === false, `${tag} preview: Sign in ends preview and shows the sign-in panel`, { before, after, inPanel, hadButton: !!signIn });
      const nq = await noQuestion(page);
      check(!nq.pfQuiz && !nq.mkTest && !nq.quiz, `${tag} after leaving preview: no question on screen`, nq);
      check(errsOf(log).length === 0, `${tag} preview: no console errors or failed requests`, errsOf(log).slice(0, 5));
      await ctx.close();
    }

    // ── 2. Signed out, preview off: no question on any route ──
    {
      const { ctx, page, log } = await open(browser, [1280, 800]);
      for (const ex of ["neet", "upsc-pre", "jee-main", "mpsc-pre"]) {
        await page.goto(BASE + ex + "/", { waitUntil: "load" });
        // UPSC and MPSC visitors get the landing (core/landing.js; one screen, 2026-12-02): its slim bar's Sign up
        // ("Sign up free to see" only once a question is answered); the others the sign-up card's Sign up free.
        await page.waitForSelector("#pfGuest, #lpFive", { timeout: 30000 }).catch(() => {});
        const card = await page.evaluate(() => (document.getElementById("pfGuest") || document.getElementById("examHome") || {}).innerText || "");
        const landing = /upsc|mpsc/.test(ex);
        const cta = landing ? await page.$eval("#lpTop [data-guest-act=signup]", b => b.textContent).catch(() => "") : "";
        check((landing ? cta === "Sign up" && !!(await page.$("#lpCard .lp-opt")) : /Sign up free/.test(card)) && !BAD.test(card), `${ex} signed out: ${landing ? "the landing, its slim bar's Sign up" : "the sign-up card, Sign up free"}, no trial/18+ wording`, { cta, card: card.slice(0, 160) });
        const pyq = await page.$$eval("[data-pyq-start],[data-pyq-topic]", els => els.filter(e => e.getClientRects().length).length);
        check(pyq === 0, `${ex} signed out: no past-paper buttons on show`, pyq);
        for (const [label, fn] of [["RUNNER.start", () => { try { RUNNER.start && RUNNER.start({}); } catch (_) {} }],
          ["MOCK.open", () => { try { const k = MOCK.papers ? (MOCK.papers()[0] || {}).key : null; MOCK.open && MOCK.open(k); } catch (_) {} }],
          ["PYQ.startPaper", (k) => { try { PYQ.startPaper(k || "x"); } catch (_) {} }],
          ["PYQ.startTopic", () => { try { const c = (RUNNER.pack().chapters || [])[0]; PYQ.startTopic(c ? c.id : "x"); } catch (_) {} }]]) {
          await page.evaluate(fn, paperKey);
          await sleep(1200);
          const nq = await noQuestion(page);
          check(!nq.pfQuiz && !nq.mkTest && !nq.mock && !nq.quiz, `${ex} signed out: ${label} shows no question (${nq.auth ? "auth panel " + nq.panel : "no panel"})`, nq);
          await page.goto(BASE + ex + "/", { waitUntil: "load" });
          await page.waitForSelector("#pfGuest", { timeout: 30000 }).catch(() => {});
        }
      }
      await page.goto(BASE, { waitUntil: "load" });
      await page.waitForSelector("#homeQuick", { timeout: 30000 }).catch(() => {});
      await page.evaluate(() => { try { startSection("rw"); } catch (_) {} });
      await sleep(1200);
      const nq = await noQuestion(page);
      check(!nq.quiz, "home signed out: startSection shows no question", nq);
      check(errsOf(log).length === 0, "signed out: no console errors or failed requests", errsOf(log).slice(0, 5));
      await ctx.close();
    }

    // ── 3. Intent from the former device guest's panel at /neet/ ──
    {
      const { ctx, page, log } = await open(browser, [1280, 800]);
      // Seeded from a page without the app (the visitor page's storage guard would drop the progress keys).
      await page.goto(BASE + "trademarks/", { waitUntil: "load" });
      await page.evaluate(() => { localStorage.setItem("satprep:device-guest", "1"); localStorage.setItem("satprep:owner", "~device"); localStorage.setItem("sat-prep-stats", JSON.stringify({ total: 7, correct: 4 })); });
      await page.goto(BASE + "neet/", { waitUntil: "load" });
      check(await waitPanel(page, "adult-only"), "former guest at /neet/: the kept panel");
      await page.evaluate(() => document.querySelector('[data-panel="adult-only"] [data-go="signup"]:not([hidden])').click());
      const intent = await page.evaluate(() => self.EXAMSTDY_INTENT && EXAMSTDY_INTENT.peek());
      check(intent && intent.kind === "exam" && intent.id === "neet", "former guest: Create an account saves the NEET intent", intent);
      check(await waitPanel(page, "signup"), "former guest: the sign-up form");
      await fill(page, "signup", { email: "r2-kept@example.com", password: "r2-pass-1234", birthYear: Y - 30, country: "IN" });
      await page.click('[data-panel="signup"] button[type=submit]');
      check(await waitPanel(page, "check-email"), "former guest: check your email");
      let url = null;
      for (let i = 0; i < 40 && !url; i++) { const m = (await page.evaluate(() => SATPREP_ACCOUNT.backend.outbox()).catch(() => [])).find(x => x.to === "r2-kept@example.com" && /Confirm/.test(x.subject)); url = m && m.links[0].url; if (!url) await sleep(150); }
      check(!!url, "former guest: the confirmation email");
      if (url) {
        await page.goto(url, { waitUntil: "load" });
        check(await waitPanel(page, "app", 30000), "former guest: signed in, the app opens");
        await sleep(1000);
        const w = await page.evaluate(() => ({ ws: WORKSPACE.current(), active: JSON.parse(localStorage.getItem("xp.pf.enrol") || "{}").activeExam, path: location.pathname, stash: !!localStorage.getItem("satprep:stash:~device") }));
        check(w.ws === "neet" && w.active === "neet", "former guest: after sign-up NEET opens and is the active exam (intent used)", w);
        check(w.stash, "former guest: the device-guest progress stays set aside (stash:~device)", w);
      }
      check(errsOf(log).length === 0, "intent: no console errors", errsOf(log).slice(0, 5));
      await ctx.close();
    }

    // ── 4. Visible wording on visitor pages ──
    for (const vp of [[1280, 800], [360, 640]]) {
      const { ctx, page } = await open(browser, vp);
      for (const p of ["", "neet/", "upsc-pre/", "jee-adv/", "mpsc-pre/"]) {
        await page.goto(BASE + p, { waitUntil: "networkidle0" });
        await sleep(800);
        const t = await page.evaluate(() => document.body.innerText);
        const m = t.match(BAD);
        check(!m, `${vp[0]} /${p}: no trial, 18+ or self-downplaying wording in the visible text`, m ? t.slice(Math.max(0, m.index - 80), m.index + 80) : "");
        const ov = await overflow(page); check(ov.ok, `${vp[0]} /${p}: no horizontal overflow`, ov);
        await page.screenshot({ path: path.join(SHOTS, vp.join("x") + "-" + (p.replace("/", "") || "home") + ".png") });
      }
      await ctx.close();
    }
  } finally { await browser.close(); server.close(); }
  process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
const BAD = BAD_WORDS;
