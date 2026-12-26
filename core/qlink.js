/*
 * Question links (owner, 2026-11-22: "Yes, build it and deploy"): a post or ad
 * leads with one real past-paper question ("a, b, c or d? Comment before you
 * check"), and its link opens on THAT question:
 *
 *   https://examstdy.com/upsc-pre/?q=goi6eh9d47
 *
 * the exam's own path (core/exam-router.js) and the item's ID without its bank
 * prefix (gs:goi6eh9d47 -> goi6eh9d47).
 *
 * Signed out (core/workspace.js renderExam, sign up first): the question is
 * the first thing on the page (above the exam's heading, chart, pattern and
 * syllabus: #examHome .eh gets "is-qlink"). #ehPractice shows the question's
 * source line ("UPSC Prelims 2024, GS Paper I, Q6", core/pyq.js labelFor), its
 * stem and four options, large. Tapping an option ANSWERS it (release
 * 2026-11-27, owner: "Yes go ahead"): one try; their option is marked right or
 * wrong and the correct one is marked (the paper's public key, the payload's
 * "answer"), with a one-line result; no explanation, hint or per-option notes.
 * Under it, the sign-up card ("Sign up free to see why"), with the usual Sign
 * up / Sign in buttons ([data-guest-act], account.js) carrying the sign-in
 * intent { kind: "question", exam, q, choice } (core/intent.js), so after
 * signing up they land on this question with its explanation (open, reveal).
 * The exam's heading, pattern and syllabus follow. No other question, no
 * "next", no timer. An answer is counted once per page load as the bare
 * count "qlink_answered" (track.js).
 *
 * What a signed-out browser fetches for it: content-dist/q/<id>.json only, a
 * stripped payload tools/build-content.js writes for the allow-listed past
 * papers (linkPayload: origin "pyq", not dropped, not key_disputed, no
 * validUntil, no graded marks, not in a set, a single-option key; mcq-single,
 * statement-count or match-list): stem, options, statements or lists, image,
 * source, answer (the correct option's index), and its toughness and levels
 * (r18: accept refuses a file under the pack's practice floor, and one without
 * toughness, i.e. a stale file an older build wrote). No chunk of the bank, so
 * no explanation, hint or notes. An unknown, retired, disputed or otherwise
 * unlisted ID has no file: the exam page shows as usual, with one line saying
 * the linked question isn't part of practice (REFUSED; tester N1, 2cd3938b). So does an ID missing
 * from the pack's build-time list of link files (fetchFor, r21): a file the host still serves after
 * a build deleted it.
 *
 * Signed in: the intent (or a signed-in visit of the link itself) opens the
 * exam's practice, then a one-question set (core/runner.js start({ link })):
 * from the intent, answered with their choice (or, with none, just revealed)
 * with the key, explanation and per-option notes exactly as practice shows
 * them, and "Practise more <exam> past papers" back to the exam's past-paper
 * card; from a plain visit, the question to answer. ?q= leaves the address.
 * The confirmation email's link comes back to /<exam>/?q=<id>&qa=<choice>
 * (backend.js returnUrl, from the intent; qa "n": no choice), so a phone that
 * opens it in another browser (the in-app browser's storage isn't there)
 * still opens the question answered (account.js returnIntent). ?qa= leaves
 * the address with ?q=. A pack that asks the school medium first (msse-4, msse-7) keeps the link
 * pending under its medium picker; after the pick it opens if the question is that medium's (or
 * shared), else the exam home says REFUSED (r19). One answered signed out (a choice, from the
 * sign-up intent or ?qa=0-3) opens either way; an unanswered return (?qa=n) is checked (r21).
 *
 *   QLINK.param(search)            the ?q= ID when well formed, else null
 *   QLINK.answerParam(search)      the ?qa= choice: 0-3, null ("n"), or undefined (absent or malformed)
 *   QLINK.wanted(examId)           that ID when the page is on that exam's path
 *   QLINK.fetchItem(q)             Promise of the payload (or null)
 *   QLINK.fetchFor(pack, q)        the same, null when the pack's build-time ID list (linkIds) lacks q
 *   QLINK.accept(pack, payload, q) the payload when it may show in this pack, else null
 *   QLINK.renderGuest(pack, q)     the signed-out card (Promise: true, or false after
 *                                  falling back to the usual sign-up card)
 *   QLINK.open(pack, { q, choice, reveal })   the signed-in question
 *   QLINK.intent()                 the card on show as a sign-in intent, or null
 */
(function (root) {
  "use strict";

  const Q_RE = /^[a-z0-9]{4,24}$/;   // core/intent.js Q_RE
  const DIR = "content-dist/q/";
  const PARTS = ["statements", "listI", "listII"];
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  function param(search) {
    try {
      const v = new URLSearchParams(search !== undefined ? search : root.location.search).get("q");
      return v && Q_RE.test(v) ? v : null;
    } catch (_) { return null; }
  }
  // The choice the confirmation link carries back (see the top).
  function answerParam(search) {
    try {
      const v = new URLSearchParams(search !== undefined ? search : root.location.search).get("qa");
      if (v === "n") return null;
      return v !== null && /^[0-3]$/.test(v) ? Number(v) : undefined;
    } catch (_) { return undefined; }
  }
  function wanted(examId) {
    try {
      const p = root.EXAM_ROUTER.parse(root.location.pathname);
      return p.exam && p.exam === examId ? param() : null;
    } catch (_) { return null; }
  }
  // ?q= leaves the address once the link has done its work (Back and reload then show the exam).
  function dropParam() {
    try {
      const u = new URL(root.location.href);
      if (!u.searchParams.has("q") && !u.searchParams.has("qa")) return;
      u.searchParams.delete("q");
      u.searchParams.delete("qa");
      root.history.replaceState(root.history.state, "", u.pathname + u.search + u.hash);
    } catch (_) {}
  }

  const loads = new Map();
  function fetchItem(q) {
    if (!Q_RE.test(String(q || ""))) return Promise.resolve(null);
    if (!loads.has(q)) {
      loads.set(q, fetch(DIR + q + ".json", { credentials: "same-origin" })
        .then(r => (r.ok ? r.json() : null)).catch(() => null)
        .then(j => { if (!j) loads.delete(q); return j; }));
    }
    return loads.get(q);
  }
  // The IDs this build wrote a link file for in this pack (r21; tools/build-content.js writes the
  // list, the pack's manifest names it as linkIds, a new name each build). The host goes on serving
  // a file a later build deleted (8a36xzh9t7, a6mpw6sf1x still say their old toughness), so an ID
  // not on the list is refused. No list (an older manifest, or it didn't load): null, and accept's
  // own checks (toughness, levels) decide, as before, rather than refusing every link.
  const lists = new Map();
  function linkIds(pack) {
    let m = null;
    try { m = pack && root.LOADER ? root.LOADER.forPack(pack.id).manifest : null; } catch (_) { m = null; }
    const url = m && m.linkIds && typeof m.linkIds.file === "string" && m.linkIds.file ? m.dir + m.linkIds.file : null;
    if (!url) return Promise.resolve(null);
    if (!lists.has(url)) {
      lists.set(url, root.LOADER.fetchJson(url)
        .then(j => (j && j.kind === "question-link-ids" && j.pack === pack.id && Array.isArray(j.ids) ? new Set(j.ids) : null))
        .catch(() => null)
        .then(s => { if (!s) lists.delete(url); return s; }));
    }
    return lists.get(url);
  }
  // fetchItem for this pack: null for an ID its list doesn't have.
  function fetchFor(pack, q) {
    return Promise.all([fetchItem(q), linkIds(pack)]).then(([j, ids]) => (j && ids && !ids.has(q) ? null : j));
  }
  // The payload, when it is this ID's and may show in this pack: the pack
  // takes it, has practice, and lists its exam among its past papers.
  function accept(pack, j, q) {
    if (!pack || !j || j.format !== 1 || j.kind !== "question-link" || typeof j.id !== "string" || j.id.slice(j.id.indexOf(":") + 1) !== q) return null;
    if (!Array.isArray(j.packs) || !j.packs.includes(pack.id)) return null;
    if (typeof j.stem !== "string" || !j.stem || !Array.isArray(j.options) || j.options.length !== 4) return null;
    if (!Number.isInteger(j.answer) || j.answer < 0 || j.answer > 3) return null;
    if (!root.RUNNER || !root.RUNNER.hasContent(pack.id)) return null;
    const cfg = root.PYQ && root.PYQ.config(pack);
    if (!cfg || !j.pyq || !cfg.exams.some(e => e.exam === j.pyq.exam)) return null;
    // No toughness: a stale file from before r18, which the host still serves after a build deleted
    // it (/msse-4/?q=waqjy2wx7p showed a toughness-1 question signed out). It never shows; nor does
    // a disputed key (the build writes no file for one, so only a stale file could carry it).
    if (!Number.isInteger(j.toughness) || j.keyDisputed) return null;
    // Under this pack's practice floor (toughness 1, or easy here), or a reserved year's question where
    // the pack shows only its landing's showcase ones: core/pyq.js linkable, as the signed-in set asks it.
    const levels = j.levels && typeof j.levels === "object" ? j.levels : null;
    if (root.PYQ.linkable && !root.PYQ.linkable(pack, { _id: j.id, _toughness: j.toughness, _levels: levels, _pyq: { exam: j.pyq.exam, year: j.pyq.year } })) return null;
    return j;
  }
  // The payload's keySource as core/pyq.js names it (provenance.pyq.key_source).
  const KEY_SOURCES = { official: "official", provisional: "official-provisional", solved: "solved" };
  // As a question for core/qtypes.js (a platform item with no key).
  // lang: the page's language; a payload with that reviewed translation (j.tr[lang],
  // tools/build-content.js linkPayload) shows it instead of the English, in the same option order.
  function asQuestion(j, lang) {
    const t = lang && lang !== "en" && j.tr && j.tr[lang] && typeof j.tr[lang].stem === "string" ? j.tr[lang] : null;
    const src = t || j;
    const q = { _id: j.id, _bank: j.bank, qtype: j.qtype, question: src.stem, options: src.options.slice(), _lang: t ? lang : "en",
      _pyq: { exam: j.pyq.exam, year: j.pyq.year, paper: j.pyq.paper, n: j.pyq.n, shift: j.pyq.shift || null, section: j.pyq.section || null,
        keySource: KEY_SOURCES[j.keySource] || "official" } };
    for (const f of PARTS) if (Array.isArray(src[f])) q[f] = src[f].slice();
    if (j.math === "none") q._math = "none";
    if (j.fig && j.fig.kind === "img" && typeof j.fig.src === "string") q.fig = { kind: "img", url: "content-dist/" + j.fig.src, alt: j.fig.alt || "" };
    return q;
  }
  function examOf(pack, j) {
    const cfg = root.PYQ.config(pack);
    return (cfg && cfg.exams.find(e => e.exam === j.pyq.exam)) || null;
  }
  // A, B, C, D, or 1-4 where the exam numbers its options (core/pyq.js optionLabels).
  function optLabel(pack, j, i) {
    const e = examOf(pack, j);
    return e && e.optionLabels === "numeric" ? String(i + 1) : String.fromCharCode(65 + i);
  }

  // A ?q= link whose question can't show (under the floor since, retired, disputed, unknown): the exam
  // page as usual, plus this one line, not a silent fallback (tester N1, 2cd3938b). English here;
  // core/i18n.js shows q.linkRefused in Marathi. After the page's own redraw (setTimeout).
  const REFUSED = "The question in that link isn't part of practice.";
  // pack: signed in, the runner holds the line through the home's later redraws (renderHome again
  // after noteLevels when weak spots are due, tester B1 on c2931566).
  function sayRefused(pack) {
    if (pack && root.RUNNER && root.RUNNER.holdNote) root.RUNNER.holdNote(pack.id, REFUSED);
    setTimeout(() => { const n = $("pfHomeNote"); if (n) { n.textContent = REFUSED; n.hidden = false; } }, 0);
  }

  // ── Signed out: the card ──
  let shown = null;   // { exam, q, choice, answer, letters, more } while the card is on show
  const intentOf = (s) => ({ kind: "question", exam: s.exam, q: s.q, choice: s.choice });
  function intent() {
    if (!shown || !$("qlCard")) return null;
    try { if (root.WORKSPACE && root.WORKSPACE.current() !== shown.exam) return null; } catch (_) { return null; }
    return intentOf(shown);
  }
  function cardHtml(pack, j) {
    const Q = root.QTYPES, q = asQuestion(j, root.I18N ? root.I18N.lang() : "en"), t = Q.of(q);
    const label = root.PYQ.labelFor(q, pack);
    const stem = t.stemHtml ? t.stemHtml(q) : Q.textHtml(q, q.question);
    const parts = t.partsHtml ? t.partsHtml(q, false) : "";
    const fig = q.fig ? `<span class="qt-fig ql-fig"><img src="${esc(q.fig.url)}" alt="${esc(q.fig.alt)}" decoding="async">${Q.figZoomBtn ? Q.figZoomBtn() : ""}</span>` : "";
    const opts = q.options.map((o, i) => `<button type="button" class="ql-opt" data-ql-opt="${i}" aria-pressed="false">` +
      `<span class="ql-opt-letter" aria-hidden="true">${esc(optLabel(pack, j, i))}</span><span class="sr-only">Option ${esc(optLabel(pack, j, i))}: </span>` +
      `<span class="ql-opt-text">${Q.textHtml(q, o)}</span></button>`).join("");
    const data = esc(JSON.stringify(intentOf(shown)));
    // Anyone can sign up (one-step sign-up: no age or country asked).
    return `<section class="eh-card ql-card" id="qlCard" aria-labelledby="qlLabel">` +
      `<h2 id="qlLabel" class="ql-label" tabindex="-1">${esc(label)}</h2>` +
      `<div class="ql-stem">${stem}${fig}</div>` + (parts ? `<div class="ql-parts">${parts}</div>` : "") +
      `<div class="ql-options" role="group" aria-label="${root.I18N && typeof root.I18N.t === "function" ? esc(root.I18N.t("common.answerChoices")) : "Answer choices"}">${opts}</div>` +
      `<p class="ql-picked" id="qlPicked" role="status" aria-live="polite"></p></section>` +
      `<section class="eh-card pf-guest ql-signup" id="qlSignup" aria-labelledby="qlSignupTitle">` +
      `<h2 id="qlSignupTitle" class="eh-card-title">Sign up free to see why</h2>` +
      `<p class="ql-signup-text">${esc(shown.more)}</p>` +
      `<div class="pf-guest-actions"><button type="button" class="btn btn-primary" data-guest-act="signup" data-intent="${data}">Sign up free</button>` +
      `<button type="button" class="btn btn-secondary" data-guest-act="signin" data-intent="${data}">Sign in</button></div></section>`;
  }
  // The exam page puts the question first while it shows (styles.css .eh.is-qlink).
  function firstOnPage(on) {
    const eh = document.querySelector("#examHome .eh");
    if (eh) eh.classList.toggle("is-qlink", !!on);
  }
  const signedOut = () => !!(root.RUNNER && root.RUNNER.signedOut && root.RUNNER.signedOut());
  function renderGuest(pack, q) {
    const box = $("ehPractice");
    shown = null;
    firstOnPage(false);
    if (!box) return Promise.resolve(false);
    box.innerHTML = `<p class="pf-home-note ql-loading" role="status">Loading the question…</p>`;
    box.hidden = false;
    const still = () => root.WORKSPACE && root.WORKSPACE.current() === pack.id && signedOut();
    return Promise.all([fetchFor(pack, q), root.EXAM_ROUTER.loadMath().catch(() => null)]).then(([j]) => {
      if (!still()) return false;
      const ok = accept(pack, j, q);
      if (!ok) { root.RUNNER.renderGuest(pack); sayRefused(); return false; }
      const e = examOf(pack, ok);
      // Whose key marks it, said only when it isn't the official one (core/pyq.js markedBy; compliance F3).
      const kq = asQuestion(ok);
      const keyLine = kq._pyq.keySource !== "official" && root.PYQ.markedBy ? root.PYQ.markedBy(kq) : "";
      shown = { exam: pack.id, q, choice: null, answer: ok.answer, letters: [0, 1, 2, 3].map(i => optLabel(pack, ok, i)), keyLine,
        more: "And practise more " + (e ? e.short : "") + " past papers like this, every answer explained." };
      box.innerHTML = cardHtml(pack, ok);
      firstOnPage(true);
      // Keyboard and screen-reader users start at the question, as it now comes first.
      const t = document.activeElement;
      if (!t || t === document.body || t.id === "ehTitle") $("qlLabel").focus({ preventScroll: true });
      return true;
    }).catch(err => {
      console.warn("Question link didn't load: " + (err && err.stack || err));
      if (still()) root.RUNNER.renderGuest(pack);
      return false;
    });
  }
  // A tap answers it, once: their option right or wrong, the correct one
  // marked, a one-line result; the buttons' intent carries the choice.
  function choose(i) {
    if (!shown || shown.choice !== null || !Number.isInteger(i) || i < 0 || i > 3) return;
    const card = $("qlCard");
    if (!card) return;
    shown.choice = i;
    const right = i === shown.answer;
    for (const b of card.querySelectorAll("[data-ql-opt]")) {
      const n = Number(b.dataset.qlOpt);
      b.classList.toggle("is-picked", n === i);
      b.classList.toggle("is-right", n === shown.answer);
      b.classList.toggle("is-wrong", n === i && !right);
      b.setAttribute("aria-pressed", n === i ? "true" : "false");
      b.setAttribute("aria-disabled", "true");
      const mark = n === shown.answer ? (n === i ? "your answer, correct" : "the correct answer") : n === i ? "your answer, not correct" : "";
      if (mark) b.insertAdjacentHTML("beforeend", `<span class="ql-opt-mark">${esc(mark)}</span>`);
    }
    card.classList.add("is-answered");
    const L = shown.letters;
    const res = $("qlPicked");
    res.className = "ql-picked " + (right ? "is-right" : "is-wrong");
    res.textContent = right ? "Correct: " + L[i] + " is the answer." : "Not quite. You chose " + L[i] + "; the answer is " + L[shown.answer] + ".";
    if (shown.keyLine) res.insertAdjacentHTML("beforeend", ` <span class="ql-keyline">${esc(shown.keyLine)}</span>`);
    const data = JSON.stringify(intentOf(shown));
    for (const b of document.querySelectorAll("#qlSignup [data-guest-act]")) b.dataset.intent = data;
    try { if (root.TRACK) root.TRACK.once("qlink_answered", { exam: shown.exam }); } catch (_) {}
    // The sign-up card comes into view under the result (a phone's screen ends about there).
    const su = $("qlSignup");
    if (su && su.scrollIntoView) { try { su.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (_) { su.scrollIntoView(false); } }
  }
  if (typeof document !== "undefined") document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("#qlCard [data-ql-opt]");
    if (b) choose(Number(b.dataset.qlOpt));
  });

  // ── Signed in: the question in a one-question set ──
  function open(pack, x) {
    dropParam();
    return fetchFor(pack, x && x.q).then(j => {
      const ok = accept(pack, j, x && x.q);
      if (signedOut()) return false;
      // x.medium: the link waited for the medium picker (core/workspace.js renderExam); another
      // medium's past question is refused, as practice refuses it (core/pyq.js otherMedium).
      const medium = !!(x && x.medium);
      if (!ok || (medium && root.PYQ.otherMedium && ok.pyq.shift && root.PYQ.otherMedium(pack, { _pyq: ok.pyq }))) { sayRefused(pack); return false; }
      const cfg = root.PYQ.config(pack), e = examOf(pack, ok);
      return Promise.resolve(root.RUNNER.start({ ids: [ok.id], length: 1, label: cfg.title,
        link: { reveal: !!x.reveal, medium, choice: Number.isInteger(x.choice) && x.choice >= 0 && x.choice <= 3 ? x.choice : null, more: "Practise more " + (e ? e.short : "") + " past papers" } }))
        .then(() => true);
    });
  }

  root.QLINK = { param, answerParam, wanted, fetchItem, fetchFor, linkIds, accept, asQuestion, renderGuest, open, intent, choose, dropParam, firstOnPage, Q_RE, DIR, REFUSED };
  if (typeof module !== "undefined" && module.exports) module.exports = root.QLINK;
})(typeof self !== "undefined" ? self : globalThis);
