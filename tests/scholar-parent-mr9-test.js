#!/usr/bin/env node
/*
 * The parent page in Marathi (scholar-parent-mr-9, 2026-12-09): parent.js follows the page
 * language through core/strings.js "ph.*" entries, with the मराठी / English switch in its header.
 *
 *   node tests/scholar-parent-mr9-test.js          Node checks, then the browser
 *   node tests/scholar-parent-mr9-test.js node     Node checks only
 *
 * Node:
 *   - every ph.* entry has English and Marathi with the same {x} parts, dom: false, Devanagari
 *     digits only, and no Latin words in the Marathi but the brand-like names allowed below;
 *   - ph.none and ph.identity's English is exactly the English parent.js still writes in place
 *     (pinned by scholar-release8 and scholar-fixes3; the identity note is compliance-approved);
 *   - parent.js asks for its words (no English left in the main view's templates but the hidden
 *     add-child form and the two pinned lines), and redraws on I18N.onChange;
 *   - the locked line's time is 24-hour in Marathi ("१३:२७", not "०१:२७ PM") and the released
 *     format in English; Marathi dates and times in every month and weekday have no Latin letters;
 *   - versions: core/strings.js v17+, parent.js v20+, sw.js SHELL 142+.
 * Browser (a Render-like build, tests/route-server.js, port SCHOLAR_PARENT_MR9_PORT, default
 * 5929; mock backend; a parent with no children, then one child seeded through tests/lib.js
 * seedFamily):
 *   - English unchanged: the same steps (no children; one child; Rename, Reset PIN, Exams,
 *     Remove, the parent PIN and Delete forms; PIN and name errors; the saved notes; the
 *     read-only view) draw byte-identical #parentHome HTML and header labels with this tree's
 *     parent.js and with the released one (BASE_REF, git show), apart from generated ids and
 *     r10's two intended changes (no paused exam in the Exams form; data-label cells in the
 *     read-only view); the service worker is bypassed so the released file is really the one run;
 *   - Marathi: the same steps leave no Latin letters or Latin digits on the page (text, titles
 *     and aria-labels) except the child's name, the parent's email and the brand;
 *   - the steps end on a locked child (English: in the comparison; Marathi: the card has no Latin
 *     letters or digits but the name);
 *   - the header's switch redraws the page in the other language at once, and back; an error under
 *     an open form (wrong parent PIN, empty name) is drawn again in the new language;
 *   - 360 and 1366, no children and one child, both languages: no sideways scroll, the header's
 *     buttons inside the screen;
 *   - no console errors.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { execFileSync } = require("child_process");
const L = require("./lib");
const { check, info } = L;
if (!process.env.SATPREP_MINOR_ACCOUNTS) process.env.SATPREP_MINOR_ACCOUNTS = "on";

const ROOT = L.ROOT;
const PORT = Number(process.env.SCHOLAR_PARENT_MR9_PORT || 5929);
const NODE_ONLY = process.argv[2] === "node";
// The release before this change (production caa6e706 = e9ccef0a plus reports): its parent.js is
// the English this tree must still write.
const BASE_REF = "e9ccef0a";
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true, deviceScaleFactor: 1 };
const WIDE = { width: 1366, height: 900, deviceScaleFactor: 1 };
const year = new Date().getFullYear();
const noComments = (s) => s.replace(/\/\/.*|\/\*[\s\S]*?\*\//g, "");
const CHILD = "Asha";
const EMAIL_EN = "parent-mr-en@example.com", EMAIL_OLD = "parent-mr-old@example.com", EMAIL_MR = "parent-mr-mr@example.com";

// The registry's paused exams (owner, 2026-12-08), which the Exams form leaves out since r10.
function pausedExamIds() {
  const ctx = {}; ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(read("packs/registry.js"), ctx, { filename: "packs/registry.js" });
  return (ctx.EXAM_CATALOG || []).filter(e => e.paused === true).map(e => e.id);
}

function loadStrings() {
  const store = {};
  const ctx = { console, localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } } };
  ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(read("core/strings.js"), ctx, { filename: "core/strings.js" });
  vm.runInContext(read("core/i18n.js"), ctx, { filename: "core/i18n.js" });
  return ctx;
}

function nodeChecks() {
  const ctx = loadStrings();
  const S = ctx.I18N_STRINGS;
  const ph = Object.keys(S).filter(k => k.startsWith("ph."));
  check(ph.length >= 100, `core/strings.js has the parent page's entries (${ph.length} ph.*)`);
  const parts = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(",");
  const bad = [];
  for (const k of ph) {
    const e = S[k];
    if (typeof e.en !== "string" || typeof e.mr !== "string" || !e.mr.trim()) bad.push(k + ": missing");
    else {
      if (e.dom !== false) bad.push(k + ": not dom: false");
      if (parts(e.en) !== parts(e.mr)) bad.push(k + ": {x} parts differ");
      const m = e.mr.replace(/\{\w+\}/g, "");
      if (/[0-9]/.test(m)) bad.push(k + ": Latin digits");
      if (/[A-Za-z]/.test(m)) bad.push(k + ": Latin letters: " + m);
      if (/\bofficial\b|coming soon|अधिकृत|लवकरच/i.test(e.en + e.mr)) bad.push(k + ": banned wording");
    }
  }
  check(bad.length === 0, "every ph.* entry: both languages, the same {x} parts, dom: false, Devanagari digits, no Latin words in the Marathi, no \"official\" or \"coming soon\"", bad);

  const parent = read("parent.js"), code = noComments(parent);
  const idNote = /data-identity-note>(Indian law[^<]*)</.exec(parent);
  check(!!idNote && idNote[1] === S["ph.identity"].en, "ph.identity's English is, byte for byte, the compliance-approved note parent.js writes in English", idNote && idNote[1]);
  check(/: `There are no child profiles on this account\.`;/.test(code) && S["ph.none"].en === "There are no child profiles on this account.", "ph.none's English is the zero-children line parent.js writes in English");
  check(/मे २०२७/.test(S["ph.identity"].mr) && /डिजिलॉकर/.test(S["ph.identity"].mr), "the identity note's Marathi keeps the date (मे २०२७) and DigiLocker (डिजिलॉकर)", S["ph.identity"].mr);
  // The Marathi proofread's two meaning fixes (round 2): the remove line promises no timing the
  // English lacks, and the privacy line covers marketing, not only ads. "Can't be undone" is
  // पूर्ववत, not "परत" (which reads as "refunded" beside the refund lines).
  const mr = (k) => S[k].mr;
  check(!/लगेच/.test(mr("ph.removeBody")) && /मार्केटिंग/.test(mr("ph.acctNote")) && /पूर्ववत करता येणार नाही/.test(mr("ph.removeBody")) && /पूर्ववत करता येणार नाही/.test(mr("ph.delBody")) && !/परत करता येणार नाही/.test(mr("ph.removeBody") + mr("ph.delBody")),
    "Marathi proofread: ph.removeBody adds no \"लगेच\", ph.acctNote says मार्केटिंग, and \"can't be undone\" is पूर्ववत", [mr("ph.removeBody"), mr("ph.acctNote")]);
  // What's left in English in the templates: the hidden add-child form and its "added" card, the two pinned lines.
  const visible = code.replace(/function addedHtml[\s\S]*?\n {2}\}\n/, "").replace(/function addFormHtml[\s\S]*?\n {2}\}\n/, "")
    .replace(/const esc = .*\n/, "").replace(/data-ph="add-open">Add a child</, "")
    .replace(/const how = `[^`]*`;/, "").replace(/`Add each child here[^`]*`/, "").replace(/data-identity-note>Indian law[^<]*</, "").replace(/`There are no child profiles on this account\.`/, "");
  const leftovers = [...visible.matchAll(/>([^<>`${}]*[A-Za-z]{3,}[^<>`${}]*)</g)].map(m => m[1].trim()).filter(s => s && !/^\s*$/.test(s));
  check(leftovers.length === 0, "parent.js: no English text left between tags in the main view's templates", leftovers.slice(0, 10));
  check(/I18N\.onChange\(/.test(code) && /header\(\);\s*if \(loaded\) render\(true\);/.test(code), "parent.js redraws the header and the page on I18N.onChange, keeping open forms' error notes");
  // Round 3 (tester F3): Marathi's lock time is the 24-hour clock (no "PM"); the English is the
  // released expression, character for character.
  check(/mr\(\) \? new Date\(t\)\.toLocaleTimeString\("mr-IN", \{ hour: "2-digit", minute: "2-digit", hourCycle: "h23" \}\)/.test(code)
    && code.includes(`: new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }))`) && /T\("ph\.locked", \{ t: esc\(lockTime\(k\.lockedUntil\)\) \}\)/.test(code),
  "parent.js: the locked line's time is 24-hour in Marathi (hourCycle h23) and the released format in English");
  // Every other date the page formats in Marathi has no Latin letters (Node's ICU, as Chrome's).
  const dates = [];
  for (let m = 0; m < 12; m++) {
    const d = new Date(2026, m, 5 + (m % 7), 13, 27);
    dates.push(d.toLocaleDateString("mr-IN", { weekday: "short", day: "numeric", month: "short" }), d.toLocaleDateString("mr-IN", { weekday: "short" }),
      d.toLocaleDateString("mr-IN", { day: "numeric", month: "short", year: "numeric" }), d.toLocaleTimeString("mr-IN", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }));
  }
  const latinDates = dates.filter(s => /[A-Za-z0-9]/.test(s));
  check(latinDates.length === 0 && dates.includes("१३:२७"), "Marathi dates and times in every month and weekday (day labels, plan dates, the lock time): no Latin letters or digits", latinDates.slice(0, 5));
  check(/insertAdjacentHTML\("afterbegin", I\(\)\.switchHtml\(\)\)/.test(code), "parent.js puts the मराठी / English switch in the parent page's header");

  // t() in both languages: plural, digits, values.
  const I = ctx.I18N;
  I.set("en");
  const en = [I.t("ph.pdays1", { n: 1 }), I.t("ph.pdays", { n: 3 }), I.t("ph.err.locked", { n: 15 }), I.t("ph.viewAs", { name: "Asha" })];
  check(en.join("|") === "1 practice day|3 practice days|Too many wrong PINs, so the parent PIN is locked for 15 minutes.|View as Asha", "English: the entries read as parent.js wrote them", en);
  I.set("mr");
  const mrv = [I.t("ph.pdays", { n: 3 }), I.t("ph.err.locked", { n: 15 }), I.t("ph.err.locked1", { n: 1 }), I.t("ph.bar1", { day: "सोम", q: 2, m: 1 })];
  check(mrv[0] === "३ दिवस सराव" && /१५ मिनिटांसाठी/.test(mrv[1]) && /१ मिनिटासाठी/.test(mrv[2]) && mrv[3] === "सोम: २ प्रश्न, १ मिनिट", "Marathi: Devanagari digits and the singular where Marathi has one", mrv);
  I.set("en");

  const idx = read("index.html");
  const v = (re) => Number((re.exec(idx) || [])[1]);
  // Round 2 (the Marathi proofread) changed only strings: core/strings.js v17. Round 3 (the lock
  // time and error notes) changed parent.js: v20, SHELL 142.
  check(v(/core\/strings\.js\?v=(\d+)/) >= 17 && v(/data-parent-src="parent\.js\?v=(\d+)"/) >= 20, "versions: index.html loads core/strings.js v17+ and parent.js v20+");
  const sw = /const SHELL_VERSION = "(\d+)"/.exec(read("sw.js"));
  check(sw && Number(sw[1]) >= 142, "versions: sw.js SHELL_VERSION 142 or later", sw && sw[1]);
}

// ── Browser ──
const HOOK = { backend: "mock", features: { firstVisit: true, examSwitcher: true } };
async function openParent(browser, base, { lang, email, oldParent, errors, tag }) {
  const bctx = await browser.createBrowserContext();
  const pp = await bctx.newPage();
  pp.on("pageerror", err => errors.push(tag + ": " + err.message));
  pp.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource|net::|mock email/.test(m.text())) errors.push(tag + ": " + m.text()); });
  // No service worker (r10): sw.js precaches parent.js itself, from the network and outside this
  // page's request interception, so with it the "released" run below got this tree's parent.js
  // and the English comparison compared this tree with itself. Both runs skip it alike.
  await pp.setBypassServiceWorker(true);
  if (oldParent) {
    await pp.setRequestInterception(true);
    pp.on("request", r => (/\/parent\.js(\?|$)/.test(r.url()) ? r.respond({ status: 200, contentType: "application/javascript", body: oldParent }) : r.continue()));
  }
  await pp.setViewport({ width: 1280, height: 900 });
  await pp.evaluateOnNewDocument((h, l) => { window.SATPREP_TEST_HOOK = h; try { localStorage.setItem("examstdy.lang", l); } catch (_) {} }, HOOK, lang);
  await pp.goto(base, { waitUntil: "networkidle0" });
  await L.waitScreen(pp, "examPicker");
  await pp.evaluate((e, y) => SATPREP_ACCOUNT.backend.signUpParent({ email: e, password: "parent-pass-9", birthYear: y, country: "IN" }), email, year - 40);
  let mail = null;
  for (let i = 0; i < 40 && !mail; i++) { mail = (await pp.evaluate(() => SATPREP_ACCOUNT.backend.outbox())).find(x => x.to === email && /Confirm your ExamStdy email/.test(x.subject)); if (!mail) await L.sleep(150); }
  await pp.goto(mail.links[0].url, { waitUntil: "networkidle0" });
  const ok = await pp.waitForFunction(() => { const a = document.getElementById("authScreen"), m = document.getElementById("parentMain"); return a && a.hidden && m && !m.hidden && document.querySelector("#parentHome .parent-intro"); }, { timeout: 30000 }).then(() => true).catch(() => false);
  check(ok, `${tag}: a parent with no children opens the parent page`);
  return { bctx, pp };
}

// What the page shows now: #parentHome's HTML (generated ids normalised), its visible text, its
// titles and aria-labels, and the header's labels.
async function snap(pp) {
  const s = await pp.evaluate(() => {
    const h = document.getElementById("parentHome");
    const attrs = [...h.querySelectorAll("[title],[aria-label]")].flatMap(el => ["title", "aria-label"].map(a => el.getAttribute(a)).filter(Boolean));
    return { html: h.innerHTML, text: h.innerText, attrs, picker: document.getElementById("parentPicker").textContent, out: document.getElementById("parentSignOut").textContent, lang: document.documentElement.lang };
  });
  s.html = s.html.replace(/(data-(?:kid|id|child|ph-plan|ph-report|sub)=")[^"]*"/g, "$1ID\"");
  return s;
}
const settle = () => L.sleep(250);
async function click(pp, sel) { await pp.evaluate((s) => document.querySelector(s).click(), sel); await settle(); }
async function submit(pp, form, fields) {
  await pp.evaluate((form, fields) => {
    const f = document.querySelector(`[data-ph-form="${form}"]`);
    for (const [k, v] of Object.entries(fields)) { if (f.elements[k].type === "checkbox") f.elements[k].checked = v; else f.elements[k].value = v; }
    f.querySelector("button[type=submit]").disabled = false;
    f.querySelector("button[type=submit]").click();
  }, form, fields);
  await L.sleep(600);
}
async function layout(pp, tag, out) {
  for (const vp of [PHONE, WIDE]) {
    await pp.setViewport(vp);
    await L.sleep(300);
    const r = await pp.evaluate(() => {
      const iw = document.documentElement.clientWidth;
      const outside = [...document.querySelectorAll("#parentMain header button, #parentMain header .lang-switch")].filter(el => el.offsetParent).map(el => ({ t: el.textContent.trim(), r: Math.round(el.getBoundingClientRect().right) })).filter(x => x.r > iw + 1);
      return { over: document.documentElement.scrollWidth - innerWidth, outside };
    });
    out.push({ tag: tag + " " + vp.width, ...r });
  }
  await pp.setViewport({ width: 1280, height: 900 });
  await settle();
}

// The same steps, in whichever language the page is in. Returns [label, snapshot] pairs.
async function flow(pp, { layouts, beforeOne } = {}) {
  const shots = [];
  const take = async (label) => shots.push([label, await snap(pp)]);
  await take("zero");
  if (layouts) await layout(pp, "zero", layouts);
  await L.seedFamily(pp, { ppin: "1357", kids: [{ name: CHILD, pin: "2580", exams: ["msse-4"] }] });
  await pp.waitForFunction(() => document.querySelectorAll(".ph-kid").length === 1, { timeout: 15000 });
  await settle();
  await take("one");
  if (layouts) await layout(pp, "one", layouts);
  if (beforeOne) await beforeOne(shots);
  const id = await pp.$eval(".ph-kid", k => k.dataset.kid);
  const btn = (a) => `[data-ph="${a}"][data-id="${id}"]`;
  await click(pp, btn("rename")); await take("rename");
  await submit(pp, "rename", { name: "" }); await take("rename: empty name");
  await submit(pp, "rename", { name: "a@b.com" }); await take("rename: email as name");
  await click(pp, '[data-ph="cancel"]');
  await click(pp, btn("pin")); await take("reset PIN");
  await submit(pp, "pin", { pin: "1111", pin2: "1111" }); await take("reset PIN: repeated digit");
  await submit(pp, "pin", { pin: "1234", pin2: "1234" }); await take("reset PIN: run");
  await submit(pp, "pin", { pin: "2468", pin2: "2469" }); await take("reset PIN: no match");
  await submit(pp, "pin", { pin: "2468", pin2: "2468" }); await take("reset PIN: saved");
  await click(pp, btn("exams")); await take("exams");
  await submit(pp, "exams", {}); await take("exams: saved");
  await click(pp, btn("remove")); await take("remove");
  await submit(pp, "remove", { sure: false }); await take("remove: not ticked");
  await click(pp, '[data-ph="cancel"]');
  await pp.evaluate(() => { const s = document.querySelector("[data-ph-report]"); s.value = "daily"; s.dispatchEvent(new Event("change", { bubbles: true })); });
  await L.sleep(600); await take("report: daily");
  await pp.evaluate(() => { const s = document.querySelector("[data-ph-report]"); s.value = "off"; s.dispatchEvent(new Event("change", { bubbles: true })); });
  await L.sleep(600); await take("report: off");
  await click(pp, '[data-ph="ppin-open"]'); await take("parent PIN form");
  await submit(pp, "ppin", { current: "1357", pin: "1111", pin2: "1111" }); await take("parent PIN: repeated digit");
  await submit(pp, "ppin", { current: "1357", pin: "2469", pin2: "2469" }); await take("parent PIN: saved");
  await click(pp, '[data-ph="delete-open"]'); await take("delete account");
  await click(pp, '[data-ph="delete-cancel"]');
  await click(pp, btn("view")); await take("view as");
  await click(pp, '[data-ph="view-back"]'); await take("back");
  // A child locked after wrong PINs (round 3, tester F3): locked until 13:27 today, shown on the
  // next redraw (opening and cancelling Rename works the same in the released parent.js).
  await pp.evaluate(() => { const t = new Date(); PARENT_HOME.state().kids[0].lockedUntil = new Date(t.getFullYear(), t.getMonth(), t.getDate(), 13, 27).toISOString(); });
  await click(pp, btn("rename")); await click(pp, '[data-ph="cancel"]'); await take("locked child");
  return shots;
}

// Latin letters or digits a Marathi page may still show: the child's name, the email, the brand,
// and the names of exams the registry gives no Marathi title (the Exams form lists every exam the
// registry offers for children, PSAT and SAT, JEE and NEET included; their names are names).
function latinLeft(s, email, names) {
  const strip = (x) => names.reduce((a, n) => a.split(n).join(" "), String(x)).split(email).join(" ").replace(new RegExp("\\b" + CHILD + "\\b", "g"), " ").replace(/ExamStdy/g, " ");
  const all = [strip(s.text), ...s.attrs.map(strip), strip(s.picker), strip(s.out)].join(" | ");
  return (all.match(/.{0,20}[A-Za-z0-9].{0,20}/g) || []);
}

async function browserChecks() {
  const RS = require("./route-server");
  const pub = RS.build();
  const { server } = await RS.start({ port: PORT, dir: pub, compat: true });
  const base = "http://127.0.0.1:" + PORT + "/";
  const errors = [];
  const { browser } = await L.launch({ autologin: false, exam: null, viewport: { width: 1280, height: 900 } });
  let oldParent = null;
  try { oldParent = execFileSync("git", ["show", BASE_REF + ":parent.js"], { cwd: ROOT, encoding: "utf8" }); } catch (e) { info("git show " + BASE_REF + ":parent.js failed: " + e.message); }
  check(!!oldParent && /There are no child profiles on this account\./.test(oldParent), `the released parent.js (${BASE_REF}) is readable for the English comparison`);
  try {
    // English: this tree and the released parent.js, step by step.
    const layouts = [];
    const a = await openParent(browser, base, { lang: "en", email: EMAIL_EN, errors, tag: "en" });
    const enShots = await flow(a.pp, { layouts });
    await a.bctx.close();
    if (oldParent) {
      const b = await openParent(browser, base, { lang: "en", email: EMAIL_OLD, oldParent, errors, tag: "en (released)" });
      const oldShots = await flow(b.pp);
      await b.bctx.close();
      const diff = [];
      // r10 changed two things on purpose (tests/scholar-r10-test.js covers them): the Exams form
      // no longer offers a paused exam, and the read-only view's cells carry data-label (class
      // ph-table) for phones. Everything else must still be byte-identical.
      const pausedIds = pausedExamIds();
      const oldNorm = (h) => h.replace(/<label class="auth-check"><input type="checkbox" name="exam" value="([^"]+)"[^>]*> <span>[^<]*<\/span><\/label>/g, (m, id) => (pausedIds.includes(id) ? "" : m));
      const newNorm = (h) => h.replace(/ data-label="[^"]*"/g, "").replace(/ class="eh-table ph-table"/g, ' class="eh-table"');
      enShots.forEach(([label, s], i) => {
        const o = oldShots[i] && oldShots[i][1];
        const html = newNorm(s.html.split(EMAIL_EN).join("EMAIL")), oh = o ? oldNorm(o.html.split(EMAIL_OLD).join("EMAIL")) : null;
        if (!o || html !== oh || s.picker !== o.picker || s.out !== o.out) {
          let at = 0; while (o && at < html.length && html[at] === oh[at]) at++;
          diff.push({ label, at, now: html.slice(Math.max(0, at - 60), at + 80), was: oh && oh.slice(Math.max(0, at - 60), at + 80), picker: [s.picker, o && o.picker], out: [s.out, o && o.out] });
        }
      });
      // So the comparison is real: the released run drew the released parent.js (its Exams form still
      // offers the paused SAT), and this tree's doesn't.
      const exNew = (enShots.find(x => x[0] === "exams") || [])[1], exOld = (oldShots.find(x => x[0] === "exams") || [])[1];
      check(exOld && /name="exam" value="sat"/.test(exOld.html) && exNew && !/name="exam" value="sat"/.test(exNew.html) && /name="exam" value="msse-4"/.test(exNew.html),
        "the released run really ran the released parent.js (its Exams form lists SAT; this tree's doesn't)");
      info(`English steps compared: ${enShots.length} (${enShots.map(x => x[0]).join(", ")})`);
      check(enShots.length === oldShots.length && diff.length === 0, `English: every step (${enShots.length}) draws byte-identical #parentHome HTML and header labels to the released parent.js`, diff.slice(0, 3));
    }
    check(enShots.every(([, s]) => s.lang === "en" && !/[ऀ-ॿ]/.test(s.text)), "English: no Devanagari on the English page");
    // So the comparison above covers the locked line: it is there, in the browser's own time format
    // as released (01:27 PM in an English-US browser).
    const enLocked = (enShots.find(x => x[0] === "locked child") || [])[1];
    check(enLocked && /Locked after too many wrong PINs, until (0?1:27\s?PM|13:27)\. Setting a new PIN unlocks it\./i.test(enLocked.text), "English: a locked child's card shows the locked line with its time, as released", enLocked && enLocked.text.slice(0, 200));

    // Marathi: the same steps, then the switch both ways.
    const c = await openParent(browser, base, { lang: "mr", email: EMAIL_MR, errors, tag: "mr" });
    const enOne = (enShots.find(x => x[0] === "one") || [])[1];
    const switched = {};
    const mrShots = await flow(c.pp, {
      layouts,
      beforeOne: async (shots) => {
        const mrOne = shots.find(x => x[0] === "one")[1];
        await click(c.pp, '#parentMain .lang-switch [data-lang-set="en"]');
        switched.en = await snap(c.pp);
        await click(c.pp, '#parentMain .lang-switch [data-lang-set="mr"]');
        switched.mr = await snap(c.pp);
        switched.mrOne = mrOne;
      },
    });
    const names = await c.pp.evaluate(() => (self.EXAM_CATALOG || []).filter(e => !(e.title && e.title.mr))
      .map(e => (self.SATPREP_BRAND && self.SATPREP_BRAND.markTest ? self.SATPREP_BRAND.markTest(e.name) : e.name)).sort((a, b) => b.length - a.length));
    info("exam names allowed in Latin letters (no Marathi title in the registry): " + names.join(", "));
    const left = [];
    for (const [label, s] of mrShots) {
      const l = latinLeft(s, EMAIL_MR, names);
      if (s.lang !== "mr" || l.length) left.push({ label, lang: s.lang, latin: l.slice(0, 6) });
    }
    info(`Marathi steps: ${mrShots.length}`);
    check(left.length === 0, `Marathi: every step (${mrShots.length}) shows no English (and no Latin digits) but the child's name, the email and the brand`, left.slice(0, 4));
    const one = (mrShots.find(x => x[0] === "one") || [])[1];
    check(one && /तुमची मुले/.test(one.text) && /प्राथमिक शिष्यवृत्ती परीक्षा \(इयत्ता ४\)/.test(one.text) && /भारतीय कायद्यानुसार/.test(one.text) && /कोण सराव करत आहे\?/.test(one.picker) && one.out === "साइन आउट",
      "Marathi: the heading, the exam's Marathi title, the identity note and the header buttons", one && { text: one.text.slice(0, 300), picker: one.picker, out: one.out });
    const zero = (mrShots.find(x => x[0] === "zero") || [])[1];
    check(zero && /या खात्यावर मुलांची एकही प्रोफाइल नाही\./.test(zero.text) && !/भारतीय कायद्यानुसार/.test(zero.text), "Marathi: no children: the zero-children line, no identity note", zero && zero.text.slice(0, 200));
    const norm = (s, email) => s.split(email).join("EMAIL");
    check(switched.en && enOne && switched.en.lang === "en" && norm(switched.en.html, EMAIL_MR) === norm(enOne.html, EMAIL_EN) && switched.en.picker === "Who's practising?" && switched.en.out === "Sign out",
      "the header's switch to English redraws the page at once, the same as a page opened in English", switched.en && { lang: switched.en.lang, text: switched.en.text.slice(0, 160) });
    check(switched.mr && switched.mrOne && switched.mr.lang === "mr" && switched.mr.html === switched.mrOne.html && switched.mr.picker === switched.mrOne.picker,
      "and back to मराठी redraws it in Marathi again", switched.mr && { lang: switched.mr.lang, text: switched.mr.text.slice(0, 160) });

    // Round 3, tester F3: the locked child's card (the flow ends on it) has no Latin letters or
    // digits but the child's name; the time is the 24-hour "१३:२७", not "०१:२७ PM".
    const card = await c.pp.$eval(".ph-kid", el => ({ text: el.innerText, locked: (el.querySelector(".ph-locked") || {}).textContent || "" }));
    const cardLatin = card.text.split(CHILD).join(" ").match(/.{0,20}[A-Za-z0-9].{0,20}/g) || [];
    check(/१३:२७ पर्यंत बंद आहे/.test(card.locked) && cardLatin.length === 0, "Marathi: a locked child's card shows \"१३:२७ पर्यंत\" and no Latin letters or digits but the name", { locked: card.locked, latin: cardLatin.slice(0, 4) });

    // Round 3, tester F5: an error under an open form is drawn again in the new language on a
    // switch, and back. (Its PIN boxes come back empty, by design: password boxes aren't refilled.)
    await click(c.pp, '[data-ph="ppin-open"]');
    await submit(c.pp, "ppin", { current: "9999", pin: "3691", pin2: "3691" });
    const errNow = () => c.pp.evaluate(() => { const e = document.querySelector("[data-ph-form=ppin] [data-error]"); return e && !e.hidden ? e.textContent : null; });
    const e1 = await errNow();
    await click(c.pp, '#parentMain .lang-switch [data-lang-set="en"]');
    const e2 = await errNow();
    await click(c.pp, '#parentMain .lang-switch [data-lang-set="mr"]');
    const e3 = await errNow();
    check(e1 === "हा पालक पिन बरोबर नाही." && e2 === "That parent PIN isn't right." && e3 === e1, "an error under an open form survives a language switch, in the new language, and back", [e1, e2, e3]);
    await click(c.pp, '.ph-kid [data-ph="rename"]');
    await submit(c.pp, "rename", { name: "" });
    const r1 = await c.pp.$eval("[data-ph-form=rename] [data-error]", e => e.textContent);
    await click(c.pp, '#parentMain .lang-switch [data-lang-set="en"]');
    const r2 = await c.pp.$eval("[data-ph-form=rename] [data-error]", e => (e.hidden ? null : e.textContent));
    await click(c.pp, '#parentMain .lang-switch [data-lang-set="mr"]');
    check(r1 === "नाव किंवा टोपणनाव लिहा." && r2 === "Enter a name or nickname.", "and a name error in Rename does the same", [r1, r2]);
    await c.bctx.close();

    info("layout: " + JSON.stringify(layouts));
    const badLayout = layouts.filter(x => x.over > 0 || x.outside.length);
    check(layouts.length === 8 && badLayout.length === 0, "360 and 1366, no children and one child, English and Marathi: no sideways scroll, the header's buttons inside the screen", badLayout);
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
