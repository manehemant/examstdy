#!/usr/bin/env node
/*
 * Exam routing (platform E1.8): exam paths, the exam picker, the switcher, the
 * active exam (stored and synced), an existing SAT user at the root, the
 * "coming soon" workspaces, and no horizontal overflow.
 *
 *   node tests/exam-routing-test.js          Node checks, then the browser
 *   node tests/exam-routing-test.js node     Node checks only
 *
 * Node: every pack passes EXAM_PACKS.check (both syllabus shapes) and builds
 * views and a syllabus; check() refuses broken packs (partial marking, marking
 * and source references, question types, dashboard series); packs/<id>/pack.js
 * and packs/registry.js are up to date (tools/build-packs.js --check); the
 * router's parse/resolve rules; activeExam is a field of xp.pf.enrol, which
 * syncs (lww) and is in the server's allowlist; render.yaml has a redirect, a
 * rewrite and the app's headers for every exam path and alias, and sw.js's
 * EXAM_PATH covers the same paths.
 *
 * Browser: a Render-like build of the tree (tests/route-server.js: render.yaml's
 * copy step into a temp public/, served with its headers and routes, strict:
 * no compat), on ROUTES_PORT (default 5562). Every path loads with no 404, no
 * failed request, no page error, and no request under an exam prefix except
 * the page itself (so every asset resolved from the root). Then the picker,
 * choosing an exam at the root and on a path, reloads, the switcher (behind
 * FEATURES.examSwitcher), sync of xp.pf.enrol to the (mock) server and the data
 * export, an existing SAT user at /, the coming-soon workspaces of all six new
 * packs, and overflow at 360, 390, 1280 and 1920. Screenshots:
 * tests/screenshots/e18-routes-*.png.
 *
 * Release round 2 (compliance F1-F10, tester bug 1, the data-loss check):
 * SAT and GRE have no path (they open at the root through the stored exam),
 * hidden packs are never offered, every workspace cites its source and year,
 * syllabus shares say what they count, coming-soon exams draw no sample
 * chart, choosing an exam focuses its heading, and a real SAT profile
 * (tests/fixtures/sat-profile-real.json, captured by playing sets and a full
 * test on origin/phase-4c) survives a visit to /, to the SAT workspace, to the
 * picker and to the switcher byte for byte, apart from the deliberate
 * xp.pf.enrol write when an exam is picked.
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { execFileSync } = require("child_process");
const L = require("./lib");
const { check, info } = L;

const ROOT = L.ROOT;
const PORT = Number(process.env.ROUTES_PORT || 5562);
const NODE_ONLY = process.argv[2] === "node";
const NEW_PACKS = ["jee-main", "jee-adv", "neet", "upsc-pre", "mpsc-pre", "gre"];
// The scholarship exams (2026-12-06): registered first, featured, own paths; listed once ready.
const MSSE = ["msse-4", "msse-7"];
const ALL = MSSE.concat(["sat"], NEW_PACKS);
const ALIASES = { jee: "jee-main", upsc: "upsc-pre", mpsc: "mpsc-pre" };
// A pack has practice when the approved build gave it a content manifest (E2.5).
const hasManifest = (id) => fs.existsSync(path.join(ROOT, "packs", id, "manifest.json"));
// Exams with their own path; SAT and GRE open at the root (compliance F1).
const PATH_PACKS = ["msse-4", "msse-7", "jee-main", "jee-adv", "neet", "upsc-pre", "mpsc-pre"];
const NO_PATH = ["sat", "gre"];
const MARK_IN_PATH = /(^|[^a-z])(p?sat|nmsqt|gre)([^a-z]|$)/i;

function nodeChecks() {
  const E = require(path.join(ROOT, "core", "exam-packs.js"));
  const K = require(path.join(ROOT, "core", "storage-keys.js"));
  const BP = require(path.join(ROOT, "tools", "build-packs.js"));

  // Packs: every pack.js loads, registers, and builds views and a syllabus.
  for (const id of ALL) {
    let ok = false, detail = null;
    try {
      const p = BP.validate(id);
      const syl = p && require(path.join(ROOT, "core", "exam-packs.js"));
      ok = !!p && !!syl;
      const ctx = { console }; ctx.self = ctx; vm.createContext(ctx);
      vm.runInContext(fs.readFileSync(path.join(ROOT, "core", "exam-packs.js"), "utf8"), ctx);
      vm.runInContext(fs.readFileSync(path.join(ROOT, "core", "loader.js"), "utf8"), ctx);
      vm.runInContext(fs.readFileSync(path.join(ROOT, "packs", id, "pack.js"), "utf8"), ctx);
      const s = ctx.EXAM_PACKS.syllabus(id);
      const chapters = s.reduce((a, x) => a + x.subjects.reduce((b, d) => b + d.chapters.length, 0), 0);
      const named = s.every(x => x.subjects.every(d => d.chapters.every(c => c.name && !/^[a-z0-9.-]+$/.test(c.name))));
      const v = ctx.EXAM_PACKS.views(id);
      ok = ok && chapters > 0 && named && Object.keys(v.tests).length > 0 && Number.isFinite(v.tests[v.defaultTest].max);
      detail = { chapters, named };
    } catch (e) { detail = e.message; }
    check(ok, `pack ${id}: pack.js registers; check(), views() and syllabus() work, every chapter has a real name`, detail);
  }
  let fresh = true;
  try { execFileSync(process.execPath, [path.join(ROOT, "tools", "build-packs.js"), "--check"], { stdio: "pipe" }); } catch (_) { fresh = false; }
  check(fresh, "tools/build-packs.js --check: every packs/<id>/pack.js and packs/registry.js is up to date");
  const cat = BP.catalog();
  check(JSON.stringify(cat.map(c => c.id)) === JSON.stringify(ALL) && cat.every(c => c.name && c.description && c.script.startsWith("packs/" + c.id + "/pack.js?v=")),
    "registry: every pack, in the owner's order, with a name, a one-line description and its pack.js", cat.map(c => c.id));
  // E2.5: a pack is ready once its pack.js embeds an approved content manifest
  // (tools/build-content.js); all six have approved banks since 2026-11-15.
  check(cat.find(c => c.id === "sat").practice === "ready" && NEW_PACKS.every(id => cat.find(c => c.id === id).practice === (hasManifest(id) ? "ready" : "soon")),
    "registry: SAT practice is ready; a new pack is ready exactly when it has an approved content manifest, else coming soon", cat.map(c => c.id + ":" + c.practice));
  // E2.5 compliance F4: a pack with practice is "beta"; "soon" means no practice at all.
  check(cat.find(c => c.id === "sat").status === "live" && NEW_PACKS.every(id => cat.find(c => c.id === id).status === (hasManifest(id) ? "beta" : "soon")),
    "F9/F4: SAT is live; a new pack with practice is beta, one without is soon", cat.map(c => c.id + ":" + c.status));
  // F12: no internal notes in the published pack.js.
  const internal = ALL.filter(id => /counsel|\.claude\/|ops\/platform-plan/.test(fs.readFileSync(path.join(ROOT, "packs", id, "pack.js"), "utf8")));
  check(internal.length === 0 && BP.INTERNAL.length >= 2, "F12: published pack.js files carry no internal notes (trademark.rules, trademark.source)", internal);
  check(cat.every(c => !/\b(SAT|PSAT|GRE)\b/.test(c.description) || /®|™/.test(c.description)), "registry: College Board and ETS names in descriptions carry their marks");

  // check() refuses broken packs.
  const base = JSON.parse(fs.readFileSync(path.join(ROOT, "packs", "jee-adv", "pack.json"), "utf8"));
  const gre = JSON.parse(fs.readFileSync(path.join(ROOT, "packs", "gre", "pack.json"), "utf8"));
  const broken = (name, json, mutate) => {
    const j = JSON.parse(JSON.stringify(json));
    mutate(j);
    let threw = false;
    try { E.check(j, {}); } catch (_) { threw = true; }
    check(threw, "check() refuses " + name);
  };
  broken("a partial-marking rule that isn't [chosen, marks] or { chosen, minCorrect, marks }", base, j => { j.marking["jadv-multi-2"].partial = [{ chosen: "3" }]; });
  broken("a section naming a marking scheme that doesn't exist", base, j => { j.variants[0].papers[0].sections[0].marking = "nope"; });
  broken("a fact citing a source that isn't listed", base, j => { j.paper.source = ["no-such-source"]; });
  broken("an unknown question type", gre, j => { j.paper.sections[1].qtype = ["mcq-sideways"]; });
  broken("a bad numeric setting", base, j => { j.variants[0].papers[0].sections.find(s => s.numeric).numeric.decimals = -1; });
  broken("a matchList without list sizes", base, j => { j.variants[0].papers[0].sections.find(s => s.matchList).matchList = { listI: 4 }; });
  broken("a dashboard threshold on an unknown series", base, j => { j.dashboard.thresholds = [{ value: 10, series: "bio" }]; });
  broken("a plan-shaped chapter in two subjects", gre, j => { j.syllabus[1].chapters.push(j.syllabus[0].chapters[0]); });
  broken("multi-paper sections without papers on the default variant", base, j => { delete j.variants.find(v => v.default).papers; });
  let fine = true;
  try { E.check(JSON.parse(JSON.stringify(gre)), {}); } catch (_) { fine = false; }
  check(fine, "check() accepts the plan-shaped GRE syllabus as written (select-sentence included)");

  // Router.
  // paused: false offers the paused UPSC and MPSC (tests only): their routes stay covered (the pause: civil-pause-test.js).
  const ctx = { console, location: { pathname: "/" }, SATPREP_TEST_HOOK: { paused: false } }; ctx.self = ctx; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "core", "storage-keys.js"), "utf8"), ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "packs", "registry.js"), "utf8"), ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "core", "exam-router.js"), "utf8"), ctx);
  const R = ctx.EXAM_ROUTER;
  const P = (p) => JSON.stringify(R.parse(p));
  // A scholarship exam routes once its practice opens (until then /msse-4/ opens the picker: msse-test).
  const ROUTED = PATH_PACKS.filter(id => !MSSE.includes(id) || hasManifest(id));
  check(ROUTED.every(id => R.parse("/" + id + "/").exam === id && R.parse("/" + id).exam === id && R.parse("/" + id + "/x/y").exam === id),
    "router: /<pack id>, /<pack id>/ and deeper paths name that exam");
  check(NO_PATH.every(id => R.parse("/" + id + "/").exam === null && !R.parse("/" + id + "/").root && R.pathFor(id) === "/" && R.pathFor(id, "hi") === "/hi/" && !R.hasPath(id) && R.entry(id)),
    "F1: SAT and GRE have no path: /sat/ and /gre/ name no exam, and their path is the root");
  check(R.catalog().every(e => !MARK_IN_PATH.test(R.pathFor(e.id)) && !MARK_IN_PATH.test(R.pathFor(e.id, "mr"))), "F1: no path the router builds holds sat, gre or nmsqt",
    R.catalog().map(e => R.pathFor(e.id)));
  // F9: a hidden pack is never offered, routed or restored.
  {
    const h = { console, location: { pathname: "/" }, SATPREP_TEST_HOOK: { paused: false } }; h.self = h; vm.createContext(h);
    vm.runInContext(fs.readFileSync(path.join(ROOT, "core", "storage-keys.js"), "utf8"), h);
    vm.runInContext(fs.readFileSync(path.join(ROOT, "packs", "registry.js"), "utf8"), h);
    h.EXAM_CATALOG.push({ id: "secret-pack", name: "Draft", description: "draft", status: "hidden", practice: "soon", script: "packs/secret-pack/pack.js" });
    vm.runInContext(fs.readFileSync(path.join(ROOT, "core", "exam-router.js"), "utf8"), h);
    const HR = h.EXAM_ROUTER, hs = new Map();
    const hst = { getItem: (k) => (hs.has(k) ? hs.get(k) : null), setItem: (k, v) => hs.set(k, String(v)), removeItem: (k) => hs.delete(k) };
    hst.setItem("xp.pf.enrol", JSON.stringify({ activeExam: "secret-pack" }));
    check(!HR.catalog().some(e => e.id === "secret-pack") && HR.entry("secret-pack") === null && HR.parse("/secret-pack/").exam === null &&
      HR.resolve({ pathname: "/", storage: hst }).source === "picker" && HR.catalog().length === ALL.filter(id => !MSSE.includes(id) || hasManifest(id)).length,
      "F9: a hidden pack is not on the picker or switcher, has no path, and a stored choice of it is ignored");
  }
  check(Object.entries(ALIASES).every(([a, id]) => R.parse("/" + a + "/").exam === id && R.parse("/" + a).alias === a), "router: /jee, /upsc and /mpsc are aliases");
  check(R.parse("/").root && R.parse("/index.html").root && R.parse("/hi/").root && !R.parse("/olympiad/").exam && !R.parse("/olympiad/").root,
    "router: /, /index.html and a bare language prefix are the root; an unknown path is neither", [P("/"), P("/olympiad/")]);
  check(R.parse("/hi/neet/").lang === "hi" && R.parse("/hi/neet/").exam === "neet" && R.pathFor("neet", "hi") === "/hi/neet/" && R.pathFor("neet") === "/neet/",
    "router: language prefixes (/hi/..., /mr/...) are parsed for later");
  const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m }; };
  const st = mem();
  check(R.resolve({ pathname: "/", storage: st }).source === "picker" && R.resolve({ pathname: "/", storage: st, satUser: true }).exam === "sat" &&
    R.resolve({ pathname: "/neet/", storage: st, satUser: true }).exam === "neet", "router: path, then stored exam, then SAT for a SAT user, else the picker");
  check(R.resolve({ pathname: "/", storage: st, hookExam: "sat" }).source === "hook" && R.resolve({ pathname: "/neet/", storage: st, hookExam: "sat" }).exam === "neet" &&
    R.resolve({ pathname: "/", storage: st, hookExam: "nope" }).source === "picker" && st.getItem("xp.pf.enrol") === null,
    "router: the test hook's exam (older suites) applies only at the root with nothing stored, and writes nothing");
  st.setItem("xp.pf.enrol", JSON.stringify({ other: 1 }));
  R.setActiveExam(st, "neet");
  check(R.resolve({ pathname: "/", storage: st, satUser: true }).exam === "neet" && R.resolve({ pathname: "/jee-adv/", storage: st }).exam === "jee-adv" &&
    JSON.parse(st.getItem("xp.pf.enrol")).other === 1, "router: the stored exam beats the SAT-user rule; the path beats both; writing keeps the rest of xp.pf.enrol");
  st.setItem("xp.pf.enrol", JSON.stringify({ activeExam: "no-such-exam" }));
  check(R.resolve({ pathname: "/", storage: st }).source === "picker", "router: an unknown stored exam is ignored");
  // FEATURES.examSwitcher: on by default only in demo; config.js and the test hook override.
  const flag = (demo, cfg, hook) => {
    ctx.SATPREP_BACKEND = { isDemo: () => demo };
    ctx.SATPREP_CONFIG = cfg === undefined ? {} : { FEATURES: { examSwitcher: cfg } };
    ctx.SATPREP_TEST_HOOK = hook === undefined ? undefined : { features: { examSwitcher: hook } };
    return R.features().examSwitcher;
  };
  check(flag(true) === true && flag(false) === false && flag(false, null) === false && flag(true, null) === true && flag(false, true) === true && flag(true, false) === false && flag(false, false, true) === true,
    "FEATURES.examSwitcher: on in demo, off otherwise; config.js true/false overrides; the test hook overrides both");
  const cfgSrc = fs.readFileSync(path.join(ROOT, "config.js"), "utf8");
  check(/FEATURES: \{\s*examSwitcher: null,/.test(cfgSrc), "config.js: FEATURES.examSwitcher is null (the default) in the repo");
  st.setItem("xp.pf.enrol", "{broken");
  check(K.readActiveExam(st) === null, "storage-keys: a corrupt xp.pf.enrol reads as no active exam");
  let refused = false;
  try { K.writeActiveExam(st, "Bad Id"); } catch (_) { refused = true; }
  check(refused && K.ACTIVE_EXAM.key === "xp.pf.enrol" && K.ACTIVE_EXAM.field === "activeExam", "storage-keys: ACTIVE_EXAM is xp.pf.enrol.activeExam; bad ids are refused");
  const d = K.describe("xp.pf.enrol");
  check(d && d.sync && d.merge === "lww" && K.strategyFor("xp.pf.enrol") === "lww" && K.serverKeyOk("xp.pf.enrol") && K.XP_PLATFORM_KEYS.includes("xp.pf.enrol"),
    "storage-keys: xp.pf.enrol syncs (lww) and the server's allowlist takes it");
  const sql = fs.readFileSync(path.join(ROOT, "supabase", "migrations", "20261113000001_platform.sql"), "utf8");
  check(sql.includes("'xp.pf.enrol'"), "SQL: progress_key_ok() already lists xp.pf.enrol (no migration needed)");

  // render.yaml and sw.js.
  const RS = require("./route-server");
  const routes = RS.renderRoutes();
  const hdrs = require("./csp-server").renderHeaders();
  const appCsp = (hdrs.find(h => h.path === "/index.html" && h.name === "Content-Security-Policy") || {}).value;
  const missing = [];
  // Production fix (2026-11-16): Render's static-site routes didn't apply as
  // written, so render.yaml has none. Each exam path is a real copy of
  // index.html made by the build, and each alias a static meta-refresh page.
  const yaml = fs.readFileSync(path.join(ROOT, "render.yaml"), "utf8");
  const buildCmd = /buildCommand: >-([\s\S]*?)staticPublishPath/.exec(yaml)[1];
  if (routes.length) missing.push("render.yaml still has routes: " + routes.map(r => r.source).join(" "));
  const dirLoop = /for d in ([a-z0-9 -]+); do mkdir -p "public\/\$d" && cp public\/index\.html "public\/\$d\/index\.html"; done/.exec(buildCmd);
  if (!dirLoop || JSON.stringify(dirLoop[1].trim().split(/\s+/).sort()) !== JSON.stringify(PATH_PACKS.slice().sort())) missing.push("build: a copy of index.html at public/<id>/index.html for every exam path");
  if (!/cp -R redirects\/\. public\//.test(buildCmd)) missing.push("build: copies redirects/ into public/");
  for (const id of PATH_PACKS) {
    if (!hdrs.some(h => h.path === "/" + id + "/*" && h.name === "Cache-Control" && h.value === "no-cache")) missing.push("no-cache /" + id + "/*");
    if (!hdrs.some(h => h.path === "/" + id + "/*" && h.name === "Content-Security-Policy" && h.value === appCsp)) missing.push("CSP /" + id + "/*");
  }
  for (const [a, id] of Object.entries(ALIASES)) {
    const f = path.join(ROOT, "redirects", a, "index.html");
    const page = fs.existsSync(f) ? fs.readFileSync(f, "utf8") : "";
    if (!page.includes(`<meta http-equiv="refresh" content="0; url=/${id}/" />`) || !page.includes(`<link rel="canonical" href="/${id}/" />`) || /<script/i.test(page)) missing.push("alias page /" + a);
  }
  check(missing.length === 0, "render.yaml: no routes; every exam path is a built copy of index.html with the app's no-cache and CSP headers; each alias is a static meta-refresh page (no inline script) with a canonical link", missing);
  const marked = routes.filter(r => MARK_IN_PATH.test(r.source) || MARK_IN_PATH.test(r.destination)).map(r => r.source).concat(hdrs.filter(h => MARK_IN_PATH.test(h.path)).map(h => h.path));
  check(marked.length === 0, "F1: no route, redirect or header path in render.yaml names sat, gre or nmsqt", marked);
  check(["/data/*", "/packs/*"].every(p => hdrs.some(h => h.path === p && h.name === "X-Robots-Tag" && h.value === "noindex")),
    "render.yaml: question data and pack files carry X-Robots-Tag: noindex");
  const sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
  const re = new RegExp(/const EXAM_PATH = \/(.*)\/;/.exec(sw)[1]);
  check(PATH_PACKS.concat(Object.keys(ALIASES)).every(id => re.test("/" + id + "/") && re.test("/" + id) && re.test("/hi/" + id + "/")) && !re.test("/") && !re.test("/sat/") && !re.test("/gre/") && !re.test("/script.js"),
    "sw.js: EXAM_PATH matches every exam path and alias, and nothing else (not /sat/ or /gre/)");
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const baseAt = html.indexOf('<base href="/" />'), firstUrl = html.search(/<(script|link)\b[^>]*(src|href)=/);
  check(baseAt > 0 && baseAt < firstUrl, "index.html: <base href=\"/\"> comes before every script and link");
  const metas = [...html.matchAll(/<meta\b[^>]*>/g)].map(m => m[0]).filter(m => /\b(SAT|PSAT|NMSQT|GRE|JEE|NEET|UPSC|MPSC)\b|®|™/.test(m));
  check(metas.length === 0, "index.html: no exam name or mark in any meta tag (compliance C2)", metas);
  const privacy = fs.readFileSync(path.join(ROOT, "privacy.html"), "utf8");
  // scholar-r12 (compliance r10 finding 1): the example names no College Board mark any more.
  check(/The exam you chose to practise for \(for example the Class 7 scholarship exam or JEE Main\)/.test(privacy) && !/SAT|®|™/.test(privacy), "privacy.html: the notice's table lists the chosen exam (a scholarship example; no College Board mark on the page)");
}

// ── Browser ──

async function browserChecks() {
  const RS = require("./route-server");
  const srv = await RS.start({ port: PORT });
  const BASE = "http://127.0.0.1:" + PORT;
  info("build " + srv.dir + " on " + BASE);
  const prefixes = PATH_PACKS.concat(Object.keys(ALIASES)).map(id => "/" + id + "/");
  const { browser } = await L.launch({ viewport: { width: 1280, height: 900 } });
  const shotDir = path.join(__dirname, "screenshots");
  const shots = [];
  const shot = async (page, name) => { const f = path.join(shotDir, "e18-routes-" + name + ".png"); await page.screenshot({ path: f, fullPage: true }); shots.push(f); };

  // A fresh browser profile per scenario (localStorage and the service worker start empty).
  async function fresh(opts = {}) {
    // Chrome now and then refuses a new context right after one closed
    // ("Session with given id not found"); a moment later it works.
    const make = () => (browser.createBrowserContext ? browser.createBrowserContext() : browser.createIncognitoBrowserContext());
    let ctx = null;
    for (let i = 0; ; i++) {
      try { ctx = await make(); break; } catch (e) { if (i >= 4 || !/Session with given id not found/.test(String(e && e.message))) throw e; await L.sleep(500); }
    }
    const page = await ctx.newPage();
    await page.evaluateOnNewDocument((h) => { window.SATPREP_TEST_HOOK = h; }, { backend: "mock", paused: false, autologin: "9", ...(opts.hook || {}) });
    if (opts.viewport) await page.setViewport(opts.viewport);
    const log = L.instrument(page);
    return { ctx, page, log };
  }
  const shown = (page) => page.evaluate(() => [...document.querySelectorAll("main .screen")].filter(s => !s.hidden).map(s => s.id));
  // The tab title: the brand, then the site's own words (2026-12-08: "ExamStdy · शिष्यवृत्ती परीक्षा सराव · Scholarship exam practice"), never an exam's name or mark.
  const titleOk = (t) => /^ExamStdy( · |$)/.test(t) && !/\b(SAT|PSAT|NMSQT|GRE|JEE|NEET|UPSC|MPSC)\b|®|™/.test(t);
  const waitScreen = (page, id) => page.waitForFunction((n) => { const e = document.getElementById(n); return e && !e.hidden; }, { timeout: 30000 }, id);
  const enrol = (page) => page.evaluate(() => { try { return JSON.parse(localStorage.getItem("xp.pf.enrol")); } catch (_) { return "corrupt"; } });

  // 1. Every path loads cleanly; assets come from the root.
  // F1: /sat/ and /gre/ (and /sat, /gre) are not routes; the strict server answers 404.
  for (const p of ["/sat", "/sat/", "/gre", "/gre/", "/sat/x"]) {
    const res = await fetch(BASE + p, { redirect: "manual" });
    check(res.status === 404, `F1: ${p} is not an address of the site (404, no redirect)`, res.status);
  }
  for (const p of ["/", "/index.html"].concat(PATH_PACKS.map(id => "/" + id + "/"), ["/neet", "/jee", "/upsc/", "/mpsc"])) {
    const { ctx, page, log } = await fresh();
    srv.requests.length = 0;
    const want = ALIASES[p.replace(/\//g, "")] ? "/" + ALIASES[p.replace(/\//g, "")] + "/" : p === "/neet" ? "/neet/" : p;
    await page.goto(BASE + p, { waitUntil: "networkidle0" });
    // An alias is a static page whose meta refresh moves on to the exam's path.
    await page.waitForFunction((w) => location.pathname === w && document.body && document.body.dataset.screen && document.body.dataset.screen !== "auth", { timeout: 30000 }, want);
    await L.sleep(400);
    const under = srv.requests.filter(r => prefixes.some(x => r.path.startsWith(x)) && r.status === 200 && !/(^|\/)index\.html$/.test(r.file || ""));
    const bad = srv.requests.filter(r => r.status === 404);
    const final = new URL(page.url()).pathname;
    check(bad.length === 0 && log.failed.length === 0 && log.errors.length === 0 && under.length === 0 && final === want,
      `${p}: loads with no 404, no failed request, no page error; every asset from the root${p !== want ? " (redirected to " + want + ")" : ""}`,
      { bad, failed: log.failed, errors: log.errors, under: under.map(r => r.path), final });
    await ctx.close();
  }

  // 1b. KaTeX: a non-SAT workspace loads core/math-render.js, KaTeX and mhchem
  // (from vendor/, under the CSP); SAT's page never asks for them.
  {
    const { ctx, page, log } = await fresh({ hook: { exam: "sat" } });
    await page.goto(BASE + "/", { waitUntil: "networkidle0" });
    await waitScreen(page, "onboarding");
    const satMath = log.requests.filter(u => /math-render|katex/.test(u));
    check(satMath.length === 0, "KaTeX: SAT's page loads no maths files", satMath);
    await page.goto(BASE + "/jee-main/", { waitUntil: "networkidle0" });
    await page.waitForFunction(() => self.MATH_RENDER && self.katex, { timeout: 15000 }).catch(() => {});
    const m = await page.evaluate(() => ({
      ok: !!(self.MATH_RENDER && self.katex),
      html: self.MATH_RENDER ? MATH_RENDER.toHtml("Find $x^2$ for $\\ce{H2O}$") : "",
      csp: [...document.querySelectorAll('script[src*="katex"], link[href*="katex"]')].map(e => e.getAttribute("integrity") ? "sri" : "none"),
    }));
    check(m.ok && /class="katex"/.test(m.html) && !/math-src/.test(m.html) && m.csp.length === 3 && m.csp.every(x => x === "sri"),
      "KaTeX: a non-SAT workspace loads math-render, KaTeX and mhchem with integrity; maths and \\ce render", { ok: m.ok, csp: m.csp, html: m.html.slice(0, 120) });
    check(log.errors.length === 0 && log.failed.length === 0 && !log.console.some(c => /Content Security Policy/i.test(c)), "KaTeX: no errors, failed requests or CSP reports", { e: log.errors, f: log.failed });
    await ctx.close();
  }

  // 2. The picker (a new visitor at the root).
  {
    const { ctx, page, log } = await fresh();
    await page.goto(BASE + "/", { waitUntil: "networkidle0" });
    await waitScreen(page, "examPicker");
    const pk = await page.evaluate(() => ({
      items: [...document.querySelectorAll(".exam-option")].map(b => ({ id: b.dataset.exam, name: b.querySelector(".exam-option-name").textContent, badge: (b.querySelector(".exam-badge") || {}).textContent || "", tagline: (b.querySelector(".exam-option-tagline") || {}).textContent || "", note: (b.querySelector(".exam-option-note") || {}).textContent || "", text: b.textContent, desc: b.querySelector(".exam-option-desc").textContent })),
      focus: document.activeElement && document.activeElement.id,
      title: document.title,
      metas: [...document.querySelectorAll("meta")].map(m => m.getAttribute("content") || "").filter(c => /\b(SAT|PSAT|NMSQT|GRE|JEE|NEET|UPSC|MPSC)\b|®|™/.test(c)),
      notice: (document.querySelector("#examPicker [data-tm-short]") || {}).textContent || "", tmHref: (document.querySelector("#examPicker [data-tm-short] a") || {}).getAttribute ? document.querySelector("#examPicker [data-tm-short] a").getAttribute("href") : "",
      switcherHint: document.getElementById("pickerSub").textContent,
    }));
    const PICKED = ALL.filter(id => !MSSE.includes(id) || hasManifest(id));   // a scholarship exam once its practice opens
    check(pk.items.length === PICKED.length && JSON.stringify(pk.items.map(i => i.id)) === JSON.stringify(PICKED), "picker: every offered exam, in order (a scholarship exam once its practice opens)", pk.items.map(i => i.id));
    // Owner 2026-11-21: no "Practice ready" / "Early practice" badge and no coverage line; an exam
    // with practice shows its tagline (pack.json tagline); one with none has no badge, note or
    // tagline either (owner: no "coming soon" / "still being written" copy; tester 2026-12-07).
    const hasPractice = (id) => id === "sat" || fs.existsSync(path.join(ROOT, "packs", id, "manifest.json"));
    const tagOf = (id) => (JSON.parse(fs.readFileSync(path.join(ROOT, "packs", id, "pack.json"), "utf8")).tagline || {}).en || "";
    // A scholarship exam's card is its Marathi and English title (picker.featured), with no badge, note or tagline.
    const feat = (i) => MSSE.includes(i.id);
    check(pk.items.find(i => i.id === "sat").name === "PSAT™ and SAT® practice" && pk.items.every(i => feat(i) ? i.badge === "" && i.note === "" && /शिष्यवृत्ती परीक्षा/.test(i.name) : hasPractice(i.id) ? i.badge === "" && i.note === "" && !!i.tagline && i.tagline === tagOf(i.id) : i.badge === "" && i.note === "" && i.tagline === "") && pk.items.every(i => feat(i) || i.desc.length > 20),
      "picker: PSAT™ and SAT® practice (F10 heading); an exam with practice has no badge or coverage note, only its pack.json tagline; one without has no badge, note or tagline; each has its one-line description", pk.items.map(i => i.name + " | " + i.badge + " | " + i.tagline));
    check(pk.items.find(i => i.id === "gre").badge === "" && pk.items.every(i => !/coming soon|still being written|early practice|practice ready|so far|being added|covered yet|limited coverage/i.test(i.text)),
      "picker: GRE has no badge; no card says Coming soon, still being written, Early practice, Practice ready, so far, being added or covered yet", pk.items.map(i => i.id + ": " + i.text.slice(0, 80)));
    check(pk.items.filter(i => !feat(i) && !hasPractice(i.id)).every(i => /^The exam pattern and syllabus for the /.test(i.desc) && !/practi[cs]e/i.test(i.text)),
      "picker: an exam without practice describes only its pattern and syllabus (no practice claim, tester N2)", pk.items.filter(i => !hasPractice(i.id)).map(i => i.id + ": " + i.text.slice(0, 90)));
    check(pk.items.find(i => i.id === "gre").name === "GRE® General Test", "picker: the GRE name carries its mark");
    check(pk.metas.length === 0 && titleOk(pk.title), "picker: no exam name in the title or any meta tag", pk);
    check(/not affiliated with any exam body/.test(pk.notice) && pk.tmHref === "/trademarks/", "picker: the trademark line and its link to the full notice (/trademarks/) are on the page", pk);
    check(pk.focus === "pickerTitle" && !/Settings/.test(pk.switcherHint), "picker: focus on its heading; no mention of a switcher while the flag is off");
    check((await enrol(page)) === null, "picker: nothing is stored before a choice");
    await shot(page, "picker-1280");
    // Choose GRE at the root: workspace opens, the address stays /, activeExam stored.
    await page.click('.exam-option[data-exam="gre"]');
    await waitScreen(page, "examHome");
    await page.waitForFunction(() => document.getElementById("ehPatternBody").children.length > 0, { timeout: 15000 });
    const ws = await page.evaluate(() => ({
      path: location.pathname, soon: document.getElementById("ehSoonTitle").textContent, ws: document.body.dataset.workspace,
      soonHidden: document.getElementById("ehSoon").hidden, practice: !document.getElementById("ehPractice").hidden && !!document.querySelector("#ehPractice .pf-series"),
      chartParent: document.getElementById("progressChart").parentElement.id, chartTitle: document.getElementById("chartTitle").textContent,
      empty: !document.getElementById("chartEmpty").hidden && document.getElementById("chartEmpty").textContent,
      legend: [...document.querySelectorAll("#progressChart .legend-item:not([hidden])")].map(x => x.textContent.trim()),
      tiles: [...document.querySelectorAll(".eh-tile dt")].map(x => x.textContent),
      rows: document.querySelectorAll(".eh-more .eh-table tbody tr").length, moreOpen: document.querySelector(".eh-more").open,
      subjects: [...document.querySelectorAll(".eh-subj")].map(d => ({ open: d.open, name: d.querySelector(".eh-subj-name").textContent, count: d.querySelector(".eh-subj-count").textContent, top: !!d.querySelector(".eh-subj-top") })),
      chapters: document.querySelectorAll(".eh-chapter").length,
      chartShown: !document.getElementById("ehChartSlot").hidden, practiseText: /practi[cs]e/i.test(document.getElementById("ehPractice").textContent + " " + document.getElementById("ehSoon").textContent),
    }));
    check(ws.path === "/" && ws.ws === "gre", "choose at the root: GRE's workspace opens and the address stays /", ws);
    check((await page.evaluate(() => document.activeElement && document.activeElement.id)) === "ehTitle", "choose: focus is on #ehTitle, not the page body");
    check((await enrol(page)).activeExam === "gre", "choose: activeExam gre is stored in xp.pf.enrol");
    // GRE's questions are held back (E2.5 compliance F1, contentHold): pattern and syllabus until they ship.
    const greReady = hasManifest("gre");
    if (greReady) check(ws.soonHidden && ws.practice, "practice ready (E2.5): no coming-soon note; the workspace has its practice", ws);
    else check(!ws.soonHidden && !ws.practice && ws.soon === "GRE General Test: the exam pattern and syllabus.", "GRE held back (E2.5 F1): a one-line heading naming the exam and its pattern and syllabus (no coming soon), no practice", ws);
    // An exam with no practice shows only what is true (tester N2, 2026-12-07): no progress chart,
    // no "practice" anywhere in its workspace offer.
    if (greReady) check(ws.chartParent === "ehChartSlot" && /GRE General Test/.test(ws.chartTitle) && /estimate here/.test(ws.empty || "") &&
      JSON.stringify(ws.legend) === JSON.stringify(["Verbal Reasoning", "Quantitative Reasoning"]), "workspace: the pack's own chart (its series, empty until a set is finished)", ws);
    else check(ws.chartParent === "ehChartSlot" && !ws.chartShown && !ws.practiseText, "GRE without practice: no progress chart and no practice claim in its workspace", ws);
    check(ws.tiles.length >= 3 && ws.tiles.length <= 5 && ws.tiles.includes("Duration") && ws.tiles.includes("Questions") && ws.rows === 5 && ws.moreOpen === false,
      "pattern: 3 to 5 key-fact tiles; the 5 sections folded under \"See the full pattern\"", ws);
    check(ws.subjects.length === 2 && ws.subjects.every(x => !x.open && x.top) && ws.subjects[0].count === "3 chapters" && ws.subjects[1].count === "4 chapters" && ws.chapters === 7,
      "syllabus: one folded row per subject with its chapter count and most weighted chapters (7 chapters inside)", ws.subjects);
    // Synced: the mock server gets xp.pf.enrol; the data export has it on both sides.
    const sync = await page.evaluate(async () => {
      await self.SATPREP_ACCOUNT.engine.syncNow();
      const x = await self.SATPREP_ACCOUNT.backend.exportMyData();
      const row = (x.server_progress || []).find(r => r.key === "xp.pf.enrol");
      return { server: row && row.value, strategy: STORAGE_KEYS.strategyFor("xp.pf.enrol") };
    });
    check(sync.server && sync.server.activeExam === "gre" && sync.strategy === "lww", "sync: xp.pf.enrol (activeExam gre) reaches the server and is in the data export", sync);
    // Reload at the root: the stored exam opens straight away.
    await page.reload({ waitUntil: "networkidle0" });
    await waitScreen(page, "examHome");
    check((await page.evaluate(() => self.EXAM_ROUTE)).source === "profile", "returning visitor at /: goes straight to the stored workspace (source profile)");
    // "Choose another exam" goes back to the picker; picking SAT opens SAT's first-run screen.
    await L.clickVisible(page, "[data-eh-pick], #ehPick");
    await waitScreen(page, "examPicker");
    await page.click('.exam-option[data-exam="sat"]');
    await waitScreen(page, "onboarding");
    const back = await page.evaluate(() => ({ ws: document.body.dataset.workspace || null, chart: document.getElementById("progressChart").parentElement.className, title: document.getElementById("chartTitle").textContent, empty: document.getElementById("chartEmpty").innerHTML }));
    check(back.ws === null && back.chart === "dash-main" && /PSAT\/NMSQT & PSAT 10/.test(back.title) && !/8\/9/.test(back.title) && /data-empty-start/.test(back.empty), "picking SAT: SAT's goal screen; the chart is back on the SAT dashboard as it was", back);
    check((await enrol(page)).activeExam === "sat", "picking SAT: activeExam sat");
    check(log.errors.length === 0 && log.failed.length === 0, "picker and workspace: no page errors or failed requests", { e: log.errors, f: log.failed });
    await ctx.close();
  }

  // 3. An existing SAT user (scores, no activeExam) at the root lands in SAT; nothing is written.
  {
    const { ctx, page } = await fresh();
    await page.goto(BASE + "/", { waitUntil: "networkidle0" });
    await waitScreen(page, "examPicker");
    check((await enrol(page)) === null, "visiting / writes no active exam");
    await page.evaluate(() => {
      localStorage.setItem("sat-prep-scores", JSON.stringify({ "2026-11-14": { irt: { rw: [0.5], math: [0.55] } } }));
      localStorage.setItem("sat-prep-profile", JSON.stringify({ test: "psat89", onboarded: true, grade: 9 }));
    });
    await page.goto(BASE + "/", { waitUntil: "networkidle0" });
    await waitScreen(page, "landing");
    const r = await page.evaluate(() => ({ route: self.EXAM_ROUTE, path: location.pathname, ws: document.body.dataset.workspace || null, scores: localStorage.getItem("sat-prep-scores") }));
    check(r.route.exam === "sat" && r.route.source === "sat-user" && r.path === "/" && r.ws === null && /0\.55/.test(r.scores), "existing SAT user at /: the SAT dashboard, progress intact, address stays /", r);
    check((await enrol(page)) === null, "existing SAT user: no active exam written on the way");
    const site = await page.evaluate(() => SATPREP_BACKEND.siteUrl());
    check(site === BASE + "/", "backend siteUrl() is the site root", site);
    await page.goto(BASE + "/jee-main/", { waitUntil: "networkidle0" });
    await waitScreen(page, "examHome");
    check((await enrol(page)) === null, "visiting /jee-main/ shows JEE Main and writes nothing");
    await ctx.close();
  }

  // 4. The switcher: off by default, on with the flag; on an exam path the address follows.
  {
    const { ctx, page } = await fresh({ hook: { exam: "sat" } });
    await page.goto(BASE + "/", { waitUntil: "networkidle0" });
    await waitScreen(page, "onboarding");
    await page.click("#onboardSkip");
    await waitScreen(page, "landing");
    await L.clickVisible(page, "#settingsBtn, #appNav [data-nav=settings]");
    check(await page.evaluate(() => document.getElementById("settingsExam").hidden), "switcher: hidden by default (FEATURES.examSwitcher off outside demo)");
    await ctx.close();
  }
  {
    const { ctx, page, log } = await fresh({ hook: { features: { examSwitcher: true } } });
    await page.goto(BASE + "/neet/", { waitUntil: "networkidle0" });
    await waitScreen(page, "examHome");
    await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]");
    await page.waitForFunction(() => document.getElementById("settingsDialog").open);
    const s1 = await page.evaluate(() => ({
      shown: !document.getElementById("settingsExam").hidden, value: document.getElementById("examSwitch").value,
      options: [...document.getElementById("examSwitch").options].map(o => o.textContent), values: [...document.getElementById("examSwitch").options].map(o => o.value),
      goalHidden: getComputedStyle(document.querySelector("#settingsForm .goal-form")).display === "none",
      helpHidden: getComputedStyle(document.getElementById("settingsHelp")).display === "none",
      disabled: document.getElementById("examSwitchGo").disabled,
      account: !document.getElementById("accountSettings").hidden,
    }));
    check(s1.shown && s1.value === "neet" && s1.options.length === 7 + MSSE.filter(hasManifest).length && s1.values.filter(v => MSSE.includes(v)).every(hasManifest) && s1.options[s1.values.indexOf("sat")] === "PSAT™ and SAT® practice" && s1.options.every(o => !/coming soon/.test(o)) && s1.disabled,
      "switcher (flag on): in Settings, lists every exam (a scholarship exam once its practice is open), the current one selected", s1);
    check(s1.goalHidden && s1.helpHidden && s1.account, "switcher: a non-SAT workspace's Settings hides SAT's goal fields and the tour links, keeps the account", s1);
    await shot(page, "switcher-1280");
    await page.select("#examSwitch", "sat");
    await page.click("#examSwitchGo");
    await waitScreen(page, "onboarding");
    const s2 = await page.evaluate(() => ({ path: location.pathname, open: document.getElementById("settingsDialog").open }));
    check(s2.path === "/" && !s2.open, "switch on an exam path to SAT: /neet/ -> / (SAT has no path), Settings closed, SAT opens", s2);
    check((await enrol(page)).activeExam === "sat", "switch: activeExam sat");
    await page.click("#onboardSkip");
    await waitScreen(page, "landing");
    await L.clickVisible(page, "#settingsBtn, #appNav [data-nav=settings]");
    const s3 = await page.evaluate(() => ({ shown: !document.getElementById("settingsExam").hidden, value: document.getElementById("examSwitch").value,
      goal: getComputedStyle(document.querySelector("#settingsForm .goal-form")).display !== "none" }));
    check(s3.shown && s3.value === "sat" && s3.goal, "switcher in SAT's Settings: current SAT, goal fields shown", s3);
    await page.select("#examSwitch", "gre");
    await page.click("#examSwitchGo");
    await waitScreen(page, "examHome");
    await page.waitForFunction(() => document.getElementById("ehSyllabusBody").children.length > 0);
    check(await page.evaluate(() => location.pathname === "/" && document.body.dataset.workspace === "gre" && document.activeElement.id === "ehTitle"),
      "switch SAT -> GRE: still /, GRE's workspace, focus on its heading");
    await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]");
    await page.select("#examSwitch", "jee-adv");
    await page.click("#examSwitchGo");
    await waitScreen(page, "examHome");
    await page.waitForFunction(() => document.getElementById("ehSyllabusBody").children.length > 0);
    check(await page.evaluate(() => location.pathname === "/" && document.body.dataset.workspace === "jee-adv"), "switch GRE -> JEE Advanced at the root: the address stays /");
    await page.goto(BASE + "/neet/", { waitUntil: "networkidle0" });
    await waitScreen(page, "examHome");
    await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]");
    await page.select("#examSwitch", "sat");
    await page.click("#examSwitchGo");
    await waitScreen(page, "landing");
    await page.goBack();
    await waitScreen(page, "examHome");
    check(await page.evaluate(() => location.pathname === "/neet/" && document.body.dataset.workspace === "neet"), "Back from SAT at / to /neet/: NEET's workspace again");
    await page.goForward();
    await waitScreen(page, "landing");
    check(await page.evaluate(() => location.pathname === "/" && !document.body.dataset.workspace && document.getElementById("progressChart").parentElement.className === "dash-main"), "Forward to /: the SAT dashboard (the history entry remembers SAT)");
    check(log.errors.length === 0, "switcher: no page errors", log.errors);
    await ctx.close();
  }

  // 5. Coming-soon workspaces of every new pack, and overflow at four widths.
  const widths = [360, 390, 1280, 1920];
  for (const id of NEW_PACKS) {
    const { ctx, page, log } = await fresh({ viewport: { width: 1280, height: 900 } });
    if (PATH_PACKS.includes(id)) await page.goto(BASE + "/" + id + "/", { waitUntil: "networkidle0" });
    else {
      await page.goto(BASE + "/", { waitUntil: "networkidle0" });
      await page.evaluate((x) => localStorage.setItem("xp.pf.enrol", JSON.stringify({ activeExam: x })), id);
      await page.reload({ waitUntil: "networkidle0" });
    }
    await waitScreen(page, "examHome");
    await page.waitForFunction(() => document.getElementById("ehSyllabusBody").children.length > 0, { timeout: 15000 });
    const c = await page.evaluate(() => ({
      source: document.querySelector("#ehPatternBody .eh-source") ? document.querySelector("#ehPatternBody .eh-source").textContent : "",
      links: [...document.querySelectorAll("#ehPatternBody .eh-source a")].map(a => ({ href: a.getAttribute("href"), rel: a.getAttribute("rel"), target: a.getAttribute("target"), text: a.textContent })),
      tiles: Object.fromEntries([...document.querySelectorAll(".eh-tile")].map(t => [t.querySelector("dt").textContent, t.querySelector("dd").textContent])),
      note: (document.querySelector(".eh-pattern-note") || {}).textContent || "",
      marking: [...document.querySelectorAll(".eh-table tbody td:nth-of-type(3)")].map(td => td.textContent),
      tops: [...document.querySelectorAll(".eh-subj-top")].map(x => x.textContent),
      weights: [...document.querySelectorAll(".eh-weight")].map(x => x.textContent),
      sylNote: document.getElementById("ehSyllabusNote").textContent,
      title: document.getElementById("ehTitle").textContent,
      all: document.getElementById("examHome").textContent,
    }));
    // F5: every workspace cites its source (an https link, noopener, new tab) and the date checked.
    check(c.links.length >= 1 && c.links.every(l => /^https:\/\//.test(l.href) && l.rel === "noopener noreferrer" && l.target === "_blank") && /checked 20\d\d-\d\d-\d\d/.test(c.source) && /by /.test(c.source),
      `${id}: F5: the pattern cites an official source (https, noopener noreferrer), its conducting body and the date checked`, c.source);
    // F2: no "Most weight"; shares say what they count.
    check(!/Most weight/.test(c.all) && c.tops.length > 0 && c.sylNote.length > 0, `${id}: F2: no "Most weight"; the syllabus says what its shares count`, { tops: c.tops, note: c.sylNote });
    if (id !== "gre" && id !== "upsc-pre" && id !== "mpsc-pre") check(c.tops.some(t => /^Largest share of the syllabus: /.test(t)) && /% = the chapter's share of the official syllabus topics \(our count\), not how many questions it gets in the paper/.test(c.sylNote),
      `${id}: F2: "Largest share of the syllabus" with the note on what % means`, { tops: c.tops, note: c.sylNote });
    if (id === "gre") check(c.weights.includes("even split") && c.weights.some(x => /official/.test(x)) && !c.weights.some(x => /^\d+%$/.test(x)) && /Even split/.test(c.sylNote),
      "gre: F2: GRE's even splits are labelled \"even split\" (our assumption); Reading Comprehension's half is marked official", { weights: c.weights, note: c.sylNote });
    // UPSC (owner decision 2026-11-21): both papers' shares are counted from the 2016-2025 past papers (method ...-pyq-count-2016-2025), never "official".
    if (id === "upsc-pre") check(c.tops.length === 2 && c.tops.every(t => /^Most questions in the 2016 to 2025 papers: /.test(t)) && /% = the chapter's share of the questions in the 2016 to 2025 papers \(our count of the past papers on this site/.test(c.sylNote) && !/official/i.test(c.weights.join(" ")),
      "upsc-pre: F2: shares are labelled as question counts from the 2016 to 2025 papers (our count, not official)", { tops: c.tops, note: c.sylNote });
    // Re-check R1: MPSC Paper II's shares are UPSC's 2026 CSAT counts, scaled, not syllabus shares.
    // MPSC (pyq-release): shares counted from MPSC's own 2017-2026 papers (method mpsc-pyq-count-2017-2026), never "official".
    if (id === "mpsc-pre") check(c.tops.length >= 2 && c.tops.every(t => /^Most questions in the 2017 to 2026 papers: /.test(t)) && /% = the chapter's share of the questions in the 2017 to 2026 papers \(our count of the past papers on this site\)/.test(c.sylNote) && !/official/i.test(c.weights.join(" ")),
      "mpsc-pre: F2: shares are labelled as question counts from MPSC's 2017 to 2026 papers (our count, not official)", { tops: c.tops, note: c.sylNote });
    // F3: the pattern's year.
    if (id === "jee-adv") check(/^JEE Advanced 2026 pattern · /.test(c.source) && /Paper 1/.test(c.links[0].text) && /changes every year/.test(c.note),
      "jee-adv: F3: the 2026 pattern is named, cited to the 2026 Paper 1 instructions first, and noted to change every year", { source: c.source, link: c.links[0], note: c.note });
    if (id === "upsc-pre") check(/^2026 pattern/.test(c.source), "upsc-pre: F3: the default pattern shows as the 2026 pattern", c.source);
    // F4.
    if (id === "mpsc-pre") check(c.title === "MPSC Gazetted Civil Services Combined Preliminary Examination" && c.tiles.Marks === "200 counted + 200 qualifying" && /−0\.625/.test(c.tiles["Negative marks"]) && /−0\.625 wrong/.test(c.marking.join("|")),
      "mpsc-pre: F4: the official name, 200 counted + 200 qualifying, and −0.625", { title: c.title, tiles: c.tiles });
    if (id === "upsc-pre") check(c.tiles.Marks === "200 counted + 200 qualifying" && /CSAT, qualifying/.test(c.all), "upsc-pre: F4: 200 counted + 200 qualifying; CSAT named as qualifying", c.tiles);
    if (id === "gre") check(c.tiles.Marks === "Scaled 130–170 per measure" && c.marking.some(x => /scaled score \(130–170 per measure\)/.test(x)) && !c.marking.some(x => /\+1 correct/.test(x)),
      "gre: F4: GRE shows scaled scores 130-170, not +1 per question", { tiles: c.tiles, marking: c.marking });
    if (id === "neet") check(/2027: computer-based test announced \(not yet in an official notice\)/.test(c.note), "neet: F4: the announced 2027 move to a computer-based test is noted", c.note);
    // F10: the GRE pack notice carries its mark.
    if (id === "gre") check(c.all.includes("GRE® is a registered trademark of ETS. This product is not endorsed or approved by ETS."), "gre: F10: the pack notice reads \"GRE® is a registered trademark of ETS…\"");
    // F6: a coming-soon exam draws no sample chart, even in demo mode. (An exam
    // with practice, E2.5, shows the labelled demo sample as SAT does; the
    // render is then put back as it was, so the checks below see the real page.)
    if (!(await page.evaluate(() => document.getElementById("ehSoon").hidden && !document.getElementById("ehPractice").hidden))) {
      const sample = await page.evaluate((pid) => {
        const B = self.SATPREP_BACKEND, was = B.isDemo;
        B.isDemo = () => true;
        try { renderProgressChart(EXAM_PACKS.get(pid)); } finally { B.isDemo = was; }
        return { svg: document.getElementById("progressSvg").innerHTML, empty: !document.getElementById("chartEmpty").hidden };
      }, id);
      check(!/Sample data/.test(sample.svg) && sample.empty, `${id}: F6: no sample chart for an exam without practice, even in demo mode`);
    }
    const w = await page.evaluate(() => ({
      soon: document.getElementById("ehSoonTitle").textContent, rows: document.querySelectorAll(".eh-table tbody tr").length,
      chapters: document.querySelectorAll(".eh-chapter").length,
      // The pack's notice is the footer's one line (landing release, 2026-11-29: it isn't repeated under the syllabus).
      notice: document.querySelector("#examHome [data-tm-line]").textContent, repeated: document.getElementById("ehNotice").textContent,
      title: document.title, chart: document.getElementById("progressChart").parentElement.id,
      ready: document.getElementById("ehSoon").hidden && !document.getElementById("ehPractice").hidden,
    }));
    // A scholarship exam's footer has no line at all (owner, 2026-12-08 20:30: the disclaimer removed).
    const noticeOk = MSSE.includes(id) ? w.notice === "" : /not affiliated|not endorsed/.test(w.notice) && (w.notice.match(/not affiliated/g) || []).length <= 1;
    check((w.ready === fs.existsSync(path.join(ROOT, "packs", id, "manifest.json"))) && (w.ready || /^.+: the exam pattern and syllabus\.$/.test(w.soon)) && w.rows > 0 && w.chapters > 0 && noticeOk && w.repeated === "" && titleOk(w.title) && w.chart === "ehChartSlot",
      `${id}: practice (approved content) or the pattern-and-syllabus heading, pattern table, syllabus, the pack's non-affiliation notice once in the footer (a scholarship exam: none), its chart; the title names no exam`, w);
    // Heights of the collapsed workspace (coordinator target: about 1.5 screens
    // at 390x844, about 1 screen at 1280x800). "content" ends with the pack's
    // notice; "page" adds the site-wide trademark footer under it.
    const heights = {};
    for (const [vw, vh] of [[390, 844], [1280, 800]]) {
      await page.setViewport({ width: vw, height: vh });
      await L.sleep(200);
      heights[vw] = await page.evaluate((vh) => {
        const content = document.querySelector("#examHome .eh").getBoundingClientRect().bottom + scrollY;
        return { content: +(content / vh).toFixed(2), page: +(document.documentElement.scrollHeight / vh).toFixed(2) };
      }, vh);
      if (id === "jee-adv" || id === "upsc-pre" || id === "gre") await shot(page, id + "-" + vw + "-collapsed");
    }
    info(`${id} heights (screens): 390x844 content ${heights[390].content}, page ${heights[390].page}; 1280x800 content ${heights[1280].content}, page ${heights[1280].page}`);
    if (!w.ready) check(heights[390].content <= 1.5 && heights[1280].content <= 1.0, `${id}: the collapsed workspace fits in 1.5 screens at 390 and 1 screen at 1280`, heights);
    const over = [];
    for (const open of [false, true]) {
      await page.evaluate((o) => { for (const d of document.querySelectorAll("#examHome details")) d.open = o; }, open);
      for (const width of widths) {
        await page.setViewport({ width, height: 900 });
        await L.sleep(150);
        const o = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth - innerWidth, wide: [...document.querySelectorAll("#examHome *")].filter(e => e.getClientRects().length && e.getBoundingClientRect().right > innerWidth + 1 && !e.closest(".eh-table-wrap") && !e.closest(".sr-only")).length }));
        if (o.doc > 0 || o.wide > 0) over.push({ width, open, ...o });
        if (open && (id === "jee-adv" || id === "upsc-pre") && (width === 390 || width === 1280)) await shot(page, id + "-" + width + "-expanded");
      }
    }
    check(over.length === 0, `${id}: no horizontal overflow at ${widths.join(", ")}, collapsed and with every detail open`, over);
    check(log.errors.length === 0 && log.failed.length === 0, `${id}: no page errors or failed requests`, { e: log.errors, f: log.failed });
    await ctx.close();
  }
  {
    const { ctx, page } = await fresh({ hook: { features: { examSwitcher: true } } });
    await page.goto(BASE + "/", { waitUntil: "networkidle0" });
    await waitScreen(page, "examPicker");
    const over = [];
    for (const width of widths) {
      await page.setViewport({ width, height: 900 });
      await L.sleep(150);
      const o = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      const opts = await page.evaluate(() => [...document.querySelectorAll(".exam-option")].every(b => b.getBoundingClientRect().right <= innerWidth && b.getBoundingClientRect().height >= 44));
      if (o > 0 || !opts) over.push({ width, o, opts });
      await shot(page, "picker-" + width);
    }
    await page.setViewport({ width: 360, height: 800 });
    await L.clickVisible(page, "#examPicker [data-open-settings], #appNav [data-nav=settings]");
    await page.waitForFunction(() => document.getElementById("settingsDialog").open);
    const so = await page.evaluate(() => { const d = document.getElementById("settingsDialog"); return d.scrollWidth - d.clientWidth; });
    if (so > 0) over.push({ settings360: so });
    await shot(page, "settings-picker-360");
    check(over.length === 0, "picker and its Settings (switcher on): no horizontal overflow at 360, 390, 1280, 1920; options at least 44px tall", over);
    await ctx.close();
  }

  // F6 (SAT): the demo sample chart's screen-reader text says it is a sample.
  {
    const { ctx, page } = await fresh({ hook: { exam: "sat" } });
    await page.goto(BASE + "/", { waitUntil: "networkidle0" });
    await waitScreen(page, "onboarding");
    const r = await page.evaluate(() => {
      const B = self.SATPREP_BACKEND, was = B.isDemo;
      B.isDemo = () => true;
      try { renderProgressChart(); } finally { B.isDemo = was; }
      return { desc: document.getElementById("chartDesc").textContent, caption: (document.querySelector("#chartTable caption") || {}).textContent || "", svg: document.getElementById("progressSvg").innerHTML };
    });
    check(/Sample data: finish a set/.test(r.svg) && /^Sample data, not your scores\. /.test(r.desc) && /^Sample data, not your scores: daily progress/.test(r.caption),
      "F6: SAT's demo sample chart says \"Sample data, not your scores\" to screen readers (description and table caption)", r.desc.slice(0, 80));
    await ctx.close();
  }

  // Item 0 (release test, possible data loss): a REAL SAT profile, captured by
  // playing sets and a full practice test on origin/phase-4c, survives a visit
  // to /, to the SAT workspace through the stored exam, to the picker and to
  // the switcher byte for byte. The only change allowed is xp.pf.enrol, the
  // deliberate write when an exam is picked.
  {
    const PROFILE = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "sat-profile-real.json"), "utf8"));
    const dump = (page) => page.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^(sat-prep-|xp\.)/.test(k)) o[k] = localStorage.getItem(k); } return o; });
    const diffs = (after) => [...new Set([...Object.keys(PROFILE), ...Object.keys(after)])].filter(k => k !== "xp.pf.enrol" && PROFILE[k] !== after[k]);
    const flows = {
      "/ (an existing SAT user)": async (page) => { await page.goto(BASE + "/", { waitUntil: "networkidle0" }); await waitScreen(page, "landing"); },
      "the SAT workspace through the stored exam": async (page) => {
        await page.evaluate(() => localStorage.setItem("xp.pf.enrol", JSON.stringify({ activeExam: "sat" })));
        await page.goto(BASE + "/", { waitUntil: "networkidle0" }); await waitScreen(page, "landing");
      },
      "the picker (from a coming-soon workspace) then SAT": async (page) => {
        await page.goto(BASE + "/jee-main/", { waitUntil: "networkidle0" }); await waitScreen(page, "examHome");
        await page.waitForFunction(() => document.querySelector("#ehPractice [data-eh-pick], #ehSoon:not([hidden]) #ehPick"), { timeout: 15000 });
        await L.clickVisible(page, "[data-eh-pick], #ehPick"); await waitScreen(page, "examPicker");
        await page.click('.exam-option[data-exam="sat"]'); await waitScreen(page, "landing");
      },
      "the switcher: SAT -> GRE -> SAT": async (page) => {
        await page.goto(BASE + "/", { waitUntil: "networkidle0" }); await waitScreen(page, "landing");
        await L.clickVisible(page, "#settingsBtn, #appNav [data-nav=settings]"); await page.select("#examSwitch", "gre"); await page.click("#examSwitchGo");
        await waitScreen(page, "examHome");
        await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]"); await page.select("#examSwitch", "sat"); await page.click("#examSwitchGo");
        await waitScreen(page, "landing");
      },
    };
    // The page's clock runs on the profile's own day (its plan, daily and study
    // entries are dated 2026-11-15): on a later day the app rightly starts a new
    // daily plan, which isn't what this test is about.
    const captureDay = JSON.parse(PROFILE["sat-prep-plan"]).day;
    for (const [name, run] of Object.entries(flows)) {
      const { ctx, page, log } = await fresh({ hook: { features: { examSwitcher: true } } });
      await page.evaluateOnNewDocument((day) => {
        const Real = Date, start = Real.now(), base = new Real(day + "T15:00:00").getTime();
        const now = () => base + (Real.now() - start);
        class Pinned extends Real { constructor(...a) { if (a.length) super(...a); else super(now()); } static now() { return now(); } }
        window.Date = Pinned;
      }, captureDay);
      await page.goto(BASE + "/manifest.webmanifest");
      await page.evaluate((p) => { localStorage.clear(); for (const [k, v] of Object.entries(p)) localStorage.setItem(k, v); }, PROFILE);
      await run(page);
      await L.sleep(4000); // past the 1.5 s ID-migration check and a sync
      await page.reload({ waitUntil: "networkidle0" });
      await L.sleep(2500);
      const after = await dump(page);
      const d = diffs(after);
      const enrolNow = after["xp.pf.enrol"] ? JSON.parse(after["xp.pf.enrol"]).activeExam : null;
      check(d.length === 0 && (enrolNow === null || enrolNow === "sat"), `real SAT profile: ${name} leaves every key byte for byte (only a deliberate activeExam "sat")`, { changed: d, enrol: after["xp.pf.enrol"] });
      check(log.errors.length === 0, `real SAT profile: ${name}: no page errors`, log.errors);
      await ctx.close();
    }
  }

  await browser.close();
  srv.server.close();
  info("screenshots:\n    " + shots.join("\n    "));
}

(async () => {
  console.log("exam-routing-test");
  nodeChecks();
  if (!NODE_ONLY) await browserChecks();
  process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); L.summary(); process.exit(1); });
