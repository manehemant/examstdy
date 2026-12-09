#!/usr/bin/env node
/*
 * Release 14 (scholar-r14):
 *  1. Directory pages' headers (deploy report scholar-r12 D3: live, /auth/confirm/,
 *     the address the auth emails open, had no Content-Security-Policy, while
 *     /auth/confirm/index.html and /auth/confirm had it). Render was seen
 *     (2026-12-09) to match a rule written "/x/" to /x only, and "/x/*" to /x/,
 *     /x/index.html and /x/?query. tests/csp-server.js matches header paths that
 *     way (route-server.js too), and every page served from a directory index
 *     (the exam paths, /auth/confirm/, /trademarks/) gets the same headers, its
 *     CSP among them, at /x/, /x/index.html and /x, each from one rule.
 *     tests/csp-test.js runs the same check next to the CSP checks.
 *  2. tests/lib.js refuses a loopback :5500 address (an old checkout on the ops
 *     PC, a false finding in r10) unless ALLOW_5500=1: page.goto on pages from
 *     launch() (its browser contexts too) and waitServer(). Only where an address
 *     is used: loading lib.js with BASE_URL at :5500, as self-serving suites do
 *     on the ops PC, is fine.
 *  3. core/pyq.js yearsText (compliance r12 N2): an exam's held-back years in the
 *     "Practise by topic" hint as a range when consecutive (byte for byte as
 *     before), else listed ("2023 and 2026"; Marathi "२०२३ आणि २०२६").
 * Round 2 (tester F1-F5 of r13), msse-7 in mr and in en, at 390 and 1366 px:
 *  4. F1: the stacked phone tables' cell labels (data-label, styles.css content:
 *     attr(data-label)) follow the language: core/i18n.js translates data-label
 *     like title and aria-label. Each cell's label equals its column header, in the
 *     page language, on the mock's start screen, in the submit dialog and in the
 *     results' By section / By subject / By topic tables, and again after a
 *     switch both ways.
 *  5. F3: a mock's results title ends " · सराव परीक्षेचा निकाल" in Marathi
 *     (core/strings.js mk.res.title), " · mock results" in English.
 *  6. F4: a saved paper whose paper key no longer resolves heads its review
 *     sections with the saved section names; with none saved, "विभाग n" /
 *     "Section n" (mk.sectionN), and that follows a switch.
 *  7. F5: the saved paper's button reads "उत्तरे पाहा" (mk.histReview), not
 *     nav.reviewShort's "चुका".
 *  8. F2: the exam home's history and an Auto set's results title are rebuilt from
 *     the pack in the page language after a switch.
 *
 *   node tests/scholar-r14-test.js         Node, the :5500 guard's Chrome, then the browser (4-8)
 *   node tests/scholar-r14-test.js node    without 4-8
 *
 * Browser (4-8): a Render-like build (tests/route-server.js), port SCHOLAR_R14_UI_PORT
 * (default 5963), signed in with the mock backend.
 */
// As the ops PC's shells set it: lib.js must load with it and not use it.
process.env.BASE_URL = "http://127.0.0.1:5500/";
delete process.env.ALLOW_5500;
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const { check, info } = L;
const CS = require("./csp-server");
const RS = require("./route-server");

const ROOT = L.ROOT;

// ── Round 2: the browser (msse-7) ──
const PACK = "msse-7";
const OTHER = { mr: "en", en: "mr" };
const WIDTHS = [{ width: 390, height: 844 }, { width: 1366, height: 900 }];
const inLang = (s, lang) => (lang === "mr" ? !/[A-Za-z]/.test(s) : /^[ -~]+$/.test(s));

async function openPack(browser, base, lang, vp, errors) {
  const page = await browser.newPage();
  await page.setViewport(vp);
  page.on("pageerror", err => errors.push(lang + ": " + err.message));
  page.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource|net::/.test(m.text())) errors.push(lang + ": " + m.text()); });
  // The start language once per tab (a reload keeps what the page's switch chose).
  await page.evaluateOnNewDocument((lang) => { try { if (!sessionStorage.getItem("r14.langSet")) { localStorage.setItem("examstdy.lang", lang); sessionStorage.setItem("r14.langSet", "1"); } } catch (_) {} }, lang);
  await page.goto(base + PACK + "/", { waitUntil: "load" });
  await examHome(page);
  return page;
}
async function examHome(page) {
  await page.waitForFunction(() => { const s = document.getElementById("examHome"); return s && !s.hidden; }, { timeout: 30000 });
  if (await page.waitForSelector('#ehMediumCard [data-medium="mr"]', { timeout: 3000 }).catch(() => null)) await page.click('#ehMediumCard [data-medium="mr"]');
  await page.waitForFunction(() => window.RUNNER && RUNNER.pack && RUNNER.pack() && document.querySelector("[data-pf-auto]") && document.querySelector("[data-mk-open]"), { timeout: 30000 });
  await L.sleep(300);
}
// I18N.set is what the top bar's switch and Settings call; it is used directly where a modal
// dialog is open (the page behind it is inert), the switch's own button elsewhere.
async function switchTo(page, lang, direct) {
  await page.evaluate((l, direct) => {
    if (direct) { I18N.set(l); return; }
    const all = [...document.querySelectorAll(`.lang-switch [data-lang-set="${l}"]`)];
    (all.find(b => b.getClientRects().length) || all[0]).click();
  }, lang, !!direct);
  await page.waitForFunction((l) => document.documentElement.lang === l, { timeout: 5000 }, lang).catch(() => {});
  await L.sleep(400);
}
// Each table's cells: their data-label, their column's header, and what the phone layout shows before them.
const cellsOf = (page, sel) => page.evaluate((sel) => [...document.querySelectorAll(sel)].map(t => {
  const heads = [...t.querySelectorAll("thead th")].map(h => h.textContent.trim());
  const cells = [...t.querySelectorAll("tbody tr")].flatMap(r => [...r.querySelectorAll("td")].map((td, j) => ({ label: td.getAttribute("data-label"), head: heads[j + 1], before: getComputedStyle(td, "::before").content })));
  return { id: t.id || sel, cells, over: document.documentElement.scrollWidth - innerWidth };
}), sel);
async function labels(page, sel, what, lang, vp, minTables) {
  const tabs = await cellsOf(page, sel);
  const bad = [];
  for (const t of tabs) for (const c of t.cells) {
    if (!c.label || c.label !== c.head || !inLang(c.label, lang)) bad.push([t.id, c.label, c.head]);
    // Phones: the label is what the stacked row shows (styles.css content: attr(data-label) ": ").
    else if (vp.width <= 600 && (c.before === "none" || c.before === "normal")) bad.push([t.id, c.label, "no ::before at " + vp.width]);
  }
  const n = tabs.reduce((a, t) => a + t.cells.length, 0);
  const shown = [...new Set(tabs.flatMap(t => t.cells.map(c => c.label)))];
  check(tabs.length >= (minTables || 1) && n > 0 && bad.length === 0, `F1 ${what} (${lang}, ${vp.width}): ${n} cell labels match their column headers, in ${lang}: ${shown.join(", ")}`, { tables: tabs.map(t => t.id), bad: bad.slice(0, 6) });
  if (vp.width <= 600) { const over = Math.max(0, ...tabs.map(t => t.over)); check(over <= 0, `F1 ${what} (${lang}, ${vp.width}): nothing scrolls sideways`, over); }
}
// The labels in the start language, after a switch, and back.
async function labelsBothWays(page, sel, what, lang, vp, opts) {
  const o = opts || {};
  await labels(page, sel, what, lang, vp, o.min);
  await switchTo(page, OTHER[lang], o.direct);
  await labels(page, sel, what + " after " + lang + " -> " + OTHER[lang], OTHER[lang], vp, o.min);
  if (o.during) await o.during(OTHER[lang]);
  await switchTo(page, lang, o.direct);
  await labels(page, sel, what + " and back", lang, vp, o.min);
}

const resTitle = (page) => page.evaluate(() => document.getElementById("mkResTitle").textContent);
function titleOk(t, lang) {
  return lang === "mr" ? / · सराव परीक्षेचा निकाल$/.test(t) && !/[A-Za-z]/.test(t) : / · mock results$/.test(t) && !/[ऀ-ॿ]/.test(t);
}

async function mockFlow(page, lang, vp) {
  const tag = `(${lang}, ${vp.width})`;
  // The start screen's pattern table.
  await page.click("[data-mk-open]");
  const built = await page.waitForFunction(() => { const b = document.getElementById("mkIntroStart"); return b && b.offsetParent && !b.disabled && document.querySelector("#mkIntroBody .mk-table td[data-label]"); }, { timeout: 30000 }).then(() => true).catch(() => false);
  check(built, `mock ${tag}: the start screen builds its paper`);
  if (!built) return null;
  await L.sleep(300);
  await labelsBothWays(page, "#mkIntroBody .mk-table", "start screen (Questions / Question types / Marking)", lang, vp);
  // The paper: one answer saved, then the submit dialog.
  await page.click("#mkIntroStart");
  await page.waitForFunction(() => { const t = document.getElementById("mkTest"); return t && !t.hidden && MOCK.state(); }, { timeout: 30000 });
  await L.sleep(300);
  await page.evaluate(() => { const o = document.querySelector("#mkOptions .option"); if (o) o.click(); });
  await page.click("#mkSaveNext");
  await L.sleep(200);
  await page.click("#mkSubmitBtn");
  await page.waitForFunction(() => document.getElementById("mkDialog").open, { timeout: 5000 });
  await L.sleep(300);
  await labelsBothWays(page, "#mkDialog .mk-table", "submit dialog (Answered / Not answered / Marked / Not visited)", lang, vp, { direct: true });
  await page.click("#mkDlgSubmit");
  await page.waitForFunction(() => { const r = document.getElementById("mkResults"); return r && !r.hidden && document.getElementById("mkResSections"); }, { timeout: 15000 });
  await L.sleep(400);
  // The results: title (F3) and the three tables, both ways (the screen redraws on a switch, r13).
  const t0 = await resTitle(page);
  check(titleOk(t0, lang), `F3 mock results title ${tag}: "${t0}"`, t0);
  const tables = await page.evaluate(() => ["mkResSections", "mkResSubjects", "mkResTopics"].filter(id => document.getElementById(id)));
  info(`results tables ${tag}: ${tables.join(", ")}`);
  check(tables.includes("mkResSections") && tables.includes("mkResTopics"), `mock results ${tag}: the By section and By topic tables are there`, tables);
  await labelsBothWays(page, "#mkResBreak .mk-table", "results' By section / subject / topic", lang, vp, {
    min: tables.length,
    during: async (l) => { const t = await resTitle(page); check(titleOk(t, l), `F3 mock results title after ${lang} -> ${l} (${vp.width}): "${t}"`, t); },
  });
  return page.evaluate(() => MOCK.last().entry);
}

// F2 and F5: the exam home's history item, as the page language has it.
async function history(page, lang, id, what) {
  await page.evaluate((x) => WORKSPACE.openExam(x), PACK);
  await examHome(page);
  const h = await page.evaluate((id) => {
    const b = document.querySelector(`[data-mk-review="${id}"]`);
    const li = b && b.closest(".mk-hist-item");
    return li ? { text: li.querySelector(".mk-hist-text").textContent.trim(), btn: b.textContent.trim(), lang: document.documentElement.lang } : null;
  }, id);
  const ok = !!h && h.lang === lang && (lang === "mr" ? !/[A-Za-z]/.test(h.text) && h.btn === "उत्तरे पाहा" : !/[ऀ-ॿ]/.test(h.text) && h.btn === "Review");
  check(ok, `F2/F5 exam home history ${what} (${lang}): "${h && h.text}", button "${h && h.btn}"`, h);
}

// F4: saved papers whose paper key no longer resolves: one with its sections' names saved, one without.
async function fallback(page, lang, entry) {
  const named = await page.evaluate((e, pack) => {
    const key = MOCK.keyOf(pack);
    const s = JSON.parse(localStorage.getItem(key));
    const used = [...new Set(e.items.map(it => it[1]))].sort((a, b) => a - b);
    const a = JSON.parse(JSON.stringify(e)), b = JSON.parse(JSON.stringify(e));
    a.id = "mr14named"; a.paper = "gone-paper-r14"; a.label = "जुनी प्रश्नपत्रिका";
    a.sections = used.map((si, k) => Object.assign({}, a.sections[k] || {}, { id: "gone-" + si, name: "जतन केलेला विभाग " + "१२३४५६७८९"[k] }));
    b.id = "mr14bare"; b.paper = "gone-paper-r14"; b.label = "Old paper"; b.sections = [];
    s.done.push(a, b);
    localStorage.setItem(key, JSON.stringify(s));
    return { names: a.sections.map(x => x.name), n: used.length, first: used[0] };
  }, entry, PACK);
  const heads = async (id) => {
    await page.evaluate((x) => WORKSPACE.openExam(x), PACK);
    await examHome(page);
    await page.evaluate((id) => document.querySelector(`[data-mk-review="${id}"]`).click(), id);
    await page.waitForFunction(() => { const r = document.getElementById("mkResults"); return r && !r.hidden && document.querySelector("#mkReview .mk-review-sec h3"); }, { timeout: 20000 });
    await L.sleep(300);
    return page.evaluate(() => [...document.querySelectorAll("#mkReview .mk-review-sec > h3")].map(h => h.textContent));
  };
  const h1 = await heads("mr14named");
  check(JSON.stringify(h1) === JSON.stringify(named.names), `F4 (${lang}): a paper no longer in the pack heads its review with the saved section names`, { got: h1, want: named.names });
  const h2 = await heads("mr14bare");
  const sn = (l, n) => (l === "mr" ? "विभाग " + String(n).replace(/[0-9]/g, d => "०१२३४५६७८९"[d]) : "Section " + n);
  const want = (l) => [...new Set(entry.items.map(it => it[1]))].sort((a, b) => a - b).map(si => sn(l, si + 1));
  check(JSON.stringify(h2) === JSON.stringify(want(lang)), `F4 (${lang}): with no saved section names, "${want(lang)[0]}" (translated)`, { got: h2, want: want(lang) });
  await switchTo(page, OTHER[lang]);
  const h3 = await page.evaluate(() => [...document.querySelectorAll("#mkReview .mk-review-sec > h3")].map(h => h.textContent));
  check(JSON.stringify(h3) === JSON.stringify(want(OTHER[lang])), `F4: after ${lang} -> ${OTHER[lang]} the fallback heading reads "${want(OTHER[lang])[0]}"`, { got: h3 });
  await switchTo(page, lang);
  // Leave the store as it was for the other checks.
  await page.evaluate((pack) => { const key = MOCK.keyOf(pack); const s = JSON.parse(localStorage.getItem(key)); s.done = s.done.filter(e => !/^mr14/.test(e.id)); localStorage.setItem(key, JSON.stringify(s)); }, PACK);
}

// F2: an Auto set's results title after a switch (its series name from the pack, "Auto" translated).
async function autoTitle(page, lang) {
  await page.evaluate((x) => WORKSPACE.openExam(x), PACK);
  await examHome(page);
  await page.evaluate(() => { const s = document.getElementById("pfLength"); if (s) { s.value = [...s.options].map(o => o.value).sort((a, b) => a - b)[0]; s.dispatchEvent(new Event("change", { bubbles: true })); } });
  await page.evaluate(() => document.querySelector("[data-pf-auto]").click());
  await page.waitForFunction(() => { const r = RUNNER.state(); return r && r.questions && r.questions.length; }, { timeout: 20000 });
  for (let k = 0; k < 25; k++) {
    if (await page.evaluate(() => { const r = document.getElementById("pfResults"); return r && !r.hidden; })) break;
    await page.waitForSelector("#pfOptions .option, #pfOptions input", { visible: true, timeout: 10000 });
    // Options until Submit is on (a two-answer item takes two).
    await page.evaluate(() => {
      const opts = [...document.querySelectorAll("#pfOptions .option")];
      if (!opts.length) { const i = document.querySelector("#pfOptions input"); if (i) { i.value = "1"; i.dispatchEvent(new Event("input", { bubbles: true })); } return; }
      for (const o of opts) { if (!document.getElementById("pfSubmit").disabled) break; o.click(); }
    });
    await page.waitForFunction(() => !document.getElementById("pfSubmit").disabled, { timeout: 5000 });
    // The element's own click (a long passage can leave the buttons outside puppeteer's clickable point).
    await page.evaluate(() => document.getElementById("pfSubmit").click());
    await page.waitForSelector("#pfNext:not([hidden])", { timeout: 10000 });
    await page.evaluate(() => document.getElementById("pfNext").click());
    await L.sleep(150);
  }
  await page.waitForFunction(() => { const r = document.getElementById("pfResults"); return r && !r.hidden; }, { timeout: 15000 });
  await L.sleep(300);
  const t = () => page.evaluate(() => document.getElementById("pfResultsTitle").textContent);
  const ok = (s, l) => (l === "mr" ? / · आपोआप · निकाल$/.test(s) && !/[A-Za-z]/.test(s) : / · Auto · results$/.test(s) && !/[ऀ-ॿ]/.test(s));
  const a = await t();
  check(ok(a, lang), `F2 Auto set results title (${lang}): "${a}"`, a);
  await switchTo(page, OTHER[lang]);
  const b = await t();
  check(ok(b, OTHER[lang]), `F2 Auto set results title after ${lang} -> ${OTHER[lang]}: "${b}"`, b);
  await switchTo(page, lang);
  const c = await t();
  check(c === a, `F2 Auto set results title, and back to ${lang}: as before`, { a, c });
}

async function browserChecks() {
  const port = Number(process.env.SCHOLAR_R14_UI_PORT || 5963);
  const pub = RS.build();
  const { server } = await RS.start({ port, dir: pub });
  const base = "http://127.0.0.1:" + port + "/";
  info("serving " + base);
  const errors = [];
  for (const lang of ["mr", "en"]) {
    // A browser per language: its own saved papers and language choice.
    const { browser } = await L.launch({ exam: null, viewport: WIDTHS[0] });
    try {
      for (const vp of WIDTHS) {
        const page = await openPack(browser, base, lang, vp, errors);
        const entry = await mockFlow(page, lang, vp);
        if (entry) {
          await history(page, lang, entry.id, "");
          await switchTo(page, OTHER[lang]);
          await history(page, OTHER[lang], entry.id, `after ${lang} -> ${OTHER[lang]}`);
          await switchTo(page, lang);
          if (vp.width > 600) await fallback(page, lang, entry);
        }
        if (vp.width > 600) await autoTitle(page, lang);
        await page.close();
      }
    } catch (e) { check(false, `round 2 (${lang}): ran to the end`, e.stack); } finally { await browser.close(); }
  }
  await new Promise(r => server.close(r));
  check(errors.length === 0, "round 2: no console errors or page errors", errors.slice(0, 8));
}

(async () => {
  // ── 1. Directory pages' headers ──
  {
    const m = CS.matches;
    // What examstdy.com answered on 2026-12-09 (render.yaml at b909e76a):
    const seen = [
      ["/auth/confirm/", "/auth/confirm/", false],          // the D3 gap: no header at all
      ["/auth/confirm/", "/auth/confirm", true],            // the slashless URL got them
      ["/auth/confirm/index.html", "/auth/confirm/index.html", true],
      ["/trademarks/", "/trademarks/", false],
      ["/trademarks/", "/trademarks", true],
      ["/msse-4/*", "/msse-4/", true],                      // the exam paths' wildcard covers the directory URL
      ["/msse-4/*", "/msse-4/index.html", true],
      ["/msse-4/*", "/msse-4", false],                      // and not the slashless URL (it got none)
      ["/", "/", true],
      ["/index.html", "/index.html", true],
    ];
    const bad = seen.filter(([pat, url, want]) => m(pat, url) !== want);
    check(bad.length === 0, "1: tests/csp-server.js matches header paths as Render was seen to (\"/x/\" serves /x only; \"/x/*\" serves /x/ and /x/index.html)", bad);
    check(RS.matches === CS.matches, "1: route-server.js uses the same matcher (one definition)");
    const dirs = CS.dirPages();
    check(["jee-main", "jee-adv", "neet", "upsc-pre", "mpsc-pre", "msse-4", "msse-7", "auth/confirm", "trademarks"].every(d => dirs.includes(d)) && dirs.length === 9,
      "1: render.yaml's build publishes 9 directory pages (7 exam paths, auth/confirm, trademarks)", dirs);
    const probs = CS.dirHeaderProblems();
    check(probs.length === 0, "1: every directory page (and the root) gets the same headers at /x/, /x/index.html and /x, a CSP among them, each from one rule", probs);
    const H = CS.renderHeaders();
    const cspAt = (url) => H.filter(h => h.name === "Content-Security-Policy" && m(h.path, url)).map(h => h.value);
    const authCsp = cspAt("/auth/confirm/index.html");
    check(authCsp.length === 1 && cspAt("/auth/confirm/").length === 1 && cspAt("/auth/confirm/")[0] === authCsp[0] && /frame-ancestors 'none'/.test(authCsp[0]),
      "1: /auth/confirm/ (the email links' address) gets the same CSP as /auth/confirm/index.html", { dir: cspAt("/auth/confirm/"), index: authCsp });
    const want = { "Cache-Control": "no-cache", "Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex" };
    const authOther = Object.entries(want).filter(([n, v]) => H.filter(h => h.name === n && m(h.path, "/auth/confirm/")).map(h => h.value).join("|") !== v);
    check(authOther.length === 0, "1: /auth/confirm/ is never cached, sends no referrer and isn't indexed", authOther);
    check(cspAt("/trademarks/").length === 1 && cspAt("/msse-7").length === 1 && cspAt("/msse-7")[0] === cspAt("/msse-7/")[0],
      "1: /trademarks/ gets its CSP, and an exam path without its slash (/msse-7) gets the app's");
    // The checker catches the gap it was written for: render.yaml as it was (literal "/x/" rules only).
    const old = H.map(h => (h.path === "/auth/confirm/*" ? { ...h, path: "/auth/confirm/index.html" } : h)).filter(h => !/^\/(msse-4)\/$/.test(h.path));
    const oldProbs = CS.dirHeaderProblems(old);
    check(oldProbs.some(p => p.startsWith("/auth/confirm/: no Content-Security-Policy")) && oldProbs.some(p => p.startsWith("/msse-4 ")), "1: the check fails on the earlier rules (/auth/confirm/ without its headers, /msse-4 without the app's)", oldProbs);
    // A Render-like build served by route-server.js: the directory URL answers with its CSP.
    const port = Number(process.env.SCHOLAR_R14_PORT || 5961);
    const { server } = await RS.start({ port });
    try {
      const got = {};
      for (const p of ["auth/confirm/", "auth/confirm/?token_hash=x&type=signup", "auth/confirm/index.html", "trademarks/", "msse-4/"]) {
        const r = await fetch("http://127.0.0.1:" + port + "/" + p);
        got[p] = { status: r.status, csp: !!r.headers.get("content-security-policy"), cache: r.headers.get("cache-control") };
      }
      check(Object.values(got).every(g => g.status === 200 && g.csp), "1: route-server build: /auth/confirm/ (with a query too), its index.html, /trademarks/ and /msse-4/ answer with a CSP", got);
    } finally { server.close(); }
  }

  // ── 2. The :5500 guard in tests/lib.js ──
  {
    check(L.BASE === "http://127.0.0.1:5500/", "2: lib.js loads with BASE_URL at :5500 (self-serving suites never use it) and reading L.BASE doesn't throw");
    const refused = (url) => { try { L.guard5500(url); return false; } catch (e) { return /ALLOW_5500=1/.test(e.message) && /5500/.test(e.message); } };
    check(["http://127.0.0.1:5500/", "http://localhost:5500/neet/", "http://[::1]:5500/x"].every(refused), "2: a loopback :5500 address is refused, with a message naming ALLOW_5500=1");
    check(!refused("http://127.0.0.1:5520/") && !refused("https://examstdy.com/") && !refused("http://10.0.0.5:5500/") && !refused("about:blank"), "2: other ports, hosts and about:blank pass");
    process.env.ALLOW_5500 = "1";
    const allowed = !refused("http://127.0.0.1:5500/");
    delete process.env.ALLOW_5500;
    check(allowed, "2: ALLOW_5500=1 lets :5500 through (5500 really serves this tree)");
    const ws = await L.waitServer("http://127.0.0.1:5500/", 50).then(() => "resolved", (e) => (/ALLOW_5500/.test(e.message) ? "refused" : e.message));
    check(ws === "refused", "2: waitServer refuses :5500 (before any request)", ws);
    const errs = [];
    const realErr = console.error;
    console.error = (...a) => errs.push(a.join(" "));
    const { browser } = await L.launch();
    try {
      const page = await browser.newPage();
      const g1 = await page.goto("http://127.0.0.1:5500/", { timeout: 5000 }).then(() => "loaded", (e) => (/ALLOW_5500/.test(e.message) ? "refused" : e.message));
      const ctx = await (browser.createBrowserContext || browser.createIncognitoBrowserContext).call(browser);
      const p2 = await ctx.newPage();
      const g2 = await p2.goto("http://localhost:5500/neet/", { timeout: 5000 }).then(() => "loaded", (e) => (/ALLOW_5500/.test(e.message) ? "refused" : e.message));
      const g3 = await page.goto("about:blank").then(() => "loaded", (e) => e.message);
      check(g1 === "refused" && g2 === "refused" && g3 === "loaded" && page.url() === "about:blank", "2: launch(): page.goto refuses :5500 (a page of another browser context too) and nothing was loaded", { g1, g2, g3, url: page.url() });
      check(errs.some(e => /ALLOW_5500=1/.test(e)), "2: the refusal is also printed (loud even where a suite swallows goto's error)", errs.slice(0, 2));
    } finally { console.error = realErr; await browser.close(); }
    const lib = fs.readFileSync(path.join(ROOT, "tests", "lib.js"), "utf8");
    check(/const BASE = process\.env\.BASE_URL \|\| "http:\/\/127\.0\.0\.1:5500\/";/.test(lib), "2: L.BASE itself is unchanged (suites that read it at load keep working)");
  }

  // ── 3. Held-back years in the hint (core/pyq.js) ──
  {
    global.self = globalThis;
    require(path.join(ROOT, "core", "strings.js"));
    const PYQ = require(path.join(ROOT, "core", "pyq.js"));
    const deva = (v) => String(v).replace(/[0-9]/g, d => "०१२३४५६७८९"[d]);
    // Before r14 (core/pyq.js at 2e43b1c4): first year, "–", last year.
    const before = (ys, l) => { const y = ys.slice().sort((a, b) => a - b), d = l === "mr" ? deva : String; return d(y[0]) + (y.length > 1 ? "–" + d(y[y.length - 1]) : ""); };
    const runs = [[2026], [2025, 2026], [2024, 2025, 2026], [2026, 2025], [2016, 2017, 2018, 2019]];
    const same = runs.flatMap(r => ["en", "mr"].map(l => [r, l, PYQ.yearsText(r, l), before(r, l)])).filter(x => x[2] !== x[3]);
    check(same.length === 0, "3: consecutive years: the same text as before, byte for byte (en and mr)", same);
    const cases = [
      [[2023, 2026], "en", "2023 and 2026"],
      [[2026, 2023], "en", "2023 and 2026"],
      [[2021, 2023, 2026], "en", "2021, 2023 and 2026"],
      [[2021, 2022, 2026], "en", "2021, 2022 and 2026"],
      [[2023, 2026], "mr", "२०२३ आणि २०२६"],
      [[2021, 2023, 2026], "mr", "२०२१, २०२३ आणि २०२६"],
      [[2025, 2026], "mr", "२०२५–२०२६"],
      [[2026], "mr", "२०२६"],
    ];
    const wrong = cases.map(([ys, l, w]) => [ys, l, PYQ.yearsText(ys, l), w]).filter(x => x[2] !== x[3]);
    check(wrong.length === 0, "3: years with a gap are listed, not shown as a range (\"2023 and 2026\"; Marathi with core/strings.js q.and and Devanagari digits)", wrong);
    const S = global.I18N_STRINGS["q.and"];
    check(S && S.en === "and" && S.mr === "आणि", "3: the joining word is core/strings.js q.and (no new string)", S);
    const src = fs.readFileSync(path.join(ROOT, "core", "pyq.js"), "utf8");
    check(/yearsText\(\[\.\.\.ys\]\) \+ " " \+ examShort\(cfg, exam\)/.test(src), "3: the hint's held-back list uses yearsText (in the page's language)");
    info("hint list e.g. en \"" + PYQ.yearsText([2023, 2026], "en") + " UPSC Prelims, 2026 PSE 4\"");
    const sw = /const SHELL_VERSION = "(\d+)"/.exec(fs.readFileSync(path.join(ROOT, "sw.js"), "utf8"));
    // "19 or later" since r17 round 2 bumped pyq.js to v20 (landing.linkOnly).
    const pv = /data-app-src="core\/pyq\.js\?v=(\d+)"/.exec(fs.readFileSync(path.join(ROOT, "index.html"), "utf8"));
    check(pv && Number(pv[1]) >= 19 && sw && Number(sw[1]) >= 148, "versions: index.html loads core/pyq.js v19 or later; sw.js SHELL_VERSION 148 or later", [pv && pv[1], sw && sw[1]]);
  }

  // ── Round 2: Node checks ──
  {
    const S = global.I18N_STRINGS;
    const nolatin = (s) => typeof s === "string" && !/[A-Za-z]/.test(s.replace(/\{\w+\}/g, ""));
    const want = { "mk.res.title": ["{set} · mock results", true], "mk.sectionN": ["Section {n}", false], "mk.histReview": ["Review", false] };
    const bad = Object.entries(want).filter(([k, [en, dom]]) => !S[k] || S[k].en !== en || !nolatin(S[k].mr) || (S[k].dom !== false) !== dom);
    check(bad.length === 0, "round 2: core/strings.js has mk.res.title (matched on the page), mk.sectionN and mk.histReview (asked for by code), each with an all-Marathi mr", bad.map(([k]) => [k, S[k]]));
    check(S["mk.histReview"] && S["mk.histReview"].mr !== S["nav.reviewShort"].mr && S["nav.reviewShort"].mr === "चुका", "F5: the saved paper's button has its own Marathi, nav.reviewShort (the mistakes tab) keeps \"चुका\"");
    const i18n = fs.readFileSync(path.join(ROOT, "core", "i18n.js"), "utf8");
    check(/const ATTRS = \[[^\]]*"data-label"[^\]]*\]/.test(i18n), "F1: core/i18n.js translates data-label (the stacked tables' cell labels) with title and aria-label");
    const idx = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
    const v = (re) => Number((re.exec(idx) || [])[1]);
    const sw = /const SHELL_VERSION = "(\d+)"/.exec(fs.readFileSync(path.join(ROOT, "sw.js"), "utf8"));
    check(v(/core\/strings\.js\?v=(\d+)/) >= 21 && v(/core\/i18n\.js\?v=(\d+)/) >= 8 && v(/core\/runner\.js\?v=(\d+)/) >= 37 && v(/core\/mock\.js\?v=(\d+)/) >= 23 && sw && Number(sw[1]) >= 149,
      "round 2 versions: core/strings.js v21, core/i18n.js v8, core/runner.js v37, core/mock.js v23, sw.js SHELL_VERSION 149 (or later)", sw && sw[1]);
  }

  if (process.argv[2] !== "node") await browserChecks();

  process.exit(L.summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
