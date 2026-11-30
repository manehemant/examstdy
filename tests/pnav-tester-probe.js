#!/usr/bin/env node
/*
 * Tester probe for the practice bar (branch practice-nav, 453d780): what
 * tests/practice-nav-test.js does not cover.
 *
 *   set       no answer: no confirm, nothing recorded; with answers: Cancel keeps
 *             the question, answers and timer; OK records nothing; Cmd-click on the
 *             logo opens / in a new tab without a prompt; Settings > My exams mid-set
 *   link      an answered link: the logo records it (seen, daily count) and goes to
 *             the picker; an unanswered link records nothing; signed out: the wall
 *   mock      Stay keeps endsAt, saved answers and the ticking timer; Esc (no dialog,
 *             dialog) never leaves; Leave saves as left; resume restores the answers;
 *             the start and results screens' bar goes straight; Settings mid-mock
 *   layout    360x740 and 1280x800 on every bar screen: no sideways scroll, bar one
 *             row, no overlaps, Settings' accessible name; text size s/m/l
 *   copy      the workspaces of UPSC, MPSC, JEE Main, NEET: no downplaying copy
 *   upgrade   a 94182f8 session (mock in progress, a finished set) loads in 453d780
 *             (same origin, same profile, service worker update); signed-out pages
 *             compared between the two builds
 *
 *   PROBE_PORT (default 6153)   node tests/pnav-tester-probe.js [scenario...]
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const L = require("./lib");
const RS = require("./route-server");
const { check, info, sleep } = L;
const PORT = Number(process.env.PROBE_PORT || 6153);
const BASE = "http://127.0.0.1:" + PORT + "/";
const ID = "goi6eh9d47", LINK = "upsc-pre/?q=" + ID;
const SHOTS = path.join(L.ROOT, "tests", "screenshots");
const PLAYED_DOWN = /chapters ready|of \d+ chapters|coming soon|early practice|more are being added|not covered yet|limited coverage|so far|18\+|adults? only|\beasy\b|not enough|full syllabus/i;

const errs = (log) => log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon/.test(c)), log.failed.filter(f => !/favicon/.test(f)));
async function open(opts = {}) {
  const { browser, userDataDir } = await L.launch({ exam: null, viewport: opts.viewport || { width: 1280, height: 800 }, userDataDir: opts.userDataDir, autologin: opts.autologin });
  const page = await browser.newPage();
  // PROBE_FONT=s|m|l: Settings > Text size, saved before the page's first paint.
  if (process.env.PROBE_FONT) await page.evaluateOnNewDocument((f) => { try { const s = JSON.parse(localStorage.getItem("sat-prep-settings") || "{}") || {}; s.fontSize = f; localStorage.setItem("sat-prep-settings", JSON.stringify(s)); } catch (e) {} }, process.env.PROBE_FONT);
  const log = L.instrument(page);
  page._dialogAction = "accept";
  return { browser, page, log, userDataDir };
}
const onScreen = (page, id) => page.evaluate((x) => { const s = document.getElementById(x); return !!s && !s.hidden; }, id);
const waitScreen = (page, id, timeout = 30000) => page.waitForFunction((x) => { const s = document.getElementById(x); return s && !s.hidden; }, { timeout }, id).then(() => true).catch(() => false);
const workspace = (page, id = "upsc-pre") => page.waitForFunction((x) => { const h = document.getElementById("examHome"); const p = document.getElementById("ehPractice"); return h && !h.hidden && p && !p.hidden && window.RUNNER && RUNNER.pack() && RUNNER.pack().id === x && p.querySelector(".pf-series"); }, { timeout: 30000 }, id).then(() => true).catch(() => false);
const ls = (page) => page.evaluate(() => { const o = {}; for (const k of Object.keys(localStorage)) o[k] = localStorage.getItem(k); return o; });
function lsDiff(a, b) {
  const out = [];
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (a[k] !== b[k]) out.push(k);
  return out.sort();
}
const shot = async (page, name, full = false) => { const f = path.join(SHOTS, "pnav-tester-" + name + ".png"); await page.screenshot({ path: f, fullPage: full }); info("screenshot " + f); return f; };
const noScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.body.scrollWidth <= innerWidth);
const todayText = (page) => page.evaluate(() => { const e = document.getElementById("pfTodayGoal"); return (e ? e.textContent.trim() : "NO-GOAL-LINE") + " | daily=" + localStorage.getItem("sat-prep-daily"); });

async function answerOne(page) {
  await page.waitForFunction(() => document.querySelector("#pfOptions .option:not(:disabled)"), { timeout: 15000 }).catch(() => {});
  await page.evaluate(() => { const o = document.querySelector("#pfOptions .option:not(:disabled)"); if (o) o.click(); });
  await page.click("#pfSubmit").catch(() => {});
  await sleep(250);
}

const scenarios = {};

scenarios.set = async () => {
  const { browser, page, log } = await open();
  try {
    await page.goto(BASE + "upsc-pre/", { waitUntil: "load" });
    check(await workspace(page), "set: workspace");
    // 1. No answer: Dashboard goes straight, nothing recorded.
    let before = await ls(page);
    await page.click("[data-pf-auto]");
    await waitScreen(page, "pfQuiz");
    await page.waitForFunction(() => RUNNER.state() && document.querySelector("#pfOptions .option"), { timeout: 20000 }).catch(() => {});
    log.lastDialog = null;
    await page.click("#pfQuiz .pbar [data-pbar=dash]");
    const ws1 = await workspace(page);
    let after = await ls(page);
    check(ws1 && !log.lastDialog, "set: no answers: Dashboard goes to the workspace with no confirm", log.lastDialog);
    info("set: keys changed by an unanswered set + Dashboard: " + JSON.stringify(lsDiff(before, after)));
    // 2. Two answers, Cancel on the logo: the same question, the answers kept, the timer runs.
    before = await ls(page);
    const todayBefore = await todayText(page);
    await page.click("[data-pf-auto]");
    await waitScreen(page, "pfQuiz");
    await answerOne(page);
    await page.click("#pfNext").catch(() => {});
    await sleep(200);
    await answerOne(page);
    const s1 = await page.evaluate(() => ({ idx: RUNNER.state().index, answered: RUNNER.state().states.filter(s => s.answer).length, timer: (document.querySelector("#pfQuiz .set-timer") || {}).textContent }));
    page._dialogAction = "dismiss"; log.lastDialog = null;
    await page.click("#pfQuiz .pbar [data-pbar=home]");
    await sleep(1500);
    const s2 = await page.evaluate(() => ({ idx: RUNNER.state() && RUNNER.state().index, answered: RUNNER.state() && RUNNER.state().states.filter(s => s.answer).length, timer: (document.querySelector("#pfQuiz .set-timer") || {}).textContent, quiz: !document.getElementById("pfQuiz").hidden, picker: !document.getElementById("examPicker").hidden }));
    check(/won't be recorded/.test(log.lastDialog || "") && s2.quiz && !s2.picker && s2.idx === s1.idx && s2.answered === 2 && s2.answered === s1.answered, "set: logo, Cancel: still on the same question with both answers", { s1, s2, dlg: log.lastDialog });
    check(s1.timer !== s2.timer || !s1.timer, "set: the set's timer keeps running after Cancel", { t1: s1.timer, t2: s2.timer });
    // Cmd/Ctrl-click on the logo: no prompt; a new tab with /; the set stays.
    log.lastDialog = null;
    const pagesBefore = (await browser.pages()).length;
    const newTarget = new Promise(r => { browser.once("targetcreated", t => r(t)); setTimeout(() => r(null), 4000); });
    const mod = process.platform === "darwin" ? "Meta" : "Control";
    await page.keyboard.down(mod);
    await page.click("#pfQuiz .pbar [data-pbar=home]");
    await page.keyboard.up(mod);
    const t = await newTarget;
    await sleep(500);
    const still = await page.evaluate(() => !!RUNNER.state() && !document.getElementById("pfQuiz").hidden);
    check(!log.lastDialog && t && /^http:\/\/127\.0\.0\.1:\d+\/$/.test(t.url()) && still, "set: Cmd/Ctrl-click on the logo opens / in a new tab with no prompt; the set stays", { dlg: log.lastDialog, url: t && t.url(), still, pagesBefore });
    if (t && t.type() === "page") { const p2 = await t.page(); if (p2) await p2.close(); }
    // OK: the picker; nothing recorded (the set's answers not counted).
    page._dialogAction = "accept"; log.lastDialog = null;
    await page.click("#pfQuiz .pbar [data-pbar=home]");
    const pk = await waitScreen(page, "examPicker", 10000);
    after = await ls(page);
    const diff = lsDiff(before, after);
    check(pk && !(await page.evaluate(() => RUNNER.state())), "set: logo, OK: the exam picker; the run ended");
    info("set: keys changed by a 2-answer set left via the logo: " + JSON.stringify(diff));
    for (const k of diff) info("   " + k + ": " + String(before[k]).slice(0, 160) + "  ->  " + String(after[k]).slice(0, 160));
    await page.goto(BASE + "upsc-pre/", { waitUntil: "load" });
    await workspace(page);
    const todayAfter = await todayText(page);
    check(todayBefore === todayAfter, "set: the daily count did not change after leaving a set (not recorded)", { todayBefore, todayAfter });
    // 3. Settings during a set with answers: My exams / Add exam.
    await page.click("[data-pf-auto]");
    await waitScreen(page, "pfQuiz");
    await answerOne(page);
    log.lastDialog = null;
    await page.click("#pfQuiz .pbar [data-open-settings]");
    await sleep(500);
    const st = await page.evaluate(() => {
      const so = document.getElementById("acctSignOut");
      const add = document.getElementById("myExamsAdd"), mine = [...document.querySelectorAll("[data-my-exam]")].map(b => b.dataset.myExam);
      const d = (so && so.closest("dialog")) || document.body;
      const ctrls = [...d.querySelectorAll("button, select, a")].filter(x => x.getClientRects().length).map(x => (x.id || x.tagName) + ":" + x.textContent.replace(/\s+/g, " ").trim().slice(0, 30));
      const sw = document.getElementById("examSwitch");
      return { signOut: !!so && so.getClientRects().length > 0, add: !!add && add.getClientRects().length > 0, mine, ctrls, examSwitch: !!sw && sw.getClientRects().length > 0 ? [...sw.options].map(o => o.value) : null };
    });
    info("set: Settings mid-set: " + JSON.stringify(st));
    check(st.signOut, "set: Settings from the bar shows Sign out", st);
    if (st.examSwitch) {
      const other = st.examSwitch.find(v => v && v !== "upsc-pre");
      if (other) {
        await page.select("#examSwitch", other);
        await page.click("#examSwitchGo").catch(() => {});
        await sleep(1200);
        const r = await page.evaluate(() => ({ run: !!RUNNER.state(), quiz: !document.getElementById("pfQuiz").hidden, pack: RUNNER.pack() && RUNNER.pack().id }));
        check(r.quiz || !!log.lastDialog, "set: Settings > switch exam mid-set with an answer asks before abandoning the set", { other, r, dlg: log.lastDialog });
        if (r.run && !r.quiz) info("set: after the switch the old run is still alive (RUNNER.state() not cleared)");
      }
    }
    if (st.add) {
      await page.click("#myExamsAdd");
      await sleep(800);
      const r = await page.evaluate(() => ({ run: !!RUNNER.state(), quiz: !document.getElementById("pfQuiz").hidden, picker: !document.getElementById("examPicker").hidden }));
      check(!(r.picker && !log.lastDialog), "set: Settings > Add exam mid-set with an answer asks before abandoning the set", { r, dlg: log.lastDialog });
      if (r.picker && r.run) info("set: after Add exam the run is still alive behind the picker (RUNNER.state() not cleared)");
    }
    check(errs(log).length === 0, "set: no console errors or failed requests", errs(log).slice(0, 4));
  } finally { await browser.close(); }
};

scenarios.link = async () => {
  const { browser, page, log } = await open();
  try {
    await page.goto(BASE + "upsc-pre/", { waitUntil: "load" });
    await workspace(page);
    const today0 = await todayText(page);
    const ls0 = await ls(page);
    // Unanswered link, Dashboard: nothing recorded.
    await page.goto(BASE + LINK, { waitUntil: "load" });
    await page.waitForFunction(() => window.RUNNER && RUNNER.state() && RUNNER.state().spec.link && !document.getElementById("pfQuiz").hidden, { timeout: 30000 }).catch(() => {});
    await page.click("#pfQuiz .pbar [data-pbar=dash]");
    await workspace(page);
    const ls1 = await ls(page);
    const today1 = await todayText(page);
    info("link: unanswered, Dashboard: changed keys " + JSON.stringify(lsDiff(ls0, ls1)));
    check(today0 === today1, "link: an unanswered link left by Dashboard counts nothing toward today", { today0, today1 });
    // Answered link, logo: recorded, the picker.
    await page.goto(BASE + LINK, { waitUntil: "load" });
    await page.waitForFunction(() => window.RUNNER && RUNNER.state() && RUNNER.state().spec.link && !document.getElementById("pfQuiz").hidden, { timeout: 30000 }).catch(() => {});
    await page.click("#pfOptions .option-row:nth-child(2) .option");
    await page.click("#pfSubmit");
    await sleep(400);
    log.lastDialog = null;
    await page.click("#pfQuiz .pbar [data-pbar=home]");
    const pk = await waitScreen(page, "examPicker", 10000);
    const ls2 = await ls(page);
    check(pk && !log.lastDialog && !(await page.evaluate(() => RUNNER.state())), "link: answered, logo: the picker with no prompt; the run ended", log.lastDialog);
    const d = lsDiff(ls1, ls2);
    info("link: answered, logo: changed keys " + JSON.stringify(d));
    await page.goto(BASE + "upsc-pre/", { waitUntil: "load" });
    await workspace(page);
    const today2 = await todayText(page);
    check(today2 !== today1 && d.includes("xp.gs.seen"), "link: the answer was recorded (seen, today's count) when leaving by the logo", { today1, today2, d });
    check(errs(log).length === 0, "link: no console errors", errs(log).slice(0, 3));
  } finally { await browser.close(); }
  // Signed out: the sign-up wall, no bar.
  const o = await open({ autologin: false });
  try {
    await o.page.goto(BASE + LINK, { waitUntil: "load" });
    await sleep(3000);
    const s = await o.page.evaluate(() => ({ bars: [...document.querySelectorAll(".pbar")].filter(b => b.getClientRects().length).length, quiz: !document.getElementById("pfQuiz").hidden, text: document.body.innerText.slice(0, 400) }));
    check(s.bars === 0 && !s.quiz, "link: signed out: no practice bar or practice screen", s);
    info("link signed out text: " + s.text.replace(/\s+/g, " ").slice(0, 300));
    await shot(o.page, "link-signedout-1280");
  } finally { await o.browser.close(); }
};

async function startMock(page) {
  await page.goto(BASE + "upsc-pre/", { waitUntil: "load" });
  await workspace(page);
  await page.click("[data-mk-open]");
  await waitScreen(page, "mkIntro");
  await page.waitForFunction(() => !document.getElementById("mkIntroStart").disabled, { timeout: 30000 }).catch(() => {});
}
async function saveAnswer(page) {
  await page.evaluate(() => { const o = document.querySelector("#mkOptions .option:not(:disabled), #mkOptions input[type=radio]"); if (o) o.click(); });
  await page.click("#mkSaveNext");
  await sleep(250);
}
const mockKey = (page) => page.evaluate(() => { const k = Object.keys(localStorage).find(x => /^xp\.upsc-pre\.mock/.test(x)); return k ? JSON.parse(localStorage.getItem(k)) : null; });

scenarios.mock = async () => {
  const { browser, page, log } = await open();
  try {
    await startMock(page);
    // The start screen: Dashboard straight to the workspace, no dialog.
    await page.click("#mkIntro .pbar [data-pbar=dash]");
    const ws = await workspace(page);
    check(ws && !(await page.evaluate(() => document.getElementById("mkDialog").open)), "mock: start screen: Dashboard goes straight to the workspace");
    await page.click("[data-mk-open]");
    await waitScreen(page, "mkIntro");
    await page.waitForFunction(() => !document.getElementById("mkIntroStart").disabled, { timeout: 30000 }).catch(() => {});
    await page.click("#mkIntro .pbar [data-pbar=home]");
    check(await waitScreen(page, "examPicker", 8000), "mock: start screen: the logo goes straight to the picker");
    await startMock(page);
    await page.click("#mkIntroStart");
    await waitScreen(page, "mkTest");
    await saveAnswer(page);
    await saveAnswer(page);
    const m1 = await mockKey(page);
    const ans1 = JSON.stringify(m1 && m1.live && (m1.live.answers || m1.live.ans || m1.live.saved));
    const t1 = await page.$eval("#mkTimer, .mk-timer", e => e.textContent).catch(() => null);
    // Dashboard, Stay.
    await page.click("#mkTest .pbar [data-pbar=dash]");
    await sleep(300);
    await page.click("#mkDlgBack");
    await sleep(2200);
    const m2 = await mockKey(page);
    const t2 = await page.$eval("#mkTimer, .mk-timer", e => e.textContent).catch(() => null);
    const st = await page.evaluate(() => ({ run: !!MOCK.state(), cur: MOCK.state() && MOCK.state().live.cur, test: !document.getElementById("mkTest").hidden }));
    check(st.run && st.test && m2.live.endsAt === m1.live.endsAt && !m2.live.left && JSON.stringify(m2.live.answers || m2.live.ans || m2.live.saved) === ans1, "mock: Stay: the paper, the same end time, the saved answers, not left", { st, endsAt: [m1.live.endsAt, m2.live.endsAt], left: m2.live.left, liveKeys: Object.keys(m2.live) });
    check(t1 && t2 && t1 !== t2, "mock: the timer keeps ticking after Stay", { t1, t2 });
    // Esc with no dialog: stays. Esc with the dialog: closes it, stays.
    await page.keyboard.press("Escape");
    await sleep(300);
    check(await onScreen(page, "mkTest") && !!(await page.evaluate(() => MOCK.state())), "mock: Esc on the paper never leaves");
    await page.click("#mkTest .pbar [data-pbar=home]");
    await sleep(300);
    await page.keyboard.press("Escape");
    await sleep(300);
    const e2 = await page.evaluate(() => ({ dlg: document.getElementById("mkDialog").open, test: !document.getElementById("mkTest").hidden, run: !!MOCK.state() }));
    check(!e2.dlg && e2.test && e2.run, "mock: Esc in the Leave dialog closes it and stays on the paper", e2);
    // The old Leave button after an Esc-closed bar dialog: goes to the workspace (not the picker left over from the bar).
    const hasLeaveBtn = await page.$eval("#mkLeave", el => el.getClientRects().length > 0).catch(() => false);
    if (hasLeaveBtn) {
      await page.click("#mkLeave");
      await sleep(300);
      await page.click("#mkDlgLeave");
      const okWs = await workspace(page);
      check(okWs && !(await onScreen(page, "examPicker")), "mock: the paper's own Leave after an Esc-closed bar dialog goes to the exam's workspace");
      const m3 = await mockKey(page);
      check(m3.live && m3.live.left === true, "mock: Leave saved it as left", m3.live && m3.live.left);
      // Resume: the answers back.
      const resume = await page.$("[data-mk-resume]");
      check(!!resume, "mock: Resume mock on the workspace");
      if (resume) {
        await resume.click();
        await waitScreen(page, "mkTest");
        await sleep(500);
        const m4 = await mockKey(page);
        const pal = await page.$$eval("[data-mk-q]", els => els.filter(e => /answered/.test(e.className) && !/not-answered/.test(e.className)).length).catch(() => -1);
        check(JSON.stringify(m4.live.answers || m4.live.ans || m4.live.saved) === ans1 && m4.live.endsAt === m1.live.endsAt, "mock: resume restores the saved answers and the same end time", { pal });
        info("mock: answered on the palette after resume: " + pal);
      }
    }
    // Settings mid-mock.
    await page.click("#mkTest .pbar [data-open-settings]");
    await sleep(500);
    const add = await page.$eval("#myExamsAdd", el => el.getClientRects().length > 0).catch(() => false);
    const so = await page.$eval("#acctSignOut", el => el.getClientRects().length > 0).catch(() => false);
    check(so, "mock: Settings from the bar shows Sign out");
    if (add) {
      await page.click("#myExamsAdd");
      await sleep(800);
      const r = await page.evaluate(() => ({ run: !!MOCK.state(), picker: !document.getElementById("examPicker").hidden, test: !document.getElementById("mkTest").hidden, dlg: document.getElementById("mkDialog").open }));
      const m5 = await mockKey(page);
      check(!(r.picker && r.run), "mock: Settings > Add exam mid-mock does not leave the mock running behind the picker", { r, left: m5 && m5.live && m5.live.left });
      if (r.picker) {
        await page.goto(BASE + "upsc-pre/", { waitUntil: "load" });
        await workspace(page);
        await page.click("[data-mk-resume]").catch(() => {});
        await waitScreen(page, "mkTest");
      }
    } else {
      await page.keyboard.press("Escape");
      await sleep(300);
    }
    // Submit: the results screen; the bar goes straight.
    await page.evaluate(() => document.getElementById("mkSubmitBtn").click());
    await sleep(300);
    await page.click("#mkDlgSubmit");
    await waitScreen(page, "mkResults");
    await sleep(500);
    await shot(page, "mock-results-1280");
    await page.click("#mkResults .pbar [data-pbar=home]");
    check(await waitScreen(page, "examPicker", 8000) && !(await page.evaluate(() => document.getElementById("mkDialog").open)), "mock: results: the logo goes straight to the picker");
    check(errs(log).length === 0, "mock: no console errors", errs(log).slice(0, 4));
  } finally { await browser.close(); }
};

async function barReport(page, sid) {
  return page.evaluate((s) => {
    const b = document.querySelector("#" + s + " > .pbar");
    if (!b) return null;
    const kids = [...b.children].filter(k => k.getClientRects().length).map(k => { const r = k.getBoundingClientRect(); return { cls: k.className, l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom) }; });
    let overlap = false;
    for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) if (kids[i].r > kids[j].l && kids[j].r > kids[i].l && kids[i].b > kids[j].t && kids[j].b > kids[i].t) overlap = true;
    const br = b.getBoundingClientRect();
    const brand = b.querySelector(".pbar-brand"), name = brand.querySelector(".brand-name"), mark = brand.querySelector(".brand-mark");
    const brandClip = brand.scrollWidth > brand.clientWidth + 1 || name.getBoundingClientRect().right > brand.getBoundingClientRect().right + 0.5 || name.scrollWidth > name.clientWidth + 1;
    const markW = Math.round(mark.getBoundingClientRect().width);
    return { font: document.documentElement.getAttribute("data-font-size"), brandClip, brandText: name.textContent, markW, kids, overlap, oneRow: new Set(kids.map(k => k.t)).size <= 2 && br.height < 70, height: Math.round(br.height), top: Math.round(br.top + scrollY), clipped: br.left < 0 || br.right > innerWidth + 0.5 };
  }, sid);
}

scenarios.layout = async () => {
  for (const vp of [{ width: 360, height: 740 }, { width: 1280, height: 800 }, { width: 430, height: 900 }]) {
    const { browser, page, log } = await open({ viewport: vp });
    try {
      const W = vp.width;
      const checkScreen = async (sid) => {
        await sleep(400);
        const b = await barReport(page, sid);
        const ov = await L.overflowReport(page);
        check(!!b && !b.overlap && b.oneRow && !b.clipped && !b.brandClip && b.markW > 0 && await noScroll(page) && ov.offenders.length === 0, `layout ${W} text ${process.env.PROBE_FONT || "m"}: ${sid}: bar on one row, no overlap, brand not clipped, no sideways scroll`, { b, off: ov.offenders.slice(0, 3) });
        await page.evaluate(() => scrollTo(0, 0));
        await shot(page, sid + "-" + W + (process.env.PROBE_FONT ? "-" + process.env.PROBE_FONT : ""));
      };
      await page.goto(BASE + LINK, { waitUntil: "load" });
      await page.waitForFunction(() => window.RUNNER && RUNNER.state() && !document.getElementById("pfQuiz").hidden, { timeout: 30000 }).catch(() => {});
      await checkScreen("pfQuiz");
      // Settings' accessible name (the label is visually hidden on phones).
      const ax = await page.$eval("#pfQuiz .pbar [data-open-settings]", async el => el.getClientRects().length > 0);
      const snap = await page.accessibility.snapshot({ interestingOnly: true });
      const names = [];
      (function walk(n) { if (!n) return; if (n.role === "button" || n.role === "link") names.push(n.role + ":" + n.name); (n.children || []).forEach(walk); })(snap);
      check(ax && names.includes("button:Settings") && names.some(x => /^link:ExamStdy\s*home$/.test(x)) && names.includes("button:Dashboard"), `layout ${W}: accessible names: link "ExamStdy home", button "Dashboard", button "Settings"`, names.filter(n => /Settings|home|Dashboard/i.test(n)));
      // Text size s / m / l scales the stem.
      const sizes = {};
      for (const fz of ["s", "m", "l"]) { await page.evaluate((f) => document.documentElement.setAttribute("data-font-size", f), fz); await sleep(100); sizes[fz] = await page.$eval("#pfQText", e => parseFloat(getComputedStyle(e).fontSize)); }
      check(sizes.s < sizes.m && sizes.m < sizes.l && sizes.m >= 18.5 && sizes.m <= 19.5, `layout ${W}: Text size scales the stem (s < m ~19px < l)`, sizes);
      await page.evaluate(() => document.documentElement.setAttribute("data-font-size", "l"));
      const ovL = await L.overflowReport(page);
      check(await noScroll(page) && ovL.offenders.length === 0, `layout ${W}: Text size L: no sideways scroll`, ovL.offenders.slice(0, 3));
      await shot(page, "pfQuiz-L-" + W);
      await page.evaluate(() => document.documentElement.setAttribute("data-font-size", "m"));
      // Answer, the explanation; then a 3-question set to its results.
      await page.click("#pfOptions .option-row:nth-child(1) .option");
      await page.click("#pfSubmit");
      await sleep(500);
      await shot(page, "pfQuiz-answered-" + W, true);
      await page.goto(BASE + "upsc-pre/", { waitUntil: "load" });
      await workspace(page);
      await page.evaluate(() => RUNNER.start({ series: RUNNER.ctxFor(RUNNER.pack()).series.find(s => s.chapters.length).key, difficulty: "mixed", length: 3, label: "Probe" }));
      await waitScreen(page, "pfQuiz");
      for (let i = 0; i < 3; i++) { await answerOne(page); await page.click("#pfNext").catch(() => {}); await sleep(200); }
      if (await waitScreen(page, "pfResults", 10000)) await checkScreen("pfResults");
      else check(false, `layout ${W}: results screen reached`);
      await startMock(page);
      await checkScreen("mkIntro");
      await page.click("#mkIntroStart");
      await waitScreen(page, "mkTest");
      await checkScreen("mkTest");
      await page.evaluate(() => document.getElementById("mkSubmitBtn").click());
      await sleep(300);
      await page.click("#mkDlgSubmit");
      await waitScreen(page, "mkResults");
      await checkScreen("mkResults");
      check(errs(log).length === 0, `layout ${W}: no console errors`, errs(log).slice(0, 3));
    } finally { await browser.close(); }
  }
};

scenarios.copy = async () => {
  const { browser, page, log } = await open();
  try {
    for (const id of ["upsc-pre", "mpsc-pre", "jee-main", "neet"]) {
      await page.goto(BASE + id + "/", { waitUntil: "load" });
      check(await workspace(page, id), `copy: ${id}: workspace`);
      await sleep(800);
      const r = await page.evaluate(() => {
        const t = (x) => { const e = document.getElementById(x); return e ? e.innerText : ""; };
        const rows = [...document.querySelectorAll("#pfPracticeCard tr.pf-series")].map(r => r.innerText.replace(/\s+/g, " ").trim());
        const papers = [...document.querySelectorAll("#mkHome .mk-paper")].map(p => p.innerText.replace(/\s+/g, " ").trim().slice(0, 140));
        const pyqNone = document.querySelectorAll("#pyqHome .pyq-cell.is-none").length;
        return { all: document.getElementById("examHome").innerText, practice: t("pfPracticeCard"), mk: t("mkHome"), pyq: t("pyqHome"), rows, papers, pyqNone, notYet: (document.getElementById("pyqHome") || { innerText: "" }).innerText.includes("Not yet") };
      });
      const m = r.all.match(new RegExp(PLAYED_DOWN.source, "gi"));
      check(!m, `copy: ${id}: no downplaying / easy / 18+ wording anywhere on the workspace`, m);
      check(!r.notYet, `copy: ${id}: the past-paper table has no "Not yet" (dash for missing papers: ${r.pyqNone})`);
      info(`copy: ${id}: subject rows: ${JSON.stringify(r.rows)}`);
      info(`copy: ${id}: mock papers: ${JSON.stringify(r.papers)}`);
      await shot(page, "workspace-" + id + "-1280", true);
    }
    check(errs(log).length === 0, "copy: no console errors", errs(log).slice(0, 3));
  } finally { await browser.close(); }
};

// Double-clicks on the bar: one confirm in a set, one dialog in a mock; no errors.
scenarios.dbl = async () => {
  const { browser, page, log } = await open();
  try {
    let n = 0;
    page.on("dialog", () => { n++; });
    await page.goto(BASE + "upsc-pre/", { waitUntil: "load" });
    await workspace(page);
    await page.click("[data-pf-auto]");
    await waitScreen(page, "pfQuiz");
    await answerOne(page);
    await page.click("#pfQuiz .pbar [data-pbar=dash]", { count: 2, clickCount: 2 }).catch(() => {});
    await sleep(800);
    const r = await page.evaluate(() => ({ run: !!RUNNER.state(), home: !document.getElementById("examHome").hidden, quiz: !document.getElementById("pfQuiz").hidden }));
    check(n <= 1 && r.home && !r.run && !r.quiz, "dbl: double-click on Dashboard mid-set: one confirm, the workspace", { n, r });
    await startMock(page);
    await page.click("#mkIntroStart");
    await waitScreen(page, "mkTest");
    await page.click("#mkTest .pbar [data-pbar=home]", { count: 2, clickCount: 2 }).catch(() => {});
    await sleep(400);
    const d = await page.evaluate(() => ({ open: document.getElementById("mkDialog").open, title: document.getElementById("mkDlgTitle").textContent, n: document.querySelectorAll("#mkDlgActions button").length }));
    check(d.open && /Leave/.test(d.title) && d.n === 2, "dbl: double-click on the logo mid-mock: one Leave dialog", d);
    await page.click("#mkDlgLeave");
    check(await waitScreen(page, "examPicker", 8000), "dbl: Leave: the picker");
    check(errs(log).length === 0, "dbl: no console errors", errs(log).slice(0, 3));
  } finally { await browser.close(); }
};

// The release before (94182f8): the working tree with the six changed app files as they were.
function buildOld() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-old-"));
  L.copyTree(L.ROOT, dir, [".git", "node_modules", "public", "reports", "marketing", "screenshots", "content", "ops"]);
  for (const f of ["core/mock.js", "core/pyq.js", "core/runner.js", "index.html", "styles.css", "sw.js"]) {
    fs.writeFileSync(path.join(dir, f), execFileSync("git", ["-C", L.ROOT, "show", "94182f8:" + f]));
  }
  return L.renderBuild(dir);
}

scenarios.upgrade = async () => {
  const oldDir = buildOld(), newDir = RS.build();
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-prof-up-"));
  let srv = (await RS.start({ port: PORT, dir: oldDir })).server;
  let snap, today0, mock0, signedOutOld = {};
  {
    const { browser, page, log } = await open({ userDataDir: prof });
    try {
      await page.goto(BASE + "upsc-pre/", { waitUntil: "load" });
      await workspace(page);
      const sw = await page.evaluate(() => document.querySelector('script[data-app-src*="runner.js"]').getAttribute("data-app-src"));
      check(/runner\.js\?v=25/.test(sw), "upgrade: old build serves runner.js?v=25", sw);
      // A finished 3-question set, then a mock in progress with 2 saved answers.
      await page.evaluate(() => RUNNER.start({ series: RUNNER.ctxFor(RUNNER.pack()).series.find(s => s.chapters.length).key, difficulty: "mixed", length: 3, label: "Old" }));
      await waitScreen(page, "pfQuiz");
      for (let i = 0; i < 3; i++) { await answerOne(page); await page.click("#pfNext").catch(() => {}); await sleep(200); }
      await waitScreen(page, "pfResults", 10000);
      await startMock(page);
      await page.click("#mkIntroStart");
      await waitScreen(page, "mkTest");
      await saveAnswer(page); await saveAnswer(page);
      await page.click("#mkLeave"); await sleep(300); await page.click("#mkDlgLeave");
      await workspace(page);
      await sleep(1000);
      today0 = await todayText(page);
      mock0 = await mockKey(page);
      snap = await ls(page);
      info("upgrade: old session: today " + JSON.stringify(today0) + ", mock live " + JSON.stringify(mock0 && mock0.live && { left: mock0.live.left, endsAt: mock0.live.endsAt }));
      check(errs(log).length === 0, "upgrade: old build: no console errors", errs(log).slice(0, 3));
    } finally { await browser.close(); }
    const o = await open({ autologin: false, userDataDir: fs.mkdtempSync(path.join(os.tmpdir(), "satprep-prof-so-")) });
    try {
      for (const p of ["", "upsc-pre/", LINK]) { await o.page.goto(BASE + p, { waitUntil: "load" }); await sleep(2500); signedOutOld[p] = await o.page.evaluate(() => document.body.innerText.replace(/\s+/g, " ").trim()); }
    } finally { await o.browser.close(); }
  }
  srv.close();
  await sleep(500);
  srv = (await RS.start({ port: PORT, dir: newDir })).server;
  {
    const { browser, page, log } = await open({ userDataDir: prof });
    try {
      await page.goto(BASE + "upsc-pre/", { waitUntil: "load" });
      await workspace(page);
      // The old worker serves the old shell; the new one installs and waits; the update banner (on the
      // workspace, a safe screen) and its Reload switch over, as a student would.
      await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); if (r) await r.update(); });
      const waiting = await page.waitForFunction(async () => { const r = await navigator.serviceWorker.getRegistration(); return !!(r && r.waiting); }, { timeout: 60000 }).then(() => true).catch(() => false);
      const banner = await page.waitForFunction(() => { const b = document.getElementById("updateBanner"); return b && !b.hidden; }, { timeout: 15000 }).then(() => true).catch(() => false);
      check(waiting && banner, "upgrade: the 453d780 worker installs and the update banner shows on the workspace", { waiting, banner });
      if (banner) {
        await Promise.all([page.waitForNavigation({ waitUntil: "load", timeout: 30000 }).catch(() => {}), page.click("#updateReload")]);
        await workspace(page);
      }
      const v = await page.evaluate(() => document.querySelector('script[data-app-src*="runner.js"]').getAttribute("data-app-src"));
      // The working tree's own runner.js version (it moves with every release).
      const want = (/data-app-src="core\/runner\.js\?v=(\d+)"/.exec(fs.readFileSync(path.join(L.ROOT, "index.html"), "utf8")) || [])[1];
      check(!!want && v === "core/runner.js?v=" + want, `upgrade: the new shell (runner.js?v=${want}) loads in the old profile`, v);
      await sleep(800);
      const today1 = await todayText(page);
      const mock1 = await mockKey(page);
      const after = await ls(page);
      const lost = Object.keys(snap).filter(k => !(k in after));
      check(today1 === today0, "upgrade: today's count carries over", { today0, today1 });
      check(lost.length === 0, "upgrade: no localStorage key lost", lost);
      const resume = await page.$("[data-mk-resume]");
      check(!!resume && mock1.live && mock1.live.endsAt === mock0.live.endsAt, "upgrade: the mock in progress is listed with Resume, same end time", { resume: !!resume });
      if (resume) {
        await resume.click();
        await waitScreen(page, "mkTest");
        await sleep(500);
        const st = await page.evaluate(() => ({ n: MOCK.state() && MOCK.state().questions.length, bar: !!document.querySelector("#mkTest > .pbar") && document.querySelector("#mkTest > .pbar").getClientRects().length > 0 }));
        const m2 = await mockKey(page);
        const pal = await page.$$eval("[data-mk-q]", els => els.filter(e => /answered/.test(e.className) && !/not-answered/.test(e.className)).length).catch(() => -1);
        info("upgrade: palette answered after resume: " + pal + "; saved ans " + JSON.stringify((m2.live.ans || []).filter(x => x !== null)));
        check(st.n > 0 && st.bar && JSON.stringify(m2.live.answers || m2.live.ans || m2.live.saved) === JSON.stringify(mock0.live.answers || mock0.live.ans || mock0.live.saved), "upgrade: resume works in the new build with the old answers, under the new bar", st);
        await page.click("#mkTest .pbar [data-pbar=dash]"); await sleep(300); await page.click("#mkDlgLeave");
        await workspace(page);
      }
      check(errs(log).length === 0, "upgrade: new build: no console errors", errs(log).slice(0, 3));
    } finally { await browser.close(); }
    const o = await open({ autologin: false, userDataDir: fs.mkdtempSync(path.join(os.tmpdir(), "satprep-prof-so-")) });
    try {
      for (const p of ["", "upsc-pre/", LINK]) {
        await o.page.goto(BASE + p, { waitUntil: "load" }); await sleep(2500);
        // The visitor pages changed on purpose after 94182f8 (the landing release, 2026-11-29: UPSC's
        // signed-out page is the Prelims 5), so each is checked for what it should show now.
        const t = await o.page.evaluate(() => ({ text: document.body.innerText.replace(/\s+/g, " ").trim(), landing: !!document.getElementById("lpFive"), picker: !!document.getElementById("examPicker") && !document.getElementById("examPicker").hidden }));
        const ok = p === "" ? t.picker && t.text.length > 200 : t.landing && /The UPSC Prelims 5/i.test(t.text);
        check(ok, `upgrade: signed out /${p}: ${p === "" ? "the exam search" : "the UPSC landing (Prelims 5)"}`, { now: t.text.slice(0, 200) });
        await shot(o.page, "signedout-" + (p.replace(/[^a-z0-9]+/gi, "_") || "root") + "-1280");
      }
      check(errs(o.log).length === 0, "upgrade: signed out: no console errors", errs(o.log).slice(0, 3));
    } finally { await o.browser.close(); }
  }
  srv.close();
};

(async () => {
  const want = process.argv.slice(2);
  fs.mkdirSync(SHOTS, { recursive: true });
  let server = null;
  const needsServer = Object.keys(scenarios).filter(n => n !== "upgrade" && (!want.length || want.includes(n)));
  if (needsServer.length) { const dir = RS.build(); info("build: " + dir); server = (await RS.start({ port: PORT, dir })).server; }
  for (const name of Object.keys(scenarios)) {
    if (want.length && !want.includes(name)) continue;
    if (name === "upgrade" && server) { server.close(); server = null; await sleep(300); }
    console.log("== " + name);
    try { await scenarios[name](); } catch (e) { check(false, name + " scenario ran to the end", String(e && e.stack || e).split("\n").slice(0, 3).join(" | ")); }
  }
  if (server) server.close();
  process.exit(L.summary() ? 1 : 0);
})();
