#!/usr/bin/env node
/*
 * Release 10 (scholar-r10, 2026-12-09):
 *   1. the parent page's Exams form (and the hidden add-child form) offers only exams that aren't
 *      paused; a child's paused exam stays saved (saving the form keeps it) but isn't shown on
 *      their card or in the read-only view;
 *   2. the parent page's footer has no College Board/PSAT/NMSC footnote, only the Trademarks link
 *      (in the page language);
 *   3. "Who's practising?" (the picker), its PIN prompt and errors, and the parent PIN dialog follow
 *      the page language (core/strings.js pick.*, matched on the page by core/i18n.js);
 *   4. ?lang=en / ?lang=mr in a link sets the page language for the visit and saves it as the switch
 *      does (localStorage examstdy.lang); the parameter leaves the address, ?q= and utm_ stay;
 *   5. script versions in step (checkout.html, admin.html, parent.js and core/plans.js
 *      REGISTRY_SRC; scholar-fixes7 task 3 checks every shared script);
 *   6. the read-only view's stacked 7-day and chapter tables on phones: every cell has its
 *      column's name (data-label) in the page language, and the caption isn't squeezed.
 *
 *   node tests/scholar-r10-test.js          Node checks, then the browser
 *   node tests/scholar-r10-test.js node     Node checks only
 *
 * Browser: a Render-like build (tests/route-server.js), port SCHOLAR_R10_PORT (default 5931), the
 * mock backend, the paused exams paused (no SATPREP_TEST_HOOK.paused).
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const L = require("./lib");
const { check, info } = L;
if (!process.env.SATPREP_MINOR_ACCOUNTS) process.env.SATPREP_MINOR_ACCOUNTS = "on";

const ROOT = L.ROOT;
const PORT = Number(process.env.SCHOLAR_R10_PORT || 5931);
const NODE_ONLY = process.argv[2] === "node";
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const noComments = (s) => s.replace(/\/\/.*|\/\*[\s\S]*?\*\//g, "");
// 360 wide without isMobile: changing isMobile makes puppeteer reload the page.
const PHONE = { width: 360, height: 740, deviceScaleFactor: 1 };
const year = new Date().getFullYear();
const FX = require("./fixtures/msse-content.js");
const CB = /College Board|NMSQT|National Merit|PSAT|SAT®/;

// core/strings.js and core/i18n.js in a sandbox: an address, storage (which may throw) and history.
function i18nAt(search, { store = {}, throwing = false } = {}) {
  const calls = [];
  const storage = { getItem: (k) => { if (throwing) throw new Error("off"); return k in store ? store[k] : null; }, setItem: (k, v) => { if (throwing) throw new Error("off"); store[k] = String(v); } };
  const ctx = { console, localStorage: storage, sessionStorage: { getItem: () => null, setItem: () => {} },
    location: { pathname: "/msse-4/", search, hash: "#x" }, history: { state: null, replaceState: (s, t, u) => calls.push(u) } };
  ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(read("core/strings.js"), ctx, { filename: "core/strings.js" });
  vm.runInContext(read("core/i18n.js"), ctx, { filename: "core/i18n.js" });
  return { I: ctx.I18N, S: ctx.I18N_STRINGS, store, calls };
}

function nodeChecks() {
  const parent = read("parent.js"), code = noComments(parent);
  // ── 1 ──
  check(/const pausedExam = /.test(code) && /&& !pausedExam\(e\.id\)\);/.test(code) && /h\.paused === false\) return false/.test(code),
    "1: parent.js's exam list leaves out paused exams (registry paused: true; the tests' switch brings them back, as core/exam-router.js does)");
  check(/const mine = shownExams\(k\);/.test(code) && /shownExams\(k\)\.map\(id =>/.test(code),
    "1: a child's card and read-only view show only exams that aren't paused");
  check(/const kept = k \? \(k\.exams \|\| \[\]\)\.filter\(pausedExam\) : \[\];/.test(code) && /\.concat\(kept\);\s*await busy\(f, \(\) => ctx\.backend\.updateChild\(\{ id, exams \}\)\)/.test(code),
    "1: saving the Exams form keeps a paused exam the child already had");
  // ── 2 ──
  const idx = read("index.html");
  const pm = (/<main id="parentMain"[\s\S]*?<\/main>/.exec(idx) || [""])[0];
  const foot = (/<footer class="app-foot">([\s\S]*?)<\/footer>/.exec(pm) || [])[1] || "";
  check(!!foot && !/data-tm-line|data-tm-plain/.test(foot) && /href="\/trademarks\/"[^>]*>Trademarks and disclaimers →<\/a>/.test(foot),
    "2: the parent page's footer has no trademark line (no College Board notice), and keeps \"Trademarks and disclaimers →\"", foot);
  check(/tm\.textContent = T\("common\.trademarksArrow"\)/.test(code), "2: parent.js labels the footer's link in the page language");
  // ── 3 ──
  const { I, S } = i18nAt("");
  const pick = Object.keys(S).filter(k => k.startsWith("pick."));
  const parts = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(",");
  const bad = pick.filter(k => { const e = S[k]; const m = String(e.mr || "").replace(/\{\w+\}/g, ""); return !e.en || !e.mr || e.dom === false || parts(e.en) !== parts(e.mr) || /[A-Za-z0-9]/.test(m); });
  check(pick.length >= 17 && bad.length === 0, `3: ${pick.length} pick.* entries, each with English and Marathi, the same {x} parts, matched on the page (not dom: false), no Latin letters or digits in the Marathi`, bad);
  check(S["pick.title"].en === S["ph.picker"].en && S["pick.title"].mr === S["ph.picker"].mr && S["pick.forgot"].en === S["ph.forgot"].en && S["pick.forgot"].mr === S["ph.forgot"].mr,
    "3: the picker's title and \"Forgot PIN?\" say what the parent page says (ph.picker, ph.forgot)");
  // The English is exactly what index.html and account.js write (so English is unchanged).
  const acct = read("account.js");
  const picker = (/<div class="auth-panel" data-panel="picker"[\s\S]*?\n {10}<\/div>/.exec(idx) || [""])[0];
  const dialog = (/<dialog id="pinDialog"[\s\S]*?<\/dialog>/.exec(idx) || [""])[0];
  const lit = {
    "pick.title": picker.includes(">Who's practising?<"), "pick.sub": picker.includes(">Choose your name, then enter your PIN.<"),
    "pick.forgot": picker.includes(">Forgot PIN?<") && dialog.includes(">Forgot PIN?<"), "pick.parentPin": dialog.includes(">Parent PIN<") && acct.includes(`: "Parent PIN";`),
    "pick.parent": acct.includes(`tile("Parent or guardian"`), "pick.lockedKid": acct.includes(`"Locked for now: your parent can set a new PIN"`),
    "pick.kidPin": acct.includes(`kid.name + "'s PIN"`), "pick.enterPin": acct.includes(`"Enter the 4-digit PIN."`), "pick.enterParentPin": acct.includes(`"Enter the 4-digit parent PIN."`),
    "pick.badPin": acct.includes(`"That PIN isn't right."`), "pick.otherChild": acct.includes(`"Another child's practice is open on this device: the parent PIN ends it first."`),
    "pick.locked*": acct.includes(`"Too many wrong PINs, so " + (parent ? "the parent PIN" : "this profile") + " is locked for " + (err.minutes || 15) + (err.minutes === 1 ? " minute" : " minutes") + "." + (parent ? "" : " Your parent or guardian can set a new PIN, which unlocks it.")`),
    "pick.signoutPin": acct.includes(`"Signing out of this family's account needs your parent PIN."`), "pick.leave": acct.includes("`Leaving ${user.displayName || \"this child\"}'s practice needs your parent PIN.`"),
  };
  check(Object.values(lit).every(Boolean), "3: every pick.* English is the English index.html and account.js already write", Object.entries(lit).filter(([, v]) => !v).map(([k]) => k));
  I.set("mr");
  const tr = (s) => I.translate(s);
  const got = [tr("Who's practising?"), tr("Asha's PIN"), tr("Parent PIN"), tr("Too many wrong PINs, so the parent PIN is locked for 15 minutes."), tr("Too many wrong PINs, so the parent PIN is locked for 1 minute."),
    tr("Too many wrong PINs, so this profile is locked for 30 minutes. Your parent or guardian can set a new PIN, which unlocks it."), tr("Leaving this child's practice needs your parent PIN."), tr("Leaving Ravi's practice needs your parent PIN.")];
  check(got[0] === "कोण सराव करत आहे?" && got[1] === "Asha चा पिन" && got[2] === "पालक पिन" && /पालक पिन १५ मिनिटांसाठी/.test(got[3]) && /पालक पिन १ मिनिटासाठी/.test(got[4]) && /ही प्रोफाइल ३० मिनिटांसाठी/.test(got[5])
    && got[6] === S["pick.leaveAnon"].mr && got[7] === "Ravi च्या सरावातून बाहेर पडण्यासाठी तुमचा पालक पिन लागेल.", "3: in Marathi the page's English becomes the picker's Marathi (names kept, Devanagari digits, the singular for 1 minute)", got);
  I.set("en");
  check(I.translate("Who's practising?") === null, "3: in English nothing is translated");
  check(/if \(value !== "parent"\) n\.setAttribute\("data-no-i18n", ""\)/.test(acct), "3: a child's name on the picker is never translated (data-no-i18n)");

  // ── 4 ──
  const a = i18nAt("?q=abc123&lang=en&utm_source=fb&utm_campaign=c1", { store: {} });
  check(a.I.lang() === "en" && a.store["examstdy.lang"] === "en" && a.calls.length === 1 && a.calls[0] === "/msse-4/?q=abc123&utm_source=fb&utm_campaign=c1#x",
    "4: ?lang=en: English, saved as the choice (examstdy.lang), and the address keeps ?q= and utm_ without lang", { lang: a.I.lang(), store: a.store, calls: a.calls });
  const b = i18nAt("?lang=mr", { store: { "examstdy.lang": "en" } });
  check(b.I.lang() === "mr" && b.store["examstdy.lang"] === "mr" && b.calls[0] === "/msse-4/#x", "4: ?lang=mr overrides an earlier English choice, and leaves an address with no query", { lang: b.I.lang(), calls: b.calls });
  const c = i18nAt("?q=x&lang=hi", { store: {} });
  check(c.calls.length === 0 && !("examstdy.lang" in c.store), "4: another value (?lang=hi) is left alone: nothing saved, the address unchanged");
  const d = i18nAt("?lang=en&q=x", { throwing: true });
  check(d.I.lang() === "en" && d.calls[0] === "/msse-4/?q=x#x", "4: with storage off, ?lang=en still sets English for the visit");
  const e = i18nAt("?langx=en&q=x", { store: {} });
  check(e.calls.length === 0, "4: only a parameter named exactly lang counts");

  // ── 5 ──
  check(/REGISTRY_SRC = "packs\/registry\.js\?v=22"/.test(parent) && /packs\/registry\.js\?v=22/.test(read("checkout.html")) && /storage-keys\.js\?v=9/.test(read("checkout.html")) && /packs\/registry\.js\?v=22/.test(read("admin.html")) && /packs\/registry\.js\?v=22/.test(idx),
    "5: checkout.html, admin.html and parent.js load registry v22 and storage-keys v9, as index.html does");

  // ── 6 ──
  check(/<td\$\{lab\("ph\.th\.q"\)\}>/.test(code) && /<td\$\{lab\("ph\.th\.right"\)\}>/.test(code) && /<td\$\{lab\("ph\.th\.min"\)\}>/.test(code) && /<td\$\{lab\("ph\.th\.goal"\)\}>/.test(code) && /<td\$\{lab\("ph\.th\.ans"\)\}>/.test(code),
    "6: every cell of the read-only view's tables has data-label from its column's entry");
  const css = read("styles.css");
  check(/\.eh-table\.ph-table td\[data-label\]::before \{ content: attr\(data-label\) ": "/.test(css) && /\.eh-table\.ph-table caption \{ display: block;/.test(css) && /\.eh-table\.ph-table td:empty \{ display: none; \}/.test(css),
    "6: styles.css labels each stacked cell, hides an empty goal cell, and gives the caption its own line");

  // ── Versions ──
  const v = (re) => Number((re.exec(idx) || [])[1]);
  check(v(/core\/strings\.js\?v=(\d+)/) >= 18 && v(/core\/i18n\.js\?v=(\d+)/) >= 6 && v(/data-parent-src="parent\.js\?v=(\d+)"/) >= 21 && v(/account\.js\?v=(\d+)/) >= 52 && v(/core\/plans\.js\?v=(\d+)/) >= 13 && v(/core\/workspace\.js\?v=(\d+)/) >= 41 && v(/styles\.css\?v=(\d+)/) >= 82,
    "versions: strings v18, i18n v6, parent v21, account v52, plans v13, workspace v41, styles v82 (or later)");
  const sw = /const SHELL_VERSION = "(\d+)"/.exec(read("sw.js"));
  check(sw && Number(sw[1]) >= 143, "versions: sw.js SHELL_VERSION 143 or later", sw && sw[1]);
}

// ── Browser ──
const HOOK = { backend: "mock", features: { firstVisit: true, examSwitcher: true } };
const settle = (ms = 300) => L.sleep(ms);
const shownPanel = (pp, name) => pp.waitForFunction((n) => { const a = document.getElementById("authScreen"), p = document.querySelector(`[data-panel="${n}"]`); return a && !a.hidden && p && !p.hidden; }, { timeout: 20000 }, name).then(() => true).catch(() => false);
const parentShown = (pp) => pp.waitForFunction(() => { const m = document.getElementById("parentMain"); return m && !m.hidden && document.querySelector("#parentHome .parent-intro"); }, { timeout: 30000 }).then(() => true).catch(() => false);
const nav = (pp, fn) => Promise.all([pp.waitForNavigation({ waitUntil: "networkidle0", timeout: 20000 }).catch(() => {}), fn()]);
const latin = (s, allow) => (allow.reduce((a, n) => a.split(n).join(" "), String(s)).replace(/ExamStdy/g, " ").match(/.{0,20}[A-Za-z0-9].{0,20}/g) || []);

async function openParent(browser, base, { lang, email, errors, tag }) {
  const bctx = await browser.createBrowserContext();
  const pp = await bctx.newPage();
  pp.on("pageerror", err => errors.push(tag + ": " + err.message));
  pp.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource|net::|mock email/.test(m.text())) errors.push(tag + ": " + m.text()); });
  await pp.setViewport({ width: 1280, height: 900 });
  await pp.evaluateOnNewDocument((h, l) => { window.SATPREP_TEST_HOOK = h; try { if (l) localStorage.setItem("examstdy.lang", l); } catch (_) {} }, HOOK, lang);
  await pp.goto(base, { waitUntil: "networkidle0" });
  await L.waitScreen(pp, "examPicker");
  await pp.evaluate((e, y) => SATPREP_ACCOUNT.backend.signUpParent({ email: e, password: "parent-pass-10", birthYear: y, country: "IN" }), email, year - 40);
  let mail = null;
  for (let i = 0; i < 40 && !mail; i++) { mail = (await pp.evaluate(() => SATPREP_ACCOUNT.backend.outbox())).find(x => x.to === email && /Confirm your ExamStdy email/.test(x.subject)); if (!mail) await L.sleep(150); }
  await pp.goto(mail.links[0].url, { waitUntil: "networkidle0" });
  check(await parentShown(pp), `${tag}: the parent page opens`);
  return { bctx, pp };
}

async function parentChecks(browser, base, errors) {
  // A child who had the paused SAT before the pause, and the Class 4 exam.
  for (const lang of ["en", "mr"]) {
    const email = `r10-parent-${lang}@example.com`;
    const { bctx, pp } = await openParent(browser, base, { lang, email, errors, tag: "parent " + lang });
    await L.seedFamily(pp, { ppin: "1357", kids: [{ name: "Asha", pin: "2580", exams: ["sat", "msse-4"] }] });
    await pp.waitForFunction(() => document.querySelectorAll(".ph-kid").length === 1, { timeout: 15000 });
    await settle();
    const id = await pp.$eval(".ph-kid", k => k.dataset.kid);
    const card = await pp.$eval(".ph-kid .ph-exams", e => e.innerText);
    check(!CB.test(card) && (lang === "en" ? /Primary Scholarship Examination \(Class 4\)|Class 4/.test(card) : /इयत्ता ४/.test(card)), `1 (${lang}): the card shows the Class 4 exam, not the paused SAT`, card);
    await pp.evaluate((i) => document.querySelector(`[data-ph="exams"][data-id="${i}"]`).click(), id);
    await settle();
    const offered = await pp.$$eval('[data-ph-form="exams"] input[name=exam]', els => els.map(e => e.value));
    check(offered.join() === "msse-4,msse-7", `1 (${lang}): the Exams form offers the two scholarship exams only`, offered);
    await pp.evaluate(() => { for (const c of document.querySelectorAll('[data-ph-form="exams"] input[name=exam]')) c.checked = c.value === "msse-7"; document.querySelector('[data-ph-form="exams"] button[type=submit]').click(); });
    await L.sleep(700);
    const saved = await pp.evaluate(async () => (await SATPREP_ACCOUNT.backend.listChildren())[0].exams);
    check(saved.slice().sort().join() === "msse-7,sat", `1 (${lang}): saving the form keeps the paused SAT stored (not shown), with the new choice`, saved);
    // The footer: no College Board notice; the Trademarks link in the page language.
    const ft = await pp.$eval("#parentMain .app-foot", f => ({ text: f.innerText, href: f.querySelector("a.tm-link").getAttribute("href") }));
    check(!CB.test(ft.text) && !/not affiliated|independent practice site/.test(ft.text) && ft.href === "/trademarks/" && ft.text.trim() === (lang === "en" ? "Trademarks and disclaimers →" : "ट्रेडमार्क आणि स्पष्टीकरणे →"),
      `2 (${lang}): the parent page's footer is only the Trademarks link, no College Board/PSAT/NMSC notice`, ft);
    const all = await pp.evaluate(() => document.getElementById("parentMain").innerText);
    check(!CB.test(all), `1-2 (${lang}): no College Board mark anywhere on the parent page`, (all.match(/.{0,40}(College Board|PSAT|SAT®).{0,40}/) || [])[0]);
    // The read-only view on a phone (F6): progress for the table and the chapters.
    await pp.evaluate(() => {
      const k = PARENT_HOME.state().kids[0], p = PARENT_HOME.state().progress;
      const t = new Date(), day = (i) => { const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() - i); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
      p[k.id] = { "sat-prep-daily": { [day(0)]: { q: 12, c: 9, met: true }, [day(1)]: { q: 5, c: 2, met: false } }, "sat-prep-study-time": { [day(0)]: 1500, [day(1)]: 300 },
        "xp.msse-7.scores": { [day(0)]: {} }, "xp.msse-7.practice": { chapters: { "msse-7.math.fractions": { n: 10, c: 6 } } }, "xp.sat.scores": { [day(0)]: {} }, "xp.sat.practice": { chapters: { "sat.math.algebra": { n: 4, c: 1 } } } };
    });
    await pp.setViewport(PHONE);
    await pp.evaluate((i) => document.querySelector(`[data-ph="view"][data-id="${i}"]`).click(), id);
    await settle(500);
    const view = await pp.evaluate(() => {
      const h = document.getElementById("parentHome");
      const cells = [...h.querySelectorAll(".ph-table td")].map(td => ({ label: td.dataset.label, before: getComputedStyle(td, "::before").content, shown: getComputedStyle(td).display !== "none", text: td.textContent }));
      const cap = h.querySelector(".ph-table caption"), tbl = cap && cap.closest("table");
      return { cells, titles: [...h.querySelectorAll(".eh-card-title")].map(e => e.textContent), text: h.innerText,
        cap: cap ? { w: Math.round(cap.getBoundingClientRect().width), tw: Math.round(tbl.getBoundingClientRect().width), lines: Math.round(cap.getBoundingClientRect().height / parseFloat(getComputedStyle(cap).lineHeight)) } : null,
        over: document.documentElement.scrollWidth - innerWidth };
    });
    const want = lang === "en" ? ["Questions", "Right", "Minutes", "Goal met", "Answered"] : ["प्रश्न", "बरोबर", "मिनिटे", "ध्येय पूर्ण", "सोडवलेले"];
    const unlabelled = view.cells.filter(c => !c.label || !want.includes(c.label));
    const shownBad = view.cells.filter(c => c.shown && !(c.before.includes(c.label)));
    check(view.cells.length >= 7 * 4 + 2 && unlabelled.length === 0 && shownBad.length === 0, `6 (${lang}) at 360: every stacked cell shows its column's name in the page language`, { unlabelled: unlabelled.slice(0, 3), shownBad: shownBad.slice(0, 3) });
    check(view.cells.filter(c => c.label === want[3] && !c.text).every(c => !c.shown), `6 (${lang}) at 360: a day that missed the goal shows no bare "${want[3]}" label`);
    check(view.cap && view.cap.w >= view.cap.tw - 2 && view.cap.lines <= 2, `6 (${lang}) at 360: the chapter caption spans the table, not squeezed`, view.cap);
    check(view.over <= 0, `6 (${lang}) at 360: no sideways scroll in the read-only view`, view.over);
    check(view.titles.length >= 2 && !view.titles.some(t => CB.test(t)) && !/Algebra/.test(view.text) && /Fractions/.test(view.text), `1 (${lang}): the read-only view shows the scholarship exam's chapters, not the paused SAT's`, view.titles);
    if (lang === "mr") {
      const l = latin(view.text, ["Asha", "Fractions"]);
      check(l.length === 0, "6 (mr): the read-only view has no Latin letters or digits but the name and chapter ids", l.slice(0, 4));
    }
    await pp.setViewport({ width: 1280, height: 900 });
    await bctx.close();
  }
}

async function pickerChecks(browser, base, errors) {
  const snaps = {};
  for (const lang of ["en", "mr"]) {
    const email = `r10-picker-${lang}@example.com`;
    const { bctx, pp } = await openParent(browser, base, { lang, email, errors, tag: "picker " + lang });
    await L.seedFamily(pp, { ppin: "1357", kids: [{ name: "Asha", pin: "2580", exams: ["msse-4"] }] });
    await pp.waitForFunction(() => document.querySelectorAll(".ph-kid").length === 1, { timeout: 15000 });
    await nav(pp, () => pp.click("#parentPicker"));
    check(await shownPanel(pp, "picker"), `3 (${lang}): "Who's practising?" opens`);
    await settle(500);
    const P = '[data-panel="picker"]';
    const panelText = () => pp.$eval(P, p => p.innerText.replace(/\s+/g, " ").trim());
    const s = { lang: await pp.evaluate(() => document.documentElement.lang) };
    s.base = await panelText();
    s.title = await pp.$eval(`${P} .auth-title`, e => e.textContent);
    await pp.click(`${P} [data-pick]:not([data-pick="parent"])`);
    await settle();
    s.kidLabel = await pp.$eval("[data-picker-pin-label]", e => e.textContent);
    await pp.$eval("[data-picker-pin] [name=pin]", el => { el.value = "12"; });
    await pp.click("[data-picker-pin] button[type=submit]");
    await settle();
    s.short = await pp.$eval(`${P} [data-error]`, e => e.textContent);
    await pp.$eval("[data-picker-pin] [name=pin]", el => { el.value = "9999"; });
    await pp.click("[data-picker-pin] button[type=submit]");
    await settle(600);
    s.wrong = await pp.$eval(`${P} [data-error]`, e => e.textContent);
    for (let i = 0; i < 4; i++) { await pp.$eval("[data-picker-pin] [name=pin]", el => { el.value = "9999"; }); await pp.click("[data-picker-pin] button[type=submit]"); await settle(500); }
    s.locked = await pp.$eval(`${P} [data-error]`, e => e.textContent);
    await pp.click(`${P} [data-pick="parent"]`);
    await settle();
    s.parentLabel = await pp.$eval("[data-picker-pin-label]", e => e.textContent);
    s.withPin = await panelText();
    await pp.click(`${P} [data-act="signout"]`);
    await pp.waitForFunction(() => document.getElementById("pinDialog").open, { timeout: 5000 }).catch(() => {});
    s.dialog = await pp.$eval("#pinDialog", d => d.innerText.replace(/\s+/g, " ").trim());
    await pp.$eval("#pinDialogInput", el => { el.value = "1"; });
    await pp.click("#pinDialogForm button[type=submit]");
    await settle();
    s.dialogErr = await pp.$eval("#pinDialogError", e => e.textContent);
    await pp.click("#pinDialogCancel");
    await settle();
    // Reload: Asha's tile now says she is locked.
    await nav(pp, () => pp.reload({ waitUntil: "networkidle0" }));
    await shownPanel(pp, "picker");
    await settle(500);
    s.lockedTile = await panelText();
    s.layout = await (async () => {
      await pp.setViewport(PHONE); await settle();
      const r = await pp.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth }));
      await pp.setViewport({ width: 1280, height: 900 }); return r;
    })();
    if (lang === "mr") {
      // The switch on the sign-in screen: English, then back.
      await pp.click('#authScreen .lang-switch [data-lang-set="en"]');
      await settle(400);
      s.switchedEn = await panelText();
      await pp.click('#authScreen .lang-switch [data-lang-set="mr"]');
      await settle(400);
      s.switchedMr = await panelText();
    }
    snaps[lang] = s;
    await bctx.close();
  }
  const en = snaps.en, mr = snaps.mr;
  info("picker en: " + JSON.stringify(en));
  info("picker mr: " + JSON.stringify(mr));
  check(en.lang === "en" && en.title === "Who's practising?" && /Choose your name, then enter your PIN\./.test(en.base) && /Parent or guardian/.test(en.base) && en.kidLabel === "Asha's PIN" && en.short === "Enter the 4-digit PIN."
    && en.wrong === "That PIN isn't right." && en.locked === "Too many wrong PINs, so this profile is locked for 15 minutes. Your parent or guardian can set a new PIN, which unlocks it." && en.parentLabel === "Parent PIN"
    && /Forgot PIN\?/.test(en.withPin) && /Signing out of this family's account needs your parent PIN\./.test(en.dialog) && en.dialogErr === "Enter the 4-digit parent PIN." && /Locked for now: your parent can set a new PIN/.test(en.lockedTile),
  "3 (en): the picker, its PIN prompt, errors and the parent PIN dialog read in English as before", en);
  check(mr.lang === "mr" && mr.title === "कोण सराव करत आहे?" && /तुमचे नाव निवडा, मग तुमचा पिन टाका\./.test(mr.base) && /पालक किंवा संरक्षक/.test(mr.base) && mr.kidLabel === "Asha चा पिन" && mr.short === "४ अंकी पिन टाका."
    && mr.wrong === "हा पिन बरोबर नाही." && /ही प्रोफाइल १५ मिनिटांसाठी बंद केली आहे/.test(mr.locked) && mr.parentLabel === "पालक पिन" && /पिन विसरलात\?/.test(mr.withPin) && /पुढे चला/.test(mr.withPin) && /साइन आउट/.test(mr.withPin)
    && /या कुटुंबाच्या खात्यातून साइन आउट करण्यासाठी तुमचा पालक पिन लागेल\./.test(mr.dialog) && /रद्द करा/.test(mr.dialog) && mr.dialogErr === "४ अंकी पालक पिन टाका." && /सध्या बंद आहे: तुमचे पालक नवा पिन ठेवू शकतात/.test(mr.lockedTile),
  "3 (mr): the picker's title, tiles, PIN prompt, errors and the parent PIN dialog are in Marathi", mr);
  const email = "r10-picker-mr@example.com";
  const left = [mr.base, mr.withPin, mr.dialog, mr.lockedTile, mr.locked, mr.wrong].flatMap(t => latin(t, ["Asha", email]));
  check(left.length === 0, "3 (mr): no Latin letters or digits on the picker or the dialog but the child's name, the email and the brand", left.slice(0, 6));
  check(mr.switchedEn === en.lockedTile.split("r10-picker-en@").join("r10-picker-mr@") && mr.switchedMr === mr.lockedTile, "3: the sign-in screen's switch turns the picker to English (as a page opened in English) and back", { switchedEn: mr.switchedEn, en: en.lockedTile });
  check(en.layout.over <= 0 && mr.layout.over <= 0, "3: the picker at 360 has no sideways scroll, in both languages", [en.layout, mr.layout]);
}

async function langLinkChecks(browser, base, errors) {
  const q = FX.SHOWCASE.split(":")[1];
  const open = async (url, stored, tag) => {
    const bctx = await browser.createBrowserContext();
    const pp = await bctx.newPage();
    pp.on("pageerror", err => errors.push(tag + ": " + err.message));
    pp.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource|net::/.test(m.text())) errors.push(tag + ": " + m.text()); });
    await pp.setViewport({ width: 390, height: 664, isMobile: true, hasTouch: true });
    await pp.evaluateOnNewDocument((s) => { window.SATPREP_TEST_HOOK = { backend: "mock", features: { firstVisit: true } }; try { if (s && !sessionStorage.getItem("r10-seeded")) { sessionStorage.setItem("r10-seeded", "1"); localStorage.setItem("examstdy.lang", s); } } catch (_) {} }, stored);
    await pp.goto(base + url, { waitUntil: "networkidle0" });
    await pp.waitForFunction(() => document.body.classList.contains("lp-on") && (document.querySelector("#ehPractice") || {}).textContent, { timeout: 25000 }).catch(() => null);
    await settle(500);
    const r = await pp.evaluate(() => ({ lang: document.documentElement.lang, stored: localStorage.getItem("examstdy.lang"), search: location.search, path: location.pathname, text: (document.querySelector("#ehPractice") || {}).textContent || "",
      pressed: [...document.querySelectorAll('.lang-switch [aria-pressed="true"]')].map(b => b.dataset.langSet) }));
    return { bctx, pp, r };
  };
  // An English-medium ad: no choice yet, ?lang=en.
  const a = await open(`msse-4/?q=${q}&lang=en&utm_source=fb&utm_campaign=r10`, null, "?lang=en");
  check(a.r.lang === "en" && a.r.stored === "en" && a.r.pressed.every(x => x === "en") && a.r.pressed.length > 0, "4: /msse-4/?q=…&lang=en: the landing is in English, saved as the choice, the switch shows English", a.r);
  check(a.r.search === `?q=${q}&utm_source=fb&utm_campaign=r10` && a.r.path === "/msse-4/", "4: the address keeps ?q= and the utm_ tags, without lang", a.r.search);
  check(/Q27/.test(a.r.text), "4: the ad's question (?q=) still shows first on the landing", a.r.text.slice(0, 160));
  // Reload: still English (the choice is saved, the parameter is gone).
  await a.pp.reload({ waitUntil: "networkidle0" });
  await settle(800);
  check((await a.pp.evaluate(() => document.documentElement.lang)) === "en", "4: a reload stays in English");
  // The switch after the link still wins on a reload (lang left the address).
  await a.pp.evaluate(() => { const b = document.querySelector('.lang-switch [data-lang-set="mr"]'); if (b) b.click(); });
  await settle(500);
  await a.pp.reload({ waitUntil: "networkidle0" });
  await settle(800);
  check((await a.pp.evaluate(() => [document.documentElement.lang, localStorage.getItem("examstdy.lang")].join())) === "mr,mr", "4: a later switch to मराठी isn't undone by a reload");
  await a.bctx.close();
  // A Marathi link for someone who chose English before.
  const b = await open(`msse-4/?q=${q}&lang=mr&utm_source=ig`, "en", "?lang=mr");
  check(b.r.lang === "mr" && b.r.stored === "mr" && b.r.search === `?q=${q}&utm_source=ig` && /प्रश्न\s२७/.test(b.r.text), "4: ?lang=mr turns an English choice to Marathi; ?q= and utm_ stay; the ad's question first", b.r);
  await b.bctx.close();
  // No lang: as before (Marathi, the packs' default; nothing saved).
  const c = await open(`msse-4/?q=${q}&utm_source=fb`, null, "no lang");
  check(c.r.lang === "mr" && c.r.stored === null && c.r.search === `?q=${q}&utm_source=fb`, "4: without lang, as before: Marathi, nothing saved, the address untouched", c.r);
  await c.bctx.close();
}

async function browserChecks() {
  const RS = require("./route-server");
  const pub = RS.build();
  const { server } = await RS.start({ port: PORT, dir: pub, compat: true });
  const base = "http://127.0.0.1:" + PORT + "/";
  const errors = [];
  const { browser } = await L.launch({ autologin: false, exam: null, viewport: { width: 1280, height: 900 } });
  try {
    await parentChecks(browser, base, errors);
    await pickerChecks(browser, base, errors);
    await langLinkChecks(browser, base, errors);
  } catch (e) { check(false, "ran to the end", e.stack); } finally {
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
