#!/usr/bin/env node
/*
 * Scholarship fixes 3 (backlog 0d, 2026-12-09):
 *
 *   node tests/scholar-fixes3-test.js          Node checks, then the browser
 *   node tests/scholar-fixes3-test.js node     Node checks only
 *
 * Node:
 *   - the plan line's hard wording has its Marathi (plan.setHard, plan.set1Hard), so a task that
 *     falls back to hard can say so in both languages;
 *   - core/runner.js: a single-difficulty set falls back to the other of medium and hard before
 *     anything else; startTask, taskServes and taskLabel all use taskDiff;
 *   - core/report.js: after a sent report the comment box and privacy line fold away and Close is
 *     scrolled into view.
 * Browser (a Render-like build, tests/route-server.js, port SCHOLAR_FIXES3_PORT, default 5897;
 * signed in with the mock backend):
 *   - fix 1: on msse-7 and msse-4, every practice chapter's "medium" plan task names the level
 *     its set serves (medium when the chapter has medium questions, else hard), never easy; a
 *     medium task on a chapter with only hard questions says "hard" / "कठीण", its set serves only
 *     hard questions (no easy, no toughness-1), and the set's title says Hard;
 *   - round 2: Choose chapter › Start set, at 360x640 in English and Marathi: the Difficulty list
 *     leaves out a level the chapter has no questions at (hard-only: no Medium; medium-only: no
 *     Hard), and a set asked for that level anyway serves the other and its title names it;
 *     a chapter with both keeps both; All chapters brings every level back;
 *   - fix 2: a task line and reason kept in Marathi read English after a switch to English and
 *     after a reload, and Marathi again after switching back (no Latin chapter name left);
 *   - fix 3: at 360x640, in Marathi and English, after sending a report the Close button is fully
 *     on screen and inside the dialog's visible box without scrolling.
 *   - round 3 (Node and msse-7 at 360x640, en and mr): no "Confirm with the official notice" or
 *     official-shares line (the pattern line ends at its checked date); the parent page's identity
 *     note has no "Coming soon:"; leaving a started set asks in the page's language (tester L2);
 *     Settings keeps "जन्मवर्ष" and the year on one line (no-break space, tester L1).
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const L = require("./lib");
const { check, info } = L;

const ROOT = L.ROOT;
const PORT = Number(process.env.SCHOLAR_FIXES3_PORT || 5897);
const NODE_ONLY = process.argv[2] === "node";
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const DEVA_RE = /[ऀ-ॿ]/;

function nodeChecks() {
  const store = {};
  const ctx = { console, localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } } };
  ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(read("core/strings.js"), ctx, { filename: "core/strings.js" });
  vm.runInContext(read("core/i18n.js"), ctx, { filename: "core/i18n.js" });
  const I = ctx.I18N;
  I.set("mr");
  const hard = I.translate("6-question Paper 2 set: सर्जनशील लेखन, hard");
  const hard1 = I.translate("1-question Paper 2 set: सर्जनशील लेखन, hard");
  check(hard === "Paper 2: ६ प्रश्नांचा संच, सर्जनशील लेखन, कठीण" || (hard && /कठीण$/.test(hard) && !/medium|मध्यम/.test(hard)), "fix 1: a hard task line reads \"…, कठीण\" in Marathi", hard);
  check(hard1 && /१ प्रश्नाचा संच/.test(hard1) && /कठीण$/.test(hard1), "fix 1: a one-question hard task line reads \"१ प्रश्नाचा संच, …, कठीण\"", hard1);
  I.set("en");

  const runner = read("core/runner.js");
  check(/const other = units\.filter\(u => bucketOf\(u\) === \(difficulty === "medium" \? "hard" : "medium"\)\);/.test(runner),
    "fix 1: pickUnits falls back from medium to hard (and hard to medium) before anything else");
  check(/const diff = taskDiff\(C, t\);\s*const chapters = \(t\.topics \|\| \[\]\)\.filter\(c => C\.chapter\[c\]\);\s*start\(/.test(runner) && (runner.match(/taskDiff\(C, t\)/g) || []).length >= 3,
    "fix 1: startTask, taskServes and taskLabel use the same difficulty (taskDiff)");
  check(/const diff = servedDiff\(C, document\.querySelector\(`\[data-pf-diff=/.test(runner) && /return servedDiff\(C, TASK_DIFF\[t\.difficulty\]/.test(runner),
    "round 2: Choose chapter › Start set and plan tasks resolve the level the same way (servedDiff)");
  check(/esc\(taskWhy\(C, t\)\)/.test(runner) && /esc\(taskLabel\(C, t\)\)/.test(runner), "fix 2: the plan's line and reason are drawn through taskLabel / taskWhy (the page's language)");
  const report = read("core/report.js");
  check(/querySelector\("\.report-comment"\)\.hidden = true;/.test(report) && /\$\("reportPrivacy"\)\.hidden = true;/.test(report) && /reportCancel"\)\.scrollIntoView\(\{ block: "nearest" \}\)/.test(report),
    "fix 3: after sending, the comment and privacy line fold away and Close is scrolled into view");

  // ── Round 3 ──
  const strings = read("core/strings.js"), ws = read("core/workspace.js"), parent = read("parent.js");
  check(!/Confirm with the official notice|अधिकृत सूचनेशी|conducting body describes them|सांगितल्याप्रमाणे आहे|pt\.officialNote/.test(strings + ws),
    "round 3: no \"Confirm with the official notice\" or \"“Official” shares are as …\" line in English or Marathi (workspace.js, strings.js)");
  I.set("mr");
  const chk = I.translate("· checked ६ डिसेंबर, २०२६.");
  check(/तपासले: ६ डिसेंबर, २०२६\.$/.test(chk) && !/checked|अधिकृत/.test(chk), "round 3: the Marathi pattern line keeps \"तपासले: <date>.\" and nothing after it", chk);
  check(I.t("acct.born", { n: 1996 }) === "जन्मवर्ष १९९६", "round 3 (L1): \"जन्मवर्ष\" and the year are joined by a no-break space", I.t("acct.born", { n: 1996 }));
  check(I.t("q.leave") === "हा संच सोडून मागे जायचे? तो नोंदवला जाणार नाही." && I.t("q.leaveDone") === "निकाल न पाहता बाहेर पडायचे? हा संच नोंदवला जाणार नाही.", "round 3 (L2): the leave confirms have Marathi (q.leave, q.leaveDone)");
  I.set("en");
  check(/I18N\.t\(done \? "q\.leaveDone" : "q\.leave"\)/.test(runner), "round 3 (L2): core/runner.js asks I18N for the leave confirm");
  check(/data-identity-note>Indian law will ask us to confirm that a child's parent or guardian is an identifiable adult\. Before May 2027 we'll ask you to confirm your identity and age \(for example with DigiLocker\); without it your children's profiles are paused and later deleted\.</.test(parent) && !/coming soon/i.test(parent.replace(/\/\/.*|\/\*[\s\S]*?\*\//g, "")),
    "round 3: the parent page's identity note has no \"Coming soon:\" and keeps its facts");
}

async function openPack(browser, base, id, lang, vp, errors) {
  const page = await browser.newPage();
  page.on("pageerror", err => errors.push(id + " " + lang + ": " + err.message));
  page.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource|net::/.test(m.text())) errors.push(id + " " + lang + ": " + m.text()); });
  await page.evaluateOnNewDocument((lang) => { try { if (!sessionStorage.getItem("fx3.seeded")) { localStorage.setItem("examstdy.lang", lang); sessionStorage.setItem("fx3.seeded", "1"); } } catch (_) {} }, lang);
  await page.setViewport(vp);
  await page.goto(base + id + "/", { waitUntil: "load" });
  await ready(page);
  return page;
}
async function ready(page) {
  await page.waitForFunction(() => { const s = document.getElementById("examHome"); return s && !s.hidden; }, { timeout: 30000 });
  if (await page.waitForSelector('#ehMediumCard [data-medium="mr"]', { timeout: 4000 }).catch(() => null)) await page.click('#ehMediumCard [data-medium="mr"]');
  await page.waitForFunction(() => window.RUNNER && RUNNER.pack && RUNNER.pack() && document.querySelector("[data-pf-auto]"), { timeout: 30000 });
}
const settle = (ms) => L.sleep(ms || 250);

// ── Fix 1 ──
async function difficultyChecks(browser, base, errors) {
  for (const id of ["msse-7", "msse-4"]) {
    const page = await openPack(browser, base, id, "en", { width: 1280, height: 900 }, errors);
    const all = await page.evaluate(() => {
      const p = RUNNER.pack(), C = RUNNER.ctxFor(p);
      return C.order.map(ch => {
        const c = C.chapter[ch], s = C.series.find(x => x.chapters.includes(ch));
        const t = (d) => ({ id: "x", kind: "set", section: s.key, topics: [ch], difficulty: d, length: 10, label: "10-question " + s.label + " set: " + c.name + ", " + d });
        return { ch, by: c.by, med: RUNNER.taskDiff(t("medium")), hard: RUNNER.taskDiff(t("hard")), easy: RUNNER.taskDiff(t("easy")), line: RUNNER.taskLabel(t("medium")) };
      });
    });
    // A "10-question" medium task serves hard when the chapter has fewer than 10 medium and more hard
    // (tester B7, 2cd3938b; core/runner.js servedDiff with the task's length), else medium.
    const served = (by) => ((by.medium || 0) < 10 && (by.hard || 0) > (by.medium || 0)) ? "hard" : "medium";
    const bad = all.filter(x => x.med !== served(x.by) || x.easy !== x.med || !x.line.endsWith(", " + x.med) || [x.med, x.hard].includes("easy"));
    check(all.length > 0 && bad.length === 0, `fix 1: ${id}: every chapter's medium task names what it serves (medium, else hard; an old easy task the same), never easy (${all.length} chapters)`, bad.slice(0, 5));
    const hardOnly = all.filter(x => !(x.by.medium > 0) && x.by.hard > 0);
    info(`${id}: chapters with no medium questions: ` + JSON.stringify(hardOnly.map(x => x.ch + " " + JSON.stringify(x.by))));
    const medOnly = all.find(x => x.by.medium > 0 && !(x.by.hard > 0));
    if (medOnly) check(medOnly.hard === "medium", `fix 1: ${id}: a hard task on a chapter with only medium questions says medium (${medOnly.ch})`, medOnly);
    if (!hardOnly.length) { info(`${id}: no hard-only chapter to start`); await page.close(); continue; }
    for (const lang of ["en", "mr"]) {
      if (lang === "mr") { await page.evaluate(() => I18N.set("mr")); await ready(page); await settle(); }
      const r = await page.evaluate(async (ch) => {
        const p = RUNNER.pack(), C = RUNNER.ctxFor(p);
        const key = STORAGE_KEYS.packKey(p.id, "plan");
        let s = JSON.parse(localStorage.getItem(key) || "null");
        if (!s || !Array.isArray(s.tasks)) { document.querySelector("[data-pf-task]").click(); for (let i = 0; i < 200 && !RUNNER.state(); i++) await new Promise(r => setTimeout(r, 50)); s = JSON.parse(localStorage.getItem(key)); }
        const c = C.chapter[ch], series = C.series.find(x => x.chapters.includes(ch));
        const t = { id: "set:" + series.key + ":" + ch + ":medium:10:fx3", kind: "set", section: series.key, topics: [ch], difficulty: "medium", length: 10,
          label: "10-question " + series.label + " set: " + c.name + ", medium", why: "" };
        s.tasks = s.tasks.filter(x => x.id !== t.id).concat([t]);
        localStorage.setItem(key, JSON.stringify(s));
        RUNNER.renderHome(p);
        await new Promise(r => setTimeout(r, 150));
        const line = () => { const b = document.querySelector(`[data-pf-task="${t.id}"]`); return b ? b.closest(".pf-task").querySelector(".pf-task-label").textContent : null; };
        const before = line();
        document.querySelector(`[data-pf-task="${t.id}"]`).click();
        for (let i = 0; i < 200 && !(RUNNER.state() && RUNNER.state().spec && RUNNER.state().spec.task === t.id); i++) await new Promise(r => setTimeout(r, 50));
        const st = RUNNER.state();
        const qs = st && st.spec.task === t.id ? st.questions : [];
        const levels = qs.map(q => (q._levels && q._levels[p.id]) || q._difficulty);
        const tough1 = qs.filter(q => q._toughness === 1).length;
        const title = document.getElementById("pfQuizTitle").textContent;
        return { before, levels, tough1, title, spec: st && st.spec.difficulty };
      }, hardOnly[0].ch);
      info(`${id} ${lang} hard-only task: ` + JSON.stringify(r));
      const word = lang === "mr" ? "कठीण" : "hard";
      check(r.before && r.before.endsWith(", " + word) && !/medium|मध्यम/.test(r.before), `fix 1: ${id} ${lang}: a medium task on ${hardOnly[0].ch} (no medium questions) says "${word}"`, r.before);
      check(r.levels.length > 0 && r.levels.every(l => l === "hard" || l === "medium-hard") && r.tough1 === 0 && r.spec === "hard",
        `fix 1: ${id} ${lang}: its set serves only hard questions (${r.levels.length}), none easy or toughness 1`, r);
      check(lang === "en" ? /Hard$/.test(r.title) : /कठीण$/.test(r.title), `fix 1: ${id} ${lang}: the set's title says ${lang === "en" ? "Hard" : "कठीण"}`, r.title);
      await page.evaluate(() => { const b = document.getElementById("pfBack"); if (b) b.click(); });
      await settle(400);
      await page.evaluate(() => { const d = [...document.querySelectorAll("dialog[open] .btn-primary, dialog[open] [data-confirm-yes]")][0]; if (d) d.click(); });
      await settle(400);
    }
    await page.close();
  }
}

// ── Round 2: Choose chapter › Start set names the level it serves ──
// The picker leaves out a level the chapter has no questions at; a set started at such a level
// anyway (an old page, a script) still serves the other of medium and hard and its title says so.
async function manualChecks(browser, base, errors) {
  for (const id of ["msse-7", "msse-4"]) {
    for (const lang of ["en", "mr"]) {
      const page = await openPack(browser, base, id, lang, { width: 360, height: 640, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }, errors);
      const cases = await page.evaluate(() => {
        const C = RUNNER.ctxFor(RUNNER.pack()), out = [];
        const one = (want) => C.order.find(c => C.chapter[c].series && (C.chapter[c].by[want] || 0) > 0 && !((C.chapter[c].by[want === "hard" ? "medium" : "hard"] || 0) > 0));
        const h = one("hard"), m = one("medium"), both = C.order.find(c => C.chapter[c].series && C.chapter[c].by.medium > 0 && C.chapter[c].by.hard > 0);
        if (h) out.push({ ch: h, series: C.chapter[h].series, ask: "medium", want: "hard" });
        if (m) out.push({ ch: m, series: C.chapter[m].series, ask: "hard", want: "medium" });
        if (both) out.push({ ch: both, series: C.chapter[both].series, ask: "medium", want: "medium" }, { ch: both, series: C.chapter[both].series, ask: "hard", want: "hard" });
        return out;
      });
      check(cases.some(c => c.ask !== c.want), `round 2: ${id} ${lang}: has a chapter missing medium or hard to test`, cases);
      for (const c of cases) {
        const r = await page.evaluate(async (c) => {
          const p = RUNNER.pack();
          const chSel = document.querySelector(`[data-pf-chapter="${c.series}"]`), dfSel = document.querySelector(`[data-pf-diff="${c.series}"]`);
          chSel.value = c.ch; chSel.dispatchEvent(new Event("change", { bubbles: true }));
          const offered = [...dfSel.options].filter(o => !o.disabled && !o.hidden).map(o => o.value);
          const picked = dfSel.value;
          dfSel.value = c.ask;   // asked for anyway (a disabled option can still be set from script)
          const prev = RUNNER.state();
          document.querySelector(`[data-pf-start="${c.series}"]`).click();
          for (let i = 0; i < 200 && !(RUNNER.state() && RUNNER.state() !== prev && RUNNER.state().spec.chapters[0] === c.ch); i++) await new Promise(r => setTimeout(r, 50));
          const st = RUNNER.state();
          const qs = st ? st.questions : [];
          const r = { offered, picked, spec: st && st.spec.difficulty, title: document.getElementById("pfQuizTitle").textContent,
            levels: [...new Set(qs.map(q => (q._levels && q._levels[p.id]) || q._difficulty))], tough1: qs.filter(q => q._toughness === 1).length };
          return r;
        }, c);
        info(`${id} ${lang} manual ${c.ch} asked ${c.ask}: ` + JSON.stringify(r));
        const titleWord = lang === "mr" ? (c.want === "hard" ? "कठीण" : "मध्यम") : (c.want === "hard" ? "Hard" : "Medium");
        const okLevels = c.want === "hard" ? ["hard", "medium-hard"] : ["medium", "medium-hard"];
        check(r.offered.includes(c.want) && (c.ask === c.want || !r.offered.includes(c.ask)) && !r.offered.includes("easy"),
          `round 2: ${id} ${lang}: ${c.ch}: the Difficulty list offers ${c.want}${c.ask !== c.want ? ", not " + c.ask : ""}, never easy`, r);
        check(r.spec === c.want && new RegExp(titleWord + "$").test(r.title) && (c.ask === c.want || !new RegExp(lang === "mr" ? (c.ask === "hard" ? "कठीण" : "मध्यम") : (c.ask === "hard" ? "Hard" : "Medium")).test(r.title)),
          `round 2: ${id} ${lang}: ${c.ch} asked ${c.ask}: the set and its title say ${titleWord}`, r);
        // A fallback chapter has nothing at the other level, so everything is the level named. On a
        // chapter with both, a passage's questions stay together (pickUnits: a passage with any hard
        // question is Hard), so a Hard set's passage can carry a medium question: never easy, though.
        if (c.ask !== c.want) check(r.levels.length > 0 && r.levels.every(l => okLevels.includes(l)) && r.tough1 === 0, `round 2: ${id} ${lang}: ${c.ch}: it serves ${c.want} only, none easy or toughness 1`, r);
        else check(r.levels.some(l => okLevels.includes(l)) && !r.levels.includes("easy") && r.tough1 === 0, `round 2: ${id} ${lang}: ${c.ch}: it serves ${c.want}, none easy or toughness 1`, r);
        await page.evaluate(() => { const b = document.getElementById("pfBack"); if (b) b.click(); });
        await settle(300);
        await page.evaluate(() => { const d = [...document.querySelectorAll("dialog[open] .btn-primary, dialog[open] [data-confirm-yes]")][0]; if (d) d.click(); });
        await page.waitForFunction(() => document.querySelector("[data-pf-start]") && document.getElementById("pfQuiz").hidden, { timeout: 10000 }).catch(() => null);
        await settle(200);
      }
      // All chapters again: every level is back.
      const back = await page.evaluate((s) => { const ch = document.querySelector(`[data-pf-chapter="${s}"]`); ch.value = ""; ch.dispatchEvent(new Event("change", { bubbles: true })); return [...document.querySelectorAll(`[data-pf-diff="${s}"] option`)].filter(o => !o.disabled).map(o => o.value); }, cases[0].series);
      check(back.includes("medium") && back.includes("hard") && !back.includes("easy"), `round 2: ${id} ${lang}: with All chapters the list offers medium and hard again`, back);
      await page.close();
    }
  }
}

// ── Fix 2 ──
async function languageChecks(browser, base, errors) {
  const page = await openPack(browser, base, "msse-7", "mr", { width: 1280, height: 900 }, errors);
  // A task as coach.js keeps it on a Marathi day: Marathi names inside the English skeleton.
  const made = await page.evaluate(async () => {
    const p = RUNNER.pack(), C = RUNNER.ctxFor(p);
    const key = STORAGE_KEYS.packKey(p.id, "plan");
    let s = JSON.parse(localStorage.getItem(key) || "null");
    if (!s || !Array.isArray(s.tasks)) { document.querySelector("[data-pf-task]").click(); for (let i = 0; i < 200 && !RUNNER.state(); i++) await new Promise(r => setTimeout(r, 50)); s = JSON.parse(localStorage.getItem(key)); }
    // A chapter whose Medium sets fill the 5-question task, so the line keeps its "5-question".
    const ch = C.order.find(c => (C.chapter[c].by.medium || 0) >= 5);
    const c = C.chapter[ch], series = C.series.find(x => x.chapters.includes(ch));
    const t = { id: "set:" + series.key + ":" + ch + ":medium:5:fx3lang", kind: "set", section: series.key, topics: [ch], difficulty: "medium", length: 5,
      label: "5-question " + series.label + " set: " + c.name + ", medium", why: "You haven't practiced " + c.name + " much yet." };
    s.tasks = s.tasks.filter(x => x.id !== t.id).concat([t]);
    localStorage.setItem(key, JSON.stringify(s));
    RUNNER.renderHome(p);
    return { id: t.id, mrName: c.name, mrSeries: series.label, label: t.label };
  });
  const enName = await page.evaluate((ch) => { const J = RUNNER.pack().json; for (const s of J.syllabus) for (const c of s.chapters) if (c.id === ch) return c.name.en; return null; }, made.id.split(":")[2]);
  const read = () => page.evaluate((id) => { const b = document.querySelector(`[data-pf-task="${id}"]`); if (!b) return null; const li = b.closest(".pf-task"); return { label: li.querySelector(".pf-task-label").textContent, why: (li.querySelector(".pf-task-why") || {}).textContent || "" }; }, made.id);
  await settle();
  const mr1 = await read();
  check(mr1 && DEVA_RE.test(mr1.label) && !/[A-Za-z]/.test(mr1.label) && mr1.label.includes(made.mrName), "fix 2: msse-7 mr: the kept line is Marathi", mr1);
  await page.evaluate(() => I18N.set("en"));
  await ready(page); await settle();
  const en1 = await read();
  check(en1 && !DEVA_RE.test(en1.label) && en1.label.includes(enName) && /^5-question .+ set: .+, medium$/.test(en1.label), `fix 2: msse-7: after switching to English the line is English ("${enName}")`, en1);
  check(en1 && !DEVA_RE.test(en1.why) && en1.why.includes(enName), "fix 2: msse-7: and its reason names the chapter in English", en1);
  await page.reload({ waitUntil: "load" });
  await ready(page); await settle();
  const en2 = await read();
  check(en2 && !DEVA_RE.test(en2.label + en2.why) && en2.label.includes(enName), "fix 2: msse-7: after a reload in English the line and reason stay English", en2);
  await page.evaluate(() => I18N.set("mr"));
  await ready(page); await settle();
  const mr2 = await read();
  check(mr2 && DEVA_RE.test(mr2.label) && !/[A-Za-z]/.test(mr2.label) && !mr2.label.includes(enName) && !mr2.why.includes(enName), "fix 2: msse-7: switching back to Marathi makes the line and reason Marathi again", mr2);
  await page.close();
}

// ── Fix 3 ──
async function reportChecks(browser, base, errors) {
  for (const lang of ["mr", "en"]) {
    const page = await openPack(browser, base, "msse-7", lang, { width: 360, height: 640, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }, errors);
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
    await settle(200);
    const r = await page.evaluate(() => {
      const d = document.getElementById("reportDialog"), b = document.getElementById("reportCancel"), st = document.getElementById("reportStatus");
      const dr = d.getBoundingClientRect(), br = b.getBoundingClientRect(), sr = st.getBoundingClientRect();
      return { ih: innerHeight, iw: innerWidth, d: [Math.round(dr.top), Math.round(dr.bottom)], b: [Math.round(br.top), Math.round(br.bottom), Math.round(br.left), Math.round(br.right)],
        status: [Math.round(sr.top), Math.round(sr.bottom)], text: b.textContent, ok: st.classList.contains("is-ok"), focus: document.activeElement === b,
        scrolled: d.scrollTop, comment: document.querySelector(".report-comment").hidden, privacy: document.getElementById("reportPrivacy").hidden };
    });
    info(`report sent at 360x640 (${lang}): ` + JSON.stringify(r));
    check(r.ok && r.text === (lang === "mr" ? "बंद करा" : "Close") && r.focus, `fix 3: msse-7 ${lang} 360x640: the report is sent and Close has focus`, r);
    check(r.b[0] >= 0 && r.b[1] <= r.ih && r.b[0] >= r.d[0] && r.b[1] <= r.d[1] && r.b[2] >= 0 && r.b[3] <= r.iw, `fix 3: msse-7 ${lang} 360x640: Close is fully on screen inside the dialog`, r);
    check(r.scrolled === 0 && r.status[0] >= r.d[0], `fix 3: msse-7 ${lang} 360x640: with no scrolling, and the thanks above it is visible too`, r);
    check(r.comment && r.privacy, `fix 3: msse-7 ${lang}: the comment box and privacy line fold away once sent`, r);
    // The next open is the full form again.
    await page.keyboard.press("Escape");
    const again = await page.evaluate(() => { document.querySelector("#pfFeedback .report-link").click(); const r = { comment: document.querySelector(".report-comment").hidden, privacy: document.getElementById("reportPrivacy").hidden, send: document.getElementById("reportSend").hidden }; REPORT.close(); return r; });
    check(!again.comment && !again.privacy && !again.send, `fix 3: msse-7 ${lang}: opening the dialog again shows the comment box, privacy line and Send`, again);
    await page.close();
  }
}

// ── Round 3 ──
const PHONE = { width: 360, height: 640, isMobile: true, hasTouch: true, deviceScaleFactor: 1 };
async function round3Checks(browser, base, errors) {
  for (const lang of ["en", "mr"]) {
    const page = await openPack(browser, base, "msse-7", lang, PHONE, errors);
    // The pattern line ends at the checked date; no precautionary line, no official-shares note.
    const ws = await page.evaluate(() => ({ src: [...document.querySelectorAll("#ehPatternBody .eh-source")].map(e => e.textContent), all: document.getElementById("examHome").textContent }));
    info(`round 3 msse-7 ${lang} pattern source: ` + JSON.stringify(ws.src));
    const dateEnd = lang === "en" ? /checked 2026-12-06\.$/ : /तपासले: ६ डिसेंबर, २०२६\.$/;
    check(ws.src.length > 0 && ws.src.every(s => dateEnd.test(s.trim())) && !/official notice|अधिकृत सूचने|conducting body describes|सांगितल्याप्रमाणे/.test(ws.all),
      `round 3: msse-7 ${lang}: the pattern line ends at the checked date, with no "confirm with the official notice" or official-shares line`, ws.src);

    // L2: the leave confirm is in the page's language.
    await page.click("[data-pf-auto]");
    await page.waitForSelector("#pfOptions .option", { visible: true, timeout: 30000 });
    await page.click("#pfOptions .option");
    await page.click("#pfSubmit");
    await settle(200);
    const said = [];
    const onDialog = (d) => { said.push(d.message()); d.dismiss().catch(() => {}); };
    page.on("dialog", onDialog);
    await page.evaluate(() => document.getElementById("pfBack").click());
    await settle(400);
    page.off("dialog", onDialog);
    const want = lang === "mr" ? "हा संच सोडून मागे जायचे? तो नोंदवला जाणार नाही." : "Leave this set and go back? It won't be recorded.";
    check(said.length === 1 && said[0] === want, `round 3 (L2): msse-7 ${lang}: leaving a started set asks "${want}"`, said);
    const still = await page.evaluate(() => !document.getElementById("pfQuiz").hidden);
    check(still, `round 3 (L2): msse-7 ${lang}: Cancel keeps the set open`, still);

    // L1: Settings' account line at 360: "जन्मवर्ष" and the year on the same line.
    await page.evaluate(() => { const b = document.getElementById("pfBack"); window.confirm = () => true; b.click(); });
    await settle(300);
    await page.evaluate(() => document.getElementById("settingsBtn").click());
    await page.waitForFunction(() => document.getElementById("settingsDialog").open && document.getElementById("acctMeta").textContent, { timeout: 10000 }).catch(() => null);
    await settle(400);
    const m = await page.evaluate((lang) => {
      const el = document.getElementById("acctMeta"), text = el.textContent;
      const word = lang === "mr" ? "जन्मवर्ष" : "born";
      const node = [...el.childNodes].find(n => n.nodeType === 3 && n.textContent.includes(word));
      if (!node) return { text, found: false };
      const i = node.textContent.indexOf(word), yr = /[0-9०-९]{4}/.exec(node.textContent.slice(i));
      const rect = (a, b) => { const r = document.createRange(); r.setStart(node, a); r.setEnd(node, b); const rs = r.getClientRects(); return [Math.round(rs[0].top), Math.round(rs[rs.length - 1].top)]; };
      const lineH = parseFloat(getComputedStyle(el).lineHeight) || 20;
      return { text, found: true, word: rect(i, i + word.length), year: yr ? rect(i + yr.index, i + yr.index + 4) : null, lines: Math.round(el.getBoundingClientRect().height / lineH), sep: node.textContent.charAt(i + word.length) };
    }, lang);
    info(`round 3 Settings account line (${lang}, 360): ` + JSON.stringify(m));
    if (lang === "mr") check(m.found && m.year && m.word[0] === m.year[0] && m.sep === " ", "round 3 (L1): msse-7 mr 360: \"जन्मवर्ष\" and the birth year stay on one line (no-break space)", m);
    else check(m.found && m.year && m.word[0] === m.year[0], "round 3 (L1): msse-7 en 360: \"born\" and the year on one line", m);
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
    await difficultyChecks(browser, base, errors);
    await manualChecks(browser, base, errors);
    await languageChecks(browser, base, errors);
    await reportChecks(browser, base, errors);
    await round3Checks(browser, base, errors);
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
