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
 * Signed out (core/workspace.js renderExam, sign up first): #ehPractice shows
 * the question's source line ("UPSC Prelims 2024, GS Paper I, Q6", core/pyq.js
 * labelFor), its stem and four options, large; tapping an option marks it and
 * reveals nothing (no right or wrong, no key, explanation or hint); then a
 * card: create a free account to see the answer and the explanation, with the
 * usual Sign up / Sign in buttons ([data-guest-act], account.js) carrying the
 * sign-in intent { kind: "question", exam, q, choice } (core/intent.js). The
 * pattern and syllabus follow as on every exam page. No other question, no
 * "next", no timer.
 *
 * What a signed-out browser fetches for it: content-dist/q/<id>.json only, a
 * stripped payload tools/build-content.js writes for the allow-listed past
 * papers (linkPayload: origin "pyq", not dropped, not key_disputed, no
 * validUntil, no graded marks, not in a set; mcq-single, statement-count or
 * match-list): stem, options, statements or lists, image, source. No chunk of
 * the bank, so no key or explanation. An unknown, retired, disputed or
 * otherwise unlisted ID has no file: the exam page shows as usual.
 *
 * Signed in: the intent (or a signed-in visit of the link itself) opens the
 * exam's practice, then a one-question set (core/runner.js start({ link })):
 * from the intent, answered with their choice (or, with none, just revealed)
 * with the key, explanation and per-option notes exactly as practice shows
 * them, and "Practise more <exam> past papers" back to the exam's past-paper
 * card; from a plain visit, the question to answer. ?q= leaves the address.
 *
 *   QLINK.param(search)            the ?q= ID when well formed, else null
 *   QLINK.wanted(examId)           that ID when the page is on that exam's path
 *   QLINK.fetchItem(q)             Promise of the payload (or null)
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
      if (!u.searchParams.has("q")) return;
      u.searchParams.delete("q");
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
  // The payload, when it is this ID's and may show in this pack: the pack
  // takes it, has practice, and lists its exam among its past papers.
  function accept(pack, j, q) {
    if (!pack || !j || j.format !== 1 || j.kind !== "question-link" || typeof j.id !== "string" || j.id.slice(j.id.indexOf(":") + 1) !== q) return null;
    if (!Array.isArray(j.packs) || !j.packs.includes(pack.id)) return null;
    if (typeof j.stem !== "string" || !j.stem || !Array.isArray(j.options) || j.options.length !== 4) return null;
    if (!root.RUNNER || !root.RUNNER.hasContent(pack.id)) return null;
    const cfg = root.PYQ && root.PYQ.config(pack);
    if (!cfg || !j.pyq || !cfg.exams.some(e => e.exam === j.pyq.exam)) return null;
    return j;
  }
  // As a question for core/qtypes.js (a platform item with no key).
  function asQuestion(j) {
    const q = { _id: j.id, _bank: j.bank, qtype: j.qtype, question: j.stem, options: j.options.slice(),
      _pyq: { exam: j.pyq.exam, year: j.pyq.year, paper: j.pyq.paper, n: j.pyq.n, shift: j.pyq.shift || null, section: j.pyq.section || null } };
    for (const f of PARTS) if (Array.isArray(j[f])) q[f] = j[f].slice();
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

  // ── Signed out: the card ──
  let shown = null;   // { exam, q, choice } while the card is on show
  const intentOf = (s) => ({ kind: "question", exam: s.exam, q: s.q, choice: s.choice });
  function intent() {
    if (!shown || !$("qlCard")) return null;
    try { if (root.WORKSPACE && root.WORKSPACE.current() !== shown.exam) return null; } catch (_) { return null; }
    return intentOf(shown);
  }
  function cardHtml(pack, j) {
    const Q = root.QTYPES, q = asQuestion(j), t = Q.of(q);
    const label = root.PYQ.labelFor(q, pack);
    const stem = t.stemHtml ? t.stemHtml(q) : Q.textHtml(q, q.question);
    const parts = t.partsHtml ? t.partsHtml(q, false) : "";
    const fig = q.fig ? `<span class="qt-fig ql-fig"><img src="${esc(q.fig.url)}" alt="${esc(q.fig.alt)}" decoding="async"></span>` : "";
    const opts = q.options.map((o, i) => `<button type="button" class="ql-opt" data-ql-opt="${i}" aria-pressed="false">` +
      `<span class="ql-opt-letter" aria-hidden="true">${esc(optLabel(pack, j, i))}</span><span class="sr-only">Option ${esc(optLabel(pack, j, i))}: </span>` +
      `<span class="ql-opt-text">${Q.textHtml(q, o)}</span></button>`).join("");
    const data = esc(JSON.stringify(intentOf(shown)));
    const who = root.RUNNER && root.RUNNER.under18Line ? root.RUNNER.under18Line() : "Accounts are open to students in India for now.";
    return `<section class="eh-card ql-card" id="qlCard" aria-labelledby="qlLabel">` +
      `<h2 id="qlLabel" class="ql-label" tabindex="-1">${esc(label)}</h2>` +
      `<div class="ql-stem">${stem}${fig}</div>` + (parts ? `<div class="ql-parts">${parts}</div>` : "") +
      `<div class="ql-options" role="group" aria-label="Answer choices">${opts}</div>` +
      `<p class="ql-picked" id="qlPicked" role="status" aria-live="polite"></p></section>` +
      `<section class="eh-card pf-guest ql-signup" id="qlSignup" aria-labelledby="qlSignupTitle">` +
      `<h2 id="qlSignupTitle" class="eh-card-title">See the answer</h2>` +
      `<p class="ql-signup-text">Create a free account to see the answer and the explanation.</p>` +
      `<p class="pf-guest-text">${esc(who)}</p>` +
      `<div class="pf-guest-actions"><button type="button" class="btn btn-primary" data-guest-act="signup" data-intent="${data}">Sign up free</button>` +
      `<button type="button" class="btn btn-secondary" data-guest-act="signin" data-intent="${data}">Sign in</button></div></section>`;
  }
  const signedOut = () => !!(root.RUNNER && root.RUNNER.signedOut && root.RUNNER.signedOut());
  function renderGuest(pack, q) {
    const box = $("ehPractice");
    shown = null;
    if (!box) return Promise.resolve(false);
    box.innerHTML = `<p class="pf-home-note ql-loading" role="status">Loading the question…</p>`;
    box.hidden = false;
    const still = () => root.WORKSPACE && root.WORKSPACE.current() === pack.id && signedOut();
    return Promise.all([fetchItem(q), root.EXAM_ROUTER.loadMath().catch(() => null)]).then(([j]) => {
      if (!still()) return false;
      const ok = accept(pack, j, q);
      if (!ok) { root.RUNNER.renderGuest(pack); return false; }
      shown = { exam: pack.id, q, choice: null };
      box.innerHTML = cardHtml(pack, ok);
      return true;
    }).catch(err => {
      console.warn("Question link didn't load: " + (err && err.stack || err));
      if (still()) root.RUNNER.renderGuest(pack);
      return false;
    });
  }
  // A tap marks the option and nothing else; the buttons' intent carries it.
  function choose(i) {
    if (!shown || !(i >= 0 && i <= 3)) return;
    shown.choice = i;
    const card = $("qlCard");
    if (!card) return;
    let L = "";
    for (const b of card.querySelectorAll("[data-ql-opt]")) {
      const on = Number(b.dataset.qlOpt) === i;
      b.classList.toggle("is-picked", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
      if (on) L = b.querySelector(".ql-opt-letter").textContent;
    }
    $("qlPicked").textContent = "Your answer: " + L + ". Sign up to check it.";
    const data = JSON.stringify(intentOf(shown));
    for (const b of document.querySelectorAll("#qlSignup [data-guest-act]")) b.dataset.intent = data;
  }
  if (typeof document !== "undefined") document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("#qlCard [data-ql-opt]");
    if (b) choose(Number(b.dataset.qlOpt));
  });

  // ── Signed in: the question in a one-question set ──
  function open(pack, x) {
    dropParam();
    return fetchItem(x && x.q).then(j => {
      const ok = accept(pack, j, x && x.q);
      if (!ok || signedOut()) return false;
      const cfg = root.PYQ.config(pack), e = examOf(pack, ok);
      return Promise.resolve(root.RUNNER.start({ ids: [ok.id], length: 1, label: cfg.title,
        link: { reveal: !!x.reveal, choice: Number.isInteger(x.choice) && x.choice >= 0 && x.choice <= 3 ? x.choice : null, more: "Practise more " + (e ? e.short : "") + " past papers" } }))
        .then(() => true);
    });
  }

  root.QLINK = { param, wanted, fetchItem, accept, asQuestion, renderGuest, open, intent, choose, dropParam, Q_RE, DIR };
  if (typeof module !== "undefined" && module.exports) module.exports = root.QLINK;
})(typeof self !== "undefined" ? self : globalThis);
