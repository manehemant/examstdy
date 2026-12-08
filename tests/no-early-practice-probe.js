#!/usr/bin/env node
/*
 * Tester probe (owner 2026-11-21, branch no-early-practice): the coverage
 * caveats are gone from every student-facing page, and the new home copy.
 *
 *   BASE_URL=http://127.0.0.1:<port>/ node tests/no-early-practice-probe.js
 *
 * Needs a Render-like build served by tests/route-server.js (never port 5500).
 * Visitor and signed-in (mock auth) at 1440x900 and 390x844: home hero
 * hierarchy and focus, card taglines, GRE Coming soon, the five Indian exam
 * landing pages and workspaces, a UPSC practice set, a UPSC mini mock (intro,
 * results, history) and Plans + checkout (plans on via the test hook).
 */
const path = require("path");
const L = require("./lib");
const { check, info, sleep } = L;
const BASE = process.env.BASE_URL;
if (!BASE || /:5500\//.test(BASE)) { console.error("set BASE_URL to a route-server build (not 5500)"); process.exit(2); }

const BANNED = /early practice|so far|being added|not covered yet|aren't covered|aren’t covered|practice ready|limited coverage/i;
const EXAMS = ["jee-main", "jee-adv", "neet", "upsc-pre", "mpsc-pre"];
const TAGLINES = {
  sat: "Sharper every set, stronger on test day.",
  "jee-main": "Crack JEE Main with practice that pushes your limits.",
  "jee-adv": "Train for India's toughest engineering paper.",
  neet: "Your white coat starts with today's set.",
  "upsc-pre": "Think like an officer. Practise like a topper.",
  "mpsc-pre": "Your road to Maharashtra's top services starts here.",
};
const VIEWS = { desk: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } };

const visibleText = (page) => page.evaluate(() => document.body.innerText);
const overflow = (page) => page.evaluate(() => {
  const w = document.documentElement.clientWidth;
  const doc = document.documentElement.scrollWidth > w + 1;
  const els = [...document.querySelectorAll("body *")].filter(e => e.getClientRects().length && !e.closest("[hidden]") && getComputedStyle(e).position !== "fixed")
    .filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > w + 1 && !e.closest(".eh-table-wrap, .sr-only, [aria-hidden=true]"); })
    .map(e => e.tagName + "#" + e.id + "." + String(e.className).slice(0, 40)).slice(0, 6);
  return { doc, scrollWidth: document.documentElement.scrollWidth, w, els };
});
const bannedHits = (text) => (text.match(new RegExp(BANNED.source, "gi")) || []);
function ctx(text, re = BANNED) { const m = text.match(re); if (!m) return ""; const i = m.index; return text.slice(Math.max(0, i - 80), i + 80).replace(/\s+/g, " "); }

async function ready(page) {
  await page.waitForFunction(() => window.WORKSPACE && typeof window.showScreen === "function" &&
    ["examPicker", "examHome", "landing", "onboarding"].some(x => { const e = document.getElementById(x); return e && !e.hidden; }), { timeout: 30000 });
  await sleep(600);
}

async function home(browser, who, vname) {
  const page = await browser.newPage();
  await page.setViewport(VIEWS[vname]);
  const log = L.instrument(page);
  await page.goto(BASE, { waitUntil: "load" });
  await ready(page);
  const tag = `${who}@${vname}`;
  const h = await page.evaluate(() => {
    const h1s = [...document.querySelectorAll("h1")].filter(e => e.getClientRects().length && !e.closest("[hidden]"));
    const pt = document.getElementById("pickerTitle"), hl = document.getElementById("homeHeadline"), sub = document.getElementById("homeHeadlineSub");
    const r = (e) => e ? e.getBoundingClientRect() : null;
    const fs = (e) => e ? parseFloat(getComputedStyle(e).fontSize) : 0;
    const cards = [...document.querySelectorAll("#examList .exam-option")].map(b => ({
      id: b.dataset.exam, tagline: (b.querySelector(".exam-option-tagline") || {}).textContent || "", badge: (b.querySelector(".exam-badge") || {}).textContent || "",
      go: (b.querySelector(".exam-option-go") || {}).textContent || "", text: b.innerText,
      clipped: [...b.querySelectorAll("span")].some(s => s.scrollWidth > s.clientWidth + 1 && getComputedStyle(s).overflow !== "visible"),
    }));
    // Overlap between the tagline and its neighbours in each card.
    const overl = [...document.querySelectorAll("#examList .exam-option")].filter(b => {
      const sp = [...b.querySelectorAll(":scope > span")].filter(s => s.getClientRects().length && !s.matches(".exam-option-go")).map(s => s.getBoundingClientRect());
      for (let i = 0; i < sp.length; i++) for (let j = i + 1; j < sp.length; j++) { const a = sp[i], c = sp[j]; if (a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1) return true; }
      return false;
    }).map(b => b.dataset.exam);
    return {
      h1s: h1s.map(e => e.id + ":" + e.textContent.trim()), h1Visible: !!hl && hl.getClientRects().length > 0 && !hl.closest("[hidden]"),
      hl: hl && hl.textContent.trim(), sub: sub && sub.textContent.trim(), subVisible: !!sub && sub.getClientRects().length > 0 && !sub.closest("[hidden]"),
      ptTag: pt && pt.tagName, pt: pt && pt.textContent.trim(), order: hl && pt ? r(hl).top < r(pt).top : null,
      sizes: { h1: fs(hl), sub: fs(sub), h2: fs(pt) },
      active: document.activeElement && (document.activeElement.id || document.activeElement.tagName),
      h1InView: hl ? r(hl).bottom > 0 && r(hl).top < innerHeight : false, scrollY,
      listTitle: (document.getElementById("examListTitle") || {}).textContent,
      steps: [...document.querySelectorAll(".home-step .home-h3")].filter(e => e.getClientRects().length).map(e => e.textContent),
      cta: (document.querySelector(".home-cta-btn") || {}).textContent, ctaVisible: !!document.querySelector(".home-cta-btn") && document.querySelector(".home-cta-btn").getClientRects().length > 0,
      ctaNote: (document.getElementById("homeCtaNote") || {}).textContent,
      quick: [...document.querySelectorAll("#homeQuick li")].map(l => l.innerText.replace(/\s+/g, " ")),
      cards, overl, guest: document.body.hasAttribute("data-guest"),
    };
  });
  check(h.h1s.length === 1 && h.hl === "Champion your exam." && h.h1Visible, `${tag}: one visible h1, "Champion your exam."`, h.h1s);
  check(/^Tough, exam-pattern practice that sharpens you every day\. Built for India's biggest exams\.$/.test(h.sub || "") && h.subVisible, `${tag}: the sub-line under the h1`, h.sub);
  check(h.ptTag === "H2" && h.pt === "Which exam are you preparing for?" && h.order === true, `${tag}: #pickerTitle is an h2 "Which exam are you preparing for?" below the h1`, { tag: h.ptTag, pt: h.pt, order: h.order });
  check(h.sizes.h1 > h.sizes.h2 && h.sizes.h1 > h.sizes.sub, `${tag}: h1 is the largest heading (h1 ${h.sizes.h1}px > h2 ${h.sizes.h2}px, sub ${h.sizes.sub}px)`, h.sizes);
  info(`${tag}: focus on load = ${h.active}; h1 in view = ${h.h1InView}; scrollY = ${h.scrollY}`);
  check(h.listTitle === "Choose the exam you'll conquer", `${tag}: list title`, h.listTitle);
  for (const [id, t] of Object.entries(TAGLINES)) {
    const c = h.cards.find(x => x.id === id) || {};
    check(c.tagline === t && !c.badge && /Start your prep →/.test(c.go), `${tag}: ${id} card has its tagline, no badge, "Start your prep →"`, { tagline: c.tagline, badge: c.badge, go: c.go });
  }
  const gre = h.cards.find(x => x.id === "gre") || {};
  check(!gre.badge && !gre.tagline && /See the pattern and syllabus/.test(gre.go), `${tag}: GRE: no badge (no Coming soon), no tagline`, gre);
  check(h.overl.length === 0, `${tag}: no overlapping text inside the exam cards`, h.overl);
  if (who === "visitor") {
    check(JSON.stringify(h.steps) === JSON.stringify(["Set your goal", "Train harder every day", "Prove it under exam conditions"]), `${tag}: How it works steps`, h.steps);
    check(h.cta === "Start your climb" && h.ctaVisible, `${tag}: closing button "Start your climb"`, h.cta);
    check(h.quick.length === 6 && h.quick.every(q => !/chapters|practice/i.test(q)), `${tag}: Popular exams: six exams, no stage or chapter count`, h.quick);
    info(`${tag}: closing note: ${h.ctaNote}`);
  }
  const text = await visibleText(page);
  check(!BANNED.test(text), `${tag}: home page has no banned wording`, ctx(text));
  // Hidden too: the whole home section's text (templates, hidden notes).
  const hidden = await page.evaluate(() => { const c = document.getElementById("examPicker").cloneNode(true); c.querySelectorAll("script").forEach(s => s.remove()); return c.textContent; });
  check(!BANNED.test(hidden), `${tag}: no banned wording even in hidden home markup`, ctx(hidden));
  const of = await overflow(page);
  check(!of.doc && of.els.length === 0, `${tag}: no horizontal overflow on home`, of);
  const shot = await L.shot(page, `nep-home-${who}-${vname}`, true);
  info("screenshot " + shot);
  // Focus behaviour: back to the picker from a workspace focuses #pickerTitle (h2), the h1 stays above.
  if (who === "signed-in") {
    await page.evaluate(() => WORKSPACE.openExam("neet"));
    await page.waitForFunction(() => !document.getElementById("examHome").hidden, { timeout: 30000 });
    await page.evaluate(() => WORKSPACE.showPicker ? WORKSPACE.showPicker() : null);
    await sleep(400);
    const f = await page.evaluate(() => ({ active: document.activeElement && document.activeElement.id, tag: document.activeElement && document.activeElement.tagName,
      outline: getComputedStyle(document.activeElement).outlineStyle, h1top: document.getElementById("homeHeadline").getBoundingClientRect().top, ptTop: document.getElementById("pickerTitle").getBoundingClientRect().top }));
    if (f.active === "pickerTitle") check(f.tag === "H2" && f.h1top < f.ptTop, `${tag}: back to the picker focuses the h2 question (#pickerTitle), under the h1`, f);
    else info(`${tag}: showPicker not exposed or focus elsewhere: ${JSON.stringify(f)}`);
  }
  const errs = log.errors.concat(log.console.filter(c => /^error/.test(c)), log.failed);
  check(errs.length === 0, `${tag}: no console errors or failed requests on home`, errs.slice(0, 5));
  await page.close();
}

async function examPages(browser, who, vname) {
  const tag = `${who}@${vname}`;
  for (const id of EXAMS) {
    const page = await browser.newPage();
    await page.setViewport(VIEWS[vname]);
    const log = L.instrument(page);
    await page.goto(new URL("/" + id + "/", BASE).href, { waitUntil: "load" });
    await ready(page);
    await page.waitForFunction(() => !document.getElementById("examHome").hidden, { timeout: 30000 }).catch(() => {});
    await sleep(800);
    const s = await page.evaluate(() => ({ screen: ["examPicker", "examHome", "landing", "onboarding"].filter(x => !document.getElementById(x).hidden), meta: (document.getElementById("ehMeta") || {}).textContent || "",
      cov: !!document.getElementById("pfCoverage") }));
    const text = await visibleText(page);
    check(!BANNED.test(text) && !s.cov && !/chapters/i.test(s.meta), `${tag} /${id}/: no banned wording, no coverage note, no chapter count under the title (screen ${s.screen})`, { hit: ctx(text), meta: s.meta });
    const of = await overflow(page);
    check(!of.doc && of.els.length === 0, `${tag} /${id}/: no horizontal overflow`, of);
    const errs = log.errors.concat(log.console.filter(c => /^error/.test(c)), log.failed);
    check(errs.length === 0, `${tag} /${id}/: no console errors or failed requests`, errs.slice(0, 5));
    if (id === "upsc-pre" || id === "jee-main") info("screenshot " + await L.shot(page, `nep-${id}-${who}-${vname}`, true));
    await page.close();
  }
}

async function playPf(page) {
  for (let i = 0; i < 40; i++) {
    if (await page.evaluate(() => !document.getElementById("pfResults").hidden)) return i;
    await page.waitForFunction(() => window.RUNNER && RUNNER.state() && !document.getElementById("pfQuiz").hidden, { timeout: 20000 });
    await page.evaluate((wrong) => {
      const st = RUNNER.state(); const q = st.questions[st.index]; const t = QTYPES.of(q);
      const box = document.getElementById("pfOptions");
      if (t.typed) { const inp = box.querySelector("#sprInput"); inp.value = q.answers ? String(q.answers[0]) : "1"; inp.dispatchEvent(new Event("input", { bubbles: true })); }
      else { const opts = [...box.querySelectorAll(".option")]; const c = Number.isInteger(q.correct) ? q.correct : 0; (opts[wrong ? (c + 1) % opts.length : c] || opts[0]).click(); }
    }, i % 3 === 0);
    await sleep(60);
    await page.evaluate(() => { const b = document.getElementById("pfSubmit"); if (!b.disabled) b.click(); });
    await sleep(80);
    await page.click("#pfNext");
    await sleep(80);
  }
  return -1;
}

async function upscFlows(browser, vname) {
  const tag = `signed-in@${vname}`;
  const page = await browser.newPage();
  await page.setViewport(VIEWS[vname]);
  const log = L.instrument(page);
  page._dialogAction = "accept";
  await page.goto(new URL("/upsc-pre/", BASE).href, { waitUntil: "load" });
  await ready(page);
  await page.waitForFunction(() => { const p = document.getElementById("ehPractice"); return p && !p.hidden && window.RUNNER && RUNNER.pack() && RUNNER.pack().id === "upsc-pre" && p.querySelector("[data-pf-auto]"); }, { timeout: 30000 });
  // Practice one set.
  await page.select("#pfLength", "10").catch(() => {});
  await page.click("[data-pf-auto]");
  await page.waitForFunction(() => !document.getElementById("pfQuiz").hidden, { timeout: 20000 });
  const n = await page.evaluate(() => RUNNER.state().questions.length);
  const played = await playPf(page);
  const res = await page.evaluate(() => document.getElementById("pfResults").innerText);
  check(played === n && n > 0 && /\d/.test(res), `${tag}: UPSC practice set of ${n} finishes with results`, { played, n, res: res.slice(0, 160) });
  check(!BANNED.test(res), `${tag}: practice results have no banned wording`, ctx(res));
  info("screenshot " + await L.shot(page, `nep-upsc-pf-results-${vname}`, true));
  await page.click("#pfHome");
  await page.waitForFunction(() => { const p = document.getElementById("ehPractice"); return p && !p.hidden; }, { timeout: 20000 });
  await sleep(500);
  const ws = await visibleText(page);
  check(!BANNED.test(ws), `${tag}: UPSC workspace after a set has no banned wording`, ctx(ws));
  // Mock tiles.
  const tiles = await page.$$eval(".mk-paper", els => els.map(e => ({ key: e.dataset.mkPaper, text: e.innerText.replace(/\s+/g, " ") })));
  check(tiles.length >= 1 && tiles.every(t => !BANNED.test(t.text) && !/coverage/i.test(t.text)), `${tag}: UPSC mock tiles have no coverage or "so far" line`, tiles.map(t => t.text.slice(0, 200)));
  const key = await page.$eval("[data-mk-open]", b => b.dataset.mkOpen);
  await page.click(`[data-mk-open="${key}"]`);
  await page.waitForFunction(() => !document.getElementById("mkIntro").hidden && !document.getElementById("mkIntroStart").disabled, { timeout: 30000 });
  const intro = await page.evaluate(() => document.getElementById("mkIntro").innerText);
  check(!BANNED.test(intro) && !/coverage/i.test(intro), `${tag}: mock intro has no banned wording or coverage line`, ctx(intro));
  check(/with questions spread across the chapters in our question bank by their share of the syllabus\./.test(intro),
    `${tag}: mock intro says the questions are spread across the chapters in our question bank by their share of the syllabus (699ee29)`, (intro.match(/The paper follows[^\n]*/) || [""])[0]);
  check(!/with the chapters spread by their share of the syllabus/.test(intro), `${tag}: the old e056ff0 sentence is gone`);
  const of1 = await overflow(page);
  check(!of1.doc && of1.els.length === 0, `${tag}: mock intro has no horizontal overflow`, of1);
  info("screenshot " + await L.shot(page, `nep-upsc-mock-intro-${vname}`, true));
  await page.focus("#mkIntroStart");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => !document.getElementById("mkTest").hidden && window.MOCK && MOCK.state(), { timeout: 20000 });
  await sleep(300);
  for (let i = 0; i < 3; i++) { await page.keyboard.press("a").catch(() => {}); await sleep(100); }
  await page.focus("#mkSubmitBtn");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => document.getElementById("mkDialog").open, { timeout: 5000 });
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => !document.getElementById("mkResults").hidden, { timeout: 30000 });
  await sleep(500);
  const mr = await page.evaluate(() => document.getElementById("mkResults").innerText);
  check(/\d/.test(mr) && !BANNED.test(mr) && !/coverage|only some chapters/i.test(mr), `${tag}: mock results shown, no banned wording, coverage or "only some chapters"`, ctx(mr, /so far|coverage|only some chapters|early practice/i) || mr.slice(0, 120));
  const of2 = await overflow(page);
  check(!of2.doc && of2.els.length === 0, `${tag}: mock results have no horizontal overflow`, of2);
  info("screenshot " + await L.shot(page, `nep-upsc-mock-results-${vname}`, true));
  // History.
  await page.goto(new URL("/upsc-pre/", BASE).href, { waitUntil: "load" });
  await ready(page);
  await page.waitForFunction(() => document.querySelector("#mkHistory .mk-hist-item"), { timeout: 30000 }).catch(() => {});
  const hist = await page.evaluate(() => ({ n: document.querySelectorAll("#mkHistory .mk-hist-item").length, text: (document.getElementById("mkHistory") || {}).innerText || "", cov: document.querySelectorAll(".mk-hist-cov").length }));
  check(hist.n >= 1 && hist.cov === 0 && !BANNED.test(hist.text) && !/coverage/i.test(hist.text), `${tag}: mock history lists the mock, with no coverage text`, hist);
  const wsText = await visibleText(page);
  check(!BANNED.test(wsText), `${tag}: UPSC workspace with history has no banned wording`, ctx(wsText));
  info("screenshot " + await L.shot(page, `nep-upsc-history-${vname}`, true));
  const errs = log.errors.concat(log.console.filter(c => /^error/.test(c)), log.failed);
  check(errs.length === 0, `${tag}: no console errors or failed requests in the UPSC flows`, errs.slice(0, 5));
  await page.close();
}

async function plans(vname) {
  const tag = `plans@${vname}`;
  const { browser } = await L.launch({ exam: null, hook: { persist: true, features: { plans: true, paywall: true } }, viewport: VIEWS[vname] });
  try {
    const page = await browser.newPage();
    const log = L.instrument(page);
    await page.goto(new URL("/neet/", BASE).href, { waitUntil: "load" });
    await ready(page);
    await page.waitForFunction(() => window.PLANS && PLANS.flags && PLANS.flags().plans, { timeout: 20000 });
    await page.evaluate(() => PLANS.openPricing({ pack: "neet" }));
    await page.waitForSelector("#plTable");
    await sleep(300);
    const t = await page.evaluate(() => document.getElementById("plansDialog").innerText);
    check(!BANNED.test(t) && !/chapters|coverage/i.test(t) && /What's included/i.test(t), `${tag}: Plans dialog has no banned wording, chapter count or coverage; says "What's included"`, ctx(t, /so far|early practice|chapters|coverage/i));
    const gre = await page.evaluate(() => { const r = document.querySelector('#plTable tr[data-pl-exam="gre"]'); return r ? r.innerText : ""; });
    check(/Exam pattern and syllabus\./.test(gre) && !/Coming soon/i.test(gre), `${tag}: GRE row: exam pattern and syllabus (no Coming soon)`, gre);
    const of = await page.evaluate(() => { const w = document.documentElement.clientWidth; return [...document.querySelectorAll("#plansDialog *")].filter(e => e.getClientRects().length && e.getBoundingClientRect().right > w + 1 && !e.closest(".eh-table-wrap")).map(e => e.tagName + "." + e.className).slice(0, 5); });
    check(of.length === 0, `${tag}: Plans dialog doesn't overflow`, of);
    info("screenshot " + await L.shot(page, `nep-plans-${vname}`, false));
    await page.click('input[name="plPlan"][value="exam-yearly"]');
    await page.select('#plBuy select[name="pack"]', "neet");
    await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.click("#plBuyGo")]);
    await page.waitForFunction(() => document.getElementById("coSummary") && document.getElementById("coSummary").innerText.length > 10, { timeout: 20000 });
    const co = await page.evaluate(() => document.body.innerText);
    check(!BANNED.test(co) && !/chapters|coverage/i.test(co) && /What's included/i.test(co), `${tag}: checkout has no banned wording, chapter count or coverage`, ctx(co, /so far|early practice|chapters|coverage/i));
    const ofc = await overflow(page);
    check(!ofc.doc, `${tag}: checkout has no horizontal overflow`, ofc);
    info("screenshot " + await L.shot(page, `nep-checkout-${vname}`, true));
    const errs = log.errors.concat(log.console.filter(c => /^error/.test(c)), log.failed);
    check(errs.length === 0, `${tag}: no console errors or failed requests`, errs.slice(0, 5));
  } finally { await browser.close(); }
}

(async () => {
  for (const vname of Object.keys(VIEWS)) {
    const v = await L.launch({ exam: null, autologin: false, viewport: VIEWS[vname] });
    try { await home(v.browser, "visitor", vname); await examPages(v.browser, "visitor", vname); }
    catch (e) { check(false, `visitor@${vname} crashed`, String(e.stack || e).slice(0, 400)); }
    finally { await v.browser.close(); }
    const s = await L.launch({ exam: null, viewport: VIEWS[vname] });
    try { await home(s.browser, "signed-in", vname); await examPages(s.browser, "signed-in", vname); await upscFlows(s.browser, vname); }
    catch (e) { check(false, `signed-in@${vname} crashed`, String(e.stack || e).slice(0, 400)); }
    finally { await s.browser.close(); }
    try { await plans(vname); } catch (e) { check(false, `plans@${vname} crashed`, String(e.stack || e).slice(0, 400)); }
  }
  process.exit(L.summary() ? 1 : 0);
})();
