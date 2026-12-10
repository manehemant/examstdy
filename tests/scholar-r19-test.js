#!/usr/bin/env node
/*
 * Release 19 (scholar-r19):
 *  1. The rebuild ships alt-text batch 1 (2017 PSS Paper 2, Marathi medium: 8gr06dhrqm, ahdd5b5ob6,
 *     p9p3gu4wqa, muaj2on6ty, y7jmwzi3sp): every link file still carries toughness and levels, and
 *     the batch's link files carry the source's fig.alt.
 *  2. A pending ?q= link continues after the msse-4/msse-7 medium picker (tester note 2 on 3b50cba6:
 *     signed in with no medium stored, /msse-4/?q=pr66sh6nad showed the picker and ?q= stayed). After
 *     the pick the question opens when it is that medium's or shared; another medium's question, one
 *     under the floor, a key_disputed one or a stale file give the home with q.linkRefused. Either way
 *     ?q= leaves the address. An answered link brought back by sign-up (?qa=, reveal) opens whatever
 *     the medium; a student whose medium was already stored is unchanged (no medium check).
 *  3. content/PYQ.md: key_disputed covers more valid answers than the question asks for.
 *
 *   node tests/scholar-r19-test.js         Node, then the browser
 *   node tests/scholar-r19-test.js node    without the browser
 *
 * Port: SCHOLAR_R19_UI_PORT (default 5986).
 */
"use strict";
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const { check, info } = L;
const RS = require("./route-server");

const ROOT = L.ROOT;
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const QDIR = path.join(ROOT, "content-dist", "q");
const qfile = (id) => JSON.parse(fs.readFileSync(path.join(QDIR, id + ".json"), "utf8"));
const REFUSED = { en: "The question in that link isn't part of practice.", mr: "लिंकमधला प्रश्न सरावात नाही." };
const BATCH1 = ["8gr06dhrqm", "ahdd5b5ob6", "p9p3gu4wqa", "muaj2on6ty", "y7jmwzi3sp"];

// ── Node ──
function nodeChecks() {
  // 1. The rebuild.
  const files = fs.readdirSync(QDIR).filter(f => f.endsWith(".json")).map(f => JSON.parse(fs.readFileSync(path.join(QDIR, f), "utf8")));
  const bad = files.filter(j => !Number.isInteger(j.toughness) || !j.levels || typeof j.levels !== "object" || j.keyDisputed);
  // The count follows the build: exactly the IDs on the packs' link lists (content-dist/links, r21),
  // no more, no fewer. The alt-text batches relabel items toughness 1 and their link files go:
  // 8a36xzh9t7 (batch 2, r19), a6mpw6sf1x (batch 3, r20), fo8y8eao3p and z8blkxn0n5 (batch 8, r22).
  const LDIR = path.join(ROOT, "content-dist", "links");
  const listed = new Set();
  for (const f of fs.readdirSync(LDIR).filter(f => f.endsWith(".json"))) for (const id of JSON.parse(fs.readFileSync(path.join(LDIR, f), "utf8")).ids || []) listed.add(id);
  const names = new Set(files.map(j => String(j.id || "").replace(/^[^:]*:/, "")));
  const sameSet = names.size === files.length && listed.size === files.length && [...listed].every(id => names.has(id));
  check(files.length > 4000 && sameSet && bad.length === 0, `1: all ${files.length} content-dist/q files keep toughness and levels, one for each ID on the packs' link lists (${listed.size})`, { bad: bad.slice(0, 3).map(j => j.id), files: files.length, listed: listed.size, names: names.size });
  for (const id of ['8a36xzh9t7', 'a6mpw6sf1x', 'fo8y8eao3p', 'z8blkxn0n5'])
    check(!fs.existsSync(path.join(ROOT, `content-dist/q/${id}.json`)), `1: no link file for ${id} (toughness 1 since its alt-text batch)`);
  const src = new Map();
  for (const l of read("content/msse-intel/pss-pyq-2017.jsonl").split("\n")) { if (!l.trim()) continue; const it = JSON.parse(l); src.set(it.id, it); }
  const alts = BATCH1.filter(id => fs.existsSync(path.join(QDIR, id + ".json"))).map(id => {
    const j = qfile(id), it = src.get("msse-intel:" + id);
    return { id, ok: !!(it && it.fig && it.fig.alt && j.fig && j.fig.alt === it.fig.alt && j.rev === it.rev) };
  });
  check(alts.length === 4 && alts.every(a => a.ok), "1: batch 1's link files (4; y7jmwzi3sp has none) carry the source's fig.alt and rev", alts);
  const B = require(path.join(ROOT, "tools", "build-content.js"));
  check(typeof B.linkPayload === "function", "1: tools/build-content.js still exports linkPayload");

  // 2. Source: the pending link and the medium check.
  const ws = read("core/workspace.js"), ql = read("core/qlink.js"), rn = read("core/runner.js"), pq = read("core/pyq.js");
  // r21 narrowed the exemption from any sign-up return (reveal) to an answered one (a choice).
  check(/pendingQuestion\.exam === pack\.id && !(?:pendingQuestion\.reveal|Number\.isInteger\(pendingQuestion\.choice\))\) pendingQuestion\.medium = true/.test(ws), "2: workspace marks a pending plain link that waits for the medium picker");
  check(/root\.PYQ\.otherMedium\(pack, \{ _pyq: ok\.pyq \}\)/.test(ql) && /link: \{ reveal: !!x\.reveal, medium,/.test(ql), "2: QLINK.open refuses another medium's question after the pick and passes link.medium");
  check(/loadLinked\(C, chunks, s\.link\)/.test(rn) && /medium && root\.PYQ\.otherMedium\(pack, q\)/.test(rn) && /holdNote\(pack\.id, t\); backHome\(t\)/.test(rn), "2: the runner checks the item's medium and holds the refused line");
  check(/root\.PYQ = \{[^}]*\botherMedium\b/.test(pq), "2: core/pyq.js exports otherMedium");

  // 3. PYQ.md.
  const md = read("content/PYQ.md");
  check(/key_disputed[\s\S]{0,1600}more (valid|correct) answers than the question asks for/i.test(md), "3: content/PYQ.md's key_disputed covers more valid answers than the question asks for");

  // Versions.
  const idx = read("index.html");
  const v = (re) => Number((re.exec(idx) || [])[1]);
  const sw = /const SHELL_VERSION = "(\d+)"/.exec(read("sw.js"));
  check(v(/core\/workspace\.js\?v=(\d+)/) >= 43 && v(/core\/runner\.js\?v=(\d+)/) >= 44 && v(/core\/pyq\.js\?v=(\d+)/) >= 23 && v(/core\/qlink\.js\?v=(\d+)/) >= 10 && Number(sw && sw[1]) >= 163,
    "versions: workspace v43, runner v44, pyq v23, qlink v10, SHELL_VERSION 163 (or later)", sw && sw[1]);
}

// ── Browser ──
const noise = /favicon|Failed to load resource|net::/;
function watch(page, tag, errors) {
  page.on("pageerror", err => errors.push(tag + ": " + err.message));
  page.on("console", m => { if (m.type() === "error" && !noise.test(m.text())) errors.push(tag + ": " + m.text()); });
}

// One signed-in visit in a fresh profile (no medium stored unless `stored`): the link, the picker,
// the pick, then what happens. serve: { id: payload } served in place of content-dist/q/<id>.json.
async function visit(browser, base, errors, o) {
  const tag = `${o.pack} ${o.qs} pick ${o.pick || "-"} (${o.lang})`;
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  watch(page, tag, errors);
  page._dialogAction = "accept";
  await page.evaluateOnNewDocument((lg) => {
    window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { paused: false, backend: "mock", autologin: "9" });
    try { if (!sessionStorage.getItem("s")) { sessionStorage.setItem("s", "1"); localStorage.setItem("examstdy.lang", lg); } } catch (_) {}
  }, o.lang);
  let served = 0;
  if (o.serve) {
    // The service worker would fetch the file itself, past the page's interception.
    await page.setBypassServiceWorker(true);
    await page.setRequestInterception(true);
    page.on("request", r => {
      const m = /\/content-dist\/q\/([a-z0-9]+)\.json$/.exec(r.url().split("?")[0]);
      if (m && o.serve[m[1]]) { served++; return r.respond({ status: 200, contentType: "application/json", body: JSON.stringify(o.serve[m[1]]) }); }
      r.continue();
    });
  }
  await page.setViewport({ width: 390, height: 800 });
  if (o.stored) {
    // A stored medium: written on a first plain load (STORAGE_KEYS exists then), then the link.
    await page.goto(base + o.pack + "/", { waitUntil: "networkidle0", timeout: 90000 });
    await page.evaluate((pack, v) => STORAGE_KEYS.writeVariant(localStorage, pack, v), o.pack, o.stored);
  }
  await page.goto(base + o.pack + "/" + o.qs, { waitUntil: "networkidle0", timeout: 90000 });
  const res = { picker: null, pendingUrl: null };
  if (o.pick) {
    const sel = `#ehMediumCard [data-medium="${o.pick}"]`;
    res.picker = !!(await page.waitForSelector(sel, { visible: true, timeout: 20000 }).catch(() => null));
    res.pendingUrl = await page.evaluate(() => location.search);
    res.quizBefore = await page.evaluate(() => !!(RUNNER.state && RUNNER.state()));
    if (res.picker) await page.click(sel);
  }
  // Open (a one-question set with that question) or refused (the home's line).
  res.outcome = await page.waitForFunction((id, texts) => {
    const s = window.RUNNER && RUNNER.state();
    if (s && s.questions && s.questions[0] && s.questions[0]._id.endsWith(":" + id)) return "open";
    const n = document.getElementById("pfHomeNote");
    if (n && !n.hidden && texts.includes(n.textContent)) return "refused";
    return false;
  }, { timeout: 25000 }, o.id, [REFUSED.en, REFUSED.mr]).then(h => h.jsonValue()).catch(() => "timeout");
  await L.sleep(1500);   // the home's own redraws (noteLevels) have run
  Object.assign(res, await page.evaluate(() => {
    const s = RUNNER.state(), n = document.getElementById("pfHomeNote"), quiz = document.getElementById("pfQuiz");
    return { url: location.search, note: n && !n.hidden ? n.textContent : null, quiz: !!(quiz && !quiz.hidden && quiz.getClientRects().length),
      link: s && s.spec && s.spec.link ? { medium: !!s.spec.link.medium, reveal: !!s.spec.link.reveal } : null, variant: EXAM_PACKS.activeVariant(RUNNER.pack() ? RUNNER.pack().id : "") };
  }));
  res.served = served;
  await ctx.close();
  return { tag, res };
}

async function browserChecks() {
  const port = Number(process.env.SCHOLAR_R19_UI_PORT || 5986);
  const pub = RS.build();
  const { server } = await RS.start({ port, dir: pub });
  const base = "http://127.0.0.1:" + port + "/";
  info("serving " + base);
  const errors = [];
  // Payloads served in place of the real files: under the floor, a key_disputed item's stale file
  // (the build writes none), and a stale file that lost its medium (the item still says Marathi medium).
  const t1 = Object.assign(qfile("7f0q5zl0je"), { toughness: 1 });
  const disputed = { format: 1, kind: "question-link", id: "msse-intel:sgt2yjdm38", bank: "msse-intel", rev: 1, packs: ["msse-7"], qtype: "mcq-single",
    stem: "DH : N :: BF : ?", options: ["I", "R", "J", "K"], answer: 0, toughness: 4, levels: { "msse-7": "hard" }, topic: "msse-intel.analogy",
    pyq: { exam: "MSCE PSS Class 8", year: 2023, paper: "Paper 2", n: 44, section: "intel" }, keySource: "official" };
  const noShift = qfile("8gr06dhrqm"); delete noShift.pyq.shift;
  const cases = [
    // msse-4: the tester's link (msse-4 linkOnly, Marathi medium, 2026 reserved but named by the landing).
    { pack: "msse-4", id: "pr66sh6nad", pick: "mr", want: "open", what: "Marathi medium: the Marathi-medium ad question opens" },
    { pack: "msse-4", id: "pr66sh6nad", pick: "en", want: "refused", what: "English medium: another medium's question is refused" },
    { pack: "msse-4", id: "7f0q5zl0je", pick: "en", want: "open", what: "English medium: the shared landing Q1 opens" },
    { pack: "msse-4", id: "7f0q5zl0je", pick: "en", want: "refused", serve: { "7f0q5zl0je": t1 }, what: "a file under the floor (toughness 1) is refused" },
    { pack: "msse-4", id: "pr66sh6nad", qa: "1", pick: "en", want: "open", reveal: true, what: "an answered link back from sign-up (?qa=) opens whatever the medium" },
    { pack: "msse-4", id: "pr66sh6nad", stored: "en", want: "open", what: "a stored English medium (no picker): unchanged, it opens" },
    // msse-7: a 2017 PSS P2 Marathi-medium figure item (batch 1) and a shared one.
    { pack: "msse-7", id: "8gr06dhrqm", pick: "mr", want: "open", what: "Marathi medium: a Marathi-medium question opens" },
    { pack: "msse-7", id: "8gr06dhrqm", pick: "en", want: "refused", what: "English medium: a Marathi-medium question is refused" },
    { pack: "msse-7", id: "4htygmybmx", pick: "en", want: "open", what: "English medium: a shared question opens" },
    { pack: "msse-7", id: "8gr06dhrqm", pick: "en", want: "refused", serve: { "8gr06dhrqm": noShift }, what: "a stale file without its medium: the item's medium refuses it" },
    { pack: "msse-7", id: "sgt2yjdm38", pick: "en", want: "refused", serve: { sgt2yjdm38: disputed }, what: "a key_disputed item's stale file is refused" },
  ];
  for (const lang of ["mr", "en"]) {
    const { browser } = await L.launch({ exam: null, autologin: false, viewport: { width: 390, height: 800 } });
    try {
      for (const c of cases) {
        const qs = "?q=" + c.id + (c.qa ? "&qa=" + c.qa : "");
        const { tag, res: r } = await visit(browser, base, errors, Object.assign({}, c, { lang, qs }));
        if (c.pick) check(r.picker && /[?&]q=/.test(r.pendingUrl) && !r.quizBefore, `2 ${tag}: the medium picker shows first, with the link still pending (?q= in the address, no set)`, { picker: r.picker, url: r.pendingUrl });
        const ok = r.outcome === c.want && !/[?&]qa?=/.test(r.url) && (!c.serve || r.served > 0) &&
          (c.want === "open" ? r.quiz && !!r.link && r.link.reveal === !!c.reveal && r.link.medium === !!(c.pick && !c.reveal) : r.note === REFUSED[lang] && !r.quiz);
        check(ok, `2 ${tag}: ${c.what}${c.want === "refused" ? ` ("${REFUSED[lang]}", held through the home's redraws)` : ""}; ?q= leaves the address`, r);
        if (c.pick) check(r.variant === c.pick, `2 ${tag}: the picked medium is stored`, r.variant);
      }
    } catch (e) { check(false, `browser (${lang}): ran to the end`, String(e.stack || e).slice(0, 600)); } finally { await browser.close(); }
  }
  await new Promise(r => server.close(r));
  const d = path.dirname(pub);
  if (path.basename(pub) === "public" && /^satprep-routes-/.test(path.basename(d))) fs.rmSync(d, { recursive: true, force: true });
  check(errors.length === 0, "browser: no console errors or page errors", errors.slice(0, 8));
}

(async () => {
  nodeChecks();
  if (process.argv[2] !== "node") await browserChecks();
  process.exit(L.summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
