#!/usr/bin/env node
/*
 * Phase 4 (desktop first) layout and behaviour.
 *   node tests/desktop-test.js [scenario ...]
 * Scenarios:
 *   overflow  no horizontal page scroll from 320 to 2560px (light/dark, M/L text) on the main screens
 *   split     Reading and Writing: passage | question panes from 1024px, each scrolling on its own
 *   submit    Submit / Next always on screen without scrolling (long passages, math figures), 768–1920px
 *   desmos    the calculator panel never covers the question, choices or Submit at 1280 (also docked left, resized)
 *   dash      dashboard columns at 1440 and 1024, one column at 390 and 360
 *   focus     a visible focus ring on landing and quiz controls (keyboard)
 *   chart     every chart series has ≥ 3:1 contrast with the chart background, light and dark; text alternative
 *   keys      keyboard flows unchanged at desktop widths (letters, Shift+letter, F, H, Enter, Esc; test module)
 *   phone     phones keep the one-column quiz with the floating Submit bar
 * Desmos is blocked (deterministic): the panel opens with its "couldn't load" message.
 */
const L = require("./lib");
const { check, info, sleep, BASE } = L;

const day = (off) => { const x = new Date(); x.setDate(x.getDate() + off); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };

async function fresh(vp, { theme = "light", fontSize = "m", extra = {}, touch } = {}) {
  const { browser } = await L.launch();
  const page = await browser.newPage();
  const mobile = touch === undefined ? vp[0] < 768 : touch;
  await page.setViewport({ width: vp[0], height: vp[1], isMobile: mobile, hasTouch: mobile });
  const log = L.instrument(page);
  await page.setRequestInterception(true);
  page.on("request", r => (r.url().includes("desmos.com") ? r.abort() : r.continue()));
  await page.goto(BASE + "x", { waitUntil: "domcontentloaded" }).catch(() => {});
  await page.evaluate((theme, fontSize, extra) => {
    localStorage.clear();
    localStorage.setItem("sat-prep-settings", JSON.stringify({ theme, fontSize }));
    localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true, test: "psat89", targetScore: 1100, testDate: "2027-03-01" }));
    for (const [k, v] of Object.entries(extra)) localStorage.setItem(k, v);
  }, theme, fontSize, extra);
  await page.goto(BASE, { waitUntil: "networkidle0" });
  page._dialogAction = "accept";
  return { browser, page, log };
}
const realErrors = (log) => log.errors.concat(log.failed.filter(u => !/x-origin|\/x$|favicon|desmos/.test(u)));

// Puts the question with the longest passage first (made longer still, so its pane must scroll).
const longPassage = (page, times = 1) => page.evaluate((times) => {
  const qs = sectionData.reading.questions;
  let best = qs[0]; for (const q of qs) if ((q.passage || "").length > (best.passage || "").length) best = q;
  const q = { ...best, passage: Array(times).fill(best.passage).join("\n\n") };
  currentQuestions[0] = q; qStates[0] = newQState(q); currentIndex = 0; renderQuestion();
}, times);
const mathFigure = (page) => page.evaluate(() => {
  const q = sectionData.math.questions.filter(x => x.fig && !x._spr).sort((a, b) => JSON.stringify(b.fig).length - JSON.stringify(a.fig).length)[0];
  currentQuestions[0] = { ...q }; qStates[0] = newQState(q); currentIndex = 0; renderQuestion();
});

// The element is on screen, unclipped by the viewport, and on top at its centre.
const onScreen = (page, sel) => page.$eval(sel, el => {
  const r = el.getBoundingClientRect();
  const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return { shown: !el.hidden && r.width > 0, inside: r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth, top: !!hit && (hit === el || el.contains(hit)), rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], docScroll: document.documentElement.scrollHeight > innerHeight + 1 };
});

const scenarios = {};

// ── No horizontal overflow, 320–2560px ──
scenarios.overflow = async () => {
  const sizes = [[320, 568], [360, 640], [390, 844], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080], [2560, 1440]];
  const combos = sizes.map(s => [s, "light", "m"]).concat([[[360, 640], "dark", "l"], [[1024, 768], "dark", "l"], [[1280, 800], "light", "l"], [[1920, 1080], "dark", "m"], [[768, 1024], "light", "l"]]);
  const bad = [];
  for (const [vp, theme, fs] of combos) {
    const tag = `${vp[0]}x${vp[1]}-${theme}-${fs}`;
    const { browser, page, log } = await fresh(vp, { theme, fontSize: fs });
    const audit = async (name) => {
      await sleep(250);
      const o = await L.overflowReport(page);
      if (o.scrollWidth > o.vw || o.bodyScrollWidth > o.vw || o.offenders.length) bad.push(`${tag} ${name}: ${o.scrollWidth}/${o.vw} ${o.offenders.slice(0, 3).join("; ")}`);
    };
    await audit("landing");
    await L.clickVisible(page, "#settingsBtn, #appNav [data-nav=settings]"); await audit("settings"); await page.keyboard.press("Escape");
    await page.click('[data-options-for="math"]'); await sleep(300); await audit("practice-options"); await page.keyboard.press("Escape");
    await page.click(".section-card[data-section=rw]"); await L.waitScreen(page, "quiz", 60000);
    await longPassage(page); await audit("quiz-rw");
    await L.answer(page, false); await audit("quiz-feedback");
    await page.click("#navToggle"); await audit("quiz-navigator"); await page.click("#navToggle");
    await L.next(page);
    for (let i = 1; i < 10; i++) { await L.answer(page, i % 2 === 0); await L.next(page); }
    await L.waitScreen(page, "results");
    await page.evaluate(() => { document.querySelector(".review-details").open = true; document.querySelectorAll("#reviewList .review-inline-details").forEach(d => { d.open = true; }); });
    await audit("results");
    await page.click("#menuBtn"); await L.waitScreen(page, "landing");
    await page.click(".section-card[data-section=math]"); await L.waitScreen(page, "quiz", 60000);
    await mathFigure(page); await audit("quiz-math-figure");
    await page.click("#refBtn"); await audit("reference"); await page.keyboard.press("Escape");
    check(realErrors(log).length === 0, `${tag}: no page errors`, realErrors(log));
    await browser.close();
  }
  check(bad.length === 0, "no horizontal overflow at any width from 320 to 2560px", bad.slice(0, 8));
};

// ── Split panes for Reading and Writing ──
scenarios.split = async () => {
  for (const vp of [[1024, 768], [1280, 800], [1440, 900], [1920, 1080]]) {
    const tag = `${vp[0]}x${vp[1]}`;
    const { browser, page, log } = await fresh(vp);
    await page.click(".section-card[data-section=rw]"); await L.waitScreen(page, "quiz", 60000);
    await longPassage(page, 4);
    const r = await page.evaluate(() => {
      const s = document.getElementById("stimulusPane"), q = document.getElementById("itemPane");
      const sr = s.getBoundingClientRect(), qr = q.getBoundingClientRect();
      return {
        side: sr.right <= qr.left + 1 && sr.width > 250 && qr.width > 300,
        sameTop: Math.abs(sr.top - qr.top) < 2,
        overflow: [getComputedStyle(s).overflowY, getComputedStyle(q).overflowY],
        stimScrolls: s.scrollHeight > s.clientHeight,
        pageScroll: document.documentElement.scrollHeight > innerHeight + 1,
        passageIn: s.contains(document.getElementById("passageBox")), questionIn: q.contains(document.getElementById("questionText")),
        // Characters per line: the box width over the average glyph width of the passage text in its font.
        measure: (() => { const pb = document.getElementById("passageBox"); const ctx = document.createElement("canvas").getContext("2d"); ctx.font = getComputedStyle(pb).font; const t = pb.textContent.replace(/\s+/g, " "); return Math.round(pb.getBoundingClientRect().width / (ctx.measureText(t).width / t.length)); })(),
      };
    });
    check(r.side && r.sameTop && r.passageIn && r.questionIn, `${tag}: passage pane on the left, question pane on the right`, r);
    check(r.overflow.join() === "auto,auto" && r.stimScrolls && !r.pageScroll, `${tag}: each pane scrolls on its own; the page itself doesn't scroll`, r);
    check(r.measure <= 80, `${tag}: passage lines stay a readable length (about 60–75 characters, at most 80)`, r.measure + " characters per line");
    // Scroll one pane: the other stays put.
    const ind = await page.evaluate(() => {
      const s = document.getElementById("stimulusPane"), q = document.getElementById("itemPane");
      q.scrollTop = 0; s.scrollTop = 200;
      const a = { s: s.scrollTop, q: q.scrollTop };
      const qt = document.getElementById("questionText").getBoundingClientRect().top;
      return { ...a, questionStill: qt >= q.getBoundingClientRect().top - 1 };
    });
    check(ind.s >= 150 && ind.q === 0 && ind.questionStill, `${tag}: scrolling the passage leaves the question where it was`, ind);
    // Wheel over the passage scrolls only the passage.
    await page.evaluate(() => { document.getElementById("stimulusPane").scrollTop = 0; });
    const box = await (await page.$("#stimulusPane")).boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.wheel({ deltaY: 300 }); await sleep(400);
    const wheel = await page.evaluate(() => ({ s: document.getElementById("stimulusPane").scrollTop, q: document.getElementById("itemPane").scrollTop, win: scrollY }));
    check(wheel.s > 0 && wheel.q === 0 && wheel.win === 0, `${tag}: the mouse wheel over the passage scrolls just the passage`, wheel);
    // The divider resizes the panes (drag and keyboard) and is a labelled separator.
    const d = await page.$eval("#paneDivider", el => ({ role: el.getAttribute("role"), label: el.getAttribute("aria-label"), now: el.getAttribute("aria-valuenow"), x: el.getBoundingClientRect().left }));
    const db = await (await page.$("#paneDivider")).boundingBox();
    await page.mouse.move(db.x + db.width / 2, db.y + 40);
    await page.mouse.down(); await page.mouse.move(db.x - 150, db.y + 40, { steps: 5 }); await page.mouse.up();
    const after = await page.$eval("#paneDivider", el => ({ now: el.getAttribute("aria-valuenow"), x: el.getBoundingClientRect().left }));
    check(d.role === "separator" && d.label && after.x < d.x - 100 && Number(after.now) < Number(d.now), `${tag}: dragging the divider resizes the panes`, { d, after });
    await page.focus("#paneDivider"); await page.keyboard.press("ArrowRight");
    const k = await page.$eval("#paneDivider", el => el.getAttribute("aria-valuenow"));
    check(Number(k) === Number(after.now) + 5, `${tag}: arrow keys on the divider resize by 5%`, [after.now, k]);
    // Math without a figure: one centred column; with a figure: figure | question.
    await page.evaluate(() => loadSections(["math"]));
    await page.evaluate(() => {
      const q = sectionData.math.questions.find(x => !x.fig && !x.passage && !x._spr);
      currentQuestions[1] = { ...q }; qStates[1] = newQState(q); goToQuestion(1);
    });
    const plain = await page.evaluate(() => {
      const q = document.getElementById("itemPane").getBoundingClientRect();
      return { centred: Math.abs((q.left + q.right) / 2 - innerWidth / 2) < 3, stim: getComputedStyle(document.getElementById("stimulusPane")).display, divider: getComputedStyle(document.getElementById("paneDivider")).display };
    });
    check(plain.centred && plain.stim === "none" && plain.divider === "none", `${tag}: a math question without a figure is one centred column`, plain);
    await mathFigure(page);
    const fig = await page.evaluate(() => {
      const f = document.getElementById("figureBox").getBoundingClientRect(), q = document.getElementById("questionText").getBoundingClientRect();
      return { figLeft: f.right <= q.left + 1 };
    });
    check(fig.figLeft, `${tag}: a math figure sits left of its question`, fig);
    check(realErrors(log).length === 0, `${tag}: no page errors`, realErrors(log));
    await L.shot(page, `desktop-test-split-${tag}`, false);
    await browser.close();
  }
  // The split is a layout preference kept on this device.
  const { browser, page } = await fresh([1280, 800], { extra: { "sat-prep-layout": JSON.stringify({ split: 40 }) } });
  await page.click(".section-card[data-section=rw]"); await L.waitScreen(page, "quiz", 60000);
  const v = await page.$eval("#paneDivider", el => el.getAttribute("aria-valuenow"));
  check(v === "40", "a saved split is restored", v);
  await browser.close();
  // Tablet: one column, passage above the question.
  const t = await fresh([768, 1024]);
  await t.page.click(".section-card[data-section=rw]"); await L.waitScreen(t.page, "quiz", 60000);
  await longPassage(t.page);
  const tab = await t.page.evaluate(() => {
    const s = document.getElementById("stimulusPane").getBoundingClientRect(), q = document.getElementById("itemPane").getBoundingClientRect();
    return { stacked: s.bottom <= q.top + 1, divider: getComputedStyle(document.getElementById("paneDivider")).display };
  });
  check(tab.stacked && tab.divider === "none", "768px: passage above the question, no divider", tab);
  await t.browser.close();
};

// ── Submit / Next always reachable without scrolling ──
scenarios.submit = async () => {
  for (const [vp, fs] of [[[1024, 768], "m"], [[1024, 768], "l"], [[1280, 800], "m"], [[1280, 720], "l"], [[1440, 900], "m"], [[1920, 1080], "l"], [[768, 1024], "l"]]) {
    const tag = `${vp[0]}x${vp[1]}-${fs}`;
    const { browser, page, log } = await fresh(vp, { fontSize: fs });
    await page.click(".section-card[data-section=rw]"); await L.waitScreen(page, "quiz", 60000);
    await longPassage(page, 3);
    await page.click("#options .option:last-child, #options .option-row:last-child .option");
    let s = await onScreen(page, "#submitBtn");
    check(s.shown && s.inside && s.top && !s.docScroll, `${tag} long passage: Submit on screen, uncovered, without scrolling`, s);
    check(await page.evaluate(() => getComputedStyle(document.getElementById("floatDock")).display === "none"), `${tag}: no phone floating bar`);
    await page.click("#submitBtn");
    s = await onScreen(page, "#nextBtn");
    const fb = await page.evaluate(() => {
      const f = document.getElementById("feedback"), p = document.getElementById("itemPane");
      const fr = f.getBoundingClientRect(), pr = (getComputedStyle(p).overflowY === "auto" ? p : document.getElementById("questionCard")).getBoundingClientRect();
      return { inPane: p.contains(f), visible: fr.top < pr.bottom && fr.bottom > pr.top, aboveBar: fr.top < document.querySelector(".quiz-actions").getBoundingClientRect().top };
    });
    check(s.shown && s.inside && s.top, `${tag}: Next on screen after submitting`, s);
    check(fb.inPane && fb.visible && fb.aboveBar, `${tag}: feedback shows in the question pane, scrolled into view`, fb);
    await page.click("#nextBtn");
    await page.evaluate(() => loadSections(["math"]));
    await mathFigure(page);
    await page.click("#options .option");
    s = await onScreen(page, "#submitBtn");
    check(s.shown && s.inside && s.top && !s.docScroll, `${tag} math figure: Submit on screen without scrolling`, s);
    check(realErrors(log).length === 0, `${tag}: no page errors`, realErrors(log));
    await browser.close();
  }
  // Full-test module: Back / Next in the bottom bar.
  const { browser, page } = await fresh([1280, 800]);
  await page.click("#ftStart"); await L.waitScreen(page, "testIntro");
  await page.click("#tiStart"); await L.waitScreen(page, "quiz", 60000);
  await longPassage(page, 3);
  const b = await onScreen(page, "#testBackBtn"), n = await onScreen(page, "#testNextBtn"), t = await onScreen(page, "#testTimer");
  check(b.inside && n.inside && n.top && t.inside, "test module at 1280: Back, Next and the timer on screen", { b, n, t });
  await browser.close();
};

// ── Calculator panel beside the question ──
scenarios.desmos = async () => {
  for (const vp of [[1280, 800], [1024, 768], [1920, 1080]]) {
    const tag = `${vp[0]}x${vp[1]}`;
    const { browser, page, log } = await fresh(vp);
    await page.click(".section-card[data-section=math]"); await L.waitScreen(page, "quiz", 60000);
    for (const which of ["plain", "figure"]) {
      if (which === "figure") await mathFigure(page);
      else await L.choiceFirst(page);
      await page.click("#calcBtn");
      await page.waitForFunction(() => !document.getElementById("calcPanel").hidden, { timeout: 5000 });
      await sleep(300);
      const overlaps = () => page.evaluate(() => {
        const p = document.getElementById("calcPanel").getBoundingClientRect();
        const hits = [...document.querySelectorAll("#questionText, #quiz .option, #submitBtn, #figureBox:not([hidden]), #navToggle, #flagBtn, #calcBtn")]
          .filter(el => { const r = el.getBoundingClientRect(); return r.width && !(r.right <= p.left || r.left >= p.right || r.bottom <= p.top || r.top >= p.bottom); })
          .map(el => el.id || el.className);
        const q = document.getElementById("questionText").getBoundingClientRect();
        return { panel: [Math.round(p.left), Math.round(p.width)], hits, questionWidth: Math.round(q.width) };
      });
      let o = await overlaps();
      check(o.hits.length === 0 && o.questionWidth >= 220, `${tag} ${which}: the calculator panel doesn't cover the question, choices, Submit or tools`, o);
      // Dock left, then resize with the keyboard: still nothing covered.
      await page.click("#calcPanel [data-dock]"); await sleep(200);
      o = await overlaps();
      const left = await page.$eval("#calcPanel", el => el.getBoundingClientRect().left);
      check(left === 0 && o.hits.length === 0, `${tag} ${which}: docked on the left, nothing covered`, o);
      const w0 = await page.$eval("#calcPanel", el => el.getBoundingClientRect().width);
      await page.focus("#calcPanel .panel-resize"); await page.keyboard.press("ArrowRight"); await sleep(150);
      const w1 = await page.$eval("#calcPanel", el => el.getBoundingClientRect().width);
      o = await overlaps();
      check(w1 > w0 && o.hits.length === 0, `${tag} ${which}: the panel resizes from the keyboard and still covers nothing`, { w0, w1, o });
      // Drag its edge back.
      const h = await (await page.$("#calcPanel .panel-resize")).boundingBox();
      await page.mouse.move(h.x + h.width / 2, h.y + 100); await page.mouse.down(); await page.mouse.move(h.x - 60, h.y + 100, { steps: 4 }); await page.mouse.up();
      const w2 = await page.$eval("#calcPanel", el => el.getBoundingClientRect().width);
      check(w2 < w1, `${tag} ${which}: dragging the panel edge resizes it`, { w1, w2 });
      await page.click("#calcPanel [data-dock]"); // back to the right
      await page.keyboard.press("Escape");
      check(await page.evaluate(() => document.getElementById("calcPanel").hidden && !document.getElementById("quiz").hidden), `${tag} ${which}: Esc closes the panel and stays in the set`);
    }
    if (vp[0] === 1280) {
      await page.click("#calcBtn"); await sleep(300);
      await L.shot(page, "desktop-test-calc-1280", false);
      await page.keyboard.press("Escape");
    }
    check(realErrors(log).length === 0, `${tag}: no page errors`, realErrors(log));
    await browser.close();
  }
};

// ── Dashboard grid ──
scenarios.dash = async () => {
  const seed = { "sat-prep-scores": JSON.stringify({ [day(-2)]: { reading: [], writing: [], math: [], irt: { rw: [0.5], math: [0.4] } }, [day(-1)]: { reading: [], writing: [], math: [], irt: { rw: [0.55], math: [0.45] } } }) };
  for (const vp of [[1920, 1080], [1440, 900], [1280, 800], [1024, 768]]) {
    const tag = `${vp[0]}x${vp[1]}`;
    const { browser, page, log } = await fresh(vp, { extra: seed });
    const g = await page.evaluate(() => {
      const r = (s) => document.querySelector(s).getBoundingClientRect();
      const cols = getComputedStyle(document.querySelector(".dash")).gridTemplateColumns.split(" ").filter(Boolean);
      const main = r(".dash-main"), status = r(".dash-status"), side = r(".dash-side");
      const picks = [...document.querySelectorAll(".section-tile")].map(t => Math.round(t.getBoundingClientRect().top));
      return { cols: cols.length, mainLeftOfStatus: main.right <= status.left + 1, sideUnderStatus: side.top >= status.bottom - 1 && Math.abs(side.left - status.left) < 2,
        practiceRow: new Set(picks).size === 1 && picks.length === 3, appW: Math.round(r(".app").width), chartW: Math.round(r("#progressSvg").width) };
    });
    // Phase 4a: from 1600px the page grows with the window (88vw), still in two columns.
    check(g.cols === 2 && g.mainLeftOfStatus && g.sideUnderStatus, `${tag}: dashboard with a main column and a side column (status, weak spots)`, g);
    check(g.practiceRow, `${tag}: the three practice cards share a row`, g);
    const cap = vp[0] >= 1600 ? Math.round(vp[0] * 0.88) : 1280;
    check(g.appW <= cap + 1 && g.appW >= Math.min(vp[0] - 40, 980, cap - 1), `${tag}: content uses the width, up to ${cap}px`, g.appW);
    check(g.chartW >= 560, `${tag}: the progress chart is large`, g.chartW);
    check(realErrors(log).length === 0, `${tag}: no page errors`, realErrors(log));
    if (vp[0] === 1440) await L.shot(page, "desktop-test-dash-1440", false);
    await browser.close();
  }
  for (const vp of [[390, 844], [360, 640], [768, 1024]]) {
    const tag = `${vp[0]}x${vp[1]}`;
    const { browser, page } = await fresh(vp, { extra: seed });
    const g = await page.evaluate(() => {
      const lefts = [".dash-status", "#todayCard", ".section-picker", "#fullTest", "#progressChart", "#mistakeBank"].map(s => Math.round(document.querySelector(s).getBoundingClientRect().left));
      const widths = [".dash-status", "#todayCard", "#fullTest"].map(s => Math.round(document.querySelector(s).getBoundingClientRect().width));
      return { display: getComputedStyle(document.querySelector(".dash")).display, lefts, widths, order: [".dash-status", "#todayCard", "#fullTest"].map(s => Math.round(document.querySelector(s).getBoundingClientRect().top)) };
    });
    check(new Set(g.lefts).size === 1 && new Set(g.widths).size === 1 && g.order[0] < g.order[1] && g.order[1] < g.order[2], `${tag}: one column`, g);
    await browser.close();
  }
};

// ── Visible focus ──
scenarios.focus = async () => {
  for (const theme of ["light", "dark"]) {
    const { browser, page, log } = await fresh([1280, 800], { theme });
    const ring = () => page.evaluate(() => {
      const el = document.activeElement;
      const cs = getComputedStyle(el);
      const seg = el.matches("input") ? getComputedStyle(el.nextElementSibling || el) : null;
      const outline = cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) >= 2;
      const shadow = (cs.boxShadow && cs.boxShadow !== "none") || (seg && seg.boxShadow && seg.boxShadow !== "none");
      return { el: el.id || el.className.toString().slice(0, 30) || el.tagName, outline, shadow: !!shadow, color: cs.outlineColor };
    });
    const seen = [];
    for (let i = 0; i < 14; i++) { await page.keyboard.press("Tab"); seen.push(await ring()); }
    const missing = seen.filter(s => !s.outline && !s.shadow && s.el !== "BODY");
    check(missing.length === 0, `${theme}: every control tabbed to on the landing page shows a focus ring`, missing.length ? missing : seen.map(s => s.el));
    await page.click(".section-card[data-section=rw]"); await L.waitScreen(page, "quiz", 60000);
    const q = [];
    // 16 presses: from the question pane the cycle runs through the choices, the bottom bar, the
    // page itself, the top bar and the passage pane before the divider; 12 presses could stop
    // one or two short of it.
    for (let i = 0; i < 16; i++) { await page.keyboard.press("Tab"); q.push(await ring()); }
    const qmiss = q.filter(s => !s.outline && !s.shadow && s.el !== "BODY");
    check(qmiss.length === 0, `${theme}: every quiz control tabbed to shows a focus ring`, qmiss.length ? qmiss : q.map(s => s.el));
    check(q.some(s => /option/.test(s.el)) && q.some(s => s.el === "paneDivider"), `${theme}: Tab reaches the choices and the pane divider`, q.map(s => s.el));
    // Contrast of the ring against the bar / card background (3:1 for a focus indicator).
    const c = await page.evaluate(() => {
      const parse = (c) => c.match(/[\d.]+/g).slice(0, 3).map(Number);
      const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
      const ring = parse(getComputedStyle(document.documentElement).getPropertyValue("--focus-color").trim().replace(/^#(..)(..)(..)$/, (m, r, g, b) => `rgb(${parseInt(r, 16)},${parseInt(g, 16)},${parseInt(b, 16)})`));
      return ["--card", "--surface-2", "--bg"].map(v => { const h = getComputedStyle(document.documentElement).getPropertyValue(v).trim(); const rgb = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return Math.round(ratio(ring, rgb) * 100) / 100; });
    });
    check(c.every(x => x >= 3), `${theme}: the focus ring has ≥ 3:1 contrast with the backgrounds`, c);
    check(realErrors(log).length === 0, `${theme}: no page errors`, realErrors(log));
    await browser.close();
  }
};

// ── Chart contrast and text alternative ──
scenarios.chart = async () => {
  const scores = {};
  for (let i = -9; i <= 0; i++) scores[day(i)] = i < -6 ? { reading: [0.6], writing: [], math: [0.5] } : { reading: [], writing: [], math: [], irt: { rw: [0.4 + (i + 9) * 0.02], math: [0.35 + (i + 9) * 0.03] } };
  const tests = [{ v: 1, id: 7, date: day(-8), completedAt: 1, test: "psat89", sections: { rw: { correct: 40, total: 54, route: "harder" }, math: { correct: 30, total: 44, route: "harder" } }, modules: [] }];
  for (const theme of ["light", "dark"]) for (const vp of [[1440, 900], [390, 844]]) {
    const tag = `${theme}-${vp[0]}`;
    const { browser, page, log } = await fresh(vp, { theme, extra: { "sat-prep-scores": JSON.stringify(scores), "sat-prep-tests": JSON.stringify(tests) } });
    const r = await page.evaluate(() => {
      const svg = document.getElementById("progressSvg");
      const parse = (c) => c.match(/[\d.]+/g).slice(0, 3).map(Number);
      const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return Math.round((x + 0.05) / (y + 0.05) * 100) / 100; };
      let bgEl = svg, bg = null; while (bgEl) { const b = getComputedStyle(bgEl).backgroundColor; if (b && !/rgba\(0, 0, 0, 0\)|transparent/.test(b)) { bg = parse(b); break; } bgEl = bgEl.parentElement; }
      const out = {};
      for (const el of svg.querySelectorAll(".chart-line, .chart-dot, .chart-dot-old, .chart-test")) {
        const series = el.classList.contains("chart-rw") ? "rw" : "math";
        const kind = el.classList.contains("chart-line") ? "line" : el.classList.contains("chart-dot-old") ? "old" : el.classList.contains("chart-test-old") ? "test-old" : el.classList.contains("chart-test") ? "test" : "dot";
        const prop = kind === "line" || kind === "old" || kind === "test-old" ? "stroke" : "fill";
        const k = series + " " + kind;
        out[k] = Math.min(out[k] || 99, ratio(parse(getComputedStyle(el)[prop]), bg));
      }
      const legend = [...document.querySelectorAll(".legend-rw, .legend-math")].map(e => ratio(parse(getComputedStyle(e).backgroundColor), bg));
      const label = (svg.getAttribute("aria-labelledby") || "").split(" ").map(id => (document.getElementById(id) || {}).textContent || "").join(" ");
      const titled = [...svg.querySelectorAll("circle.chart-dot")].filter(c => /(Reading and Writing|Math), .+: \d+/.test((c.querySelector("title") || {}).textContent || "")).length;
      const table = document.querySelectorAll("#chartTable tbody tr").length;
      return { contrast: out, legend, role: svg.getAttribute("role"), label, titled, dots: svg.querySelectorAll("circle.chart-dot").length, table, days: new Set(Object.keys(JSON.parse(localStorage.getItem("sat-prep-scores")))).size };
    });
    const vals = Object.values(r.contrast);
    info(`${tag}: ${JSON.stringify(r.contrast)} legend ${r.legend.join(", ")}`);
    check(vals.length >= 8 && vals.every(v => v >= 3), `${tag}: every chart series (lines, points, old-scoring points, full-test diamonds) ≥ 3:1 against the chart`, r.contrast);
    check(r.legend.every(v => v >= 3), `${tag}: legend swatches ≥ 3:1`, r.legend);
    check(r.role === "img" && /Daily progress/.test(r.label) && /Latest: Reading and Writing \d+/.test(r.label), `${tag}: the chart has an accessible name and a summary`, r.label.slice(0, 160));
    check(r.titled === r.dots && r.dots > 0, `${tag}: each new-scoring point has an accessible label (section, day, score)`, [r.titled, r.dots]);
    check(r.table === r.days, `${tag}: a data table for screen readers lists every day`, [r.table, r.days]);
    check(realErrors(log).length === 0, `${tag}: no page errors`, realErrors(log));
    if (vp[0] === 1440) await (await page.$("#progressChart")).screenshot({ path: L.SHOTS + `/desktop-test-chart-${theme}.png` });
    await browser.close();
  }
};

// ── Keyboard flows at desktop widths ──
scenarios.keys = async () => {
  for (const vp of [[1280, 800], [1024, 768]]) {
    const tag = `${vp[0]}x${vp[1]}`;
    const { browser, page, log } = await fresh(vp);
    await page.click(".section-card[data-section=math]"); await L.waitScreen(page, "quiz", 60000);
    await L.noTyped(page);
    await page.focus("#questionCard");
    await page.keyboard.press("b");
    let st = await page.evaluate(() => ({ sel: qStates[currentIndex].selected, pressed: document.querySelectorAll("#options .option")[1].getAttribute("aria-pressed") }));
    check(st.sel === 1 && st.pressed === "true", `${tag}: B selects choice B`, st);
    await page.keyboard.press("3");
    check(await page.evaluate(() => qStates[currentIndex].selected) === 2, `${tag}: 3 selects choice C`);
    await page.keyboard.down("Shift"); await page.keyboard.press("A"); await page.keyboard.up("Shift");
    check(await page.evaluate(() => qStates[currentIndex].struck[0]), `${tag}: Shift+A crosses out choice A`);
    await page.keyboard.press("f");
    check(await page.evaluate(() => qStates[currentIndex].flagged && document.getElementById("flagBtn").getAttribute("aria-pressed") === "true"), `${tag}: F marks for review`);
    await page.keyboard.press("h");
    check(await page.evaluate(() => !document.getElementById("hintBox").hidden), `${tag}: H shows the hint`);
    await page.keyboard.press("Enter");
    st = await page.evaluate(() => ({ answered: !!qStates[0].answer, feedback: !document.getElementById("feedback").hidden, focus: document.activeElement.id }));
    check(st.answered && st.feedback && st.focus === "nextBtn", `${tag}: Enter submits, feedback shows, focus on Next`, st);
    await sleep(450);
    await page.keyboard.press("Enter");
    check(await page.evaluate(() => currentIndex === 1 && document.getElementById("feedback").hidden), `${tag}: Enter goes to the next question`);
    // Shortcut list: opens from the bottom bar, Esc closes it without leaving the set.
    const kbdShown = await page.$eval("#kbdToggle", el => getComputedStyle(el).display !== "none");
    check(kbdShown, `${tag}: a Shortcuts button in the bottom bar`);
    await page.click("#kbdToggle");
    const open = await page.evaluate(() => ({ shown: getComputedStyle(document.getElementById("kbdHint")).display !== "none", exp: document.getElementById("kbdToggle").getAttribute("aria-expanded"), text: document.getElementById("kbdHint").textContent }));
    check(open.shown && open.exp === "true" && /Shift/.test(open.text) && /Esc/.test(open.text), `${tag}: the shortcut list opens`, open);
    page._dialogAction = "dismiss"; log.lastDialog = null;
    await page.keyboard.press("Escape");
    const after = await page.evaluate(() => ({ closed: getComputedStyle(document.getElementById("kbdHint")).display === "none", quiz: !document.getElementById("quiz").hidden }));
    check(after.closed && after.quiz && !log.lastDialog, `${tag}: Esc closes the shortcut list and stays in the set`, { ...after, dialog: log.lastDialog });
    // Navigator: Esc closes it; Esc again asks to leave.
    await page.click("#navToggle");
    await page.keyboard.press("Escape");
    check(await page.evaluate(() => document.getElementById("navPanel").hidden && document.activeElement.id === "navToggle"), `${tag}: Esc closes the navigator, focus back on its button`);
    await page.keyboard.press("Escape");
    check(/Leave this set/.test(log.lastDialog || ""), `${tag}: Esc asks before leaving a started set`, log.lastDialog);
    page._dialogAction = "accept";
    await page.keyboard.press("Escape"); await L.waitScreen(page, "landing");
    // Tooltips name the shortcuts.
    const titles = await page.evaluate(() => ["flagBtn", "hintBtn", "submitBtn", "nextBtn", "backBtn", "strikeModeBtn"].map(id => document.getElementById(id).title));
    check(/\(F\)/.test(titles[0]) && /\(H\)/.test(titles[1]) && /Enter/.test(titles[2]) && /Enter/.test(titles[3]) && /Esc/.test(titles[4]) && /Shift/.test(titles[5]), `${tag}: tooltips show the keyboard shortcuts`, titles);
    // Full test: letter + Enter moves on; Back keeps the answer.
    await page.click("#ftStart"); await L.waitScreen(page, "testIntro");
    await page.click("#tiStart"); await L.waitScreen(page, "quiz", 60000);
    await page.focus("#questionCard");
    await page.keyboard.press("c"); await page.keyboard.press("Enter");
    const t = await page.evaluate(() => ({ i: currentIndex, prev: qStates[0].selected }));
    check(t.i === 1 && t.prev === 2, `${tag}: in a test module, C then Enter answers and moves on`, t);
    check(realErrors(log).length === 0, `${tag}: no page errors`, realErrors(log));
    await browser.close();
  }
};

// ── Phones keep their layout ──
scenarios.phone = async () => {
  for (const vp of [[390, 844], [360, 640]]) {
    const tag = `${vp[0]}x${vp[1]}`;
    const { browser, page, log } = await fresh(vp);
    await page.click(".section-card[data-section=rw]"); await L.waitScreen(page, "quiz", 60000);
    await longPassage(page);
    await page.evaluate(() => { selectOption(0); window.scrollTo(0, 0); }); await sleep(300);
    const r = await page.evaluate(() => ({
      position: getComputedStyle(document.getElementById("quiz")).position,
      pageScrolls: document.documentElement.scrollHeight > innerHeight,
      bar: !document.getElementById("floatDock").hidden,
      feedbackAfterActions: !!(document.querySelector(".quiz-actions").compareDocumentPosition(document.getElementById("feedback")) & Node.DOCUMENT_POSITION_FOLLOWING),
      kbdToggle: getComputedStyle(document.getElementById("kbdToggle")).display,
    }));
    check(r.position !== "fixed" && r.pageScrolls && r.bar && r.feedbackAfterActions && r.kbdToggle === "none", `${tag}: one scrolling column, floating Submit bar, feedback after the buttons`, r);
    check(realErrors(log).length === 0, `${tag}: no page errors`, realErrors(log));
    await browser.close();
  }
};

(async () => {
  const only = process.argv.slice(2);
  for (const [name, fn] of Object.entries(scenarios)) {
    if (only.length && !only.includes(name)) continue;
    console.log("\n== " + name + " ==");
    try { await fn(); } catch (e) { check(false, name + " crashed", String(e && e.stack || e).split("\n").filter(l => !l.includes("node_modules")).join(" | ").slice(0, 600)); }
  }
  process.exit(L.summary() ? 1 : 0);
})();
