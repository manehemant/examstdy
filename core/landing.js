/*
 * The signed-out exam page (landing release, 2026-11-29; owner-approved
 * mock-up): for an exam whose pack.json has a "landing" block (UPSC and MPSC
 * Prelims today; the code is the same for any pack), a visitor without an
 * account gets, instead of the exam pattern, syllabus and progress chart:
 *
 *   "The <Exam> Prelims 5"   five real past-paper questions (landing.five, in
 *                            order; a question link's ?q= question goes first
 *                            and the five follow, without it, five in all),
 *                            one at a time with progress dots. One tap answers:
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
 *   the marketing section    a headline and, when the pack's past papers show
 *                            one, the "How many of the above" chart (counted
 *                            at build time, tools/build-content.js: the
 *                            manifest's pyq.papers hm, of every question
 *                            printed in that paper), four benefit cards and
 *                            the closing call to action.
 *   the sticky bar           "See why each answer is right [Sign up free]",
 *                            the page padded under it so it never covers an
 *                            option (also for focus scrolling).
 *
 * A browser that remembers an account but is signed out (account.js
 * SATPREP_GUEST.returning) reads "Sign in to see why", with Sign up beside it.
 * The page shows nothing of this device's progress (account.js sets it aside
 * first) and writes none (the guest write guard).
 *
 * Every Sign up / Sign in button carries the sign-in intent of the question on
 * show ({ kind: "question", exam, q, choice }, core/intent.js), so after
 * signing up they land on it answered, with the explanation (core/qlink.js
 * open). The first answer on a page counts once as "qlink_answered" (track.js,
 * a bare count). Preview mode never gets this page (core/workspace.js gated).
 *
 *   LANDING.has(pack)                  the pack has a landing block with questions
 *   LANDING.order(five, q)             the IDs to show: ?q= first, then the five, five in all
 *   LANDING.schemeOf(pack)             { right, wrong } for the landing's paper
 *   LANDING.cutoffsOf(pack, opts)      the cut-offs that may show, newest first
 *   LANDING.score(picks, answers, s)   the total with that marking
 *   LANDING.pace(n, s, cut)            what clearing that cut-off takes on n questions
 *   LANDING.pattern(pack)              the chart's bars, or null (no clear pattern)
 *   LANDING.render(pack, q)            draws it in #ehPractice (Promise: true, or false after a fallback)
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
  const group = (n) => Number(n).toLocaleString("en-IN");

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

  // ── The page ──
  let st = null;   // { pack, items, picks, i, fromAd, scheme, cuts, seconds, returning }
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
  // Sign-up and sign-in buttons (account.js handles [data-guest-act]); the data-intent is set by sync().
  function ctaHtml(signupText, cls) {
    const k = cls ? " " + cls : "";
    return returning()
      ? `<button type="button" class="btn btn-primary${k}" data-guest-act="signin" data-lp-cta>Sign in to see why</button> <button type="button" class="btn btn-secondary${k}" data-guest-act="signup" data-lp-cta>Sign up</button>`
      : `<button type="button" class="btn btn-primary${k}" data-guest-act="signup" data-lp-cta>${esc(signupText)}</button>`;
  }
  function syncIntent() {
    if (!st) return;
    const data = JSON.stringify(intentFor(st.i >= st.items.length ? 0 : st.i));
    for (const b of document.querySelectorAll("[data-lp-cta]")) b.dataset.intent = data;
  }

  function dotsHtml() {
    const n = st.items.length;
    const dots = st.items.map((j, k) => {
      const cls = k < st.picks.length && Number.isInteger(st.picks[k]) ? (st.picks[k] === j.answer ? "is-right" : "is-wrong") : k === st.i ? "is-current" : "";
      return `<i class="lp-dot ${cls}"></i>`;
    }).join("");
    const at = Math.min(st.i + 1, n);
    return `<span class="lp-dots-row" aria-hidden="true">${dots}</span><span class="lp-dots-text">${st.i >= n ? "Done: " + n + " of " + n : at + " of " + n}</span>`;
  }

  function scoreLine() {
    const n = st.picks.filter(Number.isInteger).length, of = maxOf(st.schemes, n);
    const total = score(st.picks, st.items.map(j => j.answer), st.schemes);
    let html = `Your ${esc(st.body)} score so far: <b>${sign(total)}</b> of ${num(of)}.`;
    const cut = st.cuts[0];
    if (cut) html += ` Clearing ${esc(st.stage)} ${cut.year} took ${cut.marks.toFixed(2)} of ${num(cut.outOf)}, a pace of ${(of * cut.marks / cut.outOf).toFixed(2)} here.`;
    return html;
  }

  function cardHtml() {
    const Q = root.QTYPES, j = st.items[st.i], q = root.QLINK.asQuestion(j), t = Q.of(q);
    const label = root.PYQ.labelFor(q, st.pack);
    const stem = t.stemHtml ? t.stemHtml(q) : Q.textHtml(q, q.question);
    const parts = t.partsHtml ? t.partsHtml(q, false) : "";
    const fig = q.fig ? `<span class="qt-fig ql-fig"><img src="${esc(q.fig.url)}" alt="${esc(q.fig.alt)}" decoding="async"></span>` : "";
    const done = Number.isInteger(st.picks[st.i]), pick = st.picks[st.i], ans = j.answer;
    const opts = q.options.map((o, k) => {
      const cls = done ? (k === ans ? " is-right" : k === pick ? " is-wrong" : "") : "";
      const mark = done ? (k === ans ? (k === pick ? "your answer, correct" : "the correct answer") : k === pick ? "your answer, not correct" : "") : "";
      return `<button type="button" class="lp-opt${cls}" data-lp-opt="${k}"${done ? " disabled" : ""}>` +
        `<span class="lp-opt-letter" aria-hidden="true">${esc(letter(k))}${done && k === ans ? " ✓" : ""}</span><span class="sr-only">Option ${esc(letter(k))}: </span>` +
        `<span class="lp-opt-text">${Q.textHtml(q, o)}</span>${mark ? `<span class="sr-only"> (${esc(mark)})</span>` : ""}</button>`;
    }).join("");
    const pills = `<span class="lp-pill">${esc(subjectOf(j))}</span>` + (st.fromAd && st.i === 0 ? `<span class="lp-pill is-hot">The question from the ad</span>` : "");
    let after = "";
    if (done) {
      const right = pick === ans;
      const keyLine = q._pyq.keySource !== "official" && root.PYQ.markedBy ? root.PYQ.markedBy(q) : "";
      const teaser = j.teaser ? j.teaser + "…" : "Each statement taken in turn, with the reasoning behind the key and the trap in every other option…";
      const lock = String(st.lock).replace("{answer}", letter(ans));
      after = `<p class="lp-result ${right ? "is-right" : "is-wrong"}" id="lpResult" role="status">${right ? "Correct. " + esc(letter(ans)) + " it is." : "Not quite. You chose " + esc(letter(pick)) + "; the answer is " + esc(letter(ans)) + "."}` +
        (keyLine ? ` <span class="ql-keyline">${esc(keyLine)}</span>` : "") + `</p>` +
        `<p class="lp-running" id="lpRunning">${scoreLine()}</p>` +
        `<div class="lp-locked"><p class="lp-why" aria-hidden="true">${esc(teaser)}</p>` +
        `<div class="lp-lockmsg"><span class="lp-lock-text"><span aria-hidden="true">🔒 </span>${esc(lock)}</span> ${ctaHtml("Sign up free to see")}</div></div>` +
        `<div class="lp-next"><button type="button" class="btn btn-primary" id="lpNext" data-lp-next>${st.i < st.items.length - 1 ? "Next question →" : "See my score →"}</button></div>`;
    }
    return `<article class="eh-card lp-card${done ? " is-answered" : ""}" id="lpCard" aria-labelledby="lpLabel">` +
      `<div class="lp-src"><h2 class="lp-label" id="lpLabel" tabindex="-1">${esc(label)}</h2>${pills}</div>` +
      `<div class="ql-stem lp-stem">${stem}${fig}</div>` + (parts ? `<div class="ql-parts lp-parts">${parts}</div>` : "") +
      `<div class="lp-options" role="group" aria-label="Answer choices">${opts}</div>${after}</article>`;
  }
  const subjectOf = (j) => st.subjects[shortId(j.id)] || "";

  function scoreHtml() {
    const n = st.items.length, max = maxOf(st.schemes, n);
    const answers = st.items.map(j => j.answer);
    const right = st.picks.filter((p, k) => p === answers[k]).length;
    const total = score(st.picks, answers, st.schemes);
    const pct = Math.round(total / max * 100);
    const cut = st.cuts[0], prev = st.cuts[1];
    let body = `<p>That's <b>${pct < 0 ? "−" + Math.abs(pct) : pct}%</b> of the marks.`;
    let more = `<p><b>Sign up free to see every explanation</b>, then take a full ${esc(st.stage)} paper, timed, with the real marking.</p>`;
    if (cut) {
      const cutPct = Math.round(cut.marks / cut.outOf * 100), need = max * cut.marks / cut.outOf;
      body += ` To clear ${esc(st.stage)} ${cut.year} (${esc(cut.category || "General")}), you needed <b>${cut.marks.toFixed(2)} of ${num(cut.outOf)} (${cutPct}%)</b>`;
      body += prev ? `; in ${prev.year} it was ${prev.marks.toFixed(2)}.` : ".";
      if (Number.isInteger(cut.qualified) && cut.qualified > 0) body += ` Only ${group(cut.qualified)} candidates made it through to ${esc(st.nextStage)} in ${cut.year}.`;
      body += `</p>`;
      body += total >= need
        ? `<p><b>At this rate you'd be above the ${cut.year} cut-off on these ${n} questions.</b> See if you can hold that pace over a full paper.</p>`
        : `<p><b>At this rate you'd fall ${(need - total).toFixed(2)} marks short of the cut-off on every ${num(max)}.</b> Questions like these decide who ${Number.isInteger(cut.qualified) && cut.qualified > 0 ? "makes the " + group(cut.qualified) : "gets through"}. They're learnable.</p>`;
      more = `<p><b>Want to be on the right side of the cut-off?</b> Sign up free to see every explanation, then take the full ${cut.year} paper, timed, with the real marking.</p>`;
    } else body += `</p>`;
    // Where the cut-off comes from: the exam body's own published figure (landing.cutoffNote, the entry's url).
    const note = cut && T(conf(st.pack).cutoffNote);
    const src = cut && /^https:\/\//.test(cut.url || "") ? ` <a class="lp-src-link" href="${esc(cut.url)}" target="_blank" rel="noopener noreferrer">Source</a>` : "";
    const foot = note ? `<p class="lp-score-note">${esc(note)}${src}</p>` : "";
    return `<section class="lp-score" id="lpScore" aria-labelledby="lpScoreTitle">` +
      `<h2 id="lpScoreTitle" class="lp-score-title" tabindex="-1">You got ${right} of ${n}: ${sign(total)} out of ${num(max)} with ${esc(st.body)}'s marking.</h2>` +
      body + more +
      `<div class="lp-score-actions">${ctaHtml("Sign up free", "lp-on-dark")} <button type="button" class="btn btn-secondary lp-again" data-lp-again>Try again</button></div>${foot}</section>`;
  }

  function stageHtml() {
    return st.i >= st.items.length ? scoreHtml() : cardHtml();
  }
  function draw({ focus } = {}) {
    const stage = $("lpStage"), dots = $("lpDots");
    if (!stage || !st) return;
    dots.innerHTML = dotsHtml();
    dots.setAttribute("aria-label", st.i >= st.items.length ? "All " + st.items.length + " answered" : "Question " + (st.i + 1) + " of " + st.items.length);
    stage.innerHTML = stageHtml();
    syncIntent();
    if (focus) { const h = $(st.i >= st.items.length ? "lpScoreTitle" : "lpLabel"); if (h) h.focus({ preventScroll: true }); }
  }

  function marketingHtml(pack) {
    const c = conf(pack);
    const pat = pattern(pack);
    let head = "";
    if (pat) {
      const pc = c.pattern;
      const max = pat.peak || 1;
      const bars = pat.bars.map(b => `<div class="lp-bar${b.per100 === pat.peak ? " is-peak" : ""}"><b>${b.per100}</b><i style="height:${Math.max(3, Math.round(b.per100 / max * 150))}px"></i><small>${esc(b.label)}</small></div>`).join("");
      const said = pat.bars.map(b => b.label + ": " + b.per100).join(", ");
      head = `<div><h2 class="lp-mk-title" id="lpMkTitle">${esc(T(pc.headline).replace("{year}", pat.from))}</h2><p class="lp-lede">${esc(T(pc.lede))}</p></div>` +
        `<div class="lp-stat"><div class="lp-bars" role="img" aria-label="${esc("Questions per 100: " + said)}" style="grid-template-columns:repeat(${pat.bars.length},minmax(0,1fr))">${bars}</div>` +
        `<p class="lp-cap">${esc(T(pc.caption).replace("{brand}", brand()))}</p></div>`;
    } else if (c.intro) {
      head = `<div><h2 class="lp-mk-title" id="lpMkTitle">${esc(T(c.intro.headline))}</h2>${c.intro.lede ? `<p class="lp-lede">${esc(T(c.intro.lede))}</p>` : ""}</div>`;
    }
    const feats = (Array.isArray(c.benefits) ? c.benefits : []).map(b => `<div class="lp-feat-card"><h3>${esc(T(b.title))}</h3><p>${esc(T(b.text))}</p></div>`).join("");
    const fin = c.final ? `<div class="lp-final"><div><h2>${esc(T(c.final.title))}</h2>${c.final.text ? `<p>${esc(T(c.final.text))}</p>` : ""}</div>${ctaHtml("Sign up free", "lp-on-dark")}</div>` : "";
    return `<section class="lp-mk" aria-label="${esc("Why " + brand())}">${head}${feats ? `<div class="lp-feat">${feats}</div>` : ""}${fin}</section>`;
  }

  function stickyHtml() {
    return returning()
      ? `<span class="lp-sticky-text">See why each answer is right</span> <button type="button" class="btn btn-primary" data-guest-act="signin" data-lp-cta>Sign in to see why</button> <button type="button" class="btn btn-secondary" data-guest-act="signup" data-lp-cta>Sign up</button>`
      : `<span class="lp-sticky-text">See why each answer is right</span> <button type="button" class="btn btn-primary" data-guest-act="signup" data-lp-cta>Sign up free</button>`;
  }
  // The bar's height pads the page under it (and focus scrolling), so it never covers an option.
  function padForSticky() {
    const bar = $("lpSticky");
    const h = bar && !bar.hidden ? Math.ceil(bar.getBoundingClientRect().height) : 0;
    document.documentElement.style.setProperty("--lp-sticky-h", h + "px");
    document.documentElement.style.scrollPaddingBottom = h ? (h + 16) + "px" : "";
  }
  function showSticky(on) {
    let bar = $("lpSticky");
    if (on && !bar) {
      bar = document.createElement("div");
      bar.id = "lpSticky";
      bar.className = "lp-sticky";
      const home = $("examHome");
      if (home) home.appendChild(bar);
    }
    if (bar) { bar.hidden = !on; if (on) bar.innerHTML = stickyHtml(); }
    document.body.classList.toggle("lp-on", !!on);
    padForSticky();
  }
  if (typeof window !== "undefined") window.addEventListener("resize", () => { if ($("lpSticky") && !$("lpSticky").hidden) padForSticky(); });

  // The page's layout while it shows (styles.css .eh.is-landing: no exam heading, pattern, syllabus or chart).
  function layout(on) {
    const eh = document.querySelector("#examHome .eh");
    if (eh) eh.classList.toggle("is-landing", !!on);
    if (!on) { showSticky(false); st = null; }
  }
  const signedOut = () => !!(root.RUNNER && root.RUNNER.signedOut && root.RUNNER.signedOut());

  function render(pack, q) {
    const box = $("ehPractice");
    layout(false);
    if (!box || !has(pack)) return Promise.resolve(false);
    const c = conf(pack);
    const scheme = schemeOf(pack);
    box.innerHTML = `<p class="pf-home-note ql-loading" role="status">Loading the questions…</p>`;
    box.hidden = false;
    const still = () => root.WORKSPACE && root.WORKSPACE.current() === pack.id && signedOut();
    // ?q= first only when its payload may show in this pack; otherwise the five.
    const want = q ? root.QLINK.fetchItem(q).then(j => (root.QLINK.accept(pack, j, q) ? q : null)) : Promise.resolve(null);
    return Promise.all([want, root.EXAM_ROUTER.loadMath().catch(() => null)]).then(([lead]) => {
      const ids = order(c.five, lead);
      return Promise.all(ids.map(id => root.QLINK.fetchItem(id).then(j => root.QLINK.accept(pack, j, id)).catch(() => null))).then(list => ({ lead, list }));
    }).then(({ lead, list }) => {
      if (!still()) return false;
      const items = list.filter(Boolean);
      if (!items.length || !scheme) { root.RUNNER.renderGuest(pack); return false; }
      const cfg = root.PYQ.config(pack);
      const e = cfg && cfg.exams.find(x => x.exam === items[0].pyq.exam);
      const numeric = e && e.optionLabels === "numeric";
      st = { pack, items, picks: [], i: 0, fromAd: !!lead && shortId(items[0].id) === lead, scheme, schemes: items.map(j => schemeOfItem(pack, j) || scheme), cuts: cutoffsOf(pack),
        seconds: secondsOf(pack), body: c.body || "", stage: c.stage || "Prelims", nextStage: c.nextStage || "the next stage",
        lock: T(c.lock) || "Why {answer} is right", letters: [0, 1, 2, 3].map(k => (numeric ? String(k + 1) : String.fromCharCode(65 + k))),
        subjects: subjectNames(pack, items) };
      const sub = T(c.sub).replace("{seconds}", st.seconds || "");
      box.innerHTML = `<section class="lp" id="lpFive" aria-labelledby="lpTitle">` +
        `<div class="lp-head"><p class="lp-kicker">${esc(T(c.kicker))}</p><h1 class="lp-title" id="lpTitle" tabindex="-1">${esc(T(c.title))}</h1>` +
        (sub && st.seconds ? `<p class="lp-sub">${esc(sub)}</p>` : "") +
        `<div class="lp-dots" id="lpDots" role="img"></div></div><div id="lpStage" aria-live="polite"></div></section>` + marketingHtml(pack);
      layout(true);
      showSticky(true);
      draw();
      const t = document.activeElement;
      if (!t || t === document.body || t.id === "ehTitle") $("lpTitle").focus({ preventScroll: true });
      return true;
    }).catch(err => {
      console.warn("Landing didn't load: " + (err && err.stack || err));
      if (still()) root.RUNNER.renderGuest(pack);
      return false;
    });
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
    st.picks[st.i] = k;
    draw();
    try { if (root.TRACK) root.TRACK.once("qlink_answered", { exam: st.pack.id }); } catch (_) {}
    const r = $("lpResult");
    if (r && r.scrollIntoView) { try { r.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (_) { r.scrollIntoView(false); } }
  }
  function next() {
    if (!st || !Number.isInteger(st.picks[st.i])) return;
    st.i++;
    draw({ focus: true });
    const top = $("lpFive");
    if (top && top.scrollIntoView) { try { top.scrollIntoView({ block: "start", behavior: "smooth" }); } catch (_) { top.scrollIntoView(true); } }
  }
  function again() {
    if (!st) return;
    st.i = 0; st.picks = [];
    draw({ focus: true });
    const top = $("lpFive");
    if (top && top.scrollIntoView) { try { top.scrollIntoView({ block: "start", behavior: "smooth" }); } catch (_) { top.scrollIntoView(true); } }
  }
  if (typeof document !== "undefined") document.addEventListener("click", (e) => {
    const t = e.target.closest && e.target;
    if (!t || !t.closest) return;
    const o = t.closest("#lpCard [data-lp-opt]");
    if (o && !o.disabled) return choose(Number(o.dataset.lpOpt));
    if (t.closest("[data-lp-next]")) return next();
    if (t.closest("[data-lp-again]")) return again();
  });

  root.LANDING = { has, order, schemeOf, schemeOfItem, secondsOf, cutoffsOf, score, pace, pattern, render, layout, intent, choose, next, again,
    state: () => (st ? { exam: st.pack.id, ids: st.items.map(j => shortId(j.id)), picks: st.picks.slice(), i: st.i, fromAd: st.fromAd } : null) };
  if (typeof module !== "undefined" && module.exports) module.exports = root.LANDING;
})(typeof self !== "undefined" ? self : globalThis);
