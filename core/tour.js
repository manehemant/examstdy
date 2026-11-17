/*
 * First-time guidance (platform E1.8): a small coach-mark engine, no library.
 *
 * Steps are data: { target: "#selector", textKey, placement, since }. A step
 * whose target is missing or hidden is skipped. Desktop (1024px and wider): a
 * pop-over beside the target with an arrow, the rest of the page dimmed and the
 * target outlined. Narrower screens: the text sits in a bottom sheet and the
 * target is scrolled into the space above it.
 *
 * The tour is a modal <dialog> (top layer), so it also works over the Settings
 * dialog, keeps keyboard focus inside, and Esc closes it. Next / Back / Skip
 * tour are always shown; a live line says "Step 2 of 5". Focus goes back to
 * where it was when the tour closes.
 *
 * script.js decides when it runs (once after onboarding, or on a demo
 * visitor's first dashboard) and stores tourSeen: VERSION in the profile.
 * Raise VERSION and give new steps `since: VERSION` to show only those to
 * people who saw an older tour.
 *
 * Off under ?notour=1 and when the page is driven by automation (the browser
 * tests and the golden master), unless the test hook asks for it (tour: true).
 * Strings live in STRINGS, keyed by textKey, until core/i18n.js takes them over.
 */
(function (root) {
  "use strict";
  // Settings: the dashboard header's button, or, on a phone where the header
  // doesn't repeat it, the bottom tab bar's (web layout). find() takes the one on screen.
  const SETTINGS = '#settingsBtn, #appNav [data-nav="settings"]';

  const VERSION = 1;

  const STRINGS = {
    "tour.title": "Quick tour",
    "tour.count": "Step {n} of {total}",
    "tour.next": "Next",
    "tour.back": "Back",
    "tour.skip": "Skip tour",
    "tour.gotIt": "Got it",
    "tour.today": "Start here: today's practice is picked for you.",
    "tour.chart": "Your scores show here after each set.",
    "tour.mock": "Timed practice tests that follow the {exam} format.",
    "tour.mockGeneric": "Timed practice tests that follow the exam format.",
    "tour.menu": "Switch exams, change settings, or replay this tour.",
    "tour.start": "You're all set. Your first set is ready when you are.",
    "tour.startBtn": "Start today's practice",
    "find.title": "Where do I find…?",
    "find.search": "Search",
    "find.placeholder": "e.g. mistakes",
    "find.none": "Nothing matches. Try another word.",
    "find.showMe": "Show me",
    "find.close": "Close",
    "find.exam": "Change exam",
    "find.examWhere": "Settings, under Your goal: pick the test here.",
    "find.date": "Set my exam date",
    "find.dateWhere": "Settings, under Your goal: Test date.",
    "find.mistakes": "See my mistakes",
    "find.mistakesWhere": "Your weak spots, on the dashboard. Missed questions come back here for review.",
    "find.mock": "Take a full mock test",
    "find.mockWhere": "Full practice test, on the dashboard.",
    "find.goal": "Change my daily goal",
    "find.goalWhere": "Daily goal, in the Today card.",
    "find.parent": "Parent report",
    "find.parentWhere": "Settings, under Account: add a parent or tutor email for a daily report.",
    "find.export": "Download my data",
    "find.exportWhere": "Settings, under Account.",
    "find.privacy": "Privacy notice",
    "find.privacyWhere": "Settings, at the end of Account.",
    "find.theme": "Dark theme or text size",
    "find.themeWhere": "Settings, at the top.",
  };

  // The dashboard tour. The last step's target is optional (a centred card when
  // there is nothing left to start); its button runs the "startPractice" action.
  const STEPS = [
    { target: "#todayCard", textKey: "tour.today", placement: "left", since: 1 },
    { target: "#progressChart", textKey: "tour.chart", placement: "bottom", since: 1 },
    { target: "#fullTest", textKey: "tour.mock", placement: "top", since: 1 },
    { target: SETTINGS, textKey: "tour.menu", placement: "bottom", since: 1 },
    { target: "#planTasks .task-start", textKey: "tour.start", placement: "bottom", since: 1, optional: true, primaryKey: "tour.startBtn", action: "startPractice" },
  ];

  // "Where do I find…?": a task, where it is, and the screen to open first.
  const FIND = [
    { key: "find.exam", target: "#settingsTest", screen: "settings" },
    { key: "find.date", target: "#settingsDate", screen: "settings" },
    { key: "find.mistakes", target: "#mistakeBank", screen: "landing" },
    { key: "find.mock", target: "#fullTest", screen: "landing" },
    { key: "find.goal", target: "#goalEditPlan", screen: "landing" },
    { key: "find.parent", target: "#accountSettings .acct-block", screen: "settings" },
    { key: "find.export", target: "#acctExport", screen: "settings" },
    { key: "find.privacy", target: "#accountSettings a[href^='privacy.html']", screen: "settings" },
    { key: "find.theme", target: "#settingsForm .settings-group", screen: "settings" },
  ];

  let hooks = { vars: () => ({}), goTo: () => {}, action: () => {} };
  let state = null; // the open tour: { steps, i, single, prev, el }
  let dlg = null, findDlg = null, findOpener = null, frame = 0;

  function t(key, vars) {
    const s = STRINGS[key] || key;
    return s.replace(/\{(\w+)\}/g, (m, k) => (vars && vars[k] !== undefined ? vars[k] : m));
  }

  function enabled() {
    let q = null;
    try { q = new URLSearchParams(location.search); } catch (_) {}
    if (q && q.get("notour") === "1") return false;
    const hook = root.SATPREP_TEST_HOOK;
    if (hook && typeof hook === "object" && hook.tour === true) return true;
    // Automated runs click through the dashboard; a tour on top would block them.
    return !(root.navigator && root.navigator.webdriver);
  }

  const reduced = () => !!(root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const isSheet = () => !!(root.matchMedia && root.matchMedia("(max-width: 1023.98px)").matches);

  function shown(el) {
    return !!el && el.isConnected && !el.closest("[hidden]") && el.getClientRects().length > 0;
  }
  function find(sel) {
    if (!sel) return null;
    const el = [...document.querySelectorAll(sel)].find(shown);
    return el || null;
  }

  // The exam's name for the mock step: the app's current test, else the
  // active pack's default test, else generic wording.
  function stepText(step) {
    if (step.textKey !== "tour.mock") return t(step.textKey);
    let exam = (hooks.vars() || {}).exam;
    if (!exam && root.EXAM_PACKS) {
      try { const v = root.EXAM_PACKS.views(root.EXAM_PACKS.active().id); exam = v.tests[v.defaultTest].name; } catch (_) {}
    }
    return exam ? t("tour.mock", { exam }) : t("tour.mockGeneric");
  }

  function el(tag, cls, attrs) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    return e;
  }

  function build() {
    if (dlg) return dlg;
    dlg = el("dialog", "tour", { role: "dialog", "aria-labelledby": "tourTitle", "aria-describedby": "tourText" });
    dlg.innerHTML =
      `<div class="tour-spot" aria-hidden="true"></div>` +
      `<div class="tour-card">` +
      `<span class="tour-arrow" aria-hidden="true"></span>` +
      `<h2 id="tourTitle" class="sr-only"></h2>` +
      `<div class="tour-body" aria-live="polite" aria-atomic="true">` +
      `<p class="tour-count"></p><p id="tourText" class="tour-text"></p></div>` +
      `<div class="tour-actions">` +
      `<button type="button" class="link-btn tour-skip"></button>` +
      `<span class="tour-nav"><button type="button" class="btn btn-secondary tour-back"></button>` +
      `<button type="button" class="btn btn-primary tour-next"></button></span></div></div>`;
    document.body.appendChild(dlg);
    dlg.querySelector(".tour-skip").addEventListener("click", () => close("skip"));
    dlg.querySelector(".tour-back").addEventListener("click", () => go(-1));
    dlg.querySelector(".tour-next").addEventListener("click", () => go(1));
    // Esc: the dialog's cancel event; close it our way (focus, callbacks).
    dlg.addEventListener("cancel", (e) => { e.preventDefault(); close("esc"); });
    dlg.addEventListener("keydown", (e) => {
      if (!state) return;
      if (e.key === "Escape") { e.preventDefault(); close("esc"); }
      else if (e.key === "Tab") trapTab(e);
      // Arrow keys move between steps; the last step's action needs its button.
      else if (e.key === "ArrowRight" && !state.single && state.i < state.steps.length - 1) { e.preventDefault(); go(1); }
      else if (e.key === "ArrowLeft" && !state.single && state.i > 0) { e.preventDefault(); go(-1); }
    });
    return dlg;
  }

  // Tab and Shift+Tab cycle through the step's buttons (a modal dialog alone
  // lets focus leave for the browser's own controls).
  function trapTab(e) {
    const btns = [...dlg.querySelectorAll("button")].filter(b => !b.hidden && !b.disabled);
    if (!btns.length) return;
    const at = btns.indexOf(document.activeElement);
    const to = e.shiftKey ? (at <= 0 ? btns.length - 1 : at - 1) : (at === btns.length - 1 ? 0 : at + 1);
    e.preventDefault();
    btns[to].focus();
  }

  // Scrolls the target into the space the text doesn't cover (above the bottom
  // sheet on phones), in whichever box scrolls it (the page or a dialog).
  function scrollToTarget(target, bottomPad) {
    const r = target.getBoundingClientRect();
    const room = root.innerHeight - bottomPad - 24;
    const want = r.height <= room ? 12 + (room - r.height) / 2 : 12;
    const delta = r.top - want;
    if (Math.abs(delta) < 2) return;
    let box = target.parentElement;
    while (box && box !== document.body) {
      const oy = getComputedStyle(box).overflowY;
      if ((oy === "auto" || oy === "scroll") && box.scrollHeight > box.clientHeight + 1) break;
      box = box.parentElement;
    }
    if (!box || box === document.body) box = document.scrollingElement || document.documentElement;
    // A target at the very end of its box (e.g. the last link in Settings)
    // can't scroll above the sheet: pad the box's end for as long as the tour
    // is open, so it can (unpadBox restores it).
    const room2 = box.scrollHeight - box.clientHeight - box.scrollTop;
    if (delta > room2 + 1) {
      unpadBox();
      const el = box === document.scrollingElement ? document.body : box;
      padded = { el, value: el.style.paddingBottom };
      el.style.paddingBottom = (parseFloat(getComputedStyle(el).paddingBottom) || 0) + Math.ceil(delta - room2) + "px";
    }
    box.scrollBy({ top: delta, behavior: reduced() ? "auto" : "smooth" });
  }
  let padded = null;
  function unpadBox() { if (padded) { padded.el.style.paddingBottom = padded.value; padded = null; } }

  function layout() {
    frame = 0;
    if (!state) return;
    const spot = dlg.querySelector(".tour-spot"), card = dlg.querySelector(".tour-card");
    const target = state.el;
    const sheet = isSheet();
    card.classList.toggle("is-sheet", sheet);
    // On a phone the card is a bottom sheet; for a target in the bottom tab bar it sits at the top instead.
    card.classList.toggle("is-sheet-top", sheet && !!(target && target.closest("#appNav")));
    dlg.classList.toggle("no-target", !target);
    if (!target) {
      spot.hidden = true;
      card.dataset.side = sheet ? "sheet" : "center";
      card.style.left = card.style.top = "";
      return;
    }
    const r = target.getBoundingClientRect();
    const pad = 6;
    spot.hidden = false;
    spot.style.left = (r.left - pad) + "px";
    spot.style.top = (r.top - pad) + "px";
    spot.style.width = (r.width + pad * 2) + "px";
    spot.style.height = (r.height + pad * 2) + "px";
    if (sheet) { card.dataset.side = "sheet"; card.style.left = card.style.top = ""; return; }

    const vw = document.documentElement.clientWidth, vh = root.innerHeight, gap = 16, m = 12;
    const cw = card.offsetWidth, ch = card.offsetHeight;
    // The part of a tall target that's on screen.
    const v = { left: r.left, right: r.right, top: Math.max(r.top, 0), bottom: Math.min(r.bottom, vh) };
    const fits = {
      right: vw - v.right - gap - m >= cw, left: v.left - gap - m >= cw,
      bottom: vh - v.bottom - gap - m >= ch, top: v.top - gap - m >= ch,
    };
    const side = [state.steps[state.i].placement, "bottom", "top", "right", "left"].find(s => fits[s]) || "inside";
    const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
    const cx = (v.left + v.right) / 2, cy = (v.top + v.bottom) / 2;
    let x, y;
    if (side === "right") { x = v.right + gap; y = cy - ch / 2; }
    else if (side === "left") { x = v.left - gap - cw; y = cy - ch / 2; }
    else if (side === "bottom") { x = cx - cw / 2; y = v.bottom + gap; }
    else if (side === "top") { x = cx - cw / 2; y = v.top - gap - ch; }
    else { x = vw - cw - m; y = vh - ch - m; } // no room beside it: bottom corner, no arrow
    x = clamp(x, m, Math.max(m, vw - cw - m));
    y = clamp(y, m, Math.max(m, vh - ch - m));
    card.dataset.side = side;
    card.style.left = x + "px";
    card.style.top = y + "px";
    const arrow = card.querySelector(".tour-arrow");
    if (side === "left" || side === "right") { arrow.style.top = clamp(cy - y, 18, ch - 18) + "px"; arrow.style.left = ""; }
    else { arrow.style.left = clamp(cx - x, 18, cw - 18) + "px"; arrow.style.top = ""; }
  }
  const relayout = () => { if (state && !frame) frame = requestAnimationFrame(layout); };

  function render() {
    const step = state.steps[state.i];
    const total = state.steps.length;
    const last = state.i === total - 1;
    state.el = find(step.target);
    dlg.querySelector("#tourTitle").textContent = state.single ? t(step.titleKey || "find.title") : t("tour.title");
    const count = dlg.querySelector(".tour-count");
    count.hidden = state.single;
    count.textContent = state.single ? "" : t("tour.count", { n: state.i + 1, total });
    dlg.querySelector(".tour-text").textContent = step.text || stepText(step);
    const back = dlg.querySelector(".tour-back"), next = dlg.querySelector(".tour-next"), skip = dlg.querySelector(".tour-skip");
    back.textContent = t("tour.back");
    back.hidden = skip.hidden = state.single;
    back.disabled = state.i === 0;
    skip.textContent = t("tour.skip");
    next.textContent = state.single ? t("tour.gotIt") : last ? t(step.primaryKey || "tour.gotIt") : t("tour.next");
    // Keep focus inside the step: on Next, or on Back's neighbour when Back just got disabled.
    if (!dlg.contains(document.activeElement) || document.activeElement.disabled) next.focus();
    // A target in the tab bar (fixed at the bottom) needs no scrolling.
    if (state.el && !state.el.closest("#appNav")) scrollToTarget(state.el, isSheet() ? dlg.querySelector(".tour-card").offsetHeight : 0);
    layout();
  }

  function go(dir) {
    if (!state) return;
    let i = state.i + dir;
    // A target that went away since the tour started is skipped too.
    while (i >= 0 && i < state.steps.length && !state.steps[i].optional && !find(state.steps[i].target)) i += dir;
    if (i < 0) return;
    if (i >= state.steps.length) return close("done");
    state.i = i;
    render();
  }

  function open(steps, opts) {
    if (state) close("replaced");
    const list = steps.filter(s => s.optional || find(s.target));
    if (!list.length) return false;
    build();
    // Where focus goes afterwards: opts.focus first (e.g. the control Show me
    // pointed at), then what had focus, then opts.fallback.
    state = { steps: list, i: 0, single: !!opts.single, back: [...(opts.focus || []), document.activeElement, ...(opts.fallback || [])], onClose: opts.onClose };
    dlg.classList.toggle("is-single", state.single);
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    root.addEventListener("resize", relayout);
    document.addEventListener("scroll", relayout, true);
    render();
    // showModal() focuses the dialog's first button (Skip tour); start on Next,
    // so Enter moves the tour on instead of closing it.
    dlg.querySelector(".tour-next").focus({ preventScroll: true });
    return true;
  }

  function close(reason) {
    if (!state) return;
    const s = state, step = s.steps[s.i];
    state = null;
    if (frame) cancelAnimationFrame(frame), frame = 0;
    root.removeEventListener("resize", relayout);
    document.removeEventListener("scroll", relayout, true);
    unpadBox();
    if (typeof dlg.close === "function" && dlg.open) dlg.close(); else dlg.removeAttribute("open");
    const acted = reason === "done" && step && step.action;
    if (!acted && reason !== "replaced") {
      const back = s.back.map(f => (typeof f === "string" ? find(f) : f))
        .find(e => e && e !== document.body && shown(e) && !e.closest("dialog:not([open])"));
      if (back) back.focus();
    }
    if (s.onClose) s.onClose(reason);
    if (acted) hooks.action(step.action);
  }

  // The dashboard tour: steps newer than `seen` (0 = all of them).
  function start(opts) {
    const o = opts || {};
    const seen = o.since || 0;
    return open(STEPS.filter(s => s.since > seen), { fallback: o.fallback, onClose: o.onClose });
  }

  // One highlight with its own text (used by "Show me"). If the element isn't
  // on screen after all, the text still shows, in a centred card.
  function highlight(target, text, opts) {
    const o = opts || {};
    return open([{ target, text, titleKey: o.titleKey, placement: o.placement || "bottom", optional: true }], { single: true, focus: o.focus, fallback: o.fallback });
  }

  // ── "Where do I find…?" ──
  function buildFind() {
    if (findDlg) return findDlg;
    findDlg = el("dialog", "settings-dialog tour-find", { "aria-labelledby": "findTitle" });
    findDlg.innerHTML =
      `<div class="settings-form">` +
      `<div class="settings-head"><h2 id="findTitle" class="settings-title"></h2>` +
      `<button type="button" class="icon-btn" data-find-close>✕</button></div>` +
      `<label class="field"><span class="field-sub" data-find-label></span>` +
      `<input type="search" class="field-input" data-find-q autocomplete="off" /></label>` +
      `<ul class="find-list" data-find-list></ul>` +
      `<p class="find-none" data-find-none role="status" hidden></p></div>`;
    document.body.appendChild(findDlg);
    findDlg.querySelector("#findTitle").textContent = t("find.title");
    const closeBtn = findDlg.querySelector("[data-find-close]");
    closeBtn.setAttribute("aria-label", t("find.close"));
    findDlg.querySelector("[data-find-label]").textContent = t("find.search");
    const q = findDlg.querySelector("[data-find-q]");
    q.placeholder = t("find.placeholder");
    q.addEventListener("input", filterFind);
    closeBtn.addEventListener("click", () => findDlg.close());
    findDlg.addEventListener("click", (e) => {
      if (e.target === findDlg) { findDlg.close(); return; }
      const b = e.target.closest("[data-find]");
      if (b) showMe(b.dataset.find);
    });
    return findDlg;
  }

  // Tasks whose element exists in this build (hidden ones, like a section of
  // Settings this account doesn't have, are left out).
  function findTasks() {
    return FIND.filter(f => [...document.querySelectorAll(f.target)].some(e => !e.closest("[hidden]")));
  }

  function filterFind() {
    const q = findDlg.querySelector("[data-find-q]").value.trim().toLowerCase();
    let n = 0;
    for (const li of findDlg.querySelectorAll("[data-find-item]")) {
      const hit = !q || li.textContent.toLowerCase().includes(q);
      li.hidden = !hit;
      if (hit) n++;
    }
    const none = findDlg.querySelector("[data-find-none]");
    none.hidden = n > 0;
    none.textContent = n > 0 ? "" : t("find.none");
  }

  function openFind() {
    buildFind();
    findOpener = document.activeElement;
    const list = findDlg.querySelector("[data-find-list]");
    list.innerHTML = "";
    for (const f of findTasks()) {
      const li = el("li", "find-item", { "data-find-item": "" });
      const body = el("div", "find-body");
      const name = el("span", "find-name"); name.textContent = t(f.key);
      const where = el("span", "find-where"); where.textContent = t(f.key + "Where");
      body.append(name, where);
      const btn = el("button", "link-btn find-show", { type: "button", "data-find": f.key });
      btn.textContent = t("find.showMe");
      btn.setAttribute("aria-label", t("find.showMe") + ": " + t(f.key));
      li.append(body, btn);
      list.appendChild(li);
    }
    findDlg.querySelector("[data-find-q]").value = "";
    filterFind();
    if (typeof findDlg.showModal === "function") findDlg.showModal(); else findDlg.setAttribute("open", "");
    findDlg.querySelector("[data-find-q]").focus();
  }

  function showMe(key) {
    const f = FIND.find(x => x.key === key);
    if (!f) return;
    const opener = findOpener;
    findDlg.close();
    hooks.goTo(f.screen);
    // Let the screen or dialog open (and lay out) before measuring.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const target = find(f.target);
      const focusable = target && target.matches("a[href], button, input, select, textarea, [tabindex]") ? target : null;
      highlight(f.target, t(f.key + "Where"), { titleKey: f.key, focus: focusable ? [focusable] : [], fallback: [opener, SETTINGS].filter(Boolean) });
    }));
  }

  root.TOUR = {
    VERSION, STRINGS, STEPS, FIND,
    enabled, t,
    configure(h) { hooks = { ...hooks, ...h }; },
    start, highlight, close: () => close("skip"),
    isOpen: () => !!state,
    openFind,
  };
})(typeof self !== "undefined" ? self : globalThis);
