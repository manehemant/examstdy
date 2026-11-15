/*
 * Exam routing (platform E1.8): which exam's workspace a visit opens.
 *
 * One origin, one path per exam (owner, 2026-11-15; no subdomains):
 *   /sat/  /jee-main/  /jee-adv/  /neet/  /upsc-pre/  /mpsc-pre/  /gre/
 * The path is the pack id, so a new pack gets its path from its id. Short
 * aliases redirect to the canonical path (render.yaml does it on the server;
 * replaceCanonical() below does it in the page too):
 *   /jee -> /jee-main/   /upsc -> /upsc-pre/   /mpsc -> /mpsc-pre/
 * The canonical form ends in "/" (render.yaml redirects /sat to /sat/, so one
 * header rule per exam covers it). Languages come later as a prefix, /hi/sat/
 * and /mr/mpsc-pre/: parse() already reads it (LANGS), so adding one is a
 * catalogue, a render.yaml rule and nothing here. render.yaml rewrites every
 * exam path to /index.html, and index.html has <base href="/">, so every
 * relative URL on the page (scripts, styles, data, the service worker) still
 * resolves from the site root.
 *
 * Which exam opens (resolve()):
 *   1. the path names one (/gre/...)                         source "path"
 *   2. else the stored active exam (STORAGE_KEYS.readActiveExam: the
 *      activeExam field of xp.pf.enrol, synced with the account) "profile"
 *   3. else someone with SAT progress from before E1.8 (scores, mistakes,
 *      seen questions, a finished goal screen, practice tests): SAT  "sat-user"
 *   4. else nothing: the root shows the exam picker             "picker"
 * Visiting a path never writes anything; only picking an exam (the picker or
 * the switcher in Settings) sets activeExam. A page at the root stays at the
 * root (a local server without rewrites, python3 -m http.server, keeps
 * working); a page already on an exam path moves to the new exam's path when
 * the student switches.
 *
 *   EXAM_ROUTER.catalog()           EXAM_CATALOG (packs/registry.js), every pack
 *   EXAM_ROUTER.entry(id)           its catalogue entry or null
 *   EXAM_ROUTER.parse(pathname)     { lang, exam, alias, rest, root }
 *   EXAM_ROUTER.pathFor(id, lang)   "/gre/" (or "/hi/gre/")
 *   EXAM_ROUTER.resolve(opts)       { exam, source } (opts: pathname, storage, satUser, hookExam)
 *   EXAM_ROUTER.activeExam(storage) / setActiveExam(storage, id)
 *   EXAM_ROUTER.loadPack(id)        Promise of the registered pack (loads its pack.js once)
 *   EXAM_ROUTER.loadMath()          Promise of MATH_RENDER with KaTeX loaded (non-SAT workspaces only)
 *   EXAM_ROUTER.features()          { examSwitcher }: FEATURES, see below
 *   EXAM_ROUTER.replaceCanonical()  an alias path in the address bar -> the canonical one
 */
(function (root) {
  "use strict";

  const ALIASES = Object.freeze({ jee: "jee-main", upsc: "upsc-pre", mpsc: "mpsc-pre" });
  // Language prefixes reserved for later (Phase 5): /hi/..., /mr/...
  const LANGS = Object.freeze(["hi", "mr"]);

  function catalog() { return Array.isArray(root.EXAM_CATALOG) ? root.EXAM_CATALOG : []; }
  function entry(id) { return catalog().find(e => e && e.id === id) || null; }

  // /hi/jee/anything -> { lang: "hi", exam: "jee-main", alias: "jee", rest: "anything", root: false }.
  // root: no exam segment (/, /index.html, /hi/); an unknown first segment is
  // neither an exam nor the root (exam null, root false).
  function parse(pathname) {
    const segs = String(pathname || "/").split("/").filter(Boolean);
    let lang = null;
    if (segs.length && LANGS.includes(segs[0])) lang = segs.shift();
    const first = segs[0] || "";
    const out = { lang, exam: null, alias: null, rest: segs.slice(1).join("/"), root: false };
    if (!first || first === "index.html") { out.root = true; out.rest = ""; return out; }
    if (entry(first)) out.exam = first;
    else if (Object.prototype.hasOwnProperty.call(ALIASES, first) && entry(ALIASES[first])) { out.exam = ALIASES[first]; out.alias = first; }
    return out;
  }

  function pathFor(id, lang) { return (lang ? "/" + lang : "") + "/" + id + "/"; }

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
    const stored = activeExam(o.storage);
    if (stored) return { exam: stored, source: "profile", lang: p.lang };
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
  // SATPREP_TEST_HOOK.features. examSwitcher (the exam section in Settings):
  // true or false as set, else on only in a demo deployment.
  function features() {
    const cfg = (root.SATPREP_CONFIG && root.SATPREP_CONFIG.FEATURES) || {};
    const hook = (root.SATPREP_TEST_HOOK && root.SATPREP_TEST_HOOK.features) || {};
    const B = root.SATPREP_BACKEND;
    const demo = !!(B && B.isDemo && B.isDemo());
    const pick = (k, dflt) => (typeof hook[k] === "boolean" ? hook[k] : typeof cfg[k] === "boolean" ? cfg[k] : dflt);
    return { examSwitcher: pick("examSwitcher", demo) };
  }

  // /jee/... in the address bar becomes /jee-main/... (query and hash kept).
  function replaceCanonical() {
    if (!root.location || !root.history || !root.history.replaceState) return;
    const p = parse(root.location.pathname);
    if (!p.alias) return;
    const want = pathFor(p.exam, p.lang) + p.rest;
    try { root.history.replaceState(root.history.state, "", want + root.location.search + root.location.hash); } catch (_) {}
  }

  const EXAM_ROUTER = { ALIASES, LANGS, MATH_SRC, catalog, entry, parse, pathFor, resolve, activeExam, setActiveExam, loadPack, loadMath, features, replaceCanonical };
  root.EXAM_ROUTER = EXAM_ROUTER;
  if (typeof module !== "undefined" && module.exports) module.exports = EXAM_ROUTER;
})(typeof self !== "undefined" ? self : globalThis);
