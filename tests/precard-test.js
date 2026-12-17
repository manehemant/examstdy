#!/usr/bin/env node
/*
 * The ad's question, first (core/precard.js; release funnel-1, 2026-12-13):
 *   unit     PRECARD in Node: which addresses and devices get a card (a scholarship exam's own
 *            address with ?q=, a device with no account, progress or session, no sign-in link or
 *            preview), which payloads can show (a plain four-option question, no maths, no
 *            statements), the card's markup (numeric option letters, the key shown after a tap),
 *            and that the hook line it carries is the pack's own landing.hook (both languages)
 *   browser  with the rest of the page held back (script.js delayed): the question and its options
 *            are on screen and tappable at 360 and 390 px (no sideways scroll, nothing else of the
 *            page showing); one tap shows right or wrong at once; when the landing arrives it takes
 *            over with that answer already in (counted once, the lp_answered 1 event); a returning
 *            device, an unknown question id and a question that needs maths get no card, and the
 *            page is the landing as before; no console errors
 *   node tests/precard-test.js [unit|browser ...]
 * A Render-like build (tests/route-server.js) on PRECARD_PORT (default 5677); the mock backend.
 */
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const RS = require("./route-server");
const { check, sleep } = L;
const ROOT = path.resolve(__dirname, "..");
const PORT = Number(process.env.PRECARD_PORT || 5677);
const BASE = "http://127.0.0.1:" + PORT + "/";
const P = require("../core/precard.js");
const scenarios = {};

const qOf = (id) => JSON.parse(fs.readFileSync(path.join(ROOT, "content-dist/q/" + id + ".json"), "utf8"));
// The Marathi choice, as the live site starts (the suites bring the English exams back, which drops the site default).
const MR = { "examstdy.lang": "mr" };
const AD4 = "pr66sh6nad", AD7 = "aov3apmu3a";   // the ads' msse-4 (Marathi, no figure) and msse-7 (a figure) questions

scenarios.unit = async () => {
  const el = (pathname, search, keys, hash, hook) => P.eligible({ pathname, search, keys: keys || [], hash: hash || "", hook });
  check(JSON.stringify(el("/msse-4/", "?q=" + AD4)) === JSON.stringify({ exam: "msse-4", q: AD4 }) && el("/msse-7", "?q=" + AD7) && el("/msse-7/index.html", "?q=" + AD7), "unit: a scholarship exam's address with ?q= gets a card (with or without the slash, index.html too)");
  check(!el("/msse-4/", "") && !el("/msse-4/", "?q=") && !el("/msse-4/", "?q=BAD!") && !el("/neet/", "?q=" + AD4) && !el("/upsc-pre/", "?q=" + AD4) && !el("/", "?q=" + AD4) && !el("/msse-4/x", "?q=" + AD4), "unit: no ?q=, a bad id, another exam or another path: no card");
  check(!el("/msse-4/", "?q=" + AD4 + "&preview=abc") && !el("/msse-4/", "?q=" + AD4 + "&code=1") && !el("/msse-4/", "?q=" + AD4, [], "#access_token=x") && !el("/msse-4/", "?q=" + AD4, [], "#type=signup") && !el("/msse-4/", "?q=" + AD4, [], "", { precard: false }), "unit: preview, a sign-in link coming back, or the test switch: no card");
  const fresh = ["sat-prep-settings", "xp.pf.reports", "satprep:guest-exam", "examstdy.visited"];
  check(el("/msse-4/", "?q=" + AD4, fresh) && !el("/msse-4/", "?q=" + AD4, ["satprep:account"]) && !el("/msse-4/", "?q=" + AD4, ["satprep:sb-auth"]) && !el("/msse-4/", "?q=" + AD4, ["sb-x-auth-token"]) &&
    !el("/msse-4/", "?q=" + AD4, ["xp.msse-4.scores"]) && !el("/msse-4/", "?q=" + AD4, ["sat-prep-mistakes"]), "unit: a device with an account, a session or progress: no card (only theme, reports and the like leave it fresh)");

  const j = qOf(AD4), jf = qOf(AD7), jm = qOf("9628kptr47");
  check(P.valid(j, "msse-4") === j && P.valid(jf, "msse-7") === jf && P.valid(jm, "msse-7") === jm, "unit: the ads' real questions are valid for their exam");
  const bad = (f) => { const x = JSON.parse(JSON.stringify(j)); f(x); return P.valid(x, "msse-4"); };
  check(!P.valid(j, "msse-7") && !bad(x => { x.math = "tex"; }) && !bad(x => { x.qtype = "mcq-multi"; }) && !bad(x => { x.options.pop(); }) && !bad(x => { x.answer = 4; }) && !bad(x => { x.statements = ["a"]; }) && !bad(x => { x.fig = { kind: "svg", src: "x" }; }) && !bad(x => { x.stem = ""; }) && !P.valid(null, "msse-4"), "unit: the wrong exam, maths, another type, not four options, a bad key, statements, an odd figure, no stem: not valid");

  const say = (k, v) => k + (v ? JSON.stringify(v) : "");
  const o = { lang: "mr", numeric: true, paid: true, hook: "H", brand: { name: "ExamStdy", mark: "E" }, say };
  const h = P.cardHtml(j, o);
  check(/data-pre-opt="3"/.test(h) && !/data-pre-opt="4"/.test(h) && />1<\/span>/.test(h) && />4<\/span>/.test(h) && /lp\.fromAd/.test(h) && !/lp\.fromLink/.test(h) && !/is-right|disabled|lpPreResult/.test(h) && h.includes("१ ते १०० संख्यांमध्ये"), "unit: the card: four options numbered 1-4, 'from the ad' for a paid visit, the stem, nothing answered");
  check(/lp\.fromLink/.test(P.cardHtml(j, Object.assign({}, o, { paid: false }))), "unit: an unpaid visit says 'from the link'");
  const a = P.cardHtml(j, Object.assign({}, o, { done: { pick: 0 } }));
  check((a.match(/is-right/g) || []).length >= 1 && /class="lp-opt is-wrong" data-pre-opt="0" disabled/.test(a) && /class="lp-opt is-right" data-pre-opt="1" disabled/.test(a) && /lp\.wrong\{&quot;letter&quot;:&quot;2&quot;\}/.test(a) && /lp\.preWait/.test(a), "unit: a wrong tap on option 1: it is marked wrong, option 2 marked right, 'Not quite. It's 2', and the wait line", a.slice(0, 300));
  const r = P.cardHtml(j, Object.assign({}, o, { done: { pick: 1 } }));
  check(/lp\.right\{&quot;letter&quot;:&quot;2&quot;\}/.test(r) && /lp\.mine\.right/.test(r) && !/is-wrong/.test(r), "unit: a right tap says so");
  const fh = P.cardHtml(jf, Object.assign({}, o, { lang: "mr" }));
  check(/<img src="content-dist\/msse-intel\/img\/[^"]+\.png" alt="[^"]+"/.test(fh) && fh.includes("<br>"), "unit: a figure question draws the picture (with its alt text) and the stem's lines");
  const en = P.cardHtml(qOf("7f0q5zl0je"), Object.assign({}, o, { lang: "en" })), mr = P.cardHtml(qOf("7f0q5zl0je"), o);
  check(/Independence Day is on Friday/.test(en) && /स्वातंत्र्यदिनाला शुक्रवार/.test(mr) && /lang="mr"/.test(mr) && /lang="en"/.test(en), "unit: a payload with a reviewed Marathi translation shows it in Marathi and the English otherwise");
  check(!/<script|onerror/i.test(P.cardHtml(Object.assign({}, j, { stem: "<script>x</script>", options: ["<b>", "a", "b", "c"] }), o)), "unit: text is escaped");

  // The hook lines and option numbering are the packs' own.
  for (const id of Object.keys(P.PACKS)) {
    const pj = JSON.parse(fs.readFileSync(path.join(ROOT, "packs", id, "pack.json"), "utf8"));
    check(JSON.stringify(P.PACKS[id].hook) === JSON.stringify(pj.landing.hook), `unit: ${id}: the card's hook is the pack's landing.hook, English and Marathi`);
    check(P.PACKS[id].numeric === pj.pyq.exams.every(e => e.optionLabels === "numeric"), `unit: ${id}: option numbering matches pyq.exams[].optionLabels`);
  }
  // Every scholarship landing's one-tap question the ads use must show as a card or be left to the landing: no crash.
  const reg = fs.readFileSync(path.join(ROOT, "packs/registry.js"), "utf8");
  check(Object.keys(P.PACKS).every(id => reg.includes(`"id":"${id}"`) && /"category":"scholarship"/.test(reg)), "unit: the exams with a card are scholarship exams in the registry");
};

const newPage = async (browser, viewport, opts) => {
  const o = opts || {};
  const ctx = await (browser.createBrowserContext ? browser.createBrowserContext() : browser.createIncognitoBrowserContext());
  const page = await ctx.newPage();
  const log = L.instrument(page);
  await page.evaluateOnNewDocument((seed) => {
    window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { backend: "mock", paused: false, features: { firstVisit: true }, track: { sink: (e) => { (window.__ev = window.__ev || []).push(e); } } });
    if (seed) for (const [k, v] of Object.entries(seed)) { try { localStorage.setItem(k, v); } catch (_) {} }
  }, o.seed || null);
  await page.setViewport(viewport);
  // Hold the app's big script back, as a slow connection does, so the card can be looked at on its own.
  if (o.hold) {
    await page.setRequestInterception(true);
    page.on("request", (req) => { if (/\/script\.js/.test(req.url())) setTimeout(() => req.continue().catch(() => {}), o.hold); else req.continue().catch(() => {}); });
  }
  return { ctx, page, log };
};
const errs = (log) => log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|mock email|ERR_FAILED|net::|404/.test(c)));
const evs = (page) => page.evaluate(() => (window.__ev || []).filter(e => e.type !== "page_view").map(e => e.type + (e.value !== undefined ? ":" + e.value : "")));

scenarios.browser = async (browser) => {
  for (const w of [360, 390]) {
    const { ctx, page, log } = await newPage(browser, { width: w, height: 740, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, { hold: 8000, seed: MR });
    await page.goto(BASE + "msse-4/?q=" + AD4 + "&utm_source=ig&utm_medium=paid_social", { waitUntil: "domcontentloaded" });
    check(await page.waitForSelector("#lpPreCard .lp-opt", { timeout: 20000 }).then(() => true).catch(() => false), `browser ${w}: the card draws while script.js is still held back`);
    // "held" = script.js has not arrived. window.LANDING is no sign of it: core/landing.js loads
    // (in order) before script.js, so it is defined whenever it wins the race against this check.
    const s = await page.evaluate(() => {
      const opts = [...document.querySelectorAll("#lpPreCard .lp-opt")].map(b => b.getBoundingClientRect());
      const vis = (id) => { const e = document.getElementById(id); return !!e && e.getClientRects().length > 0; };
      return { precard: document.documentElement.dataset.precard, held: !performance.getEntriesByType("resource").some(e => /\/script\.js/.test(e.name)), n: opts.length, bottom: Math.max(...opts.map(r => r.bottom)), vh: innerHeight, scrollW: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
        hook: document.getElementById("lpPreHook").textContent, pill: document.querySelector("#lpPreCard .lp-pill").textContent, auth: vis("authScreen"), app: vis("appMain"), lang: document.documentElement.lang,
        small: opts.every(r => r.height >= 44) };
    });
    check(s.precard === "1" && s.held && s.n === 4 && s.bottom <= s.vh && s.scrollW <= s.cw && !s.auth && !s.app && s.small, `browser ${w}: four options (each 44px or taller) on the first screen, no sideways scroll, no other part of the page showing, the app's scripts not loaded yet`, s);
    check(/^प्राथमिक शिष्यवृत्ती परीक्षा/.test(s.hook) && s.pill === "जाहिरातीतला प्रश्न", `browser ${w}: Marathi first: the hook and the 'question from the ad' pill`, s);
    await page.screenshot({ path: path.join(L.SHOTS, `precard-${w}.png`) });
    // One tap: right or wrong at once.
    await page.touchscreen.tap(...(await page.$eval("#lpPreCard .lp-opt", b => { const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })));
    const t = await page.waitForSelector("#lpPreResult", { timeout: 5000 }).then(() => true).catch(() => false);
    const res = await page.evaluate(() => ({ text: (document.getElementById("lpPreResult") || {}).textContent, wait: (document.getElementById("lpPreWait") || {}).textContent, off: [...document.querySelectorAll("#lpPreCard .lp-opt")].every(b => b.disabled) }));
    check(t && /उत्तर चुकले. बरोबर उत्तर २\./.test(res.text) && /पुढचा प्रश्न येत आहे/.test(res.wait) && res.off, `browser ${w}: a tap on option 1 (wrong) shows 'उत्तर चुकले. बरोबर उत्तर २.', and the wait line`, res);
    // The landing takes over with that answer in.
    check(await page.waitForSelector("#lpCard #lpResult", { timeout: 60000 }).then(() => true).catch(() => false), `browser ${w}: the landing takes over with the answer already in`);
    const h = await page.evaluate(() => ({ state: LANDING.state(), pre: !!document.getElementById("lpPreCard"), precard: document.documentElement.dataset.precard || null, preHidden: document.getElementById("preCard").hidden, wrong: !!document.querySelector("#lpCard .lp-opt.is-wrong"), right: !!document.querySelector("#lpCard .lp-opt.is-right") }));
    check(h.state && h.state.picks[0] === 0 && h.state.i === 0 && !h.pre && !h.precard && h.preHidden && h.wrong && h.right, `browser ${w}: landing Q1 shows option 1 wrong and 2 right, the card and the hold are gone`, h);
    await sleep(300);
    const e = await evs(page);
    const n = (k) => e.filter(x => x === k).length;
    check(n("lp_shown") === 1 && n("lp_q_shown:1") === 1 && n("lp_answered:1") === 1 && n("qlink_answered") === 1, `browser ${w}: lp_shown, lp_q_shown 1, lp_answered 1 and qlink_answered each counted once`, e);
    check(errs(log).length === 0, `browser ${w}: no page errors`, errs(log).slice(0, 3));
    await ctx.close();
  }

  // A figure question (msse-7).
  {
    const { ctx, page, log } = await newPage(browser, { width: 360, height: 740, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, { hold: 3000, seed: MR });
    await page.goto(BASE + "msse-7/?q=" + AD7, { waitUntil: "domcontentloaded" });
    check(await page.waitForSelector("#lpPreCard .lp-opt", { timeout: 20000 }).then(() => true).catch(() => false), "browser msse-7: the figure question's card draws");
    await page.waitForFunction(() => { const i = document.querySelector("#lpPreCard img"); return i && i.complete && i.naturalWidth > 0; }, { timeout: 20000 }).catch(() => null);
    const f = await page.evaluate(() => { const i = document.querySelector("#lpPreCard img"); const r = i.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), vh: innerHeight, scrollW: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, pill: document.querySelector("#lpPreCard .lp-pill").textContent }; });
    check(f.w > 0 && f.h > 0 && f.h <= f.vh * 0.4 && f.scrollW <= f.cw && f.pill === "लिंकमधला प्रश्न", "browser msse-7: the picture shows (at most 38% of the screen high), no sideways scroll, and an unpaid visit says 'the question from the link'", f);
    await page.waitForSelector("#lpCard", { timeout: 60000 });
    check(await page.evaluate(() => !document.documentElement.dataset.precard && !document.querySelector("#lpPreCard")), "browser msse-7: the landing took over");
    check(errs(log).length === 0, "browser msse-7: no page errors", errs(log).slice(0, 3));
    await ctx.close();
  }

  // No card: a returning device, an unknown question, the test switch; the page is the landing as before.
  const none = [
    ["a device with a remembered account", "msse-4/?q=" + AD4, { seed: { "satprep:account": JSON.stringify({ id: "u1", email: "a@example.com" }) } }],
    ["an id with no question file", "msse-4/?q=zzzzzzzzzz", {}],
    ["no ?q=", "msse-4/", {}],
    ["a question that needs maths", "msse-4/?q=" + (() => { const f = fs.readdirSync(path.join(ROOT, "content-dist/q")).find(n => { try { const j = JSON.parse(fs.readFileSync(path.join(ROOT, "content-dist/q", n), "utf8")); return j.math !== "none" && (j.packs || []).includes("msse-4") && j.qtype === "mcq-single"; } catch (_) { return false; } }); return f ? f.replace(".json", "") : "zzzzzzzzzz"; })(), {}],
  ];
  for (const [what, url, o] of none) {
    const { ctx, page, log } = await newPage(browser, { width: 360, height: 740, isMobile: true, hasTouch: true }, o);
    await page.goto(BASE + url, { waitUntil: "domcontentloaded" });
    const landed = await page.waitForSelector("#lpCard, #authScreen:not([hidden])", { timeout: 60000 }).then(() => true).catch(() => false);
    const s = await page.evaluate(() => ({ precard: document.documentElement.dataset.precard || null, pre: !!document.getElementById("lpPreCard"), card: !!document.getElementById("lpCard") }));
    check(landed && !s.pre && !s.precard, `browser: ${what}: no card, the page as before`, s);
    check(errs(log).length === 0, `browser: ${what}: no page errors`, errs(log).slice(0, 3));
    await ctx.close();
  }
};

(async () => {
  const want = process.argv.slice(2);
  const run = want.length ? want : Object.keys(scenarios);
  let server = null;
  if (run.includes("browser")) { const PUB = RS.build(); ({ server } = await RS.start({ port: PORT, dir: PUB })); }
  try {
    for (const name of run) {
      if (!scenarios[name]) { check(false, "unknown scenario " + name); continue; }
      console.log("\n== " + name);
      try {
        if (name === "browser") {
          const { browser } = await L.launch({ exam: null, autologin: false });
          try { await scenarios.browser(browser); } finally { await browser.close(); }
        } else await scenarios[name]();
      } catch (e) { check(false, name + " crashed", String(e && e.stack || e).slice(0, 600)); }
    }
  } finally { if (server) server.close(); }
  process.exit(L.summary() ? 1 : 0);
})();
