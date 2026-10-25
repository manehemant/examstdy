#!/usr/bin/env node
/*
 * Real upgrade 2A (0a2c9a7, as live) -> 2B (working tree), both built with each
 * version's render.yaml, served on one origin with the service worker installed.
 *   node tests/phase2b-upgrade-test.js
 * 1) Use the 2A app: R, W, Math sets (scores), weak spots on writing and math
 *    questions that 2B rewords/renames, seen lists. Deploy 2B, follow the banner.
 * 2) Stale page: a 2A tab stays open while 2B (data format 2) is served.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn, execSync } = require("child_process");
const L = require("./lib");
const { check, info, sleep } = L;

const ROOT = path.resolve(__dirname, "..");
const OLD_REF = process.env.OLD_REF || "0a2c9a7";
const PORT = 5640;
const BASE = `http://127.0.0.1:${PORT}/`;
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-2b-upgrade-"));
const SITE = path.join(WORK, "site");

function renderBuild(dir) {
  const y = fs.readFileSync(path.join(dir, "render.yaml"), "utf8");
  const cmd = /buildCommand: >-\n([\s\S]*?)\n    staticPublishPath/.exec(y)[1].split("\n").map(s => s.trim()).join(" ");
  execSync(cmd, { cwd: dir, shell: "/bin/bash" });
  return path.join(dir, "public");
}
fs.mkdirSync(path.join(WORK, "old")); fs.mkdirSync(path.join(WORK, "new")); fs.mkdirSync(SITE);
execSync(`git -C "${ROOT}" archive ${OLD_REF} | tar -x -C "${WORK}/old"`);
execSync(`rsync -a --exclude tests --exclude .git --exclude .claude "${ROOT}/" "${WORK}/new/"`);
const OLD_PUB = renderBuild(path.join(WORK, "old"));
const NEW_PUB = renderBuild(path.join(WORK, "new"));
// touch: python's http.server answers 304 when Last-Modified is the same second
const deploy = (pub) => execSync(`rsync -a --checksum --delete "${pub}/" "${SITE}/" && find "${SITE}" -type f -exec touch {} +`);
const renames = JSON.parse(fs.readFileSync(path.join(NEW_PUB, "data/legacy/renames.json"))).ids;
// Since data release 4 (2026-10 content audit) weak spots and seen entries on removed questions are dropped.
const retired = new Set(JSON.parse(fs.readFileSync(path.join(NEW_PUB, "data/legacy/retired-v4.json"))).ids);
const oldVersion = /SHELL_VERSION = "([^"]*)"/.exec(fs.readFileSync(path.join(OLD_PUB, "sw.js"), "utf8"))[1];
info("old SHELL_VERSION " + oldVersion + " (live: " + (process.env.LIVE_VERSION || "?") + ")");

let server;
async function startServer() {
  server = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1"], { cwd: SITE, stdio: "ignore" });
  for (let i = 0; i < 50; i++) { try { await fetch(BASE); return; } catch (_) { await sleep(100); } }
}
const newData = {};
for (const s of ["reading", "writing", "math"]) {
  const raw = JSON.parse(fs.readFileSync(path.join(NEW_PUB, "data", "v4", s + ".json")));
  newData[s] = new Map(raw.questions.map(r => [r.id, { t: r.t, p: r.p !== undefined ? raw.passages[r.p] : "", q: raw.strings[r.q], o: r.o ? r.o.map(i => raw.strings[i]) : null, c: r.c }]));
}

// Drives the 2A app: one Reading, Writing and Math set; then a forced Writing and Math set of
// questions that 2B renames, all answered wrong.
async function use2A(page) {
  await page.goto(BASE, { waitUntil: "networkidle0" });
  if (!(await page.$eval("#onboarding", e => e.hidden))) await page.click("#onboardSkip");
  await page.waitForFunction(() => navigator.serviceWorker.controller, { timeout: 20000 });
  for (const [s, right] of [["reading", 7], ["writing", 4], ["math", 9]]) {
    await page.click(`.section-card[data-section=${s}]`);
    await L.waitScreen(page, "quiz", 60000);
    for (let i = 0; i < 10; i++) { await L.answer(page, i < right); await L.next(page); }
    await L.waitScreen(page, "results");
    await page.click("#menuBtn");
  }
  const forced = {};
  for (const s of ["writing", "math"]) {
    const ids = Object.keys(renames).filter(k => k[0] === s[0]).filter(k => !newData[s].has(k));
    await page.click(`.section-card[data-section=${s}]`);
    await L.waitScreen(page, "quiz");
    forced[s] = await page.evaluate((ids) => {
      // a few from different topics
      const byT = {};
      for (const id of ids) { const q = sectionData[currentQuestions[0]._section].byId.get(id); if (q && !byT[q._topic]) byT[q._topic] = q; }
      const qs = Object.values(byT).slice(0, 5);
      currentQuestions = qs.map(q => ({ ...q }));
      qStates = currentQuestions.map(q => ({ selected: null, struck: q.options.map(() => false), flagged: false, answer: null }));
      qs.forEach(q => seenIds[q._section].add(q._id)); saveSeen();
      currentIndex = 0; renderQuestion();
      return qs.map(q => ({ id: q._id, topic: q._topic, q: q.question, key: q.options[q.correct] }));
    }, ids);
    for (let i = 0; i < forced[s].length; i++) { await L.answer(page, false); await L.next(page); }
    await L.waitScreen(page, "results");
    await page.click("#menuBtn");
  }
  return forced;
}

(async () => {
  deploy(OLD_PUB);
  await startServer();

  // ── 1) Upgrade ──
  if (!process.env.ONLY_STALE) {
    const { browser } = await L.launch();
    const page = await browser.newPage();
    const log = L.instrument(page);
    const forced = await use2A(page);
    const before = await page.evaluate(async () => ({
      schema: localStorage.getItem("sat-prep-schema"),
      scores: JSON.parse(localStorage.getItem("sat-prep-scores")),
      mistakes: JSON.parse(localStorage.getItem("sat-prep-mistakes")),
      seen: JSON.parse(localStorage.getItem("sat-prep-seen")),
      caches: (await caches.keys()).join(","),
      practice: localStorage.getItem("sat-prep-practice"),
    }));
    info("2A state: schema " + before.schema + " scores " + JSON.stringify(before.scores) + " caches " + before.caches);
    const oldIds = Object.values(before.mistakes).flat().map(x => x.id);
    check(forced.writing.length >= 4 && forced.math.length >= 4, "2A stored weak spots on writing and math questions that 2B renames", { w: forced.writing.length, m: forced.math.length });

    deploy(NEW_PUB);
    await page.reload({ waitUntil: "networkidle0" });
    await page.waitForFunction(() => !document.getElementById("updateBanner").hidden, { timeout: 30000 }).catch(() => {});
    check(await page.evaluate(() => !document.getElementById("updateBanner").hidden && !document.querySelector('[data-section="rw"]')), "2A page shows the update banner");
    log.requests.length = 0;
    const nav = page.waitForNavigation({ timeout: 20000 }).catch(() => null);
    await page.click("#updateReload");
    await nav;
    await sleep(3500);
    const after = await page.evaluate(async () => ({
      newApp: !!document.querySelector('[data-section="rw"]'),
      schema: localStorage.getItem("sat-prep-schema"),
      scores: JSON.parse(localStorage.getItem("sat-prep-scores")),
      mistakes: JSON.parse(localStorage.getItem("sat-prep-mistakes")),
      seen: JSON.parse(localStorage.getItem("sat-prep-seen")),
      caches: await Promise.all((await caches.keys()).map(async k => k + "[" + (await (await caches.open(k)).keys()).map(r => new URL(r.url).pathname).filter(p => /data|spr/.test(p)).join(",") + "]")),
      bank: [...document.querySelectorAll(".mb-topic")].map(b => b.dataset.bankTopic + ":" + b.querySelector(".mb-topic-count").textContent),
    }));
    check(after.newApp, "Reload brings up 2B");
    check(after.schema === "6", "schema 3 -> 6 (data release 4 is the working tree)", after.schema);
    const dataReqs = log.requests.filter(u => u.includes("/data/")).map(u => u.replace(BASE, ""));
    check(dataReqs.filter(u => u.includes("renames")).length === 1, "renames.json fetched once", dataReqs);
    info("caches after: " + after.caches.join(" "));
    check(after.caches.some(c => c.includes("shell-") && c.includes("spr.js")), "new shell cache contains spr.js");
    const newIds = Object.values(after.mistakes).flat().map(x => x.id);
    const expectIds = oldIds.map(id => renames[id] || id).filter(id => !retired.has(id));
    check(JSON.stringify(newIds.slice().sort()) === JSON.stringify(expectIds.slice().sort()), "every weak spot mapped through renames, none lost but those on retired questions", { before: oldIds.length, after: newIds.length, retired: oldIds.length - expectIds.length });
    check(Object.values(after.mistakes).flat().every(x => x.timesMissed >= 1), "counters kept");
    const seenOld = [...before.seen.reading, ...before.seen.writing, ...before.seen.math];
    const seenNew = [...after.seen.reading, ...after.seen.writing, ...after.seen.math];
    check(JSON.stringify(seenNew) === JSON.stringify(seenOld.map(id => renames[id] || id).filter(id => !retired.has(id))), "seen lists mapped in place (retired IDs left out)");
    check(JSON.stringify(after.scores) === JSON.stringify(before.scores), "score history kept as is (reading/writing/math keys)");
    // Writing weak spot opens the reworded question (same question as 2A)
    const w = forced.writing[0];
    const wNew = newData.writing.get(renames[w.id]);
    await page.click(`.mb-topic[data-bank-topic="${w.topic}"]`);
    await L.waitScreen(page, "quiz", 30000);
    const shown = await page.evaluate((id) => { const q = currentQuestions.find(x => x._id === id); return q ? { p: q.passage || "", q: q.question, key: q.options[q.correct], bank: q._fromBank } : null; }, renames[w.id]);
    const sameQ = shown && (shown.key === w.key || (shown.p.includes("______") && shown.p.replace("______", shown.key) === w.key) || w.q.includes(shown.p.replace("______", "___")));
    check(!!shown && shown.bank && sameQ, "writing weak spot opens the reworded 2B question (same keyed answer)", { old: w.q.slice(0, 80) + " / " + w.key, now: shown && (shown.p.slice(0, 80) + " / " + shown.key) });
    info("reworded: OLD " + JSON.stringify(w.q.slice(0, 90)) + " -> NEW " + JSON.stringify((wNew.p || wNew.q).slice(0, 90)));
    page._dialogAction = "accept";
    await page.click("#backBtn"); await L.waitScreen(page, "landing");
    // Chart: one R&W line = best of the day's reading and writing sets; Math line
    // Phase 4: the series colour comes from the theme, so a point's series is its class (chart-rw / chart-math).
    const ch = await page.evaluate(() => ({ dots: [...document.querySelectorAll("#progressSvg circle")].map(c => ({ fill: c.classList.contains("chart-rw") ? "rw" : c.classList.contains("chart-math") ? "math" : null, cy: +c.getAttribute("cy") })), legend: [...document.querySelectorAll(".chart-legend .legend-item")].map(e => e.textContent.trim()) }));
    const today = Object.keys(before.scores).sort().pop();
    const rwBest = Math.max(...before.scores[today].reading, ...before.scores[today].writing);
    const mBest = Math.max(...before.scores[today].math);
    const yFor = (f) => +(12 + 160 * (1 - (Math.round(120 + f * 600) - 120) / 600)).toFixed(1);
    const rwDot = ch.dots.filter(d => d.fill === "rw").map(d => d.cy), mDot = ch.dots.filter(d => d.fill === "math").map(d => d.cy);
    check(rwDot.length === 1 && Math.abs(rwDot[0] - yFor(rwBest)) < 0.2 && mDot.length === 1 && Math.abs(mDot[0] - yFor(mBest)) < 0.2, "chart: one R&W point at the best of reading/writing, one Math point", { rwDot, want: yFor(rwBest), mDot, wantM: yFor(mBest), legend: ch.legend });
    // Second reload: no second migration
    log.requests.length = 0;
    await page.reload({ waitUntil: "networkidle0" }); await sleep(2500);
    check(log.requests.filter(u => u.includes("renames")).length === 0, "renames.json not fetched again");
    check(log.errors.length === 0, "no page errors through the upgrade", log.errors);
    await L.shot(page, "p2b-upgrade-landing");
    await browser.close();
  }

  // ── 2) Stale 2A page while 2B is served ──
  {
    deploy(OLD_PUB);
    const { browser } = await L.launch();
    const page = await browser.newPage();
    const log = L.instrument(page);
    await page.goto(BASE, { waitUntil: "networkidle0" });
    await page.click("#onboardSkip");
    await page.waitForFunction(() => navigator.serviceWorker.controller, { timeout: 20000 });
    await page.click(".section-card[data-section=math]"); await L.waitScreen(page, "quiz");
    await L.answer(page, false); await L.next(page);
    page._dialogAction = "accept";
    await page.click("#backBtn"); await L.waitScreen(page, "landing");
    deploy(NEW_PUB);
    // the 2A tab notices the new deploy only on navigation / update(); simulate the 30-min check
    await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); await r.update(); });
    await page.waitForFunction(() => !document.getElementById("updateBanner").hidden, { timeout: 30000 }).catch(() => {});
    const bannerOn = await page.evaluate(() => !document.getElementById("updateBanner").hidden);
    info("stale 2A tab: banner shown = " + bannerOn);
    // a) previously opened section still works from the old cache
    await page.click(".section-card[data-section=math]"); await L.waitScreen(page, "quiz", 10000).catch(() => {});
    check((await L.screen(page)).join() === "quiz", "stale 2A tab: Math (cached) still works");
    await page.click("#backBtn").catch(() => {}); await L.waitScreen(page, "landing").catch(() => {});
    // b) never-opened section: the server now has format-2 files
    await page.click(".section-card[data-section=writing]");
    await page.waitForFunction(() => !document.getElementById("loadingError").hidden || !document.getElementById("quiz").hidden, { timeout: 15000 }).catch(() => {});
    const st = await page.evaluate(() => ({ screen: ["landing", "loading", "quiz"].filter(i => !document.getElementById(i).hidden).join(), err: document.getElementById("loadingError").textContent, retry: !document.getElementById("loadingRetry").hidden, banner: !document.getElementById("updateBanner").hidden }));
    info("stale 2A tab opening Writing (format-2 data served): " + JSON.stringify(st) + " console: " + log.console.join(" | ").slice(0, 300));
    check(st.screen === "loading" && st.err && st.retry, "stale 2A tab: not silent — opening a new-format section shows an error with Try again", st);
    // Known limitation, not fixable from a later deploy: 2A's page has one load
    // error text for every failure ("Couldn't load… check your connection"), and
    // since Phase 3 the data lives under data/v<release>/, so the 2A page gets a
    // 404 for data/writing.json. (On Render the 2A-era files keep being served, so
    // a real stale 2A tab keeps working.) What the new deploy can do is offer the
    // update banner, which the 2A tab shows on the menu.
    info("stale 2A tab error text (2A's only load error message): " + st.err);
    check(bannerOn, "stale 2A tab: the update banner offers the reload", { bannerOn });
    check(st.banner === false, "(note) banner visibility while on the loading-error screen: " + st.banner);
    await L.shot(page, "p2b-stale-2a-writing-error", false);
    await page.click("#loadingRetry");
    await sleep(1500);
    info("after Try again: " + await page.$eval("#loadingError", e => e.textContent));
    // c) another tab takes the update: the stale tab is now controlled by the 2B worker
    const p2 = await browser.newPage();
    await p2.goto(BASE, { waitUntil: "networkidle0" });
    await p2.waitForFunction(() => !document.getElementById("updateBanner").hidden, { timeout: 30000 }).catch(() => {});
    const nav = p2.waitForNavigation({ timeout: 20000 }).catch(() => null);
    await p2.click("#updateReload").catch(() => {}); await nav; await sleep(2500);
    info("tab 2 now on 2B: " + await p2.evaluate(() => !!document.querySelector('[data-section="rw"]')));
    await page.bringToFront();
    await page.click("#loadingBack").catch(() => {});
    // stale tab, Math already in memory: still works; mistakes it records use 2A IDs
    await page.click(".section-card[data-section=math]"); await L.waitScreen(page, "quiz", 10000).catch(() => {});
    const staleId = await page.evaluate(() => currentQuestions[currentIndex]._id);
    await L.answer(page, false);
    const renamedStale = await page.evaluate(() => Object.keys(sectionData.math.byId ? {} : {}));
    void renamedStale;
    const m2 = await p2.evaluate(() => Object.values(JSON.parse(localStorage.getItem("sat-prep-mistakes"))).flat().map(x => x.id));
    info(`stale tab recorded mistake ${staleId} (${renames[staleId] ? "a 2A ID that 2B renamed -> would be pruned" : "ID still valid in 2B"}); storage now has ${m2.length} weak spots`);
    check(log.errors.length === 0, "no uncaught errors in the stale tab", log.errors);
    await browser.close();
  }
  server.kill();
  process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); if (server) server.kill(); process.exit(1); });
