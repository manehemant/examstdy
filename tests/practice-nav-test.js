#!/usr/bin/env node
/*
 * The practice bar and large question card (owner, 2026-11-23: "it has no
 * Back to Home page or Settings or dashboard?" on /upsc-pre/?q=goi6eh9d47).
 * On a Render-like build (tests/route-server.js, PNAV_PORT, default 5652),
 * signed in with the in-browser mock account; nothing but 127.0.0.1 is requested.
 *
 *   link      the question link's question (1280 and 360 wide): the bar
 *             (logo to /, Dashboard, Settings) over the Back / title / timer
 *             row; the stem, options, explanation and per-option notes about
 *             19px, the source chip and title 16-17px; Settings opens Settings
 *             with Sign out; Dashboard goes to the UPSC workspace; at 360 the
 *             logo goes to the home page (the exam picker); no sideways scroll
 *   set       a practice set: with an answer, Dashboard and the logo ask
 *             Back's confirm (dismissed: still on the set; accepted: the
 *             workspace / the picker); the results screen has the bar
 *   mock      a timed mock: the bar on its start screen and the paper; the
 *             logo and Dashboard open the mock's own Leave dialog (Stay keeps
 *             the paper and its run; Leave saves it as left and goes there);
 *             no sideways scroll at 1280 and 360
 *   subjects  no downplaying copy (owner, 2026-11-21): the Practice by subject
 *             table has no "Chapters ready" column, no "k of K chapters", no
 *             "Coming soon" row; a subject with no questions has no row; the
 *             chapter picker lists only chapters with questions; the mock and
 *             past-paper cards say no "coming soon" or "k of K chapters"
 *   visual    a maths item (KaTeX, JEE Main) and a match-list item with an
 *             image (MPSC): large, nothing sideways at 1280 and 360
 *   shots     screenshots only (PNAV_SHOTS=before|after; PNAV_DIR=<public dir>
 *             serves an existing build, e.g. the release before this one)
 *
 *   node tests/practice-nav-test.js [scenario...]
 */
const fs = require("fs");
const L = require("./lib");
const RS = require("./route-server");
const { check, info, sleep } = L;
const PORT = Number(process.env.PNAV_PORT || 5652);
const BASE = "http://127.0.0.1:" + PORT + "/";
const ID = "goi6eh9d47", LINK = "upsc-pre/?q=" + ID;
const TAG = process.env.PNAV_SHOTS || "after";
const PLAYED_DOWN = /chapters ready|of \d+ chapters|coming soon/i;

const errs = (log) => log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|ERR_FAILED|net::|404/.test(c)));
async function open(viewport) {
  const { browser } = await L.launch({ exam: null, viewport: viewport || { width: 1280, height: 900 } });
  const page = await browser.newPage();
  const log = L.instrument(page);
  log.blocked = [];
  await page.setRequestInterception(true);
  page.on("request", r => {
    const u = new URL(r.url());
    if (u.hostname !== "127.0.0.1" && !/^(data|blob):/.test(u.protocol)) { log.blocked.push(r.url()); return r.abort(); }
    r.continue();
  });
  page._dialogAction = "accept";
  return { browser, page, log };
}
const onScreen = (page, id) => page.evaluate((x) => { const s = document.getElementById(x); return !!s && !s.hidden; }, id);
const waitScreen = (page, id, timeout = 30000) => page.waitForFunction((x) => { const s = document.getElementById(x); return s && !s.hidden; }, { timeout }, id).then(() => true).catch(() => false);
async function linkQuestion(page) {
  await page.goto(BASE + LINK, { waitUntil: "load" });
  await page.waitForFunction(() => window.RUNNER && RUNNER.state() && RUNNER.state().spec.link && !document.getElementById("pfQuiz").hidden, { timeout: 30000 }).catch(() => {});
  await sleep(400);
}
async function workspace(page, id = "upsc-pre") {
  return page.waitForFunction((x) => { const h = document.getElementById("examHome"); const p = document.getElementById("ehPractice"); return h && !h.hidden && p && !p.hidden && window.RUNNER && RUNNER.pack() && RUNNER.pack().id === x && p.querySelector(".pf-series"); }, { timeout: 30000 }, id).then(() => true).catch(() => false);
}
// The bar of the screen on show, as the student sees it.
const bar = (page, screen) => page.evaluate((s) => {
  const b = document.querySelector("#" + s + " > .pbar");
  if (!b || b.closest("[hidden]") || !b.getClientRects().length) return null;
  const r = (el) => el ? el.getBoundingClientRect() : null;
  const logo = b.querySelector("a[data-pbar=home]"), dash = b.querySelector("[data-pbar=dash]"), set = b.querySelector("[data-open-settings]");
  const vis = (el) => !!el && el.getClientRects().length > 0 && getComputedStyle(el).display !== "none";
  const below = document.querySelector("#" + s + " .pf-quiz-head, #" + s + " .mk-bar, #" + s + " .pf-results-card");
  return { logoHref: logo && logo.getAttribute("href"), logoText: logo && logo.textContent.trim(), dash: vis(dash) && dash.textContent.trim(), settings: vis(set) && set.textContent.trim(),
    settingsRight: vis(set) && r(set).right >= r(b).right - 2, above: !!below && r(b).bottom <= r(below).top + 1, height: Math.round(r(b).height) };
}, screen);
const px = (page, sel) => page.$eval(sel, el => parseFloat(getComputedStyle(el).fontSize)).catch(() => null);
const near19 = (v) => v !== null && v >= 18.5 && v <= 19.5;
const chip = (v) => v !== null && v >= 15.5 && v <= 17.5;
const noScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.body.scrollWidth <= innerWidth);
async function shot(page, name) { const f = await L.shot(page, "pnav-" + TAG + "-" + name, false); info("screenshot " + f); return f; }

const scenarios = {};

scenarios.link = async () => {
  const { browser, page, log } = await open();
  try {
    await linkQuestion(page);
    check(await onScreen(page, "pfQuiz"), "link: signed in, the link opens the question on the practice screen");
    const b = await bar(page, "pfQuiz");
    check(!!b && b.logoHref === "/" && /ExamStdy/.test(b.logoText) && b.dash === "Dashboard" && /Settings/.test(b.settings) && b.settingsRight && b.above && b.height <= 64,
      "link: the bar: ExamStdy logo to /, Dashboard, Settings on the right, above Back / title / timer, slim", b);
    const back = await page.$eval("#pfBack", el => el.getClientRects().length > 0 && el.textContent.trim()).catch(() => null);
    check(/Back/.test(back || ""), "link: \"← Back\" stays under the bar", back);
    const f = { stem: await px(page, "#pfQText .qt-text, #pfQText p, #pfQText"), opt: await px(page, "#pfOptions .option"), chip: await px(page, "#pfQText .qt-pyq"),
      title: await px(page, "#pfQuizTitle"), progress: await px(page, "#pfProgressText"), kbd: await px(page, ".pf-kbd") };
    check(near19(f.stem) && near19(f.opt) && chip(f.chip) && chip(f.title) && chip(f.progress), "link: 1280: stem and options about 19px; source chip, title, progress 16-17px", f);
    const kbd = await page.$eval(".pf-kbd", el => ({ shown: el.getClientRects().length > 0, fits: el.scrollWidth <= el.clientWidth + 1, right: el.getBoundingClientRect().right <= innerWidth })).catch(() => null);
    check(kbd && kbd.shown && kbd.fits && kbd.right, "link: the keyboard-shortcut line fits (it wraps)", kbd);
    check(await noScroll(page), "link: 1280 wide, no horizontal scroll");
    await shot(page, "link-1280");
    // Answer A (wrong; B is the key): the explanation and per-option notes at 19px.
    await page.click("#pfOptions .option-row:nth-child(1) .option");
    await page.click("#pfSubmit");
    await page.waitForFunction(() => !document.getElementById("pfFeedback").hidden, { timeout: 5000 }).catch(() => {});
    const g = { expl: await px(page, "#pfFeedbackExpl .feedback-explanation"), why: await px(page, "#pfFeedbackExpl .why-list li"), whyTitle: await px(page, "#pfFeedbackExpl .why-title") };
    check(near19(g.expl) && near19(g.why) && chip(g.whyTitle), "link: after answering, the explanation and the notes on each choice about 19px", g);
    await shot(page, "link-answered-1280");
    // Settings: the existing dialog, with the account and Sign out.
    await page.click("#pfQuiz .pbar [data-open-settings]");
    const st = await page.waitForFunction(() => { const d = document.getElementById("settingsDialog") || document.querySelector("dialog.settings-dialog[open]"); const so = document.getElementById("acctSignOut"); return d && d.open && so && so.getClientRects().length > 0; }, { timeout: 5000 }).then(() => true).catch(() => false);
    check(st, "link: Settings opens the Settings dialog, with Sign out");
    await page.keyboard.press("Escape");
    await sleep(300);
    check(await onScreen(page, "pfQuiz"), "link: closing Settings keeps the question on show");
    // Dashboard: the UPSC workspace (an answered link records its answer, as Back does).
    await page.click("#pfQuiz .pbar [data-pbar=dash]");
    check(await workspace(page), "link: Dashboard goes to the UPSC Prelims workspace");
    const ws = await page.evaluate(() => ({ ws: document.body.dataset.workspace, run: !!RUNNER.state(), seen: !!localStorage.getItem("xp.gs.seen") }));
    check(ws.ws === "upsc-pre" && !ws.run && ws.seen, "link: the set ended and the answer was recorded (seen), as Back does", ws);
    // 360 wide: the link again; the logo goes to the home page.
    await page.setViewport({ width: 360, height: 780 });
    await linkQuestion(page);
    const b3 = await bar(page, "pfQuiz");
    check(!!b3 && b3.logoHref === "/" && b3.dash === "Dashboard" && b3.settingsRight, "link: 360: the bar (logo, Dashboard, Settings icon)", b3);
    const f3 = { stem: await px(page, "#pfQText"), opt: await px(page, "#pfOptions .option"), chip: await px(page, "#pfQText .qt-pyq") };
    check(near19(f3.stem) && near19(f3.opt) && chip(f3.chip), "link: 360: stem and options about 19px, the chip 16px", f3);
    const ov = await L.overflowReport(page);
    check(await noScroll(page) && ov.offenders.length === 0, "link: 360 wide, no horizontal scroll", ov.offenders.slice(0, 5));
    await shot(page, "link-360");
    await page.click("#pfQuiz .pbar [data-pbar=home]");
    check(await waitScreen(page, "examPicker", 10000), "link: 360: the logo goes to the home page (the exam picker)");
    check(!(await page.evaluate(() => RUNNER.state())), "link: the question's run ended");
    check(errs(log).length === 0 && log.blocked.length === 0, "link: no console errors, nothing outside 127.0.0.1", { errs: errs(log).slice(0, 3), blocked: log.blocked.slice(0, 3) });
  } finally { await browser.close(); }
};

scenarios.set = async () => {
  const { browser, page, log } = await open();
  try {
    await page.goto(BASE + "upsc-pre/", { waitUntil: "load" });
    check(await workspace(page), "set: the UPSC workspace");
    await page.click("[data-pf-auto]");
    check(await waitScreen(page, "pfQuiz"), "set: an Auto set starts");
    await page.waitForFunction(() => RUNNER.state() && document.querySelector("#pfOptions .option, #pfOptions input"), { timeout: 20000 }).catch(() => {});
    check(!!(await bar(page, "pfQuiz")), "set: the bar on the practice set");
    const f = { stem: await px(page, "#pfQText"), title: await px(page, "#pfQuizTitle") };
    check(near19(f.stem) && chip(f.title), "set: the stem about 19px, the title 17px", f);
    // An answer, then Dashboard: Back's confirm.
    await page.evaluate(() => { const o = document.querySelector("#pfOptions .option"); if (o) o.click(); });
    await page.click("#pfSubmit").catch(() => {});
    await sleep(300);
    log.lastDialog = null; page._dialogAction = "dismiss";
    await page.click("#pfQuiz .pbar [data-pbar=dash]");
    await sleep(400);
    check(/won't be recorded/.test(log.lastDialog || "") && await onScreen(page, "pfQuiz") && !!(await page.evaluate(() => RUNNER.state())), "set: Dashboard with an answer asks Back's confirm; Cancel stays on the set", log.lastDialog);
    log.lastDialog = null;
    await page.click("#pfQuiz .pbar [data-pbar=home]");
    await sleep(400);
    check(/won't be recorded/.test(log.lastDialog || "") && await onScreen(page, "pfQuiz"), "set: the logo asks the same confirm; Cancel stays", log.lastDialog);
    page._dialogAction = "accept"; log.lastDialog = null;
    await page.click("#pfQuiz .pbar [data-pbar=dash]");
    check(/won't be recorded/.test(log.lastDialog || "") && await workspace(page), "set: OK: the workspace", log.lastDialog);
    // Again, then the logo: OK goes to the picker.
    await page.click("[data-pf-auto]");
    await waitScreen(page, "pfQuiz");
    await page.waitForFunction(() => RUNNER.state() && document.querySelector("#pfOptions .option"), { timeout: 20000 }).catch(() => {});
    await page.evaluate(() => document.querySelector("#pfOptions .option").click());
    await page.click("#pfSubmit").catch(() => {});
    await sleep(300);
    log.lastDialog = null;
    await page.click("#pfQuiz .pbar [data-pbar=home]");
    check(/won't be recorded/.test(log.lastDialog || "") && await waitScreen(page, "examPicker", 10000) && !(await page.evaluate(() => RUNNER.state())), "set: the logo, OK: the home page (exam picker); the set ended", log.lastDialog);
    // A finished set: the results screen has the bar; Dashboard straight back.
    await page.goto(BASE + "upsc-pre/", { waitUntil: "load" });
    await workspace(page);
    await page.evaluate(() => RUNNER.start({ series: RUNNER.ctxFor(RUNNER.pack()).series.find(s => s.chapters.length).key, difficulty: "mixed", length: 5, label: "Nav test" }));
    await waitScreen(page, "pfQuiz");
    for (let i = 0; i < 5; i++) {
      await page.waitForFunction(() => document.querySelector("#pfOptions .option:not(:disabled)"), { timeout: 10000 }).catch(() => {});
      await page.evaluate(() => { const o = document.querySelector("#pfOptions .option:not(:disabled)"); if (o) o.click(); });
      await page.click("#pfSubmit").catch(() => {});
      await sleep(150);
      await page.click("#pfNext").catch(() => {});
      await sleep(150);
    }
    check(await waitScreen(page, "pfResults", 10000) && !!(await bar(page, "pfResults")), "set: the results screen has the bar");
    log.lastDialog = null;
    await page.click("#pfResults .pbar [data-pbar=dash]");
    check(await workspace(page) && !log.lastDialog, "set: results: Dashboard goes straight to the workspace", log.lastDialog);
    check(errs(log).length === 0, "set: no console errors", errs(log).slice(0, 3));
  } finally { await browser.close(); }
};

scenarios.mock = async () => {
  const { browser, page, log } = await open();
  try {
    await page.goto(BASE + "upsc-pre/", { waitUntil: "load" });
    check(await workspace(page), "mock: the UPSC workspace");
    await page.click("[data-mk-open]");
    check(await waitScreen(page, "mkIntro") && !!(await bar(page, "mkIntro")), "mock: the start screen has the bar");
    await page.waitForFunction(() => !document.getElementById("mkIntroStart").disabled, { timeout: 30000 }).catch(() => {});
    await page.click("#mkIntroStart");
    check(await waitScreen(page, "mkTest") && !!(await page.evaluate(() => MOCK.state())), "mock: the paper starts");
    const b = await bar(page, "mkTest");
    check(!!b && b.logoHref === "/" && b.dash === "Dashboard" && b.above, "mock: the bar above the paper's timer bar", b);
    check(await noScroll(page), "mock: 1280 wide, no horizontal scroll");
    await sleep(400);
    await shot(page, "mock-1280");
    // Dashboard: the mock's own Leave dialog; Stay keeps the paper.
    await page.click("#mkTest .pbar [data-pbar=dash]");
    const dlg = await page.waitForFunction(() => { const d = document.getElementById("mkDialog"); return d && d.open && /Leave the mock/.test(document.getElementById("mkDlgTitle").textContent); }, { timeout: 5000 }).then(() => true).catch(() => false);
    check(dlg, "mock: Dashboard opens the mock's Leave dialog (the timer keeps running)");
    await page.click("#mkDlgBack");
    await sleep(200);
    check(await onScreen(page, "mkTest") && !!(await page.evaluate(() => MOCK.state())), "mock: Stay keeps the paper and its run");
    // 360: no sideways scroll; then the logo, Leave: saved as left, the picker.
    await page.setViewport({ width: 360, height: 780 });
    await sleep(300);
    const ov = await L.overflowReport(page);
    check(await noScroll(page) && ov.offenders.length === 0, "mock: 360 wide, no horizontal scroll", ov.offenders.slice(0, 5));
    await shot(page, "mock-360");
    await page.click("#mkTest .pbar [data-pbar=home]");
    const dlg2 = await page.waitForFunction(() => document.getElementById("mkDialog").open, { timeout: 5000 }).then(() => true).catch(() => false);
    check(dlg2, "mock: the logo opens the same Leave dialog");
    await page.click("#mkDlgLeave");
    check(await waitScreen(page, "examPicker", 10000), "mock: Leave: the home page (exam picker)");
    const live = await page.evaluate(() => { const k = Object.keys(localStorage).find(x => /^xp\.upsc-pre\.mock/.test(x)); const v = k ? JSON.parse(localStorage.getItem(k)) : null; return { run: !!MOCK.state(), live: v && v.live ? { left: v.live.left } : null }; });
    check(!live.run && live.live && live.live.left === true, "mock: the paper was saved as left (resume from the exam's page), its run stopped", live);
    check(errs(log).length === 0, "mock: no console errors", errs(log).slice(0, 3));
  } finally { await browser.close(); }
};

scenarios.subjects = async () => {
  const src = fs.readFileSync(require("path").join(L.ROOT, "core/runner.js"), "utf8");
  check(!/Chapters ready|pf-series-count|pf-series-soon/.test(src), "subjects: core/runner.js has no Chapters ready column or Coming soon row");
  const { browser, page, log } = await open();
  try {
    for (const id of ["upsc-pre", "neet", "jee-main"]) {
      await page.goto(BASE + id + "/", { waitUntil: "load" });
      check(await workspace(page, id), `subjects: ${id}: the workspace`);
      const r = await page.evaluate(() => {
        const C = RUNNER.ctxFor(RUNNER.pack());
        const t = document.querySelector("#pfPracticeCard .pf-subjects");
        const head = [...t.querySelectorAll("thead th")].map(x => x.textContent.trim());
        const rows = [...t.querySelectorAll("tr.pf-series")].map(x => x.dataset.series);
        const picker = [...document.querySelectorAll("[data-pf-chapter] option")].filter(o => o.value).map(o => o.value);
        const empty = picker.filter(c => !(C.chapter[c] && C.chapter[c].count > 0));
        const cards = ["pfPracticeCard", "mkHome", "pyqHome"].map(x => document.getElementById(x)).filter(Boolean).map(x => x.textContent).join(" ");
        return { head, rows, want: C.series.filter(s => s.chapters.reduce((a, c) => a + C.chapter[c].count, 0) > 0).map(s => s.key), empty, cards, table: t.textContent };
      });
      check(r.head.length === 4 && !r.head.some(h => /chapters/i.test(h)), `subjects: ${id}: columns Subject, Your level, Questions, (start); no Chapters ready`, r.head);
      check(r.rows.join() === r.want.join(), `subjects: ${id}: a row for each subject with questions, none for an empty one`, r);
      check(r.empty.length === 0, `subjects: ${id}: Choose chapter lists only chapters with questions`, r.empty);
      check(!PLAYED_DOWN.test(r.table) && !PLAYED_DOWN.test(r.cards), `subjects: ${id}: no "chapters ready", "k of K chapters" or "coming soon" on the practice, mock or past-paper cards`, (r.cards.match(PLAYED_DOWN) || [])[0]);
    }
    // A subject with no questions: no row (its chapters' counts set to 0, then drawn again).
    const z = await page.evaluate(() => {
      const p = RUNNER.pack(), C = RUNNER.ctxFor(p), s = C.series[0];
      for (const c of s.chapters) C.chapter[c].count = 0;
      RUNNER.renderHome(p);
      const rows = [...document.querySelectorAll("#pfPracticeCard tr.pf-series")].map(x => x.dataset.series);
      return { key: s.key, rows, text: document.querySelector("#pfPracticeCard").textContent };
    });
    info("empty-series probe: " + JSON.stringify({ key: z.key, rows: z.rows }));
    check(!z.rows.includes(z.key) && z.rows.length >= 1 && !PLAYED_DOWN.test(z.text) && !/\b0 questions/.test(z.text), "subjects: a subject with no questions has no row (no \"0 questions\", no \"Coming soon\")", z);
    check(errs(log).length === 0, "subjects: no console errors", errs(log).slice(0, 3));
  } finally { await browser.close(); }
};

scenarios.visual = async () => {
  const items = [["jee-main", "math-in:5h53ngktsg", "maths"], ["mpsc-pre", "gs:yu9ma8mr6b", "image"]];
  const { browser, page, log } = await open();
  try {
    for (const [exam, qid, tag] of items) {
      for (const vp of [{ width: 1280, height: 900 }, { width: 360, height: 780 }]) {
        await page.setViewport(vp);
        await page.goto(BASE + exam + "/", { waitUntil: "load" });
        await workspace(page, exam);
        await page.evaluate((id) => RUNNER.start({ ids: [id], length: 1, label: "Nav test" }), qid);
        await page.waitForFunction((id) => RUNNER.state() && RUNNER.state().questions[0]._id === id && !document.getElementById("pfQuiz").hidden, { timeout: 20000 }, qid).catch(() => {});
        await page.waitForFunction(() => { const i = document.querySelector("#pfQText img"); return !i || i.complete; }, { timeout: 10000 }).catch(() => {});
        await sleep(500);
        const v = await page.evaluate(() => {
          const k = document.querySelector("#pfQText .katex"), img = document.querySelector("#pfQText img"), card = document.getElementById("pfQCard").getBoundingClientRect();
          const li = document.querySelector("#pfQCard .qt-list li");
          return { id: RUNNER.state() && RUNNER.state().questions[0]._id, katex: k ? parseFloat(getComputedStyle(k).fontSize) : null,
            img: img ? { w: Math.round(img.getBoundingClientRect().width), inCard: img.getBoundingClientRect().right <= card.right + 1, ok: img.naturalWidth > 0 } : null,
            li: li ? parseFloat(getComputedStyle(li).fontSize) : null };
        });
        const ov = await L.overflowReport(page);
        if (tag === "maths") check(v.katex !== null && v.katex >= 19 && ov.offenders.length === 0 && await noScroll(page), `visual: ${vp.width}: the KaTeX item renders at the larger size, nothing sideways`, { v, off: ov.offenders.slice(0, 3) });
        else check(v.img && v.img.ok && v.img.inCard && (v.li === null || near19(v.li)) && ov.offenders.length === 0 && await noScroll(page), `visual: ${vp.width}: the image item: the image loads inside the card, the lists about 19px, nothing sideways`, { v, off: ov.offenders.slice(0, 3) });
        await shot(page, tag + "-" + vp.width);
        await page.evaluate(() => document.getElementById("pfBack").click());
        await sleep(200);
      }
    }
    check(errs(log).length === 0, "visual: no console errors", errs(log).slice(0, 3));
  } finally { await browser.close(); }
};

// Screenshots only (also of a build without the bar: PNAV_DIR, PNAV_SHOTS=before).
scenarios.shots = async () => {
  for (const vp of [{ width: 1280, height: 900 }, { width: 360, height: 780 }]) {
    const { browser, page } = await open(vp);
    try {
      await linkQuestion(page);
      await shot(page, "link-" + vp.width);
      await page.click("#pfOptions .option-row:nth-child(1) .option").catch(() => {});
      await page.click("#pfSubmit").catch(() => {});
      await sleep(500);
      await L.shot(page, "pnav-" + TAG + "-link-answered-" + vp.width, true);
      await page.goto(BASE + "upsc-pre/", { waitUntil: "load" });
      await workspace(page);
      await page.click("[data-mk-open]");
      await waitScreen(page, "mkIntro");
      await page.waitForFunction(() => !document.getElementById("mkIntroStart").disabled, { timeout: 30000 }).catch(() => {});
      await page.click("#mkIntroStart");
      await waitScreen(page, "mkTest");
      await sleep(400);
      await shot(page, "mock-" + vp.width);
    } finally { await browser.close(); }
  }
};

(async () => {
  const want = process.argv.slice(2);
  const dir = process.env.PNAV_DIR || RS.build();
  info("build: " + dir);
  const { server } = await RS.start({ port: PORT, dir });
  for (const [name, fn] of Object.entries(scenarios)) {
    if (want.length ? !want.includes(name) : name === "shots") continue;
    console.log("== " + name);
    try { await fn(); } catch (e) { check(false, name + " scenario ran to the end", String(e && e.stack || e).split("\n").slice(0, 3).join(" | ")); }
  }
  server.close();
  process.exit(L.summary() ? 1 : 0);
})();
