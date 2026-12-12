/*
 * The ad's question, first (release funnel-1, 2026-12-13). 89% of the ad traffic opens in the
 * Instagram or Facebook app's own browser on a mid-range phone and a slow connection, and the
 * question used to appear only after about forty scripts, supabase-js, a 300 KB exam pack and
 * KaTeX had loaded and run (7.8 s on slow 4G with a 4x slower CPU, reports/dev/2026-12-13-funnel-1.md):
 * 90% never answered it. This head script draws the question from its own small file
 * (content-dist/q/<id>.json, about 1 KB) as soon as the page has a body, so it is on screen
 * with the first paint and can be answered at once, while the rest of the page loads behind it.
 *
 * It only steps in where it is certain to be the same page the visitor would get anyway: a
 * scholarship exam's own address with a ?q= question (the ads' links), on a device with no
 * account or progress, a plain multiple-choice question that needs no maths rendering. Anything
 * else (a returning visitor, a question with statements or formulas, a payload that can't be
 * read, a slow answer) does nothing here and the page loads exactly as before.
 *
 * It looks like the landing (the same classes, styles.css .lp-*): the slim bar's logo, Q1's
 * one-line hook, the question and its options. One tap shows right or wrong at once (the payload
 * carries the key, as the landing's does) and "next question" follows when the landing is ready.
 * core/landing.js then takes over in the same task (PRECARD.finish() before it draws), carrying
 * the tap across, so the visitor's answer is counted and shown there as theirs.
 *
 *   PRECARD.eligible(env)      the question id to show for this address and device, or null
 *   PRECARD.cardHtml(j, o)     the card's HTML for a payload ({ lang, letters, paid, hook, brand })
 *   PRECARD.valid(j, exam)     the payload if this card can show it, else null
 *   PRECARD.active()           true while the card is on show
 *   PRECARD.state()            { id, pick } or null
 *   PRECARD.finish()           takes the card away (idempotent); returns { id, pick } or null
 *
 * Nothing is stored or sent. TRACK's bare counts for the first question (lp_shown, lp_q_shown 1,
 * and the answer) go out once track.js has loaded, the same once-per-page-load counts the
 * landing sends (they are not counted twice).
 */
(function (root) {
  "use strict";

  // The scholarship exams this card is written for: Q1's one-line hook (landing.hook in the
  // pack's pack.json; tests/precard-test.js keeps the two the same) and how the exam numbers its
  // options (pyq.exams[].optionLabels). An exam not listed here gets no card.
  const PACKS = Object.freeze({
    "msse-4": { numeric: true, hook: {
      en: "Primary Scholarship Examination (Class 4): how many of these 5 can your child get?",
      mr: "प्राथमिक शिष्यवृत्ती परीक्षा (इयत्ता ४): यातील किती प्रश्न तुमचे मूल सोडवू शकेल?" } },
    "msse-7": { numeric: true, hook: {
      en: "Upper Primary Scholarship Examination (Class 7): how many of these 5 can your child get?",
      mr: "उच्च प्राथमिक शिष्यवृत्ती परीक्षा (इयत्ता ७): यातील किती प्रश्न तुमचे मूल सोडवू शकेल?" } },
  });
  const Q_RE = /^[a-z0-9]{4,24}$/;                 // core/intent.js Q_RE
  const PAID = ["paid", "paid_social"];            // core/landing.js PAID_MEDIA
  const GIVE_UP_MS = 4000;                         // no usable payload by then: the page as before
  const WATCHDOG_MS = 25000;                       // the landing never took over: the page as before
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  // Which question this address and device get a card for, or null. env: { pathname, search,
  // hash, keys: the localStorage key names, hook: SATPREP_TEST_HOOK }.
  function eligible(env) {
    const e = env || {};
    const m = /^\/(msse-4|msse-7)\/?(?:index\.html)?$/.exec(String(e.pathname || ""));
    if (!m || !PACKS[m[1]]) return null;
    if (e.hook && typeof e.hook === "object" && e.hook.precard === false) return null;
    let q = null, other = false;
    try {
      const p = new URLSearchParams(e.search || "");
      q = p.get("q");
      other = p.has("preview") || p.has("code") || p.has("error") || p.has("error_description");
    } catch (_) { return null; }
    if (!q || !Q_RE.test(q) || other) return null;
    // A sign-in link coming back (an access token, a confirm link, a PIN reset) isn't a visitor's first look.
    if (/access_token|refresh_token|type=|pinreset|error/.test(String(e.hash || ""))) return null;
    // A device that knows someone (an account, a session, progress) isn't a fresh visitor's: the
    // app decides what it shows (account.js deviceIsFresh); only what is certainly fresh gets a card.
    for (const k of Array.isArray(e.keys) ? e.keys : []) {
      if (/^satprep:(?!guest-exam$)/.test(k) || /^sb-/.test(k) || /^xp\.(?!pf\.reports$)/.test(k) || /^sat-prep-(?!settings$)/.test(k)) return null;
    }
    return { exam: m[1], q };
  }

  // The payload when this card can show it: a plain single-answer question of this exam in four
  // options that needs no maths rendering and has no statements or lists.
  function valid(j, exam) {
    if (!j || typeof j !== "object" || j.format !== 1 || j.kind !== "question-link" || j.qtype !== "mcq-single" || j.math !== "none") return null;
    if (!Array.isArray(j.packs) || !j.packs.includes(exam) || typeof j.stem !== "string" || !j.stem) return null;
    if (!Array.isArray(j.options) || j.options.length !== 4 || !j.options.every(o => typeof o === "string" && o)) return null;
    if (!Number.isInteger(j.answer) || j.answer < 0 || j.answer > 3) return null;
    for (const f of ["statements", "listI", "listII"]) if (j[f] != null) return null;
    if (j.fig != null && !(j.fig.kind === "img" && typeof j.fig.src === "string" && /^[a-z0-9._/-]+$/i.test(j.fig.src))) return null;
    return j;
  }

  // The question in the page's language when the payload has a reviewed translation (core/qlink.js asQuestion).
  function pick(j, lang) {
    const t = lang && lang !== "en" && j.tr && j.tr[lang] && typeof j.tr[lang].stem === "string" && Array.isArray(j.tr[lang].options) && j.tr[lang].options.length === 4 ? j.tr[lang] : null;
    const src = t || j;
    return { stem: src.stem, options: src.options, lang: t ? lang : (/[ऀ-ॿ]/.test(src.stem) ? "mr" : "en") };
  }
  const lines = (s) => String(s).split("\n").map(esc).join("<br>");

  // o: { lang, numeric, paid, hook (text), brand: { name, mark }, say(key, vals), done: { pick } | null }
  function cardHtml(j, o) {
    const say = o.say || ((k) => k), p = pick(j, o.lang), done = o.done && Number.isInteger(o.done.pick) ? o.done.pick : null;
    const letter = (k) => (o.numeric ? String(k + 1) : String.fromCharCode(65 + k));
    const short = !j.fig && p.options.every(x => String(x).length <= 22);
    const opts = p.options.map((x, k) => {
      const cls = done == null ? "" : k === j.answer ? " is-right" : k === done ? " is-wrong" : "";
      const mark = done == null ? "" : k === j.answer ? (k === done ? say("lp.mine.right") : say("lp.theRight")) : k === done ? say("lp.mine.wrong") : "";
      return `<button type="button" class="lp-opt${cls}" data-pre-opt="${k}"${done == null ? "" : " disabled"}>` +
        `<span class="lp-opt-letter" aria-hidden="true">${esc(letter(k))}${done != null && k === j.answer ? " ✓" : ""}</span><span class="sr-only">${esc(say("lp.option", { letter: letter(k) }))} </span>` +
        `<span class="lp-opt-text">${lines(x)}</span>${mark ? `<span class="sr-only"> (${esc(mark)})</span>` : ""}</button>`;
    }).join("");
    const fig = j.fig ? `<span class="qt-fig ql-fig"><img src="${esc("content-dist/" + j.fig.src)}" alt="${esc(j.fig.alt || "")}" decoding="async"></span>` : "";
    const after = done == null ? "" :
      `<div class="lp-after"><div class="lp-verdict"><p class="lp-result ${done === j.answer ? "is-right" : "is-wrong"}" id="lpPreResult" role="status">${esc(say(done === j.answer ? "lp.right" : "lp.wrong", { letter: letter(j.answer) }))}</p></div>` +
      `<p class="lp-running" id="lpPreWait">${esc(say("lp.preWait"))}</p></div>`;
    const b = o.brand || {};
    return `<section class="lp" id="lpPre" aria-labelledby="lpPreHook">` +
      `<div class="lp-top"><div class="brand lp-brand"><span class="brand-mark" aria-hidden="true">${esc(b.mark || "E")}</span><span class="brand-name">${esc(b.name || "ExamStdy")}</span></div></div>` +
      `<h1 class="lp-hook" id="lpPreHook" tabindex="-1">${esc(o.hook || "")}</h1>` +
      `<div class="lp-stage" aria-live="polite"><article class="lp-card${done == null ? "" : " is-answered"}" id="lpPreCard">` +
      `<div class="lp-src"><span class="lp-pill is-hot">${esc(say(o.paid ? "lp.fromAd" : "lp.fromLink"))}</span></div>` +
      `<div class="ql-stem lp-stem" lang="${p.lang}">${lines(p.stem)}${fig}</div>` +
      `<div class="lp-options${short ? " is-short" : ""}" role="group" lang="${p.lang}" aria-label="${esc(say("common.answerChoices"))}">${opts}</div>${after}</article></div></section>`;
  }

  const api = { PACKS, eligible, valid, cardHtml, active: () => false, state: () => null, finish: () => null };
  root.PRECARD = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof document === "undefined" || !root.location) return;

  // ── In the page ──
  let want = null;
  try {
    const keys = [];
    for (let i = 0; i < root.localStorage.length; i++) keys.push(root.localStorage.key(i));
    want = eligible({ pathname: root.location.pathname, search: root.location.search, hash: root.location.hash, keys, hook: root.SATPREP_TEST_HOOK });
  } catch (_) { want = null; }   // storage blocked: the page as before
  if (!want) return;

  const html = document.documentElement;
  let on = true, picked = null, payload = null, drawn = false, watching = false, timers = [], poll = 0;
  const paid = (() => { try { const v = new URLSearchParams(root.location.search).get("utm_medium"); return !!v && PAID.includes(v.trim().toLowerCase()); } catch (_) { return false; } })();
  const box = () => document.getElementById("preCard");
  const say = (k, v) => (root.I18N ? root.I18N.t(k, v) : k);

  function finish() {
    if (!on) return null;
    on = false;
    timers.forEach(clearTimeout);
    clearInterval(poll);
    html.removeAttribute("data-precard");
    const b = box();
    if (b) { b.hidden = true; b.innerHTML = ""; }
    return drawn ? { id: want.q, pick: picked } : null;
  }
  api.active = () => on && drawn;
  api.state = () => (on ? { id: want.q, pick: picked } : null);
  api.finish = finish;

  // Everything but the card stays hidden until the landing takes over (styles.css html[data-precard]).
  html.setAttribute("data-precard", "1");
  timers.push(setTimeout(() => { if (!drawn) finish(); }, GIVE_UP_MS), setTimeout(finish, WATCHDOG_MS));

  function draw() {
    const b = box();
    if (!on || !payload || !b || !root.I18N) return;
    const lang = root.I18N.lang(), cfg = PACKS[want.exam], B = root.SATPREP_BRAND || {};
    b.innerHTML = cardHtml(payload, { lang, numeric: cfg.numeric, paid, hook: cfg.hook[lang] || cfg.hook.en, brand: { name: B.name, mark: B.mark }, say, done: picked == null ? null : { pick: picked } });
    b.hidden = false;
    drawn = true;
    // The language switch (core/i18n.js) isn't loaded when this script runs, so it is asked here, once.
    if (!watching && root.I18N.onChange) { watching = true; root.I18N.onChange(() => { if (on && drawn) draw(); }); }
    track();
  }
  // The landing's bare counts for the first question, once track.js has loaded (TRACK dedupes them
  // against the landing's own: once per page load for each type and value).
  const sent = new Set();
  function sendDue() {
    const T = root.TRACK;
    if (!on || !T || !T.once) return false;
    const once = (type, o) => { const k = type + ":" + (o.value || 0); if (sent.has(k)) return; sent.add(k); try { T.once(type, o); } catch (_) {} };
    once("lp_shown", { exam: want.exam });
    once("lp_q_shown", { exam: want.exam, value: 1 });
    if (picked != null) { once("qlink_answered", { exam: want.exam }); once("lp_answered", { exam: want.exam, value: 1 }); }
    return true;
  }
  function track() {
    if (sendDue() || poll) return;
    let n = 0;
    poll = setInterval(() => { if (!on || ++n > 200 || sendDue()) { clearInterval(poll); poll = 0; } }, 100);
  }
  // The card goes in as soon as the page has a body for it, and again if the answer or language changes.
  function whenBody(fn) {
    if (box()) return fn();
    const mo = new MutationObserver(() => { if (box()) { mo.disconnect(); fn(); } });
    mo.observe(html, { childList: true, subtree: true });
    document.addEventListener("DOMContentLoaded", () => { mo.disconnect(); if (box()) fn(); }, { once: true });
  }

  document.addEventListener("click", (e) => {
    const t = e.target && e.target.closest ? e.target.closest("#preCard [data-pre-opt]") : null;
    if (!t || !on || !payload || picked != null) return;
    picked = Number(t.dataset.preOpt);
    draw();
    const r = document.getElementById("lpPreResult");
    if (r && r.scrollIntoView) { try { r.scrollIntoView({ block: "nearest" }); } catch (_) {} }
  });

  fetch("content-dist/q/" + want.q + ".json", { credentials: "same-origin" })
    .then(r => (r.ok ? r.json() : null))
    .then(j => {
      payload = valid(j, want.exam);
      if (!payload) return finish();
      whenBody(draw);
    })
    .catch(() => finish());
})(typeof self !== "undefined" ? self : globalThis);
