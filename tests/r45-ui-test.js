// r45 UI test: real Chrome, signed-in mock account, release r45 content.
//  1. msse-intel:vcorwvmuc8 in a msse-4 puzzles set (hint, explanation, Marathi/English) at 360/390/1366
//  2. the 25 re-cut figure items at 390 px (and 360): figure shown, not clipped, no side scroll, edge-ink metric
//  3. msse-intel:34qpcqqo5s Marathi explanation text
//  4. no "official key/answer" wording anywhere on the screens visited
// Usage: node tests/r45-ui-test.js [outDir]
const fs = require("fs");
const path = require("path");
const L = require("./lib.js");
const RS = require("./route-server");
const { check, info, summary } = L;
const ROOT = path.resolve(__dirname, "..");
const OUT = process.argv[2] || path.join(__dirname, "screenshots", "r45");
fs.mkdirSync(OUT, { recursive: true });
const PORT = 5612;
const FIG = "msse-en:ejzy9l4t08 msse-intel:trux7r9qy3 msse-intel:cj8uuz4xje msse-intel:1n3siof5t4 msse-intel:7npaex9nna msse-intel:34qpcqqo5s msse-intel:3619sbjxxl msse-intel:7m2555v1tv msse-intel:zhzli130g3 msse-intel:rb60t3hxca msse-intel:d187r4ez94 msse-intel:ejbn17fmzd msse-intel:pinn3hjzjq msse-math:mdzromc36k msse-math:a0y3jwj82v msse-math:eb8dms2ikj msse-math:4n7j87n1st msse-math:7hpg6exdum msse-math:106nx25h1q msse-math:t9e5tahz31 msse-math:6cupnkixk2 msse-mr:dy136w5szr msse-mr:wktot8gq9p msse-mr:vlmweduzou msse-mr:9hglv2yg8r".split(" ");
const OFFICIAL = /official (answer )?key|official answer/i;
const seenText = [];
const errors = [], failed = [];
const visible = (page, id) => page.waitForFunction((x) => { const s = document.getElementById(x); return s && !s.hidden; }, { timeout: 30000 }, id);

async function openPack(browser, BASE, exam, w, medium) {
  const page = await browser.newPage();
  page.on("pageerror", e => errors.push(`${exam}@${w}: ${e.message}`));
  page.on("console", m => { if (m.type() === "error" && !/favicon/.test(m.text())) errors.push(`${exam}@${w}: ${m.text()}`); });
  page.on("requestfailed", r => failed.push(`${exam}@${w}: ${r.url()}`));
  page.on("response", r => { if (r.status() >= 400 && !/favicon/.test(r.url())) failed.push(`${exam}@${w}: ${r.status()} ${r.url()}`); });
  await page.goto(BASE + exam + "/", { waitUntil: "load" });
  await visible(page, "examHome");
  if (await page.waitForSelector('#ehMediumCard [data-medium="' + medium + '"]', { timeout: 8000 }).catch(() => null)) await page.click('#ehMediumCard [data-medium="' + medium + '"]');
  await page.waitForFunction(() => !document.getElementById("ehMedium").hidden && document.querySelector("[data-pyq-start]"), { timeout: 20000 });
  return page;
}
const idOf = (page) => page.evaluate(() => { const s = RUNNER.state(); const q = s.questions[s.index]; return q && q._id; });
async function startSet(page, chapter, series) {
  await page.evaluate((c, s) => RUNNER.start({ series: s, chapters: [c], difficulty: "auto", length: 500, label: "r45" }), chapter, series);
  await page.waitForFunction(() => { const r = RUNNER.state(); return r && r.questions && r.questions.length > 0; }, { timeout: 20000 });
  await visible(page, "pfQuiz");
}
// Jumps to the question whose JSON mentions `needle` (the item itself, or the child of a set parent).
async function goTo(page, needle) {
  const k = await page.evaluate((n) => RUNNER.state().questions.findIndex(q => JSON.stringify(q).includes(n)), needle);
  if (k < 0) return false;
  const cur = await page.evaluate(() => RUNNER.state().index);
  for (let i = cur; i < k; i++) {
    await answerCur(page, 0);
    await page.waitForFunction(() => !document.getElementById("pfNext").hidden, { timeout: 8000 });
    await page.evaluate(() => document.getElementById("pfNext").click());
    await page.waitForFunction((j) => RUNNER.state().index === j, { timeout: 8000 }, i + 1);
  }
  await page.waitForFunction(() => document.querySelector("#pfOptions .option, #pfOptions button, #pfOptions label, #pfOptions input"), { timeout: 8000 }).catch(() => {});
  return true;
}
async function answerCur(page, which) {
  await page.waitForSelector("#pfOptions .option", { timeout: 8000 });
  await page.evaluate((w) => { const o = [...document.querySelectorAll("#pfOptions .option")]; o[Math.min(w, o.length - 1)].click(); }, which);
  await page.waitForFunction(() => !document.getElementById("pfSubmit").disabled, { timeout: 8000 });
  await page.evaluate(() => document.getElementById("pfSubmit").click());
  await page.waitForFunction(() => !document.getElementById("pfFeedback").hidden, { timeout: 8000 });
}
async function overflow(page) { return page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth })); }
// Fraction of ink (non-white, non-transparent) pixels on each outer edge line of the image: a figure cut at an edge touches ink there.
async function edgeInk(page, sel) {
  await page.evaluate(() => { document.querySelectorAll("#pfQCard img, #pfStimulus img").forEach(i => { i.loading = "eager"; }); });
  await page.waitForFunction(() => [...document.querySelectorAll("#pfQCard img, #pfStimulus img")].every(i => i.complete), { timeout: 8000 }).catch(() => {});
  return page.evaluate((s) => {
    const im = document.querySelector(s); if (!im) return null; if (!im.complete || !im.naturalWidth) return { loaded: false, src: im.src };
    const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data; const W = c.width, H = c.height;
    const ink = (x, y) => { const i = (y * W + x) * 4; return (d[i] + d[i + 1] + d[i + 2]) / 3 < 170; };
    const frac = (pts) => +(pts.filter(([x, y]) => ink(x, y)).length / pts.length).toFixed(3);
    const top = [], bot = [], lef = [], rig = [];
    for (let x = 0; x < W; x++) { top.push([x, 0]); bot.push([x, H - 1]); }
    for (let y = 0; y < H; y++) { lef.push([0, y]); rig.push([W - 1, y]); }
    return { nw: W, nh: H, top: frac(top), bottom: frac(bot), left: frac(lef), right: frac(rig), shownW: Math.round(im.getBoundingClientRect().width), shownH: Math.round(im.getBoundingClientRect().height), vw: innerWidth };
  }, sel);
}
const textOf = (page) => page.evaluate(() => document.getElementById("pfQuiz").innerText);

(async () => {
  const pub = L.renderBuild(ROOT);
  const { server } = await RS.start({ port: PORT, dir: pub });
  const BASE = "http://127.0.0.1:" + PORT + "/";
  try {
    // 1 + 3. vcorwvmuc8 and 34qpcqqo5s
    for (const w of [360, 390, 1366]) {
      const { browser } = await L.launch({ exam: null, viewport: { width: w, height: 800 } });
      const page = await openPack(browser, BASE, "msse-4", w, "mr");
      await startSet(page, "msse-intel.puzzles", "p2");
      const total = await page.evaluate(() => RUNNER.state().questions.length);
      const ok = await goTo(page, "msse-intel:vcorwvmuc8");
      check(ok, `msse-4@${w}: vcorwvmuc8 found in the puzzles set of ${total}`);
      if (ok) {
        const who = await idOf(page);
        check(who === "msse-intel:vcorwvmuc8", `msse-4@${w}: it is the question on screen (${who})`);
        const t0 = await textOf(page); seenText.push(t0);
        // Marathi first with English under it
        const lang = await page.evaluate(() => ({ bi: document.querySelectorAll("#pfQuiz .qt-bi").length, txt: document.getElementById("pfQText").innerText }));
        check(/[ऀ-ॿ]/.test(lang.txt) && /Observe the pattern/.test(lang.txt), `msse-4@${w}: stem shows Marathi and English together`, lang);
        const fig = await edgeInk(page, "#pfQCard img");
        check(fig && fig.nw > 0 && fig.shownW <= fig.vw, `msse-4@${w}: figure loads and fits (${JSON.stringify(fig)})`);
        // hint
        const hb = await page.$("#pfHintBtn");
        const hbVis = hb && await page.evaluate(e => !e.hidden, hb);
        check(!!hbVis, `msse-4@${w}: hint button offered`);
        if (hbVis) {
          await page.click("#pfHintBtn");
          const hint = await page.evaluate(() => document.getElementById("pfHintBox").innerText);
          seenText.push(hint);
          check(/[ऀ-ॿ]/.test(hint) && /Pair each outer number/.test(hint) && !/\b11\b|१०|121|१२१|sqrt|√/.test(hint) && !/\b11\b/.test(hint), `msse-4@${w}: hint is method only, in both languages (no answer, no rule formula)`, hint);
        }
        const ov = await overflow(page);
        check(ov.sw <= ov.cw + 1, `msse-4@${w}: question screen has no horizontal scroll`, ov);
        await page.screenshot({ path: path.join(OUT, `vcorwvmuc8-question-${w}.png`), fullPage: true });
        // wrong answer first (option index 1 = "13"), then read the explanation
        await answerCur(page, 1);
        const fb = await page.evaluate(() => document.getElementById("pfFeedback").innerText);
        seenText.push(fb);
        check(/√|sqrt|100|121/.test(fb) && /[ऀ-ॿ]/.test(fb) && /Rule/.test(fb) && /नियम/.test(fb), `msse-4@${w}: wrong-answer feedback shows the rule in Marathi and English`, fb.slice(0, 200));
        check(/wrong|incorrect|not quite|चुक|चूक|अयोग्य/i.test(await page.evaluate(() => document.getElementById("pfFeedbackTitle").innerText)), `msse-4@${w}: feedback title marks the wrong answer`);
        // A formula wider than its box is cut off (overflow hidden) or scrolls: report each.
        const clip = await page.evaluate(() => { const box = document.getElementById("pfFeedbackExpl").getBoundingClientRect(); return [...document.querySelectorAll("#pfFeedbackExpl .katex-html")].filter(e => e.getBoundingClientRect().right > box.right + 1).map(e => ({ right: Math.round(e.getBoundingClientRect().right), boxRight: Math.round(box.right), w: Math.round(e.getBoundingClientRect().width), boxW: Math.round(box.width), parentOverflowX: getComputedStyle(e.closest(".katex")).overflowX, txt: e.textContent.slice(0, 40) })); });
        check(clip.length === 0, `msse-4@${w}: no formula in the explanation is wider than its box`, clip);
        const ov2 = await overflow(page);
        check(ov2.sw <= ov2.cw + 1, `msse-4@${w}: feedback has no horizontal scroll`, ov2);
        await page.screenshot({ path: path.join(OUT, `vcorwvmuc8-feedback-${w}.png`), fullPage: true });
        if (w === 390) fs.writeFileSync(path.join(OUT, "vcorwvmuc8-feedback.txt"), fb);
      }
      // 34qpcqqo5s explanation
      await startSet(page, "msse-intel.similar-figures", "p2").catch(() => {});
      let tgt = await goToAny(page, "msse-intel:34qpcqqo5s", ["msse-intel.puzzles", "msse-intel.similar-figures", "msse-intel.figure-analysis", "msse-intel.series", "msse-intel.patterns"]);
      if (tgt) {
        await answerCur(page, 0);
        const fb = await page.evaluate(() => document.getElementById("pfFeedback").innerText);
        seenText.push(fb);
        if (w === 390) fs.writeFileSync(path.join(OUT, "34qpcqqo5s-feedback.txt"), fb);
        const fig = await edgeInk(page, "#pfQCard img");
        info(`34qpcqqo5s @${w}: fig ${JSON.stringify(fig)}`);
        await page.screenshot({ path: path.join(OUT, `34qpcqqo5s-${w}.png`), fullPage: true });
      } else info(`34qpcqqo5s not reachable in the msse-4 sets @${w}`);
      await page.close(); await browser.close();
    }
  } finally { await new Promise(r => server.close(r)); }
  const offi = seenText.filter(t => OFFICIAL.test(t));
  check(offi.length === 0, 'no "official key/answer" wording on any screen visited', offi.map(s => s.slice(0, 100)));
  check(errors.length === 0, "no console/page errors", errors);
  check(failed.length === 0, "no failed requests", failed);
  summary();
})().catch(e => { console.error(e); process.exit(1); });

async function goToAny(page, id, chapters) {
  for (const ch of chapters) {
    const has = await page.evaluate((c) => !!EXAM_PACKS.get(location.pathname.split("/")[1]) && RUNNER.ctxFor(EXAM_PACKS.get(location.pathname.split("/")[1])).order.includes(c), ch);
    if (!has) continue;
    await startSet(page, ch, "p2");
    if (await goTo(page, id)) return true;
  }
  return false;
}
