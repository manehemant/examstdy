/*
 * Question types (platform plan, section 1, "Question types"): everything
 * about a question that depends on how it is answered, for any exam pack.
 * script.js draws the quiz, the feedback and the answer review; each type
 * draws its own part of them and reads, scores and stores its own answers.
 *
 *   QTYPES.register(name, impl)   adds a type (refuses one missing a method)
 *   QTYPES.get(name)              the type, or null
 *   QTYPES.of(question)           the type of a question: its own qtype when
 *                                 that is registered, else as before qtypes
 *                                 existed (_spr -> numeric, else mcq-single)
 *   QTYPES.ofRecord(record)       the type of an answer record (script.js
 *                                 historyRecord(): spr -> numeric)
 *   QTYPES.letter(i)              "A", "B", ... for choice i
 *   QTYPES.label(q, i)            choice i's label on q: a letter, or the exam's
 *                                 number (ASCII 1-4 in every page language) where
 *                                 the pack says optionLabels "numeric"; numbered(q)
 *   QTYPES.optionKeys(k)          shortcut keys of k choices: letters a.. and
 *                                 digits 1..9 -> choice index
 *   QTYPES.ui(helpers)            the page's display helpers (script.js sets
 *                                 them; see UI below)
 *
 * A type (impl) supplies:
 *   typed, strikeable              typed answer (keys go to the box) / choices can be crossed out
 *   newStruck(q)                   cross-out state of a fresh question
 *   render(el, q, st)              its input into the answer container el
 *   sync(el, q, st, view)          reflect the state (view: { answered, selected });
 *                                  returns whether the answer can be submitted
 *   complete(st, q)                a full-test answer is given (selected / typed)
 *   response(st, selected, q)      the answer to submit, { picked, response }, or null
 *                                  (q: choose-two mcq-multi needs exactly two picks)
 *   score(q, resp)                 whether that answer is right
 *   scoreSaved(q, a), save(st),    a full test's stored answer: score it, store it,
 *   restore(st, a, struck),        put it back on screen, and as record fields
 *   fromSaved(a)
 *   key(q)                         the right choice for an answer record (null if typed)
 *   markAnswered(el, q, answer)    the reviewed state of the input
 *   feedback(q, picked, topic)     { lead, notes }: HTML before and after the explanation
 *   yourAnswer(a), rightAnswer(a)  an answer record's answers as text
 *   reviewOptionsHtml(a, omitted, yourAns, rightAns), reviewFilledHtml(a)
 *                                  its part of the answer review
 *   guessFloor(q, rule, adjust)    IRT guessing floor c, as SCORING.guessFloor
 *                                  (core/scoring.js) gives it for this type
 * and optionally:
 *   choose(st, i)                  a click or key on choice i when picking isn't "one
 *                                  choice, crossed-out ones restored" (multi-select,
 *                                  one choice per blank); script.js selectOption calls it
 *   input(inputEl, st)             typed answers: the box changed
 *   result(q, resp)                the structured verdict scoring builds on (E2.3):
 *                                  { correct, partial, chosen, hinted }; partial is null
 *                                  or { right, wrong, missed, of } (multi-select, blanks)
 *   stemHtml(q)                    the question text, when the type lays it out itself
 *   keptNote(q, saved, st)         a timed paper's line when a saved two-answer pair is kept
 *                                  while the picks on screen are incomplete, else "" (multi)
 *
 * Platform types (E2.2, content/SCHEMA.md "Question types"; items from
 * core/loader.js data format 4, which carry _bank): mcq-multi, select-two,
 * multi-blank, quant-comparison, assertion-reason, statement-count, match-list,
 * set (the shared stimulus of child items), select-sentence (GRE select-in-
 * passage), and numeric's platform policy (integer, decimals, range, tolerance,
 * unit, fraction boxes). Their text is KaTeX + mhchem (core/math-render.js) when
 * the page has loaded MATH_RENDER, else escaped. Choices show in the order
 * they come (the build already put them in shipped order; statement-count and
 * "how many pairs" answer lists stay as written). No marking scheme is applied
 * here: result() says what was chosen and how much of it was right, and a
 * response carries hinted (the hint was shown first) so scoring can discount it.
 *
 *   QTYPES.textHtml(qOrRecord, s)  a text of the item as HTML (SAT: the page's mathHtml)
 *   QTYPES.stemHtml(q)             the question text as HTML
 *   QTYPES.result(q, resp)         result() of q's type (or one built from score())
 *   QTYPES.recordExtra(q)          fields a platform item's answer record adds (qtype,
 *                                  bank, structured parts, inline why); null for SAT
 *   QTYPES.platform(qOrRecord)     whether it is a platform item (or its record)
 *   QTYPES.accepted(qOrRecord)     the choices that count as right: the key, plus any other a
 *                                  past paper's key accepts for full marks (pyq optionMarks)
 *   QTYPES.say(q, key, en, vals)   our words around a platform item in the page's language
 *                                  (core/strings.js key); SAT and English: en
 *   QTYPES.figZoomBtn()            the "Enlarge figure" button a .qt-fig carries (tap to enlarge,
 *                                  r22; core/landing.js and core/qlink.js draw their own figures)
 *
 * Classic script, no build step: sets the QTYPES global (and module.exports
 * under Node). Load it after spr.js and core/scoring.js and before script.js
 * (and after core/math-render.js where the page renders platform items).
 */
(function (root) {
  "use strict";

  const METHODS = ["newStruck", "render", "sync", "complete", "response", "score", "scoreSaved", "save", "restore",
    "fromSaved", "key", "markAnswered", "feedback", "yourAnswer", "rightAnswer", "reviewOptionsHtml", "reviewFilledHtml", "guessFloor"];
  const types = {};

  function register(name, impl) {
    const missing = METHODS.filter(m => typeof impl[m] !== "function");
    if (missing.length) throw new Error("qtype " + name + ": missing " + missing.join(", "));
    impl.name = name;
    types[name] = impl;
    return impl;
  }
  function get(name) { return Object.prototype.hasOwnProperty.call(types, name) ? types[name] : null; }
  // A platform item's typed answer follows the platform policy (numericGeneral
  // below), not the SAT's student-produced-response rules.
  function of(q) {
    const own = q && q.qtype ? get(q.qtype) : null;
    if (own && own === types.numeric && platform(q)) return types.numeric.general;
    return own || types[q && q._spr ? "numeric" : "mcq-single"];
  }
  function ofRecord(a) {
    const own = a && a.qtype ? get(a.qtype) : null;
    if (own && own === types.numeric && platform(a)) return types.numeric.general;
    return own || types[a && a.spr ? "numeric" : "mcq-single"];
  }

  // A platform item (data format 4) or its answer record; SAT questions have neither field.
  function platform(o) { return !!(o && (o._bank || o.bank)); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  }
  // A text of an item as HTML. SAT: the page's mathHtml, as always. Platform:
  // maths and chemistry through KaTeX (core/math-render.js; its source until
  // KaTeX has loaded), plain text escaped, line breaks kept, and a blank marker
  // ({{1}} in multi-blank stems) shown as a blank.
  function textHtml(o, s) {
    if (!platform(o)) return UI.mathHtml(s);
    if (s === undefined || s === null) return "";
    const MR = root.MATH_RENDER;
    const plain = o._math === "none" || o.math === "none" || !MR;
    return String(s).split("\n").map(line => (plain ? esc(line) : mathLineHtml(MR, line))
      .replace(/\{\{(\d)\}\}/g, (_, n) => blankMarkHtml(Number(n) - 1, o.blanks ? o.blanks.length : 1))).join("<br>");
  }
  // One line through KaTeX. Long inline maths (a limit with a big bracket,
  // say) can't wrap, so it sits in its own box that scrolls sideways on a
  // narrow screen instead of the page (styles.css .qt-math-wide); short maths
  // stays inline, on the text's baseline. Display maths scrolls already
  // (.katex-display).
  const WIDE_TEX = 30;
  function mathLineHtml(MR, line) {
    const seg = MR.segments(line);
    if (seg.error || !seg.parts.some(p => p.math && !p.display && p.tex.length > WIDE_TEX)) return MR.toHtml(line);
    return seg.parts.map(p => {
      if (!p.math) return esc(p.text);
      const html = MR.toHtml(p.display ? "$$" + p.tex + "$$" : "$" + p.tex + "$");
      return !p.display && p.tex.length > WIDE_TEX ? `<span class="qt-math-wide">${html}</span>` : html;
    }).join("");
  }
  function stemHtml(q) {
    const t = of(q);
    return pyqHtml(q) + (t.stemHtml ? t.stemHtml(q) : bothHtml(q, "question")) + figHtml(q.fig);
  }

  // Two languages together (the scholarship exams' Marathi-medium maths and
  // intelligence test, printed in Marathi and English on facing pages): while
  // the runner or the mock has set it (bilingual({ order: ["mr", "en"], test })),
  // an item that passes test and has the other language's translation
  // (q.tr.mr, core/loader.js loadLang) shows each text in both, in that order,
  // each in its own lang. Language-section items have no translation, so they
  // show only their own language. null: one language, as before.
  let BI = null;
  function bilingual(spec) { BI = spec && Array.isArray(spec.order) ? spec : null; }
  function otherText(q) {
    if (!BI || !q || !q.tr) return null;
    // A pack with languages.bilingualToggle: with the page in English, English only.
    if (BI.toggle && root.I18N && typeof root.I18N.lang === "function" && root.I18N.lang() === "en") return null;
    const lang = BI.order.find(l => l !== "en");
    return lang && q.tr[lang] && (!BI.test || BI.test(q)) ? { lang, t: q.tr[lang] } : null;
  }
  // One text field of q (or option i of a list field) as HTML, in both languages when on.
  function bothHtml(q, field, i, render) {
    const draw = render || ((s) => textHtml(q, s));
    const pick = (o) => (i === undefined ? o[field] : Array.isArray(o[field]) ? o[field][i] : undefined);
    const en = pick(q), other = otherText(q);
    const mine = other ? pick(other.t) : undefined;
    if (!other || mine === undefined || mine === null || mine === "" || mine === en) return draw(en);
    const part = { en: `<span class="qt-bi qt-bi-en" lang="en">${draw(en)}</span>`, [other.lang]: `<span class="qt-bi" lang="${esc(other.lang)}">${draw(mine)}</span>` };
    return BI.order.map(l => part[l] || "").join("");
  }
  // A previous-year question's source line (core/pyq.js labelFor), e.g.
  // "UPSC Prelims 2023, GS Paper I, Q12".
  function pyqHtml(q) {
    if (!q || !q._pyq) return "";
    const label = root.PYQ ? root.PYQ.labelFor(q) : "";
    const asOf = root.PYQ && root.PYQ.asOfText ? root.PYQ.asOfText(q) : "";
    return (label ? `<span class="qt-pyq">${esc(label)}</span>` : "") + (asOf ? `<span class="qt-asof">${esc(asOf)}</span>` : "");
  }
  // An image figure (format 4, kind "img"; core/loader.js gives it a url),
  // shown under the stem with its text description as alt, and the button
  // that opens it full size (figZoom below).
  function figHtml(f) {
    if (!f || f.kind !== "img" || typeof f.url !== "string") return "";
    const d = figDims[f.url];
    return `<span class="qt-fig"><img src="${esc(f.url)}" alt="${esc(f.alt || "")}"${d ? ` style="${figVars(d)}"` : ""} loading="lazy" decoding="async">${figZoomBtn()}</span>`;
  }

  // ── How far a figure may grow (r28, tester Low 1 of r27) ──
  // styles.css caps a scholarship figure at a multiple of its own width and a share of the
  // screen's height, which CSS can't know: every .qt-fig picture (here, core/landing.js's,
  // core/qlink.js's) gets --fig-w and --fig-r once it loads (a capture listener: load doesn't
  // bubble). The sizes are kept by address, so a figure drawn again (the next visit to the
  // question, its review) carries them from the first paint and doesn't change size on load.
  const figDims = {};   // url -> [naturalWidth, naturalHeight]
  function figVars(d) { return `--fig-w:${d[0]}px;--fig-r:${(d[0] / d[1]).toFixed(4)}`; }
  (function figNatural() {
    const doc = root.document;
    if (!doc || typeof doc.addEventListener !== "function") return;
    doc.addEventListener("load", (e) => {
      const img = e.target;
      if (!img || img.tagName !== "IMG" || !img.parentNode || !img.parentNode.classList || !img.parentNode.classList.contains("qt-fig")) return;
      const nw = img.naturalWidth, nh = img.naturalHeight;
      if (!nw || !nh) return;
      const d = [nw, nh];
      figDims[img.getAttribute("src")] = d;
      img.style.setProperty("--fig-w", d[0] + "px");
      img.style.setProperty("--fig-r", (d[0] / d[1]).toFixed(4));
    }, true);
  })();

  // ── Tap to enlarge (r22) ──
  // The scholarship papers' wide strips (mirror, water-image, series, analogy items) shrink to
  // 5-8 px digits on a 360 px phone (tester B4 of combined-r17; crop review 2026-12-10). Every
  // figure (.qt-fig: here, core/landing.js's five, core/qlink.js's card) carries this button,
  // drawn beside the picture's top right corner, never on it (styles.css .qt-fig-zoom).
  // The button, or a click on the picture, opens the same image, and only it, in a modal dialog
  // at no less than its own size, scrolling where the screen is narrower; the browser's pinch
  // zoom stays on. A modal dialog is what core/runner.js and core/mock.js already check for
  // (dialog[open]) before acting on a key, so no key reaches the question while it is open,
  // and the clicks on the figure stop here: nothing is chosen or submitted, timers run on.
  // Closes with its button, Escape, a tap beside the picture, or Back (one history entry of
  // its own, eaten here so the workspace and the runner never see that Back), and by itself
  // when the screen moves on under it (a timed paper's time running out).
  const ZOOM_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.4 15.4 21 21M10.5 7.6v5.8M7.6 10.5h5.8"/></svg>`;
  function figWord(key, en) {
    const I = root.I18N;
    let s = null;
    try { s = I && typeof I.t === "function" ? I.t(key) : null; } catch (_) { s = null; }
    return typeof s === "string" && s && s !== key ? s : en;
  }
  function figZoomBtn() {
    return `<button type="button" class="qt-fig-zoom" aria-label="${esc(figWord("fig.enlarge", "Enlarge figure"))}">${ZOOM_ICON}</button>`;
  }
  (function figZoom() {
    const doc = root.document;
    if (!doc || typeof doc.addEventListener !== "function" || typeof root.addEventListener !== "function") return;
    const UP = 2.5;   // a small figure may grow to fill a big screen, up to this many times its size
    let dlg = null, from = null, pushed = false, eat = 0, live = false;
    const part = (sel) => dlg.querySelector(sel);
    function build() {
      dlg = doc.createElement("dialog");
      dlg.id = "figZoom";
      dlg.className = "figzoom";
      dlg.setAttribute("data-no-i18n", "");
      dlg.innerHTML = `<div class="figzoom-bar"><button type="button" class="figzoom-close"><span aria-hidden="true">✕</span> <span class="figzoom-close-text"></span></button></div>` +
        `<div class="figzoom-view" tabindex="0"><img class="figzoom-img" alt=""></div>`;
      doc.body.appendChild(dlg);
      // The ways out the browser takes itself (Escape, Android's back gesture closing the dialog)
      // end here; close() has already run closed(). The event comes a task later: a view
      // reopened by then is not this close's.
      dlg.addEventListener("close", () => { if (!dlg.open) closed(); });
      dlg.addEventListener("click", (e) => {
        e.stopPropagation();
        if (e.target.closest(".figzoom-close") || !e.target.closest(".figzoom-img")) close();
      });
      // Tab stays inside (the close button and the picture's scroller); no key reaches the page.
      dlg.addEventListener("keydown", (e) => {
        e.stopPropagation();
        if (e.key !== "Tab") return;
        const stops = [part(".figzoom-close"), part(".figzoom-view")];
        const i = stops.indexOf(doc.activeElement);
        e.preventDefault();
        stops[(i + (e.shiftKey ? stops.length - 1 : 1) + stops.length) % stops.length].focus();
      });
      part(".figzoom-img").addEventListener("load", size);
      root.addEventListener("resize", () => { if (dlg.open) size(); });
    }
    // Its own size, or larger up to what fits the screen (UP at most); never smaller, and never
    // smaller than the page draws it (r28, tester Low 1 of r27: a tall figure stretched to the
    // column was 828 px high inline and 548 px "enlarged"; a phone's column can stretch a small
    // one past UP too). Larger than the screen scrolls, as a wide strip already does.
    function size() {
      const img = part(".figzoom-img"), view = part(".figzoom-view");
      const nw = img.naturalWidth, nh = img.naturalHeight;
      if (!nw || !nh) return;
      const cs = root.getComputedStyle(view);
      const aw = view.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const ah = view.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const fig = from && from.closest(".qt-fig"), pic = fig && fig.querySelector(":scope > img");
      const inline = pic ? Math.ceil(pic.getBoundingClientRect().width) : 0;
      img.style.width = Math.max(nw, inline, Math.floor(Math.min(aw, ah * nw / nh, nw * UP))) + "px";
    }
    function open(btn) {
      const pic = btn.closest(".qt-fig") && btn.closest(".qt-fig").querySelector("img");
      if (!pic) return;
      if (!dlg) build();
      if (dlg.open) return;
      from = btn;
      dlg.setAttribute("aria-label", figWord("fig.dialog", "Figure, full size"));
      part(".figzoom-close-text").textContent = figWord("fig.close", "Close");
      const img = part(".figzoom-img");
      const url = pic.currentSrc || pic.src;
      img.alt = pic.getAttribute("alt") || "";
      // The same picture again: kept as it is (setting the same src would load it again, at 0 px meanwhile).
      if (img.getAttribute("src") !== url) { img.style.width = ""; img.src = url; }
      dlg.showModal();
      live = true;
      part(".figzoom-view").scrollTo(0, 0);
      if (img.complete && img.naturalWidth) size();
      part(".figzoom-close").focus();
      // Not while an earlier close's Back is still on its way (it would land on this entry; the
      // popstate listener pushes it once that Back has come).
      if (!eat) push();
      watchFig();
    }
    // The entry under the view's is made "manual" before the push (r25, tester Low 1 of r24): its
    // Back put back the page's scroll from when the view opened, which undid the results' move to
    // the top after a paper's time ran out under the view (core/mock.js showResults). The page's
    // own setting comes back a task after that Back, once the browser has passed its restore.
    let mode = null;
    // A history state without this view's own keys (figZoom, and figBelow below).
    function own(st) {
      const o = Object.assign({}, st && typeof st === "object" ? st : null);
      delete o.figZoom;
      delete o.figBelow;
      return o;
    }
    function push() {
      try {
        const h = root.history;
        if (mode === null) mode = h.scrollRestoration || "auto";
        h.scrollRestoration = "manual";
        h.pushState(Object.assign(own(h.state), { figZoom: true }), "", root.location.href);
        pushed = true;
      } catch (_) { pushed = false; }
    }
    function unhold() {
      setTimeout(() => {
        if (mode === null || (root.history.state && root.history.state.figZoom)) return;
        try { root.history.scrollRestoration = mode; } catch (_) {}
        mode = null;
      }, 0);
    }
    // An entry left "manual" by a view this document never closed (r25 fix round 1, tester Low 1:
    // a reload with the view open kept {figZoom:true} and "manual", and pushes from it inherited
    // "manual"). Nothing else in the app sets "manual", so "auto" is the page's own setting. On
    // load the stale flag goes too (a reloaded view is not open); a Back or Forward onto such an
    // entry later only gets its setting back, as its flag still marks a view entry of this document.
    // r28 (tester Info 1 of r25): the reloaded entry is still one more than the page has, and the
    // first Back went to the same page under it (nothing visible). It now says so (figBelow: the
    // address and state of the entry under it, which push() copied), and that Back goes on past it
    // (skip below).
    function settle(strip) {
      try {
        const h = root.history;
        const st = h.state;
        if (strip && st && typeof st === "object" && st.figZoom) {
          const rest = own(st);
          rest.figBelow = { href: root.location.href, st: JSON.stringify(own(st)) };
          h.replaceState(rest, "", root.location.href);
        }
        if (h.scrollRestoration === "manual") h.scrollRestoration = "auto";
      } catch (_) {}
    }
    settle(true);
    // The entry on show, if it is such a reloaded one: its figBelow, and the history's length then
    // (a push from it since makes the length differ, and the entry under is no longer the next Back).
    function mark() {
      try {
        const b = root.history.state && root.history.state.figBelow;
        return b && typeof b === "object" && typeof b.st === "string" ? { href: b.href, st: b.st, n: root.history.length } : null;
      } catch (_) { return null; }
    }
    let below = mark();
    // A Back from a reloaded entry onto the same page under it (same address, same state): not a
    // step the user can see, so it goes one further, unseen by the workspace and the runner (that
    // Back ends no set; the next entry's popstate does what a Back from the page would). Not where
    // there is nothing further back: that Back stays as it was, seen by the workspace and the runner.
    // r29 (tester Low 1 of r28): the Navigation API's canGoBack and entries() count only this
    // site's run of entries, so canGoBack is false on the site's first entry even with another
    // site's page before it (a student from the ad, a search or a shared link). A history longer
    // than that run means such a page exists, and the Back goes on there, as a Back from this page
    // would. A fresh tab (the ad's in-app browser) has no entry outside the run and still stops.
    function skip(was) {
      try {
        const h = root.history, nav = root.navigation;
        if (!was || h.length !== was.n || root.location.href !== was.href || JSON.stringify(own(h.state)) !== was.st) return false;
        if (nav && nav.canGoBack === false && !(typeof nav.entries === "function" && h.length > nav.entries().length)) return false;
        h.back();
        return true;
      } catch (_) { return false; }
    }
    // The screen moved on under the view (tester, fix round 1: a timed paper's time ran out and
    // core/mock.js showed the results with the view still over them): its figure is gone or
    // hidden, so the view closes too and drops its history entry (closed()).
    let gone = null;
    function watchFig() {
      if (gone || typeof root.MutationObserver !== "function") return;
      gone = new root.MutationObserver(() => {
        if (dlg && dlg.open && from && (!from.isConnected || !from.getClientRects().length)) close();
      });
      gone.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "class", "style", "open"] });
    }
    // closed() at once, not on the close event: a tap on the button straight after must find the
    // history entry already on its way out (tester, fix round 1: that entry's Back closed the
    // reopened view).
    function close() { if (dlg && dlg.open) { dlg.close(); closed(); } }
    function closed() {
      if (!live) return;
      live = false;
      if (gone) { gone.disconnect(); gone = null; }
      if (pushed) {
        pushed = false;
        // Its own Back is eaten below; should it never come, a later real Back isn't.
        if (root.history.state && root.history.state.figZoom) { eat++; try { root.history.back(); setTimeout(() => { eat = 0; }, 2000); } catch (_) { eat--; } }
      }
      const to = from;
      from = null;
      if (to && to.isConnected && to.getClientRects().length) to.focus({ preventScroll: true });
    }
    // Capture on window runs before every other popstate listener (core/workspace.js, core/runner.js, track.js).
    // An earlier close's own Back comes first: reopened meanwhile, the view stays open and gets
    // its history entry now (open() held it back).
    root.addEventListener("popstate", (e) => {
      const was = below;
      below = mark();
      if (mode !== null) unhold();
      else if (!eat && !(dlg && dlg.open)) setTimeout(() => { if (mode === null && !(dlg && dlg.open)) settle(false); }, 0);
      if (eat > 0) { eat--; e.stopImmediatePropagation(); if (!eat && dlg && dlg.open && !pushed) push(); return; }
      if (dlg && dlg.open) { e.stopImmediatePropagation(); pushed = false; close(); return; }
      // Forward onto an old entry of ours: the same page, nothing to do.
      if (e.state && e.state.figZoom) { e.stopImmediatePropagation(); return; }
      if (skip(was)) e.stopImmediatePropagation();
    }, true);
    // r31 (tester Low 1 of r29): a page restored from the back/forward cache runs no load, and its
    // old below still has the length from before the student left (the site they went to added an
    // entry), so the next Back's skip failed its first test. Taken again from the entry on show.
    root.addEventListener("pageshow", (e) => { if (e.persisted) below = mark(); });
    // Before any app click listener: the figure's button, or the picture itself.
    root.addEventListener("click", (e) => {
      const t = e.target && e.target.closest ? e.target : null;
      if (!t) return;
      const btn = t.closest(".qt-fig-zoom") || (t.matches(".qt-fig > img") ? t.parentNode.querySelector(".qt-fig-zoom") : null);
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      open(btn);
    }, true);
    // The page's language changed: the buttons already drawn say it in the new one.
    const I = root.I18N;
    if (I && typeof I.onChange === "function") {
      I.onChange(() => {
        for (const b of doc.querySelectorAll(".qt-fig-zoom")) b.setAttribute("aria-label", figWord("fig.enlarge", "Enlarge figure"));
      });
    }
  })();
  // The choices that count as right: the key, plus every other choice a past
  // paper's key accepts for the same full marks (optionMarks, core/pyq.js: MSCE's
  // "2 OR 3" as [0, 2, 2, 0], UPSC's "C or D"). SCORING.marks already gives them
  // full marks; right/wrong must agree with it everywhere (tester 2026-12-08:
  // "Not quite. +2 marks"). A graded option below the top (MPSC's 1.5 of 2.5)
  // stays not right. o: a question or its answer record (records copy _pyq).
  function accepted(o) {
    const key = o ? o.correct : null;
    const om = o && o._pyq && o._pyq.optionMarks;
    if (!Array.isArray(om) || !om.length || !Number.isInteger(key)) return [key];
    const top = Math.max(...om);
    return om.map((m, i) => (i === key || (top > 0 && m >= top) ? i : -1)).filter(i => i >= 0);
  }
  const isAccepted = (o, i) => Number.isInteger(i) && accepted(o).includes(i);

  // Our words around a platform item in the page's language (core/i18n.js,
  // core/strings.js): the question area is content, which the page's translator
  // skips, so these ask for their own (tester B5). SAT's questions (no _bank)
  // stay English, as SAT's screens do. en: the English with {x} parts.
  function say(o, key, en, vals) {
    const I = root.I18N;
    if (platform(o) && I && typeof I.t === "function" && I.lang() !== "en") return I.t(key, vals);
    return vals ? en.replace(/\{(\w+)\}/g, (m, k) => (k in vals ? String(vals[k]) : m)) : en;
  }

  function result(q, resp) {
    const t = of(q);
    if (t.result) return t.result(q, resp);
    return { correct: !!t.score(q, resp), partial: null, chosen: resp.picked !== null && resp.picked !== undefined ? resp.picked : resp.response, hinted: !!resp.hinted };
  }

  function letter(i) { return String.fromCharCode(65 + i); }
  // Whether the exam numbers this item's options (a past paper whose pack config says
  // optionLabels "numeric", core/pyq.js: MSCE's 1-4, MPSC's booklets). o: a question or its record.
  function numbered(o) { return !!(o && o._pyq && root.PYQ && root.PYQ.optionStyle(o) === "numeric"); }
  // A choice's label for one item: A, B, C... or 1, 2, 3... where the exam numbers its options.
  // The numbers are ASCII on every page language: MSCE's Marathi booklets print the option markers
  // as "(1) (2) (3) (4)" in a Latin font beside the Devanagari text (2022 PSS Paper 2, Marathi
  // Set-A, p. 13, Q38; r15 round 2, which undid round 1's १-४). Every choice type uses it, the
  // two-answer ones too (r15: old Class 8 "select two" items read A-D).
  function lab(o, i) { return numbered(o) ? String(i + 1) : letter(i); }
  // lab as a value for say(): a number kept ASCII where core/i18n.js fill would make its digits
  // Devanagari ("पर्याय 3 खोडा", not "पर्याय ३ खोडा"); a letter as it is.
  function labVal(o, i) {
    const L = lab(o, i), I = root.I18N;
    return numbered(o) && I && typeof I.asIs === "function" ? I.asIs(L) : L;
  }
  // A choice's key hint: "Press A or 1"; a numbered choice has one key, "Press 1" (its digit key).
  function pressTitle(o, i) {
    return numbered(o) || i >= 9 ? say(o, "q.press", "Press {letter}", { letter: labVal(o, i) })
      : say(o, "q.pressOr", "Press {letter} or {n}", { letter: letter(i), n: i + 1 });
  }
  // Letters for every choice (up to 26), digits for the first nine.
  function optionKeys(k) {
    const keys = {};
    for (let i = 0; i < k && i < 26; i++) keys[letter(i).toLowerCase()] = i;
    for (let i = 0; i < k && i < 9; i++) keys[String(i + 1)] = i;
    return keys;
  }

  // The page's helpers (script.js): mathHtml, escapeHtml, filledTextHtml,
  // BLANK, rationaleText(code, option), guideFor(topic), testMode(), and the
  // handlers select(i), strike(i), input(inputEl).
  const UI = {};
  function ui(helpers) { Object.assign(UI, helpers); return UI; }

  function floor(name, k, rule, adjust) {
    if (root.SCORING) return root.SCORING.guessFloor(name, k, rule, adjust);
    // (core/scoring.js not loaded: the same rule)
    if (typeof rule === "number") return rule;
    if (rule === undefined && name === "numeric") return 0;
    return (adjust === undefined ? 0.88 : adjust) / (k > 1 ? k : 4);
  }

  // ── mcq-single: one right answer among k choices ──
  // Choices are buttons A, B, C… with a cross-out button each (Bluebook's
  // answer eliminator); letter or number keys pick one, Shift+letter crosses out.

  // Why the wrong choices are wrong: only choices whose distractor the build
  // knows how it was made carry a code (see coach.js); the others get no note
  // rather than a guess. The student's own wrong choice comes first.
  function notes(options, why, picked) {
    if (!Array.isArray(why) || !Array.isArray(options)) return [];
    const out = [];
    options.forEach((opt, i) => {
      const text = why[i] ? UI.rationaleText(why[i], opt) : "";
      if (text) out.push({ i, letter: letter(i), text, picked: i === picked });
    });
    return out.sort((a, b) => (b.picked ? 1 : 0) - (a.picked ? 1 : 0) || a.i - b.i);
  }
  function notesHtml(options, why, picked, topic) {
    const list = notes(options, why, picked);
    const guide = UI.guideFor(topic);
    if (!list.length && !guide) return "";
    return `<div class="feedback-why"><div class="why-title">Why the other choices are wrong</div>` +
      (list.length ? `<ul class="why-list">${list.map(n => `<li${n.picked ? ' class="why-picked"' : ""}><b class="why-letter">${n.letter}</b> <span>${UI.mathHtml(n.text)}${n.picked ? ' <span class="why-tag">(your answer)</span>' : ""}</span></li>`).join("")}</ul>` : "") +
      (guide ? `<p class="why-guide">${UI.escapeHtml(guide)}</p>` : "") + `</div>`;
  }

  // The choice buttons, each with its cross-out button, appended to el.
  // "Answer choices" for screen readers in the page's language: the question area is content, so
  // core/i18n.js doesn't translate inside it (tester B5). SAT's own screens stay English.
  function choicesLabel(el) {
    const sat = el && el.closest && el.closest("#quiz,#results,#testReport");
    const I = root.I18N;
    return !sat && I && typeof I.t === "function" ? I.t("common.answerChoices") : "Answer choices";
  }
  function choiceRows(el, q, options) {
    const doc = el.ownerDocument;
    options.forEach((opt, i) => {
      const L = lab(q, i);
      const row = doc.createElement("div");
      row.className = "option-row";
      const btn = doc.createElement("button");
      btn.type = "button";
      btn.className = "option";
      btn.setAttribute("data-idx", i);
      btn.setAttribute("aria-pressed", "false");
      // Numbered choices (MSCE's 1-4) have one key each, not "Press 1 or 1".
      const press = pressTitle(q, i);
      btn.innerHTML = `<span class="option-letter" title="${esc(press)}">${L}</span><span class="option-text">${q.options === options ? bothHtml(q, "options", i) : textHtml(q, opt)}</span><span class="sr-only struck-note"> ${esc(say(q, "q.struck", "(crossed out)"))}</span>`;
      btn.addEventListener("click", () => UI.select(i));
      const strike = doc.createElement("button");
      strike.type = "button";
      strike.className = "strike-btn";
      strike.setAttribute("data-idx", i);
      strike.addEventListener("click", () => UI.strike(i));
      row.append(btn, strike);
      el.appendChild(row);
    });
  }

  // Platform items carry their notes inline (content.en.why: one per choice,
  // "" where there is nothing to say), not coach codes. picked: an index or a list.
  function whyNotesHtml(q, options, why, picked, title) {
    if (!Array.isArray(why) || !Array.isArray(options)) return "";
    const chosen = Array.isArray(picked) ? picked : [picked];
    const list = options.map((opt, i) => ({ i, text: why[i] || "", picked: chosen.includes(i) })).filter(n => n.text)
      .sort((a, b) => (b.picked ? 1 : 0) - (a.picked ? 1 : 0) || a.i - b.i);
    if (!list.length) return "";
    return `<div class="feedback-why"><div class="why-title">${title}</div><ul class="why-list">` +
      list.map(n => `<li${n.picked ? ' class="why-picked"' : ""}><b class="why-letter">${lab(q, n.i)}</b> <span>${textHtml(q, n.text)}${n.picked ? ` <span class="why-tag">${esc(say(q, "q.yourAnswerTag", "(your answer)"))}</span>` : ""}</span></li>`).join("") +
      `</ul></div>`;
  }

  register("mcq-single", {
    typed: false,
    strikeable: true,
    notes, notesHtml,
    choices(q) { return q && Array.isArray(q.options) ? q.options.length : 0; },
    newStruck(q) { return q.options.map(() => false); },
    render(el, q) {
      el.setAttribute("aria-label", choicesLabel(el));
      el.innerHTML = "";
      choiceRows(el, q, q.options);
    },
    sync(el, q, st, view) {
      el.querySelectorAll(".option-row").forEach((row, i) => {
        const btn = row.querySelector(".option");
        const strike = row.querySelector(".strike-btn");
        const L = lab(q, i), V = labVal(q, i);
        const struck = st.struck[i];
        const selected = !view.answered && i === view.selected;
        btn.classList.toggle("selected", selected);
        btn.setAttribute("aria-pressed", selected ? "true" : "false");
        btn.classList.toggle("struck", struck && !btn.classList.contains("correct"));
        strike.hidden = view.answered;
        strike.setAttribute("aria-pressed", struck ? "true" : "false");
        strike.setAttribute("aria-label", struck ? say(q, "q.uncrossChoice", "Undo cross out of choice {letter}", { letter: V }) : say(q, "q.crossChoice", "Cross out choice {letter}", { letter: V }));
        // Shift+letter crosses out; Shift+digit types a symbol (script.js keys), so a numbered
        // choice's tooltip names no shortcut (r15 Marathi proofread: "(Shift+३)" was no key).
        strike.title = (struck ? say(q, "q.uncross", "Undo cross out") : say(q, "q.crossOne", "Cross out {letter}", { letter: V })) + (numbered(q) ? "" : " (Shift+" + L + ")");
        strike.innerHTML = struck ? "Undo" : `<span class="strike-letter" aria-hidden="true">${L}</span>`;
      });
      return view.selected !== null;
    },
    complete(st) { return st.selected !== null; },
    // A crossed-out choice can't be submitted.
    response(st, selected) {
      if (selected === null || st.struck[selected]) return null;
      const resp = { picked: selected, response: null };
      if (st.hinted) resp.hinted = true;
      return resp;
    },
    score(q, resp) { return isAccepted(q, resp.picked); },
    scoreSaved(q, a) { return isAccepted(q, a); },
    save(st) { return st.selected; },
    restore(st, a, struck) {
      st.selected = Number.isInteger(a) ? a : null;
      if (Array.isArray(struck)) st.struck = struck.map(Boolean).slice(0, st.struck.length);
    },
    fromSaved(a) { return { picked: Number.isInteger(a) ? a : null, response: null }; },
    key(q) { return q.correct; },
    markAnswered(el, q, answer) {
      el.querySelectorAll(".option").forEach((b, i) => {
        b.disabled = true;
        b.classList.remove("selected");
        b.classList.toggle("correct", isAccepted(q, i));
        b.classList.toggle("wrong", i === answer.picked && !answer.isCorrect);
      });
    },
    // A text with a blank is shown completed with the right choice.
    feedback(q, picked, topic) {
      if (platform(q)) return { lead: acceptedLead(q), notes: whyNotesHtml(q, q.options, q.why, picked, say(q, "q.whyWrong", "Why the other choices are wrong")) };
      const lead = q.passage && q.passage.includes(UI.BLANK)
        ? `<div class="feedback-filled"><span class="filled-label">Completed text</span> ${UI.filledTextHtml(q.passage, q.options[q.correct])}</div>` : "";
      return { lead, notes: notesHtml(q.options, q._why, picked, topic) };
    },
    yourAnswer(a) { return a.options[a.picked]; },
    rightAnswer(a) { const ok = accepted(a); return ok.length > 1 ? ok.map(i => a.options[i]).join(" / ") : a.options[a.correct]; },
    reviewOptionsHtml(a) {
      return a.options.map((opt, i) => {
        let cls = "detail-option";
        let tag = "";
        if (isAccepted(a, i)) { cls += " correct"; tag = " · correct answer"; }
        if (i === a.picked && !a.isCorrect) { cls += " wrong"; tag = " · your answer"; }
        else if (i === a.picked && a.isCorrect) { tag = " · your answer"; }
        const L = lab(a, i);
        const note = platform(a) ? (a.whyText && a.whyText[i]) || "" : a.why && a.why[i] ? UI.rationaleText(a.why[i], opt) : "";
        return `<div class="${cls}"><span class="detail-letter">${L}</span><span>${platform(a) ? bothHtml(a, "options", i) : textHtml(a, opt)}${tag ? '<span class="detail-tag">' + tag + '</span>' : ''}` +
          `${note ? '<span class="detail-why">' + textHtml(a, note) + '</span>' : ''}</span></div>`;
      }).join("");
    },
    reviewFilledHtml(a) {
      if (platform(a)) return "";
      return a.passage.includes(UI.BLANK) ? `<div class="detail-filled"><b>Completed text.</b> ${UI.filledTextHtml(a.passage, a.options[a.correct])}</div>` : "";
    },
    guessFloor(q, rule, adjust) { return floor("mcq-single", this.choices(q), rule, adjust); },
  });

  // ── numeric: a typed number (SAT student-produced response) ──
  // A text box instead of choices, with a live preview of exactly what will be
  // submitted. The rules are SAT's (spr.js, the College Board's): fractions or
  // decimals, up to 5 characters (6 for a negative), no mixed numbers or symbols.
  const S = () => root.SPR;

  function displayNumber(t) { return String(t).replace(/^-/, "−"); }
  // A parsed answer as it would print: −7/4 as a stacked fraction, decimals as typed.
  function valueHtml(p) {
    const sign = p.sign < 0 && p.num !== 0 ? "−" : "";
    if (p.kind === "fraction") {
      return `${sign}<span class="frac"><span>${p.num}</span><span class="sr-only"> over </span><span>${p.den}</span></span>`;
    }
    return UI.escapeHtml(sign + S().sanitize(p.text).text.replace(/^-/, ""));
  }
  // "7/4 (or 1.75)", and "4 or −4" when several values are right.
  function answerSummary(answers) {
    return (answers || []).map(a => {
      const forms = S().typedForms(a);
      const list = forms.length ? forms : [a];
      return displayNumber(list[0]) + (list.length > 1 ? " (or " + list.slice(1).map(displayNumber).join(", ") + ")" : "");
    }).join(" or ");
  }
  function previewHtml(text, dropped) {
    const p = S().preview(text);
    let html = `<span class="spr-preview-label">Answer preview:</span> `;
    if (p.empty) html += `<span class="spr-preview-empty">nothing entered yet</span>`;
    else if (p.valid) html += `<span class="spr-preview-value">${valueHtml(p)}</span>`;
    else html += `<span class="spr-preview-bad">${UI.escapeHtml(p.message)}</span>`;
    if (dropped) html += `<span class="spr-note">Only digits, a decimal point, a fraction bar (/) and a minus sign can be entered.</span>`;
    return html;
  }
  function updatePreview(doc, text, dropped) {
    const el = doc.getElementById("sprPreview");
    if (!el) return;
    el.innerHTML = previewHtml(text, dropped);
  }

  register("numeric", {
    typed: true,
    strikeable: false,
    displayNumber, valueHtml, answerSummary, previewHtml, updatePreview,
    choices() { return 0; },
    newStruck() { return []; },
    render(el, q, st) {
      el.setAttribute("aria-label", "Your answer");
      el.innerHTML = `
    <div class="spr">
      <label class="spr-label" for="sprInput">Your answer</label>
      <input id="sprInput" class="spr-input" type="text" autocomplete="off" autocorrect="off" autocapitalize="off"
        spellcheck="false" enterkeyhint="${UI.testMode() ? "next" : "done"}" aria-describedby="sprPreview" />
      <div id="sprPreview" class="spr-preview" aria-live="polite"></div>
      <details class="spr-help">
        <summary>How to enter your answer</summary>
        <ul>
          <li>Type a whole number, a decimal or a fraction, such as 12, 3.5 or 7/2. Start a negative answer with a minus sign.</li>
          <li>You can use up to 5 characters, or 6 for a negative answer.</li>
          <li>Fractions don't need to be reduced. If a fraction doesn't fit, enter its decimal instead.</li>
          <li>If a decimal has more digits than fit, round or cut it off, but fill every space: 2/3 is .6666 or .6667, not .67.</li>
          <li>Mixed numbers aren't accepted: enter 3 1/2 as 7/2 or 3.5.</li>
          <li>Leave out symbols such as $, % and commas.</li>
        </ul>
      </details>
    </div>`;
      const doc = el.ownerDocument;
      const input = doc.getElementById("sprInput");
      input.value = st.answer ? st.answer.response : st.response;
      input.addEventListener("input", () => UI.input(input));
      updatePreview(doc, input.value, false);
    },
    // Typing: the box keeps only what can be entered (SPR.clean).
    input(input, st) {
      const cleaned = S().clean(input.value);
      if (cleaned.text !== input.value) {
        input.value = cleaned.text;
        input.setSelectionRange(cleaned.text.length, cleaned.text.length);
      }
      st.response = cleaned.text;
      updatePreview(input.ownerDocument, st.response, cleaned.dropped);
    },
    sync(el, q, st, view) {
      const input = el.ownerDocument.getElementById("sprInput");
      if (input) input.disabled = view.answered;
      return S().preview(st.response).valid;
    },
    complete(st) { return S().preview(st.response).valid; },
    response(st) {
      if (!S().preview(st.response).valid) return null;
      return { picked: null, response: S().sanitize(st.response).text };
    },
    score(q, resp) { return S().check(resp.response, q.answers, q.tolerance); },
    scoreSaved(q, a) { return S().check(String(a), q.answers, q.tolerance); },
    save(st) { return st.response || null; },
    restore(st, a) { st.response = typeof a === "string" ? a : ""; },
    fromSaved(a) { return { picked: null, response: typeof a === "string" ? a : null }; },
    key() { return null; },
    markAnswered(el, q, answer) {
      const input = el.ownerDocument.getElementById("sprInput");
      if (input) { input.disabled = true; input.value = answer.response; }
      const box = el.querySelector(".spr");
      if (box) { box.classList.toggle("correct", answer.isCorrect); box.classList.toggle("wrong", !answer.isCorrect); }
    },
    feedback(q) {
      return {
        lead: `<div class="feedback-answer">${q.answers.length > 1 ? "Correct answers" : "Correct answer"}: <b>${UI.escapeHtml(answerSummary(q.answers))}</b></div>`,
        notes: "",
      };
    },
    yourAnswer(a) { return displayNumber(a.response); },
    rightAnswer(a) { return answerSummary(a.answers); },
    reviewOptionsHtml(a, omitted, yourAns, rightAns) {
      return `<div class="detail-option correct"><span class="detail-letter">✓</span><span>${UI.escapeHtml(rightAns)}<span class="detail-tag"> · correct answer</span></span></div>` +
        (omitted ? "" : `<div class="detail-option${a.isCorrect ? "" : " wrong"}"><span class="detail-letter">✎</span><span>${UI.escapeHtml(yourAns)}<span class="detail-tag"> · your answer</span></span></div>`);
    },
    reviewFilledHtml() { return ""; },
    guessFloor(q, rule, adjust) { return floor("numeric", 0, rule, adjust); },
  });

  // ══ Platform question types (E2.2) ══
  // Items from the platform banks (content/SCHEMA.md "Question types"); script.js
  // runs them the way it runs mcq-single: choose, submit, feedback with the
  // explanation, answer review. Labels follow content/SCHEMA.md "Statement
  // labels": choices A, B, C…; statements 1, 2, 3…; List I A, B, C… and List II
  // I, II, III… (or 1, 2, 3… when the options name them so); "how many pairs"
  // rows 1, 2, 3…; blanks (i), (ii), (iii).
  const MCQ = types["mcq-single"];
  const QC_OPTIONS = ["Quantity A is greater", "Quantity B is greater", "The two quantities are equal", "The relationship cannot be determined from the information given"];
  const PART_FIELDS = ["assertion", "reason", "statements", "listI", "listII", "quantityA", "quantityB", "blanks", "stimulus"];

  function roman(n) {
    let out = "";
    for (const [v, r] of [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]) {
      while (n >= v) { out += r; n -= v; }
    }
    return out;
  }
  // "A", "A and C", "A, C and D"
  // o: the item, for the page's language (say).
  function listWords(items, o) {
    return items.length <= 1 ? items.join("") : items.slice(0, -1).join(", ") + " " + say(o, "q.and", "and") + " " + items[items.length - 1];
  }
  function keyTitle(i, o) { return i < 9 ? say(o, "q.pressOr", "Press {letter} or {n}", { letter: letter(i), n: i + 1 }) : say(o, "q.press", "Press {letter}", { letter: letter(i) }); }
  // "Correct answers: 2 / 4" when a past paper's key accepts more than one choice (accepted).
  function acceptedLead(q) {
    const ok = accepted(q);
    if (ok.length < 2) return "";
    return `<div class="feedback-answer">${esc(say(q, "q.correctAnswers", "Correct answers"))}: <b>${ok.map(i => lab(q, i)).join(" / ")}</b></div>`;
  }
  // Guessing floor of a type whose blind-guess chance isn't 1/k: a pack's number
  // wins, else the same autoAdjust share of the real chance (core/scoring.js).
  function floorChance(chance, rule, adjust) {
    if (typeof rule === "number") return rule;
    return (adjust === undefined ? 0.88 : adjust) * chance;
  }

  // The last line of a statement or pairs stem asks the question ("How many of
  // the above…"), so it shows after the list; the lines before introduce it.
  function splitAsk(o) {
    const s = String(o.question || "");
    const at = s.lastIndexOf("\n");
    return at < 0 ? { lead: s, ask: "" } : { lead: s.slice(0, at).trim(), ask: s.slice(at + 1).trim() };
  }
  function askHtml(o) {
    const ask = splitAsk(o).ask;
    return ask ? `<p class="qt-ask">${textHtml(o, ask)}</p>` : "";
  }

  // A choice button for the types that pick more than one (or one per blank):
  // the same .option look and keys as mcq-single, no cross-out, and a tag that
  // says in words how it was marked once answered.
  function toggleButton(doc, o, i, text, box) {
    const btn = doc.createElement("button");
    btn.type = "button";
    btn.className = "option qt-toggle";
    btn.setAttribute("data-idx", i);
    btn.setAttribute("aria-pressed", "false");
    btn.innerHTML = `<span class="option-letter${box ? " qt-box" : ""}" title="${esc(pressTitle(o, i))}">${lab(o, i)}</span><span class="option-text">${textHtml(o, text)}<span class="qt-mark"></span></span>`;
    btn.addEventListener("click", () => UI.select(i));
    return btn;
  }
  function markToggle(btn, keyed, chosen, o) {
    btn.disabled = true;
    btn.classList.remove("selected");
    btn.setAttribute("aria-pressed", "false");
    btn.classList.toggle("correct", keyed);
    btn.classList.toggle("wrong", chosen && !keyed);
    btn.classList.toggle("qt-chosen", chosen);
    btn.classList.toggle("qt-missed", keyed && !chosen);
    const mark = btn.querySelector(".qt-mark");
    if (mark) mark.textContent = chosen ? " · " + (keyed ? say(o, "q.markChosenRight", "your choice, correct") : say(o, "q.markChosenWrong", "your choice, wrong")) : keyed ? " · " + say(o, "q.markMissed", "correct, not chosen") : "";
  }
  function detailOption(a, i, text, keyed, chosen) {
    let cls = "detail-option";
    const tags = [];
    // Asked for in the page's language (r.tagRight / r.tagYours): the page's translator only
    // matches one tag at a time, so "· correct answer · your answer" came out half English (r11).
    if (keyed) { cls += " correct"; tags.push(say(a, "r.tagRight", "· correct answer")); }
    if (chosen) { if (!keyed) cls += " wrong"; tags.push(say(a, "r.tagYours", "· your answer")); }
    const note = (a.whyText && a.whyText[i]) || "";
    return `<div class="${cls}"><span class="detail-letter">${lab(a, i)}</span><span>${textHtml(a, text)}${tags.length ? '<span class="detail-tag"> ' + esc(tags.join(" ")) + "</span>" : ""}` +
      `${note ? '<span class="detail-why">' + textHtml(a, note) + "</span>" : ""}</span></div>`;
  }

  // ── Single answer with a structured stem ──
  // assertion-reason, statement-count, match-list, quant-comparison: mcq-single's
  // choices (keys, cross-out, scoring), under the parts the type lays out. The
  // choices stay in the order they come: statement-count and assertion-reason
  // lists are shipped as written, and quant-comparison's four never move.
  function singleLike(name, spec) {
    const opts = spec.options || ((q) => q.options || []);
    const impl = register(name, {
      typed: false,
      strikeable: true,
      recordOptions: opts,
      choices(q) { return opts(q).length; },
      newStruck(q) { return opts(q).map(() => false); },
      render(el, q) {
        el.setAttribute("aria-label", spec.label);
        el.innerHTML = spec.partsHtml(q, false) + `<div class="qt-choices" role="group" aria-label="${choicesLabel(el)}"></div>`;
        choiceRows(el.querySelector(".qt-choices"), q, opts(q));
      },
      sync: MCQ.sync,
      complete: MCQ.complete,
      response: MCQ.response,
      result(q, resp) { return { correct: isAccepted(q, resp.picked), partial: null, chosen: resp.picked, hinted: !!resp.hinted }; },
      score(q, resp) { return isAccepted(q, resp.picked); },
      scoreSaved: MCQ.scoreSaved,
      save: MCQ.save,
      restore: MCQ.restore,
      fromSaved: MCQ.fromSaved,
      key: MCQ.key,
      markAnswered: MCQ.markAnswered,
      feedback(q, picked) {
        return { lead: (spec.lead ? spec.lead(q) : "") + acceptedLead(q), notes: whyNotesHtml(q, opts(q), q.why, picked, say(q, "q.whyWrong", "Why the other choices are wrong")) };
      },
      yourAnswer(a) { return (a.options || [])[a.picked]; },
      rightAnswer(a) { const ok = accepted(a); return ok.length > 1 ? ok.map(i => (a.options || [])[i]).join(" / ") : (a.options || [])[a.correct]; },
      reviewOptionsHtml(a) { return `<div class="qt-review-parts">${spec.partsHtml(a, true)}</div>` + MCQ.reviewOptionsHtml(a); },
      reviewFilledHtml() { return ""; },
      guessFloor(q, rule, adjust) { return floor(name, opts(q).length, rule, adjust); },
    });
    if (spec.stemHtml) impl.stemHtml = spec.stemHtml;
    // The parts on their own (core/qlink.js lays out a question link's card with its own choice buttons).
    impl.partsHtml = spec.partsHtml;
    return impl;
  }

  // assertion-reason: Assertion (A) and Reason (R), then the standard answers.
  function arHtml(o) {
    return `<dl class="qt-ar">` +
      `<div class="qt-ar-row"><dt>Assertion (A)</dt><dd>${textHtml(o, o.assertion)}</dd></div>` +
      `<div class="qt-ar-row"><dt>Reason (R)</dt><dd>${textHtml(o, o.reason)}</dd></div></dl>`;
  }
  singleLike("assertion-reason", { label: "Assertion, reason and answer choices", partsHtml: arHtml });

  // statement-count: statements numbered 1, 2, 3… (explanations say "statement 2").
  // In the review, the statements that hold (key.statementsTrue) are tagged.
  function statementsHtml(o, review) {
    const holds = review && Array.isArray(o.statementsTrue) ? o.statementsTrue : null;
    return `<ol class="qt-statements" aria-label="Statements">` + (o.statements || []).map((s, i) =>
      `<li class="qt-statement${holds && holds.includes(i) ? " holds" : ""}"><span class="qt-num" aria-hidden="true">${i + 1}.</span>` +
      `<span class="qt-item-text"><span class="sr-only">Statement ${i + 1}: </span>${textHtml(o, s)}${holds && holds.includes(i) ? ' <span class="qt-tag">(holds)</span>' : ""}</span></li>`).join("") +
      `</ol>` + (review ? "" : askHtml(o));
  }
  singleLike("statement-count", {
    label: "Statements and answer choices",
    partsHtml: statementsHtml,
    stemHtml: (q) => textHtml(q, splitAsk(q).lead),
    lead: (q) => Array.isArray(q.statementsTrue)
      ? `<div class="feedback-answer">${q.statementsTrue.length ? "Statements that hold: <b>" + listWords(q.statementsTrue.map(i => String(i + 1))) + "</b>" : "None of the statements holds."}</div>` : "",
  });

  // match-list: List I lettered A, B, C…, List II numbered I, II, III… (or 1, 2,
  // 3… when the options are written "A-5, B-6"), side by side from 768px and
  // one under the other on phones. "How many pairs" items (each List I entry
  // paired with the List II entry in its row) show numbered rows: pair 1, 2, 3…
  function matchStyle(o) {
    const options = o.options || [];
    const coded = options.length > 0 && options.every(s => /^\s*[A-Z]\s*[-–]\s*([IVXL]+|\d+)\b/.test(String(s)));
    if (!coded && /\bpairs?\b/i.test(String(o.question || "")) && (o.listI || []).length === (o.listII || []).length) return "pairs";
    return coded && options.every(s => /^\s*[A-Z]\s*[-–]\s*\d/.test(String(s))) ? "digits" : "roman";
  }
  function matchHtml(o, review) {
    const style = matchStyle(o);
    const I = o.listI || [], II = o.listII || [];
    let html;
    if (style === "pairs") {
      html = `<table class="qt-pairs"><caption class="sr-only">Pairs</caption><thead><tr><th scope="col" class="qt-num"><span class="sr-only">Pair</span></th>` +
        `<th scope="col">List I</th><th scope="col">List II</th></tr></thead><tbody>` +
        I.map((s, i) => `<tr><th scope="row" class="qt-num">${i + 1}</th><td>${textHtml(o, s)}</td><td>${textHtml(o, II[i])}</td></tr>`).join("") + `</tbody></table>`;
    } else {
      const list = (title, items, label) => `<div class="qt-list" role="group" aria-label="${title}"><div class="qt-list-title" aria-hidden="true">${title}</div><ul>` +
        items.map((s, i) => `<li><span class="qt-num" aria-hidden="true">${label(i)}</span><span class="qt-item-text"><span class="sr-only">${label(i)}: </span>${textHtml(o, s)}</span></li>`).join("") + `</ul></div>`;
      html = `<div class="qt-lists">` + list("List I", I, letter) + list("List II", II, style === "digits" ? (i) => String(i + 1) : (i) => roman(i + 1)) + `</div>`;
    }
    return html + (review ? "" : askHtml(o));
  }
  singleLike("match-list", {
    label: "Lists and answer choices",
    partsHtml: matchHtml,
    stemHtml: (q) => textHtml(q, splitAsk(q).lead),
  });

  // quant-comparison: Quantity A beside Quantity B (any centred information is
  // the stem), and the four fixed answers in their fixed order.
  function qcHtml(o) {
    return `<div class="qt-qc" role="group" aria-label="Quantities">` +
      `<div class="qt-qc-col"><div class="qt-qc-title">Quantity A</div><div class="qt-qc-val">${textHtml(o, o.quantityA)}</div></div>` +
      `<div class="qt-qc-col"><div class="qt-qc-title">Quantity B</div><div class="qt-qc-val">${textHtml(o, o.quantityB)}</div></div></div>`;
  }
  singleLike("quant-comparison", { label: "Quantities and answer choices", partsHtml: qcHtml, options: () => QC_OPTIONS });

  // ── Several answers: mcq-multi (one or more), select-two (exactly two) ──
  // Each choice toggles; Submit is ready with at least one (exactly two). The
  // result gives partial information (right, wrong, missed) for a marking
  // scheme to use later (E2.3); here an answer is right only when it is exact:
  // the key, or one of the other sets the exam also accepts (q.acceptSets,
  // content/SCHEMA.md key.acceptSets).
  function picksOf(st) { return Array.isArray(st.picks) ? st.picks : (st.picks = []); }
  function multiResult(key, chosen, hinted) {
    const k = Array.isArray(key) ? key : [];
    const c = Array.isArray(chosen) ? chosen : [];
    const right = c.filter(i => k.includes(i)).length;
    const wrong = c.length - right, missed = k.length - right;
    return { correct: c.length > 0 && wrong === 0 && missed === 0, partial: { right, wrong, missed, of: k.length }, chosen: c.slice(), hinted: !!hinted };
  }
  // Every answer set that is right: the key, then any other set the exam also accepts (key.acceptSets,
  // e.g. MSCE's "1&3 | 1&4 | 3&4"). o: a question or its answer record (recordExtra copies acceptSets).
  function answerSets(o) {
    const key = o && Array.isArray(o.correct) ? o.correct : [];
    const more = o && Array.isArray(o.acceptSets) ? o.acceptSets.filter(Array.isArray) : [];
    return [key].concat(more);
  }
  // The set an answer is judged against: the one it equals, else the closest (most right, then fewest
  // wrong, then fewest missed; the key on a tie), so partial counts and the marks on the choices say
  // "correct" for the set the student was nearest to. { set, result }.
  function multiJudge(o, chosen, hinted) {
    let best = null;
    for (const set of answerSets(o)) {
      const r = multiResult(set, chosen, hinted);
      if (r.correct) return { set, result: r };
      const p = r.partial, b = best && best.result.partial;
      if (!best || p.right > b.right || (p.right === b.right && (p.wrong < b.wrong || (p.wrong === b.wrong && p.missed < b.missed)))) best = { set, result: r };
    }
    return best;
  }
  // "MSCE accepted any of these answers: 351 and 347; 351 and 117; 347 and 117." for an item with
  // acceptSets (the examiner from core/pyq.js acceptedBy; an item of ours names nobody); "" otherwise.
  function acceptSetsText(o) {
    const sets = answerSets(o);
    if (sets.length < 2) return "";
    // As choicesText (option texts when short, else their labels: letters, or the exam's numbers), with "and" in the page's language.
    // The list has words or "; " in it, so core/i18n.js fill leaves its digits ASCII (lab).
    const opts = o.options || [], short = opts.every(x => String(x).length <= 40);
    const list = sets.map(s => listWords(s.filter(i => i >= 0 && i < opts.length).map(i => (short ? opts[i] : lab(o, i))), o)).join("; ");
    const body = o && o._pyq && root.PYQ && root.PYQ.acceptedBy ? root.PYQ.acceptedBy(o) : null;
    return body ? say(o, "q.acceptSets", "{body} accepted any of these answers: {sets}.", { body, sets: list })
      : say(o, "q.acceptSetsAny", "Any of these answers is accepted: {sets}.", { sets: list });
  }
  // Answers in words: the choices themselves when they are all short (GRE
  // words), else their labels (letters, or the exam's numbers: lab).
  function choicesText(a, list) {
    const opts = a.options || [];
    const idx = (Array.isArray(list) ? list : []).filter(i => i >= 0 && i < opts.length);
    const short = opts.every(o => String(o).length <= 40);
    // "and" in the page's language (it read "१ and ३" on a Marathi page, r15).
    return listWords(idx.map(i => short ? opts[i] : lab(a, i)), a);
  }
  function partialText(p, o) {
    if (!p) return "";
    const bits = [p.of === 1 ? say(o, "q.rightOf1", "{right} of {of} right answer chosen", p) : say(o, "q.rightOf", "{right} of {of} right answers chosen", p)];
    if (p.wrong) bits.push(p.wrong === 1 ? say(o, "q.wrongChoice1", "{wrong} wrong choice", p) : say(o, "q.wrongChoices", "{wrong} wrong choices", p));
    return bits.join(", ");
  }
  function multiLike(name, spec) {
    // spec.exact: the number of picks an answer must have (a number, or q => number; 0 for "one or
    // more"). complete/response get q from their callers; without it, exact(q) sees undefined.
    const need = (q) => (typeof spec.exact === "function" ? spec.exact(q) : spec.exact) || 0;
    const ready = (n, q) => { const k = need(q); return k ? n === k : n >= 1; };
    return register(name, {
      typed: false,
      strikeable: false,
      recordOptions: (q) => q.options,
      choices(q) { return q.options.length; },
      newStruck() { return []; },
      render(el, q) {
        const label = esc(spec.label(q));
        el.setAttribute("aria-label", spec.label(q));
        el.innerHTML = `<p class="qt-instruction">${esc(spec.instruction(q))}</p><div class="qt-choices qt-multi" role="group" aria-label="${label}"></div><p class="qt-count" aria-live="polite"></p>`;
        const box = el.querySelector(".qt-multi");
        q.options.forEach((opt, i) => box.appendChild(toggleButton(el.ownerDocument, q, i, opt, true)));
      },
      choose(st, i) {
        const p = picksOf(st);
        const at = p.indexOf(i);
        if (at >= 0) p.splice(at, 1);
        else { p.push(i); p.sort((x, y) => x - y); }
        st.selected = i;
      },
      sync(el, q, st, view) {
        const p = picksOf(st);
        if (!view.answered) {
          el.querySelectorAll(".qt-multi .option").forEach((btn, i) => {
            btn.classList.toggle("selected", p.includes(i));
            btn.setAttribute("aria-pressed", p.includes(i) ? "true" : "false");
          });
          const count = el.querySelector(".qt-count");
          if (count) count.textContent = spec.countText(p.length, q);
        }
        return ready(p.length, q);
      },
      complete(st, q) { return ready(picksOf(st).length, q); },
      response(st, selected, q) {
        const p = picksOf(st);
        if (!ready(p.length, q)) return null;
        const resp = { picked: p.slice(), response: null };
        if (st.hinted) resp.hinted = true;
        return resp;
      },
      result(q, resp) { return multiJudge(q, resp.picked, resp.hinted).result; },
      score(q, resp) { return multiJudge(q, resp.picked).result.correct; },
      scoreSaved(q, a) { return multiJudge(q, a).result.correct; },
      // A timed paper keeps a saved pair while the screen shows one or three picks (only a
      // complete pair is saved, r16), so it says so: the line core/mock.js shows, or "" (r17).
      keptNote(q, saved, st) {
        const p = picksOf(st);
        if (need(q) !== 2 || ready(p.length, q) || !Array.isArray(saved) || saved.length !== 2) return "";
        if (JSON.stringify(p) === JSON.stringify(saved)) return "";
        const I = root.I18N, list = listWords(saved.map(i => lab(q, i)), q);
        // The option numbers stay ASCII in Marathi too (labVal); "1 आणि 3" isn't digits-only, but asIs says so.
        return say(q, "q.keptPair", "Your saved answer ({list}) is kept until you pick two. To remove it, use Clear response.",
          { list: numbered(q) && I && typeof I.asIs === "function" ? I.asIs(list) : list });
      },
      save(st) { const p = picksOf(st); return p.length ? p.slice() : null; },
      restore(st, a) { st.picks = Array.isArray(a) ? a.filter(Number.isInteger) : []; },
      fromSaved(a) { return { picked: Array.isArray(a) && a.length ? a.slice() : null, response: null }; },
      key(q) { return q.correct.slice(); },
      // With acceptSets, the choices are marked against the set the answer was judged by (the one it
      // equals, else the closest), and a note lists every accepted set.
      markAnswered(el, q, answer) {
        const chosen = Array.isArray(answer.picked) ? answer.picked : [];
        const j = multiJudge(q, chosen);
        el.querySelectorAll(".qt-multi .option").forEach((b, i) => markToggle(b, j.set.includes(i), chosen.includes(i), q));
        const count = el.querySelector(".qt-count");
        if (count) count.textContent = partialText(j.result.partial, q);
      },
      feedback(q, picked) {
        const j = multiJudge(q, picked);
        const note = acceptSetsText(q);
        return {
          lead: `<div class="feedback-answer">${esc(j.set.length > 1 ? say(q, "q.correctAnswers", "Correct answers") : say(q, "q.correctAnswer", "Correct answer"))}: <b>${listWords(j.set.map(i => lab(q, i)), q)}</b>. <span class="qt-partial">${esc(partialText(j.result.partial, q))}.</span></div>` +
            (note ? `<div class="feedback-answer qt-accept-sets">${esc(note)}</div>` : ""),
          notes: whyNotesHtml(q, q.options, q.why, picked, say(q, "q.notesChoices", "Notes on the choices")),
        };
      },
      yourAnswer(a) { return choicesText(a, a.picked); },
      rightAnswer(a) { const sets = answerSets(a); return sets.length > 1 ? sets.map(s => choicesText(a, s)).join(" / ") : choicesText(a, a.correct); },
      reviewOptionsHtml(a, omitted) {
        const chosen = Array.isArray(a.picked) ? a.picked : [];
        const j = multiJudge(a, chosen), note = acceptSetsText(a);
        return (omitted ? "" : `<div class="qt-review-summary">${esc(partialText(j.result.partial, a))}</div>`) +
          (note ? `<div class="qt-review-summary qt-accept-sets">${esc(note)}</div>` : "") +
          (a.options || []).map((opt, i) => detailOption(a, i, opt, j.set.includes(i), chosen.includes(i))).join("");
      },
      reviewFilledHtml() { return ""; },
      // A blind guess is right for any accepted set.
      guessFloor(q, rule, adjust) { return floorChance(Math.min(1, spec.chance(q.options.length) * answerSets(q).length), rule, adjust); },
    });
  }
  // An mcq-multi item that is a "choose two" item: MSCE's old Class 8 two-answer items (booklet:
  // "Select two correct alternatives"; msse-7's msse-pss-two-correct marking, the only mcq-multi
  // items on a numbered-option exam), whose key and every accepted set are pairs. Read from the
  // item's exam (numbered) and key, not its text. JEE's lettered multi-correct items stay "all that apply".
  function choosesTwo(q) {
    return numbered(q) && Array.isArray(q.correct) && answerSets(q).every(s => s.length === 2);
  }
  // The instruction, the group's label and the count in the page's language (tester r15 bug 3: English on mr pages).
  const twoSpec = {
    label: (q) => say(q, "q.selectTwoLabel", "Answer choices: select two"),
    instruction: (q) => say(q, "q.selectTwo", "Select two answers."),
    countText: (n, q) => n > 2 ? say(q, "q.selectedOver2", "{n} selected: select exactly two", { n }) : say(q, "q.selectedOf2", "{n} of 2 selected", { n }),
  };
  // A choose-two item behaves as select-two (r16, tester r15 bug 1): MSCE marks only the exact pair,
  // so one or three picks can only score 0; Submit / Save waits for two, and a third pick is warned.
  // Its guessing chance stays mcq-multi's (that is how the item was calibrated).
  multiLike("mcq-multi", {
    exact: (q) => (q && choosesTwo(q) ? 2 : 0),
    label: (q) => choosesTwo(q) ? twoSpec.label(q) : say(q, "q.selectAllLabel", "Answer choices: select all that apply"),
    instruction: (q) => choosesTwo(q) ? twoSpec.instruction(q) : say(q, "q.selectAll", "Select all the answers that apply."),
    countText: (n, q) => choosesTwo(q) ? twoSpec.countText(n, q) : n ? say(q, "q.selectedN", "{n} selected", { n }) : "",
    chance: (k) => 1 / (Math.pow(2, k) - 1),
  });
  multiLike("select-two", {
    exact: 2,
    label: twoSpec.label,
    instruction: twoSpec.instruction,
    countText: twoSpec.countText,
    chance: (k) => 2 / (k * (k - 1)),
  });

  // ── multi-blank: one choice per blank (GRE text completion) ──
  // The stem marks blanks {{1}}, {{2}}…; each blank has its own column of
  // choices. Letters run on across the columns (A-C, D-F, G-I, as on the GRE),
  // so the letter and number keys reach every choice. Right only when every
  // blank is right; the result counts the right blanks.
  function blankLabel(b, n) { return n > 1 ? "(" + roman(b + 1).toLowerCase() + ")" : ""; }
  function blankMarkHtml(b, n) {
    const L = blankLabel(b, n);
    return `<span class="qt-blank-mark" data-blank="${b}">${L ? `<span class="qt-blank-label">${L}</span>` : ""}<span class="qt-blank-line" aria-hidden="true"></span><span class="sr-only"> blank${L ? " " + L : ""}</span></span>`;
  }
  function blankStarts(o) {
    const starts = [];
    let n = 0;
    for (const b of o.blanks || []) { starts.push(n); n += b.length; }
    return { starts, total: n };
  }
  function blanksOf(st, q) {
    if (!Array.isArray(st.blanks) || (q && st.blanks.length !== q.blanks.length)) st.blanks = q ? q.blanks.map(() => null) : [];
    return st.blanks;
  }
  function blanksDone(list) { return Array.isArray(list) && list.length > 0 && list.every(Number.isInteger); }
  // The stem's text with every blank filled (picks: a choice index per blank),
  // the fills marked; only the paragraphs that have blanks (not "Choose the best
  // entry for each blank").
  function filledBlanksHtml(o, picks) {
    const paras = String(o.question || "").split(/\n\s*\n/).filter(p => /\{\{\d\}\}/.test(p));
    return paras.map(p => p.split(/(\{\{\d\}\})/).map(part => {
      const m = /^\{\{(\d)\}\}$/.exec(part);
      if (!m) return textHtml(o, part);
      const b = Number(m[1]) - 1;
      const choice = o.blanks && o.blanks[b] ? o.blanks[b][picks[b]] : undefined;
      return choice === undefined ? blankMarkHtml(b, o.blanks ? o.blanks.length : 1) : `<mark>${textHtml(o, choice)}</mark>`;
    }).join("")).join(" ");
  }
  function blanksResult(q, picks, hinted) {
    const key = q.correct || [];
    const p = Array.isArray(picks) ? picks : [];
    const right = key.filter((k, b) => p[b] === k).length;
    return { correct: blanksDone(p) && right === key.length, partial: { right, wrong: key.length - right, missed: 0, of: key.length }, chosen: p.slice(), hinted: !!hinted };
  }
  function blanksText(a, picks) {
    const n = (a.blanks || []).length;
    const p = Array.isArray(picks) ? picks : [];
    return (a.blanks || []).map((choices, b) => (n > 1 ? blankLabel(b, n) + " " : "") + (choices[p[b]] !== undefined ? choices[p[b]] : "—")).join("; ");
  }
  register("multi-blank", {
    typed: false,
    strikeable: false,
    choices(q) { return blankStarts(q).total; },
    newStruck() { return []; },
    stemHtml(q) { return textHtml(q, q.question); },
    render(el, q) {
      const n = q.blanks.length;
      el.setAttribute("aria-label", n > 1 ? "Answer choices for each blank" : "Answer choices for the blank");
      el.innerHTML = "";
      const doc = el.ownerDocument;
      const { starts } = blankStarts(q);
      const cols = doc.createElement("div");
      cols.className = "qt-blank-cols" + (n > 1 ? " qt-blank-cols-" + n : "");
      q.blanks.forEach((choices, b) => {
        const fs = doc.createElement("fieldset");
        fs.className = "qt-blank-group";
        fs.innerHTML = `<legend class="qt-blank-legend">${n > 1 ? "Blank " + blankLabel(b, n) : "Blank"}</legend><div class="qt-choices"></div>`;
        const box = fs.querySelector(".qt-choices");
        choices.forEach((c, j) => {
          const btn = toggleButton(doc, q, starts[b] + j, c, false);
          btn.setAttribute("data-blank", b);
          box.appendChild(btn);
        });
        cols.appendChild(fs);
      });
      el.appendChild(cols);
    },
    // One choice per blank: a click or key picks it for its blank (picking it again keeps it).
    choose(st, i, q) {
      if (!q) return;
      const { starts } = blankStarts(q);
      let b = starts.length - 1;
      while (b > 0 && i < starts[b]) b--;
      blanksOf(st, q)[b] = i - starts[b];
      st.selected = i;
    },
    sync(el, q, st, view) {
      const picks = blanksOf(st, q);
      if (!view.answered) {
        const { starts } = blankStarts(q);
        el.querySelectorAll(".qt-blank-group .option").forEach((btn) => {
          const i = Number(btn.getAttribute("data-idx")), b = Number(btn.getAttribute("data-blank"));
          const on = picks[b] === i - starts[b];
          btn.classList.toggle("selected", on);
          btn.setAttribute("aria-pressed", on ? "true" : "false");
        });
      }
      return blanksDone(picks);
    },
    complete(st) { return blanksDone(st.blanks); },
    response(st) {
      if (!blanksDone(st.blanks)) return null;
      const resp = { picked: st.blanks.slice(), response: null };
      if (st.hinted) resp.hinted = true;
      return resp;
    },
    result(q, resp) { return blanksResult(q, resp.picked, resp.hinted); },
    score(q, resp) { return blanksResult(q, resp.picked).correct; },
    scoreSaved(q, a) { return blanksResult(q, a).correct; },
    save(st) { return Array.isArray(st.blanks) && st.blanks.some(Number.isInteger) ? st.blanks.slice() : null; },
    restore(st, a) { if (Array.isArray(a)) st.blanks = a.map(x => (Number.isInteger(x) ? x : null)); },
    fromSaved(a) { return { picked: Array.isArray(a) && blanksDone(a) ? a.slice() : null, response: null }; },
    key(q) { return q.correct.slice(); },
    markAnswered(el, q, answer) {
      const { starts } = blankStarts(q);
      const picks = Array.isArray(answer.picked) ? answer.picked : [];
      el.querySelectorAll(".qt-blank-group .option").forEach((btn) => {
        const i = Number(btn.getAttribute("data-idx")), b = Number(btn.getAttribute("data-blank"));
        markToggle(btn, q.correct[b] === i - starts[b], picks[b] === i - starts[b], q);
      });
    },
    feedback(q, picked) {
      const r = blanksResult(q, picked);
      const n = q.blanks.length;
      return {
        lead: `<div class="feedback-filled"><span class="filled-label">Completed text</span> ${filledBlanksHtml(q, q.correct)}</div>` +
          (n > 1 ? `<div class="feedback-answer qt-partial">${r.partial.right} of ${n} blanks right.</div>` : ""),
        notes: "",
      };
    },
    yourAnswer(a) { return blanksText(a, a.picked); },
    rightAnswer(a) { return blanksText(a, a.correct); },
    reviewOptionsHtml(a, omitted) {
      const n = (a.blanks || []).length;
      const { starts } = blankStarts(a);
      const picks = Array.isArray(a.picked) ? a.picked : [];
      return `<div class="detail-filled"><b>Completed text.</b> ${filledBlanksHtml(a, a.correct)}</div>` +
        (a.blanks || []).map((choices, b) => `<div class="qt-review-blank"><div class="qt-review-blank-title">${n > 1 ? "Blank " + blankLabel(b, n) : "Blank"}</div>` +
          choices.map((c, j) => detailOption({ ...a, whyText: null }, starts[b] + j, c, a.correct[b] === j, !omitted && picks[b] === j)).join("") + `</div>`).join("");
    },
    reviewFilledHtml() { return ""; },
    guessFloor(q, rule, adjust) { return floorChance((q.blanks || []).reduce((p, b) => p / (b.length || 1), 1), rule, adjust); },
  });

  // ── select-sentence: pick the sentence of a passage (GRE select-in-passage) ──
  // Data (no bank uses it yet; content/SCHEMA.md and tools/content-schema.js
  // need the qtype before one can): the passage's sentences, in passage order,
  // as the item's options (fixedOrder true, so the build never moves them), one
  // key, key.correct [i]. The sentences show as running text, each one a choice
  // (lettered, so the keys reach every sentence); on phones one per line, so
  // each is a full-size target.
  register("select-sentence", {
    typed: false,
    strikeable: false,
    recordOptions: (q) => q.options,
    choices(q) { return (q.options || []).length; },
    newStruck() { return []; },
    render(el, q) {
      el.setAttribute("aria-label", "Sentences of the passage");
      el.innerHTML = `<p class="qt-instruction">Select the sentence: click it, or press its letter.</p><div class="qt-sentences" role="group" aria-label="Sentences of the passage"></div>`;
      const box = el.querySelector(".qt-sentences");
      const doc = el.ownerDocument;
      (q.options || []).forEach((s, i) => {
        const btn = doc.createElement("button");
        btn.type = "button";
        btn.className = "option qt-sentence";
        btn.setAttribute("data-idx", i);
        btn.setAttribute("aria-pressed", "false");
        btn.innerHTML = `<span class="option-letter qt-sent-letter" title="${esc(keyTitle(i, q))}">${letter(i)}</span><span class="option-text">${textHtml(q, s)}<span class="qt-mark"></span></span>`;
        btn.addEventListener("click", () => UI.select(i));
        box.appendChild(btn);
        box.appendChild(doc.createTextNode(" "));
      });
    },
    sync(el, q, st, view) {
      el.querySelectorAll(".qt-sentence").forEach((btn, i) => {
        const on = !view.answered && i === view.selected;
        btn.classList.toggle("selected", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
      });
      return view.selected !== null;
    },
    complete: MCQ.complete,
    response: MCQ.response,
    result(q, resp) { return { correct: resp.picked === q.correct, partial: null, chosen: resp.picked, hinted: !!resp.hinted }; },
    score(q, resp) { return resp.picked === q.correct; },
    scoreSaved: MCQ.scoreSaved,
    save: MCQ.save,
    restore(st, a) { st.selected = Number.isInteger(a) ? a : null; },
    fromSaved: MCQ.fromSaved,
    key: MCQ.key,
    markAnswered(el, q, answer) {
      el.querySelectorAll(".qt-sentence").forEach((b, i) => markToggle(b, i === q.correct, i === answer.picked, q));
    },
    feedback(q, picked) {
      return { lead: `<div class="feedback-answer">The sentence: <b>${letter(q.correct)}</b></div>`, notes: whyNotesHtml(q, q.options, q.why, picked, "Why the other sentences don't fit") };
    },
    yourAnswer(a) { return (a.options || [])[a.picked]; },
    rightAnswer(a) { return (a.options || [])[a.correct]; },
    reviewOptionsHtml(a) { return MCQ.reviewOptionsHtml(a); },
    reviewFilledHtml() { return ""; },
    guessFloor(q, rule, adjust) { return floor("select-sentence", (q.options || []).length, rule, adjust); },
  });

  // ── set: a shared stimulus (passage, table, data) with child items ──
  // The set itself is never answered: the build ships its children, each with
  // the stimulus as q.passage and the set's id as q._set. render() draws the
  // stimulus (paragraphs, maths) wherever a page shows it; the other methods
  // say "nothing to answer". stimulusHtml(o) is the same for a question or its
  // answer record.
  // A set's own figure (the set row's fig, core/loader.js q.passageFig: a Venn diagram, a
  // pictograph, an advert) goes under its text, as figHtml draws an item's, so it gets the same
  // alt, size caps and enlarge button. It used to be loaded and never drawn (r33 tester B1:
  // 58 sets whose questions asked about a picture nobody could see). Every page that shows the
  // passage shows it through here, once per passage box; never twice if the item carries it too.
  function stimulusHtml(o) {
    const field = o.stimulus !== undefined ? "stimulus" : "passage";
    if (!o[field]) return "";
    const pf = o.passageFig, same = pf && o.fig && o.fig.url && o.fig.url === pf.url;
    return bothHtml(o, field, undefined, (text) => String(text || "").split(/\n\s*\n/).map(p => `<p class="qt-para">${textHtml(o, p.trim())}</p>`).join("")) +
      (same ? "" : figHtml(pf));
  }
  register("set", {
    typed: false,
    strikeable: false,
    stimulusHtml,
    choices() { return 0; },
    newStruck() { return []; },
    render(el, q) {
      el.setAttribute("aria-label", say(q, "common.passage", "Shared passage"));
      el.innerHTML = `<div class="qt-stimulus">${stimulusHtml(q)}</div>`;
    },
    sync() { return false; },
    complete() { return false; },
    response() { return null; },
    result() { return { correct: false, partial: null, chosen: null, hinted: false }; },
    score() { return false; },
    scoreSaved() { return false; },
    save() { return null; },
    restore() {},
    fromSaved() { return { picked: null, response: null }; },
    key() { return null; },
    markAnswered() {},
    feedback() { return { lead: "", notes: "" }; },
    yourAnswer() { return ""; },
    rightAnswer() { return ""; },
    reviewOptionsHtml() { return ""; },
    reviewFilledHtml(a) { return a && (a.stimulus || a.passage) ? `<div class="qt-stimulus">${stimulusHtml(a)}</div>` : ""; },
    guessFloor() { return 0; },
  });

  // ── numeric, platform policy ──
  // Platform numeric items (JEE numerical value, GRE numeric entry) aren't held
  // to the SAT's 5-character grid: any whole number, decimal or fraction (12
  // characters at most), with the item's rules (content/SCHEMA.md numeric key):
  // integer (whole numbers only), decimals (an answer that rounds to the key at
  // that many places is right), range [lo, hi], tolerance (absolute), unit
  // (shown beside the box), entry "fraction" (the GRE's numerator and
  // denominator boxes; equivalent fractions are right). QTYPES.of gives this
  // policy (numeric.general) to platform items; QTYPES.get("numeric") stays SAT's.
  const NUM_MAX = 12;
  const SUP = { "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
  // Same reading as tools/content-schema.js parseNumber, so the validator and the page agree.
  function numParse(text) {
    const s = String(text === undefined || text === null ? "" : text).trim();
    let m = /^(-?)(\d+(?:\.\d*)?|\.\d+)$/.exec(s);
    if (m) return { kind: "decimal", value: Number(m[1] + m[2]), sign: m[1] ? -1 : 1, text: s };
    m = /^(-?)(\d+)\/(\d+)$/.exec(s);
    if (m && Number(m[3]) !== 0) return { kind: "fraction", sign: m[1] ? -1 : 1, num: Number(m[2]), den: Number(m[3]), value: (m[1] ? -1 : 1) * Number(m[2]) / Number(m[3]), text: s };
    return null;
  }
  function numPolicy(o) {
    const n = (o && o.numeric) || {};
    return { integer: !!n.integer, decimals: Number.isInteger(n.decimals) ? n.decimals : null, range: Array.isArray(n.range) ? n.range : null,
      unit: typeof n.unit === "string" ? n.unit : "", fraction: n.entry === "fraction" };
  }
  function unitText(u) { return String(u || "").replace(/\^\(?(-?\d+)\)?/g, (_, e) => [...e].map(c => SUP[c]).join("")); }
  function withUnit(text, unit) { return !unit || !text ? text : unit === "%" ? text + "%" : text + " " + unitText(unit); }
  function numDisplay(t) { return String(t).replace(/^-/, "−"); }
  function decimalsIn(text) { const m = /\.(\d*)$/.exec(String(text).trim()); return m ? m[1].length : 0; }
  function numCheck(o, text) {
    const p = numParse(text);
    if (!p) return false;
    const v = p.value, pol = numPolicy(o);
    if (pol.integer && !Number.isInteger(v)) return false;
    if (pol.range && v >= pol.range[0] - 1e-12 && v <= pol.range[1] + 1e-12) return true;
    for (const a of o.answers || []) {
      const ap = numParse(String(a));
      if (!ap) continue;
      const av = ap.value;
      if (typeof o.tolerance === "number") { if (Math.abs(v - av) <= o.tolerance + 1e-12) return true; continue; }
      if (pol.decimals !== null) {
        // Rounds (half up) to the key at that many places: [key - h, key + h).
        const h = 0.5 * Math.pow(10, -pol.decimals);
        if (v >= av - h - 1e-9 && v < av + h - 1e-9) return true;
        continue;
      }
      if (Math.abs(v - av) <= 1e-9 * Math.max(1, Math.abs(av))) return true;
    }
    return false;
  }
  function numAnswerText(o) {
    const pol = numPolicy(o);
    let s = (o.answers || []).map(numDisplay).join(" or ");
    if (!s && pol.range) s = "any value from " + numDisplay(pol.range[0]) + " to " + numDisplay(pol.range[1]);
    return withUnit(s, pol.unit);
  }
  function numAcceptNote(o) {
    const pol = numPolicy(o);
    if (pol.range && (o.answers || []).length) return "anything from " + numDisplay(pol.range[0]) + " to " + numDisplay(pol.range[1]) + " is accepted";
    if (typeof o.tolerance === "number" && o.tolerance > 0) return "answers within ±" + o.tolerance + " are accepted";
    if (pol.decimals !== null && pol.decimals > 0) return "an answer that rounds to it at " + pol.decimals + " decimal place" + (pol.decimals > 1 ? "s" : "") + " is accepted";
    if (pol.fraction) return "equivalent fractions are accepted";
    return "";
  }
  function numProblem(text, pol) {
    const t = String(text);
    if (pol.fraction) {
      const [n, d] = t.split("/");
      if (!n || n === "-") return "Enter the numerator.";
      if (!d) return "Enter the denominator.";
      if (Number(d) === 0) return "The denominator can't be 0.";
    }
    if (t === "-") return "Enter a number after the minus sign.";
    if (/\/$/.test(t)) return "Enter a number after the fraction bar.";
    if (/\/0+$/.test(t)) return "The denominator can't be 0.";
    return pol.integer ? "Enter a whole number." : "Enter a number such as 12, 3.5 or 7/2.";
  }
  function numValueHtml(p) {
    const sign = p.sign < 0 && p.value !== 0 ? "−" : "";
    if (p.kind === "fraction") return `${sign}<span class="frac"><span>${p.num}</span><span class="sr-only"> over </span><span>${p.den}</span></span>`;
    return esc(sign + p.text.replace(/^-/, ""));
  }
  function numPreviewHtml(text, pol, dropped) {
    const t = String(text || "");
    const empty = t === "" || t === "/";
    const p = numParse(t);
    let html = `<span class="spr-preview-label">Answer preview:</span> `;
    if (empty) html += `<span class="spr-preview-empty">nothing entered yet</span>`;
    else if (p) html += `<span class="spr-preview-value">${numValueHtml(p)}${pol.unit ? (pol.unit === "%" ? "%" : " " + esc(unitText(pol.unit))) : ""}</span>`;
    else html += `<span class="spr-preview-bad">${esc(numProblem(t, pol))}</span>`;
    if (p && pol.decimals !== null && decimalsIn(t) > pol.decimals) html += `<span class="spr-note">Round your answer to ${pol.decimals} decimal place${pol.decimals === 1 ? "" : "s"}.</span>`;
    if (dropped) html += `<span class="spr-note">${pol.integer || pol.fraction ? "Only digits and a minus sign" : "Only digits, a decimal point, a fraction bar (/) and a minus sign"} can be entered.</span>`;
    return html;
  }
  function numFill(el, text, pol) {
    const num = el.querySelector("#sprInput"), den = el.querySelector("#sprDen");
    const t = String(text || "");
    if (pol.fraction && den) {
      const at = t.indexOf("/");
      num.value = at < 0 ? t : t.slice(0, at);
      den.value = at < 0 ? "" : t.slice(at + 1);
    } else if (num) num.value = t;
  }
  function numComplete(text, pol) {
    return numParse(text) !== null && (!(pol && pol.fraction) || String(text).includes("/"));
  }

  const NUMERIC = types.numeric;
  const numericGeneral = Object.assign(Object.create(NUMERIC), {
    name: "numeric",
    general: true,
    numParse, numCheck, numPolicy, numAnswerText, unitText,
    render(el, q, st) {
      const pol = numPolicy(q);
      st._num = pol;
      el.setAttribute("aria-label", "Your answer");
      const unit = pol.unit ? `<span class="qt-unit">${esc(unitText(pol.unit))}</span>` : "";
      const rule = pol.fraction ? "Enter the numerator and the denominator. The fraction doesn't need to be reduced."
        : pol.integer ? "Enter a whole number."
          : "Enter a whole number, a decimal or a fraction such as 7/2." + (pol.decimals !== null && pol.decimals > 0 ? " Give it to " + pol.decimals + " decimal place" + (pol.decimals > 1 ? "s" : "") + "." : "");
      const attrs = `type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="${UI.testMode && UI.testMode() ? "next" : "done"}"`;
      el.innerHTML = pol.fraction
        ? `<div class="spr qt-num"><fieldset class="qt-frac-entry"><legend class="spr-label">Your answer (a fraction)</legend>` +
          `<div class="qt-num-row"><span class="qt-frac-boxes"><label class="sr-only" for="sprInput">Numerator</label><input id="sprInput" class="spr-input qt-frac-input" ${attrs} aria-describedby="qtNumRule sprPreview" />` +
          `<span class="qt-frac-bar" aria-hidden="true"></span><label class="sr-only" for="sprDen">Denominator</label><input id="sprDen" class="spr-input qt-frac-input" ${attrs} aria-describedby="qtNumRule sprPreview" /></span>${unit}</div></fieldset>` +
          `<p id="qtNumRule" class="qt-num-rule">${rule}</p><div id="sprPreview" class="spr-preview" aria-live="polite"></div></div>`
        : `<div class="spr qt-num"><label class="spr-label" for="sprInput">Your answer</label>` +
          `<div class="qt-num-row"><input id="sprInput" class="spr-input" ${attrs} aria-describedby="qtNumRule sprPreview" />${unit}</div>` +
          `<p id="qtNumRule" class="qt-num-rule">${rule}</p><div id="sprPreview" class="spr-preview" aria-live="polite"></div></div>`;
      const text = st.answer ? st.answer.response : st.response;
      numFill(el, text, pol);
      const num = el.querySelector("#sprInput"), den = el.querySelector("#sprDen");
      num.addEventListener("input", () => UI.input(num));
      if (den) {
        den.addEventListener("input", () => UI.input(den));
        // Enter in the denominator box submits, as it does in the answer box.
        den.addEventListener("keydown", (e) => {
          if (e.key === "Enter" && !e.ctrlKey && !e.metaKey && !e.altKey && UI.enter) { e.preventDefault(); if (!e.repeat) UI.enter(); }
        });
      }
      el.querySelector("#sprPreview").innerHTML = numPreviewHtml(text, pol, false);
    },
    // Typing: the box keeps only what can be entered (a minus sign first, one
    // decimal point, one fraction bar; whole numbers: digits and a minus sign).
    input(input, st) {
      const pol = st._num || numPolicy(null);
      const box = input.closest(".qt-num") || input.ownerDocument;
      const isDen = input.id === "sprDen";
      const allow = isDen ? /[0-9]/ : (pol.integer || pol.fraction) ? /[0-9-]/ : /[0-9.\/-]/;
      let out = "", dropped = false, dot = false, slash = false;
      for (const ch of input.value.replace(/[−–]/g, "-")) {
        if (!allow.test(ch) || (ch === "-" && out.length > 0) || (ch === "." && (dot || slash)) || (ch === "/" && (slash || /^-?$/.test(out)))) { dropped = true; continue; }
        if (ch === ".") dot = true;
        if (ch === "/") slash = true;
        out += ch;
      }
      if (out.length > NUM_MAX) { out = out.slice(0, NUM_MAX); dropped = true; }
      if (out !== input.value) {
        input.value = out;
        input.setSelectionRange(out.length, out.length);
      }
      const num = box.querySelector("#sprInput"), den = box.querySelector("#sprDen");
      st.response = pol.fraction ? (num ? num.value : "") + "/" + (den ? den.value : "") : out;
      if (pol.fraction && st.response === "/") st.response = "";
      const prev = box.querySelector("#sprPreview");
      if (prev) prev.innerHTML = numPreviewHtml(st.response, pol, dropped);
    },
    sync(el, q, st, view) {
      el.querySelectorAll("#sprInput, #sprDen").forEach(i => { i.disabled = view.answered; });
      return numComplete(st.response, numPolicy(q));
    },
    complete(st) { return numComplete(st.response, st._num); },
    response(st) {
      if (!numComplete(st.response, st._num)) return null;
      const resp = { picked: null, response: String(st.response).trim() };
      if (st.hinted) resp.hinted = true;
      return resp;
    },
    result(q, resp) { return { correct: numCheck(q, resp.response), partial: null, chosen: resp.response, hinted: !!resp.hinted }; },
    score(q, resp) { return numCheck(q, resp.response); },
    scoreSaved(q, a) { return numCheck(q, String(a)); },
    save(st) { return st.response || null; },
    restore(st, a) { st.response = typeof a === "string" ? a : ""; },
    fromSaved(a) { return { picked: null, response: typeof a === "string" ? a : null }; },
    key() { return null; },
    markAnswered(el, q, answer) {
      numFill(el, answer.response, numPolicy(q));
      el.querySelectorAll("#sprInput, #sprDen").forEach(i => { i.disabled = true; });
      const box = el.querySelector(".spr");
      if (box) { box.classList.toggle("correct", answer.isCorrect); box.classList.toggle("wrong", !answer.isCorrect); }
    },
    feedback(q) {
      const note = numAcceptNote(q);
      return {
        lead: `<div class="feedback-answer">${esc((q.answers || []).length > 1 ? say(q, "q.correctAnswers", "Correct answers") : say(q, "q.correctAnswer", "Correct answer"))}: <b>${esc(numAnswerText(q))}</b>${note ? ` <span class="qt-accept">(${esc(note)})</span>` : ""}</div>`,
        notes: "",
      };
    },
    yourAnswer(a) { return withUnit(numDisplay(a.response), numPolicy(a).unit); },
    rightAnswer(a) { return numAnswerText(a); },
    reviewOptionsHtml(a, omitted, yourAns, rightAns) {
      return `<div class="detail-option correct"><span class="detail-letter">✓</span><span>${esc(rightAns)}<span class="detail-tag"> · correct answer</span></span></div>` +
        (omitted ? "" : `<div class="detail-option${a.isCorrect ? "" : " wrong"}"><span class="detail-letter">✎</span><span>${esc(yourAns)}<span class="detail-tag"> · your answer</span></span></div>`);
    },
    reviewFilledHtml() { return ""; },
    guessFloor(q, rule, adjust) { return floor("numeric", 0, rule, adjust); },
  });
  NUMERIC.general = numericGeneral;

  // The fields a platform item's answer record adds to script.js historyRecord(),
  // so the review can draw it later: its type and bank, the structured parts,
  // the inline notes, and the keys the review shows.
  function recordExtra(q) {
    if (!platform(q)) return null;
    const t = of(q);
    const x = { qtype: t.name, bank: q._bank, whyText: Array.isArray(q.why) ? q.why : null };
    if (q._math === "none") x.math = "none";
    if (q._set) x.set = q._set;
    // The set's figure, for a review drawn from the record (script.js reviewItemHtml; in memory only).
    if (q.passageFig) x.passageFig = q.passageFig;
    for (const f of PART_FIELDS) if (q[f] !== undefined) x[f] = q[f];
    if (t.recordOptions) x.options = t.recordOptions(q);
    if (q.numeric) x.numeric = q.numeric;
    if (typeof q.tolerance === "number") x.tolerance = q.tolerance;
    if (Array.isArray(q.statementsTrue)) x.statementsTrue = q.statementsTrue;
    if (Array.isArray(q.match)) x.match = q.match;
    if (Array.isArray(q.acceptSets)) x.acceptSets = q.acceptSets;
    return x;
  }

  const QTYPES = { register, get, of, ofRecord, letter, label: lab, numbered, optionKeys, ui, METHODS, platform, textHtml, stemHtml, bilingual, bothHtml, result, recordExtra, roman, QC_OPTIONS, accepted, say, figZoomBtn };
  root.QTYPES = QTYPES;
  if (typeof module !== "undefined" && module.exports) module.exports = QTYPES;
})(typeof self !== "undefined" ? self : globalThis);
