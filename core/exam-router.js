/*
 * Exam routing (platform E1.8): which exam's workspace a visit opens.
 *
 * One origin (owner, 2026-11-15; no subdomains). Exams whose name may appear
 * in a web address get a path, the pack id:
 *   /jee-main/  /jee-adv/  /neet/  /upsc-pre/  /mpsc-pre/
 * The SAT and GRE workspaces have no path (compliance F1, 2026-11-15: the
 * College Board bars its marks in "web site addresses", and ETS's marks are
 * adjectives only): they open at the root, chosen by the stored active exam,
 * exactly as SAT did before E1.8. NO_PATH lists them; no route, redirect or
 * header in render.yaml names them, and tests/exam-routing-test.js and
 * tests/phase4c-unit-test.js check that no address holds sat, gre or nmsqt.
 * Short aliases lead to the canonical path (a static meta-refresh page on the
 * server, redirects/<alias>/index.html; replaceCanonical() below in the page):
 *   /jee -> /jee-main/   /upsc -> /upsc-pre/   /mpsc -> /mpsc-pre/
 * The canonical form ends in "/": each exam path is a real directory whose
 * index.html the build copies from the root's (render.yaml), so the host
 * serves /neet/ and redirects /neet to it; no server rewrite or redirect rule
 * is involved (they didn't apply on Render, 2026-11-16). Languages come later
 * as a prefix, /hi/neet/ and /mr/mpsc-pre/ (and /hi/ for the root): parse()
 * already reads it (LANGS), but each needs its built directory too.
 * index.html has <base href="/">, so every relative URL on the page still
 * resolves from the site root.
 *
 * Which packs are offered (compliance F9): status "live", "beta" or "soon"
 * (coming soon: pattern and syllabus, no practice yet). A "hidden" pack, the
 * default for a new pack.json, is on no picker or switcher, has no path, and
 * a stored active exam naming it is ignored.
 *
 * A paused pack (registry paused: true, from pack.json "paused"; owner,
 * 2026-12-06: the civil-services exams, UPSC and MPSC; owner, 2026-12-08:
 * every exam that isn't a scholarship exam, so SAT, JEE Main, JEE Advanced,
 * NEET-UG and GRE too) is offered nowhere either: not in catalog(), so no
 * picker card, search hit, popular link or switcher entry. Its path and
 * aliases still parse (parse().paused), and resolve() returns
 * { exam: null, paused: id } for them: core/workspace.js shows the paused
 * message there, with the way to the home page. A stored active exam naming
 * it is passed over like a hidden one (the root opens the home page, never a
 * paused message: 2026-12-08). Nothing stored is changed. Deleting
 * "paused": true from the pack.json (then node tools/build-packs.js) brings
 * the exam back everywhere. (SAT and GRE have no path, so no paused address.)
 *
 * Which exam opens (resolve()):
 *   1. the path names one (/neet/...)                         source "path"
 *      (a paused exam's path: { exam: null, paused }            "paused")
 *   2. else the stored active exam (STORAGE_KEYS.readActiveExam: the
 *      activeExam field of xp.pf.enrol, synced with the account), when it
 *      is offered (a paused or hidden one is passed over)      "profile"
 *   3. else someone with SAT progress from before E1.8 (scores, mistakes,
 *      seen questions, a finished goal screen, practice tests): SAT, while
 *      SAT is offered (paused since 2026-12-08: never)          "sat-user"
 *   4. else nothing: the root shows the home page (the picker)  "picker"
 * Visiting a path never writes anything; only picking an exam (the picker or
 * the switcher in Settings) sets activeExam. A page at the root stays at the
 * root (a local server without rewrites, python3 -m http.server, keeps
 * working); a page on an exam path moves to the new exam's path when the
 * student switches, or to the root for SAT and GRE.
 *
 *   EXAM_ROUTER.catalog()           every offered pack (EXAM_CATALOG, packs/registry.js,
 *                                   without hidden ones, or a featured one before its practice opens)
 *   EXAM_ROUTER.entry(id)           its catalogue entry, or null (hidden, paused or unknown)
 *   EXAM_ROUTER.paused(id)          whether it is a paused exam
 *   EXAM_ROUTER.parse(pathname)     { lang, exam, paused, alias, rest, root }
 *   EXAM_ROUTER.pathFor(id, lang)   "/neet/" (or "/hi/neet/"); "/" for SAT and GRE
 *   EXAM_ROUTER.hasPath(id)         whether the exam has its own path
 *   EXAM_ROUTER.resolve(opts)       { exam, source, paused? } (opts: pathname, storage, satUser, hookExam)
 *   EXAM_ROUTER.activeExam(storage) / setActiveExam(storage, id)
 *   EXAM_ROUTER.loadPack(id)        Promise of the registered pack (loads its pack.js once)
 *   EXAM_ROUTER.loadMath()          Promise of MATH_RENDER with KaTeX loaded (non-SAT workspaces only)
 *   EXAM_ROUTER.features()          { examSwitcher, firstVisit, minorAccounts }: FEATURES, see below
 *   EXAM_ROUTER.replaceCanonical()  an alias path in the address bar -> the canonical one
 */
(function (root) {
  "use strict";

  const ALIASES = Object.freeze({ jee: "jee-main", upsc: "upsc-pre", mpsc: "mpsc-pre" });
  // Language prefixes reserved for later (Phase 5): /hi/..., /mr/...
  const LANGS = Object.freeze(["hi", "mr"]);
  // Exams with no path of their own: open at the root (compliance F1).
  const NO_PATH = Object.freeze(["sat", "gre"]);
  const OFFERED = Object.freeze(["live", "beta", "soon"]);

  // A featured exam (the scholarship exams) is offered only once its practice is open: until then it
  // is like a hidden one (no card, no path, a stored choice ignored), so nobody meets a "coming soon" page.
  const listed = () => (Array.isArray(root.EXAM_CATALOG) ? root.EXAM_CATALOG : []).filter(e => e && OFFERED.includes(e.status) && !(e.featured && e.practice !== "ready"));
  // Tests only (SATPREP_TEST_HOOK.paused === false): the paused exams as offered,
  // so the suites of their archived pages (the landing, question links) keep
  // running against the code that comes back when the pause ends.
  const unpaused = () => !!(root.SATPREP_TEST_HOOK && typeof root.SATPREP_TEST_HOOK === "object" && root.SATPREP_TEST_HOOK.paused === false);
  function catalog() { return listed().filter(e => e.paused !== true || unpaused()); }
  function paused(id) { return !unpaused() && listed().some(e => e.id === id && e.paused === true); }
  function entry(id) { return catalog().find(e => e.id === id) || null; }
  function hasPath(id) { return !!entry(id) && !NO_PATH.includes(id); }

  // /hi/jee/anything -> { lang: "hi", exam: "jee-main", alias: "jee", rest: "anything", root: false }.
  // root: no exam segment (/, /index.html, /hi/); an unknown first segment
  // (including sat and gre, which have no path) is neither an exam nor the root.
  // A paused exam's path (or alias) gives paused: its id, and exam null.
  function parse(pathname) {
    const segs = String(pathname || "/").split("/").filter(Boolean);
    let lang = null;
    if (segs.length && LANGS.includes(segs[0])) lang = segs.shift();
    const first = segs[0] || "";
    const out = { lang, exam: null, paused: null, alias: null, rest: segs.slice(1).join("/"), root: false };
    if (!first || first === "index.html") { out.root = true; out.rest = ""; return out; }
    const alias = Object.prototype.hasOwnProperty.call(ALIASES, first) ? ALIASES[first] : null;
    if (hasPath(first)) out.exam = first;
    else if (alias && hasPath(alias)) { out.exam = alias; out.alias = first; }
    else if (paused(first) && !NO_PATH.includes(first)) out.paused = first;
    else if (alias && paused(alias) && !NO_PATH.includes(alias)) { out.paused = alias; out.alias = first; }
    return out;
  }

  function pathFor(id, lang) { return (lang ? "/" + lang : "") + "/" + (hasPath(id) ? id + "/" : ""); }

  const keys = () => root.STORAGE_KEYS || null;
  function activeExam(storage) {
    const K = keys();
    if (!K || !storage) return null;
    const id = K.readActiveExam(storage);
    return id && entry(id) ? id : null;
  }
  function setActiveExam(storage, id) {
    const K = keys();
    if (!entry(id)) throw new Error("no exam " + id);
    return !!K && K.writeActiveExam(storage, id);
  }

  function resolve(opts) {
    const o = opts || {};
    const p = parse(o.pathname !== undefined ? o.pathname : root.location && root.location.pathname);
    if (p.exam) return { exam: p.exam, source: "path", lang: p.lang };
    if (p.paused) return { exam: null, paused: p.paused, source: "paused", lang: p.lang };
    // A stored choice of a paused (or hidden) exam is passed over, never routed to: the root
    // opens the home page (owner, 2026-12-08: a browser with old SAT history or a stored SAT,
    // JEE or NEET choice saw that exam at the root). The choice itself stays stored.
    const stored = activeExam(o.storage);
    if (stored) return { exam: stored, source: "profile", lang: p.lang };
    // SAT for an SAT user from before E1.8 only while SAT is offered (it is paused: never).
    if (o.satUser && entry("sat")) return { exam: "sat", source: "sat-user", lang: p.lang };
    // Automated suites written for SAT (SATPREP_TEST_HOOK.exam, see tests/lib.js):
    // what a root visit opens when nothing is stored. Writes nothing; real
    // visitors never have a test hook.
    if (o.hookExam && entry(o.hookExam)) return { exam: o.hookExam, source: "hook", lang: p.lang };
    return { exam: null, source: "picker", lang: p.lang };
  }

  // A pack's pack.js, loaded once (the SAT pack is already on the page).
  const loads = {};
  function loadPack(id) {
    const P = root.EXAM_PACKS;
    if (P && P.get(id)) return Promise.resolve(P.get(id));
    const e = entry(id);
    if (!e) return Promise.reject(new Error("no exam " + id));
    if (!loads[id]) {
      loads[id] = new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = e.script;
        s.onload = () => (P && P.get(id) ? resolve(P.get(id)) : reject(new Error(e.script + " registered no pack " + id)));
        s.onerror = () => reject(new Error("Couldn't load " + e.script));
        document.body.appendChild(s);
      }).catch(err => { delete loads[id]; throw err; });
    }
    return loads[id];
  }

  // Maths and chemistry notation for platform packs (core/math-render.js, then
  // KaTeX and mhchem from vendor/, with their integrity hashes): loaded only
  // when a non-SAT workspace opens, so SAT's page loads exactly as before.
  // core/qtypes.js renders platform text through MATH_RENDER once it is here.
  const MATH_SRC = "core/math-render.js?v=1";
  let mathLoad = null;
  function loadMath() {
    if (root.MATH_RENDER && root.katex) return Promise.resolve(root.MATH_RENDER);
    if (!mathLoad) {
      mathLoad = new Promise((resolve, reject) => {
        if (root.MATH_RENDER) { resolve(); return; }
        const s = document.createElement("script");
        s.src = MATH_SRC;
        s.onload = () => resolve();
        s.onerror = () => reject(new Error("Couldn't load " + MATH_SRC));
        document.body.appendChild(s);
      }).then(() => root.MATH_RENDER.load()).then(() => root.MATH_RENDER)
        .catch(err => { mathLoad = null; throw err; });
    }
    return mathLoad;
  }

  // Feature flags: config.js FEATURES, which a test may override through
  // SATPREP_TEST_HOOK.features. examSwitcher (the exam section in Settings,
  // with "My exams") and firstVisit (P2: exam search before sign-in, guest
  // questions, family sign-up; account.js reads the same flag): true or false
  // as set, else on only in a demo deployment. minorAccounts (accounts for
  // under-18s: parents, child profiles, parental consent; backend.js
  // minorAccounts() and account.js read the same flag): true or false as set,
  // else off (adults first, ops/launch-adults-first.md).
  function features() {
    const cfg = (root.SATPREP_CONFIG && root.SATPREP_CONFIG.FEATURES) || {};
    const hook = (root.SATPREP_TEST_HOOK && root.SATPREP_TEST_HOOK.features) || {};
    const B = root.SATPREP_BACKEND;
    const demo = !!(B && B.isDemo && B.isDemo());
    const pick = (k, dflt) => (typeof hook[k] === "boolean" ? hook[k] : typeof cfg[k] === "boolean" ? cfg[k] : dflt);
    return { examSwitcher: pick("examSwitcher", demo), firstVisit: pick("firstVisit", demo), minorAccounts: pick("minorAccounts", false) };
  }

  // /jee/... in the address bar becomes /jee-main/... (query and hash kept).
  function replaceCanonical() {
    if (!root.location || !root.history || !root.history.replaceState) return;
    const p = parse(root.location.pathname);
    if (!p.alias) return;
    // A paused exam has no pathFor (no path is offered), but its own address stays canonical.
    const want = (p.exam ? pathFor(p.exam, p.lang) : (p.lang ? "/" + p.lang : "") + "/" + p.paused + "/") + p.rest;
    try { root.history.replaceState(root.history.state, "", want + root.location.search + root.location.hash); } catch (_) {}
  }

  const EXAM_ROUTER = { ALIASES, LANGS, NO_PATH, OFFERED, MATH_SRC, catalog, entry, paused, hasPath, parse, pathFor, resolve, activeExam, setActiveExam, loadPack, loadMath, features, replaceCanonical };
  root.EXAM_ROUTER = EXAM_ROUTER;
  if (typeof module !== "undefined" && module.exports) module.exports = EXAM_ROUTER;
})(typeof self !== "undefined" ? self : globalThis);
