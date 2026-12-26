#!/usr/bin/env node
/*
 * Preview mode (core/preview.js, owner 2026-11-21): ?preview=<token> opens
 * every exam without signing in, and nothing is counted.
 *
 *   node tests/preview-test.js
 *
 * The real token is never in the repo. This suite builds the site the way
 * Render does (tests/route-server.js, on 127.0.0.1:PREVIEW_PORT, default 5761)
 * and swaps config.js's PREVIEW_HASH in that temporary build for the hash of
 * TEST_TOKEN below, so only the test build knows a token.
 *
 * Node: config.js has PREVIEW_HASH (64 hex) in every profile, index.html loads
 * core/preview.js after config.js and before account.js and track.js, sw.js
 * precaches it, render.yaml publishes it.
 *
 * Browser (a visitor who isn't signed in; no test autologin):
 *   - a wrong token: no preview (no banner, no flag, the guest offer as before);
 *   - the right token: the banner, the parameter gone from the address, the
 *     flag set, "Don't count my visits" on (examstdy.nocount = "1"),
 *     TRACK.blocked() "preview", the owner tag "~preview";
 *   - /upsc-pre/: two practice sets, 20 questions, with no guest cap or sign-up card;
 *   - /jee-main/: a mock starts (its full-length paper when the bank has one);
 *   - GRE (held back, contentHold): its workspace opens, with practice when
 *     its pack ships questions, else the coming-soon note, never a sign-up gate;
 *   - the track sink (SATPREP_TEST_HOOK.track) receives nothing in preview,
 *     and no request goes to a track endpoint or to Supabase;
 *   - 390 px: no horizontal overflow; the banner covers no content (the
 *     workspace heading, the question card); screenshots at 1440 and 390;
 *   - opening the sign-in panel ends preview first (and puts preview's
 *     progress aside);
 *   - ?preview=off: the normal visitor again (sign up first: the sign-up
 *     card, no question; satprep:guest untouched by preview), counting back
 *     on (the sink gets the page view).
 * Strict network: a second browser whose config.js gives 127.0.0.1 a (fake)
 * Supabase project: in preview nothing is asked of it; without preview the
 * page does contact it (so the check can fail).
 * Screenshots: tests/screenshots/preview-*.png.
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const L = require("./lib");
const { check, info } = L;

const ROOT = L.ROOT;
const PORT = Number(process.env.PREVIEW_PORT || 5761);
const BASE = "http://127.0.0.1:" + PORT + "/";
const REAL_HASH = "31f1eb169c1238854e4a361e6c236503981aa1e7f2736dfea242801930a8837e";
const TEST_TOKEN = "preview-suite-token-7f3a91";
const TEST_HASH = crypto.createHash("sha256").update(TEST_TOKEN).digest("hex");
const FAKE_SB = "https://previewsuite.supabase.co";

function nodeChecks() {
  const cfg = fs.readFileSync(path.join(ROOT, "config.js"), "utf8");
  const hashes = cfg.match(/PREVIEW_HASH: "([0-9a-f]{64})"/g) || [];
  check(hashes.length === 2 && hashes.every(h => h.includes(REAL_HASH)), "config.js: PREVIEW_HASH set in both profiles (the test host inherits PRODUCTION's)", hashes);
  check(!cfg.includes(TEST_TOKEN) && !cfg.includes(TEST_HASH), "config.js: no test token or test hash");
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const at = (s) => html.indexOf(s);
  check(at('src="core/preview.js?v=') > at('src="config.js?v=') && at('src="core/preview.js?v=') < at('src="account.js?v=') && at('src="core/preview.js?v=') < at('src="track.js?v=') && at('src="config.js?v=') > 0,
    "index.html: core/preview.js loads after config.js, before account.js and track.js");
  const sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
  check(/const SHELL_FILES = \[[\s\S]*"core\/preview\.js"[\s\S]*?\];/.test(sw), "sw.js: core/preview.js is precached");
  check(/core\/preview\.js[^\n]*public\/core\//.test(fs.readFileSync(path.join(ROOT, "render.yaml"), "utf8")), "render.yaml: the build publishes core/preview.js");
}

// Answers the question on screen correctly, by keyboard (tests/platform-practice-test.js answerByKeys, right only).
async function answerRight(page) {
  const q = await page.evaluate(() => {
    const r = RUNNER.state(), q = r.questions[r.index];
    const t = QTYPES.of(q);
    return { typed: t.typed, correct: q.correct, answers: q.answers || null, range: (q.numeric && q.numeric.range) || null,
      blanks: q.blanks ? q.blanks.map(b => b.length) : null, fraction: !!(q.numeric && q.numeric.entry === "fraction") };
  });
  const letter = (i) => String.fromCharCode(97 + i);
  if (q.typed) {
    const v = q.answers && q.answers.length ? String(q.answers[0]) : String((q.range[0] + q.range[1]) / 2);
    if (q.fraction) {
      const [n, d] = v.split("/");
      await page.keyboard.type(n);
      await page.focus("#pfOptions #sprDen");
      await page.keyboard.type(d || "1");
    } else await page.keyboard.type(v);
  } else if (q.blanks) {
    let start = 0;
    for (let b = 0; b < q.blanks.length; b++) { await page.keyboard.press(letter(start + q.correct[b])); start += q.blanks[b]; }
  } else if (Array.isArray(q.correct)) {
    for (const i of q.correct) await page.keyboard.press(letter(i));
  } else await page.keyboard.press(letter(q.correct));
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => !document.getElementById("pfFeedback").hidden, { timeout: 5000 });
}
// Plays the set on screen to its results; returns how many questions were answered.
async function playSet(page) {
  let n = 0;
  for (let i = 0; i < 60; i++) {
    if (await page.evaluate(() => !document.getElementById("pfResults").hidden)) break;
    await answerRight(page);
    n++;
    await page.keyboard.press("Enter");
    await page.waitForFunction((k) => !document.getElementById("pfResults").hidden || (RUNNER.state() && RUNNER.state().index >= k), { timeout: 5000 }, i + 1);
  }
  return n;
}
// The workspace's own practice (not the guest offer) for exam id.
async function practiceHome(page, id) {
  await page.waitForFunction((x) => { const h = document.getElementById("examHome"); const p = document.getElementById("ehPractice");
    return h && !h.hidden && p && !p.hidden && self.RUNNER && RUNNER.pack() && RUNNER.pack().id === x && p.querySelector(".pf-series"); }, { timeout: 30000 }, id);
}
// A visitor's exam page: UPSC's signed-out landing (core/landing.js, since 2026-11-29), else the sign-up card.
async function guestHome(page) {
  await page.waitForFunction(() => { const g = document.getElementById("lpFive") || document.getElementById("pfGuest"); return g && g.getClientRects().length > 0; }, { timeout: 30000 });
}
const state = (page) => page.evaluate(() => ({
  flag: localStorage.getItem("examstdy.preview"), nocount: localStorage.getItem("examstdy.nocount"), owner: localStorage.getItem("satprep:owner"),
  banner: (document.getElementById("previewBanner") || {}).textContent || null, search: location.search, path: location.pathname,
  blocked: self.TRACK ? TRACK.blocked() : "no TRACK", guest: !!self.SATPREP_GUEST, deviceGuest: !!self.SATPREP_DEVICE_GUEST,
  previewHelper: typeof self.EXAMSTDY_PREVIEW === "function" ? self.EXAMSTDY_PREVIEW() : "missing",
}));
// The banner's box and whether it covers the element sel (both at the current scroll).
const covers = (page, sel) => page.evaluate((s) => {
  window.scrollTo(0, 0);
  const b = document.getElementById("previewBanner"), el = [...document.querySelectorAll(s)].find(e => e.getClientRects().length);
  if (!b || !el) return { missing: !b ? "banner" : s };
  const br = b.getBoundingClientRect(), er = el.getBoundingClientRect();
  return { bannerBottom: Math.round(br.bottom), top: Math.round(er.top), covered: er.top < br.bottom - 0.5, pad: getComputedStyle(document.body).paddingTop };
}, sel);

async function browserChecks() {
  const RS = require("./route-server");
  const dir = RS.build();
  const cfgPath = path.join(dir, "config.js");
  const built = fs.readFileSync(cfgPath, "utf8");
  check(built.split(REAL_HASH).length === 3, "test build: config.js carries the real hash twice before the swap");
  fs.writeFileSync(cfgPath, built.split(REAL_HASH).join(TEST_HASH));
  const { server } = await RS.start({ port: PORT, dir });
  const { browser } = await L.launch({ autologin: false, exam: null, viewport: { width: 1440, height: 900 } });
  const sunk = [];
  const page = await browser.newPage();
  await page.exposeFunction("__previewSink", (ev) => { sunk.push(ev); });
  await page.evaluateOnNewDocument(() => {
    window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { track: { sink: (ev) => window.__previewSink(ev) } });
  });
  const log = L.instrument(page);
  page._dialogAction = "accept";
  const badRequests = () => log.requests.filter(u => /supabase\.co|\/functions\/v1\/track/.test(u));
  try {
    // ── A wrong token: nothing changes ──
    await page.goto(BASE + "upsc-pre/?preview=not-the-token", { waitUntil: "load" });
    await guestHome(page);
    await L.sleep(300);
    let s = await state(page);
    check(!s.flag && !s.banner && s.guest && !s.deviceGuest && s.previewHelper === false, "wrong token: no preview (no flag, no banner), the guest's free questions as before", s);
    const guestBefore = await page.evaluate(() => localStorage.getItem("satprep:guest"));
    // Counting works in this browser (so "nothing sunk" below means something).
    await page.goto(BASE + "upsc-pre/", { waitUntil: "load" });
    await guestHome(page);
    await page.waitForFunction(() => self.TRACK && TRACK.sent().includes("page_view"), { timeout: 5000 }).catch(() => {});
    check(sunk.some(e => e.type === "page_view"), "without preview the track sink receives the page view (control)", sunk.map(e => e.type));

    // ── The right token ──
    sunk.length = 0;
    const reqStart = log.requests.length;
    await page.goto(BASE + "upsc-pre/?preview=" + TEST_TOKEN, { waitUntil: "load" });
    await practiceHome(page, "upsc-pre");
    s = await state(page);
    check(s.flag === "1" && s.previewHelper === true && s.banner === "Preview mode: not signed in, not counted. Exit preview", "right token: preview on, the banner shows", s);
    check(s.search === "" && s.path === "/upsc-pre/", "right token: the parameter is stripped from the address", { search: s.search, path: s.path });
    check(s.nocount === "1" && s.blocked === "preview", "nothing counted: examstdy.nocount = \"1\" and TRACK.blocked() is \"preview\"", s);
    check(!s.guest && s.deviceGuest && s.owner === "~preview", "no account: no guest mode, the app runs without one under the owner tag ~preview", s);
    const exitHref = await page.$eval("#previewBanner a", a => a.getAttribute("href"));
    check(exitHref === "/upsc-pre/?preview=off", "the banner's Exit preview link goes to ?preview=off on this page", exitHref);
    const tokenInStorage = await page.evaluate((t) => Object.keys(localStorage).some(k => String(localStorage.getItem(k)).includes(t)) || Object.keys(sessionStorage).some(k => String(sessionStorage.getItem(k)).includes(t)), TEST_TOKEN);
    check(!tokenInStorage, "the token is kept nowhere in the browser's storage");
    check(!(await page.$("#pfGuest")) && !(await page.$("#lpFive")), "upsc-pre: no sign-up card, landing or free-question offer");
    await L.shot(page, "preview-1440-upsc", false);
    const c1440 = await covers(page, "#ehTitle");
    check(!c1440.missing && !c1440.covered, "1440 px: the banner covers no content (workspace heading below it)", c1440);

    // ── 15+ questions on /upsc-pre/ ──
    let answered = 0;
    for (let set = 0; set < 3 && answered < 15; set++) {
      await page.click("[data-pf-auto]");
      await page.waitForFunction(() => { const q = document.getElementById("pfQuiz"); return q && !q.hidden && RUNNER.state(); }, { timeout: 30000 });
      if (set === 0) {
        const cq = await covers(page, "#pfQCard");
        check(!cq.missing && !cq.covered, "1440 px: the banner covers no part of the question card", cq);
        await L.shot(page, "preview-1440-question", false);
      }
      answered += await playSet(page);
      await page.click("#pfHome");
      await practiceHome(page, "upsc-pre");
    }
    const recorded = await page.evaluate(() => Object.keys(localStorage).filter(k => /^xp\.upsc-pre\./.test(k)).length);
    check(answered >= 15 && !(await page.$("#pfGuest")), `upsc-pre: ${answered} questions answered without signing in, no cap or sign-up gate`, answered);
    check(recorded > 0, "upsc-pre: preview's progress is kept in this browser (xp.upsc-pre.* keys)", recorded);

    // ── 390 px ──
    await page.setViewport({ width: 390, height: 844, isMobile: false });
    await L.sleep(300);
    const ov = await L.overflowReport(page);
    const c390 = await covers(page, "#ehTitle");
    check(ov.scrollWidth <= ov.vw && ov.offenders.length === 0, "390 px: no horizontal overflow (workspace)", { vw: ov.vw, sw: ov.scrollWidth, offenders: ov.offenders.slice(0, 5) });
    check(!c390.missing && !c390.covered, "390 px: the banner covers no content (workspace heading below it)", c390);
    await L.shot(page, "preview-390-upsc", false);
    await page.click("[data-pf-auto]");
    await page.waitForFunction(() => { const q = document.getElementById("pfQuiz"); return q && !q.hidden && RUNNER.state(); }, { timeout: 30000 });
    const ovq = await L.overflowReport(page);
    const cq390 = await covers(page, "#pfQCard");
    check(ovq.scrollWidth <= ovq.vw && ovq.offenders.length === 0 && !cq390.missing && !cq390.covered, "390 px: a question: no overflow, the banner covers no part of the card", { sw: ovq.scrollWidth, offenders: ovq.offenders.slice(0, 5), cq390 });
    await L.shot(page, "preview-390-question", false);
    await page.setViewport({ width: 1440, height: 900 });

    // ── A mock on /jee-main/ ──
    await page.goto(BASE + "jee-main/", { waitUntil: "load" });
    await practiceHome(page, "jee-main");
    await page.waitForSelector("[data-mk-open]", { timeout: 30000 });
    const papers = await page.$$eval("[data-mk-open]", els => els.map(e => ({ key: e.dataset.mkOpen, text: e.textContent })));
    const pick = papers.find(p => /full-length/.test(p.text)) || papers[0];
    await page.click(`[data-mk-open="${pick.key}"]`);
    await page.waitForFunction(() => { const i = document.getElementById("mkIntro"); return i && !i.hidden && !document.getElementById("mkIntroStart").disabled; }, { timeout: 30000 });
    const plan = await page.evaluate(() => { const p = MOCK.intro().plan; return { n: p.n, want: p.want, mini: p.mini }; });
    await page.click("#mkIntroStart");
    await page.waitForFunction(() => self.MOCK && MOCK.state() && !document.getElementById("mkTest").hidden, { timeout: 30000 }).catch(() => {});
    const mk = await page.evaluate(() => ({ on: !!(self.MOCK && MOCK.state()), n: self.MOCK && MOCK.state() ? MOCK.state().questions.length : 0 }));
    check(mk.on && mk.n > 0 && mk.n === plan.n, `jee-main: the mock paper starts without signing in ("${pick.text}", ${mk.n} questions)`, { papers, mk, plan });
    // Full-length when the bank has the whole pattern; else the same paper runs as a mini mock for everyone (core/mock.js).
    check(plan.mini ? /mini mock/.test(pick.text) : /full-length/.test(pick.text), plan.mini
      ? `jee-main: the full paper runs as a mini mock because the bank has ${plan.n} of ${plan.want} questions (content, not a preview gate)` : "jee-main: a full-length mock", plan);
    await L.shot(page, "preview-1440-mock", false);
    const cmk = await covers(page, ".mk-bar");
    check(!cmk.missing && !cmk.covered, "the banner covers no part of the mock's bar", cmk);
    page._dialogAction = "accept";
    await page.evaluate(() => { try { MOCK.stop && MOCK.stop(); } catch (_) {} });

    // ── GRE (held back) ──
    await page.goto(BASE, { waitUntil: "load" });
    await page.waitForFunction(() => { const p = document.getElementById("examPicker"); const h = document.getElementById("examHome"); return (p && !p.hidden) || (h && !h.hidden); }, { timeout: 30000 });
    if (await page.evaluate(() => document.getElementById("examPicker").hidden)) {
      await L.clickVisible(page, "[data-eh-pick]");
      await page.waitForFunction(() => !document.getElementById("examPicker").hidden, { timeout: 10000 });
    }
    await page.click('.exam-option[data-exam="gre"]');
    await page.waitForFunction(() => { const h = document.getElementById("examHome"); return h && !h.hidden && self.EXAM_PACKS && EXAM_PACKS.get("gre") && /GRE/.test(document.getElementById("ehTitle").textContent) && document.getElementById("ehPatternBody").innerHTML; }, { timeout: 30000 });
    await L.sleep(300);
    const gre = await page.evaluate(() => ({ content: RUNNER.hasContent("gre"), practice: !document.getElementById("ehPractice").hidden && !!document.querySelector("#ehPractice .pf-series"),
      soon: !document.getElementById("ehSoon").hidden, gate: !!document.querySelector("#pfGuest, [data-guest-act]:not([hidden])") && !!document.querySelector("#pfGuest") }));
    check(gre.content ? gre.practice : gre.soon, gre.content ? "GRE: its workspace opens with practice (its pack ships questions)" : "GRE: its workspace opens; no questions ship (contentHold), so the coming-soon note shows", gre);
    check(!gre.gate, "GRE: no sign-up gate", gre);
    info("GRE content shipped in this build: " + gre.content);

    check(sunk.length === 0, "preview: the track sink received nothing", sunk.map(e => e.type));
    check(badRequests().length === 0 && log.requests.slice(reqStart).every(u => u.startsWith(BASE)), "preview: every request stayed on this site (none to Supabase or a track endpoint)", badRequests().concat(log.requests.slice(reqStart).filter(u => !u.startsWith(BASE))).slice(0, 5));
    check(log.errors.length === 0, "no page errors", log.errors);

    // ── Signing in ends preview first ──
    await page.goto(BASE + "upsc-pre/", { waitUntil: "load" });
    await practiceHome(page, "upsc-pre");
    await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.evaluate(() => SATPREP_DEVICE_GUEST.signIn())]);
    await page.waitForFunction(() => { const p = document.querySelector('[data-panel="signin"]'); return p && !p.hidden && !document.getElementById("authScreen").hidden; }, { timeout: 15000 });
    s = await state(page);
    const stash = await page.evaluate(() => !!localStorage.getItem("satprep:stash:~preview"));
    check(!s.flag && !s.banner && s.nocount === null && s.owner === "-" && stash, "sign-in from preview: preview ends first (flag and opt-out gone), the sign-in panel opens, preview's progress is set aside", { ...s, stash });
    const kept = await page.evaluate(() => self.EXAMSTDY_INTENT && EXAMSTDY_INTENT.peek());
    check(kept && kept.kind === "exam" && kept.id === "upsc-pre" && s.path === "/upsc-pre/", "sign-in from preview: the page they were on is kept (exam intent upsc-pre, still on /upsc-pre/)", { kept, path: s.path });

    // ── Back into preview, then ?preview=off ──
    await page.goto(BASE + "upsc-pre/?preview=" + TEST_TOKEN, { waitUntil: "load" });
    await practiceHome(page, "upsc-pre");
    const back = await page.evaluate(() => Object.keys(localStorage).filter(k => /^xp\.upsc-pre\./.test(k)).length);
    check(back > 0 && (await state(page)).owner === "~preview", "preview again: its progress comes back from the stash", back);
    sunk.length = 0;
    await page.goto(BASE + "upsc-pre/?preview=off", { waitUntil: "load" });
    await guestHome(page);
    await page.waitForFunction(() => self.TRACK && TRACK.sent().includes("page_view"), { timeout: 5000 }).catch(() => {});
    s = await state(page);
    const offer = await page.$eval("#lpFive, #pfGuest", el => el.textContent);
    const guestAfter = await page.evaluate(() => localStorage.getItem("satprep:guest"));
    check(!s.flag && !s.banner && s.search === "" && s.guest && !s.deviceGuest && s.previewHelper === false, "?preview=off: preview ends, the parameter is stripped, the normal guest is back", s);
    const qs = await page.evaluate(() => document.querySelectorAll("#pfQuiz:not([hidden]) .choice, #pfQuiz:not([hidden]) .pf-choice").length);
    check(/Prelims 5/.test(offer) && !/without an account/.test(offer) && qs === 0 && guestAfter === guestBefore, "?preview=off: the visitor's landing again (sign up first: no practice set); satprep:guest untouched by preview", { offer: offer.slice(0, 120), qs, guestBefore, guestAfter });
    check(s.nocount === null && s.blocked === null && sunk.some(e => e.type === "page_view"), "?preview=off: counting is back on (preview had turned it on, so it turns it off again)", { nocount: s.nocount, blocked: s.blocked, sunk: sunk.map(e => e.type) });
    const ov2 = await L.overflowReport(page);
    check(ov2.scrollWidth <= ov2.vw, "after preview: no horizontal overflow", ov2.scrollWidth);

    // ── An opt-out made before preview stays after it ──
    await page.evaluate(() => TRACK.optOut(true));
    await page.goto(BASE + "upsc-pre/?preview=" + TEST_TOKEN, { waitUntil: "load" });
    await practiceHome(page, "upsc-pre");
    await page.goto(BASE + "upsc-pre/?preview=off", { waitUntil: "load" });
    await guestHome(page);
    check((await state(page)).nocount === "1", "a visitor's own \"Don't count my visits\" survives entering and leaving preview");
    await page.evaluate(() => TRACK.optOut(false));
    check(log.errors.length === 0, "no page errors (whole run)", log.errors);
  } finally {
    await browser.close();
  }

  // ── Strict network: a (fake) Supabase project on the test host ──
  const b2 = await L.launch({ autologin: false, exam: null, viewport: { width: 1440, height: 900 } });
  try {
    const p2 = await b2.browser.newPage();
    // The site's CSP stops a connection to an unlisted project before it is a request: count those too.
    const blockedSb = [];
    await p2.exposeFunction("__previewCsp", (u) => { if (String(u).startsWith(FAKE_SB)) blockedSb.push(u); });
    await p2.evaluateOnNewDocument(() => document.addEventListener("securitypolicyviolation", (e) => window.__previewCsp(e.blockedURI)));
    await p2.setBypassServiceWorker(true);
    await p2.setRequestInterception(true);
    const sb = [];
    p2.on("request", (r) => {
      const u = r.url();
      if (u.startsWith(FAKE_SB)) { sb.push(u); return r.abort(); }
      if (u.startsWith(BASE + "config.js")) {
        const body = fs.readFileSync(cfgPath, "utf8").replace('{ SUPABASE_URL: "", SUPABASE_ANON_KEY: "", GOOGLE_CLIENT_ID: "" }', `{ SUPABASE_URL: "${FAKE_SB}", SUPABASE_ANON_KEY: "anon-test", GOOGLE_CLIENT_ID: "" }`);
        return r.respond({ status: 200, contentType: "text/javascript; charset=utf-8", body });
      }
      r.continue();
    });
    const log2 = L.instrument(p2);
    await p2.goto(BASE + "upsc-pre/?preview=" + TEST_TOKEN, { waitUntil: "load" });
    await practiceHome(p2, "upsc-pre");
    const kind = await p2.evaluate(() => SATPREP_BACKEND.choose().kind);
    await p2.click("[data-pf-auto]");
    await p2.waitForFunction(() => { const q = document.getElementById("pfQuiz"); return q && !q.hidden && RUNNER.state(); }, { timeout: 30000 });
    for (let i = 0; i < 3; i++) { await answerRight(p2); await p2.keyboard.press("Enter"); await L.sleep(150); }
    await p2.goto(BASE + "jee-main/", { waitUntil: "load" });
    await practiceHome(p2, "jee-main");
    await L.sleep(1500);
    check(kind === "supabase" && sb.length === 0 && blockedSb.length === 0, "strict network: with a Supabase project configured, preview asks nothing of it (no request, no attempt)", { kind, sb: sb.slice(0, 5), blockedSb: blockedSb.slice(0, 5) });
    check(log2.errors.length === 0, "strict network: no page errors in preview", log2.errors);
    await p2.goto(BASE + "upsc-pre/?preview=off", { waitUntil: "load" });
    await p2.waitForFunction(() => document.body.dataset.screen === "auth" || !!document.querySelector("#pfGuest, #lpFive"), { timeout: 30000 }).catch(() => {});
    await L.sleep(1500);
    check(sb.length + blockedSb.length > 0, "strict network (control): without preview the same page does try that project", { sb: sb.length, blockedByCsp: blockedSb.length });
  } finally {
    await b2.browser.close();
    server.close();
  }
}

(async () => {
  console.log("Preview mode: Node checks");
  nodeChecks();
  console.log("Preview mode: browser");
  try { await browserChecks(); } catch (e) { check(false, "browser run finished", String(e && e.stack || e)); }
  process.exit(L.summary() ? 1 : 0);
})();
