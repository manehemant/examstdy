#!/usr/bin/env node
/*
 * Tester probe for question links (/<exam>/?q=<id>), independent of
 * tests/question-link-test.js. Render-like build (tests/route-server.js) on
 * PROBE_PORT (default 5751), in-browser mock backend (no real accounts).
 * Unlike the developer's suite, console errors and failed requests are NOT
 * filtered: every one is printed.
 *   node tests/qlink-tester-probe.js [scenario...]
 * Scenarios: guest, network, tapchoices, headerSignin, emailCorrect, statements,
 *            fallback, signedInBad, unchanged, corrupt, edges
 * Screenshots: tests/screenshots/qlink-*.png
 */
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const RS = require("./route-server");
const { check, info, sleep } = L;
const PORT = Number(process.env.PROBE_PORT || 5751);
const BASE = "http://127.0.0.1:" + PORT + "/";
const SHOTS = path.join(__dirname, "screenshots");
fs.mkdirSync(SHOTS, { recursive: true });
const Y = new Date().getFullYear();
const PASS = "probe-pass-1";
const ID = "goi6eh9d47", FULL = "gs:" + ID;
const STMT = "00g073atla", MATCH = "1kyrhic95s";
// Explanation / hint / why text of goi6eh9d47 (content/gs/pyq-upsc-2024.jsonl).
const SRC = (() => {
  for (const l of fs.readFileSync(path.join(L.ROOT, "content/gs/pyq-upsc-2024.jsonl"), "utf8").split("\n")) {
    if (l.includes('"' + FULL + '"')) return JSON.parse(l);
  }
})();
// The payload's teaser (landing release, 2026-11-29) is the explanation's first ≤140 characters,
// shown blurred: the secret is the explanation past it.
const SECRETS = [SRC.content.en.explanation.slice(160, 210), SRC.content.en.hint.slice(0, 40)].concat(SRC.content.en.why.filter(Boolean).map(w => w.slice(0, 40)));
const BANNED = /early practice|chapters so far|being added|not covered yet|limited coverage|full syllabus|\beasy\b|18\+|adults? only|not affiliated/i;

const SRV = { requests: [] };
const allErrs = (log) => log.errors.concat(log.console.filter(c => /^error/.test(c)), log.failed);

async function newPage(ctx, viewport) {
  const page = await ctx.newPage();
  const log = L.instrument(page);
  log.bodies = [];
  page.on("response", async (res) => {
    const u = res.url();
    if (!u.startsWith(BASE)) return;
    try { log.bodies.push({ url: u, body: await res.text() }); } catch (_) {}
  });
  page._dialogAction = "accept";
  // noLanding: the plain question-link card (UPSC's signed-out page is the landing since 2026-11-29; tests/landing-v2-test.js).
  await page.evaluateOnNewDocument((h) => { window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, h); }, { backend: "mock", features: { firstVisit: true }, noLanding: true });
  await page.setViewport(viewport || { width: 1280, height: 800 });
  return { page, log };
}
const launch = async () => (await L.launch({ exam: null, autologin: false })).browser;
const waitPanel = (page, n, timeout = 20000) => page.waitForFunction((n) => {
  const auth = document.getElementById("authScreen");
  if (!auth) return false;
  if (n === "app") return auth.hidden && !document.getElementById("appMain").hidden && !!self.WORKSPACE;
  const p = document.querySelector(`#authScreen [data-panel="${n}"]`);
  return !auth.hidden && p && !p.hidden;
}, { timeout }, n).then(() => true).catch(() => false);
const fill = async (page, panel, values) => {
  for (const [name, v] of Object.entries(values)) if (!(panel === "signup" && ["birthYear", "country", "grade"].includes(name))) await page.$eval(`[data-panel="${panel}"] [name="${name}"]`, (el, val) => {
    el.value = val; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
  }, String(v));
};
const submit = (page, panel) => page.click(`[data-panel="${panel}"] button[type=submit]`);
async function signUp(browser, page, email, newTab) {
  check(await waitPanel(page, "signup"), `${email}: sign-up form`);
  await fill(page, "signup", { email, password: PASS, birthYear: Y - 25, country: "IN" });
  await submit(page, "signup");
  check(await waitPanel(page, "check-email"), `${email}: check your email`);
  let url = null;
  for (let i = 0; i < 40 && !url; i++) {
    const m = (await page.evaluate(() => SATPREP_ACCOUNT.backend.outbox()).catch(() => [])).find(x => x.to === email && /Confirm your/.test(x.subject));
    if (m) url = m.links[0].url; else await sleep(150);
  }
  check(!!url, `${email}: confirmation email`);
  let p = page, log = null;
  if (newTab) { const n = await newPage(browser); p = n.page; log = n.log; }
  await p.goto(url, { waitUntil: "load" });
  check(await waitPanel(p, "app", 30000), `${email}: signed in${newTab ? " (new tab)" : ""}`);
  return { page: p, log };
}
async function makeAccount(browser, email) {
  const { page } = await newPage(browser);
  await page.goto(BASE + "neet/", { waitUntil: "networkidle0" });
  await page.waitForSelector('#pfGuest [data-guest-act="signup"]', { timeout: 30000 });
  await page.click('#pfGuest [data-guest-act="signup"]');
  await signUp(browser, page, email, false);
  await Promise.all([page.waitForNavigation({ waitUntil: "load", timeout: 30000 }), page.evaluate(() => document.getElementById("acctSignOut").click())]);
  await sleep(600);
  return page;
}
const quiz = (page) => page.evaluate(() => {
  const s = window.RUNNER && RUNNER.state();
  const fb = document.getElementById("pfFeedback");
  return { on: !document.getElementById("pfQuiz").hidden, link: !!(s && s.spec.link), ids: s ? s.questions.map(q => q._id) : [],
    opts: [...document.querySelectorAll("#pfOptions .option")].map(b => (b.classList.contains("correct") ? "R" : b.classList.contains("wrong") ? "W" : "-")).join(""),
    title: (document.getElementById("pfFeedbackTitle") || {}).textContent || "", feedback: fb && !fb.hidden ? fb.innerText : "",
    next: document.getElementById("pfNext").hidden ? "" : document.getElementById("pfNext").textContent,
    submit: !document.getElementById("pfSubmit").hidden, path: location.pathname + location.search,
    stem: (document.getElementById("pfQText") || {}).innerText || "", scroll: document.documentElement.scrollWidth - innerWidth };
});
const waitLink = (page, revealed) => page.waitForFunction((r) => window.RUNNER && RUNNER.state() && RUNNER.state().spec.link && (!r || !document.getElementById("pfFeedback").hidden), { timeout: 30000 }, revealed).then(() => true).catch(() => false);

async function look(page) {
  return page.evaluate((secrets) => {
    const fsz = (el) => (el ? parseFloat(getComputedStyle(el).fontSize) : 0);
    const card = document.getElementById("qlCard");
    const html = document.documentElement.outerHTML;
    const vis = (el) => !!el && el.getClientRects().length > 0 && !el.closest("[hidden]");
    // Overlaps / clipping inside the card: any text element whose scrollWidth exceeds its box.
    const clipped = card ? [...card.querySelectorAll("*")].filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== "visible" && !e.classList.contains("sr-only")).map(e => e.className).slice(0, 5) : [];
    const headings = [...document.querySelectorAll("#examHome h1, #examHome h2")].filter(vis).map(h => ({ t: h.textContent.trim().slice(0, 40), px: fsz(h) }));
    return {
      card: !!card, label: card && card.querySelector("#qlLabel").textContent,
      stem: card ? card.querySelector(".ql-stem").innerText : "",
      opts: card ? [...card.querySelectorAll("[data-ql-opt]")].map(b => b.innerText.replace(/\s+/g, " ")) : [],
      statements: card ? card.querySelectorAll(".qt-statement").length : 0, lists: card ? card.querySelectorAll(".qt-list li, .qt-pairs li, .qt-pairs tr").length : 0,
      partsText: card && card.querySelector(".ql-parts") ? card.querySelector(".ql-parts").innerText : "",
      guestCard: !!document.getElementById("pfGuest"), signupText: (document.getElementById("qlSignup") || {}).innerText || "",
      picked: (document.getElementById("qlPicked") || {}).textContent || "",
      verdict: document.querySelectorAll("#qlCard .correct, #qlCard .wrong, #qlCard .is-correct, #qlCard .is-wrong, #ehPractice .feedback").length,
      pressed: card ? [...card.querySelectorAll("[data-ql-opt]")].map(b => b.getAttribute("aria-pressed")).join(",") : "",
      intents: [...document.querySelectorAll("#qlSignup [data-guest-act]")].map(b => b.dataset.intent),
      px: { body: fsz(document.body), html: fsz(document.documentElement), label: fsz(card && card.querySelector("#qlLabel")), stem: fsz(card && card.querySelector(".ql-stem")),
        opt: fsz(card && card.querySelector(".ql-opt")), statement: fsz(card && card.querySelector(".qt-statement")), listItem: fsz(card && card.querySelector(".qt-list li, .qt-pairs td, .qt-pairs li")),
        signupTitle: fsz(document.getElementById("qlSignupTitle")), signupText: fsz(document.querySelector(".ql-signup-text")), picked: fsz(document.getElementById("qlPicked")),
        guestText: fsz(document.querySelector(".ql-signup .pf-guest-text")), btn: fsz(document.querySelector(".ql-signup .btn")) },
      headings,
      leaks: secrets.filter(s => html.includes(s)),
      scroll: document.documentElement.scrollWidth - innerWidth,
      clipped,
      run: !!(window.RUNNER && RUNNER.state()), quizShown: !document.getElementById("pfQuiz").hidden,
      text: document.getElementById("examHome") ? document.getElementById("examHome").innerText : "",
      path: location.pathname + location.search,
    };
  }, SECRETS);
}

const scenarios = {};

// Signed-out render at several widths; fonts; screenshots; tap.
scenarios.guest = async () => {
  const browser = await launch();
  try {
    for (const vp of [{ width: 1280, height: 800 }, { width: 360, height: 740 }, { width: 360, height: 640 }, { width: 390, height: 844 }, { width: 430, height: 900 }]) {
      const tag = vp.width + "x" + vp.height;
      const ctx = await browser.createBrowserContext();
      const { page, log } = await newPage(ctx, vp);
      await page.goto(BASE + "upsc-pre/?q=" + ID, { waitUntil: "networkidle0" });
      const ok = await page.waitForSelector("#qlCard", { timeout: 30000 }).then(() => true).catch(() => false);
      check(ok, `guest ${tag}: question card drawn`);
      const a = await look(page);
      info(`guest ${tag}: label="${a.label}" px=${JSON.stringify(a.px)} headings=${JSON.stringify(a.headings)}`);
      check(a.label === "UPSC Prelims 2024, GS Paper I, Q6", `guest ${tag}: label`, a.label);
      check(/Himalayan rivers/.test(a.stem) && a.opts.length === 4, `guest ${tag}: stem + 4 options`, a.opts);
      check(a.signupText.includes("Create a free account to see the answer and the explanation") && !/India/.test(a.signupText), `guest ${tag}: sign-up card text (no country line: one-step sign-up)`, a.signupText);
      check(!a.guestCard && !a.run && !a.quizShown, `guest ${tag}: no other question / set`);
      check(a.scroll <= 0, `guest ${tag}: no horizontal scroll`, a.scroll);
      check(a.clipped.length === 0, `guest ${tag}: nothing clipped in the card`, a.clipped);
      check(a.px.label >= 28 && a.px.label <= 40 && a.px.signupTitle >= 28 && a.px.signupTitle <= 40, `guest ${tag}: card headings 28-40px`, { label: a.px.label, t: a.px.signupTitle });
      check(a.px.stem >= 18.5 && a.px.stem <= 20 && a.px.opt >= 18.5 && a.px.signupText >= 18.5, `guest ${tag}: stem/options/sign-up text about 19px`, a.px);
      check(!BANNED.test(a.text), `guest ${tag}: no banned copy on the exam page`, (BANNED.exec(a.text) || [])[0]);
      await L.shot(page, "qlink-guest-" + tag, true);
      // Tap A then C.
      await page.click('#qlCard [data-ql-opt="0"]');
      await page.click('#qlCard [data-ql-opt="2"]');
      await sleep(150);
      const b = await look(page);
      check(b.picked === "Your answer: C. Sign up to check it.", `guest ${tag}: picked line after A then C`, b.picked);
      check(b.verdict === 0 && b.leaks.length === 0 && b.pressed === "false,false,true,false", `guest ${tag}: tap reveals nothing (no verdict, no key text), only C pressed`, b);
      check(b.intents.every(s => { try { const j = JSON.parse(s); return j.kind === "question" && j.q === ID && j.choice === 2 && j.exam === "upsc-pre"; } catch (_) { return false; } }), `guest ${tag}: sign-up buttons carry choice 2`, b.intents);
      check(b.scroll <= 0, `guest ${tag}: no horizontal scroll after tap`, b.scroll);
      await L.shot(page, "qlink-guest-tapped-" + tag, false);
      const e = allErrs(log);
      check(e.length === 0, `guest ${tag}: no console errors / failed requests`, e);
      await ctx.close();
    }
  } finally { await browser.close(); }
};

// Every request the server saw from a fresh profile, including after the service worker installs and on a reload under it.
scenarios.network = async () => {
  const browser = await launch();
  try {
    const run = async (url, tag) => {
      const ctx = await browser.createBrowserContext();
      const { page, log } = await newPage(ctx);
      const from = SRV.requests.length;
      await page.goto(BASE + url, { waitUntil: "networkidle0" });
      await page.waitForSelector("#qlCard, #pfGuest, #examPicker:not([hidden])", { timeout: 30000 }).catch(() => {});
      // Let the service worker install and precache.
      await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, { timeout: 15000 }).catch(() => {});
      await sleep(4000);
      await page.reload({ waitUntil: "networkidle0" });
      await sleep(3000);
      const reqs = SRV.requests.slice(from).map(r => r.path);
      const bodies = log.bodies;
      await ctx.close();
      return { reqs, bodies, log };
    };
    const q = await run("upsc-pre/?q=" + ID, "link");
    const base = await run("upsc-pre/", "plain");
    const content = q.reqs.filter(p => /^\/(content-dist|data)\//.test(p));
    info("link page: content/data requests: " + JSON.stringify([...new Set(content)]));
    info("link page: manifest-ish requests: " + JSON.stringify([...new Set(q.reqs.filter(p => /manifest|chunk|ids\./.test(p)))]));
    // r21: plus the pack's list of link IDs (content-dist/links/<pack>.<hash>.json, IDs only, core/qlink.js fetchFor).
    const payloadOrList = (p) => p === "/content-dist/q/" + ID + ".json" || /^\/content-dist\/links\/upsc-pre\.[0-9a-f]{12}\.json$/.test(p);
    check(content.every(payloadOrList), "network: the only content-dist/data requests are content-dist/q/<id>.json and the pack's link-ID list (page + SW, with reload)", [...new Set(content)]);
    const extra = [...new Set(q.reqs)].filter(p => !base.reqs.includes(p) && !p.startsWith("/upsc-pre/"));
    info("link page requests not on the plain exam page: " + JSON.stringify(extra));
    check(extra.every(payloadOrList), "network: no requests beyond the plain signed-out exam page except the payload and the link-ID list", extra);
    const leak = q.bodies.filter(b => SECRETS.some(s => b.body.includes(s)) || /"(correct|explanation|statementsTrue)"\s*:/.test(b.body) && /content-dist|data\//.test(b.url));
    check(leak.length === 0, "network: no response body contains the key or explanation text", leak.map(b => b.url));
    const payload = q.bodies.find(b => b.url.includes("/content-dist/q/"));
    check(payload && !/"c"\s*:|"correct"|"explanation"|"hint"|"why"/.test(payload.body), "network: payload has no key fields", payload && payload.body.slice(0, 200));
    check(allErrs(q.log).length === 0, "network: no console errors", allErrs(q.log));
  } finally { await browser.close(); }
};

// Header Sign in after tapping C: password sign-in, reveal with C wrong and B right.
scenarios.headerSignin = async () => {
  const browser = await launch();
  try {
    const email = "probe-header@example.com";
    await makeAccount(browser, email);
    const { page, log } = await newPage(browser);
    await page.goto(BASE + "upsc-pre/?q=" + ID, { waitUntil: "networkidle0" });
    await page.waitForSelector("#qlCard", { timeout: 30000 });
    await page.click('#qlCard [data-ql-opt="2"]');
    const hdr = await page.evaluate(() => [...document.querySelectorAll('[data-guest-act="signin"]')].filter(b => b.getClientRects().length && !b.closest("#qlSignup")).map(b => b.closest("[id]") && b.closest("[id]").id + ":" + b.textContent.trim()));
    info("header sign-in buttons: " + JSON.stringify(hdr));
    await page.evaluate(() => { const b = [...document.querySelectorAll('[data-guest-act="signin"]')].find(x => x.getClientRects().length && !x.closest("#qlSignup")); b.click(); });
    const saved = await page.evaluate(() => EXAMSTDY_INTENT.peek());
    check(saved && saved.kind === "question" && saved.choice === 2 && saved.q === ID, "headerSignin: header Sign in saves the question intent with choice 2", saved);
    check(await waitPanel(page, "signin"), "headerSignin: sign-in panel");
    await fill(page, "signin", { email, password: PASS });
    await submit(page, "signin");
    check(await waitPanel(page, "app", 30000), "headerSignin: signed in");
    check(await waitLink(page, true), "headerSignin: link set revealed");
    const q = await quiz(page);
    info("headerSignin quiz: " + JSON.stringify(q).slice(0, 600));
    check(q.ids[0] === FULL && q.opts === "-RW-" && /Not quite/.test(q.title), "headerSignin: C marked wrong, B right, verdict Not quite", q);
    check(/Why the other choices are wrong|your answer/i.test(q.feedback) && q.feedback.includes(SRC.content.en.explanation.slice(0, 40)), "headerSignin: explanation + per-option notes", q.feedback.slice(0, 300));
    check(/^Practise more UPSC Prelims past papers/.test(q.next), "headerSignin: Practise more button", q.next);
    check(!/[?&]q=/.test(q.path), "headerSignin: ?q= gone", q.path);
    check(q.scroll <= 0, "headerSignin: no horizontal scroll", q.scroll);
    await L.shot(page, "qlink-signedin-choiceC-1280x800", true);
    await page.setViewport({ width: 360, height: 740 });
    await sleep(300);
    check((await quiz(page)).scroll <= 0, "headerSignin: 360 wide no horizontal scroll");
    await L.shot(page, "qlink-signedin-choiceC-360x740", true);
    // Reload: the exam page, not the question again.
    await page.reload({ waitUntil: "networkidle0" });
    await waitPanel(page, "app", 30000);
    await sleep(1500);
    const r = await page.evaluate(() => ({ run: !!(window.RUNNER && RUNNER.state()), path: location.pathname + location.search, ws: WORKSPACE.current() }));
    check(!r.run && r.ws === "upsc-pre", "headerSignin: reload shows the exam workspace, not the question", r);
    check(allErrs(log).length === 0, "headerSignin: no console errors", allErrs(log));
  } finally { await browser.close(); }
};

// Sign up after tapping B (the key), confirm in a new tab: Correct.
scenarios.emailCorrect = async () => {
  const browser = await launch();
  try {
    const { page } = await newPage(browser, { width: 360, height: 740 });
    await page.goto(BASE + "upsc-pre/?q=" + ID, { waitUntil: "networkidle0" });
    await page.waitForSelector("#qlCard", { timeout: 30000 });
    await page.click('#qlCard [data-ql-opt="1"]');
    // Double-click Sign up.
    await page.evaluate(() => { const b = document.querySelector('#qlSignup [data-guest-act="signup"]'); b.click(); b.click(); });
    const saved = await page.evaluate(() => EXAMSTDY_INTENT.peek());
    check(saved && saved.choice === 1, "emailCorrect: intent choice 1 after a double-click on Sign up", saved);
    const { page: p, log } = await signUp(browser, page, "probe-email@example.com", true);
    await p.setViewport({ width: 360, height: 740 });
    check(await waitLink(p, true), "emailCorrect: link set revealed in new tab");
    const q = await quiz(p);
    check(q.ids.length === 1 && q.ids[0] === FULL && q.opts === "-R--" && /Correct/.test(q.title), "emailCorrect: B correct, verdict Correct", q);
    check(!/[?&]q=/.test(q.path) && q.scroll <= 0, "emailCorrect: ?q= gone, no horizontal scroll", q);
    await L.shot(p, "qlink-email-correct-360x740", true);
    // The original tab: what does it show now?
    await page.bringToFront();
    await sleep(1000);
    const o = await page.evaluate(() => ({ auth: !document.getElementById("authScreen").hidden, panel: [...document.querySelectorAll("#authScreen [data-panel]")].filter(x => !x.hidden).map(x => x.dataset.panel) }));
    info("emailCorrect: original tab after confirming elsewhere: " + JSON.stringify(o));
    check(allErrs(log).length === 0, "emailCorrect: no console errors (new tab)", allErrs(log));
  } finally { await browser.close(); }
};

// Statement-count and match-list links: guest render, then signed-in reveal with no choice.
scenarios.statements = async () => {
  const browser = await launch();
  try {
    const email = "probe-stmt@example.com";
    await makeAccount(browser, email);
    for (const [id, kind] of [[STMT, "statements"], [MATCH, "match-list"]]) {
      for (const vp of [{ width: 1280, height: 800 }, { width: 360, height: 740 }]) {
        const { page, log } = await newPage(browser, vp);
        await page.goto(BASE + "upsc-pre/?q=" + id, { waitUntil: "networkidle0" });
        const ok = await page.waitForSelector("#qlCard", { timeout: 30000 }).then(() => true).catch(() => false);
        const a = await look(page);
        const tag = kind + " " + vp.width;
        info(`${tag}: label=${a.label} statements=${a.statements} lists=${a.lists} px=${JSON.stringify({ st: a.px.statement, li: a.px.listItem })} parts=${JSON.stringify(a.partsText.slice(0, 200))}`);
        check(ok && a.opts.length === 4 && (kind === "statements" ? a.statements >= 2 : a.lists >= 4), `${tag}: guest card with its ${kind}`, a);
        const marks = await page.evaluate(() => document.querySelectorAll("#qlCard [class*=true], #qlCard [class*=holds], #qlCard [class*=correct], #qlCard [class*=wrong], #qlCard .qt-mark").length);
        check(marks === 0 && !/✓|✗|\(true\)|\(false\)/.test(a.partsText), `${tag}: no hold/true markers in the parts`, { marks, t: a.partsText.slice(0, 200) });
        check(a.scroll <= 0 && a.clipped.length === 0, `${tag}: no horizontal scroll/clipping`, { s: a.scroll, c: a.clipped });
        check((kind === "statements" ? a.px.statement : a.px.listItem) >= 18.5, `${tag}: parts about 19px`, a.px);
        await L.shot(page, `qlink-${kind}-guest-${vp.width}`, true);
        check(allErrs(log).length === 0, `${tag}: no console errors`, allErrs(log));
        await page.close();
      }
      // Sign in from the card with no tap.
      const { page, log } = await newPage(browser);
      await page.goto(BASE + "upsc-pre/?q=" + id, { waitUntil: "networkidle0" });
      await page.waitForSelector("#qlCard", { timeout: 30000 });
      await page.click('#qlSignup [data-guest-act="signin"]');
      check(await waitPanel(page, "signin"), `${kind}: sign-in panel`);
      await fill(page, "signin", { email, password: PASS });
      await submit(page, "signin");
      check(await waitPanel(page, "app", 30000), `${kind}: signed in`);
      check(await waitLink(page, true), `${kind}: revealed`);
      const q = await quiz(page);
      info(`${kind} reveal: ` + JSON.stringify({ opts: q.opts, title: q.title, fb: q.feedback.slice(0, 300) }));
      check((q.opts.match(/R/g) || []).length === 1 && !/W/.test(q.opts) && /The answer/.test(q.title) && !/mark/i.test(q.title), `${kind}: key shown, no verdict`, q);
      check(q.feedback.length > 80, `${kind}: explanation shown`, q.feedback.slice(0, 200));
      await L.shot(page, `qlink-${kind}-revealed-1280`, true);
      check(allErrs(log).length === 0, `${kind}: no console errors after sign-in`, allErrs(log));
      await page.evaluate(() => document.getElementById("pfNext").click());
      await sleep(500);
      await Promise.all([page.waitForNavigation({ waitUntil: "load", timeout: 30000 }), page.evaluate(() => document.getElementById("acctSignOut").click())]).catch(() => {});
      await sleep(600);
      await page.close();
    }
  } finally { await browser.close(); }
};

const FALLBACKS = [
  ["upsc-pre/?q=zzzzzzzzzz", "unknown"], ["upsc-pre/?q=GOI6EH9D47", "upper case"], ["upsc-pre/?q=gs:" + ID, "with bank prefix"], ["upsc-pre/?q=" + ID + "x".repeat(20), "too long"],
  ["upsc-pre/?q=%3Cimg%20src%3Dx%3E", "html"], ["upsc-pre/?q=qxxts5lmzv", "retired"], ["upsc-pre/?q=5xazm3opvi", "disputed"], ["upsc-pre/?q=jib073w8dg", "outdated"],
  ["upsc-pre/?q=u0f3v21y9c", "original practice item"], ["upsc-pre/?q=jfdwotj9f8", "flagged (not approved)"], ["upsc-pre/?q=j53w3frekj", "passage set"],
  ["upsc-pre/?q=003n16q2ep", "MPSC-only item on UPSC"], ["mpsc-pre/?q=vu38ch7h78", "graded marks (MPSC)"], ["mpsc-pre/?q=8fdwche1q4", "disputed (MPSC)"],
  ["jee-main/?q=" + ID, "item not in JEE"], ["neet/?q=" + ID, "item not in NEET"], ["sat/?q=" + ID, "SAT path"], ["?q=" + ID, "home page"], ["upsc/?q=" + ID, "alias path"],
];
scenarios.fallback = async () => {
  const browser = await launch();
  try {
    for (const [r, why] of FALLBACKS) {
      const { page, log } = await newPage(browser);
      await page.goto(BASE + r, { waitUntil: "networkidle0" });
      await page.waitForFunction(() => ["examPicker", "examHome"].some(id => document.getElementById(id) && !document.getElementById(id).hidden) || document.getElementById("pfGuest"), { timeout: 30000 }).catch(() => {});
      await sleep(1200);
      const w = await page.evaluate(() => ({ path: location.pathname + location.search, picker: !!document.getElementById("examPicker") && !document.getElementById("examPicker").hidden, guest: !!document.getElementById("pfGuest"), card: !!document.getElementById("qlCard"),
        choices: document.querySelectorAll("#ehPractice [data-ql-opt], #ehPractice .option, #pfOptions .option").length, satLanding: document.getElementById("landing") && !document.getElementById("landing").hidden,
        ws: window.WORKSPACE && WORKSPACE.current(), img: document.querySelectorAll("img[src='x']").length }));
      check(!w.card && w.choices === 0 && w.img === 0 && (w.guest || w.picker || w.satLanding), `fallback (${why}): normal page, no question`, w);
      const e = allErrs(log);
      check(e.length === 0, `fallback (${why}): no console errors / failed requests`, e);
      await page.close();
    }
    // In MPSC, a UPSC item it also takes: shows (item packs include mpsc-pre)?
    const { page } = await newPage(browser);
    await page.goto(BASE + "mpsc-pre/?q=" + ID, { waitUntil: "networkidle0" });
    await sleep(2000);
    const m = await look(page);
    info("mpsc-pre/?q=" + ID + ": card=" + m.card + " label=" + m.label + " guest=" + m.guestCard);
    await page.close();
  } finally { await browser.close(); }
};

// Signed in on a bad link: the normal workspace, no errors.
scenarios.signedInBad = async () => {
  const browser = await launch();
  try {
    const email = "probe-bad@example.com";
    const p0 = await makeAccount(browser, email);
    await p0.goto(BASE + "upsc-pre/", { waitUntil: "networkidle0" });
    await p0.evaluate(() => { const b = [...document.querySelectorAll('[data-guest-act="signin"]')].find(x => x.getClientRects().length); b.click(); });
    await waitPanel(p0, "signin");
    await fill(p0, "signin", { email, password: PASS }); await submit(p0, "signin");
    check(await waitPanel(p0, "app", 30000), "signedInBad: signed in");
    for (const [r, why] of [["upsc-pre/?q=zzzzzzzzzz", "unknown"], ["upsc-pre/?q=jib073w8dg", "outdated"], ["upsc-pre/?q=003n16q2ep", "MPSC-only"], ["upsc-pre/?q=j53w3frekj", "set"]]) {
      const { page, log } = await newPage(browser);
      await page.goto(BASE + r, { waitUntil: "networkidle0" });
      await waitPanel(page, "app", 30000);
      await sleep(2000);
      const w = await page.evaluate(() => ({ run: !!(window.RUNNER && RUNNER.state()), ws: WORKSPACE.current(), path: location.pathname + location.search, home: !document.getElementById("examHome").hidden }));
      check(!w.run && w.ws === "upsc-pre" && w.home, `signedInBad (${why}): normal workspace, no set`, w);
      info(`signedInBad (${why}): address after load ${w.path}`);
      check(allErrs(log).length === 0, `signedInBad (${why}): no console errors`, allErrs(log));
      await page.close();
    }
    // Signed in, plain visit of a good link, then Back (leave) without answering.
    const { page, log } = await newPage(browser);
    await page.goto(BASE + "upsc-pre/?q=" + ID, { waitUntil: "networkidle0" });
    check(await waitLink(page, false), "signedIn visit: link set opens");
    let q = await quiz(page);
    check(q.submit && q.opts === "----" && !q.feedback && !/[?&]q=/.test(q.path), "signedIn visit: unanswered, ?q= gone", q);
    // Double-click submit after picking D.
    await page.click("#pfOptions .option-row:nth-child(4) .option");
    await page.evaluate(() => { const b = document.getElementById("pfSubmit"); b.click(); b.click(); });
    await sleep(400);
    q = await quiz(page);
    const daily = await page.evaluate(() => { const d = JSON.parse(localStorage.getItem("sat-prep-daily") || "{}"); const k = Object.keys(d).sort().pop(); return k ? d[k].q : 0; });
    check(q.opts === "-R-W" && /Not quite/.test(q.title), "signedIn visit: D wrong, B right after double submit", q);
    await page.evaluate(() => document.getElementById("pfNext").click());
    await sleep(600);
    const daily2 = await page.evaluate(() => { const d = JSON.parse(localStorage.getItem("sat-prep-daily") || "{}"); const k = Object.keys(d).sort().pop(); return k ? d[k].q : 0; });
    info(`signedIn visit: daily count before Practise more ${daily}, after ${daily2}`);
    check(daily2 - daily === 1, "signedIn visit: one answer recorded once (daily +1)", { daily, daily2 });
    check(allErrs(log).length === 0, "signedIn visit: no console errors", allErrs(log));
  } finally { await browser.close(); }
};

// Normal signed-out exam page and home page unchanged.
scenarios.unchanged = async () => {
  const browser = await launch();
  try {
    for (const vp of [{ width: 1280, height: 800 }, { width: 360, height: 740 }]) {
      const { page, log } = await newPage(browser, vp);
      await page.goto(BASE + "upsc-pre/", { waitUntil: "networkidle0" });
      await page.waitForSelector("#pfGuest", { timeout: 30000 }).catch(() => {});
      const a = await look(page);
      check(a.guestCard && !a.card && !a.run && a.scroll <= 0, `unchanged ${vp.width}: /upsc-pre/ signed out: sign-up wall, no question`, { g: a.guestCard, c: a.card, s: a.scroll });
      check(!BANNED.test(a.text), `unchanged ${vp.width}: no banned copy`, (BANNED.exec(a.text) || [])[0]);
      info(`unchanged ${vp.width}: headings ${JSON.stringify(a.headings)} body ${a.px.body}px`);
      await L.shot(page, "qlink-plain-upsc-" + vp.width, true);
      await page.goto(BASE, { waitUntil: "networkidle0" });
      await sleep(1500);
      const h = await page.evaluate(() => ({ picker: !document.getElementById("examPicker").hidden, q: document.querySelectorAll("#qlCard, .option").length, scroll: document.documentElement.scrollWidth - innerWidth, body: parseFloat(getComputedStyle(document.body).fontSize), text: document.body.innerText }));
      check(h.picker && h.q === 0 && h.scroll <= 0, `unchanged ${vp.width}: home page picker, no question`, { p: h.picker, q: h.q, s: h.scroll });
      check(!BANNED.test(h.text), `unchanged ${vp.width}: home no banned copy`, (BANNED.exec(h.text) || [])[0]);
      await L.shot(page, "qlink-home-" + vp.width, true);
      check(allErrs(log).length === 0, `unchanged ${vp.width}: no console errors`, allErrs(log));
      await page.close();
    }
  } finally { await browser.close(); }
};

// Corrupted storage still loads the link.
scenarios.corrupt = async () => {
  const browser = await launch();
  try {
    const { page, log } = await newPage(browser);
    await page.goto(BASE + "privacy.html", { waitUntil: "load" });
    await page.evaluate(() => {
      sessionStorage.setItem("examstdy.intent", "{not json");
      localStorage.setItem("examstdy.intent", "[1,2");
      localStorage.setItem("satprep:guest-exam", "{{{");
      localStorage.setItem("xp.pf.enrol", "nope");
      localStorage.setItem("sat-prep-daily", "]");
    });
    await page.goto(BASE + "upsc-pre/?q=" + ID, { waitUntil: "networkidle0" });
    const ok = await page.waitForSelector("#qlCard", { timeout: 30000 }).then(() => true).catch(() => false);
    check(ok, "corrupt: link card still draws with corrupted storage");
    await page.click('#qlCard [data-ql-opt="3"]');
    await page.click('#qlSignup [data-guest-act="signup"]');
    const saved = await page.evaluate(() => EXAMSTDY_INTENT.peek());
    check(saved && saved.choice === 3, "corrupt: intent saved over the corrupted value", saved);
    check(allErrs(log).length === 0, "corrupt: no console errors", allErrs(log));
  } finally { await browser.close(); }
};

// Edges: tampered intent (choice out of range, q of a bad item) in the email copy.
scenarios.edges = async () => {
  const browser = await launch();
  try {
    const email = "probe-edge@example.com";
    const p0 = await makeAccount(browser, email);
    for (const [x, why] of [[{ kind: "question", exam: "upsc-pre", q: "jib073w8dg", choice: 1 }, "outdated item in intent"], [{ kind: "question", exam: "upsc-pre", q: "003n16q2ep", choice: 0 }, "MPSC item in UPSC intent"], [{ kind: "question", exam: "neet", q: ID, choice: 0 }, "UPSC item in NEET intent"]]) {
      const { page, log } = await newPage(browser);
      await page.goto(BASE + "upsc-pre/", { waitUntil: "networkidle0" });
      await page.evaluate((x) => { sessionStorage.setItem("examstdy.intent", JSON.stringify(Object.assign({ at: Date.now() }, x))); }, x);
      await page.evaluate(() => { const b = [...document.querySelectorAll('[data-guest-act="signin"]')].find(b => b.getClientRects().length); b.dataset.intent = sessionStorage.getItem("examstdy.intent"); b.click(); });
      await waitPanel(page, "signin");
      await fill(page, "signin", { email, password: PASS }); await submit(page, "signin");
      check(await waitPanel(page, "app", 30000), `edges (${why}): signed in`);
      await sleep(2500);
      const w = await page.evaluate(() => ({ run: !!(window.RUNNER && RUNNER.state()), ws: WORKSPACE.current(), path: location.pathname }));
      check(!w.run, `edges (${why}): no question set opens`, w);
      info(`edges (${why}): ${JSON.stringify(w)}`);
      check(allErrs(log).length === 0, `edges (${why}): no console errors`, allErrs(log));
      await Promise.all([page.waitForNavigation({ waitUntil: "load", timeout: 30000 }), page.evaluate(() => document.getElementById("acctSignOut").click())]).catch(() => {});
      await page.close();
    }
  } finally { await browser.close(); }
};

(async () => {
  const dir = process.env.PROBE_DIR || RS.build();
  info("build: " + dir);
  const { server, requests } = await RS.start({ port: PORT, dir });
  SRV.requests = requests;
  const want = process.argv.slice(2);
  for (const [name, fn] of Object.entries(scenarios)) {
    if (want.length && !want.includes(name)) continue;
    console.log("== " + name);
    try { await fn(); } catch (e) { check(false, name + " ran to the end", String(e && e.stack || e).split("\n").slice(0, 4).join(" | ")); }
  }
  server.close();
  process.exit(L.summary() ? 1 : 0);
})();
