#!/usr/bin/env node
/*
 * Migration test: seeds localStorage with data in HEAD's (pre-Phase-1) format,
 * loads the new app and checks the weak-spot bank maps old positional IDs
 * ("math-1234") to the same questions via data/legacy/*.json, following
 * data/legacy/renames.json for questions whose text was fixed later (Phase 2A).
 * Also checks a Phase 1 (schema 2) user's renamed IDs in weak spots and seen lists.
 * Phase 2B: schema 4; renames.json also covers math choices rewritten in proper
 * notation and writing questions re-presented in the digital style (text with a
 * blank), so "the same question" is checked through those changes.
 *   node tests/migration-test.js
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { execFileSync } = require("child_process");
const L = require("./lib");
const { check, info, sleep, BASE } = L;

const ROOT = path.resolve(__dirname, "..");
// Last commit with the old bank.js (index-based IDs); legacy maps are checked against it.
const PRE_PHASE1 = "982887d";
const git = (p) => execFileSync("git", ["-C", ROOT, "show", PRE_PHASE1 + ":" + p], { maxBuffer: 200 * 1024 * 1024 }).toString("utf8");

function loadHead() {
  const headScript = git("script.js");
  const tm = /const TOPIC_MAP = (\{[\s\S]*?\n\});/.exec(headScript);
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(git("questions.js") + "\n" + git("bank.js") + "\n;this.QUESTIONS = QUESTIONS; this.TOPIC_MAP = " + tm[1] + ";", ctx);
  return ctx;
}

(async () => {
  const head = loadHead();
  const topicOf = (s, i) => head.QUESTIONS[s][i]._topic || head.TOPIC_MAP[s][i];
  const legacy = {};
  for (const s of ["reading", "writing", "math"]) legacy[s] = JSON.parse(fs.readFileSync(path.join(ROOT, "data/legacy", s + ".json"))).ids;
  const renames = JSON.parse(fs.readFileSync(path.join(ROOT, "data/legacy/renames.json"))).ids;
  const current = (id) => renames[id] || id;
  const denoise = (t) => String(t).replace(/\d+\.\d{7,}/g, m => String(Math.round(parseFloat(m) * 1e6) / 1e6));
  // First old position whose question was fixed (new ID via renames.json).
  const renamedPos = legacy.math.findIndex(id => renames[id]);
  info("renamed legacy position: math-" + renamedPos + " " + legacy.math[renamedPos] + " -> " + renames[legacy.math[renamedPos]]);

  // Old-format mistakes: hand-written + generated positions, plus one out-of-range ID.
  // 2026-10: retired templates and duplicate copies were removed from the bank, so
  // each generated position is moved to the nearest old position whose question
  // is still there (a removed one is dropped on its own; see reconcileMissing).
  const liveIds = new Set();
  for (const s of ["reading", "writing", "math"]) for (const r of JSON.parse(fs.readFileSync(path.join(ROOT, "data/v4", s + ".json"))).questions) liveIds.add(r.id);
  const live = (s, i) => {
    for (let d = 0; d < legacy[s].length; d++) for (const j of [i + d, i - d]) if (j >= 0 && j < legacy[s].length && liveIds.has(current(legacy[s][j]))) return [s, j];
    throw new Error("no live question near " + s + "-" + i);
  };
  // writing-0's sentence was corrected in 2026-10 ("The team won their" -> "The
  // players won their"), so it is no longer the HEAD question; writing-1 is.
  const picks = [["reading", 3], live("reading", 14000), live("reading", 25028), ["writing", 1], live("writing", 20000),
    ["math", 1], ["math", 40], live("math", 7924), ["math", 3000], ["math", renamedPos]];
  info("picks: " + picks.map(p => p.join("-")).join(", "));
  const oldMistakes = {};
  picks.forEach(([s, i], k) => {
    const t = topicOf(s, i);
    (oldMistakes[t] = oldMistakes[t] || []).push({ id: s + "-" + i, timesMissed: 1 + (k % 3), timesFixed: k % 2 });
  });
  oldMistakes["tone"] = (oldMistakes["tone"] || []).concat([{ id: "reading-999999", timesMissed: 1, timesFixed: 0 }]);
  const istToday = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
  const utcToday = new Date().toISOString().slice(0, 10);
  const seed = {
    "sat-prep-mistakes": JSON.stringify(oldMistakes),
    "sat-prep-history": JSON.stringify({ "2026-09-28": { reading: [480], writing: [540], math: [600] }, "2026-09-30": { reading: [520], writing: [], math: [660, 600] }, [utcToday]: { reading: [], writing: [600], math: [] } }),
    "sat-prep-study-time": JSON.stringify({ "2026-09-30": 2400, [istToday]: 4000 }),
  };
  info("seeded mistakes: " + seed["sat-prep-mistakes"]);

  const expected = {}; // new id -> {old, text}
  picks.forEach(([s, i]) => {
    const hq = head.QUESTIONS[s][i];
    expected[current(legacy[s][i])] = { old: s + "-" + i, q: denoise(hq.question), key: denoise(hq.options[hq.correct]), topic: topicOf(s, i) };
  });
  // The question shown is the HEAD question: same text (number noise fixed), or
  // re-presented (Phase 2B): math notation fixed, or a writing text with a blank
  // whose keyed choice gives back the HEAD answer / quoted sentence.
  const canon = (t) => String(t).replace(/−/g, "-").replace(/ \+ -/g, " - ").replace(/ - -/g, " + ")
    .replace(/ [+-] 0[a-z](?:²|\^\d+)?(?=[\s,)?]|$)/g, "").replace(/ [+-] 0(?=[\s,)?]|$)/g, "")
    .replace(/(^|[\s(=-])1(?=[a-z](?![a-z]))/g, "$1").replace(/\^1(?!\d)/g, "").replace(/\s+/g, "");
  function sameAsHead(e, hit) {
    if (hit.q === e.q) return true;
    if (canon(hit.q) === canon(e.q) && canon(hit.key) === canon(e.key)) return true;
    if (hit.passage && hit.passage.includes("______")) {
      return hit.passage.replace("______", hit.key) === e.key || (e.q.includes(hit.passage.replace("______", "___")) && hit.key === e.key);
    }
    return !!hit.passage && e.q.includes(hit.passage) && hit.key === e.key;
  }

  async function seeded(extraSeed = {}) {
    const { browser } = await L.launch();
    const page = await browser.newPage();
    const log = L.instrument(page);
    await page.goto(BASE + "missing-for-origin", { waitUntil: "domcontentloaded" }).catch(() => {});
    await page.evaluate((v) => { localStorage.clear(); for (const [k, x] of Object.entries(v)) localStorage.setItem(k, x); }, { ...seed, ...extraSeed });
    log.requests.length = 0; log.failed.length = 0; log.console.length = 0;
    return { browser, page, log };
  }

  // 1) Normal migration
  {
    const { browser, page, log } = await seeded();
    await page.goto(BASE, { waitUntil: "networkidle0" });
    check((await L.screen(page)).join() === "landing", "returning user skips onboarding");
    const bankBefore = await page.$$eval(".mb-topic", b => b.map(x => x.dataset.bankTopic + ":" + x.querySelector(".mb-topic-count").textContent));
    info("bank before migration settles: " + bankBefore.join(" | "));
    await sleep(2500);
    const st = await page.evaluate(() => ({ m: JSON.parse(localStorage.getItem("sat-prep-mistakes")), schema: localStorage.getItem("sat-prep-schema"), study: document.getElementById("studyTimerValue").textContent, dots: document.querySelectorAll("#progressSvg circle").length, xlabels: [...document.querySelectorAll("#progressSvg text")].map(t => t.textContent).filter(t => t.includes("/")) }));
    const dataReqs = log.requests.filter(u => u.includes("/data/")).map(u => u.replace(L.SITE, ""));
    check(st.schema === "6", "schema set to 6 (data release 4)", st.schema);
    check(JSON.stringify(dataReqs.sort()) === JSON.stringify(["data/legacy/math.json", "data/legacy/reading.json", "data/legacy/renames.json", "data/legacy/retired-v4.json", "data/legacy/writing.json"]), "only legacy maps + renames + retired list fetched for migration", dataReqs);
    const migrated = Object.entries(st.m).flatMap(([t, arr]) => arr.map(x => ({ ...x, topic: t })));
    check(migrated.length === picks.length, "all valid entries migrated, out-of-range dropped", migrated.length);
    for (const x of migrated) {
      const e = expected[x.id];
      if (!check(!!e && e.topic === x.topic, `migrated ${e ? e.old : "?"} -> ${x.id} (topic ${x.topic})`)) continue;
      const orig = oldMistakes[x.topic].find(o => o.id === e.old);
      check(orig.timesMissed === x.timesMissed && orig.timesFixed === x.timesFixed, `counters kept for ${e.old}`);
    }
    check(!st.m.tone || st.m.tone.length === (oldMistakes.tone.length - 1), "tone out-of-range entry dropped");
    info("study display with IST-keyed today=4000s: " + st.study + "; chart dots " + st.dots + " labels " + st.xlabels.join(","));
    await L.shot(page, "migration-landing");
    // Reload → migration does not run again
    log.requests.length = 0;
    await page.reload({ waitUntil: "networkidle0" });
    await sleep(2500);
    check(log.requests.filter(u => u.includes("/data/legacy")).length === 0, "migration runs only once (no legacy fetch after reload)");
    check(st.m[expected[current(legacy.math[renamedPos])].topic].some(x => x.id === current(legacy.math[renamedPos])), "old index of a fixed question maps to its new ID (legacy map + renames)");
    // Open each topic and verify the exact old questions are in the review set
    const topics = Object.keys(st.m);
    for (const t of topics) {
      await page.click(`.mb-topic[data-bank-topic="${t}"]`);
      await L.waitScreen(page, "quiz");
      const set = await page.evaluate(() => currentQuestions.map(q => ({ id: q._id, q: q.question, passage: q.passage || null, key: q.options ? q.options[q.correct] : null, bank: q._fromBank })));
      for (const x of st.m[t]) {
        const hit = set.find(q => q.id === x.id);
        check(hit && hit.bank && sameAsHead(expected[x.id], hit), `weak-spot ${t} shows HEAD question (number noise fixed) for ${expected[x.id].old}`, hit);
      }
      await page.click("#backBtn");
      await L.waitScreen(page, "landing");
    }
    check(log.errors.length === 0 && log.failed.filter(u => !u.includes("missing-for-origin") && !u.includes("favicon")).length === 0, "no errors/failed requests during migration flow", log.errors.concat(log.failed));
    await browser.close();
  }

  // 2) Click a weak spot before the 1.5 s migration timer fires
  {
    const { browser, page, log } = await seeded();
    await page.goto(BASE, { waitUntil: "domcontentloaded" });
    const t = Object.keys(oldMistakes).find(k => k === "geometry") || Object.keys(oldMistakes)[0];
    // Phase 4c: the dashboard appears once the account gate has loaded script.js
    // (which also starts the 1.5 s timer), not at DOMContentLoaded.
    await page.waitForSelector(`.mb-topic[data-bank-topic="${t}"]`, { visible: true });
    await page.click(`.mb-topic[data-bank-topic="${t}"]`);
    const sawUpdating = await page.evaluate(() => document.getElementById("loadingText").textContent);
    info("immediate weak-spot click loading text: " + sawUpdating);
    await L.waitScreen(page, "quiz");
    const set = await page.evaluate(() => currentQuestions.filter(q => q._fromBank).map(q => q._id));
    check(set.length === oldMistakes[t].length, "early click: missed questions present", set);
    await sleep(2500);
    const legacyFetches = log.requests.filter(u => u.includes("/data/legacy")).length;
    check(legacyFetches <= 5, "early click + timer do not double-migrate (3 legacy maps + renames + retired list)", legacyFetches);
    const m = await page.evaluate(() => JSON.parse(localStorage.getItem("sat-prep-mistakes")));
    check(Object.values(m).flat().every(x => /^[rwm][0-9a-f]{10}$/.test(x.id)), "all IDs new-format after race");
    check(log.errors.length === 0, "no errors in race", log.errors);
    await browser.close();
  }

  // 3) Migration while legacy maps are unreachable (offline): old data kept, retried later
  {
    const { browser, page, log } = await seeded();
    await page.setBypassServiceWorker(true); // SW fetches are not visible to page interception
    await page.setRequestInterception(true);
    page.on("request", r => (r.url().includes("/data/legacy/") ? r.abort() : r.continue()));
    await page.goto(BASE, { waitUntil: "networkidle0" });
    await sleep(2500);
    const st = await page.evaluate(() => ({ schema: localStorage.getItem("sat-prep-schema"), m: localStorage.getItem("sat-prep-mistakes") }));
    check(st.schema === null && st.m === seed["sat-prep-mistakes"], "failed migration leaves old data untouched and schema unset", st.schema);
    const t = Object.keys(oldMistakes)[0];
    await page.click(`.mb-topic[data-bank-topic="${t}"]`);
    await sleep(1000);
    const err = await page.evaluate(() => ({ screen: ["landing", "loading", "quiz"].filter(i => !document.getElementById(i).hidden)[0], err: document.getElementById("loadingError").hidden ? null : document.getElementById("loadingError").textContent, retry: !document.getElementById("loadingRetry").hidden }));
    check(err.screen === "loading" && err.err && err.retry, "weak spot shows error + retry when migration can't run", err);
    await L.shot(page, "migration-offline-error");
    page.removeAllListeners("request");
    await page.setRequestInterception(false);
    await page.click("#loadingRetry");
    await L.waitScreen(page, "quiz", 15000).catch(() => {});
    check((await L.screen(page)).join() === "quiz", "retry after reconnect completes migration and opens review");
    info("console in offline migration: " + log.console.join(" | "));
    await browser.close();
  }

  // 4) An old-version user who never had mistakes (only history/study): schema set, no fetch
  {
    const { browser, page, log } = await seeded({ "sat-prep-mistakes": "{}" });
    await page.goto(BASE, { waitUntil: "networkidle0" });
    await sleep(2500);
    check(await page.evaluate(() => localStorage.getItem("sat-prep-schema")) === "6", "no-mistake user: schema 6 without fetch");
    check(log.requests.filter(u => u.includes("/data/")).length === 0, "no-mistake user: no data requests");
    await browser.close();
  }
  // 5) Phase 1 user (schema 2): renamed IDs in weak spots and seen lists follow renames.json
  {
    const renamedOld = Object.keys(renames).filter(k => k[0] === "m").slice(0, 3);
    // An old ID no rebuild has renamed (Phase 2B renamed some math questions).
    const keepId = legacy.math.slice(3000).find(id => !renames[id] && liveIds.has(id));
    const math = JSON.parse(fs.readFileSync(path.join(ROOT, "data/v4/math.json")));
    const topicOfNew = Object.fromEntries(math.questions.map(r => [r.id, r.t]));
    const topic = topicOfNew[keepId];
    const seedMistakes = { [topic]: [{ id: keepId, timesMissed: 2, timesFixed: 1 }] };
    for (const id of renamedOld) {
      const t = topicOfNew[renames[id]];
      (seedMistakes[t] = seedMistakes[t] || []).push({ id, timesMissed: 1, timesFixed: 0 });
    }
    const seenOrder = [keepId, renamedOld[0], legacy.math[1], renamedOld[1]];
    const { browser, page, log } = await seeded({ "sat-prep-schema": "2", "sat-prep-mistakes": JSON.stringify(seedMistakes), "sat-prep-seen": JSON.stringify({ math: seenOrder }) });
    await page.goto(BASE, { waitUntil: "networkidle0" });
    await sleep(2500);
    const st = await page.evaluate(() => ({ schema: localStorage.getItem("sat-prep-schema"), m: JSON.parse(localStorage.getItem("sat-prep-mistakes")), seen: JSON.parse(localStorage.getItem("sat-prep-seen")).math }));
    const dataReqs = log.requests.filter(u => u.includes("/data/")).map(u => u.replace(L.SITE, ""));
    check(st.schema === "6", "schema 2 -> 6", st.schema);
    check(JSON.stringify(dataReqs.sort()) === JSON.stringify(["data/legacy/renames.json", "data/legacy/retired-v4.json"]), "schema 2 user fetches only renames.json and the retired list", dataReqs);
    const ids = Object.values(st.m).flat().map(x => x.id);
    check(renamedOld.every(id => ids.includes(renames[id]) && !ids.includes(id)) && ids.includes(keepId), "weak spots: renamed IDs mapped, others kept", st.m);
    check(Object.values(st.m).flat().find(x => x.id === keepId).timesFixed === 1, "counters kept through renames");
    check(JSON.stringify(st.seen) === JSON.stringify(seenOrder.map(current).filter(id => liveIds.has(id))), "seen list: renamed IDs mapped in place, order kept, retired left out", st.seen);
    check(log.errors.length === 0, "no errors in schema 2 -> 4 migration", log.errors);
    await browser.close();
  }
  process.exit(L.summary() ? 1 : 0);
})();
