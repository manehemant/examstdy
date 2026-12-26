#!/usr/bin/env node
/*
 * Marathi-first screens (owner, 2026-12-06; core/i18n.js, core/strings.js):
 *
 * Tables (node):
 *   - every entry has its English and its Marathi (and both parent wordings
 *     when it has any), with the same {x} parts in each;
 *   - no Latin digits in the Marathi (Devanagari, as MSCE writes them), and
 *     none of the owner's banned words in any language: "easy", "adult",
 *     "18+" / "18 or older", coverage downplaying ("early practice", "so
 *     far", "being added", "not covered");
 *   - I18N.t fills {x} and writes the numbers in Devanagari in Marathi;
 *     I18N.translate matches the page's English (exact, {n} parts, " · " parts).
 *
 * Pages (real Chrome, a Render-like build, tests/route-server.js, the mock backend):
 *   - the switch (मराठी / English) is in the top bar; choosing Marathi is
 *     saved on the device (examstdy.lang), survives a reload, and English
 *     brings back the exact English text;
 *   - a pack's languages.default ("mr", as the scholarship packs say; given
 *     here through SATPREP_TEST_HOOK.packLang) makes its pages Marathi with no
 *     choice saved, and the home page and other exams stay English;
 *   - the parents' wording (SATPREP_TEST_HOOK.packParents, as a pack for
 *     children gets from its audience): sign-up addresses the parent ("Practice
 *     for your child" / "तुमच्या मुलासाठी सराव"), asks no name, age or birth
 *     year, and no visible text says "18" or "adult";
 *   - Marathi renders with no horizontal scroll at 1366x768 and 390x664 (the
 *     phone in Chrome's phone emulation) on the landing (one screen: no
 *     vertical scroll either), sign-up and a question screen; the switch and
 *     the bars' buttons lie inside the screen; the Devanagari font loads from
 *     our own host, the body's line height leaves room for the matras, and
 *     questions and options (content) are never changed. Screenshots:
 *     tests/screenshots/i18n-*.png, to check by eye.
 *
 *   node tests/i18n-test.js            (I18N_PORT, default 5683)
 */
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const RS = require("./route-server");
const { check, info } = L;
const ROOT = path.resolve(__dirname, "..");
const PORT = Number(process.env.I18N_PORT || 5683);
const BASE = "http://127.0.0.1:" + PORT + "/";
const SHOTS = path.join(__dirname, "screenshots");
const IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
const VIEWPORTS = [{ w: 1366, h: 768 }, { w: 390, h: 664, phone: true }];
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// ── Tables ──
function tables() {
  const store = {};
  globalThis.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };
  require(path.join(ROOT, "core", "strings.js"));
  require(path.join(ROOT, "core", "i18n.js"));
  const S = globalThis.I18N_STRINGS, I = globalThis.I18N;
  const keys = Object.keys(S);
  check(keys.length > 200, `core/strings.js has the UI's strings (${keys.length} entries)`);
  const parts = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(",");
  const missing = [], partsDiffer = [], latinDigits = [], banned = [];
  const BANNED = [/\beasy\b/i, /\badults?\b/i, /18\s*\+|18 or older|eighteen/i, /early practice|so far|being added|not covered|limited coverage|more are coming/i, /प्रौढ|सोप(े|्या|ा)/];
  // ph.identity is the parent page's identity note: compliance-approved English that says the
  // parent must be an "identifiable adult" (pinned by scholar-fixes3), and its faithful Marathi.
  // It is about the parent, not an adults-only claim, so for it alone that one phrase is let
  // through in each language; any other "adult"/"प्रौढ" in it (say "फक्त प्रौढांसाठी") still fails.
  // ph.err.busy is parent.js's released English for a request still in progress ("This child is
  // still being added."), not coverage downplaying (compliance, delta 9be9b511 note 4); only that
  // exact phrase is let through.
  const IDENTITY_OK = { en: "identifiable adult", mr: "ओळख पटवता येणारी प्रौढ व्यक्ती" };
  const EXEMPT = { "ph.identity": IDENTITY_OK, "ph.err.busy": { en: "This child is still being added." } };
  const bannedIn = (k, l, s) => {
    const ok = EXEMPT[k] && EXEMPT[k][l];
    const t = ok ? s.split(ok).join("") : s;
    return BANNED.some(re => re.test(t));
  };
  for (const l of ["en", "mr"]) check(S["ph.identity"] && S["ph.identity"][l].includes(IDENTITY_OK[l]), `ph.identity (${l}) still says "${IDENTITY_OK[l]}", the one phrase the banned-word check lets through`);
  const probe = S["ph.identity"].mr + " फक्त प्रौढांसाठी.";
  check(bannedIn("ph.identity", "mr", probe) && bannedIn("ph.identity", "en", S["ph.identity"].en + " Adults only.") && !bannedIn("ph.identity", "mr", S["ph.identity"].mr),
    "the ph.identity exemption is that phrase only: \"फक्त प्रौढांसाठी\" or \"Adults only\" added to the note would still fail");
  check(S["ph.err.busy"].en.includes(EXEMPT["ph.err.busy"].en) && bannedIn("ph.err.busy", "en", S["ph.err.busy"].en + " More exams are being added.") && !bannedIn("ph.err.busy", "en", S["ph.err.busy"].en),
    "the ph.err.busy exemption is its one phrase only: \"more exams are being added\" in that entry would still fail");
  for (const k of keys) {
    const e = S[k];
    const variants = [["", e]].concat(e.parent ? [["parent.", e.parent]] : []);
    for (const [tag, v] of variants) {
      for (const l of ["en", "mr"]) if (typeof v[l] !== "string" || !v[l].trim()) missing.push(tag + k + "." + l);
      if (typeof v.en === "string" && typeof v.mr === "string") {
        if (parts(v.en) !== parts(v.mr)) partsDiffer.push(tag + k);
        if (/[0-9]/.test(v.mr.replace(/\{\w+\}/g, ""))) latinDigits.push(tag + k + ": " + v.mr);
        for (const l of ["en", "mr"]) if (bannedIn(k, l, v[l])) banned.push(tag + k + "." + l + ": " + v[l]);
      }
    }
  }
  check(missing.length === 0, "every string has both languages (and both parent wordings where it has them)", missing);
  check(partsDiffer.length === 0, "each string's English and Marathi have the same {x} parts", partsDiffer);
  check(latinDigits.length === 0, "the Marathi uses Devanagari digits only", latinDigits);
  check(banned.length === 0, "no \"easy\", \"adult\", \"18+\" or coverage-downplaying words in any language", banned);
  const T = I.table("mr");
  check(Object.keys(T).length === keys.length && Object.values(T).every(v => typeof v === "string" && v), "I18N.table(\"mr\") has every key");

  // t() and translate() in each language (no page here: the choice is the language).
  check(I.lang() === "en" && I.t("q.of", { n: 3, total: 10 }) === "Question 3 of 10" && I.translate("Submit answer") === null, "English: t() fills the English; nothing is translated", [I.lang(), I.t("q.of", { n: 3, total: 10 })]);
  I.set("mr");
  check(store["examstdy.lang"] === "mr" && I.lang() === "mr", "set(\"mr\") saves the choice on the device (examstdy.lang)", store);
  check(I.t("q.of", { n: 3, total: 10 }) === "प्रश्न ३ / १०" && I.num(2027) === "२०२७", "Marathi: t() fills the parts with Devanagari digits", I.t("q.of", { n: 3, total: 10 }));
  check(I.translate("Submit answer") === "उत्तर तपासा" && I.translate("Question 4 of 20") === "प्रश्न ४ / २०" && I.translate("Physics · Auto · results") === "Physics · आपोआप · निकाल",
    "translate(): an exact English, a {n} pattern and a \" · \" title", [I.translate("Submit answer"), I.translate("Question 4 of 20"), I.translate("Physics · Auto · results")]);
  check(I.translate("Some Basic Concepts of Chemistry") === null && I.translate("Laws of Motion") === null, "a chapter name with \"of\" in it is left alone (number parts match only numbers)",
    [I.translate("Some Basic Concepts of Chemistry")]);
  check(I.translate("⏱️ 3:05") === "⏱️ ३:०५" && I.translate("40%") === "४०%", "numbers-only text (the timer, a score) gets Devanagari digits");
  // The typed-answer box (core/qtypes.js): its label, rule and messages, with no typed example digits in the Marathi.
  check(I.translate("Your answer") === "तुमचे उत्तर" && I.translate("Enter a whole number.") === "पूर्ण संख्या लिहा." &&
    I.translate("Round your answer to 2 decimal places.") === "उत्तर दशांश चिन्हानंतर २ अंकांपर्यंत पूर्णांकित करा." && I.translate("The denominator can't be 0.") === "छेद शून्य असू शकत नाही.",
    "the typed-answer box's label, rule and messages", [I.translate("Your answer"), I.translate("Round your answer to 2 decimal places.")]);
  I.set("en");
  check(I.lang() === "en", "set(\"en\") goes back to English");
  delete globalThis.localStorage;
}

// ── Pages ──
async function newPage(browser, vp, hook, lang) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  const log = L.instrument(page);
  await page.evaluateOnNewDocument((hook, lang) => {
    window.SATPREP_TEST_HOOK = Object.assign({ backend: "mock", features: { firstVisit: true }, track: { sink: () => {} } }, hook);
    // The choice, once per tab (a reload keeps what the page itself saved); frames without storage skip it.
    try { if (lang && !sessionStorage.getItem("i18n-test-set")) { localStorage.setItem("examstdy.lang", lang); sessionStorage.setItem("i18n-test-set", "1"); } } catch (_) {}
  }, hook || {}, lang || null);
  await page.setRequestInterception(true);
  page.on("request", r => (new URL(r.url()).hostname === "127.0.0.1" || /^(data|blob):/.test(r.url()) ? r.continue() : r.abort()));
  if (vp.phone) await page.setUserAgent(IOS);
  await page.setViewport({ width: vp.w, height: vp.h, isMobile: !!vp.phone, hasTouch: !!vp.phone, deviceScaleFactor: 1 });
  return { ctx, page, log };
}
const errorsOf = (log) => log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|mock email|ERR_FAILED|net::/.test(c)));

// Sideways scroll, the bars inside the screen, the font, line height, the switch's state.
const layoutOf = (page) => page.evaluate(() => {
  const el = document.scrollingElement || document.documentElement, iw = innerWidth, ih = innerHeight;
  const out = [];
  for (const b of document.querySelectorAll(".lang-switch button, .pbar a, .pbar button, .lp-top button, .home-top-row button, #authScreen .auth-main > .lang-switch button, .auth-submit")) {
    if (!b.getClientRects().length || getComputedStyle(b).display === "none" || b.closest("[hidden]")) continue;
    const r = b.getBoundingClientRect();
    if (r.width < 1) continue;
    if (r.left < -0.5 || r.right > iw + 0.5) out.push((b.textContent || b.className).trim().slice(0, 30) + " " + Math.round(r.left) + "-" + Math.round(r.right));
  }
  const body = getComputedStyle(document.body);
  const sw = [...document.querySelectorAll(".lang-switch")].filter(s => s.getClientRects().length && !s.closest("[hidden]"));
  return {
    sw: el.scrollWidth, iw, sh: el.scrollHeight, ih, outside: out, lang: document.documentElement.lang,
    lh: parseFloat(body.lineHeight) / parseFloat(body.fontSize), fs: parseFloat(getComputedStyle(document.documentElement).fontSize),
    font: document.fonts.check('16px "ExamStdy Devanagari"', "मराठी"), switches: sw.length,
    pressed: sw.length ? (sw[0].querySelector('[aria-pressed="true"]') || {}).textContent : null,
  };
});
// Visible text of an element, joined.
const textOf = (page, sel) => page.evaluate((sel) => { const e = document.querySelector(sel); return e ? e.innerText.replace(/\s+/g, " ").trim() : null; }, sel);
const deva = (s) => /[ऀ-ॿ]/.test(s || "");

// Presses the visible switch's button for that language.
async function pick(page, lang) {
  const ok = await page.evaluate((lang) => {
    const b = [...document.querySelectorAll('.lang-switch [data-lang-set="' + lang + '"]')].find(x => x.getClientRects().length && !x.closest("[hidden]"));
    if (!b) return false;
    b.click();
    return true;
  }, lang);
  if (!ok) throw new Error("no visible switch button for " + lang);
  await sleep(400);
}

async function shot(page, name) {
  fs.mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: path.join(SHOTS, "i18n-" + name + ".png") });
}

// The first pack with a signed-out landing (pack.json landing.five) that isn't paused, and the
// first ready pack for a question screen.
function packsForTest() {
  const ids = fs.readdirSync(path.join(ROOT, "packs")).filter(d => fs.existsSync(path.join(ROOT, "packs", d, "pack.json")));
  const reg = fs.readFileSync(path.join(ROOT, "packs", "registry.js"), "utf8");
  const entry = (id) => { const m = new RegExp('\\{"id":"' + id + '"[^\\n]*\\}').exec(reg); return m ? JSON.parse(m[0]) : null; };
  const landing = ids.find(id => {
    const j = JSON.parse(fs.readFileSync(path.join(ROOT, "packs", id, "pack.json"), "utf8"));
    const e = entry(id);
    return e && !e.paused && e.practice === "ready" && j.landing && Array.isArray(j.landing.five) && j.landing.five.length;
  }) || null;
  // An English pack with practice: paused since 2026-12-08 (scholarship-only site), so its pages run
  // with the test hook's paused: false (as tests/lib.js does), testing the code that comes back with it.
  const ready = ["jee-main", "neet", "jee-adv"].find(id => { const e = entry(id); return e && e.practice === "ready"; }) || null;
  return { landing, ready };
}

async function toggle(browser, exam) {
  const vp = VIEWPORTS[0];
  const { ctx, page, log } = await newPage(browser, vp, { paused: false }, null);
  await page.goto(BASE + exam + "/", { waitUntil: "networkidle0", timeout: 90000 });
  await page.waitForSelector("#pfGuest, #lpFive", { timeout: 30000 });
  const sel = (await page.$("#pfGuestTitle")) ? "#examHome .eh" : "#lpFive";
  const enText = await textOf(page, sel);
  const a = await layoutOf(page);
  check(a.lang === "en" && a.switches >= 1 && a.pressed === "English" && !deva(enText), `${exam}: English by default, with the मराठी / English switch in the top bar (English pressed)`, a);
  await pick(page, "mr");
  const b = await layoutOf(page), mrText = await textOf(page, sel);
  const saved = await page.evaluate(() => localStorage.getItem("examstdy.lang"));
  check(b.lang === "mr" && b.pressed === "मराठी" && deva(mrText) && saved === "mr", `${exam}: मराठी switches the page to Marathi at once and saves the choice (examstdy.lang)`, { lang: b.lang, saved, text: mrText && mrText.slice(0, 120) });
  await page.reload({ waitUntil: "networkidle0" });
  await page.waitForSelector(sel === "#lpFive" ? "#lpFive" : "#pfGuest", { timeout: 30000 });
  await sleep(300);
  const c = await layoutOf(page);
  check(c.lang === "mr" && deva(await textOf(page, sel)), `${exam}: the choice survives a reload`, c.lang);
  await pick(page, "en");
  const back = await textOf(page, sel);
  check((await layoutOf(page)).lang === "en" && back === enText, `${exam}: English brings back exactly the English text`, back === enText ? "" : { before: enText.slice(0, 200), after: back && back.slice(0, 200) });
  check(errorsOf(log).length === 0, `${exam}: no errors in the console`, errorsOf(log));
  await ctx.close();
}

async function packDefault(browser, exam, other) {
  const hook = { packLang: { [exam]: "mr" }, paused: false };
  const { ctx, page, log } = await newPage(browser, VIEWPORTS[0], hook, null);
  await page.goto(BASE + exam + "/", { waitUntil: "networkidle0", timeout: 90000 });
  await page.waitForSelector("#pfGuest, #lpFive", { timeout: 30000 });
  await sleep(300);
  const a = await layoutOf(page);
  const choice = await page.evaluate(() => localStorage.getItem("examstdy.lang"));
  check(a.lang === "mr" && choice === null && deva(await textOf(page, "#examHome")), `${exam} with languages.default "mr": Marathi with no choice saved`, { lang: a.lang, choice });
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await page.waitForSelector("#examPicker:not([hidden])", { timeout: 30000 });
  await sleep(300);
  check((await layoutOf(page)).lang === "en", "the home page (no exam open) stays English");
  await page.goto(BASE + other + "/", { waitUntil: "networkidle0" });
  await page.waitForSelector("#examHome:not([hidden])", { timeout: 30000 });
  await sleep(300);
  check((await layoutOf(page)).lang === "en", `${other} (no default) stays English`);
  check(errorsOf(log).length === 0, "pack default: no errors in the console", errorsOf(log));
  await ctx.close();
}

// Sign-up from an exam's page with the parents' wording, in English then Marathi.
async function parents(browser, exam) {
  for (const lang of ["en", "mr"]) {
    const { ctx, page, log } = await newPage(browser, VIEWPORTS[1], { packParents: [exam], paused: false }, lang);
    await page.goto(BASE + exam + "/", { waitUntil: "networkidle0", timeout: 90000 });
    await page.waitForSelector("#pfGuest, #lpFive", { timeout: 30000 });
    await page.evaluate(() => document.querySelector("[data-guest-act=signup]").click());
    await page.waitForSelector('[data-panel="signup"]:not([hidden])', { timeout: 20000 });
    await sleep(400);
    const p = await page.evaluate(() => {
      const panel = document.querySelector('[data-panel="signup"]');
      const fields = [...panel.querySelectorAll("input, select")].filter(e => e.getClientRects().length).map(e => e.name);
      const words = document.getElementById("authScreen").innerText;
      return { title: panel.querySelector(".auth-title").textContent, fields, words };
    });
    const want = lang === "mr" ? "तुमच्या मुलासाठी सराव" : "Practice for your child";
    check(p.title === want, `parents' wording (${lang}): sign-up reads "${want}"`, p.title);
    // The consent box ("agree": Terms and Privacy notice, 2026-12-13) is a tick, not a question about anyone's age.
    check(p.fields.join() === "agree,email,password", `parents' wording (${lang}): sign-up asks the consent tick, the parent's email and a password (no child name, age or birth year)`, p.fields);
    check(!/\b18\b|adult|प्रौढ|birth|जन्म|वय\b/i.test(p.words), `parents' wording (${lang}): no "18", "adult", age or birth-year words on the sign-in screen`, (p.words.match(/.{0,30}(\b18\b|adult|प्रौढ|birth|जन्म|वय\b).{0,30}/i) || [])[0]);
    check(errorsOf(log).length === 0, `parents' wording (${lang}): no errors in the console`, errorsOf(log));
    await shot(page, "parent-signup-" + lang + "-390");
    await ctx.close();
  }
}

// Marathi at both sizes: the landing, sign-up and a question.
async function screens(browser, landing, ready) {
  for (const vp of VIEWPORTS) {
    const tag = vp.w + "x" + vp.h;
    // The signed-out landing (one screen) and sign-up.
    if (landing) {
      const { ctx, page, log } = await newPage(browser, vp, {}, "mr");
      await page.goto(BASE + landing + "/", { waitUntil: "networkidle0", timeout: 90000 });
      await page.waitForSelector("#lpCard", { timeout: 30000 });
      await sleep(500);
      const m = await layoutOf(page);
      check(m.lang === "mr" && m.sw <= m.iw && m.sh <= m.ih && m.outside.length === 0, `landing ${tag} in Marathi: one screen, nothing sideways, the slim bar's buttons inside`, m);
      check(await page.evaluate(() => /[ऀ-ॿ]/.test(document.getElementById("lpTop").innerText)), `landing ${tag}: the slim bar is in Marathi`);
      await shot(page, "landing-mr-" + vp.w);
      await page.evaluate(() => { const o = document.querySelector("#lpCard [data-lp-opt]"); o.click(); });
      await sleep(500);
      const a = await layoutOf(page);
      check(a.sw <= a.iw && a.sh <= a.ih && a.outside.length === 0 && deva(await textOf(page, "#lpResult")), `landing ${tag}: answered, still one screen, the verdict in Marathi`, { a, verdict: await textOf(page, "#lpResult") });
      await shot(page, "landing-answered-mr-" + vp.w);
      // The question follows the page's language (tester B3, 2026-12-07): its reviewed Marathi in
      // Marathi (lang="mr" on the stem), the English in English; the same number of options.
      const content = () => page.evaluate(() => ({ stem: (document.querySelector("#lpCard .lp-stem") || {}).textContent || "", lang: (document.querySelector("#lpCard .lp-stem") || { getAttribute() {} }).getAttribute("lang"), opts: document.querySelectorAll("#lpCard .lp-opt-text").length }));
      const inMr = await content();
      await pick(page, "en");
      const inEn = await content();
      const mrShown = inMr.lang === "mr" ? deva(inMr.stem) : inMr.stem === inEn.stem;   // a question with no reviewed Marathi stays in English
      check(mrShown && !/[\u0900-\u097F]/.test(inEn.stem) && inMr.opts === inEn.opts && inMr.opts > 0 && (await layoutOf(page)).lang === "en",
        `landing ${tag}: the question reads in Marathi in Marathi and in English in English, the same options`, { inMr: { lang: inMr.lang, stem: inMr.stem.slice(0, 80) }, inEn: inEn.stem.slice(0, 80) });
      await pick(page, "mr");
      await page.evaluate(() => document.querySelector("#lpTop [data-guest-act=signup]").click());
      await page.waitForSelector('[data-panel="signup"]:not([hidden])', { timeout: 20000 });
      await sleep(500);
      const s = await layoutOf(page);
      check(s.lang === "mr" && s.sw <= s.iw && s.outside.length === 0 && deva(await textOf(page, '[data-panel="signup"]')), `sign-up ${tag} in Marathi: nothing sideways, the switch and buttons inside`, s);
      check(s.font, `sign-up ${tag}: the Devanagari font (ExamStdy Devanagari) is loaded`, s.font);
      check(s.lh >= 1.6, `sign-up ${tag}: body line height ${s.lh.toFixed(2)} leaves room for the matras (>= 1.6)`, s.lh);
      // The scholarship exams use their larger type everywhere (19px, owner's large fonts).
      const want = /^msse-/.test(landing) ? 19 : vp.w >= 1024 ? 18 : 19;
      check(Math.round(s.fs) === want, `sign-up ${tag}: the Marathi base size is ${want}px`, s.fs);
      await shot(page, "signup-mr-" + vp.w);
      const fontReq = log.responses.filter(r => /noto-sans-devanagari-\d+\.woff2/.test(r.url));
      check(fontReq.length > 0 && fontReq.every(r => r.status === 200 && r.url.startsWith(BASE)), `${tag}: the font comes from our own host`, fontReq.map(r => r.status + " " + r.url));
      check(errorsOf(log).length === 0, `landing and sign-up ${tag}: no errors in the console`, errorsOf(log));
      await ctx.close();
    } else info("no signed-out landing pack that isn't paused: the landing checks are skipped");

    // A question, signed in.
    if (ready) {
      const { browser: b2 } = { browser };
      const ctx = await b2.createBrowserContext();
      const page = await ctx.newPage();
      const log = L.instrument(page);
      await page.evaluateOnNewDocument(() => {
        window.SATPREP_TEST_HOOK = { backend: "mock", autologin: "grade9", paused: false, track: { sink: () => {} } };
        try { localStorage.setItem("examstdy.lang", "mr"); } catch (_) {}
      });
      if (vp.phone) await page.setUserAgent(IOS);
      await page.setViewport({ width: vp.w, height: vp.h, isMobile: !!vp.phone, hasTouch: !!vp.phone });
      await page.goto(BASE + ready + "/", { waitUntil: "networkidle0", timeout: 90000 });
      await page.waitForSelector("#ehPractice:not([hidden]) [data-pf-auto]", { timeout: 30000 });
      await sleep(300);
      const h = await layoutOf(page);
      check(h.lang === "mr" && h.sw <= h.iw && h.outside.length === 0, `${ready} home ${tag} in Marathi: nothing sideways`, h);
      await shot(page, "exam-home-mr-" + vp.w);
      await page.evaluate(() => document.querySelector("[data-pf-auto]").click());
      await L.waitScreen(page, "pfQuiz");
      await sleep(400);
      const q = await layoutOf(page);
      const words = await page.evaluate(() => ["#pfSubmit", "#pfProgressText", "#pfBack", ".pbar [data-pbar=dash]", "#pfStrike"].map(s => { const e = document.querySelector(s); return e ? e.innerText.trim() : ""; }));
      check(q.sw <= q.iw && q.outside.length === 0, `question ${tag} in Marathi: nothing sideways, the bar's buttons inside`, q);
      check(words.every(deva), `question ${tag}: Submit, the progress, Back, the bar and the tools read in Marathi`, words);
      const stem = await page.evaluate(() => { const st = RUNNER.state(); return { shown: document.getElementById("pfQText").textContent, raw: st.questions[st.index].question }; });
      check(!deva(stem.shown) || deva(stem.raw), `question ${tag}: the question's text is left as written`, stem.shown.slice(0, 80));
      await shot(page, "question-mr-" + vp.w);
      // Answer it: the verdict in Marathi.
      await page.evaluate(() => { const o = document.querySelector("#pfOptions .option"); if (o) o.click(); else { const i = document.querySelector("#pfOptions input"); i.value = "1"; i.dispatchEvent(new Event("input", { bubbles: true })); } });
      await page.waitForFunction(() => !document.getElementById("pfSubmit").disabled, { timeout: 10000 });
      await page.evaluate(() => document.getElementById("pfSubmit").click());
      await page.waitForFunction(() => !document.getElementById("pfFeedback").hidden, { timeout: 10000 });
      const f = await layoutOf(page);
      check(f.sw <= f.iw && deva(await textOf(page, "#pfFeedbackTitle")) && deva(await textOf(page, "#pfNext")), `question ${tag} answered: the verdict and Next in Marathi, nothing sideways`, { f, title: await textOf(page, "#pfFeedbackTitle") });
      await shot(page, "feedback-mr-" + vp.w);
      check(errorsOf(log).length === 0, `${ready} practice ${tag}: no errors in the console`, errorsOf(log));
      await ctx.close();
    }
  }
}

(async () => {
  tables();
  const { landing, ready } = packsForTest();
  info("landing pack: " + (landing || "none") + "; question pack: " + (ready || "none"));
  const PUB = RS.build();
  const { server } = await RS.start({ port: PORT, dir: PUB });
  const { browser } = await L.launch({ autologin: false, exam: null });
  try {
    if (ready) {
      await toggle(browser, "neet");
      await packDefault(browser, ready, ready === "neet" ? "jee-main" : "neet");
      await parents(browser, ready);
    }
    await screens(browser, landing, ready);
  } finally {
    await browser.close();
    server.close();
  }
  info("screenshots: " + SHOTS + "/i18n-*.png");
  process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
