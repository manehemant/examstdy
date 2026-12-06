#!/usr/bin/env node
/*
 * The civil-services pause (owner, 2026-12-06: "Pause all civil services exams
 * online"): UPSC and MPSC Prelims (packs/upsc-pre, packs/mpsc-pre) carry
 * "paused": true in their pack.json, the one switch (tools/build-packs.js puts
 * it in packs/registry.js; core/exam-router.js reads it). Checks:
 *   unit     the registry marks exactly those two paused; the router offers
 *            neither (catalog, entry, hasPath, search) and resolves their paths,
 *            aliases and a stored choice of them to { paused }; their pack.js,
 *            content manifests and content-dist chunks are untouched (archived,
 *            nothing pruned); the content agents' ranking skips them
 *            (workers/src/content.ts reads the same flag; workers/test covers
 *            scoring.ts).
 *   browser  a Render-like build (tests/route-server.js) on CIVIL_PAUSE_PORT
 *            (default 5687), the mock backend, nothing but 127.0.0.1:
 *            - the home page (visitor and signed in): no UPSC or MPSC card,
 *              popular link, footer link or word; searching upsc, mpsc, ias or
 *              civil services shows neither exam;
 *            - /upsc-pre/, /mpsc-pre/, an ad's ?q= link and the aliases /upsc
 *              and /mpsc, for a visitor at 1366x768 and 390x664 (phone
 *              emulation): the paused message, no landing questions, the
 *              heading 28px or more and the text ~19px, the button inside the
 *              screen, no sideways scroll; the page view still counted with
 *              its path and exam; the button opens the home page at /;
 *            - a signed-in student whose stored exam is UPSC: the paused
 *              message with "Choose another exam", their stored choice kept
 *              until they pick another one.
 * Screenshots: tests/screenshots/civil-pause-*.png.
 *
 *   node tests/civil-pause-test.js
 */
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const RS = require("./route-server");
const { check } = L;
const ROOT = path.resolve(__dirname, "..");
const PORT = Number(process.env.CIVIL_PAUSE_PORT || 5687);
const BASE = "http://127.0.0.1:" + PORT;
const PAUSED = ["upsc-pre", "mpsc-pre"];
const WORDS = /\b(UPSC|MPSC)\b|civil[- ]services/i;
const VIEWPORTS = [{ w: 1366, h: 768 }, { w: 390, h: 664, phone: true }];
// Ad links of the live ads (marketing/examstdy/ads/specs: v4).
const LINKS = ["/upsc-pre/", "/mpsc-pre/", "/upsc-pre/?q=1lxle8ppvl", "/mpsc-pre/?q=yw4j5aqht4", "/upsc", "/mpsc"];

function unit() {
  global.self = global.self || globalThis;
  delete require.cache[require.resolve("../packs/registry.js")];
  require("../packs/registry.js");
  const reg = globalThis.EXAM_CATALOG;
  check(JSON.stringify(reg.filter(e => e.paused).map(e => e.id)) === JSON.stringify(PAUSED), "registry: exactly UPSC and MPSC are paused", reg.map(e => [e.id, !!e.paused]));
  for (const id of PAUSED) {
    const pj = JSON.parse(fs.readFileSync(path.join(ROOT, "packs", id, "pack.json"), "utf8"));
    const js = fs.readFileSync(path.join(ROOT, "packs", id, "pack.js"), "utf8");
    check(pj.paused === true && !/"paused"/.test(js), `${id}: pack.json says paused; its published pack.js doesn't carry the note (unchanged by the pause)`);
    check(/const MANIFEST = \{/.test(js) && fs.existsSync(path.join(ROOT, "packs", id, "manifest.json")), `${id}: its content manifest is still embedded (archived, not removed)`);
    const m = JSON.parse(fs.readFileSync(path.join(ROOT, "packs", id, "manifest.json"), "utf8"));
    const missing = (m.chunks || []).map(c => path.join(String(m.dir || "content-dist/"), c.file)).filter(f => !fs.existsSync(path.join(ROOT, f)));
    check((m.chunks || []).length > 0 && missing.length === 0, `${id}: every chunk its manifest names is still in content-dist (${(m.chunks || []).length} chunks)`, missing.slice(0, 5));
  }
  globalThis.STORAGE_KEYS = require("../core/storage-keys.js");
  delete require.cache[require.resolve("../core/exam-router.js")];
  const R = require("../core/exam-router.js");
  const ids = R.catalog().map(e => e.id);
  check(PAUSED.every(id => !ids.includes(id) && !R.entry(id) && !R.hasPath(id) && R.paused(id)) && ids.includes("neet") && !R.paused("neet"),
    "router: the paused exams are in no catalogue, entry or path; the others are", ids);
  const res = (p, st) => R.resolve({ pathname: p, storage: st });
  for (const [p, id] of [["/upsc-pre/", "upsc-pre"], ["/mpsc-pre/x", "mpsc-pre"], ["/upsc", "upsc-pre"], ["/mpsc/", "mpsc-pre"], ["/hi/upsc-pre/", "upsc-pre"]]) {
    const r = res(p);
    check(r.exam === null && r.paused === id && r.source === "paused", `router: ${p} resolves to the paused ${id}`, r);
  }
  const st = { d: {}, getItem(k) { return k in this.d ? this.d[k] : null; }, setItem(k, v) { this.d[k] = String(v); }, removeItem(k) { delete this.d[k]; } };
  st.setItem("xp.pf.enrol", JSON.stringify({ activeExam: "upsc-pre", exams: ["upsc-pre", "neet"] }));
  const before = st.getItem("xp.pf.enrol");
  const r = R.resolve({ pathname: "/", storage: st, satUser: true });
  check(r.paused === "upsc-pre" && r.exam === null && res("/neet/", st).exam === "neet" && st.getItem("xp.pf.enrol") === before,
    "router: a stored UPSC choice resolves to paused at the root (another exam's path still opens it); nothing stored changes", r);
  const S = require("../core/exam-search.js");
  for (const q of ["upsc", "mpsc", "ias", "civil services", "rajyaseva", "यूपीएससी"]) {
    const v = S.classify(q, R.catalog());
    check(!v.hits.some(h => PAUSED.includes(h.id)) && !v.suggestions.some(id => PAUSED.includes(id)), `search: "${q}" finds neither paused exam`, v.kind);
  }
  // The content build keeps their chunks (it never reads the pause).
  const out = require("child_process").spawnSync(process.execPath, [path.join(ROOT, "tools", "build-content.js"), "--check"], { cwd: ROOT, encoding: "utf8" });
  check(out.status === 0 && /pack upsc-pre: \d+ chunk/.test(out.stdout) && /pack mpsc-pre: \d+ chunk/.test(out.stdout) && !/stale/.test(out.stdout),
    "content build --check: up to date, UPSC and MPSC chunks built, nothing stale to prune", (out.stdout + out.stderr).slice(-400));
}

const HOOK_GUEST = () => { window.SATPREP_TEST_HOOK = { backend: "mock", features: { firstVisit: true }, track: { sink: (e) => { (window.__ev = window.__ev || []).push(e); } } }; };

async function newPage(browser, vp, hookFn, arg) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  const log = L.instrument(page);
  await page.evaluateOnNewDocument(hookFn, arg);
  await page.setRequestInterception(true);
  page.on("request", r => (new URL(r.url()).hostname === "127.0.0.1" || /^(data|blob):/.test(r.url()) ? r.continue() : r.abort()));
  await page.setViewport({ width: vp.w, height: vp.h, isMobile: !!vp.phone, hasTouch: !!vp.phone });
  return { ctx, page, log };
}
const waitScreen = (page, id) => page.waitForFunction((n) => { const e = document.getElementById(n); return e && !e.hidden; }, { timeout: 30000 }, id);
const errorsOf = (log) => log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|ERR_FAILED|net::|404/.test(c)));

// The home page shows no paused exam anywhere, and the search finds none.
async function home(page, tag) {
  const h = await page.evaluate(() => ({
    cards: [...document.querySelectorAll("#examList [data-exam]")].map(b => b.dataset.exam),
    quick: [...document.querySelectorAll("#homeQuick [data-quick-exam]")].map(b => b.dataset.quickExam),
    foot: [...document.querySelectorAll("#footExams [data-quick-exam]")].map(a => a.dataset.quickExam),
    links: [...document.querySelectorAll("#examPicker a[href]")].map(a => a.getAttribute("href")),
    text: document.getElementById("examPicker").innerText,
    ph: document.getElementById("examSearch").placeholder + " " + document.getElementById("examSearchHint").textContent,
  }));
  check(h.cards.length >= 4 && !h.cards.some(id => PAUSED.includes(id)) && !h.quick.some(id => PAUSED.includes(id)) && !h.foot.some(id => PAUSED.includes(id)) && h.foot.includes("neet"),
    `${tag}: no UPSC or MPSC card, popular link or footer link (others still listed)`, h);
  check(!h.links.some(l => /upsc|mpsc/.test(l)) && !WORDS.test(h.text) && !WORDS.test(h.ph), `${tag}: no link to them and no UPSC, MPSC or civil-services wording on the page`,
    { links: h.links.filter(l => /upsc|mpsc/.test(l)), text: (h.text.match(WORDS) || [])[0], ph: h.ph });
  const search = (q) => page.$eval("#examSearch", (b, v) => { b.value = v; b.dispatchEvent(new Event("input", { bubbles: true })); }, q);
  const seen = () => page.evaluate(() => {
    const b = document.getElementById("examBuild");
    // What the page says, not only ids: the visible picker text (the search box's own value isn't in it).
    return { ids: [...document.querySelectorAll("#examList [data-exam], #examBuild [data-build-exam]")].map(x => x.dataset.exam || x.dataset.buildExam),
      build: b.hidden ? "" : b.innerText, go: !!document.getElementById("examBuildGo"), status: document.getElementById("examSearchStatus").textContent,
      text: document.getElementById("examPicker").innerText, hero: document.querySelector(".home-hero-main").innerText };
  });
  for (const q of ["upsc", "mpsc", "ias", "civil services", "यूपीएससी", "rajyaseva", "upcs"]) {
    await search(q);
    const r = await seen();
    check(!r.ids.some(id => PAUSED.includes(id)), `${tag}: searching "${q}" shows neither exam`, r.ids);
    check(r.build === "" && !r.go && r.status === "No exam matches your search." && !/request|we don't have|build practice|email me/i.test(r.hero) && !WORDS.test(r.text + " " + r.status),
      `${tag}: searching "${q}": no builder card or request button, "No exam matches your search.", and no UPSC, MPSC or civil-services text`, { build: r.build.slice(0, 120), status: r.status, words: (r.text.match(WORDS) || [])[0], hero: r.hero.slice(0, 300) });
  }
  // An exam we don't have still gets the builder (only paused names lose it).
  await search("clat");
  const c = await seen();
  check(/We don't have/.test(c.build) && c.go, `${tag}: searching "clat" still offers "Request clat"`, c.build.slice(0, 120));
  await page.$eval("#examSearch", (b) => { b.value = ""; b.dispatchEvent(new Event("input", { bubbles: true })); });
}

async function pausedLook(page, tag, vp, shot) {
  const m = await page.evaluate(() => {
    const el = document.scrollingElement || document.documentElement;
    const t = document.getElementById("pausedTitle"), x = document.getElementById("pausedText"), b = document.getElementById("pausedGo");
    const r = b.getBoundingClientRect();
    return {
      shown: [...document.querySelectorAll("main .screen")].filter(s => !s.hidden).map(s => s.id), exam: document.getElementById("examPaused").dataset.exam,
      title: t.textContent, text: x.textContent, go: b.textContent, titlePx: parseFloat(getComputedStyle(t).fontSize), textPx: parseFloat(getComputedStyle(x).fontSize),
      btn: [r.left, r.top, r.right, r.bottom].map(Math.round), iw: innerWidth, ih: innerHeight, sw: el.scrollWidth,
      landing: !!document.getElementById("lpCard"), signup: [...document.querySelectorAll("#examPaused [data-guest-act]")].length,
    };
  });
  check(m.shown.length === 1 && m.shown[0] === "examPaused" && m.title === "This exam is paused." && !m.landing && m.signup === 0,
    `${tag}: the paused message, alone (no landing questions, no sign-up offer)`, m);
  check(m.titlePx >= 28 && m.titlePx <= 40 && m.textPx >= 18.5, `${tag}: large type (heading ${m.titlePx}px, text ${m.textPx}px)`);
  check(m.sw <= m.iw && m.btn[0] >= 0 && m.btn[2] <= m.iw && m.btn[3] <= m.ih && m.btn[3] - m.btn[1] >= 44, `${tag}: no sideways scroll; the button inside the screen, 44px or taller`, m);
  check(!/soon|coming|back|early|limited|not covered|18\+|adult/i.test(m.title + " " + m.text), `${tag}: plain copy, no promise or downplaying`, m.text);
  if (shot) await page.screenshot({ path: path.join(L.SHOTS, `civil-pause-${shot}-${vp.w}x${vp.h}.png`) });
  return m;
}

async function guest(browser, link, vp) {
  const tag = `visitor ${link} ${vp.w}x${vp.h}`;
  const { ctx, page, log } = await newPage(browser, vp, HOOK_GUEST);
  await page.goto(BASE + link, { waitUntil: "networkidle0", timeout: 90000 });
  const ok = await waitScreen(page, "examPaused").then(() => true).catch(() => false);
  check(ok, `${tag}: the paused screen shows`);
  if (!ok) { await ctx.close(); return; }
  const id = /mpsc/.test(link) ? "mpsc-pre" : "upsc-pre";
  const m = await pausedLook(page, tag, vp, link === "/upsc-pre/?q=1lxle8ppvl" ? "upsc-ad" : link === "/mpsc-pre/" ? "mpsc" : null);
  check(m.exam === id && m.go === "Go to the home page", `${tag}: for ${id}, "Go to the home page"`, m);
  await L.sleep(300);
  const ev = await page.evaluate(() => (window.__ev || []).filter(e => e.type === "page_view"));
  check(ev.length >= 1 && ev[0].path === "/" + id + "/" && (ev[0].exam === undefined || ev[0].exam === id), `${tag}: the page view is still counted on /${id}/`, ev);
  await page.click("#pausedGo");
  await waitScreen(page, "examPicker");
  const at = await page.evaluate(() => location.pathname + location.search);
  check(at === "/", `${tag}: the button opens the home page at /`, at);
  if (link === "/upsc-pre/" && vp.w === 1366) {
    await home(page, "visitor home (from the paused page)");
    await page.goBack();
    await waitScreen(page, "examPaused");
    check(true, `${tag}: Back returns to the paused message`);
  }
  check(errorsOf(log).length === 0, `${tag}: no page errors`, errorsOf(log).slice(0, 3));
  await ctx.close();
}

async function student(browser, vp) {
  const tag = `signed-in student (stored UPSC) ${vp.w}x${vp.h}`;
  const { ctx, page, log } = await newPage(browser, vp, () => {
    window.SATPREP_TEST_HOOK = { backend: "mock", autologin: "9", features: { examSwitcher: true } };
    // The stored choice from before the pause (synced field of xp.pf.enrol).
    try { if (!sessionStorage.getItem("cp-seeded")) { sessionStorage.setItem("cp-seeded", "1"); localStorage.setItem("xp.pf.enrol", JSON.stringify({ activeExam: "upsc-pre", exams: ["upsc-pre", "mpsc-pre", "neet"] })); } } catch (_) {}
  });
  await page.goto(BASE + "/", { waitUntil: "networkidle0", timeout: 90000 });
  const ok = await waitScreen(page, "examPaused").then(() => true).catch(() => false);
  check(ok, `${tag}: the paused screen shows where the exam would load`, await page.evaluate(() => document.body.dataset.screen));
  if (!ok) { await ctx.close(); return; }
  const m = await pausedLook(page, tag, vp, "student");
  check(m.go === "Choose another exam" && /account and progress are saved/.test(m.text), `${tag}: "Choose another exam", account and progress kept`, m);
  const enrol = () => page.evaluate(() => JSON.parse(localStorage.getItem("xp.pf.enrol") || "null"));
  const e0 = await enrol();
  check(e0 && e0.activeExam === "upsc-pre", `${tag}: the stored choice is untouched`, e0);
  await page.click("#pausedGo");
  await waitScreen(page, "examPicker");
  if (vp.w === 1366) await home(page, "signed-in home");
  const e1 = await enrol();
  check(e1 && e1.activeExam === "upsc-pre", `${tag}: opening the picker writes nothing`, e1);
  await page.click('#examList [data-exam="jee-main"]');
  await waitScreen(page, "examHome");
  const e2 = await enrol();
  const kept = (e) => !!e && Array.isArray(e.exams) && PAUSED.every(id => e.exams.includes(id));
  check(e2 && e2.activeExam === "jee-main" && kept(e2) && e2.exams.includes("neet") && e2.exams.includes("jee-main"),
    `${tag}: picking JEE Main makes it the exam; UPSC and MPSC stay in the stored list (archived, not shown)`, e2);
  // Settings, My exams: the paused ones aren't listed, and removing another keeps them stored.
  await page.evaluate(() => document.getElementById("settingsBtn").click());
  await page.waitForSelector('[data-my-exam-remove="neet"]', { timeout: 10000 });
  const mine = await page.evaluate(() => document.getElementById("myExams").innerText);
  check(!WORDS.test(mine) && /JEE Main/.test(mine) && /NEET/.test(mine), `${tag}: My exams lists JEE Main and NEET, no UPSC or MPSC`, mine);
  await page.evaluate(() => document.querySelector('[data-my-exam-remove="neet"]').click());
  const e3 = await enrol();
  check(kept(e3) && !e3.exams.includes("neet"), `${tag}: removing NEET from My exams keeps UPSC and MPSC stored`, e3);
  check(errorsOf(log).length === 0, `${tag}: no page errors`, errorsOf(log).slice(0, 3));
  await ctx.close();
}

(async () => {
  unit();
  const PUB = RS.build();
  const { server } = await RS.start({ port: PORT, dir: PUB });
  const { browser } = await L.launch({ exam: null, autologin: false });
  try {
    for (const vp of VIEWPORTS) {
      for (const link of LINKS) {
        try { await guest(browser, link, vp); } catch (e) { check(false, `visitor ${link} ${vp.w}x${vp.h} crashed`, String(e && e.stack || e).slice(0, 400)); }
      }
      try { await student(browser, vp); } catch (e) { check(false, `student ${vp.w}x${vp.h} crashed`, String(e && e.stack || e).slice(0, 400)); }
    }
  } finally { await browser.close(); server.close(); }
  process.exit(L.summary() ? 1 : 0);
})();
