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

async function launch(opts = {}) {
  const userDataDir = opts.userDataDir || fs.mkdtempSync(path.join(os.tmpdir(), "satprep-prof-"));
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: opts.headful ? false : true,
    userDataDir,
    args: ["--no-first-run", "--no-default-browser-check", "--disable-features=Translate"],
    defaultViewport: opts.viewport || { width: 1280, height: 800 },
  });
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

// Answers the current question; right=true picks the keyed answer.
async function answer(page, right, how = "click") {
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

module.exports = { launch, instrument, visible, screen, waitScreen, shot, answer, next, overflowReport, check, info, summary, sleep, BASE, SHOTS };
