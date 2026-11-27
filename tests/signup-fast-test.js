#!/usr/bin/env node
/*
 * From a Meta ad to a finished sign-up (release 2026-11-27, owner: "Yes go
 * ahead"). On a Render-like build (tests/route-server.js, SIGNUP_FAST_PORT,
 * default 5643) with the in-browser mock backend; nothing but 127.0.0.1 is
 * requested and no real account is made (test emails @example.com only).
 *
 *   inapp      in Instagram's Android browser and Facebook's iPhone browser:
 *              no Google button on sign-up or sign-in (ours or Google's) and
 *              nothing from accounts.google.com; the helper (Android: an
 *              intent:// link to this address in Chrome, ?q= and utm kept;
 *              iPhone: tap ••• then "Open in external browser"); in desktop
 *              Chrome, Google's button and no helper
 *   onescreen  /upsc-pre/?q=hs8k43xuyy at 360 wide in Instagram's browser:
 *              the question first; tap = answer; Sign up free opens ONE panel
 *              (email, password, typed birth year with no default, country
 *              India, no grade, one button, the short legal line and the
 *              privacy link); the taps to "check your email" counted (6); no
 *              horizontal scroll at 360; desktop at 1280 too; no 18+ or
 *              downplaying copy; a typed year keeps digits only
 *   grade      the grade field only for the SAT and PSAT
 *   minors     on the one screen, functionally as before: India 15 the parent
 *              route (one line, then the parent's sign-up), India 11 no
 *              account, outside India the region panel; nothing reaches the
 *              server (no account, no email) and what was typed is cleared
 *   track      the bare counts qlink_answered, signup_opened, signup_submitted
 *              (no session id, nothing stored), once each; none for an
 *              under-18 year; preview never counts
 *   elsewhere  tap C, sign up, open the confirmation link in "another
 *              browser" (a new tab without this tab's intent or its local
 *              copy): the link carries ?q=&qa=2 and opens the question
 *              answered (C wrong, D right) with the explanation; the email
 *              link page (/auth/confirm/) keeps them too
 *   waiting    the in-app tab still on "Check your email" notices the
 *              sign-in made in another tab and opens the question answered;
 *              "Confirmed in another browser? Tap here to continue" with no
 *              session here shows sign-in with the email filled in
 *   google     (compliance F1) on the one screen, Google (our button, and
 *              Google's own through its callback) runs the same birth-year and
 *              country checks first: no year, the field error; under 18 the
 *              parent route or no account, outside India the region panel,
 *              and Google's credential never goes on (no Google step, no
 *              signInWithIdToken, no account, no email); an adult in India
 *              goes on to Google
 *   keysource  (compliance F3) the payload says whose key it is; a solved or
 *              provisional key's question says so under the result, as
 *              practice does; an official key's says nothing more
 *   downloads  "Download my data" lands in the browser's temp download
 *              folder (tests/lib.js guardDownloads), never in ~/Downloads,
 *              in a second browser context too; the folder goes at close
 *   node tests/signup-fast-test.js [scenario...]
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const L = require("./lib");
const RS = require("./route-server");
const { check, info, sleep } = L;
const PORT = Number(process.env.SIGNUP_FAST_PORT || 5643);
const BASE = "http://127.0.0.1:" + PORT + "/";
const Y = new Date().getFullYear();
const PASS = "fast-pass-12";
const QID = "hs8k43xuyy", LINK = "upsc-pre/?q=" + QID + "&utm_source=fb&utm_campaign=upsc-pyq&utm_content=dynasties";
const UA = {
  igAndroid: "Mozilla/5.0 (Linux; Android 13; Redmi Note 12 Build/TKQ1.221114.001; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0.6723.107 Mobile Safari/537.36 Instagram 356.0.0.41.101 Android (33/13; 440dpi; 1080x2400; Xiaomi; Redmi Note 12; tapas; qcom; en_IN; 654321)",
  fbIos: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/490.0.0.35.109;FBBV/663283962;FBDV/iPhone15,2;FBMD/iPhone;FBSN/iOS;FBSV/18.1;FBSS/3;FBID/phone;FBLC/en_GB;FBOP/5;FBRV/0]",
};
const PHONE = { width: 360, height: 740 };
const BAD_WORDS = /18\+|\b18 (and|or) (over|older)\b|adults? only|for adults|early practice|so far|coming soon|more (are )?being added|not covered|limited coverage|\beasy\b/i;

const waitPanel = (page, name, timeout = 20000) => page.waitForFunction((n) => {
  const auth = document.getElementById("authScreen");
  if (!auth) return false;
  if (n === "app") return auth.hidden && !document.getElementById("appMain").hidden && !!self.WORKSPACE;
  const p = document.querySelector(`#authScreen [data-panel="${n}"]`);
  return !auth.hidden && p && !p.hidden;
}, { timeout }, name).then(() => true).catch(() => false);
const fill = async (page, panel, values) => {
  for (const [name, v] of Object.entries(values)) {
    await page.$eval(`[data-panel="${panel}"] [name="${name}"]`, (el, val) => {
      el.value = val;
      el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    }, String(v));
  }
};
const submit = (page, panel) => page.click(`[data-panel="${panel}"] button[type=submit]`);
const errs = (log) => log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|mock email|ERR_FAILED|net::|404/.test(c)));
const outbox = (page) => page.evaluate(() => SATPREP_ACCOUNT.backend.outbox()).catch(() => []);

// A page with the mock backend, the first-visit flow, a tracking sink (events in window.__ev) and, optionally, a user agent.
async function newPage(ctx, { viewport, ua, hook } = {}) {
  const page = await ctx.newPage();
  const log = L.instrument(page);
  log.blocked = [];
  await page.setRequestInterception(true);
  page.on("request", r => {
    const u = new URL(r.url());
    if (u.hostname !== "127.0.0.1" && !/^(data|blob):/.test(u.protocol)) { log.blocked.push(r.url()); return r.abort(); }
    r.continue();
  });
  if (ua) await page.setUserAgent(ua);
  await page.evaluateOnNewDocument((h) => {
    window.SATPREP_TEST_HOOK = Object.assign({ backend: "mock", features: { firstVisit: true } }, h || {});
    window.SATPREP_TEST_HOOK.track = { sink: (e) => { (window.__ev = window.__ev || []).push(e); } };
  }, hook || null);
  await page.setViewport(viewport || { width: 1280, height: 900 });
  return { page, log };
}
async function landed(page, link) {
  await page.goto(BASE + (link || LINK), { waitUntil: "networkidle0" });
  return page.waitForSelector("#qlCard", { timeout: 30000 }).then(() => true).catch(() => false);
}
const panelLook = (page, name) => page.evaluate((n) => {
  const p = document.querySelector(`#authScreen [data-panel="${n}"]`);
  const vis = (el) => !!el && !el.closest("[hidden]") && el.getClientRects().length > 0;
  const a = p.querySelector("[data-inapp-android]");
  return {
    google: [...p.querySelectorAll('[data-act="google"], [data-gis]')].some(vis),
    or: [...p.querySelectorAll(".auth-or")].some(vis),
    help: vis(p.querySelector("[data-inapp-help]")), helpText: vis(p.querySelector("[data-inapp-help]")) ? p.querySelector("[data-inapp-help]").innerText : "",
    android: vis(a) ? a.getAttribute("href") : null, ios: vis(p.querySelector("[data-inapp-ios]")),
    gis: !!document.querySelector('script[src*="accounts.google.com"]'),
  };
}, name);

const scenarios = {};

scenarios.inapp = async (browser) => {
  // Instagram on Android, at 360.
  {
    const ctx = await browser.createBrowserContext();
    const { page, log } = await newPage(ctx, { viewport: PHONE, ua: UA.igAndroid });
    check(await landed(page), "inapp (Instagram, Android): the question link draws");
    await page.click('#qlSignup [data-guest-act="signup"]');
    check(await waitPanel(page, "signup"), "inapp (Instagram, Android): Sign up free opens the sign-up screen");
    const s = await panelLook(page, "signup");
    check(!s.google && !s.or && !s.gis, "inapp (Instagram, Android): no Google button (ours or Google's), no 'or' line, no Google script", s);
    const want = "intent://127.0.0.1:" + PORT + "/" + LINK + "#Intent;scheme=http;package=com.android.chrome;S.browser_fallback_url=" + encodeURIComponent(BASE + LINK) + ";end";
    check(s.help && /Use Google\?/.test(s.helpText) && /Open in Chrome/.test(s.helpText) && s.android === want && !s.ios,
      "inapp (Instagram, Android): 'Use Google? Open in Chrome', an intent:// link to the same address in Chrome (?q= and utm kept)", s);
    await page.click('[data-panel="signup"] [data-go="signin"]');
    check(await waitPanel(page, "signin"), "inapp: the sign-in panel");
    const si = await panelLook(page, "signin");
    check(!si.google && si.help && si.android === want, "inapp (Instagram, Android): sign-in has no Google button either, and the same helper", si);
    check(log.blocked.length === 0 && !log.requests.some(u => /accounts\.google\.com/.test(u)), "inapp: nothing requested from Google or outside 127.0.0.1", log.blocked.slice(0, 3));
    check(errs(log).length === 0, "inapp (Android): no page errors", errs(log).slice(0, 3));
    await ctx.close();
  }
  // Facebook on an iPhone.
  {
    const ctx = await browser.createBrowserContext();
    const { page, log } = await newPage(ctx, { viewport: { width: 390, height: 844 }, ua: UA.fbIos });
    check(await landed(page), "inapp (Facebook, iPhone): the question link draws");
    await page.click('#qlSignup [data-guest-act="signup"]');
    await waitPanel(page, "signup");
    const s = await panelLook(page, "signup");
    check(!s.google && s.help && s.ios && !s.android && /•••/.test(s.helpText) && /Open in external browser/.test(s.helpText),
      "inapp (Facebook, iPhone): no Google button; 'Tap ••• at the top, then Open in external browser'", s);
    check(errs(log).length === 0, "inapp (iPhone): no page errors", errs(log).slice(0, 3));
    await ctx.close();
  }
  // Desktop Chrome: Google stays, no helper.
  {
    const ctx = await browser.createBrowserContext();
    const { page } = await newPage(ctx);
    check(await landed(page), "desktop: the question link draws");
    await page.click('#qlSignup [data-guest-act="signup"]');
    await waitPanel(page, "signup");
    const s = await panelLook(page, "signup");
    check(s.google && s.or && !s.help, "desktop Chrome: the Google button and 'or with email' show; no in-app helper", s);
    await ctx.close();
  }
};

// The one screen, its fields and copy; the taps from the link to "check your email".
const signupLook = (page) => page.evaluate((bad) => {
  const p = document.querySelector('#authScreen [data-panel="signup"]');
  const vis = (el) => !!el && !el.closest("[hidden]") && el.getClientRects().length > 0;
  const fields = [...p.querySelectorAll("input, select")].filter(vis).map(el => ({ name: el.name, tag: el.tagName, type: el.type, value: el.value, mode: el.inputMode || "", ph: el.placeholder || "" }));
  const fine = p.querySelector(".auth-fine");
  return {
    fields, buttons: [...p.querySelectorAll('button[type="submit"]')].filter(vis).map(b => b.textContent.trim()),
    grade: vis(p.querySelector('[name="grade"]')), agePanel: !!document.querySelector('[data-panel="age"]'),
    fine: fine ? fine.innerText : "", privacy: fine && fine.querySelector('a[href="privacy.html"]') ? true : false,
    text: document.getElementById("authScreen").innerText, bad: bad ? new RegExp(bad, "i").exec(document.getElementById("authScreen").innerText) : null,
    scroll: document.documentElement.scrollWidth <= innerWidth,
    title: (p.querySelector(".auth-title") || {}).textContent,
  };
}, BAD_WORDS.source);

scenarios.onescreen = async (browser) => {
  for (const [tag, vp, ua] of [["360 Instagram", PHONE, UA.igAndroid], ["1280 desktop", { width: 1280, height: 900 }, null]]) {
    const ctx = await browser.createBrowserContext();
    const { page, log } = await newPage(ctx, { viewport: vp, ua });
    let taps = 0;
    const tap = async (sel) => { taps++; await page.click(sel); };
    check(await landed(page), `${tag}: lands on the question`);
    const top = await page.evaluate(() => ({ card: Math.round(document.getElementById("qlCard").getBoundingClientRect().top), title: Math.round(document.getElementById("ehTitle").getBoundingClientRect().top) }));
    check(top.card < top.title && top.card < 200, `${tag}: the question card is the first thing on the page`, top);
    await tap('#qlCard [data-ql-opt="3"]');
    const r = await page.evaluate(() => ({ result: document.getElementById("qlPicked").textContent, right: [...document.querySelectorAll("#qlCard .ql-opt.is-right")].length }));
    check(/^Correct: D is the answer\.$/.test(r.result) && r.right === 1, `${tag}: tapping D answers it (right)`, r);
    await sleep(500);
    const su = await page.evaluate(() => { const b = document.querySelector('#qlSignup [data-guest-act="signup"]').getBoundingClientRect(); return { top: b.top, bottom: b.bottom, h: innerHeight }; });
    check(su.bottom <= su.h && su.top >= 0, `${tag}: the Sign up free button is on screen after answering`, su);
    await tap('#qlSignup [data-guest-act="signup"]');
    check(await waitPanel(page, "signup"), `${tag}: one tap to the sign-up screen`);
    const s = await signupLook(page);
    const names = s.fields.map(f => f.name).join();
    const by = s.fields.find(f => f.name === "birthYear") || {};
    const co = s.fields.find(f => f.name === "country") || {};
    check(names === "email,password,birthYear,country" && !s.grade && !s.agePanel, `${tag}: ONE screen: email, password, birth year, country (no grade for UPSC, no age panel)`, names);
    check(by.tag === "INPUT" && by.value === "" && by.mode === "numeric" && by.ph === "YYYY", `${tag}: the birth year is typed, with no default and a number pad`, by);
    check(co.value === "IN", `${tag}: the country starts at India`, co.value);
    check(s.buttons.length === 1 && s.buttons[0] === "Create free account", `${tag}: one primary button`, s.buttons);
    check(/law requires/.test(s.fine) && s.privacy && s.fine.split(/\n/).filter(Boolean).length <= 2, `${tag}: one short legal line and the privacy link`, s.fine);
    check(!s.bad && !/13 to 17/.test(s.text), `${tag}: no 18+, adults-only, easy or downplaying copy, no age before the birth year is asked`, s.bad && s.bad[0]);
    check(s.scroll, `${tag}: no horizontal scroll`);
    // Typing: three fields (a tap each), then the button.
    for (const n of ["email", "password", "birthYear"]) { taps++; await page.click(`[data-panel="signup"] [name="${n}"]`); }
    await page.type('[data-panel="signup"] [name="email"]', "fast-" + tag.slice(0, 3) + "@example.com");
    await page.type('[data-panel="signup"] [name="password"]', PASS);
    await page.type('[data-panel="signup"] [name="birthYear"]', "1y9 9-8x");
    check(await page.$eval('[data-panel="signup"] [name="birthYear"]', el => el.value) === "1998", `${tag}: the typed birth year keeps four digits only`);
    await tap('[data-panel="signup"] button[type=submit]');
    check(await waitPanel(page, "check-email"), `${tag}: "Check your email"`);
    check(taps === 6, `${tag}: ${taps} taps from the question link to "check your email" (was 8, 10 with the grade)`, taps);
    info(`${tag}: taps from landing to "check your email": ${taps}`);
    const m = (await outbox(page)).find(x => /Confirm your/.test(x.subject));
    check(!!m && /[?&]q=hs8k43xuyy/.test(m.links[0].url) && /[?&]qa=3/.test(m.links[0].url), `${tag}: the confirmation link carries the question and the choice back`, m && m.links[0].url);
    check(errs(log).length === 0 && log.blocked.length === 0, `${tag}: no page errors, nothing outside 127.0.0.1`, errs(log).concat(log.blocked).slice(0, 3));
    await ctx.close();
  }
};

scenarios.grade = async (browser) => {
  const ctx = await browser.createBrowserContext();
  const { page } = await newPage(ctx);
  // The SAT and PSAT: a sign-up from SAT's offer (the root, SAT chosen).
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await page.waitForFunction(() => !!self.WORKSPACE, { timeout: 30000 });
  await page.evaluate(() => WORKSPACE.choose ? WORKSPACE.choose("sat") : null).catch(() => {});
  await page.evaluate(() => EXAMSTDY_INTENT.save({ kind: "exam", id: "sat" }));
  await page.evaluate(() => SATPREP_GUEST.signUp());
  await waitPanel(page, "signup");
  check((await signupLook(page)).grade, "grade: shows for the SAT and PSAT");
  await page.evaluate(() => { EXAMSTDY_INTENT.save({ kind: "exam", id: "neet" }); });
  await page.click('[data-panel="signup"] [data-go="signin"]');
  await page.evaluate(() => SATPREP_GUEST.signUp());
  await waitPanel(page, "signup");
  check(!(await signupLook(page)).grade, "grade: hidden for NEET (every exam but the SAT and PSAT)");
  await ctx.close();
};

scenarios.minors = async (browser) => {
  const cases = [
    ["India, 15", Y - 15, "IN", "parent-needed"],
    ["India, 11", Y - 11, "IN", "adult-only"],
    ["India, 13 this year", Y - 13, "IN", "parent-needed"],
    ["United States, 30", Y - 30, "US", "region"],
    ["United Kingdom, 15", Y - 15, "GB", "region"],
  ];
  for (const [why, year, country, want] of cases) {
    const ctx = await browser.createBrowserContext();
    const { page, log } = await newPage(ctx, { viewport: PHONE, ua: UA.igAndroid });
    await landed(page);
    await page.click('#qlCard [data-ql-opt="0"]');
    await page.click('#qlSignup [data-guest-act="signup"]');
    await waitPanel(page, "signup");
    await fill(page, "signup", { email: "minor-" + year + "@example.com", password: PASS, birthYear: year, country });
    await submit(page, "signup");
    // A time zone outside India asks once (countryLooksWrong); the second press goes on.
    if (!(await waitPanel(page, want, 1500))) await submit(page, "signup");
    const ok = await waitPanel(page, want, 8000);
    const box = await outbox(page);
    // The mock server's accounts (IndexedDB "satprep-mock", as tests/adults-first-test.js reads it).
    const users = await page.evaluate(() => new Promise((res) => {
      const r = indexedDB.open("satprep-mock", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("kv");
      r.onsuccess = () => { const t = r.result.transaction("kv", "readonly").objectStore("kv").get("db"); t.onsuccess = () => res(Object.keys((t.result || {}).users || {}).length); t.onerror = () => res(-1); };
      r.onerror = () => res(-1);
    }));
    const typed = await page.evaluate(() => { const f = document.querySelector('[data-panel="signup"]'); return [f.elements.email.value, f.elements.password.value, f.elements.birthYear.value]; });
    check(ok, `minors (${why}): the ${want} panel, as before`, await page.evaluate(() => ([...document.querySelectorAll("#authScreen [data-panel]")].find(p => !p.hidden) || {}).dataset));
    check(box.length === 0 && users === 0 && typed.every(v => v === ""), `minors (${why}): nothing reached the server (no account, no email) and the typed email, password and year are cleared`, { mails: box.length, users, typed });
    if (want === "parent-needed") {
      const t = await page.evaluate(() => document.querySelector('[data-panel="parent-needed"]').innerText);
      check(/aged 13 to 17/.test(t) && /cleared the email you typed and never keep a student's email or phone/.test(t) && !/never ask/.test(t) && t.split("\n").filter(x => x.trim()).length <= 5 && !BAD.test(t), `minors (${why}): one short line, the parent button and the privacy link`, t);
      await page.click('[data-panel="parent-needed"] [data-go="parent-signup"]');
      check(await waitPanel(page, "parent-signup"), `minors (${why}): "I'm the parent or guardian" leads to the parent's sign-up`);
    }
    const ev = await page.evaluate(() => (window.__ev || []).map(e => e.type));
    check(!ev.includes("signup_submitted") || why.startsWith("United States"), `minors (${why}): no signup_submitted count for an under-18 year`, ev);
    check(errs(log).length === 0, `minors (${why}): no page errors`, errs(log).slice(0, 3));
    await ctx.close();
  }
};
const BAD = BAD_WORDS;

scenarios.track = async (browser) => {
  const ctx = await browser.createBrowserContext();
  const { page } = await newPage(ctx, { viewport: PHONE, ua: UA.igAndroid });
  await landed(page);
  await page.click('#qlCard [data-ql-opt="1"]');
  await page.click('#qlSignup [data-guest-act="signup"]');
  await waitPanel(page, "signup");
  await page.click('[data-panel="signup"] [data-go="signin"]');
  await page.evaluate(() => SATPREP_GUEST.signUp());
  await waitPanel(page, "signup");
  await submit(page, "signup");   // empty: a press, an error
  await submit(page, "signup");
  await sleep(300);
  const r = await page.evaluate(() => ({ ev: (window.__ev || []).filter(e => ["qlink_answered", "signup_opened", "signup_submitted"].includes(e.type)),
    tab: sessionStorage.getItem("examstdy.tab"), visited: localStorage.getItem("examstdy.visited"), types: TRACK.TYPES ? [...TRACK.BARE] : [] }));
  const by = (t) => r.ev.filter(e => e.type === t);
  check(by("qlink_answered").length === 1 && by("signup_opened").length === 1 && by("signup_submitted").length === 1, "track: qlink_answered, signup_opened (opened twice) and signup_submitted (pressed twice) each counted once per page load", r.ev.map(e => e.type));
  check(r.ev.every(e => !("session" in e) && !("lang" in e) && !("returning" in e) && !("own" in e) && !("value" in e)) && r.ev.every(e => e.path === "/upsc-pre/" && e.exam === "upsc-pre" && !!e.device && e.country === "IN"),
    "track: they are bare counts (path, exam, device, country; no session id, language, returning, own or value)", r.ev);
  check(r.tab === null && r.visited === null, "track: nothing written to the browser's storage for them", r);
  check(["qlink_answered", "signup_opened", "signup_submitted"].every(t => r.types.includes(t)), "track: TRACK.BARE lists the three", r.types);
  await ctx.close();
  // Preview never counts (core/preview.js): the track rules block it.
  const p2 = await browser.newPage();
  await p2.goto(BASE + "privacy.html", { waitUntil: "load" });
  await p2.addScriptTag({ url: BASE + "track.js" });
  const blocked = await p2.evaluate(() => { window.EXAMSTDY_PREVIEW = Object.assign(() => true, { pending: () => false }); window.SATPREP_TEST_HOOK = { track: { sink: () => { window.__sent = (window.__sent || 0) + 1; } } };
    return { why: TRACK.blocked(), sent: [TRACK.event("signup_opened"), TRACK.once("qlink_answered"), TRACK.event("signup_submitted")], n: window.__sent || 0 }; });
  check(blocked.why === "preview" && blocked.sent.every(x => x === false) && blocked.n === 0, "track: in preview mode none of the new steps is sent", blocked);
  await p2.close();
};

// Signs up from the question link with choice c; returns the confirmation link.
async function signUpFromLink(page, email, c) {
  await landed(page);
  await page.click(`#qlCard [data-ql-opt="${c}"]`);
  await page.click('#qlSignup [data-guest-act="signup"]');
  await waitPanel(page, "signup");
  await fill(page, "signup", { email, password: PASS, birthYear: Y - 24, country: "IN" });
  await submit(page, "signup");
  if (!(await waitPanel(page, "check-email", 2000))) await submit(page, "signup");
  check(await waitPanel(page, "check-email"), `${email}: "Check your email"`);
  let m = null;
  for (let i = 0; i < 40 && !m; i++) { m = (await outbox(page)).find(x => x.to === email && /Confirm your/.test(x.subject)); if (!m) await sleep(150); }
  return m ? m.links[0].url : null;
}
const quiz = (page) => page.evaluate(() => {
  const s = window.RUNNER && RUNNER.state();
  const fb = document.getElementById("pfFeedback");
  return { link: !!(s && s.spec.link), ids: s ? s.questions.map(q => q._id) : [],
    opts: [...document.querySelectorAll("#pfOptions .option")].map(b => (b.classList.contains("correct") ? "right" : b.classList.contains("wrong") ? "wrong" : "")),
    feedback: fb && !fb.hidden ? fb.innerText : "", path: location.pathname + location.search };
});
const answered = (page) => page.waitForFunction(() => window.RUNNER && RUNNER.state() && RUNNER.state().spec.link && !document.getElementById("pfFeedback").hidden, { timeout: 30000 }).then(() => true).catch(() => false);

scenarios.elsewhere = async (browser) => {
  for (const format of ["mocklink", "confirm"]) {
    const ctx = await browser.createBrowserContext();
    const hook = format === "confirm" ? { authLinks: "confirm" } : null;
    const { page } = await newPage(ctx, { viewport: PHONE, ua: UA.igAndroid, hook });
    const email = "elsewhere-" + format + "@example.com";
    const url = await signUpFromLink(page, email, 2);
    check(!!url && /upsc-pre\/\?/.test(url) && /[?&]q=hs8k43xuyy(&|$)/.test(url) && /[?&]qa=2(&|$)/.test(url) && (format === "mocklink" || /utm_source=fb/.test(url)), `elsewhere (${format}): the confirmation link comes back to /upsc-pre/ with ?q= and qa=2${format === "confirm" ? " and the ad tags" : ""}`, url);
    // "Another browser": a new tab with neither this tab's intent nor the local copy tied to the email.
    const { page: p2, log } = await newPage(ctx, { viewport: PHONE, hook });
    await p2.goto(BASE + "privacy.html", { waitUntil: "load" });
    await p2.evaluate(() => { localStorage.removeItem("examstdy.intent"); sessionStorage.removeItem("examstdy.intent"); });
    await p2.goto(url, { waitUntil: "load" });
    if (format === "confirm") {
      await p2.waitForFunction(() => document.body.dataset.authConfirm === "ready", { timeout: 20000 });
      await p2.click("#acGo");
    }
    check(await waitPanel(p2, "app", 30000), `elsewhere (${format}): signed in in the other browser`);
    check(await answered(p2), `elsewhere (${format}): the question opens answered`);
    const q = await quiz(p2);
    check(q.link && q.ids[0] === "gs:" + QID && q.opts[2] === "wrong" && q.opts[3] === "right" && q.opts.filter(Boolean).length === 2, `elsewhere (${format}): their choice C marked wrong, D (the key) right`, q.opts);
    check(q.feedback.length > 40 && /Not quite/.test(q.feedback) && !/[?&]q(a)?=/.test(q.path), `elsewhere (${format}): with the explanation; ?q= and ?qa= leave the address`, { feedback: q.feedback.slice(0, 120), path: q.path });
    check(errs(log).length === 0, `elsewhere (${format}): no page errors`, errs(log).slice(0, 3));
    await ctx.close();
  }
};

scenarios.waiting = async (browser) => {
  // The in-app tab notices a sign-in made in another tab of the same browser.
  {
    const ctx = await browser.createBrowserContext();
    const { page, log } = await newPage(ctx, { viewport: PHONE, ua: UA.igAndroid });
    const url = await signUpFromLink(page, "waiting-tab@example.com", 0);
    const btn = await page.evaluate(() => { const b = document.querySelector('[data-panel="check-email"] [data-act="confirmed-elsewhere"]'); return b && b.getClientRects().length ? b.textContent.trim() : null; });
    check(btn === "Confirmed in another browser? Tap here to continue", "waiting: \"Check your email\" offers 'Confirmed in another browser? Tap here to continue'", btn);
    const { page: p2 } = await newPage(ctx, { viewport: PHONE });
    await p2.goto(url, { waitUntil: "load" });
    check(await waitPanel(p2, "app", 30000), "waiting: confirmed in another tab");
    await page.bringToFront();
    check(await waitPanel(page, "app", 15000), "waiting: the waiting tab signs in by itself (it noticed the session)");
    check(await answered(page), "waiting: and opens the question answered");
    const q = await quiz(page);
    check(q.opts[0] === "wrong" && q.opts[3] === "right", "waiting: their choice A wrong, D right", q.opts);
    check(errs(log).length === 0, "waiting: no page errors", errs(log).slice(0, 3));
    await ctx.close();
  }
  // No session in this browser: the button shows sign-in with the email filled in; signing in there opens the question.
  {
    const ctx = await browser.createBrowserContext();
    const { page, log } = await newPage(ctx, { viewport: PHONE, ua: UA.igAndroid });
    const url = await signUpFromLink(page, "waiting-button@example.com", 1);
    await page.click('[data-panel="check-email"] [data-act="confirmed-elsewhere"]');
    check(await waitPanel(page, "signin"), "waiting (button, no session here): the sign-in panel");
    const s = await page.evaluate(() => { const f = document.querySelector('[data-panel="signin"]'); return { email: f.elements.email.value, note: f.querySelector("[data-note]").textContent }; });
    check(s.email === "waiting-button@example.com" && /Email confirmed\? Sign in here/.test(s.note), "waiting (button): the email is filled in and the note says to sign in here", s);
    // The email confirmed elsewhere (another browser): its account is confirmed in the mock, with no session in this tab.
    await page.evaluate(async (u) => { const t = new URL(u).searchParams.get("token"); await SATPREP_ACCOUNT.backend.handleAuthLink("verify", t); await SATPREP_ACCOUNT.backend.signOut(); }, url);
    await fill(page, "signin", { password: PASS });
    await submit(page, "signin");
    check(await waitPanel(page, "app", 30000), "waiting (button): signed in here");
    check(await answered(page), "waiting (button): the question opens answered (this tab's intent)");
    const q = await quiz(page);
    check(q.opts[1] === "wrong" && q.opts[3] === "right", "waiting (button): their choice B wrong, D right", q.opts);
    check(errs(log).filter(e => !/invalid|expired/i.test(e)).length === 0, "waiting (button): no page errors", errs(log).slice(0, 3));
    await ctx.close();
  }
};

const mockUsers = (page) => page.evaluate(() => new Promise((res) => {
  const r = indexedDB.open("satprep-mock", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("kv");
  r.onsuccess = () => { const t = r.result.transaction("kv", "readonly").objectStore("kv").get("db"); t.onsuccess = () => res(Object.keys((t.result || {}).users || {}).length); t.onerror = () => res(-1); };
  r.onerror = () => res(-1);
}));
const activePanel = (page) => page.evaluate(() => ([...document.querySelectorAll("#authScreen [data-panel]")].find(p => !p.hidden) || {}).dataset.panel || null);

scenarios.google = async (browser) => {
  const cases = [
    ["no birth year", "", "IN", "signup"],
    ["India, 15", Y - 15, "IN", "parent-needed"],
    ["India, 11", Y - 11, "IN", "adult-only"],
    ["United States, 30", Y - 30, "US", "region"],
    ["India, 30", Y - 30, "IN", "google-mock"],
  ];
  for (const via of ["our button", "Google's callback"]) {
    for (const [why, year, country, want] of cases) {
      const ctx = await browser.createBrowserContext();
      const { page, log } = await newPage(ctx);
      await landed(page);
      await page.click('#qlSignup [data-guest-act="signup"]');
      await waitPanel(page, "signup");
      await fill(page, "signup", { email: "g-" + String(year || "none") + "@example.com", birthYear: year, country });
      // A spy for Supabase's signInWithIdToken (the mock has none): counts the calls, fails like the network.
      await page.evaluate(() => { window.__idt = 0; SATPREP_ACCOUNT.backend.signInWithIdToken = async () => { window.__idt++; const e = new Error("network"); e.code = "network"; throw e; }; });
      const go = () => (via === "our button" ? page.click('[data-panel="signup"] [data-act="google"]') : page.evaluate(() => SATPREP_ACCOUNT.testGisCredential("header.payload.sig")));
      await go();
      // A time zone outside India asks once (countryLooksWrong); the second press goes on.
      if (want !== "signup" && /Is your country right/.test(await page.$eval('[data-panel="signup"] [data-error]', el => (el.hidden ? "" : el.textContent)))) await go();
      await sleep(400);
      const r = await page.evaluate(() => ({ err: (document.querySelector('[data-panel="signup"] [data-error]') || {}).textContent || "", idt: window.__idt,
        typed: [document.querySelector('[data-panel="signup"]').elements.email.value, document.querySelector('[data-panel="signup"]').elements.birthYear.value] }));
      const at = await activePanel(page);
      const users = await mockUsers(page), mails = (await outbox(page)).length;
      const wantAt = via === "Google's callback" && want === "google-mock" ? "signup" : want;
      check(at === wantAt, `google (${via}, ${why}): ${wantAt === "signup" ? "stays on the sign-up screen" : "the " + wantAt + " panel"}`, at);
      if (want === "signup") check(/Enter the year you were born/.test(r.err) && r.idt === 0, `google (${via}, ${why}): the birth-year error, Google goes no further`, r);
      if (["parent-needed", "adult-only", "region"].includes(want)) check(r.idt === 0 && users === 0 && mails === 0 && r.typed.every(v => v === ""), `google (${via}, ${why}): Google's credential discarded: no signInWithIdToken, no account, no email; the typed fields cleared`, { r, users, mails });
      if (want === "google-mock") check(via === "our button" ? at === "google-mock" : r.idt === 1, `google (${via}, ${why}): an adult in India goes on to Google`, { at, r });
      check(errs(log).filter(e => !/network/.test(e)).length === 0, `google (${via}, ${why}): no page errors`, errs(log).slice(0, 3));
      await ctx.close();
    }
  }
};

scenarios.keysource = async (browser) => {
  const dir = path.join(L.ROOT, "content-dist", "q");
  const files = fs.readdirSync(dir);
  const counts = {};
  for (const f of files) { const j = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); counts[j.keySource] = (counts[j.keySource] || 0) + 1; }
  check(Object.keys(counts).sort().join() === "official,provisional,solved" && counts.solved > 0 && counts.provisional > 0 && Object.values(counts).reduce((a, b) => a + b, 0) === files.length,
    "keysource: every payload says official, provisional or solved", counts);
  info("payload key sources: " + JSON.stringify(counts));
  for (const [id, want] of [["0ivowyipzg", /^Marked here by our solved key\.$/], ["07986xkmib", /^Marked here by UPSC's provisional key\.$/], ["044rbxiqn8", null]]) {
    const ctx = await browser.createBrowserContext();
    const { page, log } = await newPage(ctx, { viewport: PHONE });
    check(await landed(page, "upsc-pre/?q=" + id), `keysource (${id}): the question draws`);
    await page.click('#qlCard [data-ql-opt="0"]');
    const r = await page.evaluate(() => ({ line: (document.querySelector("#qlPicked .ql-keyline") || {}).textContent || null, text: document.getElementById("qlPicked").textContent }));
    check(want ? want.test(r.line || "") : r.line === null, `keysource (${id}): ${want ? "the key's source under the result" : "an official key adds no line"}`, r);
    check(!/official/i.test(r.text), `keysource (${id}): no "official" wording`, r.text);
    check(errs(log).length === 0, `keysource (${id}): no page errors`, errs(log).slice(0, 3));
    await ctx.close();
  }
};

scenarios.downloads = async (browser) => {
  const HOME_DL = path.join(os.homedir(), "Downloads");
  const before = fs.existsSync(HOME_DL) ? new Set(fs.readdirSync(HOME_DL)) : new Set();
  const dir = browser.downloadDir;
  check(!!dir && dir.startsWith(os.tmpdir()) && /examstdy-dl-/.test(dir) && fs.existsSync(dir), "downloads: the browser saves downloads in a temp folder (examstdy-dl-*)", dir);
  for (const tag of ["default context", "second context"]) {
    const ctx = tag === "default context" ? browser.defaultBrowserContext() : await browser.createBrowserContext();
    const { page } = await newPage(ctx, { viewport: { width: 1280, height: 900 } });
    const email = "dl-" + tag.split(" ")[0] + "@example.com";
    const url = await signUpFromLink(page, email, 3);
    await page.goto(url, { waitUntil: "load" });
    check(await waitPanel(page, "app", 30000), `downloads (${tag}): signed in`);
    // The exam's page (the linked question's runner has no Settings button).
    await page.goto(BASE + "upsc-pre/", { waitUntil: "networkidle0" });
    await waitPanel(page, "app", 30000);
    const n0 = fs.readdirSync(dir).length;
    await page.evaluate(() => document.getElementById("settingsBtn").click());   // as every [data-open-settings] does (core/workspace.js)
    await page.waitForSelector("#acctExport", { visible: true, timeout: 15000 });
    await page.evaluate(() => document.getElementById("acctExport").click());
    let files = [];
    for (let i = 0; i < 50; i++) { files = fs.readdirSync(dir).filter(f => /^examstdy-my-data.*\.json$/.test(f)); if (files.length > n0 - 0 && files.length) break; await sleep(200); }
    check(files.length >= 1, `downloads (${tag}): "Download my data" lands in the temp folder`, fs.readdirSync(dir));
    if (tag !== "default context") await ctx.close(); else await page.close();
  }
  const after = fs.existsSync(HOME_DL) ? fs.readdirSync(HOME_DL).filter(f => !before.has(f) && /examstdy|satprep/i.test(f)) : [];
  check(after.length === 0, "downloads: nothing new in ~/Downloads", after);
  return dir;
};

(async () => {
  const want = process.argv.slice(2);
  const run = want.length ? want : Object.keys(scenarios);
  const PUB = RS.build();
  const { server } = await RS.start({ port: PORT, dir: PUB });
  try {
    for (const name of run) {
      if (!scenarios[name]) { check(false, "unknown scenario " + name); continue; }
      console.log("\n== " + name);
      const { browser } = await L.launch({ exam: null, autologin: false });
      let dir = null;
      try { dir = await scenarios[name](browser); } catch (e) { check(false, name + " crashed", String(e && e.stack || e).slice(0, 600)); }
      finally { await browser.close(); }
      if (name === "downloads" && dir) check(!fs.existsSync(dir), "downloads: the temp folder is removed when the browser closes", dir);
    }
  } finally { server.close(); }
  process.exit(L.summary() ? 1 : 0);
})();
