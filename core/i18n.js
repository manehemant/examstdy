/*
 * The page's language (Marathi-first screens, owner 2026-12-06): English or
 * Marathi for the public shell (the home page, an exam's page and its
 * signed-out landing, sign-in and sign-up, practice, results, mocks, the
 * paused-exam message, the messages account.js shows). The words are in
 * core/strings.js; this file picks the language and puts them on the page.
 *
 * Which language:
 *   1. the visitor's choice from the switch in the top bar (मराठी / English),
 *      or from a link with ?lang=en / ?lang=mr (fromAddress below), kept on
 *      this device only (localStorage "examstdy.lang");
 *   2. else the open exam's pack.json languages.default, when it is a UI
 *      language here ("mr" for the Class 4 and Class 7 scholarship packs);
 *      the exam is body[data-workspace] (core/workspace.js), its pack from
 *      EXAM_PACKS or its packs/registry.js entry (lang, from build-packs);
 *   3. on a page no exam decides (the home page, a paused exam's message):
 *      the default every exam on offer shares (site(); 2026-12-08: only the
 *      scholarship packs are on offer, so Marathi, with the parents' wording);
 *   4. else English. Every exam without a default stays in English.
 * Before the app's scripts load (the sign-in screen of a fresh page load) the
 * open exam isn't known yet, so the default of the exam open last in this tab
 * (sessionStorage "examstdy.lang.pack") stands in until it is; in a new tab,
 * the site's own default (index.html <html data-site-lang>, siteHint below).
 *
 * How the words reach the page:
 *   - code asks: I18N.t(key, values), I18N.num(n) (core/landing.js does);
 *   - while Marathi is on (or the parents' wording is), a MutationObserver
 *     shows each text, placeholder, title, aria-label and data-label on the page that
 *     reads exactly like an entry's English in the current language, as it
 *     appears (core/strings.js explains the matching). So index.html and the
 *     older scripts need no change to be translated, and switching back
 *     restores the English they wrote. Questions, options, passages and
 *     explanations are content, never touched (SKIP), and so are SAT's own
 *     screens (SAT keeps English) and the parent dashboard.
 *   - In Marathi, digits are Devanagari (०-९) in every filled-in number and
 *     in text with digits and no Latin letters (scores, counts, the timer);
 *     question content keeps its own. An exam's option numbers stay ASCII
 *     (I18N.asIs, core/qtypes.js lab): MSCE's Marathi booklets print
 *     "(1) (2) (3) (4)", not "(१)…" (r15 round 2).
 * forParents: the open exam is one where the parent signs up and the child
 * practises in the parent's account (pack.json audience.signUpBy "parent", or
 * an audience no older than 13): entries' parent wording then applies, in
 * either language. No name or age of the child is asked anywhere.
 *
 *   I18N.t(key, vals)     the entry in the current language, {x} filled
 *   I18N.num(n)           n with Devanagari digits in Marathi
 *   I18N.asIs(v)          v as a value t() fills in as it is, its digits not made Devanagari
 *   I18N.lang()           "en" or "mr"
 *   I18N.set(lang)        the visitor's choice (saved), applied at once
 *   I18N.choice()         the saved choice, or null
 *   I18N.packDefault(id)  the pack's languages.default when it is a UI language, else null
 *   I18N.forParents()     the parents' wording is on
 *   I18N.switchHtml()     the मराठी / English switch (index.html's bars and the signed-in
 *                         sidebar get one on load; Settings has the same choice, #settingsLang)
 *   I18N.apply(el)        translate el's subtree now (the observer does it by itself)
 *   I18N.translate(text)  what the page shows for this English now, or null (no entry matches)
 *   I18N.refresh()        work out the language again (the open exam changed)
 *   I18N.onChange(fn)     fn({ lang, parents }) after the language or wording changes
 *   I18N.table(lang)      { key: string } for that language (tests)
 */
(function (root) {
  "use strict";

  const LANGS = Object.freeze(["en", "mr"]);
  const KEY = "examstdy.lang";
  const PACK_KEY = "examstdy.lang.pack";
  const DIGITS = "०१२३४५६७८९";
  // Never translated: content, SAT's screens (English only), the parent dashboard, the switch itself.
  const SKIP = "script,style,textarea,code,pre,svg,.katex,[data-no-i18n],.lang-switch,.brand-name," +
    ".question-text,.options,.passage,.feedback-expl,.ql-stem,.ql-parts,.lp-stem,.lp-parts,.lp-opt-text,.lp-why,.mk-qarea,.qt-item-text," +
    ".option-letter,.ql-opt-letter,.lp-opt-letter,.detail-letter,.strike-letter,.why-letter,.detail-options,.feedback-explanation,.hint-box," +
    "#landing,#quiz,#results,#onboarding,#testIntro,#testBreak,#moduleReview,#testReport,#loading,#parentMain";
  // Labels inside content that are ours: "Explanation." and "Hint." before the text, the review's tags.
  const ALLOW = ".feedback-explanation > b:first-child, .hint-box > b:first-child, .detail-tag";
  // data-label: a cell's column name, shown above it in the stacked phone tables (styles.css
  // content: attr(data-label)); core/mock.js writes it in English (r14 F1).
  const ATTRS = ["placeholder", "title", "aria-label", "data-label"];
  // {x} parts of an entry's English match a number ("3", "−1.25", "70%") unless named for words.
  const WORDS = new Set(["exam", "set", "name", "notice", "body", "stage", "letter", "category", "label", "list", "t", "email"]);

  const strings = () => root.I18N_STRINGS || {};
  const doc = root.document;
  let lang = "en", parents = false, observer = null, started = false;
  const listeners = [];

  // ── Storage (every access may throw: private mode, storage off) ──
  // This page's own choice (a ?lang= link, or the switch) for when storage is off: it then lasts the visit.
  let picked = null;
  function choice() { try { const v = root.localStorage.getItem(KEY); return LANGS.includes(v) ? v : picked; } catch (_) { return picked; } }
  function remembered() { try { return JSON.parse(root.sessionStorage.getItem(PACK_KEY) || "null") || null; } catch (_) { return null; } }
  function remember(v) { try { root.sessionStorage.setItem(PACK_KEY, JSON.stringify(v)); } catch (_) {} }

  // ── The open exam and its pack's wishes ──
  function packJson(id) {
    const P = root.EXAM_PACKS && root.EXAM_PACKS.get && root.EXAM_PACKS.get(id);
    return P && P.json ? P.json : null;
  }
  function entry(id) { return Array.isArray(root.EXAM_CATALOG) ? root.EXAM_CATALOG.find(e => e && e.id === id) || null : null; }
  function hook() { const h = root.SATPREP_TEST_HOOK; return h && typeof h === "object" ? h : {}; }
  function packDefault(id) {
    if (!id) return null;
    const h = hook().packLang;
    const J = packJson(id), e = entry(id);
    const v = (h && typeof h === "object" && h[id]) || (J && J.languages && J.languages.default) || (e && e.lang) || null;
    return LANGS.includes(v) ? v : null;
  }
  function parentsFor(id) {
    if (!id) return false;
    const h = hook().packParents;
    if (Array.isArray(h) && h.includes(id)) return true;
    const J = packJson(id), e = entry(id);
    if (e && e.parents === true) return true;
    const a = J && J.audience;
    if (!a) return false;
    if (a.signUpBy === "parent") return true;
    const age = Array.isArray(a.typicalAge) ? a.typicalAge : null;
    return !!age && age.length > 0 && age.every(n => typeof n === "number" && n <= 13);
  }
  // The pages no exam decides (the home page, a paused exam's message): when every exam on offer
  // (core/exam-router.js catalog) has the same default language, that one, and the parents' wording
  // when every one is a parents' exam (owner, 2026-12-08: the scholarship platform, Marathi first,
  // for parents). With English exams on offer (tests that bring the paused exams back), English.
  function site() {
    const R = root.EXAM_ROUTER;
    let cat = [];
    try { cat = R && typeof R.catalog === "function" ? R.catalog() : []; } catch (_) { cat = []; }
    if (!cat.length) return { lang: null, parents: false };
    const langs = cat.map(e => packDefault(e.id) || "en");
    return { lang: langs.every(l => l === langs[0]) && langs[0] !== "en" ? langs[0] : null, parents: cat.every(e => parentsFor(e.id)) };
  }
  // What site() gives, for the screens drawn before the registry is loaded (a new tab's sign-in
  // screen; tester M2, 2026-12-09: a signed-out former user's got English): index.html states it,
  // <html data-site-lang="mr" data-site-parents>, and tests/scholarship-only-test.js checks that it
  // matches site() for the registry. A suite that brings the paused exams back
  // (SATPREP_TEST_HOOK.paused false) offers English exams too, so there is none then.
  function siteHint() {
    const el = doc && doc.documentElement;
    if (!el || hook().paused === false) return null;
    const v = el.getAttribute("data-site-lang");
    return LANGS.includes(v) ? { lang: v, parents: el.hasAttribute("data-site-parents") } : null;
  }
  // The open exam: undefined before core/workspace.js has started, null on the home page and SAT.
  function openExam() {
    if (!root.WORKSPACE || typeof root.WORKSPACE.current !== "function") return undefined;
    const w = doc && doc.body ? doc.body.dataset.workspace : undefined;
    if (w && w !== "picker") return w;
    return null;
  }

  // ── Words ──
  const toDeva = (s) => String(s).replace(/[0-9]/g, d => DIGITS[d]);
  const numeric = (v) => typeof v === "number" || (typeof v === "string" && /^[\s\d.,:+\-−–%/()]+$/.test(v) && /\d/.test(v));
  function num(n) { return lang === "mr" ? toDeva(n) : String(n); }
  // A value fill writes as it is: not a string or number, so numeric() passes it by. For an
  // exam's option number ("पर्याय 3 खोडा", "3 दाबा"), which MSCE prints in ASCII (core/qtypes.js lab).
  function asIs(v) { const s = String(v); return { toString: () => s }; }
  function variant(e, l, p) {
    const v = p && e.parent ? e.parent : e;
    return typeof v[l] === "string" ? v[l] : (typeof v.en === "string" ? v.en : e.en);
  }
  function fill(s, vals, l) {
    if (!vals) return s;
    return s.replace(/\{(\w+)\}/g, (m, k) => (k in vals ? (l === "mr" && numeric(vals[k]) ? toDeva(vals[k]) : String(vals[k])) : m));
  }
  function t(key, vals) {
    const e = strings()[key];
    if (!e) return key;
    return fill(variant(e, lang, parents), vals, lang);
  }
  function table(l) {
    const out = {};
    for (const [k, e] of Object.entries(strings())) out[k] = e[l];
    return out;
  }

  // The English the page shows -> its entry: exact texts, then texts with {x} parts (most fixed text first).
  let index = null;
  const norm = (s) => String(s).replace(/\s+/g, " ").trim();
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  function buildIndex() {
    const exact = new Map(), brand = new Map(), patterns = [];
    for (const e of Object.values(strings())) {
      if (!e || e.dom === false || typeof e.en !== "string") continue;
      const en = norm(e.en);
      if (en.includes("{brand}")) { brand.set(en, e); continue; }
      if (/\{\w+\}/.test(en)) {
        const names = [];
        const re = new RegExp("^" + en.split(/(\{\w+\})/).map(part => {
          const m = /^\{(\w+)\}$/.exec(part);
          if (!m) return reEsc(part);
          names.push(m[1]);
          return WORDS.has(m[1]) ? "(.+?)" : "([+\\-−–]?[\\d.,:/%]*\\d[\\d.,:/%]*)";
        }).join("") + "$");
        // fixed: the English without its {x} parts, so "1-question {label} set…" (plan.set1Medium)
        // is tried before "{n}-question {label} set…", which it is shorter than.
        patterns.push({ re, names, e, len: en.length, fixed: en.replace(/\{\w+\}/g, "").length });
      } else exact.set(en, e);
    }
    patterns.sort((a, b) => b.fixed - a.fixed || b.len - a.len);
    index = { exact, brand, patterns };
  }
  // The text to show for this English, or null to leave it as it is. A word part ({set}) is
  // translated too when it is itself an entry ("Physics · Auto · results"); a text made of
  // " · " parts that has no entry of its own gets each part that has one.
  function translated(src) {
    const s = norm(src);
    if (!s) return null;
    if (!/[A-Za-z]/.test(s)) return lang === "mr" && /[0-9]/.test(s) ? toDeva(s) : null;
    if (!index) buildIndex();
    const e = index.exact.get(s);
    if (e) return variant(e, lang, parents);
    for (const p of index.patterns) {
      const m = p.re.exec(s);
      if (!m) continue;
      const vals = {};
      p.names.forEach((n, i) => { vals[n] = WORDS.has(n) ? (translated(m[i + 1]) || m[i + 1]) : m[i + 1]; });
      return fill(variant(p.e, lang, parents), vals, lang);
    }
    const parts = s.split(" · ");
    if (parts.length > 1) {
      const out = parts.map(x => translated(x));
      if (out.some(x => x !== null)) return out.map((x, i) => (x === null ? parts[i] : x)).join(" · ");
    }
    return null;
  }

  // ── The page ──
  // What we wrote, so the English comes back: text node -> { src, out }; element -> { attr: { src, out } }.
  const texts = new WeakMap(), attrs = new WeakMap();
  let touched = new Set();
  const active = () => lang !== "en" || parents;
  const skipped = (el) => !!(el && el.closest && el.closest(SKIP)) && !(el.closest && el.closest(ALLOW));
  function sourceOf(node) {
    const r = texts.get(node);
    return r && node.nodeValue === r.out ? r.src : node.nodeValue;
  }
  function write(node, src, out) {
    if (node.nodeValue !== out) node.nodeValue = out;
    texts.set(node, { src, out });
    touched.add(node);
  }
  function doText(node) {
    const src = sourceOf(node);
    const out = active() ? translated(src) : null;
    if (out === null) { if (src !== node.nodeValue) write(node, src, src); return; }
    const lead = /^\s*/.exec(src)[0], trail = /\s*$/.exec(src)[0];
    write(node, src, lead + out + trail);
  }
  function doAttrs(el) {
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      const rec = attrs.get(el) || {};
      const cur = el.getAttribute(a);
      const src = rec[a] && cur === rec[a].out ? rec[a].src : cur;
      const t2 = active() ? translated(src) : null;
      const out = t2 === null ? src : t2;
      if (cur !== out) el.setAttribute(a, out);
      rec[a] = { src, out };
      attrs.set(el, rec);
      touched.add(el);
    }
  }
  // A text run with the product name in it ("New to <brand>? "): the words around the name.
  function doBrand(el) {
    if (skipped(el)) return;
    const kids = [...el.childNodes];
    const at = kids.findIndex(k => k.nodeType === 1 && k.hasAttribute("data-brand"));
    if (at < 0) return;
    const before = at > 0 && kids[at - 1].nodeType === 3 ? kids[at - 1] : null;
    const after = kids[at + 1] && kids[at + 1].nodeType === 3 ? kids[at + 1] : null;
    if (at > 1 || (at === 1 && !before)) return;
    const sb = before ? sourceOf(before) : "", sa = after ? sourceOf(after) : "";
    if (!index) buildIndex();
    const e = index.brand.get(norm(sb + "{brand}" + sa));
    if (!e) return;
    const out = active() ? variant(e, lang, parents) : norm(sb + "{brand}" + sa);
    const [pre, post = ""] = out.split("{brand}");
    const lead = /^\s*/.exec(sb)[0], trail = /\s*$/.exec(sa)[0];
    if (before) write(before, sb, lead + pre);
    else if (pre) { const n = doc.createTextNode(""); el.insertBefore(n, kids[at]); write(n, "", lead + pre); }
    if (after) write(after, sa, post + trail);
    else if (post) { const n = doc.createTextNode(""); el.insertBefore(n, kids[at].nextSibling); write(n, "", post + trail); }
    return true;
  }
  // A text node beside the product name ("Why <brand>") belongs to its run (doBrand), whether it was
  // added or changed: on its own it reads as no entry ("Why ") and doText would put the English
  // back. That is what the observer did to the home page's "Why ExamStdy" link (msse-polish-2).
  function doNode(node) {
    const p = node.parentElement;
    if (skipped(p)) return;
    if (p && p.querySelector(":scope > [data-brand]") && doBrand(p)) return;
    doText(node);
  }
  function walk(top) {
    if (!top) return;
    if (top.nodeType === 3) { doNode(top); return; }
    if (top.nodeType !== 1 || skipped(top)) return;
    const brands = new Set();
    for (const b of [top, ...top.querySelectorAll("[data-brand]")]) {
      if (b.hasAttribute && b.hasAttribute("data-brand") && b.parentElement && doBrand(b.parentElement)) {
        for (const k of b.parentElement.childNodes) if (k.nodeType === 3) brands.add(k);
      }
    }
    const allowed = [];
    const tw = doc.createTreeWalker(top, 5 /* SHOW_ELEMENT | SHOW_TEXT */, {
      acceptNode: (n) => {
        if (n.nodeType !== 1 || !n.matches(SKIP)) return 1; // ACCEPT
        allowed.push(...n.querySelectorAll(ALLOW));
        return 2; // REJECT: content, never translated (but its own labels, ALLOW, are)
      },
    });
    for (let n = tw.currentNode; n; n = tw.nextNode()) {
      if (n.nodeType === 1) doAttrs(n);
      else if (!brands.has(n)) doText(n);
    }
    for (const el of allowed) for (const n of el.childNodes) if (n.nodeType === 3) doText(n);
  }
  function apply(el) { walk(el || (doc && doc.body)); }
  // Back to what the page wrote, everywhere we changed something.
  function restore() {
    const was = touched;
    touched = new Set();
    for (const n of was) {
      if (!n.isConnected) continue;
      if (n.nodeType === 3) { const r = texts.get(n); if (r && n.nodeValue === r.out && r.out !== r.src) n.nodeValue = r.src; texts.delete(n); }
      else {
        const rec = attrs.get(n) || {};
        for (const a of Object.keys(rec)) if (n.getAttribute(a) === rec[a].out && rec[a].out !== rec[a].src) n.setAttribute(a, rec[a].src);
        attrs.delete(n);
      }
    }
  }
  function observe() {
    if (!doc || !doc.body || typeof root.MutationObserver !== "function") return;
    if (!observer) {
      observer = new root.MutationObserver((list) => {
        if (!active()) return;
        for (const m of list) {
          if (m.type === "childList") { for (const n of m.addedNodes) walk(n); if (m.target.querySelector && m.target.querySelector(":scope > [data-brand]")) doBrand(m.target); }
          // A text around the product name ("New to <brand>? ") is the run's (doNode): doBrand's own
          // writes come back here, and doText alone would put the English back.
          else if (m.type === "characterData") doNode(m.target);
          else if (m.type === "attributes" && !skipped(m.target)) doAttrs(m.target);
        }
      });
    }
    observer.disconnect();
    if (active()) observer.observe(doc.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  // ── The switch ──
  function switchHtml() {
    const b = (l, label) => `<button type="button" class="lang-opt" data-lang-set="${l}" lang="${l}" aria-pressed="${lang === l}">${label}</button>`;
    return `<div class="lang-switch" role="group" aria-label="भाषा / Language">${b("mr", "मराठी")}${b("en", "English")}</div>`;
  }
  function syncSwitches() {
    if (!doc) return;
    for (const btn of doc.querySelectorAll(".lang-switch [data-lang-set]")) btn.setAttribute("aria-pressed", String(btn.dataset.langSet === lang));
    for (const r of doc.querySelectorAll('input[name="uiLang"]')) r.checked = r.value === lang;
  }
  // index.html's top bars: the sign-in screen, the home page, an exam's page and the practice and mock bars.
  function mountSwitches() {
    const add = (where, before) => {
      if (!where || where.querySelector(":scope > .lang-switch")) return;
      const tpl = doc.createElement("template");
      tpl.innerHTML = switchHtml();
      where.insertBefore(tpl.content.firstChild, before && before.parentNode === where ? before : where.firstChild);
    };
    const auth = doc.querySelector("#authScreen .auth-main");
    if (auth) add(auth, auth.firstChild);
    for (const bar of doc.querySelectorAll(".home-top-row, #appMain header.app-header, #appMain header.pbar")) add(bar, bar.querySelector(":scope > [data-open-settings]"));
    // The signed-in sidebar (from 1024px the exam page's header, and its switch, give way to it).
    const nav = doc.getElementById("navLang");
    if (nav) add(nav, null);
  }

  // ── Working out the language ──
  function resolve() {
    const id = openExam();
    let d, p;
    if (id === undefined) { const r = remembered() || siteHint(); d = r && LANGS.includes(r.lang) ? r.lang : null; p = !!(r && r.parents); }
    else if (id === null) { const s = site(); d = s.lang; p = s.parents; remember(d || p ? { lang: d, parents: p } : null); }
    else { d = packDefault(id); p = parentsFor(id); remember({ lang: d, parents: p }); }
    return { lang: choice() || d || "en", parents: p };
  }
  function setLang(next, nextParents) {
    const changed = next !== lang || nextParents !== parents;
    if (!changed && started) return false;
    lang = next;
    parents = nextParents;
    if (doc && doc.documentElement) doc.documentElement.lang = lang;
    if (!doc || !doc.body) return changed;
    restore();
    observe();
    if (active()) apply(doc.body);
    syncSwitches();
    const notify = changed && started;
    started = true;
    if (notify) for (const fn of listeners.slice()) { try { fn({ lang, parents }); } catch (err) { console.warn("Language change: " + (err && err.message || err)); } }
    return changed;
  }
  function refresh() { const r = resolve(); return setLang(r.lang, r.parents); }
  function set(next) {
    if (!LANGS.includes(next)) return;
    picked = next;
    try { root.localStorage.setItem(KEY, next); } catch (_) {}
    if (refresh()) redraw();
  }

  // After the switch, what the scripts drew in the old language is drawn again: the
  // landing keeps its place (core/landing.js relabel); an exam's page opens again (its
  // pack's names); a practice set's or a paper's results draw again (core/runner.js,
  // core/mock.js redrawResults: their review is content, which this file skips, with our
  // tags in it in the old language; r13); a practice set's quiz title and chapter line, from
  // the pack (core/runner.js redrawQuiz, r15). A change that comes with opening an exam needs
  // none: its page draws after the language is set.
  function redraw() {
    if (!doc || !doc.body) return;
    try {
      const screen = doc.body.dataset.screen;
      if (screen === "pfResults" && root.RUNNER && root.RUNNER.redrawResults) { root.RUNNER.redrawResults(); return; }
      if (screen === "pfQuiz" && root.RUNNER && root.RUNNER.redrawQuiz) { root.RUNNER.redrawQuiz(); return; }
      if (screen === "mkResults" && root.MOCK && root.MOCK.redrawResults) { root.MOCK.redrawResults(); return; }
      if (root.LANDING && root.LANDING.relabel && doc.getElementById("lpFive")) { root.LANDING.relabel(); return; }
      if (root.WORKSPACE && screen === "examHome" && root.WORKSPACE.current()) root.WORKSPACE.openExam(root.WORKSPACE.current());
    } catch (err) { console.warn("Redraw after a language change: " + (err && err.message || err)); }
  }

  function start() {
    mountSwitches();
    const r = resolve();
    setLang(r.lang, r.parents);
    // The open exam (body[data-workspace]) or screen changes: the pack may want another language.
    if (typeof root.MutationObserver === "function") {
      new root.MutationObserver(() => refresh()).observe(doc.body, { attributes: true, attributeFilter: ["data-workspace", "data-screen"] });
    }
    doc.addEventListener("click", (e) => {
      const b = e.target && e.target.closest && e.target.closest("[data-lang-set]");
      if (!b) return;
      e.preventDefault();
      set(b.dataset.langSet);
    });
    // Settings' Language choice (index.html #settingsLang): applied at once, like the switch.
    doc.addEventListener("change", (e) => {
      const r = e.target;
      if (r && r.name === "uiLang" && r.checked && LANGS.includes(r.value)) set(r.value);
    });
    syncSwitches();
  }

  // ?lang=en or ?lang=mr in the address (r10: an ad for English-medium parents links to
  // /msse-4/?q=<id>&lang=en&utm_...): that language, saved as the visitor's choice exactly as the
  // switch saves it (localStorage examstdy.lang, on this device only; nothing is sent). Then the
  // parameter leaves the address, before any other script reads it (this file loads in <head>),
  // so ?q= and the utm_ parts stay as they were, and a reload doesn't undo a later switch. Any
  // other value is left alone.
  (function fromAddress() {
    try {
      const loc = root.location, search = loc && loc.search;
      if (!search || search.length < 2) return;
      let want = null;
      const rest = search.slice(1).split("&").filter((part) => {
        const at = part.indexOf("="), k = at < 0 ? part : part.slice(0, at), v = at < 0 ? "" : part.slice(at + 1);
        if (k !== "lang" || !LANGS.includes(v.toLowerCase())) return true;
        want = v.toLowerCase();
        return false;
      });
      if (!want) return;
      picked = want;
      try { root.localStorage.setItem(KEY, want); } catch (_) {}
      if (root.history && root.history.replaceState) root.history.replaceState(root.history.state, "", loc.pathname + (rest.length ? "?" + rest.join("&") : "") + loc.hash);
    } catch (_) {}
  })();

  // Before first paint: the saved choice (or this tab's last exam's default, or the site's) sets
  // <html lang>, so the Marathi type and font apply from the start (styles.css :root[lang="mr"]).
  (function early() {
    const r = remembered() || siteHint();
    lang = choice() || (r && LANGS.includes(r.lang) ? r.lang : null) || "en";
    parents = !!(r && r.parents);
    if (doc && doc.documentElement) doc.documentElement.lang = lang;
  })();
  if (doc) {
    if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", start, { once: true });
    else start();
  }

  root.I18N = { LANGS, KEY, t, num, asIs, lang: () => lang, set, choice, packDefault, forParents: () => parents, switchHtml, apply, refresh, onChange: (fn) => listeners.push(fn), table,
    translate: (text) => (lang === "en" && !parents ? null : translated(text)) };
})(typeof self !== "undefined" ? self : globalThis);
