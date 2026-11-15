#!/usr/bin/env node
/*
 * Tester's checks of the desktop-first redesign (Phase 4), independent of desktop-test.js.
 * Desmos is loaded LIVE (needs the internet) in the "panels" scenario.
 *
 *   node tests/desktop-retest-test.js [scenario ...]     (BASE_URL to test another server)
 *
 *   bars      top/bottom bar items never overlap or clip, 768–1920px, practice and test mode,
 *             M and L text, light; tap targets with a fine and a coarse pointer
 *   panes     R&W split: wheel and keyboard scrolling stay inside a pane, the page never scrolls;
 *             divider ARIA, arrows/Home/End/double-click, saved split, reload
 *   feedback  a very long explanation: feedback scrolls into view in the question pane, Next on screen
 *   panels    live Desmos: drag the divider and the panel edge across the calculator, ⇄ side switch,
 *             Desmos fills its panel after each change; reference panel; saved width after a smaller window
 *   keys      keyboard-only: Tab order on the quiz screen, a whole set with the keyboard, focus after
 *             screen changes, navigator popover, Esc
 *   a11y      chart name/description/table/labels; text contrast of every visible text in the quiz
 *             bars, panes, results and landing (light and dark)
 *   tablet    touch iPad 768x1024 and 1024x768 (pointer: coarse): bars, targets, stacked vs split
 *   dblbar    double click on Submit (desktop bottom bar) never skips the feedback
 *   Round 2: keyscroll (exact key scrolling, Space, typed answers), select (selection, copy, landmarks),
 *   resize (across 768/1024 mid-set and mid-module), calcstack (1024–1100 stacking), testscreens
 *   (intro / review grid / break and the test rules), items (grip ARIA, 1920 split, weak-spots hint,
 *   sticky results card, chart name)
 */
const L = require("./lib");
const { check, info, sleep, BASE } = L;

async function fresh(vp, { theme = "light", fontSize = "m", extra = {}, touch = false, blockDesmos = false } = {}) {
  const { browser } = await L.launch();
  const page = await browser.newPage();
  await page.setViewport({ width: vp[0], height: vp[1], isMobile: touch, hasTouch: touch });
  const log = L.instrument(page);
  if (blockDesmos) { await page.setRequestInterception(true); page.on("request", r => (r.url().includes("desmos.com") ? r.abort() : r.continue())); }
  await page.goto(BASE + "x", { waitUntil: "domcontentloaded" }).catch(() => {});
  await page.evaluate((theme, fontSize, extra) => {
    localStorage.clear();
    localStorage.setItem("sat-prep-settings", JSON.stringify({ theme, fontSize }));
    localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true, test: "sat", targetScore: 1200, testDate: "2027-03-01" }));
    for (const [k, v] of Object.entries(extra)) localStorage.setItem(k, v);
  }, theme, fontSize, extra);
  await page.goto(BASE, { waitUntil: "networkidle0" });
  page._dialogAction = "accept";
  return { browser, page, log };
}
// ERR_FAILED: the Desmos script, blocked on purpose in some scenarios (the message has no URL).
const realErrors = (log) => log.errors.concat(log.console.filter(c => /^error/.test(c) && !/404|favicon|desmos|net::ERR_FAILED/i.test(c)));
const startSet = async (page, section) => { await page.click(`.section-card[data-section=${section}]`); await L.waitScreen(page, "quiz", 60000); };
const putQuestion = (page, pick) => page.evaluate((pick) => {
  const qs = pick === "longPassage" ? sectionData.reading.questions : sectionData.math.questions;
  let q;
  if (pick === "longPassage") { q = qs[0]; for (const x of qs) if ((x.passage || "").length > (q.passage || "").length) q = x; q = { ...q, passage: Array(Math.max(6, Math.ceil(6000 / q.passage.length))).fill(q.passage).join("\n\n") }; } // fixture: at least ~6000 characters, so the passage is several pages tall whatever the longest bank passage is
  else if (pick === "figure") q = qs.find(x => x.fig && x.fig.type === "xy" && !x._spr);
  else if (pick === "table") q = qs.find(x => x.fig && x.fig.type === "table" && !x._spr);
  else q = qs.find(x => !x.fig && !x._spr && x.question.length > 150);
  currentQuestions[currentIndex] = { ...q }; qStates[currentIndex] = newQState(q); renderQuestion();
  return q._id;
}, pick);
// Boxes of visible elements in a list of selectors.
const boxes = (page, sels) => page.evaluate((sels) => sels.map(s => {
  const e = document.querySelector(s);
  if (!e || e.hidden || e.closest("[hidden]")) return null;
  const r = e.getBoundingClientRect(); if (!r.width) return null;
  const cs = getComputedStyle(e);
  return { s, l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height, clip: e.scrollWidth > e.clientWidth + 1 && (cs.overflow === "hidden" || cs.textOverflow === "ellipsis"), vis: cs.visibility !== "hidden" && cs.display !== "none" };
}).filter(Boolean), sels);
const overlaps = (bs) => { const out = []; for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) { const a = bs[i], b = bs[j]; if (a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1) out.push(a.s + " × " + b.s); } return out; };
const TOP = ["#backBtn", "#sectionLabel", "#setTimer", "#testTimerWrap", "#flagBtn", "#strikeModeBtn", "#hintBtn", "#calcBtn", "#refBtn"];
const BOTTOM = ["#kbdToggle", "#navToggle", "#testBackBtn", "#submitBtn", "#nextBtn", "#testNextBtn"];

const scen = {};

scen.bars = async () => {
  for (const fs of ["m", "l"]) {
    for (const w of [768, 820, 900, 1023, 1024, 1100, 1199, 1200, 1280, 1366, 1439, 1440, 1920]) {
      const { browser, page, log } = await fresh([w, 800], { fontSize: fs, blockDesmos: true });
      const res = [];
      // practice math (all tools incl. calc/ref) and a full-test module (timer + Hide + Back)
      await startSet(page, "math"); await putQuestion(page, "figure");
      const bt = await boxes(page, TOP), bb = await boxes(page, BOTTOM);
      res.push(["practice", overlaps(bt), overlaps(bb), bt.filter(b => b.clip).map(b => b.s), bt.concat(bb).filter(b => b.r > w + 1 || b.l < -1).map(b => b.s)]);
      await page.click("#backBtn"); await L.waitScreen(page, "landing");
      await page.click("#ftStart"); await L.waitScreen(page, "testIntro"); await page.click("#tiStart"); await L.waitScreen(page, "quiz", 60000);
      await page.evaluate(() => goToQuestion(1));
      const tt = await boxes(page, TOP), tb = await boxes(page, BOTTOM);
      const label = await page.$eval("#sectionLabel", e => ({ text: e.textContent, clipped: e.scrollWidth > e.clientWidth + 1 }));
      res.push(["test", overlaps(tt), overlaps(tb), tt.filter(b => b.clip).map(b => b.s).concat(label.clipped ? ["label '" + label.text + "' truncated"] : []), tt.concat(tb).filter(b => b.r > w + 1 || b.l < -1).map(b => b.s)]);
      for (const [mode, ot, ob, clip, out] of res) {
        check(ot.length === 0 && ob.length === 0 && out.length === 0, `${w}px ${fs.toUpperCase()} ${mode}: no overlapping or off-screen bar controls`, { ot, ob, out });
        if (clip.length) info(`${w}px ${fs.toUpperCase()} ${mode}: truncated: ${clip.join(", ")}`);
      }
      if (w === 768 || w === 1024 || w === 1920) await L.shot(page, `dt-bars-${w}-${fs}`, false);
      check(realErrors(log).length === 0, `${w}px ${fs}: no page errors`, realErrors(log));
      await browser.close();
    }
  }
};

scen.panes = async () => {
  const { browser, page, log } = await fresh([1280, 800]);
  await startSet(page, "rw"); await putQuestion(page, "longPassage");
  const st0 = await page.evaluate(() => ({ page: document.scrollingElement.scrollHeight > innerHeight + 1, stim: stimulusPane.scrollHeight > stimulusPane.clientHeight, item: itemPane.scrollHeight, itemC: itemPane.clientHeight }));
  check(!st0.page && st0.stim, "long passage: the page doesn't scroll, the passage pane does", st0);
  // wheel over the passage
  const sp = await page.$eval("#stimulusPane", e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.move(sp[0], sp[1]); await page.mouse.wheel({ deltaY: 600 }); await sleep(400);
  const st1 = await page.evaluate(() => ({ stim: stimulusPane.scrollTop, item: itemPane.scrollTop, win: scrollY }));
  check(st1.stim > 0 && st1.item === 0 && st1.win === 0, "wheel over the passage scrolls only the passage", st1);
  // keyboard: Tab until the passage pane (or something in it) has focus, then PageDown / arrows
  await page.evaluate(() => { stimulusPane.scrollTop = 0; document.activeElement.blur(); });
  const tabStops = [];
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press("Tab");
    const a = await page.evaluate(() => { const e = document.activeElement; return (e.id ? "#" + e.id : e.tagName.toLowerCase() + "." + [...e.classList].join(".")) + (e.closest("#stimulusPane") ? "[in passage]" : ""); });
    tabStops.push(a);
  }
  info("Tab order on an R&W question at 1280: " + tabStops.join(" → "));
  const passageFocusable = tabStops.some(s => /stimulusPane|\[in passage\]/.test(s));
  let kbScroll = null;
  if (passageFocusable) {
    await page.evaluate(() => { stimulusPane.focus(); });
    await page.keyboard.press("PageDown"); await page.keyboard.press("ArrowDown"); await sleep(400);
    kbScroll = await page.evaluate(() => stimulusPane.scrollTop);
  }
  check(passageFocusable && kbScroll > 0, "keyboard-only: the passage pane can be reached with Tab and scrolled with PageDown/arrows", { passageFocusable, kbScroll });
  // Click in the passage text, then arrows (mouse + keyboard users)
  await page.evaluate(() => { stimulusPane.scrollTop = 0; });
  await page.mouse.click(sp[0], sp[1]); await page.keyboard.press("PageDown"); await sleep(400);
  const clickScroll = await page.evaluate(() => ({ stim: stimulusPane.scrollTop, idx: currentIndex, sel: qStates[currentIndex].selected }));
  check(clickScroll.stim > 0, "after clicking in the passage, PageDown scrolls the passage", clickScroll);
  // Divider ARIA + keys
  const aria = await page.$eval("#paneDivider", e => ({ role: e.getAttribute("role"), tab: e.tabIndex, label: e.getAttribute("aria-label"), now: e.getAttribute("aria-valuenow"), min: e.getAttribute("aria-valuemin"), max: e.getAttribute("aria-valuemax"), text: e.getAttribute("aria-valuetext"), orient: e.getAttribute("aria-orientation"), controls: e.getAttribute("aria-controls") }));
  info("divider: " + JSON.stringify(aria));
  check(aria.role === "separator" && aria.tab === 0 && aria.label && aria.now === "50" && aria.min === "30" && aria.max === "70" && aria.orient === "vertical", "divider: focusable separator with label and value 30–70", aria);
  await page.focus("#paneDivider");
  const width = () => page.$eval("#stimulusPane", e => Math.round(e.getBoundingClientRect().width));
  const w50 = await width();
  await page.keyboard.press("ArrowRight"); const w55 = await width(); const v55 = await page.$eval("#paneDivider", e => e.getAttribute("aria-valuenow"));
  await page.keyboard.press("End"); const v70 = await page.$eval("#paneDivider", e => e.getAttribute("aria-valuenow"));
  await page.keyboard.press("Home"); const v30 = await page.$eval("#paneDivider", e => e.getAttribute("aria-valuenow"));
  check(w55 > w50 && v55 === "55" && v70 === "70" && v30 === "30", "divider keys: → widens the passage by 5, End 70, Home 30", { w50, w55, v55, v70, v30 });
  // Keys on the divider must not also act as shortcuts (A–D, Enter)
  const before = await page.evaluate(() => qStates[currentIndex].selected);
  // drag
  const d = await page.$eval("#paneDivider", e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.move(d[0], d[1]); await page.mouse.down(); await page.mouse.move(d[0] + 300, d[1], { steps: 10 }); await page.mouse.up(); await sleep(200);
  const dragged = await page.evaluate(() => ({ v: paneDivider.getAttribute("aria-valuenow"), saved: JSON.parse(localStorage.getItem("sat-prep-layout") || "{}") }));
  check(+dragged.v > 30 && dragged.saved.split === +dragged.v, "drag the divider: the split follows and is saved", dragged);
  await page.mouse.click(d[0] + 300 > 0 ? (await page.$eval("#paneDivider", e => e.getBoundingClientRect().left + 6)) : 0, d[1], { clickCount: 2 }); await sleep(150);
  const dbl = await page.evaluate(() => ({ v: paneDivider.getAttribute("aria-valuenow"), saved: JSON.parse(localStorage.getItem("sat-prep-layout") || "{}").split }));
  check(dbl.v === "50" && dbl.saved === 50, "double-click the divider resets to 50/50 (saved)", dbl);
  await page.focus("#paneDivider"); await page.keyboard.press("End");
  await page.reload({ waitUntil: "networkidle0" }); await startSet(page, "rw"); await putQuestion(page, "longPassage");
  const reloaded = await page.evaluate(() => ({ v: paneDivider.getAttribute("aria-valuenow"), w: Math.round(stimulusPane.getBoundingClientRect().width), total: Math.round(questionCard.getBoundingClientRect().width) }));
  check(reloaded.v === "70" && reloaded.w > reloaded.total * 0.6, "split kept after reload", reloaded);
  // Corrupt layout value
  await page.evaluate(() => localStorage.setItem("sat-prep-layout", "{not json"));
  await page.reload({ waitUntil: "networkidle0" });
  check(await page.evaluate(() => !document.getElementById("landing").hidden), "corrupt sat-prep-layout: page still loads");
  await page.evaluate(() => localStorage.setItem("sat-prep-layout", JSON.stringify({ split: "abc", panelW: -5, panelLeft: "yes" })));
  await page.reload({ waitUntil: "networkidle0" }); await startSet(page, "rw"); await putQuestion(page, "longPassage");
  check(await page.$eval("#paneDivider", e => e.getAttribute("aria-valuenow")) === "50", "nonsense layout values fall back to 50/50");
  // Smaller window: 1280 → 1024 → 900 (stacked) → back
  for (const w of [1024, 900, 1280]) {
    await page.setViewport({ width: w, height: 768 }); await sleep(300);
    const s = await page.evaluate(() => ({ grid: getComputedStyle(questionCard).display, divider: getComputedStyle(paneDivider).display, page: document.scrollingElement.scrollHeight > innerHeight + 1, scrollX: document.scrollingElement.scrollWidth > innerWidth, cardScroll: getComputedStyle(questionCard).overflowY, submitVisible: (() => { const r = submitBtn.getBoundingClientRect(); return r.bottom <= innerHeight && r.top >= 0; })() }));
    check(!s.page && !s.scrollX && s.submitVisible && (w >= 1024 ? s.grid === "grid" && s.divider === "block" : s.divider === "none"), `resize to ${w}: ${w >= 1024 ? "split" : "stacked"}, no page scroll, Submit on screen`, s);
  }
  await L.shot(page, "dt-panes-1280", false);
  check(realErrors(log).length === 0, "panes: no page errors", realErrors(log));
  await browser.close();
};

scen.feedback = async () => {
  for (const vp of [[1280, 800], [1024, 768], [1920, 1080], [800, 1000]]) {
    const { browser, page, log } = await fresh(vp);
    await startSet(page, "rw"); await putQuestion(page, "longPassage");
    await page.evaluate(() => { const q = currentQuestions[currentIndex]; q.explanation = Array(25).fill(q.explanation || "Long explanation.").join(" "); });
    await page.evaluate(() => { itemPane.scrollTop = 0; questionCard.scrollTop = 0; });
    await L.answer(page, false); await sleep(400);
    const r = await page.evaluate(() => {
      const f = feedback.getBoundingClientRect(), n = nextBtn.getBoundingClientRect();
      const pane = getComputedStyle(itemPane).overflowY === "auto" ? itemPane : questionCard;
      const p = pane.getBoundingClientRect();
      return { fTop: Math.round(f.top), fBottom: Math.round(f.bottom), pTop: Math.round(p.top), pBottom: Math.round(p.bottom), next: n.bottom <= innerHeight && n.top >= 0 && n.width > 0, scrolled: pane.scrollTop, canScroll: pane.scrollHeight - pane.clientHeight - pane.scrollTop, focus: document.activeElement.id, page: document.scrollingElement.scrollHeight > innerHeight + 1 };
    });
    check(r.fTop >= r.pTop - 1 && r.fTop < r.pBottom - 40 && r.next && !r.page, `${vp.join("x")}: long feedback scrolled into the pane (its top visible), Next on screen, no page scroll`, r);
    check(r.canScroll > 0 || r.fBottom <= r.pBottom, `${vp.join("x")}: the rest of the long explanation can be scrolled to in the pane`, r);
    await L.shot(page, `dt-feedback-${vp.join("x")}`, false);
    // Keyboard: the focused Next; can the student scroll the explanation without leaving Next? (PageDown on Next)
    check(realErrors(log).length === 0, `${vp.join("x")} feedback: no page errors`, realErrors(log));
    await browser.close();
  }
};

scen.panels = async () => {
  for (const vp of [[1280, 800], [1920, 1080], [1024, 768]]) {
    const tag = vp.join("x");
    const { browser, page, log } = await fresh(vp);
    await startSet(page, "math"); await putQuestion(page, "figure");
    await page.click("#calcBtn");
    const ok = await page.waitForFunction(() => typeof calculator !== "undefined" && calculator && document.querySelector("#calcContainer .dcg-container"), { timeout: 30000 }).then(() => true).catch(() => false);
    check(ok, `${tag}: live Desmos loads in the side panel`);
    if (!ok) { info(await page.$eval("#calcStatus", e => e.textContent)); await browser.close(); continue; }
    await sleep(800);
    const geo = () => page.evaluate(() => {
      const p = calcPanel.getBoundingClientRect(), c = document.querySelector("#calcContainer .dcg-container").getBoundingClientRect(), q = questionCard.getBoundingClientRect();
      const s = submitBtn.getBoundingClientRect();
      const sHit = document.elementFromPoint(s.left + s.width / 2, s.top + s.height / 2);
      const opts = [...document.querySelectorAll("#options .option")].map(o => { const r = o.getBoundingClientRect(); const h = document.elementFromPoint(Math.min(r.right - 4, innerWidth - 2), r.top + r.height / 2); return !!h && o.contains(h); });
      return { panel: [Math.round(p.left), Math.round(p.width)], desmos: [Math.round(c.left), Math.round(c.width), Math.round(c.height)], card: [Math.round(q.left), Math.round(q.right)], overlap: q.right > p.left + 1 && q.left < p.right - 1, submitTop: !!sHit && (sHit === submitBtn || submitBtn.contains(sHit)), optsTop: opts.every(Boolean), stim: Math.round(stimulusPane.getBoundingClientRect().width), item: Math.round(itemPane.getBoundingClientRect().width), saved: JSON.parse(localStorage.getItem("sat-prep-layout") || "{}") };
    });
    const g0 = await geo();
    info(`${tag} calculator open: ${JSON.stringify(g0)}`);
    const fits = (g) => Math.abs(g.desmos[1] - g.panel[1]) <= 24 && Math.abs(g.desmos[0] - g.panel[0]) <= 24;
    check(!g0.overlap && g0.submitTop && g0.optsTop && fits(g0), `${tag}: panel beside the question (no overlap), choices and Submit clickable, Desmos fills the panel`, g0);
    if (vp[0] === 1024) check(g0.item >= 320 && g0.stim >= 240, `${tag}: with the calculator open the figure and question panes stay usable (≥ 240 / 320px)`, g0);
    await L.shot(page, `dt-desmos-${tag}`, false);
    // drag the panel edge across the Desmos area (to the right = narrower when docked right)
    const edge = await page.$eval("#calcPanel .panel-resize", e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    await page.mouse.move(edge[0], edge[1]); await page.mouse.down();
    await page.mouse.move(edge[0] + 150, edge[1] + 30, { steps: 12 }); // over the calculator
    await page.mouse.move(edge[0] - 120, edge[1], { steps: 12 });       // back over the question
    await page.mouse.up(); await sleep(600);
    const g1 = await geo();
    check(Math.abs(g1.panel[1] - (g0.panel[1] + 120)) <= 8 || g1.panel[1] === Math.max(300, Math.round(vp[0] * 0.6)), `${tag}: dragging the panel edge across Desmos and back tracks the pointer (+120px)`, { before: g0.panel, after: g1.panel });
    check(fits(g1) && !g1.overlap && g1.saved.panelW === g1.panel[1], `${tag}: after the drag Desmos fills the panel, the question moves aside, the width is saved`, g1);
    // drag the pane divider while Desmos is open, crossing the calculator
    const dv = await page.$eval("#paneDivider", e => { const r = e.getBoundingClientRect(); return r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null; });
    if (dv) {
      await page.mouse.move(dv[0], dv[1]); await page.mouse.down(); await page.mouse.move(g1.panel[0] + 100, dv[1], { steps: 15 }); await page.mouse.move(dv[0] - 60, dv[1], { steps: 8 }); await page.mouse.up(); await sleep(300);
      const after = await page.evaluate(() => ({ v: paneDivider.getAttribute("aria-valuenow"), resizing: document.body.classList.contains("resizing") }));
      check(!after.resizing && +after.v < 50, `${tag}: dragging the pane divider over Desmos and back works and ends cleanly`, after);
    }
    // ⇄
    await page.click("#calcPanel [data-dock]"); await sleep(700);
    const g2 = await geo();
    check(g2.panel[0] <= 1 && fits(g2) && !g2.overlap && g2.submitTop && g2.saved.panelLeft === true, `${tag}: ⇄ moves the panel left; Desmos follows; the question moves right`, g2);
    const lbl = await page.$eval("#calcPanel [data-dock]", e => e.getAttribute("aria-label"));
    check(/right/.test(lbl), `${tag}: ⇄ label now says it moves the panel right`, lbl);
    await L.shot(page, `dt-desmos-left-${tag}`, false);
    // Desmos keeps working: type an expression
    const typed = await page.evaluate(() => { try { calculator.setExpression({ id: "t", latex: "y=2x+1" }); return calculator.getExpressions().some(e => e.latex === "y=2x+1"); } catch (e) { return String(e); } });
    check(typed === true, `${tag}: Desmos still takes expressions after the moves`, typed);
    // close, open reference: same side, same width
    await page.click("#calcClose"); await page.click("#refBtn"); await sleep(300);
    const ref = await page.evaluate(() => { const p = refPanel.getBoundingClientRect(), q = questionCard.getBoundingClientRect(); return { left: Math.round(p.left), w: Math.round(p.width), overlap: q.left < p.right - 1 && q.right > p.left + 1, scroll: refPanel.scrollHeight > refPanel.clientHeight ? "panel scrolls" : "fits", focus: document.activeElement && (document.activeElement.id || document.activeElement.className) }; });
    check(ref.left <= 1 && !ref.overlap, `${tag}: reference panel opens on the saved side without covering the question`, ref);
    await L.shot(page, `dt-reference-${tag}`, false);
    await page.keyboard.press("Escape"); await sleep(200);
    const back = await page.evaluate(() => ({ open: !refPanel.hidden, focus: document.activeElement.id }));
    check(!back.open && back.focus === "refBtn", `${tag}: Esc closes the reference panel and focus returns to its button`, back);
    // A much smaller window with a saved wide panel
    await page.evaluate(() => setPanelWidth(1100, true));
    await page.click("#calcBtn"); await sleep(500);
    await page.setViewport({ width: 1024, height: 700 }); await sleep(800);
    const g3 = await geo();
    check(g3.panel[1] <= Math.round(1024 * 0.6) + 1 && !g3.overlap && g3.submitTop && fits(g3), `${tag}→1024: a saved wide panel is narrowed to ≤ 60% and Desmos refits`, g3);
    info(`${tag}→1024 with a saved wide panel: question pane ${g3.item}px, figure pane ${g3.stim}px`);
    await page.setViewport({ width: 800, height: 900 }); await sleep(500);
    const g4 = await page.evaluate(() => { const p = calcPanel.getBoundingClientRect(), q = questionCard.getBoundingClientRect(); return { panel: [Math.round(p.left), Math.round(p.width)], card: [Math.round(q.left), Math.round(q.width)], overlap: q.right > p.left + 1 && q.left < p.right - 1 }; });
    check(!g4.overlap && g4.card[1] >= 300, `${tag}→800: the panel still leaves the question ≥ 300px`, g4);
    await page.setViewport({ width: 600, height: 900 }); await sleep(500);
    const g5 = await page.evaluate(() => ({ sheet: getComputedStyle(calcPanel).position, w: Math.round(calcPanel.getBoundingClientRect().width), vw: innerWidth }));
    check(g5.w >= g5.vw - 2, `${tag}→600 (phone): the calculator becomes the full-width sheet`, g5);
    check(realErrors(log).length === 0, `${tag} panels: no page errors`, realErrors(log));
    await browser.close();
  }
};

scen.keys = async () => {
  const { browser, page, log } = await fresh([1440, 900]);
  // Landing → Math card with the keyboard only
  const landingStops = [];
  for (let i = 0; i < 40; i++) { await page.keyboard.press("Tab"); landingStops.push(await page.evaluate(() => { const e = document.activeElement; return e.id || e.getAttribute("data-section") || e.getAttribute("data-plan-task") || e.textContent.trim().slice(0, 18); })); }
  info("landing Tab order (first 40): " + landingStops.join(" | "));
  await page.focus(".section-card[data-section=math]"); await page.keyboard.press("Enter");
  await L.waitScreen(page, "quiz", 60000); await sleep(300);
  const f0 = await page.evaluate(() => document.activeElement.id || document.activeElement.tagName);
  info("focus when the quiz opens: " + f0);
  // Tab order on the quiz
  const stops = [];
  await page.evaluate(() => document.activeElement.blur());
  for (let i = 0; i < 22; i++) { await page.keyboard.press("Tab"); stops.push(await page.evaluate(() => { const e = document.activeElement; const r = e.getBoundingClientRect(); const cy = r.top + r.height / 2; return (e.id || e.className.split(" ")[0] || e.tagName) + "@" + (e === document.body ? "none" : cy < 60 ? "top" : cy > innerHeight - 68 ? "bottom" : "middle"); })); }
  info("quiz Tab order: " + stops.join(" → "));
  // One cycle from the Menu button: the zones should run top… middle… bottom without going back.
  const start = stops.indexOf("backBtn@top"), cycle = stops.slice(start, start + 12).filter(s => !/@none/.test(s)).map(s => s.split("@")[1]);
  const rank = { top: 0, middle: 1, bottom: 2 }; let jumps = [];
  for (let i = 1; i < cycle.length; i++) if (rank[cycle[i]] < rank[cycle[i - 1]] && !(cycle[i - 1] === "bottom" && cycle[i] === "top" && i > 4)) jumps.push(stops[start + i - 1] + " → " + stops[start + i]);
  check(jumps.length === 0, "Tab order follows the screen: top bar, then the panes, then the bottom bar", { jumps, cycle: stops.slice(start, start + 12) });
  await page.evaluate(() => questionCard.focus());
  // whole set by keyboard
  for (let i = 0; i < 10; i++) {
    const q = await page.evaluate(() => ({ spr: !!currentQuestions[currentIndex]._spr, c: currentQuestions[currentIndex].correct, a: (currentQuestions[currentIndex].answers || [])[0] }));
    if (q.spr) { await page.focus("#sprInput"); await page.keyboard.type(String(q.a)); } else await page.keyboard.press("abcd"[q.c]);
    await page.keyboard.press("Enter"); await sleep(120);
    const fb = await page.evaluate(() => ({ fb: !feedback.hidden, focus: document.activeElement.id }));
    if (i === 0) check(fb.fb && fb.focus === "nextBtn", "keyboard: Enter submits; feedback shows; focus on Next", fb);
    await page.keyboard.press("Enter"); await sleep(150);
  }
  await L.waitScreen(page, "results", 5000).catch(() => {});
  const res = await page.evaluate(() => ({ screen: ["quiz", "results"].filter(i => !document.getElementById(i).hidden).join(), correct: scoreCorrect.textContent, focus: document.activeElement === document.body ? "body" : (document.activeElement.id || document.activeElement.tagName) }));
  check(res.screen === "results" && res.correct === "10", "a whole math set by keyboard only: 10/10", res);
  info("focus on the results screen: " + res.focus);
  // Results: review filter radios reachable, keyboard
  await page.focus("#results .review-details > summary"); await page.keyboard.press("Enter"); await sleep(100);
  const rf = await page.evaluate(() => ({ open: document.querySelector("#results .review-details").open, radios: document.querySelectorAll('[data-filter-for="reviewList"] input').length }));
  check(rf.open && rf.radios >= 3, "results: Review answers opens with Enter; filters present", rf);
  await page.focus('[data-filter-for="reviewList"] input[value="all"]'); await page.keyboard.press("ArrowRight"); await sleep(100);
  const flt = await page.evaluate(() => ({ filter: reviewList.dataset.filter, shown: [...reviewList.children].filter(li => getComputedStyle(li).display !== "none").length }));
  check(flt.filter === "wrong" && flt.shown === 0, "results: → on the filter switches to Missed (0 shown for a 10/10 set) ", flt);
  const empty = await page.evaluate(() => { const e = document.querySelector("#results .review-empty"); return e ? { hidden: e.hidden, text: e.textContent.trim() } : null; });
  info("Missed filter with nothing missed: " + JSON.stringify(empty));
  // Navigator popover by keyboard in a new set
  await page.click("#menuBtn"); await startSet(page, "rw");
  await page.focus("#navToggle"); await page.keyboard.press("Enter"); await sleep(150);
  const nav = await page.evaluate(() => ({ open: !navPanel.hidden, exp: navToggle.getAttribute("aria-expanded") }));
  await page.keyboard.press("Tab"); const navFocus = await page.evaluate(() => document.activeElement.closest("#navPanel") ? "in navigator" : (document.activeElement.id || document.activeElement.className));
  await page.keyboard.press("Escape"); await sleep(150);
  const navClosed = await page.evaluate(() => ({ open: !navPanel.hidden, focus: document.activeElement.id }));
  check(nav.open && nav.exp === "true" && navFocus === "in navigator" && !navClosed.open && navClosed.focus === "navToggle", "navigator: opens with Enter, Tab goes into it, Esc closes and returns focus", { nav, navFocus, navClosed });
  // Shortcuts popover by keyboard
  await page.focus("#kbdToggle"); await page.keyboard.press("Enter"); await sleep(100);
  const kb = await page.evaluate(() => ({ open: quiz.classList.contains("kbd-open"), shown: getComputedStyle(document.getElementById("kbdHint")).display }));
  await page.keyboard.press("Escape"); await sleep(100);
  const kb2 = await page.evaluate(() => ({ open: quiz.classList.contains("kbd-open"), focus: document.activeElement.id, screen: !quiz.hidden }));
  check(kb.open && kb.shown === "block" && !kb2.open && kb2.focus === "kbdToggle" && kb2.screen, "Shortcuts: opens with Enter, Esc closes it (not the quiz) and returns focus", { kb, kb2 });
  // Full test module: Back/Next by keyboard, module review, focus
  await page.keyboard.press("Escape"); await sleep(200);
  await L.waitScreen(page, "landing", 5000).catch(() => {});
  await page.focus("#ftStart"); await page.keyboard.press("Enter"); await L.waitScreen(page, "testIntro");
  const tiFocus = await page.evaluate(() => document.activeElement.id || document.activeElement.tagName);
  await page.focus("#tiStart"); await page.keyboard.press("Enter"); await L.waitScreen(page, "quiz", 60000);
  await page.keyboard.press("b"); await page.keyboard.press("Enter"); await sleep(150);
  const tq = await page.evaluate(() => ({ idx: currentIndex, focus: document.activeElement.id || document.activeElement.className }));
  info("test intro focus: " + tiFocus + "; after B + Enter in a module: " + JSON.stringify(tq));
  check(tq.idx === 1, "test module: a letter then Enter moves to the next question", tq);
  check(realErrors(log).length === 0, "keys: no page errors", realErrors(log));
  await browser.close();
};

scen.a11y = async () => {
  const day = (off) => { const x = new Date(); x.setDate(x.getDate() + off); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
  const scores = {}; for (let i = 0; i < 6; i++) scores[day(i - 6)] = i < 2 ? { reading: [], writing: [], math: [0.8], rw: [0.7] } : { reading: [], writing: [], math: [], irt: { rw: [0.5 + i * 0.01], math: [0.55] } };
  const contrastScan = (page, root) => page.evaluate((root) => {
    const parse = (s) => { const m = s.match(/[\d.]+/g); return m ? m.map(Number) : null; };
    const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const blend = (fg, bg) => { const a = fg.length > 3 ? fg[3] : 1; return [0, 1, 2].map(i => fg[i] * a + bg[i] * (1 - a)); };
    const bgOf = (el) => { const stack = []; while (el) { const c = parse(getComputedStyle(el).backgroundColor); if (c && (c.length < 4 || c[3] > 0)) { stack.push(c); if (c.length < 4 || c[3] >= 1) break; } el = el.parentElement; } let bg = [255, 255, 255]; if (stack.length && (stack[stack.length - 1].length < 4 || stack[stack.length - 1][3] >= 1)) bg = stack.pop().slice(0, 3); while (stack.length) bg = blend(stack.pop(), bg); return bg; };
    const out = [];
    const walker = document.createTreeWalker(document.querySelector(root), NodeFilter.SHOW_TEXT);
    const seen = new Set();
    while (walker.nextNode()) {
      const t = walker.currentNode; const el = t.parentElement; if (!t.textContent.trim() || seen.has(el)) continue; seen.add(el);
      if (el.closest("[hidden], .sr-only, svg") ) continue;
      const r = el.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) continue;
      const cs = getComputedStyle(el); if (cs.visibility === "hidden" || +cs.opacity === 0) continue;
      const fg = parse(cs.color); const bg = bgOf(el); const c = blend(fg, bg);
      const ratio = (Math.max(lum(c), lum(bg)) + 0.05) / (Math.min(lum(c), lum(bg)) + 0.05);
      const size = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 700;
      const need = size >= 24 || (bold && size >= 18.66) ? 3 : 4.5;
      let o = 1, p = el; while (p) { o *= +getComputedStyle(p).opacity; p = p.parentElement; }
      if (ratio < need && o > 0.95 && !(el.closest("button:disabled, .btn:disabled"))) out.push({ text: t.textContent.trim().slice(0, 30), sel: el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + "." + [...el.classList].join("."), ratio: Math.round(ratio * 100) / 100, need, size });
    }
    return out;
  }, root);
  for (const theme of ["light", "dark"]) {
    const { browser, page, log } = await fresh([1440, 900], { theme, extra: { "sat-prep-scores": JSON.stringify(scores) } });
    const ch = await page.evaluate(() => {
      const svg = document.getElementById("progressSvg");
      const lab = svg.getAttribute("aria-labelledby"), desc = svg.getAttribute("aria-describedby");
      const name = lab ? lab.split(" ").map(id => (document.getElementById(id) || {}).textContent || "").join(" ") : svg.getAttribute("aria-label");
      const tbl = document.querySelector("#chartTable table");
      const pts = [...svg.querySelectorAll("circle, path.chart-test")];
      return { role: svg.getAttribute("role"), name: (name || "").trim(), desc: desc ? (document.getElementById(desc) || {}).textContent : null, rows: tbl ? tbl.rows.length : 0, tableHidden: tbl ? getComputedStyle(tbl.closest("#chartTable")).position : null, pointsTitled: pts.every(p => p.querySelector("title")), n: pts.length,
        rw: getComputedStyle(svg.querySelector(".chart-dot.chart-rw, .chart-dot-old.chart-rw")).getPropertyValue(svg.querySelector(".chart-dot.chart-rw") ? "fill" : "stroke") };
    });
    info(`${theme} chart: ` + JSON.stringify(ch));
    check(ch.role === "img" && ch.name.length > 5 && /Latest/.test((ch.desc || "") + ch.name) && ch.rows === 7 && ch.pointsTitled, `${theme}: chart is an image with a name and description, a 6-day data table, every point labelled`, ch);
    const ax = await page.accessibility.snapshot({ interestingOnly: true });
    const find = (n, out = []) => { if (/Daily progress|score estimate per day/i.test(n.name || "")) out.push(n.role + ": " + (n.name || "").slice(0, 90)); (n.children || []).forEach(c => find(c, out)); return out; };
    info(`${theme} chart in the accessibility tree: ` + JSON.stringify(find(ax)));
    const low = await contrastScan(page, "#landing");
    check(low.length === 0, `${theme}: landing text contrast ≥ 4.5:1 (3:1 large)`, low.slice(0, 8));
    await startSet(page, "rw"); await putQuestion(page, "longPassage");
    const lowQ = await contrastScan(page, "#quiz");
    await L.answer(page, false); await sleep(300);
    const lowF = await contrastScan(page, "#quiz");
    check(lowQ.length === 0 && lowF.length === 0, `${theme}: quiz (bars, panes, feedback) text contrast`, lowQ.concat(lowF).slice(0, 8));
    check(realErrors(log).length === 0, `${theme} a11y: no page errors`, realErrors(log));
    await browser.close();
  }
};

scen.tablet = async () => {
  for (const vp of [[768, 1024], [1024, 768], [820, 1180], [1180, 820]]) {
    const tag = vp.join("x") + "-touch";
    const { browser, page, log } = await fresh(vp, { touch: true, blockDesmos: true });
    const mq = await page.evaluate(() => ({ coarse: matchMedia("(pointer: coarse)").matches, hover: matchMedia("(hover: hover)").matches }));
    info(`${tag}: ${JSON.stringify(mq)}`);
    await startSet(page, "rw"); await putQuestion(page, "longPassage");
    const t = await page.evaluate(() => {
      const small = [...document.querySelectorAll("#quiz button, #quiz [role=separator]")].filter(b => { if (b.closest("[hidden]")) return false; const r = b.getBoundingClientRect(); return r.width && (r.width < 44 || r.height < 44) && !b.classList.contains("strike-btn") && b.id !== "paneDivider"; }).map(b => (b.id || b.className.split(" ")[0]) + " " + Math.round(b.getBoundingClientRect().width) + "x" + Math.round(b.getBoundingClientRect().height));
      return { split: getComputedStyle(questionCard).display === "grid", divider: getComputedStyle(paneDivider).display, dividerW: Math.round(paneDivider.getBoundingClientRect().width), kbd: getComputedStyle(kbdToggle).display, float: !floatDock.hidden, small, page: document.scrollingElement.scrollHeight > innerHeight + 1, stim: Math.round(stimulusPane.getBoundingClientRect().width), item: Math.round(itemPane.getBoundingClientRect().width) };
    });
    info(`${tag}: ${JSON.stringify(t)}`);
    check(t.kbd === "none" && !t.float && !t.page, `${tag}: no Shortcuts button, no floating bar, the page doesn't scroll (bars fixed)`, t);
    check(t.small.length === 0, `${tag}: every quiz control is at least 44x44 with a coarse pointer`, t.small);
    if (vp[0] >= 1024) check(t.split && t.dividerW >= 12, `${tag}: split panes; the divider is ${t.dividerW}px wide (a touch target should be ~24px+)`, t);
    else check(!t.split, `${tag}: stacked panes`, t);
    // swipe in the passage scrolls only the passage (touch)
    if (t.split) {
      const sp = await page.$eval("#stimulusPane", e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
      const cdp = await page.target().createCDPSession();
      // A real touch drag (a touch-source synthesizeScrollGesture scrolls 0px on some Windows PCs).
      await page.touchscreen.touchStart(sp[0], sp[1] + 150);
      for (let k = 1; k <= 10; k++) await page.touchscreen.touchMove(sp[0], sp[1] + 150 - k * 30);
      await page.touchscreen.touchEnd();
      await sleep(400);
      const sc = await page.evaluate(() => ({ stim: stimulusPane.scrollTop, item: itemPane.scrollTop, win: scrollY }));
      check(sc.stim > 0 && sc.win === 0, `${tag}: a swipe on the passage scrolls only the passage`, sc);
      // drag the divider with touch
      const dv = await page.$eval("#paneDivider", e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: dv[0], y: dv[1] }] });
      for (let k = 1; k <= 8; k++) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: dv[0] + k * 15, y: dv[1] }] });
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await sleep(200);
      const v = await page.$eval("#paneDivider", e => e.getAttribute("aria-valuenow"));
      check(+v > 50, `${tag}: the divider can be dragged with a finger`, v);
    }
    await L.shot(page, `dt-tablet-${tag}`, false);
    // calculator on a tablet
    await page.click("#backBtn"); await L.waitScreen(page, "landing"); await startSet(page, "math"); await putQuestion(page, "figure");
    await page.click("#calcBtn"); await sleep(600);
    const c = await page.evaluate(() => { const p = calcPanel.getBoundingClientRect(), q = questionCard.getBoundingClientRect(); return { panel: [Math.round(p.left), Math.round(p.width)], card: Math.round(q.width), overlap: q.right > p.left + 1 && q.left < p.right - 1 }; });
    check(!c.overlap && c.card >= 300, `${tag}: calculator panel beside a ≥ 300px question`, c);
    await L.shot(page, `dt-tablet-calc-${tag}`, false);
    check(realErrors(log).length === 0, `${tag}: no page errors`, realErrors(log));
    await browser.close();
  }
};

scen.dblbar = async () => {
  for (const vp of [[1280, 800], [800, 1000]]) {
    const { browser, page, log } = await fresh(vp);
    await startSet(page, "rw");
    let bad = 0;
    for (let i = 0; i < 4; i++) {
      const c = await page.evaluate(() => currentQuestions[currentIndex].correct);
      await (await page.$$("#options .option"))[c].click();
      const b = await (await page.$("#submitBtn")).boundingBox();
      const before = await page.evaluate(() => currentIndex);
      await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2, { clickCount: 1 });
      await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2, { clickCount: 2 });
      await sleep(250);
      const a = await page.evaluate(() => ({ idx: currentIndex, fb: !feedback.hidden }));
      if (a.idx !== before || !a.fb) bad++;
      await page.evaluate(() => nextQuestion()); await sleep(100);
    }
    check(bad === 0, `${vp.join("x")}: double-click on Submit in the bottom bar never skips the feedback (4 tries)`, bad);
    check(realErrors(log).length === 0, `${vp.join("x")} dblbar: no page errors`, realErrors(log));
    await browser.close();
  }
};


// ── Round 2 (after the fixes) ──────────────────────────────

// Keyboard scrolling in Chrome: exact deltas (no double scrolling), Space never picks a
// choice, held arrows, typed answers, 768–1023 single column, after Next.
scen.keyscroll = async () => {
  const { browser, page, log } = await fresh([1280, 800]);
  await startSet(page, "rw"); await putQuestion(page, "longPassage");
  const st = () => page.evaluate(() => ({ stim: Math.round(stimulusPane.scrollTop), item: Math.round(itemPane.scrollTop), card: Math.round(questionCard.scrollTop), win: scrollY, sel: qStates[currentIndex].selected, focus: document.activeElement.id || document.activeElement.className, page: stimulusPane.clientHeight - 48 }));
  const sp = await page.$eval("#passageBox", e => { const r = e.getBoundingClientRect(); return [r.left + 40, r.top + 30]; });
  await page.mouse.click(sp[0], sp[1]); await sleep(150);
  const a0 = await st();
  check(a0.focus === "stimulusPane", "a click in the passage text focuses the passage pane", a0);
  await page.keyboard.press("PageDown"); await sleep(250); const a1 = await st();
  await page.keyboard.press("Space"); await sleep(250); const a2 = await st();
  await page.keyboard.down("Shift"); await page.keyboard.press("Space"); await page.keyboard.up("Shift"); await sleep(250); const a3 = await st();
  await page.keyboard.press("ArrowDown"); await sleep(250); const a4 = await st();
  check(a1.stim === a0.page && a2.stim === 2 * a0.page && a3.stim === a0.page && a4.stim === a0.page + 40 && a4.win === 0 && a4.item === 0,
    "PageDown / Space / Shift+Space / ↓ scroll the passage by exactly one page or 40px (no double scrolling), nothing else moves", { a0, a1, a2, a3, a4 });
  check(a2.sel === null && a4.sel === null, "Space on the passage never picks a choice", a4.sel);
  await page.keyboard.press("Home"); await sleep(150);
  // held arrow: 20 auto-repeats ~33ms apart
  const t0 = await st();
  for (let i = 0; i < 20; i++) { await page.keyboard.down("ArrowDown"); await sleep(33); }
  await page.keyboard.up("ArrowDown"); await sleep(200);
  const t1 = await st();
  check(t1.stim - t0.stim >= 20 * 40 - 1 || t1.stim >= (await page.evaluate(() => stimulusPane.scrollHeight - stimulusPane.clientHeight)) - 1, "holding ↓ keeps scrolling (40px per repeat)", { from: t0.stim, to: t1.stim });
  const smooth = await page.evaluate(() => getComputedStyle(stimulusPane).scrollBehavior);
  info("pane scroll-behavior: " + smooth + " (key scrolling is " + (smooth === "smooth" ? "animated" : "instant jumps, unlike Chrome's own animated key scrolling") + ")");
  await page.keyboard.press("End"); await sleep(150);
  const e1 = await st();
  check(e1.stim > a4.stim, "End goes to the bottom of the passage", e1);
  // question pane: Tab to it, Space must not select
  await page.evaluate(() => itemPane.focus()); await page.keyboard.press("Space"); await sleep(150);
  check((await st()).sel === null, "Space on the focused question pane never picks a choice", await st());
  // letters still work from a pane
  await page.keyboard.press("b"); await sleep(100);
  check((await st()).sel === 1, "B still picks choice B while a pane has focus", await st());
  // Space on a focused choice selects it (native button) — informational
  await page.keyboard.press("Enter"); await sleep(200);
  check(await page.evaluate(() => !feedback.hidden), "Enter submits from the pane", null);
  // After Next: focus on the question pane at its top, passage at its top
  await page.keyboard.press("Enter"); await sleep(250);
  const n1 = await st();
  check(/itemPane/.test(n1.focus) && n1.stim === 0 && n1.item === 0, "after Next: focus on the question pane, both panes at the top", n1);
  // Typed answers are not hijacked
  await page.click("#backBtn"); await L.waitScreen(page, "landing");
  await startSet(page, "math");
  const spr = await page.evaluate(() => { const q = sectionData.math.questions.find(x => x._spr && x.fig) || sectionData.math.questions.find(x => x._spr); currentQuestions[0] = { ...q }; qStates[0] = newQState(q); currentIndex = 0; renderQuestion(); return !!q.fig; });
  await page.focus("#sprInput");
  await page.keyboard.type("1.5"); await page.keyboard.press("Home"); await page.keyboard.type("-"); await page.keyboard.press("End"); await page.keyboard.press("Space"); await page.keyboard.press("Backspace");
  await page.keyboard.press("ArrowLeft"); await page.keyboard.press("ArrowLeft"); await page.keyboard.type("2");
  const typed = await page.evaluate(() => ({ v: document.getElementById("sprInput").value, stim: stimulusPane.scrollTop, item: itemPane.scrollTop, card: questionCard.scrollTop }));
  check(typed.v === "-12.5" && typed.stim === 0 && typed.item === 0 && typed.card === 0, "typed-answer box: Home/End/Space/arrows edit the text and scroll nothing", typed);
  // 768–1023: one scrolling column
  await page.click("#backBtn"); await L.waitScreen(page, "landing");
  await page.setViewport({ width: 900, height: 700 }); await sleep(300);
  await startSet(page, "rw"); await putQuestion(page, "longPassage");
  await page.mouse.click(...(await page.$eval("#passageBox", e => { const r = e.getBoundingClientRect(); return [r.left + 40, r.top + 30]; })));
  await page.keyboard.press("PageDown"); await page.keyboard.press("ArrowDown"); await sleep(250);
  const c1 = await st();
  check(c1.card > 0 && c1.win === 0 && c1.sel === null, "900px: keys scroll the single question column", c1);
  check(realErrors(log).length === 0, "keyscroll: no page errors", realErrors(log));
  await browser.close();
};

// Text selection and copy inside panes (the click-to-focus must not break it).
scen.select = async () => {
  const { browser, page, log } = await fresh([1280, 800]);
  await browser.defaultBrowserContext().overridePermissions(BASE.replace(/\/$/, ""), ["clipboard-read", "clipboard-write", "clipboard-sanitized-write"]);
  await startSet(page, "rw"); await putQuestion(page, "longPassage");
  const box = await page.$eval("#passageBox", e => { const r = e.getBoundingClientRect(); return [r.left + 5, r.top + 12, r.right - 20, r.top + 140]; });
  await page.mouse.move(box[0], box[1]); await page.mouse.down(); await page.mouse.move(box[2], box[3], { steps: 15 }); await page.mouse.up(); await sleep(250);
  const s1 = await page.evaluate(() => ({ len: String(getSelection()).length, focus: document.activeElement.id }));
  check(s1.len > 80, "drag-select in the passage selects text", s1);
  await page.keyboard.down("Meta"); await page.keyboard.press("c", { commands: ["Copy"] }); await page.keyboard.up("Meta"); await sleep(200);
  const clip = await page.evaluate(() => navigator.clipboard.readText().catch(e => "ERR " + e.message));
  check(clip.length > 80, "Cmd+C copies the selection", clip.slice(0, 60));
  // drag past the bottom of the pane: auto-scroll while selecting
  await page.evaluate(() => { stimulusPane.scrollTop = 0; getSelection().removeAllRanges(); });
  const pb = await page.$eval("#stimulusPane", e => { const r = e.getBoundingClientRect(); return [r.left + 60, r.top + 60, r.bottom + 30]; });
  await page.mouse.move(pb[0], pb[1]); await page.mouse.down();
  for (let i = 0; i < 25; i++) { await page.mouse.move(pb[0] + 100, pb[2] - 5 + (i % 2)); await sleep(40); }
  await page.mouse.up(); await sleep(200);
  const s2 = await page.evaluate(() => ({ len: String(getSelection()).length, scrolled: stimulusPane.scrollTop, win: scrollY }));
  check(s2.len > 200 && s2.win === 0, "drag-select past the pane's bottom edge selects on (the pane auto-scrolls, the page doesn't)", s2);
  // double-click a word, then a key: selection kept, Space doesn't select a choice
  const w = await page.$eval("#passageBox", e => { const r = e.getBoundingClientRect(); return [r.left + 30, r.top + 12]; });
  await page.evaluate(() => { stimulusPane.scrollTop = 0; }); await sleep(100);
  await page.mouse.click(w[0], w[1], { clickCount: 2 }); await sleep(150);
  const s3 = await page.evaluate(() => ({ word: String(getSelection()), sel: qStates[currentIndex].selected }));
  check(s3.word.trim().length > 0 && s3.sel === null, "double-click selects a word", s3);
  // select text in a choice? (choices are buttons: selecting is not expected) — question text:
  await page.evaluate(() => { getSelection().removeAllRanges(); itemPane.scrollTop = 0; }); await sleep(100);
  const qt = await page.$eval("#questionText", e => { const r = e.getBoundingClientRect(); return [r.left + 2, r.top + 8, r.right - 10, r.bottom - 6]; });
  await page.mouse.move(qt[0], qt[1]); await page.mouse.down(); await page.mouse.move(qt[2], qt[3], { steps: 10 }); await page.mouse.up(); await sleep(150);
  check(await page.evaluate(() => String(getSelection()).length > 20), "drag-select in the question text works");
  // landmarks
  const lm = await page.evaluate(() => [...document.querySelectorAll("main, header, nav, footer, aside, [role=region], [role=main], [role=banner], [role=navigation], [role=toolbar], section[aria-label], section[aria-labelledby]")]
    .filter(e => !e.closest("[hidden]") && e.getClientRects().length).map(e => (e.getAttribute("role") || e.tagName.toLowerCase()) + ":" + (e.getAttribute("aria-label") || (e.getAttribute("aria-labelledby") && (document.getElementById(e.getAttribute("aria-labelledby")) || {}).textContent) || e.id || "")));
  info("landmarks and regions on the R&W quiz: " + JSON.stringify(lm));
  const ax = await page.accessibility.snapshot({ interestingOnly: true });
  const roles = []; const walk = (n, d) => { if (["main", "region", "toolbar", "banner", "navigation", "complementary", "contentinfo"].includes(n.role)) roles.push(n.role + ": " + (n.name || "")); (n.children || []).forEach(c => walk(c, d + 1)); }; walk(ax, 0);
  info("accessibility-tree landmarks: " + JSON.stringify(roles));
  check(roles.some(r => /region: Passage/.test(r)) && roles.some(r => /region: Question/.test(r)), "screen readers get Passage and Question regions", roles);
  check(realErrors(log).length === 0, "select: no page errors", realErrors(log));
  await browser.close();
};

// Window resizes across 768 and 1024 mid-set and mid-module: nothing lost, duplicated or stuck.
scen.resize = async () => {
  const ids = ["navToggle", "navPanel", "feedback", "flagBtn", "submitBtn", "nextBtn", "kbdToggle", "qStrip", "itemPane", "stimulusPane"];
  const state = (page) => page.evaluate((ids) => ({
    dup: ids.filter(id => document.querySelectorAll("#" + id).length !== 1),
    fbShown: !feedback.hidden, fbParent: feedback.parentElement.id || feedback.parentElement.className,
    fbVisible: (() => { const r = feedback.getBoundingClientRect(); return !feedback.hidden && r.height > 0; })(),
    next: (() => { const r = nextBtn.getBoundingClientRect(); return !nextBtn.hidden && r.width > 0; })(),
    navOpen: !navPanel.hidden, navExp: navToggle.getAttribute("aria-expanded"), navParent: navToggle.parentElement.id || navToggle.parentElement.className,
    navVisible: (() => { const r = navPanel.getBoundingClientRect(); return !navPanel.hidden && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight + 1; })(),
    flag: flagBtn.getAttribute("aria-pressed"), flagParent: flagBtn.parentElement.id || flagBtn.parentElement.className, flagShown: flagBtn.getBoundingClientRect().width > 0,
    calc: !calcPanel.hidden, panelOpen: document.body.classList.contains("panel-open"), calcW: Math.round(calcPanel.getBoundingClientRect().width),
    overlap: (() => { if (calcPanel.hidden || innerWidth < 768) return false; const p = calcPanel.getBoundingClientRect(), q = questionCard.getBoundingClientRect(); return q.right > p.left + 1 && q.left < p.right - 1; })(),
    focus: document.activeElement === document.body ? "body" : (document.activeElement.id || document.activeElement.className),
    idx: currentIndex, sel: qStates[currentIndex].selected, scrollX: document.documentElement.scrollWidth > innerWidth,
  }), ids);
  const widths = [1280, 900, 600, 1024, 760, 1440];
  // Practice: feedback shown + navigator open + calculator open
  {
    const { browser, page, log } = await fresh([1280, 800], { blockDesmos: true });
    await startSet(page, "math"); await putQuestion(page, "figure");
    await L.answer(page, false); await sleep(200);
    await page.click("#navToggle"); await sleep(150);
    await page.click("#calcBtn"); await sleep(400);
    await page.focus("#navToggle");
    let prev = null;
    for (const w of widths) {
      await page.setViewport({ width: w, height: 800 }); await sleep(400);
      const s = await state(page);
      info(`practice @${w}: ${JSON.stringify(s)}`);
      check(s.dup.length === 0 && s.fbShown && s.fbVisible && s.next && s.idx === 0, `practice @${w}: feedback and Next still there, once`, s);
      check(s.navOpen === (s.navExp === "true"), `practice @${w}: navigator open state matches its button`, [s.navOpen, s.navExp]);
      check(s.calc === s.panelOpen && !s.overlap && !s.scrollX, `practice @${w}: calculator panel state consistent, not covering the question`, s);
      if (prev && prev.focus === "navToggle") check(s.focus === "navToggle", `practice @${w}: the focused navigator button keeps focus after moving`, s.focus);
      prev = s;
    }
    await L.shot(page, "dt-resize-practice-1440", false);
    // results buttons
    await page.click("#calcClose").catch(() => {});
    await page.setViewport({ width: 1280, height: 800 }); await sleep(300);
    await page.evaluate(() => nextQuestion()); await sleep(100);
    for (let i = 1; i < 10; i++) { await L.answer(page, true); await page.evaluate(() => nextQuestion()); await sleep(80); }
    await L.waitScreen(page, "results");
    for (const w of [1440, 600, 1100, 900]) {
      await page.setViewport({ width: w, height: 800 }); await sleep(300);
      const r = await page.evaluate(() => ({ n: document.querySelectorAll("#results .result-actions").length, btns: [...document.querySelectorAll("#results .result-actions .btn")].map(b => b.id).join(","), parent: document.querySelector("#results .result-actions").parentElement.className, visible: document.querySelector("#againBtn").getBoundingClientRect().width > 0 }));
      check(r.n === 1 && /againBtn/.test(r.btns) && /menuBtn/.test(r.btns) && r.visible && (w >= 1024 ? /result-summary/.test(r.parent) : !/result-summary/.test(r.parent)), `results @${w}: one set of buttons, in the ${w >= 1024 ? "summary column" : "phone position"}`, r);
    }
    check(realErrors(log).length === 0, "resize practice: no page errors", realErrors(log));
    await browser.close();
  }
  // Test module: mark set, navigator, strip
  {
    const { browser, page, log } = await fresh([1280, 800], { blockDesmos: true });
    await page.click("#ftStart"); await L.waitScreen(page, "testIntro"); await page.click("#tiStart"); await L.waitScreen(page, "quiz", 60000);
    await page.evaluate(() => { goToQuestion(2); selectOption(1); });
    await page.click("#flagBtn"); await sleep(100);
    for (const w of [1280, 700, 1024, 600, 1440]) {
      await page.setViewport({ width: w, height: 800 }); await sleep(400);
      const s = await state(page);
      info(`test @${w}: ${JSON.stringify({ flag: s.flag, flagParent: s.flagParent, flagShown: s.flagShown, navParent: s.navParent, dup: s.dup, sel: s.sel, idx: s.idx })}`);
      check(s.dup.length === 0 && s.flag === "true" && s.flagShown && s.sel === 1 && s.idx === 2 && (w >= 768 ? s.flagParent === "qStrip" : /q-tools/.test(s.flagParent)), `test @${w}: mark and answer kept; Mark ${w >= 768 ? "in the strip" : "in the tools"}`, s);
    }
    await page.keyboard.press("f"); await sleep(100);
    check(await page.evaluate(() => !qStates[2].flagged && flagBtn.getAttribute("aria-pressed") === "false"), "F still toggles the mark after the moves");
    const nav = await page.evaluate(() => [...document.querySelectorAll("#navGrid .nav-q")].length);
    check(nav === 27, "navigator still lists 27 questions", nav);
    check(realErrors(log).length === 0, "resize test: no page errors", realErrors(log));
    await browser.close();
  }
};

// Calculator at 1024–1100: the passage/figure stacks above the question, and comes back.
scen.calcstack = async () => {
  for (const w of [1024, 1060, 1100]) {
    const { browser, page, log } = await fresh([w, 768], { blockDesmos: true });
    await startSet(page, "math"); await putQuestion(page, "table");
    const g = () => page.evaluate(() => { const s = stimulusPane.getBoundingClientRect(), i = itemPane.getBoundingClientRect(), c = questionCard.getBoundingClientRect(); return { stacked: quiz.classList.contains("stack-panes"), stimW: Math.round(s.width), itemW: Math.round(i.width), stimAbove: s.bottom <= i.top + 1, side: s.right <= i.left + 1, card: Math.round(c.width), submit: (() => { const r = submitBtn.getBoundingClientRect(); return r.bottom <= innerHeight && r.width > 0; })(), cardScroll: questionCard.scrollHeight > questionCard.clientHeight, page: document.scrollingElement.scrollHeight > innerHeight + 1, divider: getComputedStyle(paneDivider).display }; });
    const g0 = await g();
    await page.click("#calcBtn"); await sleep(300);
    const g1 = await g();
    await page.evaluate(() => setPanelWidth(innerWidth * 0.6, true)); await sleep(300);
    const g2 = await g();
    info(`${w}: closed ${JSON.stringify(g0)} | open ${JSON.stringify(g1)} | wide ${JSON.stringify(g2)}`);
    check(g0.side && !g0.stacked, `${w}: without a panel the figure and question are side by side`, g0);
    check((g1.stacked ? g1.stimAbove : g1.side && g1.stimW >= 240 && g1.itemW >= 320) && g1.submit && !g1.page, `${w}: calculator open: side by side with ≥ 240/320px, or stacked; Submit on screen`, g1);
    check(g2.stacked && g2.stimAbove && g2.divider === "none" && g2.submit && !g2.page, `${w}: wide panel: figure stacked above the question, no divider, one scroll column`, g2);
    await L.shot(page, `dt-calcstack-${w}`, false);
    // keyboard scroll in stacked mode
    await page.evaluate(() => itemPane.focus()); await page.keyboard.press("PageDown"); await sleep(200);
    const ks = await page.evaluate(() => ({ card: questionCard.scrollTop, item: itemPane.scrollTop, stim: stimulusPane.scrollTop }));
    check(ks.card > 0 || ks.item > 0 || !g2.cardScroll, `${w}: stacked: PageDown scrolls the column`, ks);
    await page.click("#calcClose"); await sleep(300);
    const g3 = await g();
    check(!g3.stacked && g3.side, `${w}: closing the panel puts them side by side again`, g3);
    await page.click("#calcBtn"); await sleep(300);
    check((await g()).stacked, `${w}: reopening the (saved wide) panel stacks again`);
    await page.setViewport({ width: 1700, height: 900 }); await sleep(400);
    const g4 = await g();
    check(!g4.stacked && g4.side, `${w}→1700: a wider window puts them side by side again`, g4);
    check(realErrors(log).length === 0, `${w} calcstack: no page errors`, realErrors(log));
    await browser.close();
  }
};

// Full-test screens and rules: intro, module strip, review grid, break clock; timer runs on
// review, auto-submit from review, no way back to Module 1.
scen.testscreens = async () => {
  for (const vp of [[1024, 768], [1440, 900], [1920, 1080], [390, 844], [360, 640]]) {
    const tag = vp.join("x");
    const { browser, page, log } = await fresh(vp, { touch: vp[0] < 768, blockDesmos: true });
    await page.click("#ftStart"); await L.waitScreen(page, "testIntro");
    const intro = await page.evaluate(() => { const g = document.getElementById("tiGlance"); return { glance: !!g && getComputedStyle(g).display !== "none" && g.getBoundingClientRect().width > 0, items: g ? g.querySelectorAll("dt").length : 0, start: (() => { const r = tiStart.getBoundingClientRect(); return r.bottom <= innerHeight && r.width > 0; })(), scrollX: document.documentElement.scrollWidth > innerWidth }; });
    check((vp[0] >= 1024 ? intro.glance && intro.items >= 3 : true) && intro.start && !intro.scrollX, `${tag}: test intro ${vp[0] >= 1024 ? "has the at-a-glance panel" : ""}, Start on screen`, intro);
    await L.shot(page, `dt-intro-${tag}`, false);
    await page.click("#tiStart"); await L.waitScreen(page, "quiz", 60000);
    const top = await page.evaluate(() => ({ label: document.getElementById("sectionLabel").textContent, strip: !qStrip.hidden && qStrip.getBoundingClientRect().width > 0, stripNum: document.getElementById("qStripNum").textContent }));
    check(/Module 1/.test(top.label) && (vp[0] >= 768 ? top.strip && top.stripNum === "1" : !top.strip), `${tag}: module label "${top.label}"; number/mark strip ${vp[0] >= 768 ? "shown" : "hidden on phones"}`, top);
    // answer some, mark some, open review
    await page.evaluate(() => { for (let i = 0; i < 20; i++) { goToQuestion(i); if (i % 6 !== 5) selectOption(currentQuestions[i]._spr ? 0 : currentQuestions[i].correct); if (i % 7 === 3) toggleFlag(); } goToQuestion(0); });
    await page.evaluate(() => showModuleReview()); await L.waitScreen(page, "moduleReview");
    const t1 = await page.evaluate(() => fullTest.modules[fullTest.mod].remainingMs);
    await sleep(1600);
    const rv = await page.evaluate(() => {
      const boxes = [...document.querySelectorAll("#mrGrid .nav-q")]; const sub = document.getElementById("mrSubmit").getBoundingClientRect();
      return { n: boxes.length, open: boxes.filter(b => b.classList.contains("open")).length, flagged: boxes.filter(b => b.classList.contains("flagged")).length, rows: new Set(boxes.map(b => Math.round(b.getBoundingClientRect().top))).size, submitVisible: sub.bottom <= innerHeight && sub.width > 0, legend: !!document.querySelector("#moduleReview .nav-legend, #moduleReview [class*=legend]"), scrollX: document.documentElement.scrollWidth > innerWidth, remaining: fullTest.modules[fullTest.mod].remainingMs, timerText: (document.querySelector("#moduleReview [role=timer], #mrTimer, #moduleReview .mr-timer") || {}).textContent };
    });
    info(`${tag} review: ${JSON.stringify(rv)}`);
    // 360x640: Submit is below the fold, as it was in d99ff18 (the card scrolls with the page).
    check(rv.n === 27 && rv.open === 10 && rv.flagged === 3 && (rv.submitVisible || vp[1] < 700) && !rv.scrollX && rv.legend, `${tag}: review grid shows 27 boxes (10 unanswered, 3 marked), a legend, Submit on screen`, rv);
    check(t1 - rv.remaining >= 1200, `${tag}: the module clock keeps running on the review page`, { before: t1, after: rv.remaining });
    await L.shot(page, `dt-review-${tag}`, false);
    // a box opens its question
    await page.click("#mrGrid .nav-q:nth-child(6)"); await L.waitScreen(page, "quiz");
    check(await page.evaluate(() => currentIndex === 5), `${tag}: a review box jumps to its question`);
    await page.evaluate(() => showModuleReview()); await L.waitScreen(page, "moduleReview");
    // auto-submit from review when time runs out
    await page.evaluate(() => { fullTest.modules[fullTest.mod].remainingMs = 600; });
    await sleep(1500);
    const auto = await page.evaluate(() => ({ screen: ["moduleReview", "testIntro", "quiz"].filter(i => !document.getElementById(i).hidden).join(), mod: fullTest.mod, m1: { submitted: fullTest.modules[0].submitted, timeUp: fullTest.modules[0].timeUp } }));
    check(auto.mod === 1 && auto.m1.submitted && auto.m1.timeUp && auto.screen === "testIntro", `${tag}: time running out on the review page submits Module 1 and goes on to Module 2`, auto);
    // no way back to Module 1
    await page.click("#tiStart"); await L.waitScreen(page, "quiz", 60000);
    const m2 = await page.evaluate(() => ({ label: document.getElementById("sectionLabel").textContent, n: currentQuestions.length, back: testBackBtn.disabled || testBackBtn.hidden, navBoxes: document.querySelectorAll("#navGrid .nav-q").length, ids: currentQuestions.some(q => fullTest.modules[0].ids.includes(q._id)) }));
    await page.keyboard.press("ArrowLeft"); await page.evaluate(() => goToQuestion(-1)).catch(() => {});
    const m2b = await page.evaluate(() => ({ idx: currentIndex, mod: fullTest.mod }));
    check(/Module 2/.test(m2.label) && m2.n === 27 && m2.back && m2.navBoxes === 27 && !m2.ids && m2b.mod === 1 && m2b.idx === 0, `${tag}: Module 2 has no way back to Module 1 (Back disabled on Q1, navigator lists only Module 2)`, { m2, m2b });
    // break
    await page.evaluate(() => submitModule(false)); await L.waitScreen(page, "testBreak");
    const br = await page.evaluate(() => { const c = document.getElementById("tbClock"), r = c.getBoundingClientRect(); return { text: c.textContent, font: parseFloat(getComputedStyle(c).fontSize), centered: Math.abs(r.left + r.width / 2 - innerWidth / 2) < 40, resume: (() => { const b = tbResume.getBoundingClientRect(); return b.bottom <= innerHeight && b.width > 0; })() }; });
    await sleep(1300);
    const br2 = await page.evaluate(() => document.getElementById("tbClock").textContent);
    check(br.font >= (vp[0] < 768 ? 32 : 40) && br.resume && br2 !== br.text, `${tag}: break shows a large running clock (${br.font}px) and Resume on screen`, { br, br2 });
    await L.shot(page, `dt-break-${tag}`, false);
    check(realErrors(log).length === 0, `${tag} testscreens: no page errors`, realErrors(log));
    await browser.close();
  }
};

// Remaining items: grip ARIA, 1920 split and measure, weak-spots hint, sticky results card, chart name.
scen.items = async () => {
  const day = (off) => { const x = new Date(); x.setDate(x.getDate() + off); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
  // Real IDs (weak spots with unknown IDs are dropped): the first question of 14 topics.
  const fs = require("fs"), path = require("path"), mist = {};
  for (const sec of ["reading", "writing", "math"]) {
    const raw = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "v4", sec + ".json"), "utf8"));
    for (const r of raw.questions) if (!mist[r.t] && Object.keys(mist).length < 14) mist[r.t] = [{ id: r.id, timesMissed: 1, timesFixed: 0, due: day(3), rel: 1 }];
  }
  const scores = { [day(-1)]: { reading: [], writing: [], math: [], irt: { rw: [0.5], math: [0.55] } } };
  // grip ARIA
  for (const w of [1280, 1920, 1024]) {
    const { browser, page, log } = await fresh([w, 800], { blockDesmos: true });
    await startSet(page, "math"); await page.click("#calcBtn"); await sleep(300);
    const a = await page.$eval("#calcPanel .panel-resize", e => ({ min: +e.getAttribute("aria-valuemin"), max: +e.getAttribute("aria-valuemax"), now: +e.getAttribute("aria-valuenow"), text: e.getAttribute("aria-valuetext"), w: Math.round(document.getElementById("calcPanel").getBoundingClientRect().width) }));
    await page.focus("#calcPanel .panel-resize"); for (let i = 0; i < 30; i++) await page.keyboard.press("ArrowRight");
    const lo = await page.$eval("#calcPanel .panel-resize", e => ({ now: +e.getAttribute("aria-valuenow"), min: +e.getAttribute("aria-valuemin"), w: Math.round(document.getElementById("calcPanel").getBoundingClientRect().width) }));
    await page.setViewport({ width: Math.round(w * 0.8), height: 800 }); await sleep(300);
    const rs = await page.$eval("#calcPanel .panel-resize", e => ({ max: +e.getAttribute("aria-valuemax"), now: +e.getAttribute("aria-valuenow") }));
    check(a.min === 300 && a.max === Math.round(w * 0.6) && Math.abs(a.now - a.w) <= 1 && /pixels/.test(a.text) && lo.now === 300 && lo.w === 300 && Math.abs(rs.max - Math.max(300, Math.round(Math.round(w * 0.8) * 0.6))) <= 1 && rs.now <= rs.max, `${w}: grip ARIA in pixels (min 300, max 60%, now = width), updated on resize`, { a, lo, rs });
    await browser.close();
  }
  // 1920 split + measure; 1600 default; saved split wins
  for (const [w, exp] of [[1920, 45], [1600, 45], [1599, 50], [1280, 50]]) {
    const { browser, page } = await fresh([w, 1000]);
    await startSet(page, "rw"); await putQuestion(page, "longPassage");
    const r = await page.evaluate(() => { const p = document.getElementById("passageBox"), s = stimulusPane.getBoundingClientRect(), pr = p.getBoundingClientRect(); const cs = getComputedStyle(p); // characters per line: the longest of the first 8 rendered lines of the passage text
    const lines = {}; const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); let n; while ((n = walker.nextNode())) { for (let i = 0; i < n.length; i++) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); const rect = r.getClientRects()[0]; if (!rect) continue; const k = Math.round(rect.top); lines[k] = (lines[k] || 0) + 1; } if (Object.keys(lines).length > 9) break; }
    const counts = Object.values(lines).slice(0, 8); void cs;
    return { split: +paneDivider.getAttribute("aria-valuenow"), padLeft: Math.round(pr.left - s.left), padRight: Math.round(s.right - pr.right), chars: Math.max(...counts) }; });
    info(`${w}: ${JSON.stringify(r)}`);
    check(r.split === exp && (w < 1600 || (r.padLeft < r.padRight && r.chars >= 60 && r.chars <= 90)), `${w}: default split ${exp}%${w >= 1600 ? ", passage left-aligned at 60–90 characters" : ""}`, r);
    if (w === 1920) await L.shot(page, "dt-1920-rw", false);
    await browser.close();
  }
  // weak spots hint + phone order + results sticky + chart name
  for (const vp of [[1440, 900], [390, 844]]) {
    const { browser, page, log } = await fresh(vp, { extra: { "sat-prep-mistakes": JSON.stringify(mist), "sat-prep-scores": JSON.stringify(scores) } });
    const m = await page.evaluate(() => { const l = document.getElementById("mbTopicList"), more = document.getElementById("mbMore"); return { scrolls: l.scrollHeight > l.clientHeight + 1, more: more && !more.hidden ? more.textContent : null, items: l.querySelectorAll(".mb-topic").length, chartBelowBank: document.getElementById("progressChart").getBoundingClientRect().top > document.getElementById("mistakeBank").getBoundingClientRect().top, chartName: (document.getElementById(document.getElementById("progressSvg").getAttribute("aria-labelledby").split(" ")[0]) || {}).textContent }; });
    info(`${vp.join("x")}: ${JSON.stringify(m)}`);
    if (vp[0] >= 1024) {
      check(!m.scrolls || /more/.test(m.more || ""), "1440: a scrolling weak-spots list shows a 'more below' hint", m);
      await page.evaluate(() => { const l = document.getElementById("mbTopicList"); l.scrollTop = l.scrollHeight; }); await sleep(200);
      const end = await page.evaluate(() => { const more = document.getElementById("mbMore"); return more.hidden || getComputedStyle(more).opacity === "0" || getComputedStyle(more).visibility === "hidden"; });
      check(end, "1440: the hint goes away at the end of the list", end);
    // Phones put the progress chart first, above the weak spots (owner's
    // decision with the E1.6 dashboard, 2026-11-15); this used to check the
    // opposite order from an earlier fix round.
    } else check(!m.chartBelowBank, "390: the progress chart comes before the weak spots (chart-first on phones)", m);
    check(!/[\u{1F300}-\u{1FAFF}]/u.test(m.chartName || ""), `${vp.join("x")}: no emoji in the chart's name`, m.chartName);
    // results: sticky score card
    if (vp[0] >= 1024) {
      await startSet(page, "rw");
      for (let i = 0; i < 10; i++) { await L.answer(page, i % 2 === 0); await L.next(page); }
      await L.waitScreen(page, "results");
      await page.click("#results .review-details > summary"); await sleep(200);
      await page.evaluate(() => scrollTo(0, 900)); await sleep(200);
      const r = await page.evaluate(() => { const s = document.querySelector("#results .result-summary").getBoundingClientRect(); return { top: Math.round(s.top), bottom: Math.round(s.bottom), h: Math.round(s.height), vh: innerHeight, pos: getComputedStyle(document.querySelector("#results .result-summary")).position, againVisible: (() => { const b = againBtn.getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight; })() }; });
      check(r.pos === "sticky" && r.top >= 0 && r.againVisible, "1440 results: the score card stays in view while the review scrolls, buttons reachable", r);
      await L.shot(page, "dt-results-sticky-1440", false);
    }
    check(realErrors(log).length === 0, `${vp.join("x")} items: no page errors`, realErrors(log));
    await browser.close();
  }
};

(async () => {
  const which = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(scen);
  for (const k of which) {
    console.log("\n== " + k + " ==");
    try { await scen[k](); } catch (e) { check(false, k + " crashed", String(e && e.stack || e).slice(0, 500)); }
  }
  process.exit(L.summary() ? 1 : 0);
})();
