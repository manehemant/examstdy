#!/usr/bin/env node
/*
 * Scholarship tables 5 (backlog 0f, 2026-12-09): the phone tables' labels say what the cell is.
 *
 *   node tests/scholar-tables5-test.js          Node checks, then the browser
 *   node tests/scholar-tables5-test.js node     Node checks only
 *
 * At 600px and below the .eh-table stacks and its first cell got "Questions: " / "प्रश्न: ". That
 * was untrue on two tables:
 *   - the results "By subject" / "By chapter" tables (.pf-table): the first cell is right answers
 *     out of all ("4 / 10"), so it now reads "Right: " / "बरोबर: ";
 *   - the past-papers year table (.pyq-table): its cells are papers; each now shows its column's
 *     paper name (data-label) above its buttons, and no "Questions: "; where a cell holds two
 *     exams' papers of the year (UPS 7 and the old PSS Class 8), each sitting is named for its exam.
 * The pattern table's first cell is the section's question count, so "Questions: " stays there.
 *
 * Node: styles.css has the two scoped rules and the Marathi variable; pyq.js labels every cell,
 * the empty ones too, with the column header's name.
 * Browser (tests/route-server.js build, port SCHOLAR_TABLES5_PORT, default 5915; mock backend):
 * msse-4 and msse-7, Marathi and English, at 360x640, and at 1366x900 no label shows.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const { check, info } = L;

const ROOT = L.ROOT;
const PORT = Number(process.env.SCHOLAR_TABLES5_PORT || 5915);
const NODE_ONLY = process.argv[2] === "node";
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const PHONE = { width: 360, height: 640, isMobile: true, hasTouch: true, deviceScaleFactor: 1 };
const DESK = { width: 1366, height: 900, deviceScaleFactor: 1 };
const NARROW_DESK = { width: 1024, height: 800, deviceScaleFactor: 1 };
const LANGS = ["mr", "en"];
const PACKS = ["msse-4", "msse-7"];
const RIGHT = { mr: '"बरोबर: "', en: '"Right: "' };
const QS = { mr: '"प्रश्न: "', en: '"Questions: "' };

function nodeChecks() {
  const css = read("styles.css");
  check(/\.eh-table\.pf-table td:nth-of-type\(1\)::before \{ content: var\(--eh-right-label\); \}/.test(css) &&
    /:root \{ --eh-right-label: "Right: "; \}/.test(css) && /:root\[lang="mr"\] \{ --eh-right-label: "\\092C\\0930\\094B\\092C\\0930: "; \}/.test(css),
    "results tables: the first stacked cell's label is \"Right: \" / \"बरोबर: \" (a variable, like --eh-q-label)");
  check(/\.eh-table\.pyq-table td\[data-label\]::before \{ content: attr\(data-label\);/.test(css), "past-papers table: each stacked cell shows its data-label");
  check(/\.pyq-cell \{[^}]*position: relative;/.test(css), "past-papers table: .pyq-cell is positioned, so the buttons' .sr-only titles stay inside the scroll wrapper");
  const pyq = read("core/pyq.js");
  check(/is-none" data-label="\$\{esc\(nameOf\(id\)\)\}"/.test(pyq) && /class="pyq-cell" data-label="\$\{esc\(nameOf\(id\)\)\}"/.test(pyq),
    "pyq.js: every year cell, the empty ones too, is labelled with its column's paper name");
}

async function openPage(browser, base, url, lang, vp, errors) {
  const page = await browser.newPage();
  page.on("pageerror", err => errors.push(url + " " + lang + ": " + err.message));
  page.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource|net::/.test(m.text())) errors.push(url + " " + lang + ": " + m.text()); });
  await page.evaluateOnNewDocument((lang) => { try { localStorage.setItem("examstdy.lang", lang); } catch (_) {} }, lang);
  await page.setViewport(vp);
  await page.goto(base + url, { waitUntil: "load" });
  await page.waitForFunction(() => { const s = document.getElementById("examHome"); return s && !s.hidden; }, { timeout: 30000 });
  if (await page.waitForSelector('#ehMediumCard [data-medium="mr"]', { timeout: 4000 }).catch(() => null)) await page.click('#ehMediumCard [data-medium="mr"]');
  await page.waitForFunction(() => window.RUNNER && RUNNER.pack && RUNNER.pack() && document.querySelector("[data-pf-auto]"), { timeout: 30000 });
  await L.sleep(300);
  return page;
}

// The year table: each visible cell's ::before, against its column header's name.
function pyqState(page) {
  return page.evaluate(() => {
    const t = document.getElementById("pyqTable");
    if (!t) return null;
    const heads = [...t.querySelectorAll("thead th[scope=col]")].slice(1).map(th => th.childNodes[0].textContent.trim());
    const rows = [...t.querySelectorAll("tbody tr")].map(tr => [...tr.querySelectorAll("td")].map(td => ({
      label: td.getAttribute("data-label"), before: getComputedStyle(td, "::before").content, display: getComputedStyle(td, "::before").display,
      buttons: td.querySelectorAll("[data-pyq-start]").length,
      tags: [...td.querySelectorAll(".pyq-sitting")].map(s => { const t = s.querySelector(".pyq-shift"); return t && t.getClientRects().length ? t.textContent : ""; }) })));
    return { heads, rows, lang: document.documentElement.lang };
  });
}
function patternState(page) {
  return page.evaluate(() => {
    document.querySelectorAll("#examHome details.eh-more").forEach(d => { d.open = true; });
    const td = [...document.querySelectorAll("#examHome details.eh-more .eh-table tbody td:first-of-type")].find(e => e.getClientRects().length);
    return td ? { before: getComputedStyle(td, "::before").content, text: td.textContent } : null;
  });
}
// A short Auto set answered to the end, then the results tables' first cells.
async function resultsState(page) {
  await page.click("[data-pf-auto]");
  await page.waitForSelector("#pfOptions .option", { visible: true, timeout: 30000 });
  for (let i = 0; i < 120; i++) {
    const s = await page.evaluate(() => {
      const vis = (e) => e && !e.hidden && e.getClientRects().length;
      if (vis(document.getElementById("pfResults"))) return "done";
      const next = document.getElementById("pfNext");
      if (vis(next)) { next.click(); return "next"; }
      const opts = [...document.querySelectorAll("#pfOptions .option:not([disabled])")];
      const sub = document.getElementById("pfSubmit");
      // A "select two" item (r16: Submit waits for exactly two picks) needs a second option picked; a single-answer one is fine with either.
      if (opts.length && vis(sub)) { opts[0].click(); if (sub.disabled && opts[1]) opts[1].click(); sub.click(); return "answered"; }
      return "wait";
    });
    if (s === "done") break;
    await L.sleep(s === "wait" ? 200 : 60);
  }
  await page.waitForFunction(() => { const r = document.getElementById("pfResults"); return r && !r.hidden && document.querySelector("#pfResSubjects tbody td"); }, { timeout: 15000 });
  return page.evaluate(() => ["pfResSubjects", "pfResChapters"].map(id => {
    const td = document.querySelector("#" + id + " tbody td:first-of-type");
    const th = [...document.querySelectorAll("#" + id + " thead th")][1];
    return { id, head: th ? th.textContent : null, text: td.textContent, before: getComputedStyle(td, "::before").content };
  }));
}

async function phoneChecks(browser, base, errors) {
  for (const id of PACKS) for (const lang of LANGS) {
    const page = await openPage(browser, base, id + "/", lang, PHONE, errors);
    const pat = await patternState(page);
    info(`${id} ${lang} 360 pattern: ` + JSON.stringify(pat));
    check(pat && pat.before === QS[lang] && /^\S+$/.test(pat.text), `${id} ${lang} 360: the pattern table's first cell is a question count, labelled ${QS[lang]}`, pat);

    const y = await pyqState(page);
    info(`${id} ${lang} 360 pyq: ` + JSON.stringify(y && { heads: y.heads, first: y.rows[0] }));
    check(!!y && y.rows.length > 0 && y.lang === lang, `${id} ${lang} 360: the past-papers table is on the page`, y && y.lang);
    if (y) {
      const cells = [].concat(...y.rows);
      const wrongLabel = [];
      y.rows.forEach(r => r.forEach((c, i) => { if (c.label !== y.heads[i] || c.before !== JSON.stringify(y.heads[i]) || c.display !== "block") wrongLabel.push(c); }));
      check(cells.length > 0 && wrongLabel.length === 0, `${id} ${lang} 360: every year cell shows its column's paper name above its buttons`, wrongLabel.slice(0, 3));
      check(!cells.some(c => /Questions|प्रश्न:/.test(c.before)), `${id} ${lang} 360: no "Questions:" / "प्रश्न:" label in the past-papers table`, cells.map(c => c.before).slice(0, 4));
      check(new Set(y.heads).size === y.heads.length, `${id} ${lang} 360: the column names differ, so a year's buttons are told apart`, y.heads);
      // A cell with two exams' papers names each sitting, so every button in a year reads differently.
      const same = cells.filter(c => c.buttons > 1 && (c.tags.some(t => !t) || new Set(c.tags).size !== c.tags.length));
      info(`${id} ${lang} 360 sitting names: ` + JSON.stringify(cells.filter(c => c.buttons > 1).slice(0, 2).map(c => c.tags)));
      check(cells.some(c => c.buttons > 1) && same.length === 0, `${id} ${lang} 360: in a cell with two papers, each "Take timed paper" is named for its exam`, same.slice(0, 2));
      const script = lang === "mr" ? /[ऀ-ॿ]/ : /^[^ऀ-ॿ]+$/;
      check(y.heads.every(h => script.test(h)), `${id} ${lang} 360: the paper names are in ${lang === "mr" ? "Marathi" : "English"}`, y.heads);
    }

    const res = await resultsState(page);
    info(`${id} ${lang} 360 results: ` + JSON.stringify(res));
    for (const r of res) check(r.before === RIGHT[lang] && /^\S+ \/ \S+$/.test(r.text), `${id} ${lang} 360: ${r.id}'s first cell (right out of all) reads ${RIGHT[lang]}`, r);
    check(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, `${id} ${lang} 360: no sideways scroll on the results`);
    await page.close();
  }
}

async function deskChecks(browser, base, errors) {
  for (const lang of LANGS) {
    const page = await openPage(browser, base, "msse-7/", lang, DESK, errors);
    const y = await pyqState(page);
    const cells = y ? [].concat(...y.rows) : [];
    check(cells.length > 0 && cells.every(c => c.before === "none" || c.before === "normal"), `msse-7 ${lang} 1366: the past-papers table shows no cell label (its header row does)`, cells.map(c => c.before).slice(0, 4));
    const pat = await patternState(page);
    check(pat && (pat.before === "none" || pat.before === "normal"), `msse-7 ${lang} 1366: the pattern table shows no cell label`, pat);
    const res = await resultsState(page);
    check(res.every(r => r.before === "none" || r.before === "normal"), `msse-7 ${lang} 1366: the results tables show no cell label`, res);
    await page.close();
  }
}

// Round 2 (tester L1): at 1024 the buttons' absolute .sr-only titles escaped the past-papers table's
// scroll wrapper and widened the page. The table may scroll inside its wrapper; the page must not.
async function narrowDeskChecks(browser, base, errors) {
  for (const id of PACKS) for (const lang of LANGS) {
    const page = await openPage(browser, base, id + "/", lang, NARROW_DESK, errors);
    const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, table: !!document.getElementById("pyqTable") }));
    info(`${id} ${lang} 1024: ` + JSON.stringify(m));
    check(m.table && m.sw === m.cw, `${id} ${lang} 1024x800: the past-papers table doesn't make the page scroll sideways`, m);
    await page.close();
  }
}

async function browserChecks() {
  const RS = require("./route-server");
  const pub = RS.build();
  const { server } = await RS.start({ port: PORT, dir: pub });
  const base = "http://127.0.0.1:" + PORT + "/";
  const errors = [];
  const { browser } = await L.launch({ exam: null, viewport: DESK });
  try {
    await phoneChecks(browser, base, errors);
    await deskChecks(browser, base, errors);
    await narrowDeskChecks(browser, base, errors);
  } finally {
    await browser.close();
    await new Promise(r => server.close(r));
  }
  check(errors.length === 0, "no console errors or page errors", errors.slice(0, 8));
}

(async () => {
  nodeChecks();
  if (!NODE_ONLY) await browserChecks();
  process.exit(L.summary() ? 1 : 0);
})().catch(err => { console.error(err); process.exit(1); });
