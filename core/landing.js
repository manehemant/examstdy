/*
 * The signed-out exam page (landing release, 2026-11-29; one screen,
 * 2026-12-02): for an exam whose pack.json has a "landing" block (UPSC and
 * MPSC Prelims today; the code is the same for any pack), a visitor without an
 * account gets, instead of the exam pattern, syllabus and progress chart:
 *
 *   "The <Exam> Prelims 5"   five real past-paper questions (landing.five, in
 *                            order; a question link's ?q= question goes first
 *                            and the five follow, without it, five in all),
 *                            one at a time. One tap answers:
 *                            their option right or wrong, the correct one
 *                            marked (the payload's public key; "Marked here by
 *                            our solved key." when the key isn't the official
 *                            one), the running score with the paper's real
 *                            marking (each question's own paper's: UPSC GS +2,
 *                            -2/3; MPSC +2, -1/2 since 2021, -2/3 for 2017-2020), the explanation's first words
 *                            blurred behind "Sign up free to see" (the
 *                            payload's teaser, never the explanation), and
 *                            "Next question". After the last one, the score
 *                            card. Benchmarks are the exam's own, never ours:
 *                            the published General cut-off (landing.cutoffs,
 *                            only the entries marked verified) as a pace on
 *                            this many questions; with none, the score alone.
 *                            No "X% of students" figure anywhere.
 *
 * One screen, no page scroll (owner, 2026-12-02: 96% of ad visits are phones in
 * the Facebook or Instagram browser, and the old page put the options below the
 * fold): every state (a question, the question answered, the score card) fits
 * 100dvh from 360x600 up, phones and desktops alike. The page's own header
 * gives way to a slim bar (logo, "1 of 5", one Sign up); Q1 has a one-line hook
 * (landing.hook), the others none; no sticky bar and no marketing section
 * below (both pushed the options off the screen). fit() steps the type down
 * (17px on phones, 19px on desktops, to a floor of 15px), tightens the spacing
 * and, once answered, folds the options that are neither picked nor right to
 * their letter (the text stays for screen readers) and, last, tucks the
 * question behind a one-line "Show question" (already read), until the page
 * doesn't scroll. No text is ever cut short: two lines must never read the
 * same (tester, 2026-12-02). A new question ignores a real tap for 400 ms, so
 * the second tap of a double-tap on Next can't answer it. On a screen where a question still
 * wouldn't fit at the floor, the landing shows a spare that does
 * (landing.spare, the bank's toughest grade too) in its place; a ?q= ad
 * question always shows, first.
 *
 * The ?q= question's pill says "The question from the ad" only when the visit
 * came from a paid ad (utm_medium paid or paid_social, the values our ads'
 * links carry); any other ?q= visit (an organic post, a shared link) reads
 * "The question from the link", which is true for it (r17 round 2). Read
 * from the address only; nothing is stored or sent. A ?q= question that can't
 * show (core/qlink.js accept: under the practice floor, a stale file) leaves
 * the five as they are, and Q1 carries one more pill, "The question in that
 * link isn't part of practice." (q.linkRefused; r18, tester N1).
 *
 * A browser that remembers an account but is signed out (account.js
 * SATPREP_GUEST.returning) reads "Sign in to see why", with Sign up beside it.
 * The page shows nothing of this device's progress (account.js sets it aside
 * first) and writes none (the guest write guard).
 *
 * Every Sign up / Sign in button carries the sign-in intent of the question on
 * show ({ kind: "question", exam, q, choice }, core/intent.js), so after
 * signing up they land on it answered, with the explanation (core/qlink.js
 * open). Preview mode never gets this page (core/workspace.js gated).
 *
 * Bare counts (track.js TRACK.once: once per page load for each type and
 * value, no personal data; 20261210000001_landing_funnel.sql), for the admin
 * Traffic tab's landing funnel: lp_shown (the first question drew),
 * lp_q_shown n, lp_answered n, lp_next n, lp_score_shown, lp_try_again and
 * lp_signup_click (value: the question n for the lock's button, 10 for the
 * slim bar's, 20 for the score card's). The first answer on a page also counts
 * as "qlink_answered", as before.
 *
 *   LANDING.has(pack)                  the pack has a landing block with questions
 *   LANDING.order(five, q)             the IDs to show: ?q= first, then the five, five in all
 *   LANDING.pool(five, spare, q)       every candidate: ?q= first, the five, then the spares
 *   LANDING.pick(ids, fits, lead)      the five to show: lead first, then those that fit, in order
 *   LANDING.place(code)                a sign-up button's placement code ("header", "score", or a question n)
 *   LANDING.paidVisit(search)          true when the address's utm_medium is a paid ad's (paid, paid_social)
 *   LANDING.shortLabel(label, body)    "UPSC Prelims 2024, GS Paper I, Q18" -> "Prelims 2024 · GS I · Q18"
 *   LANDING.keepNumbers(s)             the card's line: a Marathi part's closing number kept with its word ("प्रश्न ३२")
 *   LANDING.schemeOf(pack)             { right, wrong } for the landing's paper
 *   LANDING.cutoffsOf(pack, opts)      the cut-offs that may show, newest first
 *   LANDING.score(picks, answers, s)   the total with that marking
 *   LANDING.pace(n, s, cut)            what clearing that cut-off takes on n questions
 *   LANDING.pattern(pack)              the past papers' "How many" bars, or null (no clear pattern)
 *   LANDING.render(pack, q)            draws it in #ehPractice (Promise: true, or false after a fallback)
 *   LANDING.fit()                      fits the page to the screen again (resize does it too)
 *   LANDING.intent()                   the question on show as a sign-in intent, or null
 *   LANDING.choose(i), next(), again()  the page's buttons (tests call them too)
 */
(function (root) {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const T = (v) => (root.EXAM_PACKS ? root.EXAM_PACKS.text(v) : (v && typeof v === "object" ? v.en : v) || "");
  const brand = () => (root.SATPREP_BRAND && root.SATPREP_BRAND.name) || "ExamStdy";
  const MAX = 5;
  const shortId = (id) => String(id || "").slice(String(id || "").indexOf(":") + 1);
  const conf = (pack) => (pack && pack.json && pack.json.landing && typeof pack.json.landing === "object" ? pack.json.landing : null);
  // The page's words in the visitor's language (core/i18n.js, core/strings.js), with
  // Devanagari digits in Marathi (N); English when the language layer isn't loaded (node tests).
  const L = (key, vals) => (root.I18N ? root.I18N.t(key, vals) : key);
  const N = (x) => (root.I18N ? root.I18N.num(x) : String(x));

  function has(pack) {
    // Tests only: the plain question-link card (core/qlink.js) a pack without a landing gets.
    const hook = root.SATPREP_TEST_HOOK && typeof root.SATPREP_TEST_HOOK === "object" ? root.SATPREP_TEST_HOOK : {};
    if (hook.noLanding === true) return false;
    const c = conf(pack);
    return !!c && Array.isArray(c.five) && c.five.length > 0;
  }

  // ?q= first (when it is a well-formed ID), then the five without it; five in all.
  function order(five, q) {
    const list = (Array.isArray(five) ? five : []).map(shortId).filter(Boolean);
    const out = q ? [q].concat(list.filter(x => x !== q)) : list.slice();
    return [...new Set(out)].slice(0, MAX);
  }

  // The landing's paper (landing.paper, a pyq.papers id) and its marking.
  function paperOf(pack) {
    const c = conf(pack), J = pack.json, P = (J.pyq && J.pyq.papers) || [];
    return P.find(p => p.id === (c && c.paper) && !p.exam) || P.find(p => p.id === (c && c.paper)) || null;
  }
  // A marking scheme as { right, wrong }. A third written as -0.6667 is scored as the fraction
  // itself, so five wrong are -3.33, not -3.3335.
  function markOf(m) {
    if (!m || typeof m.correct !== "number") return null;
    const wrong = typeof m.wrong === "number" ? Math.abs(m.wrong) : 0;
    const frac = /^1\/3$/.test(m.wrongFraction || "") || Math.abs(wrong / m.correct - 1 / 3) < 0.001 ? m.correct / 3 : wrong;
    return { right: m.correct, wrong: frac };
  }
  function schemeOf(pack) {
    const p = paperOf(pack);
    return markOf(p && pack.json.marking ? pack.json.marking[p.marking] : null);
  }
  // A question's own paper's marking (compliance A2, 2026-11-29): its pyq.papers entry, then
  // the overrides for its year (MPSC's 2017-2020 papers deduct a third, later ones a quarter),
  // as core/pyq.js applies them to a full paper. null when the pack doesn't say.
  function schemeOfItem(pack, j) {
    const J = pack.json, c = J.pyq || {}, y = j && j.pyq;
    if (!y || !Array.isArray(c.papers)) return null;
    const base = c.papers.find(p => p && p.id === y.paper && (!p.exam || p.exam === y.exam));
    if (!base) return null;
    let key = base.marking;
    for (const o of Array.isArray(c.overrides) ? c.overrides : []) {
      if (!o || (o.exam && o.exam !== y.exam) || (o.paper && o.paper !== y.paper)) continue;
      if (Number.isInteger(o.year) && o.year !== y.year) continue;
      if (Array.isArray(o.years) && !(y.year >= o.years[0] && y.year <= (o.years[1] || o.years[0]))) continue;
      if (o.marking) key = o.marking;
    }
    return markOf(J.marking ? J.marking[key] : null);
  }
  function secondsOf(pack) {
    const p = paperOf(pack);
    return p && p.minutes > 0 && p.count > 0 ? Math.round(p.minutes * 60 / p.count) : null;
  }
  // Published cut-offs that may show: verified ones only (opts.unverified: tests), newest first.
  function cutoffsOf(pack, opts) {
    const c = conf(pack);
    const all = c && Array.isArray(c.cutoffs) ? c.cutoffs : [];
    const hook = root.SATPREP_TEST_HOOK && typeof root.SATPREP_TEST_HOOK === "object" ? root.SATPREP_TEST_HOOK : {};
    const loose = (opts && opts.unverified) || hook.landingCutoffs === "unverified";
    return all.filter(x => x && Number.isInteger(x.year) && typeof x.marks === "number" && x.outOf > 0 && (x.verified === true || loose))
      .sort((a, b) => b.year - a.year);
  }

  // s: one scheme for every question, or one per question.
  function score(picks, answers, s) {
    let t = 0;
    for (let k = 0; k < picks.length; k++) {
      const m = Array.isArray(s) ? s[k] : s;
      if (Number.isInteger(picks[k])) t += picks[k] === answers[k] ? m.right : -m.wrong;
    }
    return t;
  }
  // The most marks these questions can earn (each question's own "right").
  const maxOf = (schemes, n) => schemes.slice(0, n).reduce((a, m) => a + m.right, 0);
  // The marks clearing that cut-off takes on n questions of this marking.
  const pace = (n, s, cut) => n * s.right * cut.marks / cut.outOf;
  const sign = (x) => (x < -0.0049 ? "−" : "+") + Math.abs(x).toFixed(2);
  const num = (x) => (Number.isInteger(x) ? String(x) : x.toFixed(2));

  // ── The chart (build-time counts in the manifest) ──
  function pattern(pack) {
    const c = conf(pack), pc = c && c.pattern;
    if (!pc) return null;
    let papers = [];
    try { const m = root.LOADER.forPack(pack.id).manifest; papers = (m && m.pyq && m.pyq.papers) || []; } catch (_) { papers = []; }
    const years = new Map();
    for (const p of papers) {
      if (p.exam !== pc.exam || p.paper !== pc.paper) continue;
      const y = years.get(p.year) || { asked: 0, hm: 0 };
      y.asked += (p.n || 0) + (p.dropped || 0) + (p.leftOut || 0);
      y.hm += p.hm || 0;
      years.set(p.year, y);
    }
    const rows = [...years.entries()].sort((a, b) => a[0] - b[0]).filter(([, y]) => y.asked > 0)
      .map(([year, y]) => ({ year, per100: Math.round(y.hm / y.asked * 100) }));
    if (rows.length < 3) return null;
    const peak = Math.max(...rows.map(r => r.per100)), low = Math.min(...rows.map(r => r.per100));
    // A clear pattern: a year with at least 10 in 100, and another with a quarter of that or less.
    if (peak < 10 || low > peak / 4) return null;
    const from = rows.find(r => r.per100 >= peak / 2).year;
    // The run of years before the first one that asks it at all, as one bar ("2016–21").
    let lead = 0;
    while (lead < rows.length && rows[lead].per100 === 0) lead++;
    const bars = [];
    if (lead >= 2) bars.push({ label: rows[0].year + "–" + String(rows[lead - 1].year).slice(-2), per100: 0 });
    for (const r of rows.slice(lead >= 2 ? lead : 0)) bars.push({ label: String(r.year), per100: r.per100 });
    return { from, peak, bars };
  }

  // Every candidate, in the order they're wanted: ?q= first, the five, then the spares.
  function pool(five, spare, q) {
    const list = (Array.isArray(five) ? five : []).concat(Array.isArray(spare) ? spare : []).map(shortId).filter(Boolean);
    return [...new Set(q ? [q].concat(list) : list)];
  }
  // The five to show from those candidates: the lead (a ?q= ad question) first whatever its
  // size, then the ones that fit this screen, in order; when too few fit, the others in order.
  function pick(ids, fits, lead) {
    const out = lead ? [lead] : [];
    const rest = ids.filter(id => id !== lead);
    for (const id of rest) if (out.length < MAX && fits(id, out.length)) out.push(id);
    for (const id of rest) if (out.length < MAX && !out.includes(id)) out.push(id);
    return out.slice(0, MAX);
  }
  // The source line, short: "UPSC Prelims 2024, GS Paper I, Q18" -> "Prelims 2024 · GS I · Q18".
  function shortLabel(label, body) {
    let s = String(label || "");
    if (body && s.indexOf(body + " ") === 0) s = s.slice(body.length + 1);
    return s.replace(/\bPaper\s+(?=[IVX]+\b)/g, "").split(/,\s*/).join(" · ");
  }
  // On the card, a Marathi part's closing number stays with the word before it ("प्रश्न ३२"): at
  // 360px the line broke before "३२" alone (tester L-b of 8792eea4). A no-break space; the page's
  // translator leaves a Marathi label alone (no Latin). English labels are as before ("Q32" has no
  // space, and shortLabel's own output stays plain for its callers).
  const keepNumbers = (s) => String(s).split(" · ").map(p => p.replace(/ (?=[०-९]{1,4}$)/, " ")).join(" · ");
  // lp_signup_click's value: where the button was (a question n for the lock's).
  const PLACES = { header: 10, score: 20 };
  function place(code) {
    if (PLACES[code]) return PLACES[code];
    const n = Number(code);
    return Number.isInteger(n) && n >= 1 && n <= MAX ? n : null;
  }
  // utm_medium values our paid ads' links carry: "paid" (the UPSC/MPSC starter ads,
  // marketing/examstdy/ads/log.md) and "paid_social" (scholarship campaign v2, ads.json utm.medium).
  // Anything else, or none, isn't an ad visit, so the pill mustn't say it is.
  const PAID_MEDIA = ["paid", "paid_social"];
  function paidVisit(search) {
    try {
      const v = new URLSearchParams(search !== undefined ? search : root.location.search).get("utm_medium");
      return !!v && PAID_MEDIA.includes(v.trim().toLowerCase());
    } catch (_) { return false; }
  }

  // ── The page ──
  const GUARD_MS = 400;
  const now = () => (root.performance && root.performance.now ? root.performance.now() : Date.now());
  let st = null;   // { pack, items, picks, i, fromAd, scheme, schemes, cuts, seconds, returning, ... }
  const returning = () => !!(root.SATPREP_GUEST && root.SATPREP_GUEST.returning);
  const letter = (k) => st.letters[k];
  const intentFor = (k) => {
    const j = st.items[Math.min(k, st.items.length - 1)];
    return { kind: "question", exam: st.pack.id, q: shortId(j.id), choice: Number.isInteger(st.picks[k]) ? st.picks[k] : null };
  };
  function intent() {
    if (!st || !$("lpFive")) return null;
    try { if (root.WORKSPACE && root.WORKSPACE.current() !== st.pack.id) return null; } catch (_) { return null; }
    return intentFor(st.i >= st.items.length ? 0 : st.i);
  }
  // Sign-up and sign-in buttons (account.js handles [data-guest-act]); the data-intent is set by
  // syncIntent(), data-lp-place says where it is (lp_signup_click).
  function ctaHtml(signupText, cls, where) {
    const k = cls ? " " + cls : "", at = ` data-lp-place="${esc(where)}"`;
    return returning()
      ? `<button type="button" class="btn btn-primary${k}" data-guest-act="signin" data-lp-cta${at}>${esc(L("lp.signinWhy"))}</button> <button type="button" class="btn btn-secondary${k}" data-guest-act="signup" data-lp-cta${at}>${esc(L("common.signup"))}</button>`
      : `<button type="button" class="btn btn-primary${k}" data-guest-act="signup" data-lp-cta${at}>${esc(signupText)}</button>`;
  }
  function syncIntent() {
    if (!st) return;
    const data = JSON.stringify(intentFor(st.i >= st.items.length ? 0 : st.i));
    for (const b of document.querySelectorAll("[data-lp-cta]")) b.dataset.intent = data;
  }

  // The slim bar: the logo, "1 of 5" with its dots, and one account button.
  function topHtml() {
    const B = root.SATPREP_BRAND || {};
    const cta = returning()
      ? `<button type="button" class="btn btn-secondary lp-top-cta" data-guest-act="signin" data-lp-cta data-lp-place="header">${esc(L("common.signin"))}</button>`
      : `<button type="button" class="btn btn-primary lp-top-cta" data-guest-act="signup" data-lp-cta data-lp-place="header">${esc(L("common.signup"))}</button>`;
    return `<div class="lp-top" id="lpTop"><div class="brand lp-brand"><span class="brand-mark" aria-hidden="true">${esc(B.mark || "E")}</span><span class="brand-name">${esc(brand())}</span></div>` +
      `<div class="lp-dots" id="lpDots" role="img"></div>${root.I18N ? root.I18N.switchHtml() : ""}${cta}</div>`;
  }
  function dotsHtml() {
    const n = st.items.length;
    const dots = st.items.map((j, k) => {
      const cls = k < st.picks.length && Number.isInteger(st.picks[k]) ? (st.picks[k] === j.answer ? "is-right" : "is-wrong") : k === st.i ? "is-current" : "";
      return `<i class="lp-dot ${cls}"></i>`;
    }).join("");
    const at = Math.min(st.i + 1, n);
    return `<span class="lp-dots-row" aria-hidden="true">${dots}</span><span class="lp-dots-text">${esc(L("lp.of", { at, n }))}</span>`;
  }

  // One line: the score so far and, with a verified cut-off, the pace that clears it here.
  function scoreLine() {
    const n = st.picks.filter(Number.isInteger).length, of = maxOf(st.schemes, n);
    const total = score(st.picks, st.items.map(j => j.answer), st.schemes);
    let html = L(st.body ? "lp.score" : "lp.scoreSimple", { body: esc(st.body), total: "<b>" + N(sign(total)) + "</b>", of: num(of) });
    const cut = st.cuts[0];
    if (cut) html += " · " + L("lp.pace", { year: cut.year, pace: (of * cut.marks / cut.outOf).toFixed(2) });
    return html;
  }

  function cardHtml() {
    // In the page's language when the payload has it (Marathi on the Marathi landing, tester B3).
    const lang = root.I18N ? root.I18N.lang() : "en";
    const Q = root.QTYPES, j = st.items[st.i], q = root.QLINK.asQuestion(j, lang), t = Q.of(q);
    const tr = q._lang !== "en" ? j.tr[q._lang] : null;
    const label = root.PYQ.labelFor(q, st.pack);
    const stem = t.stemHtml ? t.stemHtml(q) : Q.textHtml(q, q.question);
    const parts = t.partsHtml ? t.partsHtml(q, false) : "";
    // Its size (preloaded in render()) goes on the tag, so fit() can size it before it paints.
    const dim = q.fig ? figDims[q.fig.url] : null;
    const fig = q.fig ? `<span class="qt-fig ql-fig"><img src="${esc(q.fig.url)}" alt="${esc(q.fig.alt)}"${dim ? ` width="${dim[0]}" height="${dim[1]}"` : ""} decoding="async">${Q.figZoomBtn ? Q.figZoomBtn() : ""}</span>` : "";
    const done = Number.isInteger(st.picks[st.i]), pick = st.picks[st.i], ans = j.answer;
    // Short choices ("Only two", "All four") sit two by two; short statements in two columns.
    const short = !q.fig && q.options.every(o => String(o).length <= 22 && !/\$|\\\(/.test(String(o)));
    const shortList = Array.isArray(q.statements) && q.statements.length > 2 && q.statements.every(s => String(s).length <= 24);
    const opts = q.options.map((o, k) => {
      const cls = done ? (k === ans ? " is-right" : k === pick ? " is-wrong" : "") : "";
      const mark = done ? (k === ans ? (k === pick ? L("lp.mine.right") : L("lp.theRight")) : k === pick ? L("lp.mine.wrong") : "") : "";
      return `<button type="button" class="lp-opt${cls}" data-lp-opt="${k}"${done ? " disabled" : ""}>` +
        `<span class="lp-opt-letter" aria-hidden="true">${esc(letter(k))}${done && k === ans ? " ✓" : ""}</span><span class="sr-only">${esc(L("lp.option", { letter: letter(k) }))} </span>` +
        `<span class="lp-opt-text">${Q.textHtml(q, o)}</span>${mark ? `<span class="sr-only"> (${esc(mark)})</span>` : ""}</button>`;
    }).join("");
    // A ?q= link whose question can't show: Q1 is one of the five, and this says why the linked one isn't (tester N1).
    const pills = `<span class="lp-pill">${esc(subjectOf(j))}</span>` + (st.fromAd && st.i === 0 ? `<span class="lp-pill is-hot">${esc(L(st.paid ? "lp.fromAd" : "lp.fromLink"))}</span>` : "") +
      (st.refused && st.i === 0 ? `<span class="lp-pill lp-refused">${esc(L("q.linkRefused"))}</span>` : "");
    let after = "";
    if (done) {
      const right = pick === ans;
      const keyLine = q._pyq.keySource !== "official" && root.PYQ.markedBy ? root.PYQ.markedBy(q) : "";
      const tz = tr && tr.teaser ? tr.teaser : j.teaser;
      const teaser = tz ? tz + "…" : L("lp.teaser");
      // "Why D is right, and why the others are traps": the part after the comma gives way on a phone.
      const lock = String(st.lock || L("lp.lock")).replace("{answer}", letter(ans));
      const cut = lock.indexOf(", ");
      const lockHtml = cut > 0 ? `${esc(lock.slice(0, cut))}<span class="lp-lock-more">${esc(lock.slice(cut))}</span>` : esc(lock);
      after = `<div class="lp-after">` +
        `<div class="lp-verdict"><p class="lp-result ${right ? "is-right" : "is-wrong"}" id="lpResult" role="status">${esc(L(right ? "lp.right" : "lp.wrong", { letter: letter(ans) }))}` +
        (keyLine ? ` <span class="ql-keyline">${esc(keyLine)}</span>` : "") + `</p>` +
        `<button type="button" class="btn btn-primary lp-next" id="lpNext" data-lp-next>${esc(L(st.i < st.items.length - 1 ? "lp.next" : "lp.seeScore"))}</button></div>` +
        `<p class="lp-running" id="lpRunning">${scoreLine()}</p>` +
        `<div class="lp-locked"><p class="lp-why" aria-hidden="true">${esc(teaser)}</p>` +
        // A remembered account gets two buttons there (Sign in to see why, Sign up): on a phone the words give way to the lock.
        `<div class="lp-lockmsg${returning() ? " is-two" : ""}"><span class="lp-lock-text"><span aria-hidden="true">🔒 </span><span class="lp-lock-words">${lockHtml}</span></span> ${ctaHtml(L("lp.signupSee"), "", String(st.i + 1))}</div></div></div>`;
    }
    const full = esc(label);
    // Answered, when nothing else makes room (fit()'s last step): the question tucked behind this.
    const showQ = done ? `<button type="button" class="lp-showq" data-lp-showq aria-expanded="${st.showQ ? "true" : "false"}">${esc(L(st.showQ ? "lp.hideQ" : "lp.showQ"))}</button>` : "";
    return `<article class="lp-card${done ? " is-answered" : ""}${st.showQ ? " is-qopen" : ""}" id="lpCard" aria-labelledby="lpLabel">` +
      `<div class="lp-src"><h2 class="lp-label" id="lpLabel" tabindex="-1" aria-label="${full}" title="${full}">${esc(keepNumbers(shortLabel(label, st.body)))}</h2>${pills}</div>` + showQ +
      `<div class="ql-stem lp-stem" lang="${q._lang}">${stem}${fig}</div>` + (parts ? `<div class="ql-parts lp-parts${shortList ? " is-short" : ""}" lang="${q._lang}">${parts}</div>` : "") +
      `<div class="lp-options${short ? " is-short" : ""}" role="group" lang="${q._lang}" aria-label="${esc(L("common.answerChoices"))}">${opts}</div>${after}</article>`;
  }
  const subjectOf = (j) => st.subjects[shortId(j.id)] || "";

  function scoreHtml() {
    const n = st.items.length, max = maxOf(st.schemes, n);
    const answers = st.items.map(j => j.answer);
    const right = st.picks.filter((p, k) => p === answers[k]).length;
    const total = score(st.picks, answers, st.schemes);
    const pct = Math.round(total / max * 100);
    const cut = st.cuts[0];
    // One line on the cut-off (the newest verified one), or the share of the marks without one.
    let line = L("lp.share", { pct: "<b>" + N((pct < 0 ? "−" + Math.abs(pct) : pct) + "%") + "</b>" });
    // The pack's stage in the page's language ({ en, mr }: the scholarship packs; read now, so a
    // language switch on the score card shows it in the new one).
    const stage = T(conf(st.pack).stage) || st.stage;
    let more = L("lp.more", { stage: esc(stage) });
    if (cut) {
      const cutPct = Math.round(cut.marks / cut.outOf * 100), need = max * cut.marks / cut.outOf;
      line = L("lp.cut", { stage: esc(stage), year: cut.year, category: esc(cut.category || L("lp.general")), marks: cut.marks.toFixed(2), outOf: num(cut.outOf), pct: cutPct }) + " " +
        "<b>" + (total >= need ? L("lp.above", { n }) : L("lp.short", { gap: (need - total).toFixed(2), n })) + "</b>";
      more = L("lp.moreYear", { year: cut.year });
    }
    // Where the cut-off comes from: the exam body's own published figure (landing.cutoffNote, the entry's url).
    const note = cut && T(conf(st.pack).cutoffNote);
    const src = cut && /^https:\/\//.test(cut.url || "") ? ` <a class="lp-src-link" href="${esc(cut.url)}" target="_blank" rel="noopener noreferrer">${esc(L("lp.source"))}</a>` : "";
    const foot = note ? `<p class="lp-score-note">${esc(note)}${src}</p>` : "";
    return `<section class="lp-score" id="lpScore" aria-labelledby="lpScoreTitle">` +
      `<p class="lp-score-big" aria-hidden="true">${N(right)}<span>/${N(n)}</span></p>` +
      `<h2 id="lpScoreTitle" class="lp-score-title" tabindex="-1">${esc(L(st.body ? "lp.got" : "lp.gotSimple", { right, n, total: sign(total), max: num(max), body: st.body }))}</h2>` +
      `<p class="lp-score-line">${line}</p><p class="lp-score-more">${more}</p>` +
      `<div class="lp-score-actions">${ctaHtml(L("common.signupFree"), "lp-on-dark", "score")} <button type="button" class="btn btn-secondary lp-again" data-lp-again>${esc(L("lp.again"))}</button></div>${foot}</section>`;
  }

  function stageHtml() {
    return st.i >= st.items.length ? scoreHtml() : cardHtml();
  }
  function draw({ focus } = {}) {
    const stage = $("lpStage"), dots = $("lpDots");
    if (!stage || !st) return;
    dots.innerHTML = dotsHtml();
    dots.setAttribute("aria-label", st.i >= st.items.length ? L("lp.allAnswered", { n: st.items.length }) : L("lp.qOf", { n: st.i + 1, total: st.items.length }));
    // The hook is Q1's alone; the heading stays for screen readers on the others.
    const hook = $("lpTitle");
    if (hook) hook.classList.toggle("sr-only", st.i !== 0);
    $("lpFive").classList.toggle("is-score", st.i >= st.items.length);
    stage.innerHTML = stageHtml();
    // A question just drawn ignores real taps for a moment (the double-tap guard, see the click handler).
    if (st.i < st.items.length && !Number.isInteger(st.picks[st.i])) st.shownAt = now();
    syncIntent();
    for (const img of stage.querySelectorAll("img")) if (!img.complete) img.addEventListener("load", fit, { once: true });
    fit();
    if (focus) { const h = $(st.i >= st.items.length ? "lpScoreTitle" : "lpLabel"); if (h) h.focus({ preventScroll: true }); }
  }

  // ── One screen ──
  // The steps fit() takes, roomiest first: the type size (px) on this screen, tighter spacing,
  // and at each size (answered only) the options that are neither picked nor right folded to
  // their letter before the type gets smaller (once answered, those matter less than the size);
  // last, answered, the question (stem and statements) behind "Show question", unless opened.
  function levels() {
    const sizes = (root.innerWidth || 0) >= 1024 ? [19, 18, 17, 16, 15] : [17, 16, 15];
    const out = [{ fs: sizes[0] }];
    for (const fs of sizes) out.push({ fs, tight: true }, { fs, tight: true, fold: true });
    if (!(st && st.showQ)) out.push({ fs: 15, tight: true, fold: true, squeeze: true });
    return out;
  }
  const over = () => { const el = document.scrollingElement || document.documentElement; return el.scrollHeight - (root.innerHeight || el.clientHeight); };
  function apply(box, l) {
    box.style.setProperty("--lp-fs", l.fs + "px");
    box.classList.toggle("is-tight", !!l.tight);
    box.classList.toggle("is-folded", !!l.fold);
    box.classList.toggle("is-squeezed", !!l.squeeze);
  }
  // A figure (the scholarship papers' diagrams) is sized here too (tester B2, 2026-12-07: three
  // questions with a figure ran off the screen): as large as the column, 2.5 times its own size
  // and 45% of the screen allow, then smaller, step by step, down to a floor (a third of the
  // screen at the first type size, a fifth after), before the type gets smaller. --lp-fig is
  // its height; styles.css keeps its shape (object-fit).
  const figDims = {};   // url -> [width, height], preloaded by render()
  function figOf(box) { return box.querySelector(".lp-stem .ql-fig img"); }
  function figSize(img) {
    const w = img.naturalWidth || Number(img.getAttribute("width")) || 0, h = img.naturalHeight || Number(img.getAttribute("height")) || 0;
    return w && h ? [w, h] : null;
  }
  function tryLevel(box, l, k) {
    apply(box, l);
    const img = figOf(box), d = img && figSize(img);
    if (!d) { box.style.removeProperty("--lp-fig"); return over() <= 0; }
    // The column less the enlarge button's lane (styles.css .qt-fig padding-right): the picture's room.
    const fig = img.parentNode, pad = fig && fig.clientWidth ? parseFloat(root.getComputedStyle(fig).paddingRight) || 0 : 0;
    const ih = root.innerHeight || 0, col = Math.max(1, ((img.closest(".lp-stem") || box).clientWidth || d[0]) - pad);
    const top = Math.floor(Math.min(d[1] * 2.5, ih * 0.45, col * d[1] / d[0]));
    box.style.setProperty("--lp-fig", top + "px");
    const o = over();
    if (o <= 0) return true;
    const floor = Math.min(top, Math.max(110, Math.floor(ih * (k === 0 ? 0.33 : 0.2))));
    const h = Math.max(floor, top - o);
    box.style.setProperty("--lp-fig", h + "px");
    return over() <= 0;
  }
  // The roomiest step at which the page doesn't scroll (else the last); true when it fits.
  function fit() {
    const box = $("lpFive");
    if (!box || !box.isConnected) return false;
    const all = levels();
    for (let k = 0; k < all.length; k++) if (tryLevel(box, all[k], k)) return true;
    return false;
  }
  let fitFrame = 0;
  if (typeof window !== "undefined") window.addEventListener("resize", () => {
    if (!st || fitFrame) return;
    fitFrame = (root.requestAnimationFrame || setTimeout)(() => { fitFrame = 0; if (st) fit(); });
  });
  // Whether one question fits this screen at the last step, unanswered and answered (a wrong
  // pick: the longer result line), as question pos + 1 (the hook shows on the first only).
  // Drawn in place and put back before the browser paints.
  function fitsHere(j, pos) {
    const box = $("lpFive"), stage = $("lpStage"), hook = $("lpTitle");
    const keep = { items: st.items, picks: st.picks, i: st.i, schemes: st.schemes, fromAd: st.fromAd, refused: st.refused };
    const all = levels(), last = all[all.length - 1];
    try {
      st.items = [j]; st.i = 0; st.fromAd = false; st.refused = false; st.schemes = [schemeOfItem(st.pack, j) || st.scheme];
      if (hook) hook.classList.toggle("sr-only", pos !== 0);
      st.picks = [];
      stage.innerHTML = cardHtml();
      if (!tryLevel(box, last, all.length - 1)) return false;
      st.picks = [(j.answer + 1) % 4];
      stage.innerHTML = cardHtml();
      return tryLevel(box, last, all.length - 1);
    } finally {
      Object.assign(st, keep);
      stage.innerHTML = "";
    }
  }

  // The page's layout while it shows (styles.css body.lp-on: no exam heading, pattern, syllabus or chart).
  function layout(on) {
    const eh = document.querySelector("#examHome .eh");
    if (eh) eh.classList.toggle("is-landing", !!on);
    document.body.classList.toggle("lp-on", !!on);
    if (!on) st = null;
  }
  const signedOut = () => !!(root.RUNNER && root.RUNNER.signedOut && root.RUNNER.signedOut());
  // A bare count for the landing funnel (track.js: once per page load for each type and value).
  function count(type, value) {
    try { if (root.TRACK && st) root.TRACK.once(type, Number.isInteger(value) ? { exam: st.pack.id, value } : { exam: st.pack.id }); } catch (_) {}
  }

  // The ad's question drawn ahead of this page (core/precard.js) goes away the moment the landing
  // draws, in the same task: { id, pick } for what it showed and the visitor's tap, or null.
  const endPre = () => { try { return root.PRECARD && root.PRECARD.finish ? root.PRECARD.finish() : null; } catch (_) { return null; } };

  function render(pack, q) {
    const box = $("ehPractice");
    layout(false);
    if (!box || !has(pack)) { endPre(); return Promise.resolve(false); }
    const c = conf(pack);
    const scheme = schemeOf(pack);
    box.innerHTML = `<p class="pf-home-note ql-loading" role="status">${esc(L("common.loadingThe"))}</p>`;
    box.hidden = false;
    const still = () => root.WORKSPACE && root.WORKSPACE.current() === pack.id && signedOut();
    // ?q= first only when its payload may show in this pack; otherwise the five.
    // fetchFor: an ID not in this build's list of link files is refused too (a stale file, r21).
    const want = q ? root.QLINK.fetchFor(pack, q).then(j => (root.QLINK.accept(pack, j, q) ? q : null)) : Promise.resolve(null);
    return Promise.all([want, root.EXAM_ROUTER.loadMath().catch(() => null)]).then(([lead]) => {
      const ids = pool(c.five, c.spare, lead);
      return Promise.all(ids.map(id => root.QLINK.fetchFor(pack, id).then(j => root.QLINK.accept(pack, j, id)).catch(() => null))).then(list => ({ lead, ids, list }));
    }).then(({ lead, ids, list }) => {
      if (!still()) return false;
      const byId = new Map();
      ids.forEach((id, k) => { if (list[k]) byId.set(id, list[k]); });
      const found = ids.filter(id => byId.has(id));
      if (!found.length || !scheme) { root.RUNNER.renderGuest(pack); return false; }
      // Figures load first (each at most 5 s), so whether a question fits is judged with them.
      // Only the first ones' (the ad's question and the five: what is almost always shown); a spare's
      // figure, needed only when one of those doesn't fit, loads as it draws (fit() sizes it on load).
      return preloadFigs(found.slice(0, MAX + 1).map(id => byId.get(id))).then(() => ({ lead, found, byId }));
    }).then((r) => {
      if (!r || !still()) return false;
      const { lead, found, byId } = r;
      const cfg = root.PYQ.config(pack);
      const first = byId.get(found[0]);
      const e = cfg && cfg.exams.find(x => x.exam === first.pyq.exam);
      const numeric = e && e.optionLabels === "numeric";
      const leadOk = !!lead && byId.has(lead);
      st = { pack, items: [], picks: [], i: 0, fromAd: leadOk, refused: !!q && !leadOk, paid: paidVisit(), scheme, schemes: [], cuts: cutoffsOf(pack),
        seconds: secondsOf(pack), body: c.body || "", stage: T(c.stage) || "Prelims", nextStage: T(c.nextStage) || "the next stage",
        lock: T(c.lock) || "", letters: [0, 1, 2, 3].map(k => (numeric ? String(k + 1) : String.fromCharCode(65 + k))),
        subjects: subjectNames(pack, [...byId.values()]) };
      const hook = T(c.hook) || T(c.kicker) || "";
      // The ad's question the visitor may already be answering (core/precard.js) gives way here:
      // from this line to draw() is one task, so the page goes from that card to this one with no frame between.
      const pre = endPre();
      box.innerHTML = `<section class="lp" id="lpFive" aria-labelledby="lpTitle">` + topHtml() +
        `<h1 class="lp-hook" id="lpTitle" tabindex="-1">${esc(hook)}</h1><div class="lp-stage" id="lpStage" aria-live="polite"></div></section>`;
      layout(true);
      // The five for this screen: the ad's question, then those that fit (spares stand in).
      const chosen = pick(found, (id, pos) => fitsHere(byId.get(id), pos), leadOk ? lead : null);
      st.items = chosen.map(id => byId.get(id));
      st.schemes = st.items.map(j => schemeOfItem(pack, j) || scheme);
      draw();
      count("lp_shown");
      count("lp_q_shown", 1);
      const t = document.activeElement;
      if (!t || t === document.body || t.id === "ehTitle") $("lpTitle").focus({ preventScroll: true });
      // Their tap on the card that was here: the same question, answered the same way (counted once).
      if (pre && Number.isInteger(pre.pick) && leadOk && pre.id === lead && shortId(st.items[0].id) === lead) choose(pre.pick);
      return true;
    }).catch(err => {
      console.warn("Landing didn't load: " + (err && err.stack || err));
      if (still()) { layout(false); root.RUNNER.renderGuest(pack); }
      return false;
    }).then(ok => { if (!ok) endPre(); return ok; });
  }
  function preloadFigs(items) {
    const urls = [...new Set(items.filter(j => j && j.fig && typeof j.fig.src === "string").map(j => "content-dist/" + j.fig.src))].filter(u => !figDims[u]);
    if (!urls.length || typeof Image !== "function") return Promise.resolve();
    return Promise.all(urls.map(u => new Promise(done => {
      const im = new Image();
      const t = setTimeout(done, 5000);
      im.onload = im.onerror = () => { clearTimeout(t); if (im.naturalWidth && im.naturalHeight) figDims[u] = [im.naturalWidth, im.naturalHeight]; done(); };
      im.src = u;
    })));
  }
  // Subject pills: the question's chapter (its topic's first two parts, gs.history), named
  // short for the GS subjects ("History", "Maharashtra history"), else the syllabus's chapter name.
  const SHORT = { history: "History", geography: "Geography", polity: "Polity", economy: "Economy", environment: "Environment", science: "Science" };
  function subjectNames(pack, items) {
    const out = {};
    let syl = [];
    try { syl = root.EXAM_PACKS.syllabus(pack.id) || []; } catch (_) { syl = []; }
    const byChapter = new Map();
    for (const sec of syl) for (const d of sec.subjects) for (const ch of d.chapters) byChapter.set(ch.id, ch.name);
    for (const j of items) {
      const [bank, part] = String(j.topic || "").split(".");
      const short = SHORT[part];
      out[shortId(j.id)] = short ? (bank === "mh-gs" ? "Maharashtra " + short.toLowerCase() : short) : byChapter.get(bank + "." + part) || "";
    }
    return out;
  }

  // One tap answers the question on show.
  function choose(k) {
    if (!st || st.i >= st.items.length || Number.isInteger(st.picks[st.i]) || !Number.isInteger(k) || k < 0 || k > 3) return;
    const a = document.activeElement, inCard = !!(a && a.closest && a.closest("#lpCard"));
    st.picks[st.i] = k;
    draw();
    count("qlink_answered");
    count("lp_answered", st.i + 1);
    // The option pressed is gone (redrawn): keyboard focus moves on to Next.
    if (inCard && $("lpNext")) $("lpNext").focus({ preventScroll: true });
  }
  function next() {
    if (!st || !Number.isInteger(st.picks[st.i])) return;
    count("lp_next", st.i + 1);
    st.i++;
    st.showQ = false;
    draw({ focus: true });
    if (st.i < st.items.length) count("lp_q_shown", st.i + 1); else count("lp_score_shown");
  }
  function again() {
    if (!st) return;
    count("lp_try_again");
    st.i = 0; st.picks = []; st.showQ = false;
    draw({ focus: true });
  }
  if (typeof document !== "undefined") document.addEventListener("click", (e) => {
    const t = e.target.closest && e.target;
    if (!t || !t.closest) return;
    const cta = t.closest("#lpFive [data-lp-cta]");
    if (cta) { const v = place(cta.dataset.lpPlace); if (v) count("lp_signup_click", v); return; }
    const o = t.closest("#lpCard [data-lp-opt]");
    // A real tap or click (detail > 0) within GUARD_MS of the question drawing is the second
    // tap of a double-tap on Next, which sat just there: ignored. Keyboard and scripted clicks
    // (detail 0) answer at once.
    if (o && !o.disabled) { if (e.detail > 0 && st && now() - (st.shownAt || 0) < GUARD_MS) return; return choose(Number(o.dataset.lpOpt)); }
    if (t.closest("#lpCard [data-lp-showq]")) { st.showQ = !st.showQ; draw(); const b = document.querySelector("#lpCard [data-lp-showq]"); if (b) b.focus({ preventScroll: true }); return; }
    if (t.closest("[data-lp-next]")) return next();
    if (t.closest("[data-lp-again]")) return again();
  });

  // The language changed (core/i18n.js): the slim bar and the stage again in it; the
  // visitor's answers and place stay. The hook is the pack's own words (landing.hook).
  function relabel() {
    const top = $("lpTop");
    if (!st || !top) return;
    const tpl = document.createElement("template");
    tpl.innerHTML = topHtml();
    top.replaceWith(tpl.content.firstChild);
    const hook = $("lpTitle"), c = conf(st.pack);
    if (hook && c) hook.textContent = T(c.hook) || T(c.kicker) || hook.textContent;
    draw();
  }

  root.LANDING = { has, order, pool, pick, place, paidVisit, shortLabel, keepNumbers, schemeOf, schemeOfItem, secondsOf, cutoffsOf, score, pace, pattern, render, layout, fit, intent, choose, next, again, relabel,
    state: () => (st ? { exam: st.pack.id, ids: st.items.map(j => shortId(j.id)), picks: st.picks.slice(), i: st.i, fromAd: st.fromAd, refused: st.refused, paid: st.paid } : null) };
  if (typeof module !== "undefined" && module.exports) module.exports = root.LANDING;
})(typeof self !== "undefined" ? self : globalThis);
