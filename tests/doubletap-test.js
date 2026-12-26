#!/usr/bin/env node
// Bug 4: double-click / double-tap on Submit must not skip feedback; legit quick single clicks still work.
const L = require("./lib");
const { check, info, sleep, BASE } = L;
(async () => {
  const { browser } = await L.launch();
  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 640, isMobile: true, hasTouch: true });
  const log = L.instrument(page);
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await page.click("#onboardSkip");
  await page.click(".section-card[data-section=math]");
  await L.waitScreen(page, "quiz");
  await page.evaluate(() => { window.__details = []; document.getElementById("nextBtn").addEventListener("click", e => window.__details.push(e.detail), true); });
  // Scroll the button into view first: mouse coordinates outside the viewport don't click anything.
  const center = async (sel) => { await page.$eval(sel, el => el.scrollIntoView({ block: "center" })); await sleep(50); const b = await (await page.$(sel)).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  // Where an element is now, without scrolling.
  const at = async (sel) => { const b = await (await page.$(sel)).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  // Choice questions only (Phase 2B math sets also have typed answers).
  const pick = async () => { await L.choiceFirst(page); const c = await page.evaluate(() => currentQuestions[currentIndex].correct); await (await page.$$("#options .option"))[c].click(); };
  const state = () => page.evaluate(() => ({ answered: answerHistory.length, q: document.getElementById("qNum").textContent, feedback: !document.getElementById("feedback").hidden }));

  // 1. mouse double-click
  await pick();
  let [x, y] = await center("#submitBtn");
  await page.mouse.click(x, y, { clickCount: 1 }); await page.mouse.click(x, y, { clickCount: 2 });
  await sleep(200);
  let st = await state();
  check(st.answered === 1 && st.q === "1" && st.feedback, "mouse double-click on Submit keeps feedback", st);
  // 2. single click on Next right away (detail 1) still advances. On phones the page may
  // have scrolled the feedback into view after Submit (fix round 5), so aim at Next where it is now.
  [x, y] = await at("#nextBtn");
  await page.mouse.click(x, y, { clickCount: 1 });
  await sleep(100);
  check((await state()).q === "2", "single click on Next within 400 ms advances");
  // 3. touch double-tap
  await pick();
  [x, y] = await center("#submitBtn");
  await page.touchscreen.tap(x, y); await sleep(60); await page.touchscreen.tap(x, y);
  await sleep(300);
  st = await state();
  info("next click details seen: " + JSON.stringify(await page.evaluate(() => window.__details)));
  check(st.answered === 2 && st.q === "2" && st.feedback, "touch double-tap on Submit keeps feedback", st);
  // 4. triple-click
  [x, y] = await at("#nextBtn");
  await page.mouse.click(x, y); await sleep(100);
  await pick();
  [x, y] = await center("#submitBtn");
  await page.mouse.click(x, y, { clickCount: 1 }); await page.mouse.click(x, y, { clickCount: 2 }); await page.mouse.click(x, y, { clickCount: 3 });
  await sleep(200);
  st = await state();
  check(st.q === "3" && st.feedback, "triple-click on Submit keeps feedback", st);
  // 5. slow second click (500 ms) on Next counts (by design)
  [x, y] = await at("#nextBtn");
  await page.mouse.click(x, y, { clickCount: 1 }); await sleep(100);
  await pick();
  [x, y] = await center("#submitBtn");
  await page.mouse.click(x, y, { clickCount: 1 }); await sleep(500); [x, y] = await at("#nextBtn"); await page.mouse.click(x, y, { clickCount: 2 });
  await sleep(200);
  info("Submit, then 500 ms later a click with detail=2 on Next: q=" + (await state()).q + " (advancing is acceptable: 400 ms guard)");
  check(log.errors.length === 0, "no errors", log.errors);
  await browser.close();
  process.exit(L.summary() ? 1 : 0);
})();
