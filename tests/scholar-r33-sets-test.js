#!/usr/bin/env node
/*
 * Release 33, round 2 (r33 tester B1, High, already in r32 production): a question set's own
 * figure (the set row's fig: core/loader.js q.passageFig) is drawn with its passage, wherever the
 * passage shows. It was loaded and never drawn, so PUP 2026 Paper 2 Q37-38 asked about a Venn
 * diagram nobody could see (58 sets: Venn, pictograph, bar and pie graph, English advert sets).
 * core/qtypes.js stimulusHtml now puts figHtml(q.passageFig) under the text: the item figure's
 * alt, size caps, enlarge button and dialog, lazy loading, the hashed content-dist path.
 *
 * Node: stimulusHtml with and without a set figure (one figure, never twice); recordExtra carries
 *   it; every passage the paper and practice draw goes through stimulusHtml; a sweep of every set
 *   with a figure in the msse-4 and msse-7 manifests' chunks (each draws an <img> of an existing
 *   hashed file, with its alt); no set member has a ?q= payload (so the card and landing never
 *   show one); the versions.
 * Browser (real Chrome, a Render-like build, signed in with the mock backend):
 *   - msse-4, English medium, 360x740 and 1366x900: PUP 2026 P2 timed paper, printed Q37 and Q38
 *     show the Venn under the instructions (alt, loaded, within the width caps, the enlarge button
 *     beside it, not on it, opening the dialog), once; a question outside a set shows no passage;
 *     then the review after time-up;
 *   - the same paper in the Marathi medium at 360;
 *   - practice (RUNNER.start ids) of Q37-38 at 360 and 1366, then their review; practice of the
 *     msse-math pictograph set (PUP 2026 P1 Q26-27) at 360; a set with no figure still shows its
 *     passage only;
 *   - a sweep in the page: every set with a figure in the pack's chunks (msse-4 and msse-7) draws
 *     its <img> through the paper's own call, and the image is served.
 *
 *   node tests/scholar-r33-sets-test.js         Node, then the browser
 *   node tests/scholar-r33-sets-test.js node    without the browser
 *
 * Port: SCHOLAR_R33_SETS_PORT (default 5988).
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const L = require("./lib");
const { check, info } = L;

const ROOT = L.ROOT;
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const VENN = "msse-intel:lff9mekwdy";          // PUP 2026 P2 Q37-38
const PICT = "msse-math:v048fxm36q";           // PUP 2026 P1 Q26-27 (pictograph)
const PACKS = ["msse-4", "msse-7"];

// ── Node ──
function qtypesRealm() {
  const ctx = { console };
  ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(read("core/qtypes.js"), ctx, { filename: "core/qtypes.js" });
  return ctx.QTYPES;
}
// Every set with a figure in a pack's chunks: set id -> { url, alt, src, kids: [q] } (the loader's own decoding).
function packSets(pack) {
  delete require.cache[require.resolve(path.join(ROOT, "core", "loader.js"))];
  const LOADER = require(path.join(ROOT, "core", "loader.js"));
  const m = JSON.parse(read(`packs/${pack}/manifest.json`));
  const store = LOADER.register(m);
  const sets = new Map(), plain = [];
  for (const c of m.chunks) {
    const d = store.expand(c.id, JSON.parse(read(m.dir + c.file)));
    for (const q of d.questions) {
      if (!q._set) continue;
      if (!q.passageFig) { plain.push(q); continue; }
      const s = sets.get(q._set) || { fig: q.passageFig, kids: [] };
      s.kids.push(q);
      sets.set(q._set, s);
    }
  }
  return { sets, plain };
}
// Every set row with a figure in any content-dist chunk (what the tester's setfigs.js counted).
function distSets() {
  const out = new Set(), dir = path.join(ROOT, "content-dist");
  for (const bank of fs.readdirSync(dir)) {
    const d = path.join(dir, bank);
    if (!fs.statSync(d).isDirectory() || bank === "q" || bank === "links") continue;
    for (const f of fs.readdirSync(d).filter(f => f.endsWith(".json"))) {
      const j = JSON.parse(fs.readFileSync(path.join(d, f), "utf8"));
      if (j.kind || !Array.isArray(j.sets)) continue;
      for (const s of j.sets) if (s.fig) out.add(s.id);
    }
  }
  return out;
}

function nodeChecks() {
  const Q = qtypesRealm();
  const fig = { kind: "img", src: "msse-intel/img/x-set-venn.0123456789ab.png", url: "content-dist/msse-intel/img/x-set-venn.0123456789ab.png", alt: "A Venn diagram: farmers 9, both 4." };
  const base = { _bank: "msse-intel", _id: "msse-intel:fixtureB1", _set: "msse-intel:setB1", qtype: "mcq-single", question: "How many?", options: ["9", "4", "5", "13"], correct: 1, _math: "none",
    passage: "Instructions for Question No. 37 and 38 : Observe the venn diagram.\n\nAnswer the questions." };
  const S = Q.get("set");
  const without = S.stimulusHtml(base);
  const withFig = S.stimulusHtml(Object.assign({}, base, { passageFig: fig }));
  check(!/qt-fig|<img/.test(without) && (without.match(/<p class="qt-para">/g) || []).length === 2, "stimulusHtml: a set with no figure is its paragraphs only, as before", without);
  check(withFig.startsWith(without) && (withFig.match(/<span class="qt-fig">/g) || []).length === 1 && (withFig.match(/<img /g) || []).length === 1 &&
    withFig.includes(`src="${fig.url}"`) && withFig.includes(`alt="${fig.alt}"`) && withFig.includes('loading="lazy"') && withFig.includes('class="qt-fig-zoom"'),
    "stimulusHtml: a set's figure follows its paragraphs, once: the content-dist url, the set's alt, lazy, the enlarge button", withFig);
  check(withFig.slice(without.length) === Q.stemHtml({ _bank: "msse-intel", question: "", _math: "none", fig }).replace(/^[^<]*/, ""),
    "stimulusHtml: the set's figure is the same markup an item's figure gets (figHtml)", withFig.slice(without.length));
  const dup = S.stimulusHtml(Object.assign({}, base, { passageFig: fig, fig }));
  check(dup === without, "stimulusHtml: an item carrying the same picture as its own fig doesn't get it twice (the stem draws it)", dup);
  check(S.stimulusHtml(Object.assign({}, base, { passage: "", passageFig: fig })) === "", "stimulusHtml: no passage, nothing (the pages hide the box)");
  const rec = Q.recordExtra(Object.assign({}, base, { passageFig: fig }));
  check(rec && rec.set === base._set && rec.passageFig === fig && !("passageFig" in Q.recordExtra(base)), "recordExtra: a set member's record carries its set's figure (script.js review); others don't", rec);

  // Every place a passage is drawn goes through stimulusHtml (so the figure shows in all of them).
  const mk = read("core/mock.js"), rn = read("core/runner.js");
  const viaStim = (src) => (src.match(/QTYPES\.get\("set"\)\.stimulusHtml\(q\)/g) || []).length;
  // mock.js has a third call since Marathi checkpoint 1 (821569e8): the stimulus is redrawn when the language switches mid-mock.
  check(viaStim(mk) === 3 && viaStim(rn) === 2 && !/passage\)\s*\}?\s*<\/div>|textContent = q\.passage/.test(mk + rn),
    "core/mock.js and core/runner.js draw the passage (paper/practice screen and review) only through stimulusHtml", { mock: viaStim(mk), runner: viaStim(rn) });

  // The sweep: every set with a figure that the two packs serve.
  const all = new Map(), plain = new Map();
  for (const p of PACKS) { const r = packSets(p); for (const [k, v] of r.sets) all.set(k, v); for (const q of r.plain) plain.set(q._id, q); }
  const dist = distSets();
  const kids = [...all.values()].reduce((a, s) => a + s.kids.length, 0);
  check(all.size >= 58 && [...dist].every(id => all.has(id)), `sweep: every set with a figure in content-dist (${dist.size}) is in the msse-4 or msse-7 chunks (${all.size} sets, ${kids} questions)`, [...dist].filter(id => !all.has(id)));
  const bad = [];
  for (const [id, s] of all) {
    const f = s.fig, html = S.stimulusHtml(s.kids[0]);
    const file = path.join(ROOT, f.url);
    if (f.kind !== "img" || f.url !== "content-dist/" + f.src || !/\.[0-9a-f]{12}\.png$/.test(f.src) || !fs.existsSync(file) || typeof f.alt !== "string" || f.alt.length < 20 ||
      !html.includes(`<img src="${f.url}"`) || (html.match(/<img /g) || []).length !== 1) bad.push([id, f.src]);
  }
  check(bad.length === 0, `sweep: each of the ${all.size} sets draws one <img> of its hashed content-dist file, with an alt of its own`, bad.slice(0, 8));
  const venn = all.get(VENN), pict = all.get(PICT);
  check(!!venn && /pup-2026-p2-both-set-venn\.[0-9a-f]{12}\.png$/.test(venn.fig.src) && venn.kids.map(q => q._pyq.n).sort().join() === "37,38",
    "sweep: PUP 2026 P2 Q37-38's set carries the Venn (pup-2026-p2-both-set-venn)", venn && venn.fig.src);
  check(!!pict && /pup-2026-p1-both-set-pict\./.test(pict.fig.src), "sweep: the msse-math PUP 2026 P1 pictograph set carries its picture", pict && pict.fig.src);

  // The ?q= card and the landing show only q payloads; the build writes none for a set member
  // (tools/build-content.js linkPayload: "not in a set").
  const qdir = path.join(ROOT, "content-dist", "q");
  const qfiles = new Set(fs.readdirSync(qdir).map(f => f.replace(/\.json$/, "")));
  const members = [...all.values()].flatMap(s => s.kids.map(q => q._id)).concat([...plain.keys()]);
  const linked = members.filter(id => qfiles.has(id.slice(id.indexOf(":") + 1)));
  check(qfiles.size > 1000 && linked.length === 0, `q-links: none of the ${members.length} set members has a q file, so the ?q= card and the landing never serve one`, linked.slice(0, 5));

  const idx = read("index.html");
  const sw = /const SHELL_VERSION = "(\d+)"/.exec(read("sw.js"));
  check(Number((/core\/qtypes\.js\?v=(\d+)/.exec(idx) || [])[1]) >= 25 && Number(sw && sw[1]) >= 178, "r33 round 2 versions: qtypes v25, SHELL_VERSION 178 (or later)", sw && sw[1]);
  return { all, plain };
}

// ── Browser ──
const noise = /favicon|Failed to load resource|net::|ERR_/;
async function openPack(browser, base, errors, pack, medium, size) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  const tag = `${pack} ${medium} ${size.width}`;
  page.on("pageerror", e => errors.push(tag + ": " + e.message));
  page.on("console", m => { if (m.type() === "error" && !noise.test(m.text())) errors.push(tag + ": " + m.text()); });
  page.on("dialog", d => d.accept().catch(() => {}));
  await page.evaluateOnNewDocument((lg) => {
    window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { paused: false, backend: "mock", autologin: "9" });
    try { localStorage.setItem("examstdy.lang", lg); } catch (_) {}
  }, medium);
  await page.setBypassServiceWorker(true);
  await page.setViewport(size);
  await page.goto(base + pack + "/", { waitUntil: "networkidle0", timeout: 90000 });
  await page.waitForFunction(() => window.STORAGE_KEYS, { timeout: 30000 });
  await page.evaluate((p, m) => STORAGE_KEYS.writeVariant(localStorage, p, m), pack, medium);
  await page.reload({ waitUntil: "networkidle0", timeout: 90000 });
  await page.waitForFunction(() => window.RUNNER && RUNNER.pack() && window.PYQ && window.MOCK && document.querySelector("[data-pyq-start]"), { timeout: 30000 });
  return { ctx, page };
}
async function startPaper(page, exam, year, paper) {
  const key = await page.evaluate((e, y, p) => { const s = PYQ.sittings(RUNNER.pack()).find(x => x.exam === e && x.year === y && x.paper === p); return s ? s.key : null; }, exam, year, paper);
  if (!key) return false;
  await page.evaluate((k) => document.querySelector(`[data-pyq-start="${k}"]`).click(), key);
  await page.waitForFunction(() => { const t = document.getElementById("mkTest"); return t && !t.hidden && MOCK.state(); }, { timeout: 30000 });
  await L.sleep(300);
  return true;
}
async function goTo(page, i) {
  await page.evaluate((j) => { const s = document.querySelector(`[data-mk-sec="${MOCK.state().live.sec[j]}"]`); if (s && !s.disabled) s.click(); }, i);
  await L.sleep(150);
  await page.evaluate((j) => { const b = document.querySelector(`#mkPalette [data-mk-q="${j}"]`); if (b) b.click(); }, i);
  return page.waitForFunction((j) => MOCK.state().live.cur === j, { timeout: 8000 }, i).then(() => true).catch(() => false);
}
// The set figure in box (a selector): brought on screen, loaded, then measured.
function figIn(page, box, file) {
  return page.evaluate(async (sel, file) => {
    const el = document.querySelector(sel);
    if (!el) return { box: false };
    const imgs = [...el.querySelectorAll(".qt-fig > img")].filter(im => im.getAttribute("src").includes(file));
    const img = imgs[0];
    const out = { box: true, hidden: el.hidden, count: imgs.length, allImgs: el.querySelectorAll("img").length };
    if (!img) return out;
    img.scrollIntoView({ block: "center", behavior: "instant" });
    for (let t = 0; t < 80 && !(img.complete && img.naturalWidth); t++) await new Promise(r => setTimeout(r, 100));
    await new Promise(r => setTimeout(r, 150));
    const btn = img.parentNode.querySelector(":scope > .qt-fig-zoom");
    const r = img.getBoundingClientRect(), b = btn ? btn.getBoundingClientRect() : null;
    const overlap = b ? !(b.right <= r.left || b.left >= r.right || b.bottom <= r.top || b.top >= r.bottom) : null;
    return Object.assign(out, { src: img.getAttribute("src"), alt: img.getAttribute("alt"), lazy: img.getAttribute("loading"), loaded: img.complete && img.naturalWidth > 0,
      nw: img.naturalWidth, w: Math.round(r.width), h: Math.round(r.height), vw: document.documentElement.clientWidth, vh: innerHeight,
      btn: !!b, btnName: btn ? btn.getAttribute("aria-label") : null, btnIn: b ? b.left >= 0 && b.right <= document.documentElement.clientWidth : false, overlap,
      hscroll: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1, sm: btn ? parseFloat(getComputedStyle(btn).scrollMarginTop) : null,
      rem: parseFloat(getComputedStyle(document.documentElement).fontSize) });
  }, box, file);
}
// The width caps (styles.css msse figures): no wider than the column or 1.75x its own width, no taller than max(60vh, 440px).
const capped = (f) => f.w <= Math.min(f.vw, f.nw * 1.75) + 1 && f.h <= Math.max(0.6 * f.vh, 440) + 1;
function figOk(f, alt, tag, where, extra) {
  check(f.box && !f.hidden && f.count === 1 && f.loaded && f.alt === alt && f.lazy === "lazy", `${tag}: ${where} shows the set's figure once, loaded, with the set's alt`, f);
  check(f.btn && f.btnIn && f.overlap === false && /enlarge|मोठ/i.test(f.btnName || ""), `${tag}: ${where}: the enlarge button is on screen beside the figure, not on it`, f);
  check(capped(f) && !f.hscroll, `${tag}: ${where}: within the size caps (${f.w}x${f.h}, natural width ${f.nw}), no sideways scroll`, f);
  if (extra) extra(f);
}
async function zoom(page, sel, file, tag) {
  const z = await page.evaluate(async (sel, file) => {
    const img = [...document.querySelectorAll(sel + " .qt-fig > img")].find(im => im.getAttribute("src").includes(file));
    const btn = img && img.parentNode.querySelector(".qt-fig-zoom");
    if (!btn) return null;
    btn.click();
    await new Promise(r => setTimeout(r, 300));
    const d = document.getElementById("figZoom"), zi = d && d.querySelector(".figzoom-img");
    return { open: !!(d && d.open), src: zi ? zi.getAttribute("src") : null, alt: zi ? zi.alt : null };
  }, sel, file);
  await page.keyboard.press("Escape");
  await L.sleep(300);
  const after = await page.evaluate(() => { const d = document.getElementById("figZoom"); return { open: !!(d && d.open), focus: document.activeElement && document.activeElement.className }; });
  check(!!z && z.open && (z.src || "").includes(file) && !!z.alt && !after.open && after.focus === "qt-fig-zoom", `${tag}: the enlarge button opens the set's figure full size; Escape closes it and focus comes back`, { z, after });
}

async function paper(browser, base, errors, medium, size, sets) {
  const tag = `paper ${medium} ${size.width}`;
  const venn = sets.get(VENN), file = venn.fig.src.split("/").pop();
  const { ctx, page } = await openPack(browser, base, errors, "msse-4", medium, size);
  try {
    check(await startPaper(page, "MSCE PUP Class 5", 2026, "Paper 2"), `${tag}: the PUP 2026 Paper 2 timed paper opens`);
    const at = await page.evaluate((ids) => { const qs = MOCK.state().questions; return { set: ids.map(id => qs.findIndex(q => q._id === id)), plain: qs.findIndex(q => !q.passage) }; }, venn.kids.map(q => q._id));
    check(at.set.every(i => i >= 0), `${tag}: Q37 and Q38 are in the paper`, at);
    for (const i of at.set) {
      if (i < 0 || !await goTo(page, i)) { check(false, `${tag}: opens place ${i + 1}`); continue; }
      const n = await page.evaluate(() => MOCK.state().questions[MOCK.state().live.cur]._pyq.n);
      const f = await figIn(page, "#mkStimulus", file);
      const stem = await page.evaluate((file) => [...document.querySelectorAll("#mkQText img")].filter(im => im.getAttribute("src").includes(file)).length, file);
      figOk(f, venn.fig.alt, tag, `printed Q${n}'s instructions box`, (x) => {
        check(f.allImgs === 1 && stem === 0, `${tag}: Q${n}: the Venn is drawn in the passage box only (not again with the question)`, { allImgs: x.allImgs, stem });
        if (size.width < 1024) check(x.sm === 14 * x.rem, `${tag}: Q${n}: its enlarge button keeps the paper's sticky-bar scroll margin (14rem)`, x.sm);
      });
      if (n === 37) await zoom(page, "#mkStimulus", file, `${tag}: Q37`);
    }
    if (at.plain >= 0 && await goTo(page, at.plain)) {
      const p = await page.evaluate(() => { const s = document.getElementById("mkStimulus"); return { hidden: s.hidden, html: s.innerHTML }; });
      check(p.hidden && p.html === "", `${tag}: a question outside any set still shows no passage box`, p);
    }
    await page.evaluate(() => { MOCK.state().live.endsAt = Date.now() - 1; });
    await page.waitForFunction(() => { const r = document.getElementById("mkResults"); return r && !r.hidden; }, { timeout: 15000 });
    await L.sleep(300);
    for (const i of at.set.filter(i => i >= 0)) {
      await page.evaluate((j) => { const d = document.querySelector(`.mk-review-list .pf-review-item[data-mk-item="${j}"] details`); if (d) d.open = true; }, i);
      const f = await figIn(page, `.mk-review-list .pf-review-item[data-mk-item="${i}"] .pf-passage`, file);
      figOk(f, venn.fig.alt, tag, `the review of place ${i + 1} (after time-up)`);
    }
    if (at.plain >= 0) {
      const p = await page.evaluate((j) => !!document.querySelector(`.mk-review-list .pf-review-item[data-mk-item="${j}"] .pf-passage`), at.plain);
      check(!p, `${tag}: the review of a question outside any set has no passage`, p);
    }
  } catch (e) { check(false, `${tag}: ran to the end`, String(e.stack || e).slice(0, 600)); } finally { await ctx.close(); }
}

// Practice of ids (RUNNER.start), every one answered, then the results' review.
async function practice(browser, base, errors, size, ids, set, label) {
  const tag = `practice ${label} ${size.width}`;
  const { ctx, page } = await openPack(browser, base, errors, "msse-4", "en", size);
  try {
    await page.evaluate((x) => { RUNNER.start({ ids: x, label: "Set figure test" }); }, ids);
    const started = await page.waitForFunction((n) => { const r = RUNNER.state(); return r && r.questions && r.questions.length === n; }, { timeout: 20000 }, ids.length).then(() => true).catch(() => false);
    check(started, `${tag}: practice serves the ${ids.length} set questions`, await page.evaluate(() => { const r = RUNNER.state(); return r ? (r.questions || []).map(q => q._id) : null; }));
    if (!started) return;
    const file = set && set.fig.src.split("/").pop();
    for (let k = 0; k < ids.length; k++) {
      await page.waitForSelector("#pfOptions .option", { visible: true, timeout: 10000 });
      if (set) figOk(await figIn(page, "#pfStimulus", file), set.fig.alt, tag, `question ${k + 1}'s passage`);
      else {
        const p = await page.evaluate(() => { const s = document.getElementById("pfStimulus"); return { hidden: s.hidden, paras: s.querySelectorAll(".qt-para").length, figs: s.querySelectorAll(".qt-fig, img").length }; });
        check(!p.hidden && p.paras >= 1 && p.figs === 0, `${tag}: question ${k + 1}: the passage shows as before, text only`, p);
      }
      if (set && k === 0) await zoom(page, "#pfStimulus", file, tag);
      await page.click('#pfOptions .option[data-idx="0"]');
      await page.click("#pfSubmit");
      await page.waitForSelector("#pfFeedback:not([hidden])", { timeout: 10000 });
      await page.click("#pfNext");
    }
    await page.waitForFunction(() => { const s = document.getElementById("pfResults"); return s && !s.hidden; }, { timeout: 15000 });
    await L.sleep(300);
    const n = await page.evaluate(() => document.querySelectorAll("#pfReview .pf-review-item").length);
    check(n === ids.length, `${tag}: the results list ${ids.length} questions`, n);
    for (let k = 1; k <= n; k++) {
      await page.evaluate((j) => { const d = document.querySelector(`#pfReview .pf-review-item:nth-child(${j}) details`); if (d) d.open = true; }, k);
      const sel = `#pfReview .pf-review-item:nth-child(${k}) .pf-passage`;
      if (set) figOk(await figIn(page, sel, file), set.fig.alt, tag, `review item ${k}`);
      else {
        const p = await page.evaluate((s) => { const el = document.querySelector(s); return el ? { paras: el.querySelectorAll(".qt-para").length, figs: el.querySelectorAll(".qt-fig, img").length } : null; }, sel);
        check(!!p && p.paras >= 1 && p.figs === 0, `${tag}: review item ${k}: the passage, text only`, p);
      }
    }
  } catch (e) { check(false, `${tag}: ran to the end`, String(e.stack || e).slice(0, 600)); } finally { await ctx.close(); }
}

// Every set with a figure in the pack's chunks, drawn through the paper's own call, and its image served.
async function sweep(browser, base, errors, pack, expected) {
  const tag = `sweep ${pack}`;
  const { ctx, page } = await openPack(browser, base, errors, pack, "en", { width: 1366, height: 900 });
  try {
    const r = await page.evaluate(async (p) => {
      const store = LOADER.forPack(p);
      await store.ensureChunks(store.chunkIds());
      const sets = new Map();
      for (const id of store.chunkIds()) for (const q of store.data[id].questions) if (q._set && q.passageFig && !sets.has(q._set)) sets.set(q._set, q);
      const bad = [];
      const box = document.createElement("div");
      for (const [id, q] of sets) {
        box.innerHTML = QTYPES.get("set").stimulusHtml(q);
        const imgs = box.querySelectorAll(".qt-fig > img");
        const img = imgs[0];
        let ok = imgs.length === 1 && img.getAttribute("src") === q.passageFig.url && img.getAttribute("alt") === q.passageFig.alt && !!box.querySelector(".qt-fig > .qt-fig-zoom");
        if (ok) { const res = await fetch(q.passageFig.url); ok = res.ok && /^image\//.test(res.headers.get("content-type") || ""); }
        if (!ok) bad.push([id, q.passageFig.url]);
      }
      return { n: sets.size, ids: [...sets.keys()], bad };
    }, pack);
    check(r.n === expected.size && r.ids.every(id => expected.has(id)) && r.bad.length === 0,
      `${tag}: all ${r.n} sets with a figure in the pack's chunks draw their <img> (alt, enlarge button) and the image is served`, { n: r.n, expected: expected.size, bad: r.bad.slice(0, 8) });
  } catch (e) { check(false, `${tag}: ran to the end`, String(e.stack || e).slice(0, 600)); } finally { await ctx.close(); }
}

(async () => {
  const { all, plain } = nodeChecks();
  if (process.argv[2] === "node") process.exit(L.summary() ? 1 : 0);
  const RS = require("./route-server");
  const port = Number(process.env.SCHOLAR_R33_SETS_PORT || 5988);
  const pub = RS.build();
  const { server } = await RS.start({ port, dir: pub });
  const base = "http://127.0.0.1:" + port + "/";
  info("serving " + base);
  const errors = [];
  // A plain set (no figure) msse-4 practice serves: two questions of one passage, above the floor.
  const bySet = new Map();
  for (const q of plain.values()) if (q._levels && q._levels["msse-4"] && q._toughness >= 2) (bySet.get(q._set) || bySet.set(q._set, []).get(q._set)).push(q._id);
  const plainIds = ([...bySet.values()].find(v => v.length >= 2) || []).slice(0, 2);
  const packSetsOf = (p) => new Set(packSets(p).sets.keys());
  // One browser per group of contexts (the r33 tester saw a shared headless Chrome drop its session after about six).
  const runs = [
    (b) => paper(b, base, errors, "en", { width: 360, height: 740 }, all),
    (b) => paper(b, base, errors, "en", { width: 1366, height: 900 }, all),
    (b) => paper(b, base, errors, "mr", { width: 360, height: 740 }, all),
    (b) => practice(b, base, errors, { width: 360, height: 740 }, all.get(VENN).kids.map(q => q._id), all.get(VENN), "Venn Q37-38"),
    (b) => practice(b, base, errors, { width: 1366, height: 900 }, all.get(VENN).kids.map(q => q._id), all.get(VENN), "Venn Q37-38"),
    (b) => practice(b, base, errors, { width: 360, height: 740 }, all.get(PICT).kids.map(q => q._id), all.get(PICT), "pictograph PUP 2026 P1"),
    (b) => plainIds.length === 2 ? practice(b, base, errors, { width: 360, height: 740 }, plainIds, null, "set without a figure") : check(false, "a plain msse-4 set to practise was found"),
    (b) => sweep(b, base, errors, "msse-4", packSetsOf("msse-4")),
    (b) => sweep(b, base, errors, "msse-7", packSetsOf("msse-7")),
  ];
  for (let i = 0; i < runs.length; i += 3) {
    const { browser } = await L.launch({ exam: null, autologin: false });
    try { for (const run of runs.slice(i, i + 3)) await run(browser); } finally { await browser.close(); }
  }
  await new Promise(r => server.close(r));
  const d = path.dirname(pub);
  if (path.basename(pub) === "public" && /^satprep-routes-/.test(path.basename(d))) fs.rmSync(d, { recursive: true, force: true });
  check(errors.length === 0, "browser: no console errors or page errors", errors.slice(0, 8));
  process.exit(L.summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
