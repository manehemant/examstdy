#!/usr/bin/env node
/*
 * Release 21 (scholar-r21):
 *  1. core/strings.js set.weak's Marathi uses the same term as plan.reviewN and q.weakSetAside:
 *     "कच्चे प्रश्न पुन्हा सोडवा" (r20 Marathi proofread, line 12).
 *  2. admin.js: the Medium (utm_medium) table shows campaign v2's paid_social with paid, as one
 *     "paid" row (visits and sign-ups added together).
 *  3. The medium picker (msse-4, msse-7): only a link ANSWERED signed out (a choice: the sign-up
 *     intent or ?qa=0-3) skips the medium rule. An unanswered return (?qa=n) follows it: after
 *     sign-up, /msse-4/?q=pr66sh6nad&qa=n with English medium picked gives the refused line and
 *     ?q= leaves the address. The r19 cases still hold (tests/scholar-r19-test.js).
 *  4. Stale question-link files: tools/build-content.js writes each pack's list of the IDs it wrote
 *     a link file for (content-dist/links/<pack>.<hash>.json, named in the manifest as linkIds), and
 *     core/qlink.js fetchFor refuses an ID not on it: the landing, the ?q= card and the signed-in
 *     link. Render still serves 8a36xzh9t7.json and a6mpw6sf1x.json with their old toughness (3, 2);
 *     both are refused now, and a normal ID still shows. If the list doesn't load, the old checks
 *     decide (a stale file with a good toughness leads, as before), never "refuse everything".
 *  5. script.js (SAT, paused): the two student-facing lines no longer say "easy".
 *
 *   node tests/scholar-r21-test.js         Node, then the browser
 *   node tests/scholar-r21-test.js node    without the browser
 *
 * Port: SCHOLAR_R21_UI_PORT (default 5991).
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const crypto = require("crypto");
const L = require("./lib");
const { check, info } = L;

const ROOT = L.ROOT;
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const QDIR = path.join(ROOT, "content-dist", "q");
const REFUSED = { en: "The question in that link isn't part of practice.", mr: "लिंकमधला प्रश्न सरावात नाही." };
const STALE = ["8a36xzh9t7", "a6mpw6sf1x"];
const NORMAL_Q = "7f0q5zl0je";   // msse-4's landing Q1, shared
const AD_Q = "pr66sh6nad";       // msse-4 landing.linkOnly, Marathi medium
// The two files as Render still serves them (the r19 / r20 base builds wrote them; fig left out).
const STALE_PAYLOAD = {
  "8a36xzh9t7": { format: 1, kind: "question-link", id: "msse-intel:8a36xzh9t7", bank: "msse-intel", rev: 2, packs: ["msse-4"], qtype: "mcq-single",
    stem: "Instructions for Q. Nos. 56 and 57 : From the following figures, find exactly matching figure to the given question figure.", options: ["Figure (1)", "Figure (2)", "Figure (3)", "Figure (4)"],
    answer: 1, toughness: 3, levels: { "msse-4": "medium-hard" }, topic: "msse-intel.similar-figures.figures", math: "none",
    pyq: { exam: "MSCE PUP Class 5", year: 2017, paper: "Paper 2", n: 57, section: "intel" }, keySource: "official" },
  "a6mpw6sf1x": { format: 1, kind: "question-link", id: "msse-intel:a6mpw6sf1x", bank: "msse-intel", rev: 2, packs: ["msse-4"], qtype: "mcq-single",
    stem: "Direction: In each question a problem figure is held vertical above water surface. Identify its water reflection and select the correct alternative.", options: ["Figure (1)", "Figure (2)", "Figure (3)", "Figure (4)"],
    answer: 3, toughness: 2, levels: { "msse-4": "medium" }, topic: "msse-intel.water-image.numbers", math: "none",
    pyq: { exam: "MSCE PUP Class 5", year: 2021, paper: "Paper 2", n: 39, section: "intel" }, keySource: "official" },
};

// ── Node ──
function nodeChecks() {
  // 1. The Marathi term.
  const S = (require(path.join(ROOT, "core", "strings.js")), globalThis.I18N_STRINGS);
  const w = S && S["set.weak"];
  check(!!w && w.en === "Review weak spots" && w.mr === "कच्चे प्रश्न पुन्हा सोडवा", "1: set.weak reads \"कच्चे प्रश्न पुन्हा सोडवा\"", w);
  check(!read("core/strings.js").includes("कच्चे भाग") && S["plan.reviewN"] && /कच्चे प्रश्न/.test(JSON.stringify(S["plan.reviewN"])),
    "1: core/strings.js no longer says \"कच्चे भाग\"; plan.reviewN uses the same \"कच्चे प्रश्न\"");

  // 2. admin.js mediumRows, run on its own.
  const ad = read("admin.js");
  const fn = /\n  function mediumRows\(rows\) \{[\s\S]*?\n  \}\n/.exec(ad);
  check(!!fn && /mediumRows\(top\(tr, "medium"\)\)/.test(ad), "2: renderVisitDetails builds the Medium table from mediumRows(top(tr, \"medium\"))");
  if (fn) {
    const ctx = { num: (v) => (Number.isFinite(Number(v)) ? Number(v) : 0) };
    vm.runInNewContext(fn[0] + "; this.mediumRows = mediumRows;", ctx);
    const M = (rows) => JSON.parse(JSON.stringify(ctx.mediumRows(rows)));
    const both = M([{ key: "paid_social", events: 40, value: 3 }, { key: "organic", events: 9, value: 1 }, { key: "paid", events: 12, value: 2 }]);
    check(JSON.stringify(both) === JSON.stringify([{ key: "paid", events: 52, value: 5 }, { key: "organic", events: 9, value: 1 }]),
      "2: paid_social and paid make one \"paid\" row (40+12 visits, 3+2 sign-ups); other mediums unchanged", both);
    const only = M([{ key: "PAID_SOCIAL", events: "7", value: null, sessions: 6 }]);
    check(JSON.stringify(only) === JSON.stringify([{ key: "paid", events: 7, value: 0, sessions: 6 }]), "2: paid_social alone (any case) shows as \"paid\"", only);
    const none = M([{ key: "organic", events: 3, value: 0 }, { key: null, events: 1, value: 0 }]);
    check(JSON.stringify(none) === JSON.stringify([{ key: "organic", events: 3, value: 0 }, { key: null, events: 1, value: 0 }]) && M([]).length === 0,
      "2: without paid rows the table is as before", none);
  }
  const ah = read("admin.html");
  check(Number((/admin\.js\?v=(\d+)/.exec(ah) || [])[1]) >= 24, "2: admin.html loads admin.js?v=24 (or later)");

  // 3. Source: the medium exemption is for an answered link only.
  const ws = read("core/workspace.js");
  check(/pendingQuestion\.exam === pack\.id && !Number\.isInteger\(pendingQuestion\.choice\)\) pendingQuestion\.medium = true/.test(ws) &&
    !/!pendingQuestion\.reveal\) pendingQuestion\.medium/.test(ws), "3: workspace exempts only a link with a choice from the medium check (not every reveal)");

  // 4. The build's ID lists.
  const files = fs.readdirSync(QDIR).filter(f => f.endsWith(".json")).map(f => JSON.parse(fs.readFileSync(path.join(QDIR, f), "utf8")));
  const byPack = {};
  for (const j of files) for (const p of j.packs) (byPack[p] = byPack[p] || []).push(j.id.slice(j.id.indexOf(":") + 1));
  const packs = Object.keys(byPack).sort();
  check(packs.length >= 4 && ["msse-4", "msse-7", "upsc-pre", "mpsc-pre"].every(p => packs.includes(p)), "4: link files exist for msse-4, msse-7, upsc-pre and mpsc-pre", packs);
  const listed = {};
  for (const p of packs) {
    const m = JSON.parse(read(`packs/${p}/manifest.json`));
    const li = m.linkIds;
    const f = li && path.join(ROOT, "content-dist", li.file);
    const ok = !!(li && /^links\/[a-z0-9-]+\.[0-9a-f]{12}\.json$/.test(li.file) && fs.existsSync(f));
    let j = null, buf = null;
    if (ok) { buf = fs.readFileSync(f); j = JSON.parse(buf.toString("utf8")); }
    const want = byPack[p].slice().sort();
    const same = !!(j && j.format === 1 && j.kind === "question-link-ids" && j.pack === p && JSON.stringify(j.ids) === JSON.stringify(want));
    const hashOk = !!(buf && li.bytes === buf.length && li.sha256 === crypto.createHash("sha256").update(buf).digest("hex") && li.file.includes("." + li.sha256.slice(0, 12) + ".") && li.count === want.length);
    check(ok && same && hashOk, `4: ${p}: the manifest's linkIds names ${li ? li.file : "(none)"}: exactly the ${want.length} IDs with a link file for ${p}, size, hash and name match`, { ok, same, hashOk });
    const pj = read(`packs/${p}/pack.js`);
    check(li && pj.includes(JSON.stringify(li.file)), `4: ${p}: pack.js embeds the same linkIds (build-packs)`);
    listed[p] = new Set(j ? j.ids : []);
  }
  for (const id of STALE) check(!fs.existsSync(path.join(QDIR, id + ".json")) && packs.every(p => !listed[p].has(id)), `4: ${id} has no link file and is on no pack's list`);
  check(listed["msse-4"] && listed["msse-4"].has(NORMAL_Q) && listed["msse-4"].has(AD_Q), `4: msse-4's list has ${NORMAL_Q} and ${AD_Q}`);
  const lsrc = read("content-dist/links/" + path.basename(JSON.parse(read("packs/msse-4/manifest.json")).linkIds.file));
  info(`4: list sizes: ${packs.map(p => p + " " + listed[p].size).join(", ")}; msse-4 list ${lsrc.length} bytes`);

  // 4. core/qlink.js fetchFor, run on its own with a fake loader and fetch.
  const ql = read("core/qlink.js");
  const payload = (id) => ({ id: "msse-intel:" + id });
  const unit = (opts) => {
    const fetched = [];
    const ctx = { console, URLSearchParams, URL, Promise, Map, Set, JSON, Number, String, Array, Object,
      fetch: (url) => { fetched.push(url); return Promise.resolve({ ok: true, json: () => Promise.resolve(payload(/q\/([a-z0-9]+)\.json$/.exec(url)[1])) }); },
      LOADER: { forPack: () => ({ manifest: opts.manifest }), fetchJson: (url) => { fetched.push(url); return opts.list ? Promise.resolve(opts.list) : Promise.reject(Object.assign(new Error("HTTP 404"), { status: 404 })); } } };
    vm.runInNewContext(ql, ctx);
    return { Q: ctx.QLINK, fetched };
  };
  const man = { dir: "content-dist/", linkIds: { file: "links/msse-4.0123456789ab.json" } };
  const list = { format: 1, kind: "question-link-ids", pack: "msse-4", ids: [NORMAL_Q] };
  const P = { id: "msse-4" };
  return (async () => {
    const a = unit({ manifest: man, list });
    const r = { normal: await a.Q.fetchFor(P, NORMAL_Q), stale: await a.Q.fetchFor(P, STALE[0]), other: await a.Q.fetchFor(P, STALE[1]) };
    check(r.normal && r.normal.id.endsWith(NORMAL_Q) && r.stale === null && r.other === null && a.fetched.filter(u => /links\//.test(u)).length === 1,
      "4: fetchFor: an ID on the list gives its payload; the two stale IDs give null; the list is fetched once", { r, fetched: a.fetched });
    const b = unit({ manifest: man, list: null });
    const rb = await b.Q.fetchFor(P, STALE[0]);
    check(rb && rb.id.endsWith(STALE[0]), "4: fail safe: when the list doesn't load, fetchFor gives the payload (accept's own checks decide, as before)", rb);
    const c = unit({ manifest: { dir: "content-dist/" }, list });
    const rc = await c.Q.fetchFor(P, STALE[0]);
    check(rc && rc.id.endsWith(STALE[0]) && !c.fetched.some(u => /links\//.test(u)), "4: a manifest without linkIds (an older pack.js): no list asked for, the payload as before", { rc, fetched: c.fetched });
    const d = unit({ manifest: man, list: Object.assign({}, list, { pack: "msse-7" }) });
    const rd = await d.Q.fetchFor(P, STALE[0]);
    check(rd && rd.id.endsWith(STALE[0]), "4: a list for another pack is ignored (fail safe), not used", rd);
    check(/fetchFor\(pack, q\), root\.EXAM_ROUTER\.loadMath/.test(ql) && /return fetchFor\(pack, x && x\.q\)/.test(ql), "4: the ?q= card and the signed-in link go through fetchFor");
    const lp = read("core/landing.js");
    check((lp.match(/root\.QLINK\.fetchFor\(pack, /g) || []).length === 2 && !/QLINK\.fetchItem\(/.test(lp), "4: the landing's ?q= question and its five go through fetchFor");

    // 5. script.js wording.
    const sj = read("script.js");
    check(!/are easy ones|"easy question"/.test(sj) && sj.includes("aren't part of practice any more, so they're set aside. New misses will show up here again.") &&
      /plural\(floored, "question"\) \+ " in this module "/.test(sj), "5: script.js's set-aside and \"test was updated\" lines don't say easy");

    // Versions.
    const idx = read("index.html");
    const v = (re) => Number((re.exec(idx) || [])[1]);
    const sw = /const SHELL_VERSION = "(\d+)"/.exec(read("sw.js"));
    check(v(/core\/strings\.js\?v=(\d+)/) >= 33 && v(/core\/workspace\.js\?v=(\d+)/) >= 44 && v(/core\/qlink\.js\?v=(\d+)/) >= 11 && v(/core\/landing\.js\?v=(\d+)/) >= 9 &&
      v(/script\.js\?v=(\d+)/) >= 51 && Number(sw && sw[1]) >= 165,
      "versions: strings v33, workspace v44, qlink v11, landing v9, script v51, SHELL_VERSION 165 (or later)", sw && sw[1]);
  })();
}

// ── Browser ──
const noise = /favicon|Failed to load resource|net::/;
function watch(page, tag, errors) {
  page.on("pageerror", err => errors.push(tag + ": " + err.message));
  page.on("console", m => { if (m.type() === "error" && !noise.test(m.text())) errors.push(tag + ": " + m.text()); });
}

// One visit in a fresh profile. o: { qs, lang, signedIn, stored, pick, noList, noLanding }.
// The stale payloads are served for their IDs (as Render serves them); noList: the ID list 404s.
async function visit(browser, base, errors, o) {
  const tag = `msse-4/${o.qs} ${o.signedIn ? "signed in" : "signed out"}${o.pick ? " pick " + o.pick : ""}${o.stored ? " stored " + o.stored : ""}${o.noList ? " (no list)" : ""}${o.noLanding ? " (no landing)" : ""} (${o.lang})`;
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  watch(page, tag, errors);
  page._dialogAction = "accept";
  await page.evaluateOnNewDocument((lg, signedIn, noLanding) => {
    window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, signedIn ? { paused: false, backend: "mock", autologin: "9" } : {}, noLanding ? { noLanding: true } : {});
    try { if (!sessionStorage.getItem("s")) { sessionStorage.setItem("s", "1"); localStorage.setItem("examstdy.lang", lg); } } catch (_) {}
  }, o.lang, !!o.signedIn, !!o.noLanding);
  const seen = { stale: 0, list: 0 };
  // The service worker would fetch the files itself, past the page's interception.
  await page.setBypassServiceWorker(true);
  await page.setRequestInterception(true);
  page.on("request", r => {
    const u = r.url().split("?")[0];
    const m = /\/content-dist\/q\/([a-z0-9]+)\.json$/.exec(u);
    if (m && STALE_PAYLOAD[m[1]]) { seen.stale++; return r.respond({ status: 200, contentType: "application/json", body: JSON.stringify(STALE_PAYLOAD[m[1]]) }); }
    if (/\/content-dist\/links\//.test(u)) { seen.list++; if (o.noList) return r.respond({ status: 404, contentType: "text/plain", body: "gone" }); }
    r.continue();
  });
  await page.setViewport({ width: 360, height: 740 });
  if (o.stored) {
    await page.goto(base + "msse-4/", { waitUntil: "networkidle0", timeout: 90000 });
    await page.evaluate((v) => STORAGE_KEYS.writeVariant(localStorage, "msse-4", v), o.stored);
  }
  await page.goto(base + "msse-4/" + o.qs, { waitUntil: "networkidle0", timeout: 90000 });
  const id = /[?&]q=([a-z0-9]+)/.exec(o.qs)[1];
  const res = { seen };
  if (!o.signedIn && !o.noLanding) {
    await page.waitForFunction(() => window.LANDING && LANDING.state() && document.querySelector("#lpCard"), { timeout: 30000 }).catch(() => {});
    await L.sleep(300);
    Object.assign(res, await page.evaluate(() => {
      const st = LANDING.state(), note = document.querySelector("#lpCard .lp-refused"), el = document.scrollingElement || document.documentElement;
      return st ? { ids: st.ids, refused: st.refused, fromAd: st.fromAd, note: note ? note.textContent : null, sw: el.scrollWidth, iw: innerWidth } : { ids: null };
    }));
  } else if (!o.signedIn) {
    await page.waitForFunction(() => document.getElementById("qlCard") || (document.getElementById("pfHomeNote") && !document.getElementById("pfHomeNote").hidden), { timeout: 20000 }).catch(() => {});
    await L.sleep(500);
    Object.assign(res, await page.evaluate(() => ({ card: !!document.getElementById("qlCard"), note: (n => (n && !n.hidden ? n.textContent : null))(document.getElementById("pfHomeNote")) })));
  } else {
    if (o.pick) {
      const sel = `#ehMediumCard [data-medium="${o.pick}"]`;
      res.picker = !!(await page.waitForSelector(sel, { visible: true, timeout: 20000 }).catch(() => null));
      res.pendingUrl = await page.evaluate(() => location.search);
      if (res.picker) await page.click(sel);
    }
    res.outcome = await page.waitForFunction((qid, texts) => {
      const s = window.RUNNER && RUNNER.state();
      if (s && s.questions && s.questions[0] && s.questions[0]._id.endsWith(":" + qid)) return "open";
      const n = document.getElementById("pfHomeNote");
      if (n && !n.hidden && texts.includes(n.textContent)) return "refused";
      return false;
    }, { timeout: 25000 }, id, [REFUSED.en, REFUSED.mr]).then(h => h.jsonValue()).catch(() => "timeout");
    await L.sleep(1500);   // the home's own redraws have run
    Object.assign(res, await page.evaluate(() => {
      const s = RUNNER.state(), n = document.getElementById("pfHomeNote"), quiz = document.getElementById("pfQuiz");
      return { url: location.search, note: n && !n.hidden ? n.textContent : null, quiz: !!(quiz && !quiz.hidden && quiz.getClientRects().length),
        link: s && s.spec && s.spec.link ? { medium: !!s.spec.link.medium, reveal: !!s.spec.link.reveal, choice: s.spec.link.choice } : null,
        variant: EXAM_PACKS.activeVariant("msse-4") };
    }));
  }
  await ctx.close();
  return { tag, res };
}

async function browserChecks() {
  const RS = require("./route-server");
  const port = Number(process.env.SCHOLAR_R21_UI_PORT || 5991);
  const pub = RS.build();
  const { server } = await RS.start({ port, dir: pub });
  const base = "http://127.0.0.1:" + port + "/";
  info("serving " + base);
  const errors = [];
  for (const lang of ["mr", "en"]) {
    const { browser } = await L.launch({ exam: null, autologin: false, viewport: { width: 360, height: 740 } });
    try {
      // 4, signed out: the landing.
      for (const id of STALE) {
        const { tag, res: r } = await visit(browser, base, errors, { qs: "?q=" + id, lang });
        check(r.seen.stale > 0 && r.ids && !r.ids.includes(id) && r.ids.length === 5 && r.refused && !r.fromAd && r.note === REFUSED[lang] && r.sw <= r.iw,
          `4 ${tag}: the stale file (toughness ${STALE_PAYLOAD[id].toughness}) is refused: the five as usual, "${REFUSED[lang]}"`, r);
      }
      {
        const { tag, res: r } = await visit(browser, base, errors, { qs: "?q=" + AD_Q, lang });
        check(r.ids && r.ids[0] === AD_Q && r.fromAd && !r.refused && r.note === null && r.seen.list > 0, `4 ${tag}: a normal link (on the list) leads, no refused line`, r);
      }
      {
        const { tag, res: r } = await visit(browser, base, errors, { qs: "?q=" + STALE[0], lang, noList: true });
        check(r.ids && r.ids[0] === STALE[0] && r.fromAd && !r.refused && r.ids.length === 5, `4 ${tag}: fail safe: with the list gone, the old checks decide (this stale file's toughness 3 passes, as before r21); nothing else is refused`, r);
      }
      // 4, signed out, the plain ?q= card (a pack without a landing).
      if (lang === "en") {
        const s = await visit(browser, base, errors, { qs: "?q=" + STALE[1], lang, noLanding: true });
        check(s.res.note === REFUSED.en && !s.res.card && s.res.seen.stale > 0, `4 ${s.tag}: the card isn't shown; the sign-up card with the refused line`, s.res);
        const n = await visit(browser, base, errors, { qs: "?q=" + NORMAL_Q, lang, noLanding: true });
        check(n.res.card && n.res.note === null, `4 ${n.tag}: a normal link shows its card`, n.res);
      }
      // 4, signed in (English medium stored).
      for (const id of STALE) {
        const { tag, res: r } = await visit(browser, base, errors, { qs: "?q=" + id, lang, signedIn: true, stored: "en" });
        check(r.outcome === "refused" && r.note === REFUSED[lang] && !r.quiz && !/[?&]q=/.test(r.url) && r.seen.stale > 0, `4 ${tag}: the stale file is refused ("${REFUSED[lang]}"); ?q= leaves the address`, r);
      }
      {
        const { tag, res: r } = await visit(browser, base, errors, { qs: "?q=" + NORMAL_Q, lang, signedIn: true, stored: "en" });
        check(r.outcome === "open" && r.quiz && !/[?&]q=/.test(r.url), `4 ${tag}: a normal link opens`, r);
        const f = await visit(browser, base, errors, { qs: "?q=" + NORMAL_Q, lang, signedIn: true, stored: "en", noList: true });
        check(f.res.outcome === "open" && f.res.quiz && f.res.seen.list > 0, `4 ${f.tag}: fail safe: with the list gone a normal link still opens`, f.res);
      }
      // 3, the medium picker after sign-up (fresh profile, no medium stored).
      const med = [
        { qa: "n", pick: "en", want: "refused", what: "an unanswered return (?qa=n), English picked: another medium's question is refused" },
        { qa: "n", pick: "mr", want: "open", what: "an unanswered return (?qa=n), Marathi picked: it opens, revealed, medium-checked" },
        { qa: "1", pick: "en", want: "open", what: "an answered return (?qa=1), English picked: it opens whatever the medium (r19, unchanged)" },
      ];
      for (const c of med) {
        const { tag, res: r } = await visit(browser, base, errors, { qs: `?q=${AD_Q}&qa=${c.qa}`, lang, signedIn: true, pick: c.pick });
        check(r.picker && /[?&]q=/.test(r.pendingUrl), `3 ${tag}: the medium picker shows first with the link pending`, { picker: r.picker, url: r.pendingUrl });
        const ok = r.outcome === c.want && !/[?&]qa?=/.test(r.url) && r.variant === c.pick &&
          (c.want === "open" ? r.quiz && r.link && r.link.reveal && r.link.medium === (c.qa === "n") : r.note === REFUSED[lang] && !r.quiz);
        check(ok, `3 ${tag}: ${c.what}; ?q= leaves the address`, r);
      }
    } catch (e) { check(false, `browser (${lang}): ran to the end`, String(e.stack || e).slice(0, 600)); } finally { await browser.close(); }
  }
  await new Promise(r => server.close(r));
  const d = path.dirname(pub);
  if (path.basename(pub) === "public" && /^satprep-routes-/.test(path.basename(d))) fs.rmSync(d, { recursive: true, force: true });
  check(errors.length === 0, "browser: no console errors or page errors", errors.slice(0, 8));
}

(async () => {
  await nodeChecks();
  if (process.argv[2] !== "node") await browserChecks();
  process.exit(L.summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
