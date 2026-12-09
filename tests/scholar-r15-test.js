#!/usr/bin/env node
/*
 * Release 15 (scholar-r15):
 *  1. r14 tester L1: render.yaml's exam-path comment no longer says every slashless
 *     exam path is served without a redirect. Live (2026-12-09), only /msse-4,
 *     /msse-7, /auth/confirm and /trademarks answer 200 without the slash;
 *     /jee-main, /jee-adv, /neet, /upsc-pre and /mpsc-pre get Render's 301 to /x/.
 *  2. r14 tester L2, the test servers' fidelity (tests/route-server.js, tests/csp-server.js):
 *     (a) every header rule that matches is sent as its own header line, as Render does,
 *         so a duplicate CSP shows up (before, the last one silently won);
 *     (b) an option (slashless: LIVE_SLASHLESS_200, or true) serves a directory's slashless
 *         URL as 200 with its page and headers, as Render does for those four paths; the
 *         default stays 301 (tests/adults-first-test.js expects it for /trademarks).
 *  3. The practice quiz title (and its chapter line) is rebuilt in the page language on a
 *     language switch (core/runner.js redrawQuiz, called by core/i18n.js redraw), the same
 *     mechanism as the results title (r14 F2). msse-7, an Auto set: "पेपर १ · आपोआप" ⇄
 *     "Paper 1 · Auto".
 *  4. Numbered choices for MSCE past papers in every choice type: the old Class 8 "select
 *     two" items (qtype mcq-multi, exam "MSCE PSS Class 8") read A-D while MSCE numbers
 *     them 1-4. The packs already say so (pack.json pyq.exams[].optionLabels "numeric");
 *     core/qtypes.js now uses that label (lab) for the two-answer types' buttons, key
 *     hints, feedback, review and the accepted-sets note, and prints Devanagari digits on
 *     a Marathi page (१-४). In practice and in a full timed paper, mr and en.
 *
 *   node tests/scholar-r15-test.js         Node, the served trees, then the browser (3-4)
 *   node tests/scholar-r15-test.js node    without the browser
 *
 * Ports: SCHOLAR_R15_PORT (default 5971, and the next four), SCHOLAR_R15_UI_PORT (5977).
 */
const fs = require("fs");
const path = require("path");
const http = require("http");
const L = require("./lib");
const { check, info } = L;
const CS = require("./csp-server");
const RS = require("./route-server");

const ROOT = L.ROOT;
const PACK = "msse-7";
const OTHER = { mr: "en", en: "mr" };
const DEVA = "०१२३४५६७८९";
const digits = (s, lang) => (lang === "mr" ? String(s).replace(/[0-9]/g, d => DEVA[d]) : String(s));
const hasDeva = (s) => /[ऀ-ॿ]/.test(s);

// One request, its raw header lines (a header sent twice is two lines).
function raw(port, p) {
  return new Promise((resolve, reject) => {
    // agent: false: a fresh connection each time (a kept-alive one outlives a server restarted on its port).
    http.get({ host: "127.0.0.1", port, path: p, agent: false }, (r) => {
      const lines = [];
      for (let i = 0; i < r.rawHeaders.length; i += 2) lines.push([r.rawHeaders[i].toLowerCase(), r.rawHeaders[i + 1]]);
      r.resume();
      resolve({ status: r.statusCode, lines, location: r.headers.location || null });
    }).on("error", reject);
  });
}
const lines = (r, name) => r.lines.filter(([n]) => n === name.toLowerCase()).map(([, v]) => v);
const listen = (s) => new Promise(r => s.close(r));
// Removes a route-server build (<tmp>/satprep-routes-*/public): only ever that folder.
function dropBuild(pub) {
  const d = path.dirname(pub);
  if (path.basename(pub) === "public" && /^satprep-routes-/.test(path.basename(d))) fs.rmSync(d, { recursive: true, force: true });
}

// ── 1. render.yaml's comments (L1) ──
function partL1() {
  const y = fs.readFileSync(path.join(ROOT, "render.yaml"), "utf8");
  const comments = y.split("\n").filter(l => /^\s*#/.test(l)).map(l => l.replace(/^\s*#\s?/, "")).join(" ");
  check(!/and \/<id> \(no slash\) too, without redirecting/.test(comments), "L1: render.yaml no longer says every slashless exam path is served without redirecting");
  const head = comments.slice(comments.indexOf("Platform E1.8, exam paths"), comments.indexOf("No routes:"));
  check(/\/msse-4 and \/msse-7 answer 200/.test(head) && /\/jee-main, \/jee-adv, \/neet, \/upsc-pre and \/mpsc-pre get Render's own 301/.test(head),
    "L1: the exam-path comment says /msse-4 and /msse-7 answer 200 and the five older exam paths get Render's 301", head);
  check(/\/msse-4, \/msse-7, \/auth\/confirm and \/trademarks/.test(comments), "L1: the Directory pages comment names the four paths Render serves without the slash");
  check(JSON.stringify(CS.LIVE_SLASHLESS_200) === JSON.stringify(["/msse-4", "/msse-7", "/auth/confirm", "/trademarks"]) && RS.LIVE_SLASHLESS_200 === CS.LIVE_SLASHLESS_200,
    "L1/L2: csp-server.js LIVE_SLASHLESS_200 lists exactly those four (route-server.js re-exports it)");
  const rep = fs.readFileSync(path.join(ROOT, "reports", "dev", "2026-12-09-scholar-r14.md"), "utf8");
  check(/Correction \(r15, tester L1\)/.test(rep) && /`\/jee-main`[^\n]*\*\*301 to `\/<id>\/`\*\*/.test(rep) && !/and `\/msse-4` and `\/jee-main` without the slash/.test(rep),
    "L1: the r14 dev report's deploy guidance no longer expects a page at /jee-main (a 301), and says so");
  // The rules are the same as r14's: nothing but comments changed (the CSP lengths the tester counted).
  const H = CS.renderHeaders();
  const csp = (u) => H.filter(h => h.name === "Content-Security-Policy" && CS.matches(h.path, u)).map(h => h.value.length);
  check(JSON.stringify([csp("/auth/confirm/"), csp("/trademarks/"), csp("/msse-4/"), csp("/jee-main"), csp("/")]) === "[[309],[363],[685],[685],[685]]" && CS.dirHeaderProblems().length === 0,
    "L1: header values unchanged: one CSP each, 309 (auth), 363 (trademarks), 685 (app); the directory-pages check still passes");
}

// ── 2. The test servers (L2) ──
async function partL2() {
  // (a) addHeaders: one value per matching rule.
  const rules = [{ path: "/x/*", name: "A", value: "1" }, { path: "/x/", name: "A", value: "2" }, { path: "/x/*", name: "A", value: "3" }, { path: "/y/*", name: "B", value: "4" }];
  const h1 = CS.addHeaders({}, rules, "/x/"), h2 = CS.addHeaders({}, rules, "/x");
  check(JSON.stringify(h1) === '{"A":["1","3"]}' && JSON.stringify(h2) === '{"A":"2"}', "L2a: addHeaders keeps every matching rule's value (two matches: two values), one match: one value", { h1, h2 });

  const H = CS.renderHeaders();
  const cspRule = H.find(h => h.path === "/msse-4/*" && h.name === "Content-Security-Policy");
  const dup = H.concat([{ ...cspRule }, { path: "/trademarks/*", name: "Content-Security-Policy", value: H.find(h => h.path === "/trademarks/*" && h.name === "Content-Security-Policy").value }]);
  const base = Number(process.env.SCHOLAR_R15_PORT || 5971);
  const pub = RS.build();

  // route-server, render.yaml's rules: exactly one CSP line on every directory page's URLs, now counted for real.
  {
    const { server } = await RS.start({ port: base, dir: pub });
    try {
      const bad = [];
      for (const d of CS.dirPages()) for (const u of ["/" + d + "/", "/" + d + "/index.html", "/" + d + "/?q=1"]) {
        const r = await raw(base, u);
        if (r.status !== 200 || lines(r, "content-security-policy").length !== 1 || lines(r, "cache-control").length > 1) bad.push([u, r.status, lines(r, "content-security-policy").length]);
      }
      check(bad.length === 0, "L2a: route-server, render.yaml's rules: each directory page's /x/, /x/index.html and /x/?q=1 answer 200 with exactly one CSP line (raw headers)", bad);
      const s = await raw(base, "/msse-4"), t = await raw(base, "/trademarks");
      check(s.status === 301 && s.location === "/msse-4/" && t.status === 301, "L2b: by default route-server still answers a slashless directory with a 301 (adults-first-test relies on it)", { s: s.status, t: t.status });
    } finally { await listen(server); }
  }
  // route-server with a duplicate rule: two CSP lines.
  {
    const { server } = await RS.start({ port: base + 1, dir: pub, headers: dup });
    try {
      const r = await raw(base + 1, "/msse-4/"), t = await raw(base + 1, "/trademarks/"), j = await raw(base + 1, "/jee-main/");
      check(lines(r, "content-security-policy").length === 2 && lines(t, "content-security-policy").length === 2 && lines(j, "content-security-policy").length === 1,
        "L2a: route-server with a duplicated CSP rule sends two CSP lines (/msse-4/, /trademarks/), as Render would; untouched paths keep one", { msse4: lines(r, "content-security-policy").length, tm: lines(t, "content-security-policy").length });
    } finally { await listen(server); }
  }
  // route-server, slashless as live.
  {
    const { server } = await RS.start({ port: base + 2, dir: pub, slashless: RS.LIVE_SLASHLESS_200 });
    try {
      const got = {};
      for (const u of RS.LIVE_SLASHLESS_200) {
        const r = await raw(base + 2, u), d = await raw(base + 2, u + "/");
        got[u] = { status: r.status, csp: lines(r, "content-security-policy").length, same: lines(r, "content-security-policy")[0] === lines(d, "content-security-policy")[0], cache: lines(r, "cache-control").join("|") };
      }
      check(Object.values(got).every(g => g.status === 200 && g.csp === 1 && g.same), "L2b: route-server { slashless: LIVE_SLASHLESS_200 }: /msse-4, /msse-7, /auth/confirm, /trademarks answer 200 with one CSP, the same as at /x/", got);
      check(got["/msse-4"].cache === "no-cache" && got["/auth/confirm"].cache === "no-cache", "L2b: and the slashless /msse-4 and /auth/confirm are never cached (Cache-Control: no-cache)", got);
      const old = {};
      for (const d of ["jee-main", "jee-adv", "neet", "upsc-pre", "mpsc-pre"]) { const r = await raw(base + 2, "/" + d); old[d] = [r.status, r.location]; }
      check(Object.entries(old).every(([d, [s, l]]) => s === 301 && l === "/" + d + "/"), "L2b: the five older exam paths still get a 301 to /x/, as live", old);
      const page = await (await fetch("http://127.0.0.1:" + (base + 2) + "/msse-7")).text();
      check(/<base href="\/">/.test(page), "L2b: the slashless /msse-7 serves the app page itself");
    } finally { await listen(server); }
  }
  // csp-server: duplicates and the slashless option (it serves the repo, where trademarks/ and auth/confirm/ are directories).
  {
    const { server } = await CS.start(base + 3, { quiet: true, headers: dup, slashless: CS.LIVE_SLASHLESS_200 });
    try {
      const t = await raw(base + 3, "/trademarks/"), ts = await raw(base + 3, "/trademarks"), a = await raw(base + 3, "/auth/confirm");
      const tl = lines(t, "content-security-policy");
      check(tl.length === 2 && tl.every(v => /report-uri \/__csp-report$/.test(v)), "L2a: csp-server with a duplicated CSP rule sends two CSP lines, each with its report-uri", tl.length);
      check(ts.status === 200 && lines(ts, "content-security-policy").length === 1 && a.status === 200 && lines(a, "content-security-policy").length === 1 && lines(a, "x-robots-tag")[0] === "noindex",
        "L2b: csp-server { slashless }: /trademarks and /auth/confirm answer 200 with their headers (one CSP each)", { ts: ts.status, a: a.status });
    } finally { await listen(server); }
    const { server: s2 } = await CS.start(base + 4, { quiet: true });
    try {
      const ts = await raw(base + 4, "/trademarks"), t = await raw(base + 4, "/trademarks/");
      check(ts.status === 404 && t.status === 200 && lines(t, "content-security-policy").length === 1, "L2b: csp-server without the option behaves as before (/trademarks 404, /trademarks/ 200 with one CSP)", { ts: ts.status });
    } finally { await listen(s2); }
  }
  dropBuild(pub);
}

// ── Browser helpers (as scholar-r14-test) ──
async function openPack(browser, base, lang, vp, errors) {
  const page = await browser.newPage();
  await page.setViewport(vp);
  page.on("pageerror", err => errors.push(lang + ": " + err.message));
  page.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource|net::/.test(m.text())) errors.push(lang + ": " + m.text()); });
  await page.evaluateOnNewDocument((lang) => { try { if (!sessionStorage.getItem("r15.langSet")) { localStorage.setItem("examstdy.lang", lang); sessionStorage.setItem("r15.langSet", "1"); } } catch (_) {} }, lang);
  await page.goto(base + PACK + "/", { waitUntil: "load" });
  await examHome(page);
  return page;
}
async function examHome(page) {
  await page.waitForFunction(() => { const s = document.getElementById("examHome"); return s && !s.hidden; }, { timeout: 30000 });
  if (await page.waitForSelector('#ehMediumCard [data-medium="mr"]', { timeout: 3000 }).catch(() => null)) await page.click('#ehMediumCard [data-medium="mr"]');
  await page.waitForFunction(() => window.RUNNER && RUNNER.pack && RUNNER.pack() && document.querySelector("[data-pf-auto]") && document.querySelector("[data-mk-open]"), { timeout: 30000 });
  await L.sleep(300);
}
// The top bar's switch where it shows, else I18N.set (what the switch and Settings call).
async function switchTo(page, lang) {
  await page.evaluate((l) => {
    const all = [...document.querySelectorAll(`.lang-switch [data-lang-set="${l}"]`)].filter(b => b.getClientRects().length && !b.closest("[inert]"));
    if (all.length) all[0].click(); else I18N.set(l);
  }, lang);
  await page.waitForFunction((l) => document.documentElement.lang === l, { timeout: 5000 }, lang).catch(() => {});
  await L.sleep(400);
}

// ── 3. The quiz title follows a switch ──
async function quizTitle(page, lang) {
  await page.evaluate(() => { const s = document.getElementById("pfLength"); if (s) { s.value = [...s.options].map(o => o.value).sort((a, b) => a - b)[0]; s.dispatchEvent(new Event("change", { bubbles: true })); } });
  await page.evaluate(() => document.querySelector("[data-pf-auto]").click());
  await page.waitForFunction(() => { const r = RUNNER.state(); return r && r.questions && r.questions.length && document.body.dataset.screen === "pfQuiz"; }, { timeout: 20000 });
  await L.sleep(400);
  const read = () => page.evaluate(() => ({ t: document.getElementById("pfQuizTitle").textContent, m: document.getElementById("pfQMeta").textContent, idx: RUNNER.state().index, n: RUNNER.state().states.filter(s => s.answer).length }));
  const ok = (s, l) => (l === "mr" ? / · आपोआप$/.test(s) && !/[A-Za-z]/.test(s) : / · Auto$/.test(s) && !hasDeva(s));
  const a = await read();
  check(ok(a.t, lang), `3: the Auto set's quiz title (${lang}): "${a.t}"`, a);
  await switchTo(page, OTHER[lang]);
  const b = await read();
  check(ok(b.t, OTHER[lang]), `3: the quiz title after ${lang} -> ${OTHER[lang]}: "${b.t}" (was the old language's series name)`, b);
  check(OTHER[lang] === "en" ? !hasDeva(b.m) : b.m !== a.m || !/[A-Za-z]/.test(b.m), `3: the quiz's chapter line follows too (${OTHER[lang]}): "${b.m}"`, { before: a.m, after: b.m });
  check(b.idx === a.idx && b.n === a.n, "3: the switch leaves the set where it was (same question, no answer added)", { a, b });
  await switchTo(page, lang);
  const c = await read();
  check(c.t === a.t && c.m === a.m, `3: and back to ${lang}: as before ("${c.t}")`, { a, c });
  // Leave the set.
  await page.evaluate(() => WORKSPACE.openExam("msse-7"));
  await examHome(page);
}

// ── 4. Numbered choices ──
const andWord = (l) => (l === "mr" ? "आणि" : "and");
const pairText = (key, l) => digits(key[0] + 1, l) + " " + andWord(l) + " " + digits(key[1] + 1, l);

// Unit-level, in the page (the page's QTYPES, PYQ and I18N): which items are numbered, and the accepted-sets note.
async function labelUnits(page, lang) {
  const u = await page.evaluate(() => {
    const long = ["The first of four long options, written out at length here.", "The second of four long options, written out at length here.", "The third of four long options, written out at length here.", "The fourth of four long options, written out at length here."];
    const mk = (exam, extra) => Object.assign({ _bank: "msse-en", qtype: "select-two", options: long.slice(), correct: [0, 2] }, exam ? { _pyq: { exam, year: 2023, paper: "Paper 2", n: 5 } } : {}, extra || {});
    const pss = mk("MSCE PSS Class 8"), ups = mk("MSCE UPS Class 7"), ours = mk(null), other = mk("Some Other Exam");
    const labels = (o) => [0, 1, 2, 3].map(i => QTYPES.label(o, i)).join("");
    const rec = mk("MSCE UPS Class 7", { acceptSets: [[0, 3], [2, 3]], picked: [0, 2], isCorrect: true });
    const t = QTYPES.get("select-two");
    const div = document.createElement("div");
    div.innerHTML = t.reviewOptionsHtml(rec, false);
    return {
      pss: labels(pss), ups: labels(ups), ours: labels(ours), other: labels(other), sat: labels({ options: long }),
      numbered: [QTYPES.numbered(pss), QTYPES.numbered(ours)],
      note: (div.querySelector(".qt-accept-sets") || {}).textContent || "",
      detail: [...div.querySelectorAll(".detail-letter")].map(e => e.textContent).join(""),
      right: t.rightAnswer(rec), yours: t.yourAnswer(rec),
    };
  });
  const n = digits("1234", lang);
  check(u.pss === n && u.ups === n && u.ours === "ABCD" && u.other === "ABCD" && u.sat === "ABCD" && u.numbered.join() === "true,false",
    `4 (${lang}): QTYPES.label: MSCE PSS Class 8 and UPS Class 7 past items ${n}; our items, another exam's and SAT's ABCD`, u);
  const want = [[0, 2], [0, 3], [2, 3]].map(k => pairText(k, lang)).join("; ");
  check(u.note.includes(want) && !/\b[A-D] (and|आणि) [A-D]\b/.test(u.note), `4 (${lang}): the accepted-sets note names the pairs by the exam's numbers: "${want}"`, u.note);
  check(u.detail === n && u.yours === pairText([0, 2], lang) && u.right === [[0, 2], [0, 3], [2, 3]].map(k => pairText(k, lang)).join(" / "),
    `4 (${lang}): review options ${n}; the right and your answer in numbers, "and" in the page language ("${u.right}" / "${u.yours}")`, u);
}

// A practice set of one old Class 8 two-answer past question and one single-answer MSCE past question.
async function practiceLabels(page, lang, vp) {
  const tag = `(${lang}, ${vp.width})`;
  const ids = await page.evaluate(async () => {
    const p = RUNNER.pack(), C = RUNNER.ctxFor(p);
    const all = await C.store.ensureChunks(C.order.slice()).then(list => [].concat(...list.map(d => d.questions)));
    const ok = (q) => q._pyq && q._levels && q._levels[p.id] && PYQ.inPractice(p, q);
    const multi = all.find(q => ok(q) && q.qtype === "mcq-multi" && q._pyq.exam === "MSCE PSS Class 8" && Array.isArray(q.correct) && q.correct.length === 2 && q.options.length === 4);
    const single = all.find(q => ok(q) && (!q.qtype || q.qtype === "mcq-single") && Number.isInteger(q.correct) && q.options.length === 4 && !q._pyq.optionMarks);
    return multi && single ? { multi: multi._id, key: multi.correct, single: single._id, exam: single._pyq.exam } : null;
  });
  check(!!ids, `4 practice ${tag}: msse-7 has an old Class 8 two-answer past question and a single-answer MSCE past question in practice`, ids);
  if (!ids) return;
  await page.evaluate((ids) => RUNNER.start({ ids: [ids.multi, ids.single] }), ids);
  await page.waitForFunction(() => { const r = RUNNER.state(); return r && r.questions && r.questions.length === 2 && document.querySelector("#pfOptions .option"); }, { timeout: 20000 });
  await L.sleep(300);
  const n = digits("1234", lang);
  const q1 = await page.evaluate(() => ({ labels: [...document.querySelectorAll("#pfOptions .option-letter")].map(e => e.textContent).join(""), titles: [...document.querySelectorAll("#pfOptions .option-letter")].map(e => e.title), qtype: RUNNER.state().questions[0].qtype }));
  const titleOk = q1.titles.every((t, i) => (lang === "en" ? t === "Press " + (i + 1) : t.includes(digits(i + 1, "mr")) && !/[A-Za-z]/.test(t)));
  check(q1.qtype === "mcq-multi" && q1.labels === n && titleOk, `4 practice ${tag}: the old Class 8 "select two" item's choices read ${n} (were ABCD), key hints "${q1.titles[0]}"`, q1);
  if (vp.width <= 600) { const o = await L.overflowReport(page); check(o.scrollWidth <= o.vw, `4 practice ${tag}: nothing scrolls sideways`, { sw: o.scrollWidth, vw: o.vw }); }
  // Answer it right: the feedback names the pair by number.
  for (const i of ids.key) await page.evaluate((i) => document.querySelector(`#pfOptions .option[data-idx="${i}"]`).click(), i);
  await page.waitForFunction(() => !document.getElementById("pfSubmit").disabled, { timeout: 5000 });
  await page.evaluate(() => document.getElementById("pfSubmit").click());
  await page.waitForSelector("#pfFeedback:not([hidden])", { timeout: 10000 });
  const lead = await page.evaluate(() => (document.querySelector("#pfFeedback .feedback-answer b") || {}).textContent || "");
  check(lead === pairText(ids.key, lang), `4 practice ${tag}: the feedback reads "${pairText(ids.key, lang)}"`, lead);
  await page.evaluate(() => document.getElementById("pfNext").click());
  await page.waitForFunction(() => RUNNER.state() && RUNNER.state().index === 1 && document.querySelector("#pfOptions .option"), { timeout: 10000 });
  await L.sleep(200);
  const l2 = await page.evaluate(() => [...document.querySelectorAll("#pfOptions .option-letter")].map(e => e.textContent).join(""));
  check(l2 === n, `4 practice ${tag}: a single-answer MSCE past question (${ids.exam}) reads ${n} too`, l2);
  await page.evaluate(() => document.querySelector("#pfOptions .option").click());
  await page.waitForFunction(() => !document.getElementById("pfSubmit").disabled, { timeout: 5000 });
  await page.evaluate(() => document.getElementById("pfSubmit").click());
  await page.waitForSelector("#pfNext:not([hidden])", { timeout: 10000 });
  await page.evaluate(() => document.getElementById("pfNext").click());
  await page.waitForFunction(() => { const r = document.getElementById("pfResults"); return r && !r.hidden; }, { timeout: 15000 });
  await L.sleep(300);
  const review = () => page.evaluate(() => [...document.querySelectorAll("#pfReview .pf-review-item")].map(li => [...li.querySelectorAll(".detail-letter")].map(e => e.textContent).join("")));
  const r1 = await review();
  check(r1.length === 2 && r1.every(x => x === n), `4 practice ${tag}: the results review numbers both items' choices ${n}`, r1);
  await switchTo(page, OTHER[lang]);
  const r2 = await review(), m = digits("1234", OTHER[lang]);
  check(r2.length === 2 && r2.every(x => x === m), `4 practice ${tag}: after ${lang} -> ${OTHER[lang]} the review reads ${m}`, r2);
  await switchTo(page, lang);
  await page.evaluate(() => WORKSPACE.openExam("msse-7"));
  await examHome(page);
}

// A full timed paper of the old Class 8 exam: its two-answer item, then the paper's review.
async function paperLabels(page, lang) {
  const key = await page.evaluate(async () => {
    const p = RUNNER.pack();
    const list = PYQ.sittings(p).filter(s => s.exam === "MSCE PSS Class 8");
    return list.map(s => s.key);
  });
  check(key.length > 0, `4 paper (${lang}): msse-7 lists old Class 8 papers`, key.length);
  let at = -1;
  for (const k of key) {
    await page.evaluate((k) => { const b = document.querySelector(`[data-pyq-start="${k}"]`); if (b) b.click(); else PYQ.startPaper(k); }, k);
    await page.waitForFunction(() => { const t = document.getElementById("mkTest"); return t && !t.hidden && MOCK.state(); }, { timeout: 30000 });
    at = await page.evaluate(() => MOCK.state().questions.findIndex(q => q.qtype === "mcq-multi"));
    if (at >= 0) break;
    await page.evaluate(() => WORKSPACE.openExam("msse-7"));
    await examHome(page);
  }
  check(at >= 0, `4 paper (${lang}): an old Class 8 paper with a two-answer item started`, at);
  if (at < 0) return;
  // To that question (the palette's own handler, by a button for it).
  await page.evaluate((i) => { const b = document.createElement("button"); b.dataset.mkQ = String(i); document.getElementById("mkTest").appendChild(b); b.click(); b.remove(); }, at);
  await page.waitForFunction((i) => MOCK.state().live.cur === i, { timeout: 5000 }, at);
  await L.sleep(300);
  const n = digits("1234", lang);
  const labs = await page.evaluate(() => [...document.querySelectorAll("#mkOptions .option-letter")].map(e => e.textContent).join(""));
  check(labs === n, `4 paper (${lang}): in the timed paper the two-answer item's choices read ${n}`, labs);
  const q = await page.evaluate((i) => MOCK.state().questions[i].correct, at);
  for (const i of q) await page.evaluate((i) => document.querySelector(`#mkOptions .option[data-idx="${i}"]`).click(), i);
  await page.click("#mkSaveNext");
  await L.sleep(200);
  await page.click("#mkSubmitBtn");
  await page.waitForFunction(() => document.getElementById("mkDialog").open, { timeout: 5000 });
  await page.click("#mkDlgSubmit");
  await page.waitForFunction(() => { const r = document.getElementById("mkResults"); return r && !r.hidden && document.querySelector("#mkReview .pf-review-item"); }, { timeout: 20000 });
  await L.sleep(400);
  const rev = () => page.evaluate((i) => { const li = document.querySelector(`#mkReview [data-mk-item="${i}"]`); return li ? [...li.querySelectorAll(".detail-letter")].map(e => e.textContent).join("") : null; }, at);
  const r1 = await rev();
  check(r1 === n, `4 paper (${lang}): the paper's review numbers that item's choices ${n}`, r1);
  await switchTo(page, OTHER[lang]);
  const r2 = await rev();
  check(r2 === digits("1234", OTHER[lang]), `4 paper: after ${lang} -> ${OTHER[lang]} the paper's review reads ${digits("1234", OTHER[lang])}`, r2);
  await switchTo(page, lang);
}

async function browserChecks() {
  const port = Number(process.env.SCHOLAR_R15_UI_PORT || 5977);
  const pub = RS.build();
  const { server } = await RS.start({ port, dir: pub });
  const base = "http://127.0.0.1:" + port + "/";
  info("serving " + base);
  const errors = [];
  for (const lang of ["mr", "en"]) {
    const { browser } = await L.launch({ exam: null, viewport: { width: 1366, height: 900 } });
    try {
      const page = await openPack(browser, base, lang, { width: 1366, height: 900 }, errors);
      await quizTitle(page, lang);
      await labelUnits(page, lang);
      await practiceLabels(page, lang, { width: 1366, height: 900 });
      await paperLabels(page, lang);
      await page.close();
      const phone = await openPack(browser, base, lang, { width: 390, height: 844 }, errors);
      await quizTitle(phone, lang);
      await practiceLabels(phone, lang, { width: 390, height: 844 });
      await phone.close();
    } catch (e) { check(false, `browser (${lang}): ran to the end`, e.stack); } finally { await browser.close(); }
  }
  await listen(server);
  dropBuild(pub);
  check(errors.length === 0, "browser: no console errors or page errors", errors.slice(0, 8));
}

(async () => {
  partL1();
  await partL2();
  // Versions of the changed shipped files.
  {
    const idx = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
    const v = (re) => Number((re.exec(idx) || [])[1]);
    const sw = /const SHELL_VERSION = "(\d+)"/.exec(fs.readFileSync(path.join(ROOT, "sw.js"), "utf8"));
    check(v(/core\/qtypes\.js\?v=(\d+)/) >= 12 && v(/core\/i18n\.js\?v=(\d+)/) >= 9 && v(/core\/runner\.js\?v=(\d+)/) >= 38 && sw && Number(sw[1]) >= 150,
      "versions: core/qtypes.js v12, core/i18n.js v9, core/runner.js v38, sw.js SHELL_VERSION 150 (or later)", sw && sw[1]);
    const i18n = fs.readFileSync(path.join(ROOT, "core", "i18n.js"), "utf8");
    check(/screen === "pfQuiz" && root\.RUNNER && root\.RUNNER\.redrawQuiz/.test(i18n), "3: core/i18n.js redraw calls RUNNER.redrawQuiz on the quiz screen (as redrawResults on the results)");
  }
  if (process.argv[2] !== "node") await browserChecks();
  process.exit(L.summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
