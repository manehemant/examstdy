#!/usr/bin/env node
/*
 * Upgrade from a real Phase 1 install (c1f9dd7, as live on Render) to the working tree.
 *   node tests/upgrade-test.js
 * Builds both versions with the render.yaml buildCommand into a scratch dir, serves the
 * OLD public/ with the service worker installed, uses the old app (sets, mistakes incl.
 * IDs that Phase 2A renames, seen lists, an older history day), then swaps in the NEW
 * public/ on the same origin and follows the update path.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn, execSync } = require("child_process");
const L = require("./lib");
const { check, info, sleep } = L;

const ROOT = path.resolve(__dirname, "..");
const OLD_REF = process.env.OLD_REF || "c1f9dd7";
const PORT = 5620;
const BASE = `http://127.0.0.1:${PORT}/`;
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-upgrade-"));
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
// Fresh mtimes on every deploy: both builds run within the same second, and
// python's http.server answers 304 to the browser's update check when the
// new sw.js has the same Last-Modified second as the old one (the banner
// check failed intermittently because of that, not because of the app).
const deploy = (pub) => execSync(`rsync -a --checksum --delete "${pub}/" "${SITE}/" && find "${SITE}" -type f -exec touch {} +`);
const renames = JSON.parse(fs.readFileSync(path.join(NEW_PUB, "data/legacy/renames.json"))).ids;
// Data release 4 (2026-10): weak spots on removed questions are dropped by the schema-6 migration.
const retired = new Set(JSON.parse(fs.readFileSync(path.join(NEW_PUB, "data/legacy/retired-v4.json"))).ids);
// IDs Phase 2A renamed (float noise); later renames (Phase 2B) map them on further.
const renames2A = JSON.parse(execSync(`git -C "${ROOT}" show 0a2c9a7:data/legacy/renames.json`).toString()).ids;

let server;
async function startServer() {
  server = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1"], { cwd: SITE, stdio: "ignore" });
  for (let i = 0; i < 50; i++) { try { await fetch(BASE); return; } catch (_) { await sleep(100); } }
}

async function phase1Usage(page) {
  await page.goto(BASE, { waitUntil: "networkidle0" });
  if (!(await page.$eval("#onboarding", e => e.hidden))) await page.click("#onboardSkip");
  await page.waitForFunction(() => navigator.serviceWorker.controller, { timeout: 20000 });
  // Reading set 6/10
  await page.click(".section-card[data-section=reading]");
  await L.waitScreen(page, "quiz");
  for (let i = 0; i < 10; i++) { await L.answer(page, i % 5 < 3); await L.next(page); }
  await L.waitScreen(page, "results");
  await page.click("#menuBtn");
  // Math set where the old app shows questions Phase 2A renames; answer them all wrong
  await page.click(".section-card[data-section=math]");
  await L.waitScreen(page, "quiz");
  // Only IDs whose rename still resolves: 2026-10 removed exact duplicate copies,
  // and a rename whose question was removed is dropped from renames.json.
  const oldIds = Object.keys(renames2A).filter(k => k[0] === "m" && renames[k]);
  const used = await page.evaluate((ids) => {
    const qs = ids.map(id => sectionData.math.byId.get(id)).filter(Boolean).slice(0, 10);
    currentQuestions = qs.map(q => ({ ...q }));
    qs.forEach(q => seenIds.math.add(q._id)); saveSeen();
    currentIndex = 0; renderQuestion();
    return qs.map(q => ({ id: q._id, topic: q._topic, q: q.question, opts: q.options }));
  }, oldIds);
  for (let i = 0; i < used.length; i++) { await L.answer(page, false); await L.next(page); }
  await L.waitScreen(page, "results");
  await page.click("#menuBtn");
  // An older day in Phase 1 format (scaled PSAT 8/9 scores)
  await page.evaluate(() => {
    const h = JSON.parse(localStorage.getItem("sat-prep-history"));
    h["2026-09-28"] = { reading: [480, 600], writing: [540], math: [720] };
    localStorage.setItem("sat-prep-history", JSON.stringify(h));
  });
  return used;
}

(async () => {
  deploy(OLD_PUB);
  await startServer();
  const { browser } = await L.launch();
  let page = await browser.newPage();
  let log = L.instrument(page);

  // ── Phase 1 usage ──
  const used = await phase1Usage(page);
  const before = await page.evaluate(() => ({
    schema: localStorage.getItem("sat-prep-schema"),
    history: JSON.parse(localStorage.getItem("sat-prep-history")),
    mistakes: JSON.parse(localStorage.getItem("sat-prep-mistakes")),
    seen: JSON.parse(localStorage.getItem("sat-prep-seen")),
    caches: null,
  }));
  before.caches = await page.evaluate(async () => (await caches.keys()).join(","));
  info("Phase 1 state: schema " + before.schema + ", history " + JSON.stringify(before.history) + ", caches " + before.caches);
  const oldMistakeIds = Object.values(before.mistakes).flat().map(x => x.id);
  check(used.length === 10 && used.every(u => oldMistakeIds.includes(u.id)), "Phase 1 app stored 10 mistakes with IDs that Phase 2A renames");
  check(used.some(u => /\d\.\d{7,}/.test(u.opts.join(" "))), "those old questions really show float noise in Phase 1", used.map(u => u.opts.join("|")).slice(0, 2));

  // ── Deploy Phase 2A on the same origin ──
  deploy(NEW_PUB);
  log.requests.length = 0;
  await page.reload({ waitUntil: "networkidle0" }); // navigation re-checks sw.js
  await page.waitForFunction(() => !document.getElementById("updateBanner").hidden, { timeout: 30000 }).catch(() => {});
  const banner = await page.evaluate(() => ({ shown: !document.getElementById("updateBanner").hidden, oldApp: !document.getElementById("navToggle") }));
  check(banner.shown && banner.oldApp, "old (Phase 1) page shows the update banner for the new deploy", banner);
  await L.shot(page, "upgrade-phase1-banner", false);
  log.requests.length = 0; log.responses.length = 0;
  const nav = page.waitForNavigation({ timeout: 20000 }).catch(() => null);
  await page.click("#updateReload");
  await nav;
  await sleep(3500); // migration timer 1.5 s
  const after = await page.evaluate(async () => ({
    newApp: !!document.getElementById("navToggle"),
    schema: localStorage.getItem("sat-prep-schema"),
    history: localStorage.getItem("sat-prep-history"),
    scores: JSON.parse(localStorage.getItem("sat-prep-scores")),
    mistakes: JSON.parse(localStorage.getItem("sat-prep-mistakes")),
    seen: JSON.parse(localStorage.getItem("sat-prep-seen")),
    caches: await Promise.all((await caches.keys()).map(async k => k + "[" + (await (await caches.open(k)).keys()).map(r => new URL(r.url).pathname).filter(p => p.includes("data")).join(",") + "]")),
    bank: [...document.querySelectorAll(".mb-topic")].map(b => b.dataset.bankTopic + ":" + b.querySelector(".mb-topic-count").textContent),
  }));
  check(after.newApp, "Reload brings up the Phase 2A app");
  check(after.schema === "6", "schema 2 -> 6 (data release 4 is the working tree)", after.schema);
  const dataReqs = log.requests.filter(u => u.includes("/data/")).map(u => u.replace(BASE, ""));
  check(dataReqs.filter(u => u.includes("renames")).length === 1 && !dataReqs.some(u => /legacy\/(reading|writing|math)/.test(u)), "renames.json fetched once, no legacy index maps", dataReqs);
  const newIds = Object.values(after.mistakes).flat().map(x => x.id);
  check(used.every(u => newIds.includes(renames[u.id]) && !newIds.includes(u.id)), "weak spots: renamed IDs mapped to the fixed questions");
  check(oldMistakeIds.filter(id => !renames[id] && !retired.has(id)).every(id => newIds.includes(id)), "weak spots: other IDs kept (except retired ones)");
  const liveCount = oldMistakeIds.filter(id => !retired.has(renames[id] || id)).length;
  check(newIds.length === liveCount, "no weak spot lost or duplicated (only those on retired questions dropped)", { before: oldMistakeIds.length, live: liveCount, after: newIds.length });
  const seenMath = after.seen.math;
  check(used.every(u => seenMath.includes(renames[u.id]) && !seenMath.includes(u.id)), "seen list: renamed IDs mapped");
  check(after.history === null, "old sat-prep-history removed");
  const exp = {};
  for (const [day, rec] of Object.entries(before.history)) for (const s of ["reading", "writing", "math"]) for (const v of rec[s] || []) { (exp[day] = exp[day] || { reading: [], writing: [], math: [] })[s].push(Math.round((v - 120) / 600 * 10000) / 10000); }
  check(JSON.stringify(after.scores) === JSON.stringify(exp), "history converted to fractions exactly", { exp, got: after.scores });
  info("caches after upgrade: " + after.caches.join(" "));
  check(after.caches.some(c => c.startsWith("satprep-data-05df") || (c.includes("data-") && c.includes("math.json"))) && !after.caches.some(c => c.includes("data-e4e1378fe390")), "old data cache replaced; math.json re-cached under the new data version");
  info("bank after upgrade: " + after.bank.join(" | "));
  await L.shot(page, "upgrade-phase2-landing");

  // Chart for each test choice: axis + dot heights match the stored best fraction per day.
  // Phase 2B: one Reading and Writing line (best of the old reading and writing sets) and Math.
  const best = {};
  for (const [d, r] of Object.entries(after.scores)) {
    const rw = [...(r.rw || []), ...r.reading, ...r.writing];
    if (rw.length) (best[d] = best[d] || {}).rw = Math.max(...rw);
    if (r.math.length) (best[d] = best[d] || {}).math = Math.max(...r.math);
  }
  for (const [test, min, max] of [["psat89", 120, 720], ["psat", 160, 760], ["sat", 200, 800]]) {
    await page.evaluate((test) => { const p = JSON.parse(localStorage.getItem("sat-prep-profile") || "{}"); p.test = test; p.onboarded = true; localStorage.setItem("sat-prep-profile", JSON.stringify(p)); renderProgressChart(); renderTestLabels(); }, test);
    const ch = await page.evaluate(() => ({
      axis: [...document.querySelectorAll("#progressSvg text")].map(t => t.textContent).filter(t => !t.includes("/")),
      dots: [...document.querySelectorAll("#progressSvg circle")].map(c => ({ cy: +c.getAttribute("cy"), fill: c.getAttribute("fill") })),
      title: document.getElementById("chartTitle").textContent,
    }));
    const H = 200, padT = 12, padB = 28;
    const yFor = (v) => padT + (H - padT - padB) * (1 - (v - min) / (max - min));
    const want = []; for (const d of Object.keys(best).sort()) for (const s of ["rw", "math"]) if (best[d][s] !== undefined) want.push(+yFor(Math.round(min + best[d][s] * (max - min))).toFixed(1));
    const got = ch.dots.map(d => d.cy);
    check(ch.axis[0] === String(min + (max - min) / 5) && ch.axis[ch.axis.length - 1] === String(max), `${test}: chart axis ${min}–${max}`, ch.axis);
    check(JSON.stringify(got.slice().sort()) === JSON.stringify(want.slice().sort()), `${test}: dot heights match best fraction per day on this scale`, { want, got });
    info(`${test}: ${ch.title}`);
  }
  // Weak-spot review shows the fixed (noise-free) question
  const topic = used[0].topic;
  await page.click(`.mb-topic[data-bank-topic="${topic}"]`);
  await L.waitScreen(page, "quiz", 20000);
  const rv = await page.evaluate(() => currentQuestions.filter(q => q._fromBank).map(q => ({ id: q._id, opts: q.options.join("|") })));
  const wantIds = used.filter(u => u.topic === topic).map(u => renames[u.id]);
  check(wantIds.every(id => rv.some(q => q.id === id)) && rv.every(q => !/\d\.\d{7,}/.test(q.opts)), "weak-spot review shows the fixed questions (no float noise)", { wantIds, rv });
  page._dialogAction = "accept";
  await page.click("#backBtn");
  // Reload: no second migration
  log.requests.length = 0;
  await page.reload({ waitUntil: "networkidle0" });
  await sleep(2500);
  check(log.requests.filter(u => u.includes("renames")).length === 0, "renames.json not fetched again");
  check(log.errors.length === 0, "no page errors through the upgrade", log.errors);
  await page.close();

  // ── Path B: banner dismissed, all tabs closed, come back later ──
  {
    const prof = path.join(WORK, "profB");
    deploy(OLD_PUB);
    const b2 = await L.launch({ userDataDir: prof });
    let p = await b2.browser.newPage();
    const usedB = await phase1Usage(p);
    deploy(NEW_PUB);
    await p.reload({ waitUntil: "networkidle0" });
    await p.waitForFunction(() => !document.getElementById("updateBanner").hidden, { timeout: 30000 }).catch(() => {});
    await p.click("#updateDismiss").catch(() => {});
    await p.close();
    await sleep(1500); // no clients left: the waiting worker activates on the next navigation
    p = await b2.browser.newPage();
    const lg = L.instrument(p);
    await p.goto(BASE, { waitUntil: "networkidle0" });
    let st = await p.evaluate(() => ({ newApp: !!document.getElementById("navToggle") }));
    if (!st.newApp) { await p.reload({ waitUntil: "networkidle0" }); st = await p.evaluate(() => ({ newApp: !!document.getElementById("navToggle"), second: true })); }
    await sleep(3000);
    const s2 = await p.evaluate(() => ({ schema: localStorage.getItem("sat-prep-schema"), hist: localStorage.getItem("sat-prep-history"), ids: Object.values(JSON.parse(localStorage.getItem("sat-prep-mistakes"))).flat().map(x => x.id) }));
    info("path B: " + JSON.stringify(st));
    check(st.newApp && s2.schema === "6" && s2.hist === null && usedB.every(u => s2.ids.includes(renames[u.id])), "dismiss + close + return: new app, migrated", { st, s2: { schema: s2.schema, hist: s2.hist } });
    check(lg.errors.length === 0, "no errors on path B", lg.errors);
    await b2.browser.close();
  }
  await browser.close();
  server.kill();
  process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); if (server) server.kill(); process.exit(1); });
