#!/usr/bin/env node
/*
 * Tester's final check: the questions that are new or reworded in data release 4
 * (IDs not in master's data/v3; IDS_FILE lists them, or they are worked out from
 * `git show master:data/v3/...`) render well: at 360x640 (touch) and 1280x800
 * every one is put on the quiz screen and answered (wrong): no undefined / NaN /
 * [object Object], no empty or duplicate visible choice, no choice or stem wider
 * than its box, the passage shown, a blank ("______") filled in the feedback,
 * superscripts instead of carets, feedback with an explanation; screenshots of a
 * random few per section: tests/screenshots/p4c-final-newq-<w>-<section>-<n>.png
 *   node tests/p4c-final-newq-test.js       (BASE_URL, default 127.0.0.1:5500)
 */
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");
const L = require("./lib");
const { check, info, sleep } = L;
const ROOT = path.resolve(__dirname, "..");
function newIds() {
  if (process.env.IDS_FILE) { const j = JSON.parse(fs.readFileSync(process.env.IDS_FILE, "utf8")); const o = {}; for (const s of ["reading", "writing", "math"]) o[s] = [].concat(j.new[s] || [], j.renamed[s] || []); return o; }
  const o = {};
  for (const s of ["reading", "writing", "math"]) {
    const old = new Set(JSON.parse(execSync(`git -C "${ROOT}" show master:data/v3/${s}.json`, { maxBuffer: 1 << 30 }).toString()).questions.map(q => q.id));
    o[s] = JSON.parse(fs.readFileSync(path.join(ROOT, "data/v4", s + ".json"), "utf8")).questions.map(q => q.id).filter(id => !old.has(id));
  }
  return o;
}
(async () => {
  const ids = newIds();
  info("new or reworded: " + JSON.stringify(Object.fromEntries(Object.entries(ids).map(([s, a]) => [s, a.length]))));
  for (const [w, h, touch] of [[360, 640, true], [1280, 800, false]]) {
    const { browser } = await L.launch();
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: h, isMobile: touch, hasTouch: touch });
    const log = L.instrument(page);
    await page.goto(L.BASE + "x").catch(() => {});
    await page.evaluate(() => { localStorage.clear(); localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true, test: "psat89", grade: 9 })); });
    await page.goto(L.BASE, { waitUntil: "networkidle0" });
    for (const [card, secs] of [["rw", ["reading", "writing"]], ["math", ["math"]]]) {
      await page.click(`.section-card[data-section=${card}]`);
      await L.waitScreen(page, "quiz", 60000);
      for (const s of secs) {
        const list = ids[s];
        const probs = [];
        for (let start = 0; start < list.length; start += 10) {
          const r = await page.evaluate((chunkIds) => {
            const qs = chunkIds.map(id => questionById(id)).filter(Boolean);
            currentQuestions = qs.map(q => ({ ...q })); qStates = currentQuestions.map(newQState); currentIndex = -1;
            const out = [];
            qs.forEach((q, i) => {
              goToQuestion(i);
              const stemEl = document.getElementById("questionText"), passEl = document.getElementById("passageBox");
              const opts = [...document.querySelectorAll("#options .option .option-text")].map(e => e.innerText.trim());
              const issues = [];
              const txt = stemEl.innerText + " " + opts.join(" ") + " " + (passEl ? passEl.innerText : "");
              if (/undefined|NaN|\[object Object\]/.test(txt)) issues.push("bad token");
              if (/\^/.test(stemEl.innerText + opts.join(" "))) issues.push("raw caret");
              if (!q._spr && (opts.length !== 4 || opts.some(o => !o))) issues.push("choices " + opts.length);
              if (!q._spr && new Set(opts.map(o => o.toLowerCase())).size !== opts.length) issues.push("duplicate visible choices");
              if (q.passage && (!passEl || !passEl.innerText.trim() || passEl.getClientRects().length === 0)) issues.push("passage not shown");
              const vw = document.documentElement.clientWidth;
              const wide = [...document.querySelectorAll("#options .option, #questionText, #passageBox")].filter(e => e.getClientRects().length && (e.getBoundingClientRect().right > vw + 1 || e.scrollWidth > e.clientWidth + 2));
              if (wide.length) issues.push("too wide: " + wide.map(e => e.id || e.className).join(","));
              if (document.documentElement.scrollWidth > vw) issues.push("page scrolls sideways");
              if (q._spr) { const inp = document.getElementById("sprInput"); inp.value = "99999"; inp.dispatchEvent(new Event("input", { bubbles: true })); }
              else selectOption((q.correct + 1) % 4);
              handleSubmit();
              const fb = document.getElementById("feedback");
              const expl = (document.querySelector("#feedback .feedback-explanation") || { innerText: "" }).innerText.trim();
              if (fb.hidden || !expl) issues.push("no explanation");
              if (/undefined|NaN|\[object Object\]/.test(fb.innerText)) issues.push("bad token in feedback");
              if (q.passage && q.passage.includes("______") && !q._spr) {
                const filled = document.querySelector("#feedback .feedback-filled");
                if (!filled || /______/.test(filled.innerText)) issues.push("blank not filled");
              }
              if (issues.length) out.push({ id: q._id, topic: q._topic, issues, stem: q.question.slice(0, 80) });
            });
            return { n: qs.length, missing: chunkIds.length - qs.length, out };
          }, list.slice(start, start + 10));
          if (r.missing) probs.push({ missing: r.missing, at: start });
          probs.push(...r.out);
        }
        check(probs.length === 0, `${w}px ${s}: all ${list.length} new / reworded questions render cleanly`, probs.slice(0, 6));
        if (probs.length) info(`${w}px ${s}: ${probs.length} problems; by kind ${JSON.stringify(probs.reduce((a, p) => { for (const i of p.issues || ["missing"]) a[i.split(":")[0]] = (a[i.split(":")[0]] || 0) + 1; return a; }, {}))}`);
        // screenshots of 3 random ones (before answering)
        for (let k = 0; k < 3; k++) {
          const id = list[Math.floor(Math.random() * list.length)];
          await page.evaluate((id) => { const q = questionById(id); currentQuestions = [{ ...q }]; qStates = [newQState(q)]; currentIndex = -1; goToQuestion(0); }, id);
          await sleep(150);
          await L.shot(page, `p4c-final-newq-${w}-${s}-${k}`, false);
        }
      }
      page._dialogAction = "accept";
      await page.evaluate(() => showScreen("landing"));
    }
    check(log.errors.length === 0, `${w}px: no page errors`, log.errors.slice(0, 3));
    await browser.close();
  }
  process.exit(L.summary() ? 1 : 0);
})();
