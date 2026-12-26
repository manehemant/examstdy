#!/usr/bin/env node
/*
 * Scholarship fixes 7 (2026-12-09):
 *
 *   node tests/scholar-fixes7-test.js          Node checks, then the browser
 *   node tests/scholar-fixes7-test.js node     Node checks only
 *
 * Node:
 *   - task 1 (owner: no age or birth-year prompts, parked until May 2027): parent.js has no
 *     birth-year row, Edit, picker or save for the parent, and no "Born <year>" on a child card
 *     (the Code stays); privacy.html no longer says the parent page can change a birth year.
 *     The 13-to-17 box and ageBand "13-17" stay (the consent notice, consent records and the
 *     server need them: see reports/dev/2026-12-09-scholar-fixes-7.md);
 *   - task 2: the past-papers column subheader (.pyq-col-sub) wraps (white-space: normal);
 *   - task 3: every page loads the same styles.css?v= as index.html, and sw.js's SHELL_VERSION
 *     moved on;
 *   - task 4: "home.pickSub" is defined once in core/strings.js, and the line the exam picker
 *     shows ("Pick one to open its workspace.") still has its Marathi.
 * Browser (a Render-like build with family accounts on, tests/route-server.js, port
 * SCHOLAR_FIXES7_PORT, default 5917; mock backend):
 *   - task 2: msse-4 and msse-7, English and Marathi, at 1024, 1280, 1366 and 1440: the past-papers
 *     table fits its wrapper (nothing to scroll inside it) and the page doesn't scroll sideways;
 *     at 360x640 the table still stacks with each cell's paper name above it, no sideways scroll;
 *   - task 1: a parent page has no birth-year row or Edit, and a child (added through the
 *     backend since "Add a child" is hidden, scholar-passage-8 round 2) with a stored code and
 *     birth year shows "Code …" without "Born"; no console errors.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const L = require("./lib");
const { check, info } = L;
if (!process.env.SATPREP_MINOR_ACCOUNTS) process.env.SATPREP_MINOR_ACCOUNTS = "on";

const ROOT = L.ROOT;
const PORT = Number(process.env.SCHOLAR_FIXES7_PORT || 5917);
const NODE_ONLY = process.argv[2] === "node";
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const PHONE = { width: 360, height: 640, isMobile: true, hasTouch: true, deviceScaleFactor: 1 };
const WIDTHS = [1024, 1280, 1366, 1440];
const PAGES = ["auth/confirm/index.html", "checkout.html", "confirm.html", "privacy.html", "trademarks/index.html", "admin.html"];
const year = new Date().getFullYear();

function nodeChecks() {
  // ── Task 1 ──
  const parent = read("parent.js");
  const code = parent.replace(/\/\/.*|\/\*[\s\S]*?\*\//g, "");
  check(!/birthHtml|birth-open|data-ph-form="?birth|data-ph-birth|ph-birth|updateMyBirthYear|Your birth year is saved|Birth year/.test(code),
    "task 1: parent.js has no birth-year row, Edit, picker or save for the parent");
  // Since scholar-parent-mr-9 the word comes from core/strings.js ph.code (en "Code"); the browser
  // step below still sees "Code …" on the card.
  check(!/Born /.test(code) && !/k\.birthYear/.test(code) && /<span class="ph-kid-meta">(?:Code|\$\{T\("ph\.code"\)\}) <b class="parent-code">\$\{esc\(k\.code\)\}<\/b><\/span>/.test(code),
    "task 1: a child card shows its Code and no \"Born <year>\"");
  check(/name="age1317"/.test(code) && /ageBand: "13-17"/.test(code),
    "task 1: the 13-to-17 box and ageBand \"13-17\" stay (consent notice 2026-12-a, consent records and add_family_child need them)");
  const privacy = read("privacy.html");
  check(!/change it on the parent page/.test(privacy) && /To correct your birth year, email privacy@examstdy\.com\. Your country can't be changed\./.test(privacy.replace(/\s+/g, " ")),
    "task 1: privacy.html's birth-year row no longer says the parent page can change it");

  // ── Task 2 ──
  const css = read("styles.css");
  check(/\.pyq-table th\[scope="col"\] \{[^}]*white-space: normal;[^}]*\}/.test(css) && /\.pyq-col-sub \{[^}]*white-space: normal;[^}]*\}/.test(css),
    "task 2: the past-papers column headers (paper name and subheader) wrap (white-space: normal)");

  // ── Task 3 ──
  const v = (f) => (read(f).match(/styles\.css\?v=(\d+)/g) || []).map(s => s.split("=")[1]);
  const main = v("index.html");
  const bad = PAGES.map(f => [f, v(f)]).filter(([, x]) => !x.length || x.some(n => n !== main[0]));
  check(main.length === 1 && Number(main[0]) >= 80 && bad.length === 0, `task 3: every page loads styles.css?v=${main[0]}, as index.html does`, bad);
  // Since r10 (tester L2 of e9ccef0a), every script too: a file another page loads, or a script
  // loads by itself (parent.js and core/plans.js REGISTRY_SRC), has index.html's ?v=. checkout.html
  // had storage-keys v8 and registry v10, admin.html registry v20, parent.js registry v10.
  const want = {};
  for (const m of read("index.html").matchAll(/(?:src|data-app-src|data-parent-src)="([^"?]+\.js)\?v=(\d+)"/g)) want[m[1]] = m[2];
  const stale = [];
  for (const f of PAGES.concat(["parent.js", "core/plans.js"])) {
    for (const m of read(f).matchAll(/["'/]((?:[\w-]+\/)*[\w.-]+\.js)\?v=(\d+)["']/g)) if (want[m[1]] && want[m[1]] !== m[2]) stale.push(`${f}: ${m[1]} v${m[2]} (index.html v${want[m[1]]})`);
  }
  check(Object.keys(want).length > 20 && want["packs/registry.js"] && stale.length === 0, "task 3: every page and script loads each shared script at index.html's ?v= (registry, storage-keys, ...)", stale);
  const sw = /const SHELL_VERSION = "(\d+)"/.exec(read("sw.js"));
  check(sw && Number(sw[1]) >= 137, "task 3: sw.js SHELL_VERSION moved on (137 or later)", sw && sw[1]);

  // ── Task 4 ──
  const strings = read("core/strings.js");
  const n = (strings.match(/^\s*"home\.pickSub":/gm) || []).length;
  check(n === 1, "task 4: \"home.pickSub\" is defined once in core/strings.js", n);
  const keys = {};
  for (const m of strings.matchAll(/^\s*"([\w.]+)":\s*\{/gm)) keys[m[1]] = (keys[m[1]] || 0) + 1;
  info("duplicate keys left in core/strings.js: " + JSON.stringify(Object.entries(keys).filter(([, c]) => c > 1)));
  const store = {};
  const ctx = { console, localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } } };
  ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(strings, ctx, { filename: "core/strings.js" });
  vm.runInContext(read("core/i18n.js"), ctx, { filename: "core/i18n.js" });
  const S = ctx.I18N_STRINGS["home.pickSub"];
  check(S && S.en === "Pick one to open its workspace." && S.mr === "परीक्षा निवडा आणि तिचे पान उघडा.", "task 4: the surviving home.pickSub is the one shown today (en and mr)", S);
  ctx.I18N.set("mr");
  const t = ctx.I18N.translate("Pick one to open its workspace.");
  check(t === "परीक्षा निवडा आणि तिचे पान उघडा.", "task 4: the exam picker's line (core/workspace.js) still reads in Marathi", t);
  ctx.I18N.set("en");
  check(/: "Pick one to open its workspace\.";/.test(read("core/workspace.js")), "task 4: core/workspace.js still shows \"Pick one to open its workspace.\"");
}

async function openPack(browser, base, id, lang, vp, errors) {
  const page = await browser.newPage();
  page.on("pageerror", err => errors.push(id + " " + lang + ": " + err.message));
  page.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource|net::/.test(m.text())) errors.push(id + " " + lang + ": " + m.text()); });
  await page.evaluateOnNewDocument((lang) => { try { localStorage.setItem("examstdy.lang", lang); } catch (_) {} }, lang);
  await page.setViewport(vp);
  await page.goto(base + id + "/", { waitUntil: "load" });
  await page.waitForFunction(() => { const s = document.getElementById("examHome"); return s && !s.hidden; }, { timeout: 30000 });
  if (await page.waitForSelector('#ehMediumCard [data-medium="mr"]', { timeout: 4000 }).catch(() => null)) await page.click('#ehMediumCard [data-medium="mr"]');
  await page.waitForFunction(() => document.querySelector("#pyqTable tbody td"), { timeout: 30000 });
  await L.sleep(300);
  return page;
}
const tableFit = (page) => page.evaluate(() => {
  const t = document.getElementById("pyqTable"), w = t.closest(".eh-table-wrap"), sub = t.querySelector(".pyq-col-sub");
  return { lang: document.documentElement.lang, table: Math.round(t.getBoundingClientRect().width), wrap: w.clientWidth, inner: w.scrollWidth - w.clientWidth,
    page: document.documentElement.scrollWidth - document.documentElement.clientWidth, subLines: sub ? Math.round(sub.getBoundingClientRect().height / (parseFloat(getComputedStyle(sub).lineHeight) || 16)) : 0,
    sub: sub ? sub.textContent : null };
});

// ── Task 2 ──
async function tableChecks(browser, base, errors) {
  for (const id of ["msse-4", "msse-7"]) for (const lang of ["en", "mr"]) {
    const page = await openPack(browser, base, id, lang, { width: WIDTHS[0], height: 900, deviceScaleFactor: 1 }, errors);
    for (const w of WIDTHS) {
      await page.setViewport({ width: w, height: 900, deviceScaleFactor: 1 });
      await L.sleep(250);
      const m = await tableFit(page);
      info(`${id} ${lang} ${w}: ` + JSON.stringify(m));
      check(m.lang === lang && m.inner <= 0 && m.table <= m.wrap, `task 2: ${id} ${lang} ${w}: the past-papers table fits its wrapper (table ${m.table} / wrapper ${m.wrap})`, m);
      check(m.page <= 0, `task 2: ${id} ${lang} ${w}: the page doesn't scroll sideways`, m);
    }
    // 768 (tablet, not in this task's range): reported only.
    await page.setViewport({ width: 768, height: 900, deviceScaleFactor: 1 });
    await L.sleep(250);
    info(`${id} ${lang} 768 (info only): ` + JSON.stringify(await tableFit(page)));
    await page.setViewport(PHONE);
    await L.sleep(300);
    const p = await page.evaluate(() => {
      const t = document.getElementById("pyqTable");
      const heads = [...t.querySelectorAll("thead th[scope=col]")].slice(1).map(th => th.childNodes[0].textContent.trim());
      const cells = [...t.querySelectorAll("tbody tr")].map(tr => [...tr.querySelectorAll("td")].map((td, i) => ({ ok: getComputedStyle(td, "::before").content === JSON.stringify(heads[i]) && getComputedStyle(td).display === "block" })));
      return { cells: [].concat(...cells).length, bad: [].concat(...cells).filter(c => !c.ok).length, page: document.documentElement.scrollWidth - innerWidth, theadHidden: t.querySelector("thead").getBoundingClientRect().height <= 1 };
    });
    check(p.cells > 0 && p.bad === 0 && p.theadHidden && p.page <= 0, `task 2: ${id} ${lang} 360: the table still stacks, each cell under its paper name, no sideways scroll`, p);
    await page.close();
  }
}

// ── Task 1 ──
async function parentChecks(browser, base, errors) {
  const HOOK = { backend: "mock", features: { firstVisit: true, examSwitcher: true } };
  const bctx = await browser.createBrowserContext();
  const pp = await bctx.newPage();
  pp.on("pageerror", err => errors.push("parent: " + err.message));
  pp.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource|net::|mock email/.test(m.text())) errors.push("parent: " + m.text()); });
  await pp.setViewport({ width: 1280, height: 900 });
  await pp.evaluateOnNewDocument((h) => { window.SATPREP_TEST_HOOK = h; try { localStorage.setItem("examstdy.lang", "en"); } catch (_) {} }, HOOK);
  await pp.goto(base, { waitUntil: "networkidle0" });
  await L.waitScreen(pp, "examPicker");
  // A parent account made before (no screen reaches the parent sign-up since 2026-11-29), with a birth year.
  const EMAIL = "parent-fx7@example.com";
  await pp.evaluate((e, y) => SATPREP_ACCOUNT.backend.signUpParent({ email: e, password: "parent-pass-7", birthYear: y, country: "IN" }), EMAIL, year - 40);
  let mail = null;
  for (let i = 0; i < 40 && !mail; i++) { mail = (await pp.evaluate(() => SATPREP_ACCOUNT.backend.outbox())).find(x => x.to === EMAIL && /Confirm your ExamStdy email/.test(x.subject)); if (!mail) await L.sleep(150); }
  await pp.goto(mail.links[0].url, { waitUntil: "networkidle0" });
  const onParent = () => pp.waitForFunction(() => { const a = document.getElementById("authScreen"), m = document.getElementById("parentMain"); return a && a.hidden && m && !m.hidden && document.querySelector("#parentHome .parent-intro"); }, { timeout: 30000 }).then(() => true).catch(() => false);
  check(await onParent(), "task 1: a parent opens the parent page");
  const acct = await pp.evaluate((y) => { const a = document.querySelector(".ph-account"); return { text: a.textContent, year: a.textContent.includes(String(y)),
    control: !!document.querySelector('[data-ph="birth-open"], [data-ph-form="birth"], [data-ph-birth], .ph-birth'), selects: a.querySelectorAll("select").length }; }, year - 40);
  check(!acct.control && !acct.year && !acct.selects && !/birth year/i.test(acct.text), "task 1: Your account has no birth-year row, Edit or picker, and doesn't show the stored year", acct);

  // A child added before "Add a child" was hidden (scholar-passage-8 round 2, parent.js
  // ADD_CHILD_OPEN; tests/scholar-passage8-test.js checks the hiding): through the backend.
  let err = null;
  try { await L.seedFamily(pp, { ppin: "1357", kids: [{ name: "Asha", pin: "2580" }] }); } catch (e) { err = String(e && e.message || e); }
  const added = await pp.waitForFunction(() => document.querySelector(".ph-kid"), { timeout: 15000 }).then(() => true).catch(() => false);
  check(added && !err, "task 1: a child added before shows on the parent page", err);

  // A child made before the picker: a code and a birth year on the profile. The card shows the code only.
  await pp.evaluate((y) => new Promise((res, rej) => {
    const rq = indexedDB.open("satprep-mock", 1);
    rq.onerror = () => rej(rq.error);
    rq.onsuccess = () => { const st = rq.result.transaction("kv", "readwrite").objectStore("kv"); const g = st.get("db");
      g.onsuccess = () => { const db = g.result; for (const u of Object.values(db.users)) if (u.role === "child" && u.displayName === "Asha") { u.code = "K7M2P9Q4"; db.profiles[u.id] = Object.assign(db.profiles[u.id] || {}, { birthYear: y }); } st.put(db, "db").onsuccess = () => res(); }; };
  }), year - 15);
  await pp.reload({ waitUntil: "networkidle0" });
  await onParent();
  await pp.waitForSelector(".ph-kid", { timeout: 15000 }).catch(() => null);
  const card = await pp.evaluate((y) => { const k = document.querySelector(".ph-kid"); const meta = k && k.querySelector(".ph-kid-meta"); return { meta: meta ? meta.textContent : null, text: k ? k.textContent : "", year: k ? k.textContent.includes(String(y)) : null }; }, year - 15);
  info("child card meta: " + JSON.stringify(card.meta));
  check(card.meta && /^Code \S/.test(card.meta) && !/Born/.test(card.text) && card.year === false, "task 1: a child with a stored code and birth year shows \"Code …\" and no \"Born <year>\"", card);
  await pp.setViewport(PHONE);
  await L.sleep(300);
  check(await pp.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, "task 1: the parent page at 360: no sideways scroll");
  await bctx.close();
}

async function browserChecks() {
  const RS = require("./route-server");
  const pub = RS.build();
  const { server } = await RS.start({ port: PORT, dir: pub, compat: true });
  const base = "http://127.0.0.1:" + PORT + "/";
  const errors = [];
  // The tables signed in (the mock's test account), as the other scholarship suites; the parent
  // page from a fresh, signed-out browser.
  const { browser } = await L.launch({ exam: null, viewport: { width: 1280, height: 900 } });
  const { browser: out } = await L.launch({ autologin: false, exam: null, viewport: { width: 1280, height: 900 } });
  try {
    await tableChecks(browser, base, errors);
    await parentChecks(out, base, errors);
  } catch (e) { check(false, "ran to the end", e.stack); } finally {
    await browser.close();
    await out.close();
    await new Promise(r => server.close(r));
  }
  check(errors.length === 0, "no console errors or page errors", errors.slice(0, 8));
}

(async () => {
  nodeChecks();
  if (!NODE_ONLY) await browserChecks();
  process.exit(L.summary() ? 1 : 0);
})().catch(err => { console.error(err); process.exit(1); });
