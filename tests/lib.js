// Shared helpers for SATPrep browser tests (puppeteer-core + system Chrome).
const fs = require("fs");
const os = require("os");
const path = require("path");
const puppeteer = require("puppeteer-core");

const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const BASE = process.env.BASE_URL || "http://127.0.0.1:5500/";
const SHOTS = path.join(__dirname, "screenshots");
fs.mkdirSync(SHOTS, { recursive: true });

let passCount = 0, failCount = 0;
const failures = [];
function check(cond, name, detail) {
  if (cond) { passCount++; console.log("  PASS " + name); }
  else { failCount++; failures.push(name + (detail !== undefined ? " :: " + JSON.stringify(detail) : "")); console.log("  FAIL " + name + (detail !== undefined ? "  " + JSON.stringify(detail) : "")); }
  return cond;
}
function info(msg) { console.log("  info " + msg); }
function summary() {
  console.log(`\n${passCount} passed, ${failCount} failed`);
  failures.forEach(f => console.log("  - " + f));
  return failCount;
}
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// Phase 4c: the app needs a signed-in account. Every page a test opens gets the
// mock backend's test hook before any script runs (see backend.js): an adult
// test account, kept in memory only, so localStorage and the existing flows are
// exactly as before. SATPREP_AUTOLOGIN=<grade> picks the hook's grade (default 9);
// SATPREP_AUTOLOGIN=off, or launch({ autologin: false }), shows the real sign-in.
const AUTOLOGIN = process.env.SATPREP_AUTOLOGIN === undefined ? "9" : process.env.SATPREP_AUTOLOGIN;

async function launch(opts = {}) {
  const userDataDir = opts.userDataDir || fs.mkdtempSync(path.join(os.tmpdir(), "satprep-prof-"));
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: opts.headful ? false : true,
    userDataDir,
    args: ["--no-first-run", "--no-default-browser-check", "--disable-features=Translate"],
    defaultViewport: opts.viewport || { width: 1280, height: 800 },
  });
  const hook = opts.autologin === false || AUTOLOGIN === "off" ? null
    : { backend: "mock", autologin: String(opts.autologin === undefined || opts.autologin === true ? AUTOLOGIN : opts.autologin),
        // SATPREP_PERSIST=1: the test account lives in localStorage/IndexedDB like a
        // real one (owner tag, write guard, sync state all real) instead of memory.
        ...(process.env.SATPREP_PERSIST === "1" ? { persist: true } : {}), ...(opts.hook || {}) };
  if (hook) {
    const newPage = browser.newPage.bind(browser);
    browser.newPage = async (...args) => {
      const page = await newPage(...args);
      await page.evaluateOnNewDocument((h) => { window.SATPREP_TEST_HOOK = h; }, hook);
      return page;
    };
  }
  return { browser, userDataDir };
}

// Attaches listeners that collect console errors, page errors and failed requests.
function instrument(page) {
  const log = { console: [], errors: [], failed: [], requests: [], responses: [] };
  page.on("console", m => { if (m.type() === "error" || m.type() === "warning") log.console.push(m.type() + ": " + m.text()); });
  page.on("pageerror", e => log.errors.push(String(e && e.message || e)));
  page.on("requestfailed", r => log.failed.push(r.url() + " " + (r.failure() && r.failure().errorText)));
  page.on("request", r => log.requests.push(r.url()));
  page.on("response", r => { if (r.status() >= 400) log.failed.push(r.status() + " " + r.url()); log.responses.push({ url: r.url(), status: r.status(), fromSW: r.fromServiceWorker(), fromCache: r.fromCache() }); });
  page.on("dialog", async d => { log.lastDialog = d.message(); const act = page._dialogAction || "accept"; if (act === "accept") await d.accept(); else await d.dismiss(); });
  return log;
}

async function visible(page, sel) {
  return page.$eval(sel, el => !el.closest("[hidden]") && el.getClientRects().length > 0).catch(() => false);
}
async function screen(page) {
  return page.evaluate(() => ["onboarding", "landing", "loading", "quiz", "results"].filter(id => !document.getElementById(id).hidden));
}
async function waitScreen(page, name, timeout = 30000) {
  await page.waitForFunction((n) => !document.getElementById(n).hidden, { timeout }, name);
}
async function shot(page, name, full = true) {
  const file = path.join(SHOTS, name + ".png");
  await page.screenshot({ path: file, fullPage: full });
  return file;
}

// Answers the current question; right=true picks the keyed answer. Typed-answer
// (SPR) questions get the first accepted answer, or that value + 1 when wrong.
async function answer(page, right, how = "click") {
  const spr = await page.evaluate(() => {
    const q = currentQuestions[currentIndex];
    return q._spr ? { answers: q.answers } : null;
  });
  if (spr) {
    const v = spr.answers[0];
    let text = v;
    if (!right) {
      const [n, d] = v.split("/").map(Number);
      text = d ? String(n + d) + "/" + d : String(Math.round((Number(v) + 1) * 1000) / 1000);
    }
    await page.click("#sprInput", { clickCount: 3 });
    await page.type("#sprInput", text);
    if (how === "click") await page.click("#submitBtn");
    else await page.keyboard.press("Enter");
    return text;
  }
  const { correct, n } = await page.evaluate(() => ({ correct: currentQuestions[currentIndex].correct, n: currentQuestions[currentIndex].options.length }));
  const pick = right ? correct : (correct + 1) % n;
  if (how === "click") {
    const opts = await page.$$("#options .option");
    await opts[pick].click();
    await page.click("#submitBtn");
  } else {
    await page.keyboard.press("ABCD"[pick].toLowerCase());
    await page.keyboard.press("Enter");
  }
  return pick;
}
async function next(page) { await page.click("#nextBtn"); }

// Phase 2B: math sets include typed-answer (SPR) questions. Tests of choice
// behaviour (letter keys, cross-out) call this to make sure the question on
// screen has choices: an unanswered choice question is swapped into place.
async function choiceFirst(page) {
  await page.evaluate(() => {
    if (!currentQuestions[currentIndex]._spr) return;
    const j = currentQuestions.findIndex((q, i) => !q._spr && !qStates[i].answer);
    if (j < 0) return;
    [currentQuestions[currentIndex], currentQuestions[j]] = [currentQuestions[j], currentQuestions[currentIndex]];
    [qStates[currentIndex], qStates[j]] = [qStates[j], qStates[currentIndex]];
    renderQuestion();
  });
}

async function overflowReport(page) {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const out = { vw, scrollWidth: document.documentElement.scrollWidth, bodyScrollWidth: document.body.scrollWidth, offenders: [], clipped: [], smallTargets: [] };
    const all = document.querySelectorAll("body *");
    for (const el of all) {
      if (el.closest("[hidden]") || el.closest("dialog:not([open])")) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none") continue;
      if (r.right > vw + 1 || r.left < -1) {
        // ignore children of horizontally scrollable containers
        let p = el.parentElement, scroller = false;
        while (p) { const pcs = getComputedStyle(p); if ((pcs.overflowX === "auto" || pcs.overflowX === "scroll" || pcs.overflowX === "hidden") && p !== document.body && p !== document.documentElement) { scroller = true; break; } p = p.parentElement; }
        if (!scroller) out.offenders.push(el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + "." + [...el.classList].join(".") + " L" + Math.round(r.left) + " R" + Math.round(r.right));
      }
      if ((cs.overflow === "hidden" || cs.overflowX === "hidden" || cs.textOverflow === "ellipsis") && el.scrollWidth > el.clientWidth + 1 && el.children.length === 0 && el.textContent.trim()) {
        out.clipped.push(el.tagName.toLowerCase() + "." + [...el.classList].join(".") + " '" + el.textContent.trim().slice(0, 40) + "' " + el.scrollWidth + ">" + el.clientWidth);
      }
      const interactive = el.matches("button, a[href], summary, input:not([type=radio]), label:has(input[type=radio])");
      if (interactive && r.width > 0) {
        if (r.height < 44 || r.width < 44) out.smallTargets.push(el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + "." + [...el.classList].join(".") + " " + Math.round(r.width) + "x" + Math.round(r.height) + " '" + el.textContent.trim().slice(0, 20) + "'");
      }
    }
    return out;
  });
}

// Replaces every typed-answer question of the current (unanswered) set with an
// unused choice question from the same data, for scenarios that drive the whole
// set with the letter keys.
async function noTyped(page) {
  await page.evaluate(() => {
    if (!currentQuestions.some(q => q._spr)) return;
    const used = new Set(currentQuestions.map(q => q._id));
    const spare = sectionData.math.questions.filter(q => !q._spr && !used.has(q._id));
    let k = 0;
    currentQuestions = currentQuestions.map(q => (q._spr ? { ...spare[k++] } : q));
    qStates = currentQuestions.map(newQState);
    renderQuestion();
  });
}

module.exports = { launch, instrument, visible, screen, waitScreen, shot, answer, next, choiceFirst, noTyped, overflowReport, check, info, summary, sleep, BASE, SHOTS };
