#!/usr/bin/env node
/*
 * Platform P8 (operations): "Report a problem" on every question
 * (core/report.js) and the admin content-status page (admin.html, admin.js).
 *
 *   node tests/ops-test.js          Node checks, then the browser
 *   node tests/ops-test.js node     Node checks only
 *
 * Node: a Render-like build (render.yaml) publishes core/report.js, admin.html
 * and admin.js; nothing published links to the admin page (only the page
 * itself names admin.js); sw.js precaches report.js and not the admin page;
 * render.yaml sends the admin page noindex, no-cache, no-referrer and a CSP
 * with no inline script; xp.pf.reports is a device-only key; the limits.
 *
 * Browser, with accounts (the mock backend, persistent, so the admin page
 * shares its server; tests/route-server.js from this tree, port OPS_PORT,
 * default 5591):
 *   - platform practice (NEET): the link under the feedback and in the
 *     results' review; the dialog's five reasons, the personal-information
 *     warning, the 500-character limit, Send only after a reason; what is
 *     stored (item, rev, pack, reason, comment, app version, date; the account
 *     id on the server side only); 3 a day for one item;
 *   - SAT: the link in a practice set's review and in a full test's score
 *     report (SAT's mock review), with that question's ID;
 *   - the admin page: without the local flag "not available"; with it the
 *     content status from this build; a mock admin sees the server's reports
 *     grouped by item and triages one.
 * Browser, demo (DEMO_MODE on a non-local host, OPS_DEMO_PORT, default 5592):
 *   reports stay in this browser (the demo message, xp.pf.reports, nothing on
 *   the mock server), 20 a day; admin.html shows the content status and this
 *   browser's queue, only with the local flag. 360 px: the dialog fits.
 * Every page: no console errors and no CSP violation.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const L = require("./lib");
const { check, info, sleep } = L;
const RS = require("./route-server");

const ROOT = L.ROOT;
const PORT = Number(process.env.OPS_PORT || 5591);
const DEMO_PORT = Number(process.env.OPS_DEMO_PORT || 5592);
const NODE_ONLY = process.argv[2] === "node";
const SCRATCH = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-ops-"));

function walk(dir, sub = "") {
  const out = [];
  for (const e of fs.readdirSync(path.join(dir, sub), { withFileTypes: true })) {
    const r = sub ? sub + "/" + e.name : e.name;
    if (e.isDirectory()) out.push(...walk(dir, r)); else out.push(r);
  }
  return out;
}

function nodeChecks(pub) {
  const files = walk(pub);
  check(files.includes("core/report.js") && files.includes("admin.html") && files.includes("admin.js"), "build: core/report.js, admin.html and admin.js are published");
  const text = files.filter(f => /\.(html|js|json|webmanifest|css)$/.test(f) && !f.startsWith("vendor/") && !f.startsWith("data/") && !f.startsWith("content-dist/"));
  // A link or a URL in code names it in quotes or after a slash (comments may mention it).
  // /insights/ is the owner's short address for the page (dfd564f3, redirects/insights/index.html): the one page that names it.
  const linking = text.filter(f => f !== "admin.html" && f !== "insights/index.html" && /["'`=\/]admin\.html|admin\.html["'`?#]/.test(fs.readFileSync(path.join(pub, f), "utf8")));
  check(linking.length === 0, "no published page or script links to admin.html (no href, URL or path to it; /insights/ is the owner's redirect to it)", linking);
  // Script comments may mention admin.js (backend.js: "admin.js landingPaths()"); code may not.
  const noComments = (s) => s.split("\n").filter(l => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
  const naming = text.filter(f => f !== "admin.html" && /admin\.js/.test(noComments(fs.readFileSync(path.join(pub, f), "utf8"))));
  check(naming.length === 0, "only admin.html names admin.js", naming);
  const sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
  const shell = /const SHELL_FILES = \[([\s\S]*?)\];/.exec(sw)[1];
  check(/"core\/report\.js"/.test(shell) && !/admin/.test(shell), "sw.js precaches core/report.js, not the admin page (online only)");
  const cmd = /buildCommand: >-([\s\S]*?)staticPublishPath/.exec(fs.readFileSync(path.join(ROOT, "render.yaml"), "utf8"))[1];
  const sum = /V=\$\(cat ([^|]*)\|/.exec(cmd)[1];
  check(/cp admin\.html admin\.js public\//.test(cmd) && !/admin/.test(sum), "render.yaml copies the admin page but leaves it out of the checksum (no update banner for admin edits)");
  const { renderHeaders } = require("./csp-server");
  const h = renderHeaders().filter(x => x.path === "/admin.html");
  const get = (n) => (h.find(x => x.name === n) || {}).value || "";
  const csp = get("Content-Security-Policy");
  check(/noindex/.test(get("X-Robots-Tag")) && get("Cache-Control") === "no-cache" && get("Referrer-Policy") === "no-referrer", "render.yaml: admin.html is noindex, no-cache, no-referrer", h);
  check(/script-src 'self';/.test(csp) && !/unsafe/.test(/script-src[^;]*/.exec(csp)[0]) && /frame-ancestors 'none'/.test(csp) && /default-src 'self'/.test(csp) && /connect-src 'self' https:\/\/(\*|[a-z0-9]+)\.supabase\.co[ ;]/.test(csp),
    "render.yaml: admin.html's CSP allows only our scripts (no inline, no eval) and the Supabase project", csp);
  const html = fs.readFileSync(path.join(ROOT, "admin.html"), "utf8");
  check(!/<script(?![^>]*\bsrc=)[^>]*>/.test(html) && /<meta name="robots" content="noindex/.test(html), "admin.html: no inline script; a robots noindex meta too");
  const K = require(path.join(ROOT, "core", "storage-keys.js"));
  const d = K.describe("xp.pf.reports");
  check(d && d.sync === false && !K.keyShapeOk("xp.pf.reports") && K.isManaged("xp.pf.reports"), "xp.pf.reports: device only (never synced or accepted by the server), in the data export", d);
  // core/report.js's limits, outside a browser.
  global.self = global;
  global.document = { addEventListener() {}, getElementById() { return null; } };
  require(path.join(ROOT, "core", "report.js"));
  const R = self.REPORT;
  const now = Date.parse("2026-11-16T12:00:00Z");
  const at = (h) => new Date(now - h * 3600000).toISOString();
  check(R.limitError([{ item: "a:1", at: at(1) }, { item: "a:1", at: at(2) }], "a:1", now) === null && R.limitError([1, 2, 3].map(h => ({ item: "a:1", at: at(h) })), "a:1", now) === "rate-limited-item",
    "limits: 3 a day for one item");
  check(R.limitError(Array.from({ length: 20 }, (_, i) => ({ item: "b:" + i, at: at(1) })), "c:1", now) === "rate-limited" && R.limitError(Array.from({ length: 20 }, (_, i) => ({ item: "b:" + i, at: at(25) })), "c:1", now) === null,
    "limits: 20 a day per device or account; older ones don't count");
  check(R.REASONS.map(r => r.id).join() === "wrong-answer,unclear,typo,explanation,other" && R.MAX_COMMENT === 500, "five reasons, comments up to 500 characters");
  const mig = fs.readFileSync(path.join(ROOT, "supabase", "migrations", "20261116000002_content_reports.sql"), "utf8");
  check(R.REASONS.every(r => mig.includes("'" + r.id + "'")) && /char_length\(comment\) <= 500/.test(mig) && />= 20/.test(mig) && />= 3/.test(mig), "the SQL table has the same reasons, length and limits");
}

// ── Browser helpers ──
const shown = (page, id) => page.waitForFunction((x) => { const e = document.getElementById(x); return !!e && !e.hidden; }, { timeout: 30000 }, id);
async function mcqIds(page, pack, n) {
  return page.evaluate((p, k) => {
    const st = LOADER.forPack(p);
    return Promise.all(st.chunkIds().map(c => st.loadChunk(c))).then(ds => [].concat(...ds.map(d => d.questions))
      // Not easy: practice never serves those (core/runner.js servable), and a set of only those goes back home.
      .filter(q => q._levels && q._levels[p] && q._levels[p] !== "easy" && q.qtype === "mcq-single" && !q._set).slice(0, k).map(q => q._id));
  }, pack, n);
}
async function answerPf(page) {
  await page.evaluate(() => { const q = RUNNER.state().questions[RUNNER.state().index]; document.querySelectorAll("#pfOptions .option")[q.correct].click(); });
  await page.click("#pfSubmit");
  await page.waitForFunction(() => !document.getElementById("pfFeedback").hidden);
}
async function dialogState(page) {
  return page.evaluate(() => {
    const d = document.getElementById("reportDialog");
    return d && { open: d.open, reasons: [...d.querySelectorAll('input[name="reportReason"]')].map(r => r.value), labels: [...d.querySelectorAll(".report-reason span")].map(s => s.textContent),
      warn: (document.getElementById("reportPrivacy") || {}).textContent, max: document.getElementById("reportComment").maxLength, send: document.getElementById("reportSend").disabled,
      status: document.getElementById("reportStatus").hidden ? "" : document.getElementById("reportStatus").textContent, ctx: REPORT.current() };
  });
}
async function report(page, link, reason, comment) {
  await page.evaluate((sel) => { const el = document.querySelector(sel); el.scrollIntoView({ block: "center" }); }, link);
  await page.click(link);
  await page.waitForFunction(() => { const d = document.getElementById("reportDialog"); return d && d.open; });
  const before = await dialogState(page);
  await page.click(`#reportDialog input[value="${reason}"]`);
  if (comment) await page.type("#reportComment", comment);
  const ready = await dialogState(page);
  await page.click("#reportSend");
  await page.waitForFunction(() => !document.getElementById("reportStatus").hidden, { timeout: 15000 });
  const after = await dialogState(page);
  await page.click("#reportCancel");
  await page.waitForFunction(() => !document.getElementById("reportDialog").open);
  return { before, ready, after };
}
const cleanLog = (log) => log.errors.concat(log.console.filter(m => !/Desmos|desmos/.test(m)), log.failed.filter(f => !/favicon|desmos/i.test(f)));

async function accountsScenario() {
  const { server } = await RS.start({ port: PORT, dir: PUB });
  const BASE = "http://127.0.0.1:" + PORT + "/";
  const { browser } = await L.launch({ exam: null, viewport: { width: 1280, height: 900 }, hook: { persist: true } });
  const page = await browser.newPage();
  const log = L.instrument(page);
  page._dialogAction = "accept";
  try {
    await page.goto(BASE, { waitUntil: "load" });
    await shown(page, "examPicker");
    await page.click('.exam-option[data-exam="neet"]');
    await page.waitForFunction(() => window.RUNNER && RUNNER.pack() && RUNNER.pack().id === "neet" && document.querySelector(".pf-series"), { timeout: 30000 });
    const ids = await mcqIds(page, "neet", 2);
    await page.evaluate((x) => RUNNER.start({ ids: x, label: "Report test" }), ids);
    await shown(page, "pfQuiz");
    await answerPf(page);
    const q0 = await page.evaluate(() => { const q = RUNNER.state().questions[0]; return { id: q._id, rev: q._rev }; });
    const fbLink = await page.$eval("#pfFeedbackExpl .report-link", e => ({ item: e.dataset.reportItem, rev: e.dataset.reportRev, pack: e.dataset.reportPack, text: e.textContent })).catch(() => null);
    check(fbLink && fbLink.item === q0.id && fbLink.rev === String(q0.rev) && fbLink.pack === "neet" && fbLink.text === "Report a problem", "platform: the feedback after an answer has a Report a problem link for that question", fbLink);
    const r1 = await report(page, "#pfFeedbackExpl .report-link", "typo", "Option C has a missing unit.");
    check(r1.before.open && r1.before.reasons.join() === "wrong-answer,unclear,typo,explanation,other" && r1.before.send === true,
      "dialog: five reasons (wrong answer, unclear, typo, explanation wrong, other); Send stays off until one is chosen", r1.before);
    check(/don't include personal information/.test(r1.before.warn) && r1.before.max === 500, "dialog: warns not to include personal information; the comment is at most 500 characters", r1.before.warn);
    check(r1.ready.send === false && r1.after.status === "Thanks: we'll check this question.", "with an account the report is sent to the server", r1.after.status);
    const rows = await page.evaluate(() => SATPREP_ACCOUNT.backend.mockContentReports());
    const row = rows[0];
    check(rows.length === 1 && row.item_id === q0.id && row.item_rev === q0.rev && row.pack === "neet" && row.reason === "typo" && row.comment === "Option C has a missing unit." &&
      /^web-\d+$/.test(row.app_version) && row.created_at && row.status === "open" && typeof row.uid === "string", "stored: item, rev, pack, reason, comment, app version and date, with the account id on the server side", row);
    const local = await page.evaluate(() => localStorage.getItem("xp.pf.reports"));
    check(local === null, "with an account nothing is queued in the browser");
    // Limits (the mock as the SQL trigger): 3 a day for one item.
    const lim = await page.evaluate(async (c) => { const out = []; for (let i = 0; i < 3; i++) out.push(await REPORT.send(c, "other", "")); return out.map(x => x.ok ? "ok" : x.code); }, { id: q0.id, rev: q0.rev, pack: "neet" });
    check(lim.join() === "ok,ok,rate-limited-item", "limit: the 4th report of one item in a day is refused", lim);
    const bad = await page.evaluate((c) => REPORT.send(c, "typo", "x".repeat(501)), { id: q0.id, rev: q0.rev, pack: "neet" });
    check(!bad.ok && bad.code === "invalid", "a comment over 500 characters isn't sent", bad);
    // Keys don't reach the quiz while the dialog is open; Esc closes it.
    await page.click("#pfFeedbackExpl .report-link");
    await page.waitForFunction(() => document.getElementById("reportDialog").open);
    await page.keyboard.press("Escape");
    await sleep(200);
    const esc = await page.evaluate(() => ({ open: document.getElementById("reportDialog").open, quiz: !document.getElementById("pfQuiz").hidden, focus: document.activeElement && document.activeElement.className }));
    check(!esc.open && esc.quiz && /report-link/.test(esc.focus), "Esc closes the dialog (not the set) and focus goes back to the link", esc);
    // Results review.
    await page.click("#pfNext");
    await answerPf(page);
    await page.click("#pfNext");
    await shown(page, "pfResults");
    await page.click("#pfReview > li:nth-child(2) summary");
    const q1 = await page.evaluate(() => RUNNER.last().items[1].q._id);
    const rv = await page.$eval("#pfReview > li:nth-child(2) .report-link", e => e.dataset.reportItem).catch(() => null);
    check(rv === q1 && (await page.$$("#pfReview .report-link")).length === 2, "platform: every question in the results' review has the link, with its own ID", rv);
    const r2 = await report(page, "#pfReview > li:nth-child(2) .report-link", "explanation", "");
    check(r2.after.status === "Thanks: we'll check this question." && (await page.evaluate(() => SATPREP_ACCOUNT.backend.mockContentReports())).some(r => r.item_id === q1 && r.reason === "explanation" && r.comment === ""),
      "a report from the review is stored (no comment needed)", r2.after);
    await page.setViewport({ width: 360, height: 740 });
    await page.click("#pfReview > li:nth-child(2) .report-link");
    await page.waitForFunction(() => document.getElementById("reportDialog").open);
    const fit = await page.evaluate(() => { const r = document.getElementById("reportDialog").getBoundingClientRect(); return { l: r.left, r: r.right, vw: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth }; });
    check(fit.l >= 0 && fit.r <= fit.vw && fit.sw <= fit.vw, "360 px: the dialog fits the screen", fit);
    await L.shot(page, "p8-report-dialog-360", false);
    await page.keyboard.press("Escape");
    await page.setViewport({ width: 1280, height: 900 });

    // ── SAT: practice review and the full test's score report ──
    const before = (await page.evaluate(() => SATPREP_ACCOUNT.backend.mockContentReports())).length;
    await page.evaluate(() => { localStorage.setItem("xp.pf.enrol", JSON.stringify(Object.assign(JSON.parse(localStorage.getItem("xp.pf.enrol") || "{}"), { activeExam: "sat" }))); });
    await page.goto(BASE, { waitUntil: "load" });
    await page.waitForFunction(() => ["onboarding", "landing"].some(id => { const e = document.getElementById(id); return e && !e.hidden; }), { timeout: 30000 });
    if (await page.evaluate(() => !document.getElementById("onboarding").hidden)) await page.click("#onboardSkip");
    await L.waitScreen(page, "landing");
    await page.waitForFunction(() => typeof startSection === "function" && typeof loadPractice === "function", { timeout: 30000 });
    await page.evaluate(() => startSection("math", { allowShort: true, opts: Object.assign({}, loadPractice("math"), { length: 2, difficulty: "mixed" }) }));
    await L.waitScreen(page, "quiz");
    for (let i = 0; i < 10; i++) {
      if (await page.evaluate(() => !document.getElementById("results").hidden)) break;
      await L.answer(page, i % 2 === 0);
      await page.waitForFunction(() => !document.getElementById("nextBtn").hidden);
      await L.next(page);
      await sleep(150);
    }
    await L.waitScreen(page, "results");
    const satLinks = await page.$$eval("#reviewList .report-link", els => els.map(e => ({ item: e.dataset.reportItem, pack: e.dataset.reportPack, rev: e.dataset.reportRev })));
    const satIds = await page.evaluate(() => answerHistory.map(a => a.id));
    check(satLinks.length === satIds.length && satLinks.length >= 1 && satLinks.every(l => satIds.includes(l.item) && l.pack === "sat" && /^\d+$/.test(l.rev)), "SAT: every question in a practice set's review has the link (its ID, pack sat)", satLinks);
    // The review list sits in a collapsible "Review answers" block.
    await page.evaluate(() => { let d = document.querySelector("#reviewList li:first-child details"); d.open = true; for (let p = d.parentElement; p; p = p.parentElement) if (p.tagName === "DETAILS") p.open = true; });
    const r3 = await report(page, "#reviewList li:first-child .report-link", "wrong-answer", "I think B is right.");
    check(r3.after.status === "Thanks: we'll check this question." && (await page.evaluate(() => SATPREP_ACCOUNT.backend.mockContentReports())).length === before + 1, "SAT: a report from the practice review is stored", r3.after.status);
    // A finished full test (SAT's mock), seeded with real IDs of this build.
    const mathIds = await page.evaluate(() => loadSections(["math"]).then(() => sectionData.math.questions.filter(q => !q._spr).slice(0, 3).map(q => ({ id: q._id, t: q._topic }))));
    await page.evaluate((qs) => {
      const m = { section: "math", n: 1, tier: "standard", ids: qs.map(q => q.id), topics: qs.map(q => q.t), answers: [0, 1, 2], flagged: [false, false, false], struck: qs.map(() => [false, false, false, false]),
        index: 0, limitMs: 1920000, remainingMs: 0, usedMs: 1920000, warned: false, submitted: true, timeUp: false, results: [1, 0, 1], correct: null };
      const t = [{ v: 1, id: 9, date: "2026-11-16", completedAt: 1, test: "psat89", missed: 1, sections: { rw: { correct: 30, total: 54, route: "harder" }, math: { correct: 2, total: 3, route: "easier" } }, modules: [m] }];
      localStorage.setItem("sat-prep-tests", JSON.stringify(t));
      showTestReport(loadTestHistory()[0]);
      document.querySelectorAll("#trReview details").forEach(d => { d.open = true; });
    }, mathIds);
    await page.waitForFunction(() => document.querySelectorAll("#trReview .report-link").length >= 3, { timeout: 30000 });
    const tr = await page.$$eval("#trReview .report-link", els => els.map(e => e.dataset.reportItem));
    check(JSON.stringify(tr) === JSON.stringify(mathIds.map(q => q.id)), "SAT full test (mock) review: each question has the link with its ID", tr);
    await page.evaluate(() => { document.querySelector("#trReview li:nth-child(2) details").open = true; });
    const r4 = await report(page, "#trReview li:nth-child(2) .report-link", "unclear", "");
    const last = (await page.evaluate(() => SATPREP_ACCOUNT.backend.mockContentReports())).pop();
    check(r4.after.status === "Thanks: we'll check this question." && last.item_id === mathIds[1].id && last.pack === "sat" && last.reason === "unclear", "SAT full test review: the report is stored for that question", last);

    // ── The admin page ──
    const adm = await browser.newPage();
    const alog = L.instrument(adm);
    await adm.goto(BASE + "admin.html", { waitUntil: "load" });
    await adm.waitForFunction(() => /available|Local view/.test(document.getElementById("admGate").textContent), { timeout: 30000 });
    const g0 = await adm.evaluate(() => ({ gate: document.getElementById("admGate").textContent, body: document.getElementById("admBody").hidden }));
    check(g0.gate === "This page isn't available." && g0.body, "admin page: without the local flag (no server), nothing is shown", g0);
    await adm.evaluate(() => localStorage.setItem("examstdy.admin", "1"));
    await adm.reload({ waitUntil: "load" });
    await adm.waitForFunction(() => document.body.dataset.ready === "1", { timeout: 30000 });
    const g1 = await adm.evaluate(() => ({ server: !!document.getElementById("admServer"), queue: !!document.getElementById("admQueue") || !!document.getElementById("admQueueEmpty") }));
    check(!g1.server && g1.queue, "admin page with the flag, not a mock admin: content and this browser's queue, no server reports", g1);
    await page.evaluate(() => SATPREP_ACCOUNT.backend.mockGrantAdmin());
    await adm.reload({ waitUntil: "load" });
    await adm.waitForFunction(() => document.body.dataset.ready === "1" && document.getElementById("admServer"), { timeout: 30000 });
    const content = await adm.evaluate(() => ({
      asOf: document.getElementById("admAsOf").textContent, banks: [...document.querySelectorAll("#admBankTable tbody tr")].map(r => r.dataset.bank),
      packs: [...document.querySelectorAll(".adm-pack")].map(s => ({ id: s.dataset.pack, items: s.querySelector(".adm-items").textContent, cov: s.querySelector(".adm-coverage").textContent, chapters: s.querySelectorAll("tbody tr").length })),
      held: document.getElementById("admHeld").textContent,
    }));
    const man = JSON.parse(fs.readFileSync(path.join(ROOT, "packs", "neet", "manifest.json"), "utf8"));
    const neet = content.packs.find(p => p.id === "neet");
    check(/^\d{4}-\d{2}-\d{2}$/.test(content.asOf) && neet && Number(neet.items) === man.total && /^\d+ of \d+ chapters$/.test(neet.cov) && neet.chapters === man.chunks.length,
      "admin page: content date, NEET's approved items (" + man.total + "), coverage n of K and one row per chapter", { asOf: content.asOf, neet });
    check(["bio", "chem", "csat", "gs", "math-in", "phy"].every(b => content.banks.includes(b)) && /GRE/.test(content.held), "admin page: approved items per bank, and GRE listed as held back", content);
    const groups = await adm.$$eval("#admServer tbody tr", els => els.map(e => ({ item: e.dataset.item, n: e.querySelector(".adm-count").textContent, st: e.querySelector("select").value })));
    const g = groups.find(x => x.item === q0.id);
    check(g && g.n === "3" && g.st === "open" && groups.length >= 4, "admin page (mock admin): reports grouped by item with counts and status", groups);
    check(!(await adm.content()).includes((await page.evaluate(() => SATPREP_ACCOUNT.backend.mockContentReports()))[0].uid), "admin page: who sent a report isn't shown");
    await adm.select(`select[data-adm-status="${q0.id}"]`, "triaged");
    await adm.waitForFunction((id) => { const s = document.querySelector(`select[data-adm-status="${id}"]`); return s && !s.disabled && s.value === "triaged" && !document.getElementById("admReportsStatus").hidden; }, { timeout: 15000 }, q0.id);
    const tri = (await page.evaluate(() => SATPREP_ACCOUNT.backend.mockContentReports())).filter(r => r.item_id === q0.id).map(r => r.status);
    check(tri.length === 3 && tri.every(s => s === "triaged"), "admin page: triage sets every report of the item to triaged", tri);
    await L.shot(adm, "p8-admin-1280", true);
    await adm.setViewport({ width: 360, height: 740 });
    await sleep(300);
    const ov = await adm.evaluate(() => ({ sw: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth }));
    check(ov.sw <= ov.vw, "admin page: no sideways scroll at 360 px (tables scroll in their boxes)", ov);
    check(cleanLog(log).length === 0 && cleanLog(alog).length === 0, "accounts: no console errors, failed requests or CSP violations (app and admin page)", cleanLog(log).concat(cleanLog(alog)));
  } finally {
    await browser.close();
    server.close();
  }
}

async function demoScenario() {
  // A copy of this build made a demo deployment (tests/lib.js configAsDemo:
  // the mock, never the live project), served as a non-local host.
  const dir = path.join(SCRATCH, "demo");
  L.copyTree(PUB, dir);
  const cfg = path.join(dir, "config.js");
  fs.writeFileSync(cfg, L.configAsDemo(fs.readFileSync(cfg, "utf8")));
  const { server } = await RS.start({ port: DEMO_PORT, dir });
  const host = "demo.examstdy.test";
  const url = `http://${host}:${DEMO_PORT}/`;
  const browser = await L.requireTool("puppeteer-core").launch({ executablePath: L.CHROME, headless: true, userDataDir: fs.mkdtempSync(path.join(SCRATCH, "prof-")),
    args: ["--no-first-run", `--host-resolver-rules=MAP ${host} 127.0.0.1`, `--unsafely-treat-insecure-origin-as-secure=http://${host}:${DEMO_PORT}`], defaultViewport: { width: 1280, height: 900 } });
  await L.guardDownloads(browser); // downloads into a temp folder, never ~/Downloads
  const page = await browser.newPage();
  const log = L.instrument(page);
  page._dialogAction = "accept";
  // P2 turned the first-visit flow on by default in a demo; this scenario is the
  // demo's signed-in guest account (tests/onboarding-test.js covers guests' reports).
  await page.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { features: { firstVisit: false }, paused: false /* NEET is paused (2026-12-08): as offered, like L.launch */ }); });
  try {
    await page.goto(url, { waitUntil: "load" });
    await shown(page, "examPicker");
    check(await page.evaluate(() => SATPREP_BACKEND.isDemo()), "demo: the page runs in demo mode");
    await page.click('.exam-option[data-exam="neet"]');
    await page.waitForFunction(() => window.RUNNER && RUNNER.pack() && RUNNER.pack().id === "neet" && document.querySelector(".pf-series"), { timeout: 30000 });
    const ids = await mcqIds(page, "neet", 1);
    await page.evaluate((x) => RUNNER.start({ ids: x, label: "Demo report" }), ids);
    await shown(page, "pfQuiz");
    await answerPf(page);
    const r = await report(page, "#pfFeedbackExpl .report-link", "wrong-answer", "Key looks wrong.");
    check(r.after.status === "Thanks: in this demo, reports stay in your browser.", "demo: \"Thanks: in this demo, reports stay in your browser\"", r.after.status);
    const q = await page.evaluate(() => JSON.parse(localStorage.getItem("xp.pf.reports") || "[]"));
    check(q.length === 1 && q[0].item === ids[0] && q[0].rev >= 1 && q[0].pack === "neet" && q[0].reason === "wrong-answer" && q[0].comment === "Key looks wrong." && /^web-\d+$/.test(q[0].app) && q[0].at &&
      Object.keys(q[0]).sort().join() === "app,at,comment,item,pack,reason,rev", "demo: queued in this browser with item, rev, pack, reason, comment, app version and date, and no user identity", q[0]);
    check((await page.evaluate(() => SATPREP_ACCOUNT.backend.mockContentReports())).length === 0, "demo: nothing reaches the (mock) server");
    const lim = await page.evaluate(async () => { const out = []; for (let i = 0; i < 20; i++) out.push(await REPORT.send({ id: "phy:demo" + i, rev: 1, pack: "neet" }, "typo", "")); return out.map(x => x.ok ? "ok" : x.code); });
    check(lim.slice(0, 19).every(x => x === "ok") && lim[19] === "rate-limited", "demo: 20 reports a day from this browser, then refused", lim.slice(-3));
    // Admin page: only with the local flag.
    await page.goto(url + "admin.html", { waitUntil: "load" });
    await page.waitForFunction(() => /available/.test(document.getElementById("admGate").textContent), { timeout: 30000 });
    check(await page.evaluate(() => document.getElementById("admBody").hidden && !document.getElementById("admPacks").innerHTML), "demo admin page: not available without the local flag (no content shown)");
    await page.evaluate(() => localStorage.setItem("examstdy.admin", "1"));
    await page.reload({ waitUntil: "load" });
    await page.waitForFunction(() => document.body.dataset.ready === "1", { timeout: 30000 });
    const a = await page.evaluate(() => ({ rows: document.querySelectorAll("#admQueue tbody tr").length, first: (document.querySelector("#admQueue tbody tr:last-child th") || {}).textContent, server: !!document.getElementById("admServer"),
      packs: document.querySelectorAll(".adm-pack").length, robots: document.querySelector('meta[name="robots"]').content }));
    check(a.rows === 20 && a.first === ids[0] && !a.server && a.packs >= 6, "demo admin page with the flag: content status from the build and this browser's 20 reports", a);
    await L.shot(page, "p8-admin-demo-1280", true);
    check(cleanLog(log).length === 0, "demo: no console errors, failed requests or CSP violations", cleanLog(log));
  } finally {
    await browser.close();
    server.close();
  }
}

let PUB = null;
(async () => {
  PUB = RS.build();
  info("build: " + PUB);
  nodeChecks(PUB);
  if (!NODE_ONLY) {
    await accountsScenario();
    await demoScenario();
  }
  process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); L.summary(); process.exit(1); });
