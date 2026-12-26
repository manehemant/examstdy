#!/usr/bin/env node
/*
 * Scholarship polish release 2 (scholar-polish-2, 2026-12-09): the parked
 * msse-polish-2 fixes (a2deebd8, 279d8b88) ported onto production 5f7a6163,
 * plus the two tester lows of 8792eea4.
 *
 *   node tests/msse-polish2-test.js          Node checks, then the browser
 *   node tests/msse-polish2-test.js node     Node checks only
 *
 * Node:
 *   - fix 2: a plan line with one question reads "१ प्रश्नाचा संच" in Marathi
 *     (medium, hard, mixed); 2, 6, 10, 11 and 21 keep "प्रश्नांचा"; English is
 *     unchanged ("1-question …"); core/i18n.js's new order (most fixed text
 *     first) picks the same entry as the old one (longest first) for every
 *     other entry's English, filled with sample values;
 *   - fix 3: no birth-year control left in index.html, account.js or
 *     styles.css (no #acctBirth, no year picker, no "under 18" line), and
 *     backend.js's minor-year words name no age; privacy.html no longer claims
 *     a Settings birth-year control and its correction sentence names no age
 *     (compliance N4);
 *   - fix 4: the Settings add box's label and placeholder have Marathi;
 *   - fix 5: core/strings.js defines "set.medium" once; Settings' "Medium" and a
 *     "<label> · Medium" set title still read "मध्यम";
 *   - fix 6: tests/route-server.js records forward-slash paths (checked in the
 *     browser half, on a real request); qtypes-e22 serves its own tree.
 * Browser (a Render-like build, tests/route-server.js, port MSSE_POLISH2_PORT,
 * default 5757; the mock backend's autologin account: country US, a stored
 * birth year):
 *   - fix 1: msse-7 in Marathi, last sync 3 days ago: Settings' sync line has
 *     the Marathi date; English chosen inside Settings, it reads "Progress
 *     synced …" at once (and the account line "United States · born …");
 *     Marathi again, Marathi again;
 *   - fix 3 and 4: Marathi Settings: no birth-year control or "Birth year"
 *     words, the country in Marathi ("युनायटेड स्टेट्स"), "जन्मवर्ष <year>",
 *     the add box's Marathi placeholder; no sideways scroll at 360 px;
 *   - fix 4: signed out, the home page's "Why ExamStdy" link reads
 *     "ExamStdy च का?" in Marathi (and still does a moment later), and
 *     "Why ExamStdy" again in English;
 *   - L-a (tester, 8792eea4): the sign-in and sign-up screens' "Trademarks and
 *     disclaimers →" link is centred in line with the Privacy link (1366 and
 *     360, Marathi and English);
 *   - L-b (tester, 8792eea4): on the /msse-7/ and /msse-4/ landings at 360 and
 *     390, no line of the card's source label holds a number alone (Marathi
 *     "प्रश्न ३२" stays together); English labels are unchanged.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const L = require("./lib");
const { check, info } = L;

const ROOT = L.ROOT;
const PORT = Number(process.env.MSSE_POLISH2_PORT || 5757);
const NODE_ONLY = process.argv[2] === "node";
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const DEVA = (s) => String(s).replace(/\d/g, d => "०१२३४५६७८९"[d]);

function i18nRealm() {
  const store = {};
  const ctx = { console, localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } } };
  ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(read("core/strings.js"), ctx, { filename: "core/strings.js" });
  vm.runInContext(read("core/i18n.js"), ctx, { filename: "core/i18n.js" });
  return ctx;
}

function nodeChecks() {
  const ctx = i18nRealm();
  const S = ctx.I18N_STRINGS, I = ctx.I18N;

  // ── Fix 2: one question, singular ──
  I.set("mr");
  for (const [d, mr] of [["medium", "मध्यम"], ["hard", "कठीण"], ["mixed", "मिश्र"]]) {
    const one = I.translate(`1-question Paper 2 set: Creative writing, ${d}`);
    check(typeof one === "string" && one.includes("१ प्रश्नाचा संच") && !one.includes("प्रश्नांचा") && one.endsWith(", " + mr), `fix 2: mr, ${d}: one question reads "१ प्रश्नाचा संच"`, one);
    for (const n of [2, 6, 10, 11, 21]) {
      const many = I.translate(`${n}-question Paper 2 set: Creative writing, ${d}`);
      if (!(typeof many === "string" && many.includes(DEVA(n) + " प्रश्नांचा संच"))) { check(false, `fix 2: mr, ${d}: ${n} questions keep "प्रश्नांचा"`, many); break; }
      if (n === 21) check(true, `fix 2: mr, ${d}: 2, 6, 10, 11 and 21 questions keep "N प्रश्नांचा संच"`);
    }
  }
  I.set("en");
  check(I.translate("1-question Paper 2 set: Creative writing, medium") === null && S["plan.set1Medium"].en === "1-question {label} set: {name}, medium",
    "fix 2: English is unchanged (\"1-question …\" is what the page writes; nothing translates it)");

  // The new match order changes nothing else: every entry's English, filled with sample values,
  // finds the same entry first by "most fixed text" as by the old "longest English".
  // (core/i18n.js WORDS, as on production: "email" is a word part since 2026-12-09.)
  const WORDS = new Set(["exam", "set", "name", "notice", "body", "stage", "letter", "category", "label", "list", "t", "email"]);
  check(/const WORDS = new Set\(\["exam", "set", "name", "notice", "body", "stage", "letter", "category", "label", "list", "t", "email"\]\)/.test(read("core/i18n.js")), "fix 2: this suite's copy of core/i18n.js WORDS is current");
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pats = [];
  for (const [k, e] of Object.entries(S)) {
    if (!e || e.dom === false || typeof e.en !== "string") continue;
    const en = e.en.replace(/\s+/g, " ").trim();
    if (en.includes("{brand}") || !/\{\w+\}/.test(en)) continue;
    const re = new RegExp("^" + en.split(/(\{\w+\})/).map(p => { const m = /^\{(\w+)\}$/.exec(p); return !m ? reEsc(p) : WORDS.has(m[1]) ? "(.+?)" : "([+\\-−–]?[\\d.,:/%]*\\d[\\d.,:/%]*)"; }).join("") + "$");
    pats.push({ k, en, re, len: en.length, fixed: en.replace(/\{\w+\}/g, "").length });
  }
  const oldOrder = [...pats].sort((a, b) => b.len - a.len), newOrder = [...pats].sort((a, b) => b.fixed - a.fixed || b.len - a.len);
  const moved = [];
  for (const [num, word] of [["7", "Foo"], ["1", "Mixed"], ["12", "Algebra · Hard"], ["1", "x"], ["3.5", "Paper 1"]]) {
    for (const p of pats) {
      const s = p.en.replace(/\{(\w+)\}/g, (m, n) => (WORDS.has(n) ? word : num));
      const a = oldOrder.find(q => q.re.test(s)), b = newOrder.find(q => q.re.test(s));
      if (a !== b && !(/^plan\.set(Medium|Hard|Mixed)$/.test(a.k) && /^plan\.set1/.test(b.k) && /^1-question /.test(s))) moved.push(s + ": " + a.k + " -> " + b.k);
    }
  }
  check(moved.length === 0, `fix 2: core/i18n.js's order picks the same entry as before for all ${pats.length} patterned entries, except "1-question …" (now the singular)`, moved.slice(0, 5));

  // ── Fix 3: no birth-year control ──
  const html = read("index.html"), acctJs = read("account.js"), be = read("backend.js"), css = read("styles.css");
  check(!/acctBirth|acct-birth/.test(html + css) && !/acctBirth|renderBirthYear/.test(acctJs), "fix 3: index.html, styles.css and account.js have no Settings birth-year control (#acctBirth, its picker, renderBirthYear)");
  check(!/If your birth year is wrong and you're under 18/.test(acctJs + be), "fix 3: the \"…you're under 18, email privacy@\" line is gone from account.js and backend.js");
  const minor = /const MINOR_YEAR_TEXT = "([^"]+)"/.exec(be);
  check(minor && minor[1] === "To change your birth year, email privacy@examstdy.com." && !/18|adult|age\b/i.test(minor[1]), "fix 3: backend.js's minor-year words are neutral (\"To change your birth year, email privacy@examstdy.com.\")", minor && minor[1]);
  // Compliance N4: the privacy notice no longer offers the Settings control that fix 3 removed.
  // Since scholar-fixes-7 the parent page has no birth-year Edit either, so the row's correction
  // sentence names privacy@ only (the parent-page parenthesis went with it).
  const priv = read("privacy.html").replace(/\s+/g, " ");
  const byRow = (/<tr><td>Birth year and country[\s\S]*?<\/tr>/.exec(priv) || [""])[0];
  check(!/birth year in Settings|in Settings \(or on the parent page\)|keeps you 18 or over|If your birth year is wrong and you're under 18|change it on the parent page/.test(priv)
    && byRow.includes("To correct your birth year, email privacy@examstdy.com. Your country can't be changed."),
    "N4: privacy.html claims no Settings or parent-page birth-year control; to correct a birth year, email privacy@", byRow.slice(0, 120));
  // "Last updated" is the day of the latest change (2026-12-13: Facebook sign-in, release funnel-2; the pin is in phase4c-unit-test.js).
  const brand = read("supabase/functions/_shared/brand.js");
  check(/const PRIVACY_UPDATED = "2026-12-13";/.test(brand), "N4: brand.js PRIVACY_UPDATED is the day of the change (2026-12-13)");

  // ── Fix 4: the add box ──
  I.set("mr");
  check(I.translate("Parent or tutor email") === "पालक किंवा शिक्षकांचा ईमेल" && I.translate("parent@example.com") === "ईमेल पत्ता", "fix 4: the add box's label and placeholder have Marathi");
  check(I.translate("Signed in with email · युनायटेड स्टेट्स · born 1996") === "ईमेलने साइन इन · युनायटेड स्टेट्स · जन्मवर्ष १९९६", "fix 4: the account line with the Marathi country name reads all Marathi");

  // ── Fix 5: one set.medium ──
  const src = read("core/strings.js");
  check((src.match(/"set\.medium":/g) || []).length === 1 && S["set.medium"].en === "Medium", "fix 5: core/strings.js defines \"set.medium\" once (Settings' \"Medium\")");
  const title = I.translate("Paper 1 · Medium");
  check(I.translate("Medium") === "मध्यम" && typeof title === "string" && title.endsWith(" · मध्यम"), "fix 5: \"Medium\" and a \"<label> · Medium\" set title still read \"मध्यम\"", title);
  // Other duplicate keys, for the record (not this release's).
  const keys = [...src.matchAll(/^\s*"([\w.]+)":\s*\{/gm)].map(m => m[1]);
  const dup = keys.filter((k, i) => keys.indexOf(k) !== i);
  info("duplicate keys left in core/strings.js: " + (dup.join(", ") || "none"));
  I.set("en");

  // ── Fix 6: qtypes-e22 serves its own tree ──
  const e22 = read("tests/qtypes-e22-test.js");
  check(/E22_PORT/.test(e22) && /serveStatic\(ROOT, OWN_PORT\)/.test(e22) && !/const \{[^}]*\bBASE\b[^}]*\} = L;/.test(e22), "fix 6: tests/qtypes-e22-test.js serves this tree on E22_PORT, not BASE_URL");
}

// ── Browser ──
async function settingsChecks(browser, base, requests, errors) {
  const page = await browser.newPage();
  page.on("pageerror", err => errors.push("settings: " + err.message));
  page.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource|net::/.test(m.text())) errors.push("settings: " + m.text()); });
  await page.evaluateOnNewDocument(() => { try { localStorage.setItem("examstdy.lang", "mr"); } catch (_) {} });
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto(base + "msse-7/", { waitUntil: "load" });
  await page.waitForFunction(() => { const s = document.getElementById("examHome"); return s && !s.hidden; }, { timeout: 30000 });
  const hit = requests.find(r => r.path === "/msse-7/");
  check(hit && hit.file === "msse-7/index.html", "fix 6: tests/route-server.js records the file with forward slashes (msse-7/index.html)", hit);

  // A sync has happened; then the clock moves 3 days on, so the line shows a date.
  await page.evaluate(() => document.getElementById("settingsBtn").click());
  await page.waitForFunction(() => document.getElementById("settingsDialog").open && /सिंक झाली|Progress synced/.test(document.getElementById("acctSync").textContent), { timeout: 20000 }).catch(() => {});
  await page.evaluate(() => { const real = Date.now.bind(Date); Date.now = () => real() + 3 * 86400000; document.getElementById("settingsClose").click(); });
  await page.evaluate(() => document.getElementById("settingsBtn").click());
  await L.sleep(400);
  const read1 = () => page.evaluate(() => ({
    sync: document.getElementById("acctSync").textContent, meta: document.getElementById("acctMeta").textContent,
    ph: document.getElementById("acctAddEmail").getAttribute("placeholder"), label: document.querySelector('label[for="acctAddEmail"]').textContent,
    control: !!document.querySelector("#acctBirth, #acctBirthEdit, #acctBirthSelect"), text: document.getElementById("settingsDialog").innerText,
    lang: document.documentElement.lang, open: document.getElementById("settingsDialog").open,
  }));
  const mr = await read1();
  info("Settings mr: " + JSON.stringify({ sync: mr.sync, meta: mr.meta, ph: mr.ph, label: mr.label }));
  check(/^प्रगती .*डिसेंबर|^प्रगती .*जानेवारी|^प्रगती .* रोजी सिंक झाली\./.test(mr.sync) && !/[A-Za-z]/.test(mr.sync), "fix 1: Marathi Settings, synced 3 days ago: the line has the Marathi date", mr.sync);
  check(!mr.control && !/Birth year|United States|under 18|18 or older/i.test(mr.text), "fix 3/4: Marathi Settings: no birth-year control, no \"Birth year\", \"United States\" or age wording", mr.text.match(/Birth year|United States|under 18|18 or older/i));
  check(mr.meta.includes("युनायटेड स्टेट्स") && /जन्मवर्ष [०-९]{4}/.test(mr.meta) && !/[A-Za-z]/.test(mr.meta.replace("Google", "")), "fix 4: the account line in Marathi: the country's Marathi name and \"जन्मवर्ष <year>\"", mr.meta);
  check(mr.ph === "ईमेल पत्ता" && mr.label === "पालक किंवा शिक्षकांचा ईमेल", "fix 4: the add box's placeholder and label in Marathi", { ph: mr.ph, label: mr.label });

  // English chosen inside Settings: the lines follow at once.
  await page.click('#settingsLang input[name="uiLang"][value="en"]');
  await L.sleep(400);
  const en = await read1();
  info("Settings en: " + JSON.stringify({ sync: en.sync, meta: en.meta, ph: en.ph, open: en.open }));
  check(en.lang === "en" && /^Progress synced /.test(en.sync) && !/[ऀ-ॿ]/.test(en.sync), "fix 1: English chosen inside Settings: the sync line reads \"Progress synced …\" at once", en.sync);
  check(/United States/.test(en.meta) && /born \d{4}/.test(en.meta) && !/[ऀ-ॿ]/.test(en.meta) && en.ph === "parent@example.com", "fix 1/4: and the account line and placeholder are English (\"United States · born …\")", en);
  await page.click('#settingsLang input[name="uiLang"][value="mr"]');
  await L.sleep(400);
  const mr2 = await read1();
  check(/रोजी सिंक झाली\.$/.test(mr2.sync) && mr2.meta.includes("युनायटेड स्टेट्स"), "fix 1: Marathi again: the sync line and the country are Marathi again", { sync: mr2.sync, meta: mr2.meta });

  // (width only: switching isMobile would reload the page and close Settings)
  await page.setViewport({ width: 360, height: 740 });
  await L.sleep(300);
  const over = await page.evaluate(() => { const d = document.getElementById("settingsDialog"), r = document.getElementById("acctMeta").getBoundingClientRect();
    return { open: d.open, page: document.documentElement.scrollWidth - document.documentElement.clientWidth, dialog: d.scrollWidth - d.clientWidth, metaRight: Math.round(r.right), iw: innerWidth }; });
  check(over.open && over.page <= 0 && over.dialog <= 1 && over.metaRight <= over.iw, "Marathi Settings at 360 px (still open): no sideways scroll, the account line fits", over);
  await page.evaluate(() => document.getElementById("accountTitle").scrollIntoView());
  await L.shot(page, "msse-polish2-settings-mr-360", false);
  await page.close();
}

// A fresh signed-out browser at the root: the home page (Marathi first).
async function homePage(browser, base, lang, vp, errors, tag) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  page.on("pageerror", err => errors.push(tag + ": " + err.message));
  await page.setViewport(vp);
  await page.evaluateOnNewDocument((l) => { window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { backend: "mock" }); try { if (!sessionStorage.getItem("seeded")) { sessionStorage.setItem("seeded", "1"); localStorage.setItem("examstdy.lang", l); } } catch (_) {} }, lang);
  await page.goto(base, { waitUntil: "networkidle0" });
  await page.waitForFunction(() => { const p = document.getElementById("examPicker"); return p && !p.hidden; }, { timeout: 30000 });
  return { ctx, page };
}
const openSignup = (page) => page.evaluate(() => {
  const b = [...document.querySelectorAll('#examPicker [data-guest-act="signup"]')].find(x => x.getClientRects().length);
  b.click();
});

async function homeChecks(base, errors) {
  const { browser } = await L.launch({ autologin: false, exam: null, viewport: { width: 1280, height: 900 } });
  try {
    const { ctx, page } = await homePage(browser, base, "mr", { width: 1280, height: 900 }, errors, "home");
    const why = () => page.$eval('[data-home-jump="why"]', a => a.textContent.trim());
    const w0 = await why();
    await L.sleep(1200);
    const w1 = await why();
    check(w0 === "ExamStdy च का?" && w1 === w0, "fix 4: signed out, Marathi home page: the menu's \"Why ExamStdy\" reads \"ExamStdy च का?\", and stays so", { w0, w1 });
    await page.click('.home-top-row .lang-switch [data-lang-set="en"]');
    await L.sleep(400);
    check(await why() === "Why ExamStdy", "fix 4: English again: \"Why ExamStdy\"", await why());
    await page.click('.home-top-row .lang-switch [data-lang-set="mr"]');
    await L.sleep(400);
    check(await why() === "ExamStdy च का?", "fix 4: and Marathi once more", await why());
    // The sign-up screen from there: no English left but the brand, Google, the switch's "English" and the test-only mock inbox.
    await openSignup(page);
    await page.waitForFunction(() => { const p = document.querySelector('#authScreen [data-panel="signup"]'); return p && !p.hidden; }, { timeout: 15000 });
    const latin = await page.evaluate(() => {
      const out = [];
      const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = tw.nextNode(); n; n = tw.nextNode()) {
        const el = n.parentElement, t = n.nodeValue.trim();
        if (!el || !t || !el.getClientRects().length || el.closest("[hidden],script,style,.brand-name,.brand-mark,.lang-switch,.mock-inbox-btn")) continue;
        // Names stay as they are written: the brand, Google, Facebook, the exams' own names.
        if (/[A-Za-z]/.test(t.replace(/ExamStdy|Google|Facebook|JEE Main|JEE Advanced|NEET-UG/g, ""))) out.push(t);
      }
      return out;
    });
    check(latin.length === 0, "fix 4: the Marathi sign-up screen has no English text (the brand, Google, Facebook and exam names aside)", latin);
    await ctx.close();

    // ── L-a: the Trademarks link sits centred under the Privacy link ──
    for (const vp of [{ width: 1366, height: 768 }, { width: 360, height: 640 }]) for (const lang of ["mr", "en"]) for (const panel of ["signup", "signin"]) {
      const h = await homePage(browser, base, lang, vp, errors, "auth-tm");
      await openSignup(h.page);
      await h.page.waitForFunction(() => { const p = document.querySelector('#authScreen [data-panel="signup"]'); return p && !p.hidden; }, { timeout: 15000 });
      if (panel === "signin") {
        await h.page.evaluate(() => document.querySelector('#authScreen [data-panel="signup"] [data-go="signin"]').click());
        await h.page.waitForFunction(() => { const p = document.querySelector('#authScreen [data-panel="signin"]'); return p && !p.hidden; }, { timeout: 15000 });
      }
      const r = await h.page.evaluate(() => {
        const c = (el) => { const b = el.getBoundingClientRect(); return { mid: (b.left + b.right) / 2, w: b.width }; };
        const tm = document.querySelector("#authScreen .auth-tm .tm-link"), pv = document.querySelector("#authScreen .auth-foot a");
        return { tm: c(tm), pv: c(pv), text: tm.textContent, over: document.documentElement.scrollWidth - document.documentElement.clientWidth };
      });
      check(Math.abs(r.tm.mid - r.pv.mid) <= 2 && r.tm.w > 0 && r.over <= 0, `L-a: ${panel} ${lang} ${vp.width}: "${r.text}" is centred in line with the Privacy link`, r);
      if (vp.width === 360 && lang === "mr" && panel === "signup") await L.shot(h.page, "scholar-polish2-signup-mr-360", false);
      await h.ctx.close();
    }
  } finally { await browser.close(); }
}

// ── L-b: the landing's source label keeps its closing number with its word ──
async function landingChecks(base, errors) {
  const { browser } = await L.launch({ autologin: false, exam: null });
  try {
    for (const exam of ["msse-7", "msse-4"]) for (const lang of ["mr", "en"]) for (const w of [360, 390]) {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      page.on("pageerror", err => errors.push(`landing ${exam}: ` + err.message));
      await page.setViewport({ width: w, height: 640 });
      await page.evaluateOnNewDocument((l) => { try { localStorage.setItem("examstdy.lang", l); } catch (_) {} }, lang);
      await page.goto(`${base}${exam}/`, { waitUntil: "networkidle0", timeout: 90000 });
      await page.waitForSelector("#lpLabel", { timeout: 30000 }).catch(() => {});
      await L.sleep(500);
      const r = await page.evaluate(() => {
        const el = document.getElementById("lpLabel");
        if (!el) return null;
        const lines = new Map();
        const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let n = tw.nextNode(); n; n = tw.nextNode()) for (let i = 0; i < n.nodeValue.length; i++) {
          if (/\s/.test(n.nodeValue[i])) continue;
          const rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, i + 1);
          const b = rg.getBoundingClientRect(); if (!b.width) continue;
          const k = Math.round(b.top / 4);
          lines.set(k, (lines.get(k) || "") + n.nodeValue[i]);
        }
        return { text: el.textContent, full: el.getAttribute("aria-label"), lines: [...lines.values()], over: document.documentElement.scrollWidth - document.documentElement.clientWidth };
      });
      const lone = r ? r.lines.filter(s => /^[0-9०-९]{1,4}$/.test(s)) : ["(no label)"];
      check(!!r && lone.length === 0 && r.over <= 0, `L-b: /${exam}/ ${lang} ${w}: no line of the source label holds a number alone`, r);
      if (r && lang === "en") check(!/ /.test(r.text) && r.text === r.full.split(", ").join(" · "), `L-b: /${exam}/ en ${w}: the English label is as before (plain spaces)`, r.text);
      if (r && lang === "mr") check(/प्रश्न [०-९]+$/.test(r.text) && r.full.replace(/ /g, " ") === r.full, `L-b: /${exam}/ mr ${w}: "प्रश्न <n>" joined by a no-break space on the card; the screen-reader label unchanged`, r.text);
      if (exam === "msse-7" && lang === "mr" && w === 360) await L.shot(page, "scholar-polish2-msse7-mr-360", false);
      await ctx.close();
    }
  } finally { await browser.close(); }
}

async function browserChecks() {
  const RS = require("./route-server");
  const pub = RS.build();
  const { server, requests } = await RS.start({ port: PORT, dir: pub });
  const base = "http://127.0.0.1:" + PORT + "/";
  const errors = [];
  try {
    const { browser } = await L.launch({ exam: null, viewport: { width: 1280, height: 900 } });
    try { await settingsChecks(browser, base, requests, errors); } finally { await browser.close(); }
    await homeChecks(base, errors);
    await landingChecks(base, errors);
  } finally { await new Promise(r => server.close(r)); }
  check(errors.length === 0, "no console errors or page errors", errors.slice(0, 8));
}

(async () => {
  nodeChecks();
  if (!NODE_ONLY) await browserChecks();
  process.exit(L.summary() ? 1 : 0);
})().catch(err => { console.error(err); process.exit(1); });
