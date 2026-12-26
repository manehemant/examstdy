#!/usr/bin/env node
/*
 * Scholarship lows 4 (backlog 0e, 2026-12-09): the tester's lows on production 77854823.
 *
 *   node tests/scholar-lows4-test.js          Node checks, then the browser
 *   node tests/scholar-lows4-test.js node     Node checks only
 *
 * Node:
 *   - L2: styles.css takes the stacked tables' "Questions: " label from a variable that
 *     :root[lang="mr"] sets to "प्रश्न: " (no hard-coded English content left);
 *   - L3: the update banner's words have Marathi (update.ready / reload / dismiss), and the
 *     translator turns index.html's banner text into it;
 *   - nav: .home-nav-link has min-width 44px;
 *   - plan reason: the Marathi plan.new / plan.newN / plan.weak / plan.sharp put the chapter name
 *     after a colon, with no detached postposition ("… चा", "… चे").
 * Browser (tests/route-server.js build, port SCHOLAR_LOWS4_PORT, default 5911; mock backend), at
 * 360x640 in Marathi and English:
 *   - L1: Large text, msse-7: after a report is sent, the title, its X and Close are all fully
 *     visible inside the dialog with no scrolling; only the picked reason is left; reopening
 *     brings every reason back;
 *   - L2: msse-7's pattern table shows "प्रश्न: " / "Questions: " before its count;
 *   - L3: the update banner reads Marathi / English;
 *   - nav: the home page's "Exams" link is at least 44x44;
 *   - plan reason: a msse-4 task's reason reads "अजून फारसा सराव न झालेला घटक: <chapter>." in
 *     Marathi and "You haven't practiced <chapter> much yet." in English.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const L = require("./lib");
const { check, info } = L;

const ROOT = L.ROOT;
const PORT = Number(process.env.SCHOLAR_LOWS4_PORT || 5911);
const NODE_ONLY = process.argv[2] === "node";
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const PHONE = { width: 360, height: 640, isMobile: true, hasTouch: true, deviceScaleFactor: 1 };
const LANGS = ["mr", "en"];

function nodeChecks() {
  const css = read("styles.css");
  check(!/content:\s*"Questions: "/.test(css) && /\.eh-table td:nth-of-type\(1\)::before \{ content: var\(--eh-q-label\)/.test(css) &&
    /:root \{ --eh-q-label: "Questions: "; \}/.test(css) && /:root\[lang="mr"\] \{ --eh-q-label: "\\092A\\094D\\0930\\0936\\094D\\0928: "; \}/.test(css),
    "L2: the stacked tables' label is a variable: \"Questions: \" in English, \"प्रश्न: \" in Marathi");
  check(/\.home-nav-link \{[^}]*min-height: 44px;[^}]*min-width: 44px;/.test(css), "nav: .home-nav-link has min-height and min-width 44px");

  const store = {};
  const ctx = { console, localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } } };
  ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(read("core/strings.js"), ctx, { filename: "core/strings.js" });
  vm.runInContext(read("core/i18n.js"), ctx, { filename: "core/i18n.js" });
  const I = ctx.I18N, S = ctx.I18N_STRINGS;
  check(S["update.ready"] && S["update.ready"].en === "A new version of {brand} is ready." && S["update.ready"].mr === "{brand} ची नवी आवृत्ती तयार आहे." &&
    S["update.reload"].mr === "पुन्हा उघडा" && S["update.dismiss"].mr === "बंद करा", "L3: the update banner's words have Marathi");
  const html = read("index.html");
  check(/<span>A new version of <span data-brand><\/span> is ready\.<\/span>\s*<button id="updateReload"[^>]*>Reload<\/button>\s*<button id="updateDismiss"[^>]*aria-label="Dismiss"/.test(html),
    "L3: index.html's banner text matches the entries' English (so the translator finds it)");

  I.set("mr");
  const name = "आकृतीचे पृथक्करण";
  const cases = [
    ["You haven't practiced " + name + " much yet.", "अजून फारसा सराव न झालेला घटक: " + name + "."],
    ["You haven't practiced " + name + " much yet (3 answered).", "अजून फारसा सराव न झालेला घटक: " + name + " (३ सोडवले)."],
    ["Your weakest area lately: 40% right on your last 10 " + name + " questions.", "अलीकडचा सर्वात कच्चा भाग: " + name + ". शेवटच्या १० प्रश्नांपैकी ४०% बरोबर."],
    ["Keep it sharp: 90% right on your last 10 " + name + " questions.", "तयारी टिकवा: " + name + ". शेवटच्या १० प्रश्नांपैकी ९०% बरोबर."],
  ];
  for (const [en, mr] of cases) check(I.translate(en) === mr, "plan reason: \"" + en.slice(0, 40) + "…\" reads naturally in Marathi", I.translate(en));
  const planMr = ["plan.new", "plan.newN", "plan.weak", "plan.sharp"].map(k => S[k].mr).join(" | ");
  check(!/\{name\} च[ाेी]/.test(planMr), "plan reason: no Marathi plan reason puts a detached postposition after {name}", planMr);
  I.set("en");
  check(I.translate("You haven't practiced Statistics much yet.") === null, "plan reason: English keeps coach.js's sentence as it is");

  const report = read("core/report.js");
  check(/l\.hidden = !\(r && r\.checked\)/.test(report) && /\.report-reason"\)\.forEach\(l => \{ l\.hidden = false; \}\)/.test(report),
    "L1: after sending, the reasons not picked fold away, and open() brings them back");
}

async function openPage(browser, base, url, lang, errors, font) {
  const page = await browser.newPage();
  page.on("pageerror", err => errors.push(url + " " + lang + ": " + err.message));
  page.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource|net::/.test(m.text())) errors.push(url + " " + lang + ": " + m.text()); });
  await page.evaluateOnNewDocument((lang, font) => {
    try {
      if (!sessionStorage.getItem("lw4.seeded")) {
        localStorage.setItem("examstdy.lang", lang);
        if (font) localStorage.setItem("sat-prep-settings", JSON.stringify({ theme: "light", fontSize: font }));
        sessionStorage.setItem("lw4.seeded", "1");
      }
    } catch (_) {}
  }, lang, font || null);
  await page.setViewport(PHONE);
  await page.goto(base + url, { waitUntil: "load" });
  return page;
}
async function ready(page) {
  await page.waitForFunction(() => { const s = document.getElementById("examHome"); return s && !s.hidden; }, { timeout: 30000 });
  if (await page.waitForSelector('#ehMediumCard [data-medium="mr"]', { timeout: 4000 }).catch(() => null)) await page.click('#ehMediumCard [data-medium="mr"]');
  await page.waitForFunction(() => window.RUNNER && RUNNER.pack && RUNNER.pack() && document.querySelector("[data-pf-auto]"), { timeout: 30000 });
}
const settle = (ms) => L.sleep(ms || 250);

// ── L1: Large text, after Send: title, X and Close all visible, no scroll ──
async function reportChecks(browser, base, errors) {
  for (const lang of LANGS) {
    const page = await openPage(browser, base, "msse-7/", lang, errors, "l");
    await ready(page);
    const font = await page.evaluate(() => document.documentElement.getAttribute("data-font-size"));
    check(font === "l", `L1: msse-7 ${lang}: the page is at Large text`, font);
    await page.click("[data-pf-auto]");
    await page.waitForSelector("#pfOptions .option", { visible: true, timeout: 30000 });
    await page.click("#pfOptions .option");
    await page.click("#pfSubmit");
    await page.waitForSelector("#pfFeedback:not([hidden]) .report-link", { timeout: 10000 });
    await page.click("#pfFeedback .report-link");
    await page.waitForSelector("#reportDialog[open]", { timeout: 5000 });
    await page.click('#reportDialog input[name="reportReason"][value="typo"]');
    await page.type("#reportComment", "abc");
    await page.click("#reportSend");
    await page.waitForFunction(() => { const s = document.getElementById("reportStatus"); return s && !s.hidden && s.textContent; }, { timeout: 10000 });
    await settle(250);
    const r = await page.evaluate(() => {
      const d = document.getElementById("reportDialog"), box = (id) => { const e = document.getElementById(id).getBoundingClientRect(); return [Math.round(e.top), Math.round(e.bottom), Math.round(e.left), Math.round(e.right)]; };
      const dr = d.getBoundingClientRect(), cs = getComputedStyle(d);
      const inner = [Math.round(dr.top + parseFloat(cs.borderTopWidth)), Math.round(dr.bottom - parseFloat(cs.borderBottomWidth))];
      return { ih: innerHeight, iw: innerWidth, d: inner, scrolled: d.scrollTop, title: box("reportTitle"), x: box("reportClose"), close: box("reportCancel"), status: box("reportStatus"),
        text: document.getElementById("reportCancel").textContent, focus: document.activeElement === document.getElementById("reportCancel"),
        reasons: [...d.querySelectorAll(".report-reason")].filter(l => !l.hidden).map(l => l.querySelector("input").value) };
    });
    info(`L1 report sent at 360x640 Large (${lang}): ` + JSON.stringify(r));
    const inside = (b) => b[0] >= Math.max(0, r.d[0]) && b[1] <= Math.min(r.ih, r.d[1]) && b[2] >= 0 && b[3] <= r.iw;
    check(r.text === (lang === "mr" ? "बंद करा" : "Close") && r.focus, `L1: msse-7 ${lang} Large: the report is sent and Close has focus`, r);
    check(r.scrolled === 0, `L1: msse-7 ${lang} Large: the dialog is not scrolled`, r.scrolled);
    check(inside(r.title) && inside(r.x), `L1: msse-7 ${lang} Large: the "Report a problem" title and its X are fully visible`, r);
    check(inside(r.close) && inside(r.status), `L1: msse-7 ${lang} Large: Close and the thanks line are fully visible`, r);
    check(r.reasons.length === 1 && r.reasons[0] === "typo", `L1: msse-7 ${lang}: only the picked reason is left once sent`, r.reasons);
    await page.keyboard.press("Escape");
    const again = await page.evaluate(() => { document.querySelector("#pfFeedback .report-link").click(); const d = document.getElementById("reportDialog"); const r = { shown: [...d.querySelectorAll(".report-reason")].filter(l => !l.hidden).length, all: d.querySelectorAll(".report-reason").length, send: !document.getElementById("reportSend").hidden, comment: !document.querySelector(".report-comment").hidden }; REPORT.close(); return r; });
    check(again.shown === again.all && again.all > 1 && again.send && again.comment, `L1: msse-7 ${lang}: opening the dialog again shows every reason, the comment box and Send`, again);
    await page.close();
  }
}

// ── L2, L3 and the plan reason on the exam page ──
async function pageChecks(browser, base, errors) {
  for (const lang of LANGS) {
    const page = await openPage(browser, base, "msse-7/", lang, errors);
    await ready(page);
    // L2: the pattern table's stacked label.
    const t = await page.evaluate(() => {
      document.querySelectorAll("#examHome details.eh-more").forEach(d => { d.open = true; });
      const td = [...document.querySelectorAll("#examHome details.eh-more .eh-table tbody td:first-of-type")].find(e => e.getClientRects().length);
      return { found: !!td, before: td ? getComputedStyle(td, "::before").content : null, text: td ? td.textContent : null, lang: document.documentElement.lang };
    });
    info(`L2 msse-7 ${lang} 360: ` + JSON.stringify(t));
    const want = lang === "mr" ? '"प्रश्न: "' : '"Questions: "';
    check(t.found && t.before === want && t.lang === lang, `L2: msse-7 ${lang} 360: the pattern table's count reads ${want} before it`, t);

    // L3: the update banner.
    const b = await page.evaluate(async () => {
      const el = document.getElementById("updateBanner");
      el.hidden = false;
      await new Promise(r => setTimeout(r, 100));
      const out = { text: el.querySelector("span").textContent.replace(/\s+/g, " ").trim(), reload: document.getElementById("updateReload").textContent.trim(), dismiss: document.getElementById("updateDismiss").getAttribute("aria-label") };
      el.hidden = true;
      return out;
    });
    info(`L3 msse-7 ${lang} banner: ` + JSON.stringify(b));
    if (lang === "mr") check(/^\S+ ची नवी आवृत्ती तयार आहे\.$/.test(b.text) && b.reload === "पुन्हा उघडा" && b.dismiss === "बंद करा", "L3: msse-7 mr: the update banner reads Marathi", b);
    else check(/^A new version of \S+ is ready\.$/.test(b.text) && b.reload === "Reload" && b.dismiss === "Dismiss", "L3: msse-7 en: the update banner reads English", b);
    await page.close();
  }

  // Plan reason: a msse-4 task kept as coach.js writes it, read in each language.
  for (const lang of LANGS) {
    const page = await openPage(browser, base, "msse-4/", lang, errors);
    await ready(page);
    const r = await page.evaluate(async () => {
      const p = RUNNER.pack(), C = RUNNER.ctxFor(p);
      const key = STORAGE_KEYS.packKey(p.id, "plan");
      let s = JSON.parse(localStorage.getItem(key) || "null");
      if (!s || !Array.isArray(s.tasks)) { document.querySelector("[data-pf-task]").click(); for (let i = 0; i < 200 && !RUNNER.state(); i++) await new Promise(r => setTimeout(r, 50)); s = JSON.parse(localStorage.getItem(key)); }
      const ch = C.order.find(c => (C.chapter[c].by.medium || 0) >= 2) || C.order[0];
      const c = C.chapter[ch], series = C.series.find(x => x.chapters.includes(ch));
      const t = { id: "set:" + series.key + ":" + ch + ":medium:5:lw4", kind: "set", section: series.key, topics: [ch], difficulty: "medium", length: 5,
        label: "5-question " + series.label + " set: " + c.name + ", medium", why: "You haven't practiced " + c.name + " much yet." };
      s.tasks = s.tasks.filter(x => x.id !== t.id).concat([t]);
      localStorage.setItem(key, JSON.stringify(s));
      const back = document.getElementById("pfBack");
      if (back && !document.getElementById("pfQuiz").hidden) { window.confirm = () => true; back.click(); }
      RUNNER.renderHome(p);
      await new Promise(r => setTimeout(r, 300));
      const b = document.querySelector(`[data-pf-task="${t.id}"]`);
      return { name: c.name, why: b ? (b.closest(".pf-task").querySelector(".pf-task-why") || {}).textContent || "" : null };
    });
    info(`plan reason msse-4 ${lang}: ` + JSON.stringify(r));
    if (lang === "mr") check(r.why === "अजून फारसा सराव न झालेला घटक: " + r.name + "." && !/[A-Za-z]/.test(r.why), "plan reason: msse-4 mr: \"अजून फारसा सराव न झालेला घटक: <chapter>.\"", r);
    else check(r.why === "You haven't practiced " + r.name + " much yet.", "plan reason: msse-4 en: the English sentence is unchanged", r);
    await page.close();
  }
}

// ── Nav: the home page's "Exams" link is a full tap target ──
// The top bar is the signed-out visitor's home (onboarding-test's "search page"), so a browser
// without the autologin, on the mock backend. Production's scholarship-only home hides these
// links (body[data-home="scholarship"]); they show when other exams are on offer.
async function navChecks(base, errors) {
  const { browser } = await L.launch({ autologin: false, exam: null, viewport: PHONE });
  try {
    for (const lang of LANGS) await navLang(browser, base, lang, errors);
  } finally { await browser.close(); }
}
async function navLang(browser, base, lang, errors) {
  {
    for (const w of [360, 390]) {
      const page = await browser.newPage();
      page.on("pageerror", err => errors.push("home " + lang + ": " + err.message));
      // paused: false, as onboarding-test: the scholarship-only home hides these links altogether.
      await page.evaluateOnNewDocument((lang) => { window.SATPREP_TEST_HOOK = { backend: "mock", paused: false, features: { firstVisit: true, examSwitcher: true } }; try { localStorage.setItem("examstdy.lang", lang); } catch (_) {} }, lang);
      await page.setViewport(Object.assign({}, PHONE, { width: w }));
      await page.goto(base, { waitUntil: "load" });
      await page.waitForFunction(() => [...document.querySelectorAll(".home-nav-link")].some(e => e.getClientRects().length), { timeout: 30000 }).catch(() => null);
      await settle(300);
      const links = await page.evaluate(() => [...document.querySelectorAll(".home-nav-link")].filter(e => e.getClientRects().length).map(e => { const r = e.getBoundingClientRect(); return { text: e.textContent.trim(), w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 }; }));
      info(`nav ${lang} ${w}: ` + JSON.stringify(links));
      check(links.length > 0 && links.every(l => l.w >= 44 && l.h >= 44), `nav: home ${lang} ${w}: every top-bar link is at least 44x44`, links);
      const doc = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      check(doc <= 0, `nav: home ${lang} ${w}: no sideways scroll`, doc);
      await page.close();
    }
  }
}

async function browserChecks() {
  const RS = require("./route-server");
  const pub = RS.build();
  const { server } = await RS.start({ port: PORT, dir: pub });
  const base = "http://127.0.0.1:" + PORT + "/";
  const errors = [];
  const { browser } = await L.launch({ exam: null, viewport: { width: 1280, height: 900 } });
  try {
    await reportChecks(browser, base, errors);
    await pageChecks(browser, base, errors);
    await navChecks(base, errors);
  } finally {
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
