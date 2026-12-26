#!/usr/bin/env node
/*
 * The scholarship packs' polish release (msse-polish-1, 2026-12-08):
 *
 *   node tests/msse-polish-test.js          Node checks, then the browser
 *   node tests/msse-polish-test.js node     Node checks only
 *
 * Node:
 *   - fix 1: core/strings.js has every "Report a problem" dialog string
 *     (report.*) in English and Marathi, the English the same as
 *     core/report.js's; the Marathi privacy line keeps the English meaning
 *     (no personal information: name, email, phone number, school);
 *   - fix 2: no pyq.exams[] entry of msse-4 or msse-7 says "proposed" (in
 *     pack.json or the published pack.js), and every one is live: its exam has
 *     papers in the pack's content manifest;
 *   - fix 3: the account line's "born <year>" reads "जन्मवर्ष <year>" in
 *     Marathi (I18N.translate, the page's path), and the entry asks nothing;
 *   - fix 4: this machine's Intl gives Marathi month names for mr-IN, and the
 *     sync line's dated wording (acct.syncedOn) exists in both languages;
 *   - fix 5 and the used-up note: no "on the way" wording in core/runner.js,
 *     and the note has its Marathi.
 * Browser (a Render-like build, tests/route-server.js, port MSSE_POLISH_PORT,
 * default 5702; signed in with the mock backend):
 *   - fix 1: msse-4 in Marathi: the dialog from a practice question's "चूक
 *     कळवा" is all Marathi (title, reasons, comment label, character count,
 *     privacy line, buttons, the Close button's name), sending shows a Marathi
 *     confirmation and the button becomes "बंद करा"; in English the same
 *     dialog is English; a SAT report opened on a Marathi page stays English;
 *     at 360 px the dialog fits the screen with no sideways scroll
 *     (screenshots: tests/screenshots/msse-polish-report-*.png, to check by eye);
 *   - fix 4: the exam pattern's "checked" date has Marathi month names in
 *     Marathi (no ISO date, no "checked") and stays ISO in English;
 *   - fix 5: a plan set task on a chapter with fewer questions than its length
 *     says the true count (RUNNER.taskServes) in English and Marathi, its set
 *     serves exactly that many, and the started task's line keeps the count
 *     served.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const L = require("./lib");
const { check, info } = L;

const ROOT = L.ROOT;
const PORT = Number(process.env.MSSE_POLISH_PORT || 5702);
const NODE_ONLY = process.argv[2] === "node";
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const DEVA_RE = /[ऀ-ॿ]/;
// Screenshots to check by eye (tests/screenshots/ is not committed).
const SHOTS = path.join(__dirname, "screenshots");
const shot = async (page, name) => { try { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, "msse-polish-" + name + ".png") }); } catch (err) { info("screenshot " + name + ": " + err.message); } };

function nodeChecks() {
  // Strings, and I18N for the page's own translate path (a stub localStorage, no page).
  const store = {};
  const ctx = { console, localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } } };
  ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(read("core/strings.js"), ctx, { filename: "core/strings.js" });
  vm.runInContext(read("core/i18n.js"), ctx, { filename: "core/i18n.js" });
  const S = ctx.I18N_STRINGS, I = ctx.I18N;

  // ── Fix 1: the report dialog's strings ──
  const reportJs = read("core/report.js");
  const keys = Object.keys(S).filter(k => /^report\./.test(k));
  const want = ["report.close", "report.legend", "report.add", "report.optional", "report.count", "report.privacy", "report.send",
    ...["wrong-answer", "unclear", "typo", "explanation", "other"].map(r => "report.reason." + r),
    ...["demo", "device", "server", "rate-limited", "rate-limited-item", "consent-required", "network", "invalid", "storage", "unknown"].map(m => "report.msg." + m)];
  check(want.every(k => keys.includes(k)) && keys.every(k => S[k].en && DEVA_RE.test(S[k].mr)), "fix 1: core/strings.js has every report dialog string in English and Marathi", want.filter(k => !keys.includes(k)));
  const notInJs = keys.filter(k => !reportJs.includes(S[k].en));
  check(notInJs.length === 0, "fix 1: each entry's English is core/report.js's own English (one source of the words)", notInJs);
  const pr = S["report.privacy"];
  check(pr.en === "Please don't include personal information, such as your name, email, phone number or school." &&
    ["कृपया", "वैयक्तिक माहिती", "नाव", "ईमेल", "फोन नंबर", "शाळा", "लिहू नका"].every(w => pr.mr.includes(w)),
  "fix 1: the Marathi privacy line keeps the meaning: please don't write personal information such as name, email, phone number or school", pr.mr);
  check(S["q.report"].mr === "चूक कळवा", "fix 1: the dialog's title is the link's own Marathi (q.report)");

  // ── Fix 2: no "proposed" old-format exam; each is live ──
  for (const id of ["msse-4", "msse-7"]) {
    const J = JSON.parse(read(`packs/${id}/pack.json`));
    const M = JSON.parse(read(`packs/${id}/manifest.json`));
    const exams = J.pyq.exams;
    const proposed = exams.filter(e => "proposed" in e).map(e => e.exam);
    const live = exams.filter(e => (M.pyq.papers || []).some(p => p.exam === e.exam)).map(e => e.exam);
    const js = read(`packs/${id}/pack.js`);
    check(proposed.length === 0 && !/"proposed"\s*:/.test(js), `fix 2: ${id}: no pyq.exams entry says "proposed" (pack.json and the published pack.js)`, proposed);
    check(live.length === exams.length, `fix 2: ${id}: and every listed exam is live: its papers are in the content manifest (${exams.map(e => e.exam).join(", ")})`, { exams: exams.map(e => e.exam), live });
  }

  // ── Fix 3: the "born" line ──
  check(S["acct.born"] && S["acct.born"].en === "born {n}" && S["acct.born"].mr === "जन्मवर्ष {n}" && !/\?|enter|लिहा|वय|age/i.test(S["acct.born"].en + S["acct.born"].mr),
    "fix 3: acct.born shows a saved year (\"born {n}\" / \"जन्मवर्ष {n}\") and asks for nothing", S["acct.born"]);
  check(/p\.birthYear \? "born " \+ p\.birthYear : ""/.test(read("account.js")), "fix 3: account.js still writes the same English the entry matches (\"born \" + the saved year)");
  I.set("mr");
  const meta = I.translate("Signed in with email · India · born 1990");
  check(meta === "ईमेलने साइन इन · India · जन्मवर्ष १९९०", "fix 3: in Marathi the account line reads \"… · जन्मवर्ष १९९०\"", meta);

  // ── Fix 4: Marathi month names ──
  const months = [...Array(12).keys()].map(m => new Intl.DateTimeFormat("mr-IN", { month: "long" }).format(new Date(2026, m, 5)));
  const d = new Intl.DateTimeFormat("mr-IN", { day: "numeric", month: "long", year: "numeric" }).format(new Date("2026-12-06T12:00:00"));
  info("mr-IN on this node: " + months.join(" ") + " | " + d);
  check(months[0] === "जानेवारी" && months[11] === "डिसेंबर" && d.includes("डिसेंबर") && d.includes("२०२६") && !/[A-Za-z0-9]/.test(d), "fix 4: this machine's Intl gives Marathi month names and digits for mr-IN", d);
  const synced = I.t("acct.syncedOn", { t: d });
  check(synced === "प्रगती " + d + " रोजी सिंक झाली." && S["acct.syncedOn"].dom === false, "fix 4: the sync line's dated wording in Marathi (code only, dom: false)", synced);
  I.set("en");

  // ── Fix 5 / the used-up note ──
  const runner = read("core/runner.js");
  check(!/on the way/i.test(runner.replace(/\/\/.*$/gm, "")), "the used-up chapter note no longer says more questions are \"on the way\"");
  check(S["q.usedUpAll"] && runner.includes(S["q.usedUpAll"].en) && S["q.usedUp"] && runner.includes(S["q.usedUp"].en), "the used-up chapter notes have their Marathi (core/strings.js matches core/runner.js's English)");
}

// ── Browser ──
async function openPack(browser, base, id, lang, vp, errors) {
  const page = await browser.newPage();
  page.on("pageerror", err => errors.push(id + " " + lang + ": " + err.message));
  page.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource|net::/.test(m.text())) errors.push(id + " " + lang + ": " + m.text()); });
  await page.evaluateOnNewDocument((lang) => { try { localStorage.setItem("examstdy.lang", lang); } catch (_) {} }, lang);
  await page.setViewport(vp);
  await page.goto(base + id + "/", { waitUntil: "load" });
  await page.waitForFunction(() => { const s = document.getElementById("examHome"); return s && !s.hidden; }, { timeout: 30000 });
  if (await page.waitForSelector('#ehMediumCard [data-medium="mr"]', { timeout: 6000 }).catch(() => null)) await page.click('#ehMediumCard [data-medium="mr"]');
  await page.waitForFunction(() => window.RUNNER && RUNNER.pack && RUNNER.pack() && document.querySelector("[data-pf-auto]"), { timeout: 30000 });
  return page;
}

// The dialog's every word: text, the Close button's name, the status line.
const dialogWords = (page) => page.evaluate(() => {
  const d = document.getElementById("reportDialog");
  const out = [d.innerText];
  for (const el of d.querySelectorAll("[aria-label]")) out.push(el.getAttribute("aria-label"));
  return { all: out.join(" \n "), privacy: document.getElementById("reportPrivacy").textContent, title: document.getElementById("reportTitle").textContent,
    count: document.getElementById("reportCount").textContent, send: document.getElementById("reportSend").textContent, cancel: document.getElementById("reportCancel").textContent,
    close: document.getElementById("reportClose").getAttribute("aria-label"), lang: d.lang };
});

async function reportChecks(browser, base, errors) {
  for (const lang of ["mr", "en"]) {
    const page = await openPack(browser, base, "msse-4", lang, { width: 1280, height: 900 }, errors);
    await page.click("[data-pf-auto]");
    await page.waitForSelector("#pfOptions .option", { visible: true, timeout: 30000 });
    await page.click("#pfOptions .option");
    await page.click("#pfSubmit");
    await page.waitForSelector("#pfFeedback:not([hidden]) .report-link", { timeout: 10000 });
    const link = await page.$eval("#pfFeedback .report-link", b => b.textContent);
    const qid = await page.$eval("#pfFeedback .report-link", b => b.dataset.reportItem);
    await page.click("#pfFeedback .report-link");
    await page.waitForSelector("#reportDialog[open]", { timeout: 5000 });
    const w = await dialogWords(page);
    await shot(page, `report-${lang}-1280`);
    if (lang === "mr") {
      // Latin letters allowed: none (the brand isn't in the dialog). Digits: Devanagari.
      check(link === "चूक कळवा" && !/[A-Za-z0-9]/.test(w.all) && DEVA_RE.test(w.all), "fix 1: msse-4 mr: the report dialog is all Marathi: no English word or Latin digit in its text or the Close button's name", w.all.slice(0, 500));
      check(w.privacy === "कृपया तुमचे नाव, ईमेल, फोन नंबर किंवा शाळा अशी कोणतीही वैयक्तिक माहिती लिहू नका." && w.title === "चूक कळवा" && w.count === "५०० पैकी ० अक्षरे" && w.send === "चूक कळवा" && w.cancel === "रद्द करा" && w.close === "बंद करा" && w.lang === "mr",
        "fix 1: msse-4 mr: the privacy line, title, count, buttons and Close name in Marathi", w);
    } else {
      check(link === "Report a problem" && w.privacy === "Please don't include personal information, such as your name, email, phone number or school." && w.title === "Report a problem" &&
        w.count === "0 of 500 characters" && w.send === "Send report" && w.cancel === "Cancel" && w.close === "Close" && !DEVA_RE.test(w.all), "fix 1: msse-4 en: the same dialog is English", w);
    }
    // Pick a reason, type a little (the count follows), send.
    await page.click('#reportDialog input[name="reportReason"][value="typo"]');
    await page.type("#reportComment", "abc");
    const count = await page.$eval("#reportCount", e => e.textContent);
    check(count === (lang === "mr" ? "५०० पैकी ३ अक्षरे" : "3 of 500 characters"), `fix 1: msse-4 ${lang}: the character count follows typing in the page's language`, count);
    await page.click("#reportSend");
    await page.waitForFunction(() => { const s = document.getElementById("reportStatus"); return s && !s.hidden && s.textContent; }, { timeout: 10000 });
    const after = await page.evaluate(() => ({ status: document.getElementById("reportStatus").textContent, ok: document.getElementById("reportStatus").classList.contains("is-ok"), cancel: document.getElementById("reportCancel").textContent }));
    info(`report sent (${lang}): ` + JSON.stringify(after));
    if (lang === "mr") check(after.ok && /^धन्यवाद!/.test(after.status) && !/[A-Za-z0-9]/.test(after.status) && after.cancel === "बंद करा", "fix 1: msse-4 mr: the confirmation is Marathi and the button becomes \"बंद करा\"", after);
    else check(after.ok && /^Thanks:/.test(after.status) && after.cancel === "Close", "fix 1: msse-4 en: the confirmation is English and the button becomes \"Close\"", after);
    await page.keyboard.press("Escape");
    if (lang === "mr") {
      // A SAT question's report on a Marathi page: SAT's screens stay English.
      const sat = await page.evaluate(() => { REPORT.open({ id: "m0123456789", rev: 1, pack: "sat" }); const d = document.getElementById("reportDialog"); const r = { text: d.innerText, privacy: document.getElementById("reportPrivacy").textContent, lang: d.lang }; REPORT.close(); return r; });
      check(!DEVA_RE.test(sat.text) && /personal information/.test(sat.privacy) && sat.lang === "en", "fix 1: a SAT question's report dialog stays English on a Marathi page", sat);
      // 360 px: the dialog fits the screen.
      await page.setViewport({ width: 360, height: 740, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
      await L.sleep(200);
      const fit = await page.evaluate((qid) => {
        REPORT.open({ id: qid, rev: 1, pack: "msse-4" });
        const d = document.getElementById("reportDialog"), r = d.getBoundingClientRect();
        const el = document.scrollingElement || document.documentElement;
        const kids = [...d.querySelectorAll("button, label, p, legend")].filter(k => k.getClientRects().length).map(k => k.getBoundingClientRect());
        return { left: Math.round(r.left), right: Math.round(r.right), iw: innerWidth, sideways: el.scrollWidth > innerWidth + 0.5, inside: kids.every(k => k.left >= r.left - 0.5 && k.right <= r.right + 0.5), wide: d.scrollWidth > d.clientWidth + 1 };
      }, qid);
      await shot(page, "report-mr-360");
      await page.evaluate(() => REPORT.close());
      check(fit.left >= 0 && fit.right <= fit.iw && !fit.sideways && fit.inside && !fit.wide, "fix 1: msse-4 mr at 360 px: the Marathi dialog fits the screen, nothing sticks out, no sideways scroll", fit);
    }
    await page.close();
  }
}

async function dateChecks(browser, base, errors) {
  for (const lang of ["mr", "en"]) {
    const page = await openPack(browser, base, "msse-7", lang, { width: 1280, height: 900 }, errors);
    const src = await page.evaluate(() => [...document.querySelectorAll(".eh-source")].map(e => e.textContent).join(" | "));
    info(`pattern source (${lang}): ` + src.slice(0, 300));
    if (lang === "mr") check(/डिसेंबर, २०२६/.test(src) && !/2026-12-06|checked/.test(src), "fix 4: msse-7 mr: the pattern's checked date has Marathi month names (६ डिसेंबर, २०२६), no ISO date or \"checked\"", src.slice(0, 400));
    // No "Confirm with the official notice" after the date (owner: no precautionary lines; fixes-3 round 3).
    else check(/checked 2026-12-06\.$/.test(src.split(" | ")[0]) && !/डिसेंबर|official notice/.test(src), "fix 4: msse-7 en: the checked date stays as it was (2026-12-06)", src.slice(0, 400));
    await page.close();
  }
}

// A chapter with fewer servable questions than a 20-question set: the plan task's line and set.
async function planChecks(browser, base, errors) {
  for (const lang of ["en", "mr"]) {
    const page = await openPack(browser, base, "msse-4", lang, { width: 1280, height: 900 }, errors);
    // Start today's first task, so today's plan is kept (core/runner.js startTask), then go back.
    const first = await page.$("[data-pf-task]");
    if (!first) { check(false, `fix 5: msse-4 ${lang}: today's plan has a task to start`); await page.close(); continue; }
    await first.click();
    await page.waitForFunction(() => RUNNER.state() && RUNNER.state().questions, { timeout: 30000 });
    const r = await page.evaluate(async () => {
      const p = RUNNER.pack(), C = RUNNER.ctxFor(p);
      const key = STORAGE_KEYS.packKey(p.id, "plan");
      const s = JSON.parse(localStorage.getItem(key));
      // The thinnest chapter practice serves, and a 20-question medium task on it.
      const ch = C.order.slice().sort((a, b) => C.chapter[a].count - C.chapter[b].count)[0];
      const c = C.chapter[ch];
      const series = C.series.find(x => x.chapters.includes(ch));
      const t = { id: "set:" + series.key + ":" + ch + ":medium:20", kind: "set", section: series.key, topics: [ch], difficulty: "medium", length: 20,
        label: "20-question " + series.label + " set: " + c.name + ", medium", why: "" };
      const n = RUNNER.taskServes(t);
      s.tasks.push(t);
      localStorage.setItem(key, JSON.stringify(s));
      RUNNER.renderHome(p);
      // (The page's translator writes the Marathi from a MutationObserver: read after it runs.)
      const settle = () => new Promise(r => setTimeout(r, 100));
      await settle();
      const line = () => { const b = document.querySelector(`[data-pf-task="${t.id}"]`); return b ? b.closest(".pf-task").querySelector(".pf-task-label").textContent : null; };
      const before = line();
      document.querySelector(`[data-pf-task="${t.id}"]`).click();
      for (let i = 0; i < 200 && !(RUNNER.state() && RUNNER.state().spec && RUNNER.state().spec.task === t.id); i++) await new Promise(r => setTimeout(r, 50));
      const served = RUNNER.state() && RUNNER.state().spec.task === t.id ? RUNNER.state().questions.length : null;
      const kept = JSON.parse(localStorage.getItem(key)).tasks.find(x => x.id === t.id);
      RUNNER.renderHome(p);
      await settle();
      return { ch, count: c.count, by: c.by, n, before, served, keptServed: kept && kept.served, after: line(), label: RUNNER.taskLabel(t) };
    });
    info(`plan task (${lang}): ` + JSON.stringify(r));
    check(r.count < 20 && r.n === Math.min(20, (r.by && r.by.medium) || r.count), `fix 5: msse-4 ${lang}: a 20-question task on a ${r.count}-question chapter (${r.ch}) serves ${r.n}`, r);
    check(r.served === r.n && r.keptServed === r.served, `fix 5: msse-4 ${lang}: its set really serves that many (${r.served}) and today's plan keeps the count served`, r);
    const num = lang === "mr" ? String(r.n).replace(/\d/g, d => "०१२३४५६७८९"[d]) : String(r.n);
    // One question reads "१ प्रश्नाचा संच" (singular, scholar-polish-2), more "N प्रश्नांचा संच".
    const set = num + (r.n === 1 ? " प्रश्नाचा संच" : " प्रश्नांचा संच");
    if (lang === "mr") check(r.before && r.before.includes(set) && !/२०|20|question/.test(r.before) && r.after && r.after.includes(set), `fix 5: msse-4 mr: the task's line says the true count in Marathi (${set}), never २०`, r);
    else check(r.before && r.before.startsWith(r.n + "-question ") && !/^20-question/.test(r.before) && r.after && r.after.startsWith(r.n + "-question "), `fix 5: msse-4 en: the task's line says the true count (${r.n}-question), never 20`, r);
    await page.close();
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
    await dateChecks(browser, base, errors);
    await planChecks(browser, base, errors);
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
