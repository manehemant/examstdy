/*
 * Exam workspaces (platform E1.8): the exam picker, the switcher in Settings,
 * and the non-SAT exam workspaces. Which exam a
 * visit opens is core/exam-router.js's; script.js runs the SAT workspace as it
 * always has and asks this file at start-up (WORKSPACE.start).
 *
 * Loaded before script.js, but only called once script.js has run, so it uses
 * script.js's globals (showScreen, startSatWorkspace, renderProgressChart,
 * closeSettings, plural) at call time.
 *
 *   picker       #examPicker: every pack in packs/registry.js, its name (with
 *                its marks, brand.js markTest), one-line description and a
 *                "coming soon" badge when its practice isn't ready. Picking one
 *                stores it as the active exam and opens it.
 *   workspace    #examHome, for every non-SAT exam: the pack's own progress
 *                chart (the dashboard's #progressChart, moved here while it
 *                shows and drawn from the pack, platform E1.6; a labelled
 *                sample in demo mode until there is practice), the exam
 *                pattern and the syllabus from pack.json. An exam whose pack
 *                has approved questions (a content manifest in its pack.js)
 *                also gets its practice, #ehPractice (core/runner.js: today's
 *                plan, levels, sets; E2.5); one without shows a "Practice for
 *                <exam> is coming soon" note instead.
 *   switcher     #settingsExam (FEATURES.examSwitcher): changes the workspace
 *                without signing out; every exam's progress stays saved.
 *   home         #examPicker is also the site's home page for a visitor
 *                (web layout): the hero (headline, search, "Popular exams"),
 *                the exam grid, "How it works", the dark "Built for focused
 *                practice" band, a closing call to action and the footer; the
 *                visitor-only parts are .home-guest (styles.css).
 *   paused       #examPaused, for a paused exam (core/exam-router.js paused;
 *                owner, 2026-12-06 and 2026-12-08): its address (an ad's ?q=
 *                link too) shows one plain message and the way to the home
 *                page (showPaused). A stored choice of it is passed over: the
 *                root opens the home page. Nothing stored is changed.
 *   scholarship  #schHome (owner, 2026-12-08): while every exam on offer is a
 *                scholarship exam, the home page is the scholarship platform's,
 *                Marathi first and for parents, with one card per exam from the
 *                registry (renderScholarship below).
 *   medium       the scholarship exams (msse-4, msse-7; 2026-12-06): featured
 *                at the top of the picker under their own titles (pack.json
 *                picker, via the registry), and once a signed-in parent opens
 *                one with no school medium stored, #ehPractice asks it first
 *                (pack.json onboarding.medium). The answer is stored with the
 *                account's exam choice (STORAGE_KEYS.writeVariant, synced) and
 *                picks the variant: its subjects, papers and syllabus. #ehMedium
 *                then names it, with a way to change it. Visitors see the
 *                default variant's overview and the sign-up card.
 * body[data-workspace] names the open non-SAT workspace (or "picker"); Settings
 * then hides the SAT-only goal fields and the tour links (styles.css). It is
 * absent in the SAT workspace, so SAT's pages are exactly as before.
 */
(function (root) {
  "use strict";

  const R = () => root.EXAM_ROUTER;
  const P = () => root.EXAM_PACKS;
  const $ = (id) => document.getElementById(id);
  let current = null;     // the workspace on show: an exam id, or null (picker)
  let chartHome = null;   // where #progressChart lives on the SAT dashboard
  let chartSaved = null;  // its SAT title, note and empty text while it is moved
  let pendingMock = null; // sign-in intent: the exam whose mock start screen opens once its workspace draws
  let pendingQuestion = null; // a question link's question (core/qlink.js): { exam, q, choice, reveal }, shown once its workspace draws

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  const T = (v) => (P() ? P().text(v) : (v && typeof v === "object" ? v.en : v) || "");
  const F = (v) => (P() ? P().factValue(v) : v);
  // An exam's display name, with its marks on first use (brand.js).
  function markedName(name) {
    const B = root.SATPREP_BRAND;
    return B && B.markTest ? B.markTest(name) : name;
  }
  // Exam names on screen: a pack's names.en, else its catalogue name.
  function examName(id) {
    const p = P() && P().get(id);
    if (p) return T(p.json.names);
    const e = R().entry(id);
    return e ? e.name : id;
  }
  function plainName(id) { return examName(id).replace(/[®™]/g, ""); }
  const isReady = (id) => { const e = R().entry(id); return !!e && e.practice === "ready"; };

  function setWorkspaceAttr(id) {
    if (id === "sat") delete document.body.dataset.workspace;
    else document.body.dataset.workspace = id || "picker";
    syncFooter(id);
  }

  // The trademark line under the exam workspace and its practice and mock
  // screens (ads gate G3, 2026-11-18): the College Board's notice (brand.js
  // trademarkLine) only for SAT, whose marks those screens then show; another
  // exam gets the short line and its own notice (pack.json trademark.notice,
  // once its pack has loaded). The picker (it lists PSAT™ and SAT® practice),
  // and the SAT screens always keep brand.js's line (the sign-in screen and,
  // since r10, the parent dashboard have none, only the Trademarks link). data-tm-exam (the exam id) keeps brand.js apply(), which
  // can run after this on a cold visit, from putting the College Board line back.
  // A scholarship exam (registry category "scholarship") gets no line at all, only the
  // footer's Privacy notice and Trademarks links (owner, 2026-12-08 20:30: "remove the
  // disclaimer"; lean compliance: no precautionary disclaimers, and none in its place).
  const EXAM_FOOT = "#examHome [data-tm-line], [data-pf-screen] [data-tm-line]";
  function syncFooter(id) {
    const B = root.SATPREP_BRAND;
    if (!B || !B.trademarkShortLine) return;
    const other = !!id && id !== "sat";
    const e = other ? R().entry(id) : null;
    let text = B.trademarkLine;
    if (e && e.category === SCH) text = "";
    else if (other) {
      const p = P() && P().get(id);
      const notice = p && p.json.trademark ? T(p.json.trademark.notice) : "";
      // One "not affiliated" line (landing release, 2026-11-29: it read two or three
      // times on UPSC pages): an exam body's notice in the short line's own sentence,
      // "ExamStdy is an independent practice site, not affiliated with ... (UPSC).";
      // another notice (GRE's trademark line) after the short line.
      const own = /^This product is (not affiliated with\b.*)$/.exec(notice);
      text = own ? B.trademarkShortLine.replace(/not affiliated with any exam body\.$/, own[1]) : B.trademarkShortLine + (notice ? " " + notice : "");
    }
    for (const el of document.querySelectorAll(EXAM_FOOT)) {
      el.textContent = text;
      if (other) el.setAttribute("data-tm-exam", id); else el.removeAttribute("data-tm-exam");
    }
  }

  // ── Start-up ──

  // Called by script.js once it has run. Returns "sat" when script.js should
  // open the SAT workspace itself, else null (this file has shown the picker or
  // another exam's workspace).
  function start(opts) {
    const o = opts || {};
    R().replaceCanonical();
    const hook = root.SATPREP_TEST_HOOK && typeof root.SATPREP_TEST_HOOK === "object" ? root.SATPREP_TEST_HOOK : {};
    // Sign-in intent (account.js applyIntent, core/intent.js): a request made
    // before signing in shows on the picker; a mock opens its start screen.
    const after = root.SATPREP_AFTER_AUTH || null;
    root.SATPREP_AFTER_AUTH = null;
    syncSwitcher();
    if (after && after.kind === "request") { showPicker(); requestAfterAuth(after); return null; }
    if (after && after.kind === "exam" && after.mode === "mock") pendingMock = after.id;
    // A question link (core/qlink.js): the question the visitor signed in to see, answered.
    if (after && after.kind === "question") pendingQuestion = { exam: after.exam, q: after.q, choice: after.choice, reveal: true };
    // No SAT by default: an account whose SAT was only the old silent default
    // (account.js checkSatDefault) isn't an SAT user here.
    const satUser = root.SATPREP_NO_SAT_DEFAULT ? false : o.satUser;
    const r = R().resolve({ pathname: location.pathname, storage: localStorage, satUser, hookExam: typeof hook.exam === "string" ? hook.exam : null });
    root.EXAM_ROUTE = r;
    if (r.paused) { showPaused(r.paused); return null; }
    // The history entry remembers its exam, so Back to the root (SAT and GRE
    // have no path) reopens the exam that was on show there.
    if (r.exam) { try { history.replaceState(Object.assign({}, history.state, { exam: r.exam }), ""); } catch (_) {} }
    syncSwitcher();
    // A guest (no account) never gets SAT's own workspace: it would show this
    // device's SAT data and save nothing. openExam shows them SAT's sign-up offer.
    // Signed in on a question link itself (/<exam>/?q=<id>): that question, to answer;
    // with ?qa= (a confirmation link brought it back, backend.js questionParams) answered with it.
    if (!pendingQuestion && r.exam && r.source === "path" && !gated() && root.QLINK && root.QLINK.wanted(r.exam)) {
      const qa = root.QLINK.answerParam ? root.QLINK.answerParam() : undefined;
      pendingQuestion = { exam: r.exam, q: root.QLINK.wanted(r.exam), choice: qa === undefined ? null : qa, reveal: qa !== undefined };
    }
    if (r.exam === "sat" && gated()) { openExam("sat"); return null; }
    if (r.exam === "sat") { current = "sat"; setWorkspaceAttr("sat"); return "sat"; }
    if (r.exam) { openExam(r.exam); return null; }
    showPicker();
    return null;
  }

  // ── Picker: exam search (platform P2, ops/backlog.md E1.9) ──
  // "Which exam are you preparing for?": one search box (core/exam-search.js:
  // aliases, Hindi and Marathi names, typos), the exams as cards under it
  // (every offered pack, in the registry's order; the matches, best first,
  // while something is typed). With no match, #examBuild (renderBuild): "Did
  // you mean" for a typo, or "Request <exam>" for one we don't have (the exam
  // builder: we check it's a public exam and build its practice). The
  // rest of this file only calls showPicker() to show it and choose(id) when
  // an exam is picked; #examPicker in index.html is its only markup. A visitor
  // who isn't signed in (body[data-guest], account.js) gets the same screen
  // as the site's first page.

  // Preview mode (core/preview.js) is never a guest: no sign-up offers, no free-question cap.
  const preview = () => { try { return !!(root.EXAMSTDY_PREVIEW && root.EXAMSTDY_PREVIEW()); } catch (_) { return false; } };
  const guest = () => !!root.SATPREP_GUEST && !preview();
  // Practice decisions for a visitor: the sign-up card, except in the owner's
  // preview (core/preview.js, window.EXAMSTDY_PREVIEW()), where practice shows as for an account.
  const inPreview = () => { try { return typeof root.EXAMSTDY_PREVIEW === "function" && root.EXAMSTDY_PREVIEW() === true; } catch (_) { return false; } };
  const gated = () => guest() && !inPreview();
  // Who can practise (sign up first): the same line as core/runner.js's sign-up card.
  const under18 = () => (root.RUNNER && root.RUNNER.under18Line ? root.RUNNER.under18Line() : "");

  function showPicker() {
    current = null;
    restoreChart();
    setWorkspaceAttr(null);
    renderPicker();
    root.showScreen("examPicker");
    // The scholarship home at the root: its history entry says so, so Back from an exam opened
    // here comes back to it (popstate below).
    if (schMode() && R().parse(location.pathname).root) {
      try { history.replaceState(Object.assign({}, history.state, { home: true, exam: null }), ""); } catch (_) {}
    }
    const h = schMode() ? $("schTitle") : $("pickerTitle");
    if (h) h.focus({ preventScroll: true });
  }

  // The search's prompt, under the home page's headline (#homeHeadline,
  // "Champion your exam.", in index.html), for visitors and signed-in students.
  const PICK_TITLE = "Which exam are you preparing for?";

  // The school-medium step (scholarship exams): every string in one place; each English is an
  // entry of core/strings.js (msse.medium.*), which core/i18n.js shows in Marathi.
  const MEDIUM_TEXT = {
    title: "Your child's school medium",
    intro: "Questions, papers and the syllabus follow the medium your child studies in. Semi-English schools: choose Marathi medium.",
    current: "School medium:",
    change: "Change",
    saved: "Saved. You can change the medium any time from this page.",
  };

  // ── The scholarship home (#schHome; owner, 2026-12-08: "make it look like a scholarship-exam
  // platform. More scholarship exams will be added later.") ──
  // While every exam on offer is in the scholarship catalogue (registry category "scholarship",
  // pack.json picker.category), the home page is a Marathi-first page for parents: a headline and
  // one card per scholarship exam whose practice is open, in the registry's order, each with its
  // official name in both languages (pack.json picker.title, the page's language first). A new
  // scholarship pack gets its card with no change here or in index.html
  // (tests/scholarship-only-test.js adds a third one). A visitor's card offers the exam's landing
  // questions (registry tryFive: how many, and the year of the paper they come from); a parent's
  // card opens the exam's practice. body[data-home="scholarship"] hides the multi-exam home
  // (search, popular exams, the exam grid, the sales bands), which comes back by itself when an
  // exam outside the catalogue is offered again. Every string is an entry of core/strings.js
  // (sch.*): the headline in English here (core/i18n.js shows the Marathi), the cards drawn in the
  // page's language (redrawn when it changes).
  const SCH = "scholarship";
  const SCH_TEXT = {
    title: "Can your child solve real scholarship exam questions?",
    sub: "Choose a class and try questions from Maharashtra's past papers, free.",
    titleUser: "Which scholarship exam is your child preparing for?",
    subUser: "Each exam's progress stays saved in your account.",
  };
  const schCatalog = () => R().catalog().filter(e => e.category === SCH && practiceStage(e) === "ready");
  function schMode() {
    const all = R().catalog();
    return schCatalog().length > 0 && all.every(e => e.category === SCH);
  }
  const say = (key, vals, en) => (root.I18N ? root.I18N.t(key, vals) : en);
  // Escaped, with no orphan on a narrow phone (tester L3, 2026-12-09: "७)" and "→" alone on a line):
  // a "(…)" and the last word with its "→" each stay on one line. The text itself is unchanged.
  const nobr = (s) => esc(s).replace(/\([^()]*\)|\S+\s+→$/g, (m) => `<span class="sch-nobr">${m}</span>`);
  function renderScholarship() {
    const on = schMode();
    if (on) document.body.dataset.home = SCH; else delete document.body.dataset.home;
    const box = $("schHome");
    if (!box) return on;
    box.hidden = !on;
    if (!on) return false;
    $("schTitle").textContent = guest() ? SCH_TEXT.title : SCH_TEXT.titleUser;
    $("schSub").textContent = guest() ? SCH_TEXT.sub : SCH_TEXT.subUser;
    renderSchList();
    return true;
  }
  function renderSchList() {
    const ul = $("schList");
    if (!ul) return;
    const lang = root.I18N ? root.I18N.lang() : "en";
    const pickText = (v) => (v && typeof v === "object" ? v[lang] || v.en || "" : "");
    ul.innerHTML = schCatalog().map((e, k) => {
      const name = pickText(e.title) || e.name;
      // The official name in the other language too, so a parent reading either finds it.
      const other = e.title && typeof e.title === "object" ? Object.entries(e.title).find(([l, v]) => l !== lang && v && v !== name) : null;
      const grade = pickText(e.grade);
      const go = !guest() ? say("sch.start", null, "Start practice →")
        : e.tryFive ? say("sch.try", { n: e.tryFive.n, year: e.tryFive.year }, "Try " + e.tryFive.n + " questions from the " + e.tryFive.year + " paper →")
          : say("sch.see", null, "See the exam →");
      return `<li><button type="button" class="sch-card" data-exam="${esc(e.id)}" data-sch-card="${k + 1}">` +
        (grade ? `<span class="sch-grade" aria-hidden="true" lang="${esc(lang)}">${esc(grade)}</span>` : "") +
        `<span class="sch-name" lang="${esc(lang)}">${nobr(name)}</span>` +
        (other ? `<span class="sch-name-alt" lang="${esc(other[0])}">${nobr(other[1])}</span>` : "") +
        `<span class="sch-go" lang="${esc(lang)}">${nobr(go)}</span></button></li>`;
    }).join("");
  }
  // The page's language changed (core/i18n.js): the cards again in it.
  if (root.I18N && typeof root.I18N.onChange === "function") root.I18N.onChange(() => {
    const p = $("examPicker"); if (p && !p.hidden) renderSchList();
    // The school-medium card and its line name the medium in the new language too (r41).
    const pk = current && P() && P().get(current);
    if (pk && pk.json.onboarding && pk.json.onboarding.medium) {
      if ($("ehMediumCard")) $("ehPractice").innerHTML = mediumHtml(pk.json);
      else syncMedium(pk);
    }
  });

  function renderPicker() {
    renderScholarship();
    const list = $("examList");
    if (!list) return;
    $("pickerTitle").textContent = PICK_TITLE;
    // Sign up first (owner, 2026-11-21): a visitor sees each exam's overview,
    // pattern and syllabus; practice starts with a free account.
    $("pickerSub").textContent = guest()
      ? "Pick your exam and sign up free. Every set adjusts to how you're doing, and your progress follows you to every device."
      : R().features().examSwitcher
        ? "Pick one to open its workspace. You can switch exams later in Settings."
        : "Pick one to open its workspace.";
    renderQuick();
    const box = $("examSearch");
    const q = box ? box.value : "";
    const all = R().catalog();
    const S = root.EXAM_SEARCH;
    // EXAM_SEARCH.classify: "match" shows the matching cards; "typo" (no name
    // as typed, some close), "family" (one we know but don't offer: the
    // Olympiads, which wins over weaker matches) and "unknown" show #examBuild
    // and every exam below as "All exams", so the page is never an empty band.
    let view = S && S.classify && q.trim() ? S.classify(q, all) : null;
    // A paused exam's name (UPSC, IAS, Rajyaseva...): no cards, no builder card and no
    // request (we have it, paused: core/exam-router.js), just no results.
    if (view && view.kind !== "match" && pausedQuery(q)) view = { kind: "paused", hits: [], suggestions: [], family: null, related: [], name: "" };
    const miss = !!view && view.kind !== "match";
    // Enter opens the best match, or the first "Did you mean".
    pickable = !!view && (view.kind === "match" || view.kind === "typo");
    const shown = view && !miss ? view.hits.map(h => all.find(e => e.id === h.id)).filter(Boolean) : all;
    const title = $("examListTitle");
    if (title) { title.textContent = miss ? "All exams" : view ? "Matching exams" : "Choose the exam you'll conquer"; title.hidden = false; }
    const status = $("examSearchStatus");
    if (status) {
      // On a miss #examBuild says it on screen; the status says it for screen readers only.
      status.classList.toggle("sr-only", miss);
      status.textContent = !view ? ""
        : view.kind === "match" ? shown.length + (shown.length === 1 ? " exam matches" : " exams match") + " “" + q.trim() + "”."
        : view.kind === "paused" ? "No exam matches your search."
        : view.kind === "typo" ? "No exam is called “" + q.trim() + "”. Did you mean " + view.suggestions.map(plainName).join(" or ") + "?"
        : "We don't have " + buildLabel(view) + " yet. You can request it.";
    }
    renderBuild(view);
    // Featured exams (pack.json picker.featured: the scholarship exams) lead the list, under their own titles.
    // A featured exam is listed once its practice is open (owner: no "coming soon" copy for them).
    const listed = shown.filter(e => !e.featured || practiceStage(e) === "ready");
    const ordered = view ? listed : listed.filter(e => e.featured).concat(listed.filter(e => !e.featured));
    list.innerHTML = ordered.map(e => {
      const stage = practiceStage(e);
      // An exam with no practice yet gets no badge and no note (owner, 2026-11-21: no "coming
      // soon" or "still being written" copy; tester 2026-12-07, the GRE card); only one with
      // practice has its tagline (pack.json tagline, via the registry).
      const badge = "";
      const note = "";
      const tagline = stage === "soon" ? "" : e.tagline || "";
      const title = e.featured && e.title && typeof e.title === "object" ? e.title : null;
      const name = title
        ? (title.mr ? `<span class="exam-option-name" lang="mr">${esc(title.mr)}</span>` : "") + (title.en ? `<span class="exam-option-title-en" lang="en">${esc(title.en)}</span>` : "")
        : `<span class="exam-option-name">${esc(markedName(e.name))}</span>`;
      return `<li${title ? ' class="is-featured"' : ""}><button type="button" class="exam-option${stage === "soon" ? " is-soon" : ""}${title ? " is-featured" : ""}" data-exam="${esc(e.id)}">` +
        name + badge +
        (tagline ? `<span class="exam-option-tagline">${esc(tagline)}</span>` : "") +
        // An exam with no practice: only what is there, its pattern and syllabus (tester N2: its
        // pack description names practice it doesn't have yet).
        `<span class="exam-option-desc">${esc(stage === "soon" ? "The exam pattern and syllabus for the " + markedName(e.name) + "." : e.description)}</span>` +
        (note ? `<span class="exam-option-note">${esc(note)}</span>` : "") +
        `<span class="exam-option-go" aria-hidden="true">${stage === "soon" ? "See the pattern and syllabus" : "Start your prep"} →</span>` +
        `</button></li>`;
    }).join("");
  }

  // ── No match: the exam builder (#examBuild) ──
  // typo     "Did you mean" chips for the closest exams, and "Not what you're
  //          looking for? Request “<query>”", which opens the request card.
  // family   (the Olympiads) and unknown: the request card, "We don't have
  //          <exam> yet", with "Request <exam>"; a family's related exams
  //          ("Meanwhile, these practise similar subjects", EXAM_SEARCH.RELATED).
  // Every state ends with a link to all exams. Who is asking decides the card
  // (SATPREP_ACCOUNT.examRequester): a signed-in adult gets "Email me at
  // <masked> when it's ready", never ticked until they tick it; a visitor
  // who isn't signed in, after requesting, "Sign in to get an email when
  // it's ready"; an under-18 this device knows of, and an account that can't
  // be emailed, only the name-only request. After a request the card turns
  // into its green confirmation, kept while the search names the same exam.
  let pickable = false;   // Enter opens the best match only when there are matches
  let build = { sig: "", open: false, done: null };   // what #examBuild shows; done: the confirmation's { key, notify, who }
  const buildLabel = (view) => (view.kind === "family" ? view.family.name : "“" + view.name + "”");
  const buildKey = (view) => (view.kind === "family" ? "family:" + view.family.id : "name:" + root.EXAM_SEARCH.normalize(view.name));
  const requester = () => {
    const a = root.SATPREP_ACCOUNT;
    const r = a && typeof a.examRequester === "function" ? a.examRequester() : null;
    return r && r.kind ? r : { kind: guest() ? "guest" : "held" };
  };
  const ICON_MEDAL = `<svg class="xb-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="6"/><path d="M8.2 13.2 7 22l5-3 5 3-1.2-8.8"/></svg>`;
  const ICON_SEARCH = `<svg class="xb-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`;
  const ICON_OK = `<svg class="xb-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m7.5 12.5 3 3 6-6.5"/></svg>`;

  function renderBuild(view) {
    const host = $("examBuild");
    if (!host) return;
    if (!view || view.kind === "match" || view.kind === "empty" || view.kind === "paused") {
      host.hidden = true;
      host.innerHTML = "";
      build = { sig: "", open: false, done: build.done };
      return;
    }
    const key = buildKey(view);
    const who = requester();
    const done = build.done && build.done.key === key ? build.done : null;
    const open = view.kind !== "typo" || (build.open && build.sig.startsWith(key + "|"));
    const sig = [key, view.kind, who.kind, who.email || "", open ? 1 : 0, done ? 1 : 0, view.suggestions.join(), view.related.map(r => r.id).join()].join("|");
    host.hidden = false;
    if (sig === build.sig) return;   // the same card: keep its checkbox as the visitor left it
    build = { sig, open, done: build.done };
    let html = "";
    if (view.kind === "typo") {
      html += `<p class="xb-dym-title">Did you mean</p><ul class="xb-chips">` +
        view.suggestions.map(id => `<li><button type="button" class="xb-chip" data-build-exam="${esc(id)}">${esc(SHORT[id] || plainName(id))} <span aria-hidden="true">→</span></button></li>`).join("") + `</ul>`;
      if (!open) html += `<p class="xb-more">Not what you're looking for? <button type="button" class="link-btn xb-more-btn" data-build-show>Request “${esc(view.name)}”</button></p>`;
    }
    if (open) html += done ? doneCard(view, done) : requestCard(view, who);
    if (view.related.length) {
      html += `<p class="xb-related-title" id="xbRelatedTitle">Meanwhile, these practise similar subjects</p><ul class="xb-related" aria-labelledby="xbRelatedTitle">` +
        view.related.map(r => `<li><button type="button" class="xb-rel" data-build-exam="${esc(r.id)}"><span class="xb-rel-name">${esc(SHORT[r.id] || plainName(r.id))}</span><span class="xb-rel-sub">${esc(r.subjects)}</span></button></li>`).join("") + `</ul>`;
    }
    html += `<p class="xb-all"><a href="#exams" data-home-jump="exams">See all exams <span aria-hidden="true">↓</span></a></p>`;
    host.innerHTML = html;
    clearOfTabBar($("examBuildGo"));
  }

  // On phones the fixed tab bar covers the bottom of the screen. When the
  // Request button first shows up under it, bring it above the bar so it can be
  // tapped without hunting for it (extra page padding can't do that: the button
  // sits mid-page, above the exam list).
  function clearOfTabBar(el) {
    const nav = $("appNav");
    if (!el || !nav || nav.hidden || getComputedStyle(nav).position !== "fixed") return;
    // On desktop the nav is a full-height left sidebar, not a bottom bar: only
    // compensate when it really sits in the lower half of the screen.
    const nr = nav.getBoundingClientRect();
    if (nr.top <= root.innerHeight / 2) return;
    const limit = nr.top - 8;
    const r = el.getBoundingClientRect();
    if (r.bottom > limit) root.scrollBy(0, Math.ceil(r.bottom - limit));
  }

  function requestCard(view, who) {
    const S = root.EXAM_SEARCH;
    const label = buildLabel(view);
    const problem = view.kind === "family" ? null : S.requestProblem(view.name);
    const ask = view.kind === "family" ? view.family.name : view.name;
    return `<div class="xb-card" data-build-card>` + (view.kind === "family" ? ICON_MEDAL : ICON_SEARCH) +
      `<div class="xb-body"><p class="xb-title">We don't have ${esc(label)} yet</p>` +
      `<p class="xb-text">We'll review the request, and if it's a public exam with an official syllabus, we'll build practice for it.</p>` +
      // The notice sits next to the consent it explains (compliance, 2026-11-18).
      (who.kind === "adult" && !problem ? `<div class="xb-consent"><label class="xb-check"><input type="checkbox" id="examBuildNotify" /> <span>Email me at ${esc(who.email)} when it's ready</span></label>` +
        `<a class="xb-privacy" href="privacy.html" target="_blank" rel="noopener">Privacy notice</a></div>` : "") +
      (problem ? `<p class="field-error xb-error" role="alert">${esc(problem)}</p>` : `<p class="field-error xb-error" id="examBuildError" role="alert" hidden></p>`) +
      `</div>` +
      (problem ? "" : `<button type="button" class="btn btn-primary xb-go" id="examBuildGo" data-build-name="${esc(ask)}">Request ${esc(ask)}</button>`) +
      `</div>`;
  }

  function doneCard(view, done) {
    const name = view.kind === "family" ? view.family.name : view.name;
    // No day is promised: building and the owner's review take as long as they take.
    const text = done.notify
      ? `If we can build practice for ${esc(name)}, we'll email you once when it's ready. This can take several weeks. If it isn't ready within 180 days, we'll drop the request.`
      : "If we can build it, it will appear here.";
    // Signing in from here comes back to this request, sent with the email (core/intent.js).
    const intent = esc(JSON.stringify({ kind: "request", name, query: ($("examSearch") || {}).value || name, notify: true }));
    const signIn = done.who === "guest"
      ? `<p class="xb-text">Sign in to get an email when it's ready. <button type="button" class="link-btn xb-signin" data-guest-act="signin" data-intent="${intent}">Sign in</button></p>` : "";
    return `<div class="xb-card xb-done" id="examBuildDone" role="status" tabindex="-1">${ICON_OK}<div class="xb-body">` +
      `<p class="xb-title">Request received.</p><p class="xb-text">${text}</p>` + signIn + `</div></div>`;
  }

  // "Request <exam>": the name (and, for an adult who ticked it, the email)
  // goes to the server; a copy of the name stays on this device.
  async function submitBuild(btn) {
    const S = root.EXAM_SEARCH;
    const name = btn.dataset.buildName || "";
    const err = $("examBuildError");
    const problem = S.requestProblem(name);
    if (problem) { if (err) { err.textContent = problem; err.hidden = false; } return; }
    const tick = $("examBuildNotify");
    btn.disabled = true;
    await sendBuild(name, !!tick && tick.checked);
    btn.disabled = false;
  }
  // Sends a request (the card's button, or the one a visitor made before
  // signing in: requestAfterAuth) and shows its done card. notify only for a
  // signed-in adult who may be emailed (requester()).
  async function sendBuild(name, wantNotify) {
    const S = root.EXAM_SEARCH;
    // Never a build request for a paused exam (no card offers one; this covers a saved intent).
    if (pausedQuery(name)) return;
    const err = $("examBuildError");
    const who = requester();
    const notify = who.kind === "adult" && !!wantNotify;
    const acct = root.SATPREP_ACCOUNT;
    // Preview mode: the device copy only, never a request on the server.
    const be = acct && !preview() ? acct.backend : null;
    let res = null;
    try {
      if (be && typeof be.requestExamBuild === "function") res = await be.requestExamBuild(name, notify);
      else if (be && typeof be.requestExam === "function") res = { state: (await be.requestExam(name)) ? "ok" : "invalid", notify: false };
      else res = { state: "ok", notify: false };   // no server at all: the device copy only
    } catch (e) {
      res = { state: "error" };
    }
    if (res.state !== "ok") {
      if (err) {
        err.textContent = res.state === "limited" ? "You've sent 5 exam requests today. Please try again tomorrow."
          : res.state === "invalid" ? "Type just the exam's name, with no email, web address or phone number."
          : "Couldn't send your request. Check your connection and try again.";
        err.hidden = false;
      }
      return;
    }
    S.saveRequest(name, localStorage);
    const view = S.classify($("examSearch").value || "", R().catalog());
    build.done = { key: buildKey(view), notify: notify && res.notify === true, who: who.kind };
    build.sig = buildKey(view) + "|";   // re-render, keeping a "Did you mean" card open
    build.open = true;
    renderBuild(view);
    const box = $("examSearchStatus");
    if (box) box.textContent = "Request received.";
    const d = $("examBuildDone");
    if (d) d.focus();
    if (notify && acct && typeof acct.renderExamRequests === "function") acct.renderExamRequests();
  }
  // Sign-in intent (core/intent.js): the request a visitor made before signing
  // in. The picker shows their search again and the request goes out, with
  // the email they signed in for; no exam is enrolled.
  function requestAfterAuth(intent) {
    const box = $("examSearch");
    if (!box) return;
    box.value = intent.query || intent.name;
    renderPicker();
    const S = root.EXAM_SEARCH;
    const view = S.classify(box.value, R().catalog());
    if (!view || view.kind === "match" || S.requestProblem(intent.name) || pausedQuery(box.value) || pausedQuery(intent.name)) return;
    build.sig = buildKey(view) + "|";
    build.open = true;
    renderBuild(view);
    const ask = view.kind === "family" ? view.family.name : view.name;
    sendBuild(ask, intent.notify);
  }

  // Whether a search names a paused exam (its names, aliases and subjects, EXAM_SEARCH.search).
  function pausedQuery(q) {
    const S = root.EXAM_SEARCH;
    const list = (Array.isArray(root.EXAM_CATALOG) ? root.EXAM_CATALOG : []).filter(e => e && R().paused(e.id));
    return !!(S && S.search && list.length && String(q || "").trim() && S.search(q, list).length);
  }

  // ── A paused exam (#examPaused) ──
  // One message where the exam would load, no sign-up offer and no promises.
  // A visitor goes to the home page; a signed-in student picks another exam
  // there (their account, progress and stored choice stay as they are until
  // they do). The button is a link to "/" that opens the picker in place.
  function showPaused(id) {
    current = null;
    restoreChart();
    setWorkspaceAttr(null);
    if (root.QLINK) root.QLINK.firstOnPage(false);
    if (root.LANDING) root.LANDING.layout(false);
    $("examPaused").dataset.exam = id;
    $("pausedText").textContent = guest()
      ? "Practice for this exam is paused. See the other exams on the home page."
      : "Practice for this exam is paused. Your account and progress are saved. Choose another exam to keep practising.";
    $("pausedGo").textContent = guest() ? "Go to the home page" : "Choose another exam";
    root.showScreen("examPaused");
    $("pausedTitle").focus({ preventScroll: true });
  }
  function leavePaused() {
    const p = R().parse(location.pathname);
    // Off the paused address (and its ?q=), so a reload shows the home page.
    if (!p.root) { try { history.pushState({}, "", (p.lang ? "/" + p.lang : "") + "/"); } catch (_) {} }
    showPicker();
  }

  // "Popular exams" (the hero's card, visitors only): every exam whose practice
  // is open, in the registry's order, with its stage. One tap opens it as a
  // card does (choose): the exam's overview with its sign-up card.
  const SHORT = { sat: "PSAT™ and SAT®", "jee-main": "JEE Main", "jee-adv": "JEE Advanced", neet: "NEET-UG", "upsc-pre": "UPSC Prelims", "mpsc-pre": "MPSC Prelims" };
  function renderQuick() {
    const ul = $("homeQuick");
    if (!ul) return;
    ul.innerHTML = R().catalog().filter(e => practiceStage(e) !== "soon").map(e => {
      return `<li><button type="button" class="home-quick-btn" data-quick-exam="${esc(e.id)}">` +
        `<span class="home-quick-name">${esc(SHORT[e.id] || markedName(e.name))}</span>` +
        `<span class="home-quick-arrow" aria-hidden="true">→</span></button></li>`;
    }).join("");
    const note = $("homeCtaNote");
    if (note) note.textContent = ("Practice starts with a free account, so your progress is saved from the first question. " + under18()).trim();
    renderFootExams();
  }
  // The footer's "Exams" links: the same exams, those with a path first and SAT
  // (no path, compliance F1) last, so a paused exam leaves the footer too.
  function renderFootExams() {
    const nav = $("footExams");
    if (!nav) return;
    for (const a of nav.querySelectorAll("a[data-quick-exam]")) a.remove();
    const list = R().catalog().filter(e => practiceStage(e) !== "soon" && SHORT[e.id]);
    const ordered = list.filter(e => !R().NO_PATH.includes(e.id)).concat(list.filter(e => R().NO_PATH.includes(e.id)));
    for (const e of ordered) {
      const a = document.createElement("a");
      a.href = R().NO_PATH.includes(e.id) ? "#exams" : e.id + "/";
      a.dataset.quickExam = e.id;
      a.textContent = e.id === "sat" ? "PSAT™ and SAT® practice" : SHORT[e.id];
      nav.appendChild(a);
    }
  }

  // In-page links on the home page ([data-home-jump]): scroll to the section
  // and move focus to its heading, without touching the URL (the page's
  // <base href="/"> would turn href="#how" into a visit to the root).
  function jump(where) {
    // "Request an exam", "Can't find your exam?": requests start from the search box.
    if (where === "request") {
      const box = $("examSearch");
      if (box) { box.scrollIntoView({ block: "center", behavior: smooth() }); box.focus({ preventScroll: true }); }
      return;
    }
    const sec = $(where);
    if (!sec) return;
    sec.scrollIntoView({ block: "start", behavior: smooth() });
    const h = sec.querySelector("h2[tabindex]");
    if (h) h.focus({ preventScroll: true });
  }
  const smooth = () => (root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

  // Whether an exam has practice: "ready" for a pack with practice (live or
  // beta); "soon" for one with none yet, which says "Coming soon".
  function practiceStage(e) {
    return e && e.practice === "ready" ? "ready" : "soon";
  }

  // Picks an exam: stored as the active exam, then its workspace opens. A page
  // on an exam path moves to the new exam's path (the root for SAT and GRE,
  // which have none); one at the root stays there.
  function choose(id) {
    if (!R().entry(id)) return;
    // A guest's writes to progress keys are dropped (account.js); the exam
    // they picked is remembered on the device so their account opens it.
    if (guest()) { try { localStorage.setItem("satprep:guest-exam", id); } catch (_) {} }
    else { addMyExam(id); R().setActiveExam(localStorage, id); }
    const p = R().parse(location.pathname);
    // From the scholarship home the exam gets its own address too (/msse-4/): Back returns to the
    // home page (showPicker marks its history entry), and a reload stays on the exam.
    if (!p.root || (schMode() && R().hasPath(id))) {
      try { history.pushState({ exam: id }, "", R().pathFor(id, p.lang) + location.search); } catch (_) {}
    }
    if (id === "sat" && !gated()) openSat();
    else openExam(id);
  }

  function openSat() {
    current = "sat";
    restoreChart();
    setWorkspaceAttr("sat");
    syncSwitcher();
    root.startSatWorkspace();
  }

  // ── A workspace without runnable practice ──

  function openExam(id) {
    if (id === "sat" && gated()) return openGuestSat();
    current = id;
    setWorkspaceAttr(id);
    syncSwitcher();
    $("ehPattern").hidden = false;
    $("ehSyllabus").hidden = false;
    // A question link's layout (core/qlink.js firstOnPage) and the signed-out landing's
    // (core/landing.js) only while they show.
    if (root.QLINK) root.QLINK.firstOnPage(false);
    if (root.LANDING) root.LANDING.layout(false);
    // The previous exam's practice (or guest offer) doesn't linger while this pack loads.
    if (root.RUNNER && root.RUNNER.pack && root.RUNNER.pack() && root.RUNNER.pack().id !== id) { $("ehPractice").innerHTML = ""; $("ehPractice").hidden = true; }
    $("ehTitle").textContent = markedName(examName(id));
    $("ehMeta").textContent = "";
    if ($("ehMedium")) { $("ehMedium").hidden = true; $("ehMedium").innerHTML = ""; }
    $("ehSoonTitle").textContent = plainName(id) + ": the exam pattern and syllabus.";
    $("ehSoon").hidden = isReady(id);
    $("ehPatternBody").innerHTML = "";
    $("ehSyllabusBody").innerHTML = "";
    $("ehSyllabusNote").textContent = "";
    $("ehNotice").textContent = "";
    root.showScreen("examHome");
    // Keyboard and screen-reader users land on the workspace's heading, as the
    // picker's heading does in showPicker() (release test, bug 1).
    $("ehTitle").focus({ preventScroll: true });
    // KaTeX for this exam's maths and chemistry (practice items, E2.2); SAT never loads it.
    R().loadMath().catch(err => console.warn("Maths rendering didn't load: " + (err && err.message || err)));
    R().loadPack(id).then(pack => {
      if (current !== id) return;
      renderExam(pack);
    }).catch(err => {
      if (current !== id) return;
      console.warn("Exam pack didn't load: " + (err && err.stack || err));
      $("ehPatternBody").innerHTML = `<p class="eh-text">This exam's details couldn't load. Check your connection, then <button type="button" class="link-btn" data-eh-retry>try again</button>.</p>`;
    });
  }

  function renderExam(pack) {
    const J = pack.json;
    $("ehTitle").textContent = markedName(T(J.names));
    // The paper it practises (names.long, when it says more). No "coming soon" (owner rule).
    const long = J.names && J.names.long ? T(J.names.long) : "";
    $("ehMeta").textContent = long !== T(J.names) ? long : "";
    syncFooter(pack.id);
    moveChart(pack);
    // An exam with no practice has no progress chart (tester N2: no empty "Daily progress" for an
    // exam with nothing to practise); core/runner.js renderHome also hides it when practice serves nothing.
    $("ehChartSlot").hidden = !isReady(pack.id);
    // The student's variant (the scholarship exams' school medium; the default until one is stored).
    const variant = P().activeVariant ? P().activeVariant(pack.id) : null;
    $("ehPatternBody").innerHTML = patternHtml(J, variant);
    const syl = P().variantSubjects && P().variantSubjects(J, variant) ? P().syllabus(pack.id, variant) : P().syllabus(pack.id);
    $("ehSyllabusBody").innerHTML = syllabusHtml(syl);
    $("ehSyllabusNote").textContent = weightNotes(syl);
    // The exam body's notice is the footer's one line (syncFooter), not repeated here.
    $("ehNotice").textContent = "";
    // Practice (core/runner.js) when the pack has approved questions: its
    // content manifest is in pack.js (tools/build-packs.js). Otherwise the
    // coming-soon note stays.
    const ready = !!(root.RUNNER && root.RUNNER.hasContent(pack.id));
    if (gated() && root.RUNNER) {
      // No account yet: the overview above and the sign-up card; no questions (sign up first).
      $("ehSoon").hidden = true;
      $("ehPractice").hidden = false;
      // Practice is open, so the chart waits for an account, not for practice (ads gate G3).
      if (ready) $("chartEmpty").textContent = "Your progress chart starts with a free account.";
      // A question link (/<exam>/?q=<id>, core/qlink.js): that one question and the sign-up card;
      // an ID it can't show falls back to the usual card.
      const q = ready && root.QLINK ? root.QLINK.wanted(pack.id) : null;
      // A pack with a landing (core/landing.js; UPSC and MPSC): its five questions (a ?q= one
      // first) and the marketing section, in place of the pattern, syllabus and chart.
      if (ready && root.LANDING && root.LANDING.has(pack)) root.LANDING.render(pack, q);
      else {
        // The ad's question drawn ahead of the page (core/precard.js) is only ever followed by the landing.
        if (root.PRECARD) root.PRECARD.finish();
        if (q) root.QLINK.renderGuest(pack, q);
        else root.RUNNER.renderGuest(pack);
      }
      return;
    }
    // A pack that asks the school medium (onboarding.medium) asks it first, once.
    if (P().needsMedium && P().needsMedium(pack.id)) {
      // A pending question link waits for the pick (pickMedium draws this again), then opens only if
      // its question is that medium's (r19, tester note 2 on 3b50cba6). Not one they ANSWERED signed out
      // and signed up to see explained (a choice, from the intent or ?qa=0-3), whatever medium they pick.
      // An unanswered return (choice null: ?qa=n, or an intent with no choice) is checked like any link (r21).
      if (pendingQuestion && pendingQuestion.exam === pack.id && !Number.isInteger(pendingQuestion.choice)) pendingQuestion.medium = true;
      $("ehSoon").hidden = true;
      $("ehPractice").hidden = false;
      $("ehPractice").innerHTML = mediumHtml(J);
      syncShell();
      return;
    }
    syncMedium(pack);
    $("ehSoon").hidden = ready;
    $("ehPractice").hidden = !ready;
    if (ready) {
      $("chartEmpty").textContent = "Finish a set to start tracking your " + plainName(pack.id) + " estimate here.";
      root.RUNNER.renderHome(pack);
      if (pendingMock === pack.id && root.MOCK) {
        pendingMock = null;
        const paper = root.MOCK.available(pack) ? root.MOCK.papers(pack)[0] : null;
        if (paper) root.MOCK.open(paper.key);
      }
      if (pendingQuestion && pendingQuestion.exam === pack.id && root.QLINK) {
        const x = pendingQuestion;
        pendingQuestion = null;
        root.QLINK.open(pack, x);
      }
    } else $("ehPractice").innerHTML = "";
    syncShell();
  }

  // ── The school medium (pack.json onboarding.medium) ──
  // Each option names its variant in both languages the pack has (Marathi first); with the page in
  // Marathi only the Marathi name, so no English is left on the screen (r41).
  const mrPage = () => !!(root.I18N && root.I18N.lang() === "mr");
  function mediumHtml(J) {
    const M = J.onboarding.medium;
    const opts = M.options.map(o => {
      const v = P().variantOf(J, M.variant[o]) || {}, n = v.name || {};
      return `<li><button type="button" class="btn btn-secondary eh-medium-opt" data-medium="${esc(o)}">` +
        (n.mr ? `<span class="eh-medium-mr" lang="mr">${esc(n.mr)}</span>` : "") + (n.mr && mrPage() ? "" : `<span class="eh-medium-en" lang="en">${esc(n.en || T(n) || o)}</span>`) + `</button></li>`;
    }).join("");
    return `<section class="eh-card eh-medium-card" id="ehMediumCard" aria-labelledby="ehMediumTitle"><h2 id="ehMediumTitle" class="eh-card-title" tabindex="-1">${esc(MEDIUM_TEXT.title)}</h2>` +
      `<p class="eh-text">${esc(MEDIUM_TEXT.intro)}</p><ul class="eh-medium-list">${opts}</ul></section>`;
  }
  // #ehMedium: the stored medium and "Change" (the pack's medium step again).
  function syncMedium(pack) {
    const el = $("ehMedium"), J = pack.json, M = J.onboarding && J.onboarding.medium;
    if (!el) return;
    const stored = M && !gated() ? root.STORAGE_KEYS.readVariant(localStorage, pack.id) : null;
    if (!stored) { el.hidden = true; el.innerHTML = ""; return; }
    const n = (P().variantOf(J, stored) || {}).name || {};
    el.innerHTML = `<span>${esc(MEDIUM_TEXT.current)}</span> ` + (n.mr ? `<span lang="mr">${esc(n.mr)}</span>` : "") + (n.mr && mrPage() ? "" : (n.mr ? " · " : "") + `<span lang="en">${esc(n.en || T(n))}</span>`) + " " +
      `<button type="button" class="link-btn" data-medium-change>${esc(MEDIUM_TEXT.change)}</button>`;
    el.hidden = false;
  }
  function pickMedium(medium) {
    const pack = current && P().get(current);
    if (!pack || gated()) return;
    const v = P().mediumVariant(pack.json, medium);
    if (!v) return;
    try { root.STORAGE_KEYS.writeVariant(localStorage, pack.id, v); } catch (err) { console.warn("Medium wasn't saved: " + (err && err.message || err)); }
    renderExam(pack);
    const n = $("pfHomeNote");
    if (n) { n.textContent = MEDIUM_TEXT.saved; n.hidden = false; }
    $("ehTitle").focus({ preventScroll: true });
  }
  function changeMedium() {
    const pack = current && P().get(current);
    if (!pack || !pack.json.onboarding || !pack.json.onboarding.medium) return;
    $("ehSoon").hidden = true;
    $("ehPractice").hidden = false;
    $("ehPractice").innerHTML = mediumHtml(pack.json);
    const h = $("ehMediumTitle");
    if (h) { h.scrollIntoView({ block: "start" }); h.focus({ preventScroll: true }); }
  }

  // SAT for a guest: SAT practice runs in script.js, which saves as it goes,
  // so it needs an account; this page offers the sign-up instead (P2).
  function openGuestSat() {
    current = "sat";
    restoreChart();
    document.body.dataset.workspace = "sat-guest";
    syncFooter("sat");
    $("ehTitle").textContent = markedName(examName("sat"));
    $("ehMeta").textContent = "";
    $("ehSoon").hidden = true;
    $("ehPattern").hidden = true;
    $("ehSyllabus").hidden = true;
    $("ehNotice").textContent = "";
    const box = $("ehPractice");
    box.hidden = false;
    box.innerHTML = `<p class="pf-switch"><button type="button" class="link-btn" data-eh-pick>Choose another exam</button></p>` +
      `<section class="eh-card pf-guest" id="pfGuest" aria-labelledby="pfGuestTitle"><h2 id="pfGuestTitle" class="eh-card-title">Start PSAT and SAT practice</h2>` +
      `<p class="pf-guest-text">Adaptive Reading and Writing and Math sets, full timed practice tests and a score estimate. They save as you go, so they start once you have a free account.</p>` +
      `<div class="pf-guest-save"><p class="pf-guest-save-title"><b>Sign up or sign in to practise.</b></p>` +
      // Who can sign up (core/runner.js under18Line): students in India; under 18 through a parent.
      (under18() ? `<p class="pf-guest-text">${esc(under18())}</p>` : "") +
      `<div class="pf-guest-actions"><button type="button" class="btn btn-primary" data-guest-act="signup">Sign up free</button>` +
      `<button type="button" class="btn btn-secondary" data-guest-act="signin">Sign in</button></div></div></section>`;
    root.showScreen("examHome");
    $("ehTitle").focus({ preventScroll: true });
  }

  // The dashboard chart, moved into the workspace and drawn from the pack.
  function moveChart(pack) {
    const chart = $("progressChart");
    if (!chart || typeof root.renderProgressChart !== "function") return;
    if (!chartHome) chartHome = { parent: chart.parentNode, next: chart.nextSibling };
    if (!chartSaved) {
      chartSaved = { title: $("chartTitle").textContent, note: chart.querySelector(".chart-note").textContent, empty: $("chartEmpty").innerHTML };
    }
    $("ehChartSlot").appendChild(chart);
    const name = plainName(pack.id);
    const series = (pack.json.dashboard && pack.json.dashboard.series) || [];
    // A practice estimate, never a predicted score (compliance F5, E2.5; ruling 2026-12-10: no "rough").
    $("chartTitle").textContent = "Daily progress · " + name + " practice estimate";
    if (root.RUNNER && root.RUNNER.caveatFor) $("chartTitle").title = root.RUNNER.caveatFor(pack);
    chart.querySelector(".chart-note").textContent = "Best score per " + (series.length > 1 ? "paper or subject" : "paper") + " per day";
    $("chartEmpty").textContent = "Your " + name + " scores show here as you practise.";
    root.renderProgressChart(pack);
  }

  function restoreChart() {
    const chart = $("progressChart");
    if (!chart || !chartHome || chart.parentNode === chartHome.parent) return;
    chartHome.parent.insertBefore(chart, chartHome.next);
    if (chartSaved) {
      $("chartTitle").textContent = chartSaved.title;
      $("chartTitle").removeAttribute("title");
      chart.querySelector(".chart-note").textContent = chartSaved.note;
      $("chartEmpty").innerHTML = chartSaved.empty;
    }
  }

  // ── Pattern and syllabus, from pack.json ──

  const QTYPE_TEXT = {
    "mcq-single": "multiple choice, one answer", "mcq-multi": "multiple choice, one or more answers", "numeric": "numerical answer",
    "assertion-reason": "assertion and reason", "statement-count": "statements", "match-list": "match the lists",
    "matrix-match": "matrix match", "multi-blank": "text completion", "select-two": "sentence equivalence",
    "quant-comparison": "quantitative comparison", "select-sentence": "select a sentence", "set": "passage or data sets",
    "written": "written essay",
  };
  // A mark as shown: up to 3 decimals, so a quarter of 2.5 reads −0.625 (compliance F4).
  const round3 = (x) => Math.round(Math.abs(x) * 1000) / 1000;
  const num = (x) => (x < 0 ? "−" : x > 0 ? "+" : "") + String(round3(x));
  function markingText(m) {
    if (!m || typeof m !== "object") return "";
    // A scheme's own wording when marks per question would mislead (GRE's scaled scores).
    if (m.display) return T(m.display);
    if (typeof m.rubric === "string") return "scored by readers on a rubric";
    const parts = [];
    if (typeof m.full === "number") {
      parts.push(num(m.full) + " all correct");
      if (Array.isArray(m.partial) && m.partial.length) parts.push("partial marks");
    } else if (typeof m.correct === "number") parts.push(num(m.correct) + " correct");
    const wrong = typeof m.wrong === "number" ? m.wrong : typeof m.otherwise === "number" ? m.otherwise : typeof m.anyWrong === "number" ? m.anyWrong : null;
    if (wrong !== null) parts.push(wrong === 0 ? "no negative marking" : num(wrong) + " wrong");
    return parts.join(", ");
  }
  function minutesText(n) {
    if (!(n > 0)) return "";
    const h = Math.floor(n / 60), m = n % 60;
    return (h ? h + (h === 1 ? " hour" : " hours") : "") + (h && m ? " " : "") + (m ? m + " minutes" : "");
  }
  // The duration tile's short form: "3 h", "1 h 58 min", "30 min".
  function shortMinutes(n) {
    if (!(n > 0)) return "";
    const h = Math.floor(n / 60), m = n % 60;
    return (h ? h + " h" : "") + (h && m ? " " : "") + (m ? m + " min" : "");
  }
  const MODE = { cbt: "Computer-based test", omr: "Pen and paper (OMR answer sheet)" };

  function sourceRef(J, refs) {
    const ids = Array.isArray(refs) ? refs : refs ? [refs] : [];
    const lists = [J.sources, J.facts && J.facts.sources].filter(x => x && typeof x === "object" && !Array.isArray(x));
    for (const id of ids) for (const l of lists) if (l[id]) return l[id];
    return null;
  }

  function sectionRows(J, sections) {
    const schemes = J.marking || {};
    return sections.map(s => {
      const count = F(s.count);
      const qt = (s.qtype || []).map(q => QTYPE_TEXT[q] || q).join("; ");
      const mk = markingText(schemes[s.marking]);
      // A section with no name of its own: its subject's (the scholarship papers' "fl", "math"; tester B5).
      const sub = Array.isArray(J.syllabus) ? J.syllabus.find(e => e && e.subject && e.subject === s.subject) : null;   // the object form (other packs) names its own sections
      return `<tr><th scope="row">${esc(T(s.name) || (sub ? T(sub.name) : "") || s.id)}</th><td>${esc(count)}</td><td>${esc(qt)}</td><td>${esc(mk)}</td></tr>`;
    }).join("");
  }
  const tableHead = `<thead><tr><th scope="col">Section</th><th scope="col">Questions</th><th scope="col">Question types</th><th scope="col">Marking</th></tr></thead>`;

  // The paper's sections: [{ paper: label or null, minutes, sections }].
  function paperGroups(J, variant) {
    const paper = J.paper || {};
    const v = (J.variants || []).find(x => x.id === variant) || (J.variants || []).find(x => x.default) || {};
    if (Array.isArray(v.papers)) return v.papers.map(p => ({ paper: "Paper " + String(p.id).replace(/^p/, ""), minutes: p.minutes, sections: p.sections || [] }));
    const secs = F(paper.sections);
    return Array.isArray(secs) ? [{ paper: null, minutes: null, sections: secs }] : [];
  }

  // Pattern: up to five key facts as tiles (duration, papers or sections,
  // questions, marks, negative marking), one line of mode / body / source, and
  // the per-section detail folded away ("See the full pattern"): a table per
  // paper on wider screens, a stacked list on phones (styles.css).
  // variant: the student's (the default when none is given).
  function patternHtml(J, variant) {
    const paper = J.paper || {};
    const v = (J.variants || []).find(x => x.id === variant) || (J.variants || []).find(x => x.default) || {};
    const groups = paperGroups(J, variant);
    const all = [].concat(...groups.map(g => g.sections));
    const schemes = J.marking || {};
    const tiles = [];
    // A long value ("200 counted + 200 qualifying") gets a smaller size so the tile stays short.
    const tile = (label, value) => { if (value !== undefined && value !== null && value !== "") tiles.push(`<div class="eh-tile"><dt>${esc(label)}</dt><dd${String(value).length > 12 ? ' class="eh-tile-long"' : ""}>${esc(value)}</dd></div>`); };
    const papers = Array.isArray(v.papers) ? v.papers : null;
    if (papers) tile("Duration", papers.length + " × " + shortMinutes(papers[0].minutes || paper.minutesPerPaper));
    else tile("Duration", shortMinutes(F(paper.totalMinutes)));
    if (papers) tile("Papers", papers.length);
    else if (all.length) tile("Sections", all.length);
    const sum = (k) => all.every(x => Number.isFinite(F(x[k]))) ? all.reduce((a, x) => a + F(x[k]), 0) : null;
    tile("Questions", (papers ? v.totalQuestions : paper.totalQuestions) || sum("count"));
    // paper.marksTile: the pack's own wording where a plain total would mislead
    // (UPSC and MPSC: only Paper I counts; GRE: scaled scores).
    tile("Marks", paper.marksTile ? T(paper.marksTile) : (papers ? v.totalMarks : paper.totalMarks) || sum("maxMarks"));
    const neg = new Set();
    for (const x of all) {
      const m = schemes[x.marking] || {};
      for (const k of ["wrong", "otherwise", "anyWrong"]) if (typeof m[k] === "number" && m[k] < 0) neg.add(round3(m[k]));
    }
    if (all.some(x => schemes[x.marking])) tile("Negative marks", neg.size ? [...neg].sort((a, b) => a - b).map(n => "−" + n).join(" / ") : "None");
    let html = `<dl class="eh-tiles">${tiles.slice(0, 5).join("")}</dl>`;
    // Which year's pattern this is, and what is already announced to change (compliance F3, F4).
    const notes = [];
    if (paper.patternNote) notes.push(esc(T(paper.patternNote)));
    const m27 = J.exam && J.exam.mode2027;
    if (m27 && MODE[F(m27)]) notes.push("2027: " + esc(MODE[F(m27)].toLowerCase()) + " announced" + (m27.secondary ? " (not yet in an official notice)" : "") + ".");
    if (notes.length) html += `<p class="eh-pattern-note">${notes.join(" ")}</p>`;
    const src = sourceRef(J, paper.source) || sourceRef(J, (J.facts || {}).sources);
    const checked = paper.verifiedOn || (J.facts || {}).verifiedOn;
    const bits = [];
    if (MODE[F(paper.mode)]) bits.push(esc(MODE[F(paper.mode)]));
    // conductingBodyLabel / a source's label ({ en, mr }): the name and citation in the page's
    // language (the scholarship packs; tester B5); else the plain conductingBody and title.
    if (J.exam && J.exam.conductingBody) bits.push("by " + esc(T(J.exam.conductingBodyLabel) || J.exam.conductingBody));
    if (src) {
      const title = esc(T(src.label) || src.title || src.url);
      bits.push("Source: " + (/^https:\/\//.test(src.url || "") ? `<a href="${esc(src.url)}" target="_blank" rel="noopener noreferrer">${title}</a>` : title));
    }
    if (checked) bits.push("checked " + esc(checkedText(checked)));
    if (bits.length) html += `<p class="eh-source">${v.name ? esc(T(v.name)) + " · " : ""}${bits.join(" · ")}.</p>`;
    if (groups.length) {
      const wrap = (g) => `<div class="eh-table-wrap"><table class="eh-table"><caption>${esc((g.paper || "Sections") + (g.minutes ? " · " + minutesText(g.minutes) : ""))}</caption>${tableHead}<tbody>${sectionRows(J, g.sections)}</tbody></table></div>`;
      html += `<details class="eh-more"><summary>See the full pattern</summary>${groups.map(wrap).join("")}</details>`;
    }
    return html;
  }
  // The pattern's "checked" date: on a Marathi page with Marathi month names ("६ डिसेंबर, २०२६",
  // as core/mock.js dayText writes its dates; pt.checked translates the words around it). English
  // keeps the ISO date. A language switch opens the page again (core/i18n.js redraw).
  function checkedText(iso) {
    const I = root.I18N;
    if (!(I && typeof I.lang === "function" && I.lang() === "mr") || !/^\d{4}-\d{2}-\d{2}$/.test(String(iso))) return String(iso);
    try { return new Intl.DateTimeFormat("mr-IN", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso + "T12:00:00")); } catch (_) { return String(iso); }
  }

  // What a chapter's weight is (compliance F2). None of them is the exam's own
  // weightage except where the conducting body publishes one:
  //   "official"  stated by the conducting body (GRE: Reading Comprehension is
  //               about half of Verbal)
  //   "even"      an even split, our assumption (the rest of GRE)
  //   "paper"     the chapter's share of one past paper's questions, our count
  //               (UPSC CSAT: method ...-qp2026-count)
  //   "borrowed"  another exam's paper shares, scaled to this syllabus (MPSC
  //               Paper II: UPSC's 2026 CSAT counts plus 1/7 for comprehension,
  //               method mpsc-csat-upsc2026-scaled; compliance re-check R1)
  //   "syllabus"  the chapter's share of the official syllabus topics, our count
  //               (every other pack)
  function weightKind(c) {
    if (c.weight === null) return null;
    // Counted from the exam's own past papers (method ...-pyq-count-<from>-<to>): our count, not official.
    const py = /pyq-count-(\d{4})-(\d{4})/.exec(c.method || "");
    if (py) return "pyq:" + py[1] + "-" + py[2];
    if (!c.estimated) return "official";
    const m = c.method || "";
    if (/even/.test(m) || /ets-half/.test(m)) return "even";
    if (/upsc2026-scaled/.test(m)) return "borrowed";
    const y = /qp(\d{4})/.exec(m);
    if (y) return "paper:" + y[1];
    return "syllabus";
  }
  function weightText(c) {
    const k = weightKind(c);
    if (!k) return "";
    if (k === "official") return "about " + Math.round(c.weight * 100) + "% (official)";
    if (k === "even") return "even split";
    return Math.round(c.weight * 100) + "%";
  }
  // The note under "Syllabus": one line per kind of weight the pack shows.
  function weightNotes(syl) {
    const kinds = new Set();
    for (const s of syl) for (const d of s.subjects) for (const c of d.chapters) { const k = weightKind(c); if (k) kinds.add(k); }
    const out = [];
    for (const k of kinds) if (k.startsWith("pyq:")) { const [a, b] = k.slice(4).split("-"); out.push("% = the chapter's share of the questions in the " + a + " to " + b + " papers (our count of the past papers on this site)."); }
    if (kinds.has("syllabus")) out.push("% = the chapter's share of the official syllabus topics (our count), not how many questions it gets in the paper.");
    for (const k of kinds) if (k.startsWith("paper:")) out.push("CSAT % = the chapter's share of the questions in the " + k.slice(6) + " paper (our count); later papers differ.");
    if (kinds.has("borrowed")) out.push("Paper II % = UPSC's 2026 CSAT question shares (our count), scaled to MPSC's syllabus, plus one-seventh for Marathi and English comprehension; MPSC's own papers aren't counted yet.");
    if (kinds.has("even")) out.push("“Even split” is our assumption; the conducting body publishes no split.");
    return out.join(" ");
  }

  // Syllabus: one row per subject (or paper) with its chapter count and its
  // largest chapters by share; each opens to its chapters and their shares.
  function syllabusHtml(syl) {
    return syl.map(sec => {
      const chapters = [].concat(...sec.subjects.map(d => d.chapters));
      const ranked = chapters.filter(c => { const k = weightKind(c); return k === "syllabus" || k === "borrowed" || (k && (k.startsWith("paper:") || k.startsWith("pyq:"))); });
      const firstKind = ranked.length ? weightKind(ranked[0]) : null;
      const paperKind = firstKind && firstKind.startsWith("paper:") ? firstKind.slice(6) : null;
      // With no counted shares (GRE: even splits), the row just names its chapters.
      const top = ranked.length
        ? ranked.slice().sort((a, b) => b.weight - a.weight).slice(0, 3).map(c => esc(c.name) + " " + weightText(c)).join(", ")
        : chapters.slice(0, 4).map(c => esc(c.name)).join(", ");
      const label = !ranked.length ? "Chapters: " : paperKind ? "Most questions in the " + paperKind + " paper: "
        : firstKind && firstKind.startsWith("pyq:") ? "Most questions in the " + firstKind.slice(4).replace("-", " to ") + " papers: "
        : firstKind === "borrowed" ? "Largest shares (UPSC 2026, scaled): " : "Largest share of the syllabus: ";
      const groups = sec.subjects.map(d => {
        const head = sec.subjects.length > 1 ? `<h4 class="eh-subject">${esc(d.name)}</h4>` : "";
        return head + `<ul class="eh-chapters">${d.chapters.map(c => `<li class="eh-chapter"><span class="eh-chapter-name">${esc(c.name)}</span><span class="eh-weight">${esc(weightText(c))}</span></li>`).join("")}</ul>`;
      }).join("");
      return `<details class="eh-subj"><summary><span class="eh-subj-name">${esc(sec.name)}</span><span class="eh-subj-count">${chapters.length} chapters</span>` +
        (top ? `<span class="eh-subj-top">${label}${top}</span>` : "") + `</summary>${groups}</details>`;
    }).join("");
  }

  // ── Switcher (Settings) ──

  function syncSwitcher() {
    const box = $("settingsExam");
    if (!box) return;
    const on = R().features().examSwitcher;
    box.hidden = !on;
    if (!on) return;
    const sel = $("examSwitch");
    // Featured exams (the scholarship exams) only once their practice is open, as on the picker.
    sel.innerHTML = R().catalog().filter(e => !e.featured || practiceStage(e) === "ready" || e.id === current).map(e => `<option value="${esc(e.id)}">${esc(markedName(e.name))}</option>`).join("");
    sel.value = current || "";
    syncSwitchButton();
    renderMyExams();
  }

  // ── My exams (P2): Settings lists the exams this student added (the "exams"
  // field of xp.pf.enrol), with the one on show marked, "Open" for the others
  // (a switch), "Remove from my list" (progress stays) and "Add an exam" (the
  // search). A student from before the list had SAT, and the active exam,
  // without adding them; both count as added.
  function myExams() {
    const K = root.STORAGE_KEYS;
    if (!K) return [];
    const ids = K.readMyExams(localStorage).slice();
    const active = R().activeExam(localStorage);
    if (active && !ids.includes(active)) ids.unshift(active);
    if (typeof root.isSatUser === "function" && root.isSatUser() && !ids.includes("sat")) ids.unshift("sat");
    if (current && !ids.includes(current)) ids.push(current);
    return ids.filter(id => R().entry(id));
  }
  function addMyExam(id) {
    const K = root.STORAGE_KEYS;
    if (!K || guest()) return;
    const list = myExams();
    K.writeMyExams(localStorage, keepPaused(list.includes(id) ? list : list.concat(id)));
  }
  // A list to store, with the paused exams the student had (in the list, or as
  // their chosen exam) kept: archived, only not shown (core/exam-router.js).
  function keepPaused(list) {
    const K = root.STORAGE_KEYS;
    const had = K.readMyExams(localStorage).slice();
    let active = null;
    try { active = K.readActiveExam(localStorage); } catch (_) { active = null; }
    if (active && !had.includes(active)) had.unshift(active);
    return list.concat(had.filter(id => R().paused(id) && !list.includes(id)));
  }
  function renderMyExams() {
    const ul = $("myExams");
    if (!ul) return;
    const ids = myExams();
    const active = R().activeExam(localStorage);
    const satUser = typeof root.isSatUser === "function" && root.isSatUser();
    ul.innerHTML = ids.map(id => {
      const on = id === current;
      // The active exam, and SAT for someone with SAT progress, always count as added.
      const removable = id !== active && !(id === "sat" && satUser);
      return `<li class="my-exam${on ? " is-current" : ""}"><span class="my-exam-name">${esc(markedName(R().entry(id).name))}</span>` +
        (on ? `<span class="my-exam-now">On screen</span>` : `<button type="button" class="btn btn-secondary my-exam-open" data-my-exam="${esc(id)}">Open</button>` +
          (removable ? `<button type="button" class="link-btn my-exam-remove" data-my-exam-remove="${esc(id)}" aria-label="Remove ${esc(plainName(id))} from my exams">Remove</button>` : "")) + `</li>`;
    }).join("") || `<li class="my-exam my-exam-empty">No exams yet.</li>`;
  }
  function syncSwitchButton() {
    const sel = $("examSwitch");
    const same = sel.value === current;
    $("examSwitchGo").disabled = same || !sel.value;
    $("examSwitchNote").textContent = same
      ? "Your progress in every exam stays saved when you switch."
      : "Your progress in every exam stays saved.";
  }

  // ── App shell (web layout): #appNav ──
  // For someone signed in, on an exam's home (#examHome: body[data-shell="exam"],
  // a sidebar from 1024px) or the SAT dashboard (#landing: "sat"; its two-column
  // dashboard keeps the full width on desktop, so there the nav shows only as
  // the tab bar below 1024px, styles.css). Each item scrolls to a section of
  // the dashboard on show; an item whose section isn't there is hidden
  // (Review mistakes: SAT's weak spots only; Practice tests: an exam with mock
  // tests). The exam switcher is Settings' (FEATURES.examSwitcher): a select of
  // My exams; with the switcher off, the exam's name. An exam other than SAT
  // also gets "Choose another exam" here, which its page hides from 1024px.
  const NAV_TARGETS = {
    sat: { home: "landing", practice: ".practice-block", tests: "#fullTest", progress: "#progressChart", review: "#mistakeBank" },
    exam: { home: "examHome", practice: "#pfPracticeCard", tests: "#mkHome", progress: "#progressChart", review: null },
  };
  function shellKind() {
    if (guest()) return null;
    const scr = document.body.dataset.screen;
    if (scr === "landing") return "sat";
    if (scr === "examHome" && current && current !== "sat" && document.body.dataset.workspace === current) return "exam";
    // The exam picker, signed in ("Choose another exam", "Add an exam", or no
    // exam yet): Home (back to the exam chosen, when there is one) and Settings.
    if (scr === "examPicker") return "picker";
    return null;
  }
  // The exam a signed-in student has chosen (the picker's Home goes back to it), or null.
  function chosenExam() {
    const a = R().activeExam(localStorage);
    if (a && R().entry(a)) return a;
    // SAT for an old SAT user only while SAT is offered (paused 2026-12-08).
    return typeof root.isSatUser === "function" && root.isSatUser() && R().entry("sat") ? "sat" : null;
  }
  function navTarget(kind, item) {
    const t = NAV_TARGETS[kind] && NAV_TARGETS[kind][item];
    if (!t) return null;
    const el = t.charAt(0) === "#" || t.charAt(0) === "." ? document.querySelector(t) : $(t);
    return el && !el.hidden && !el.closest("[hidden]") ? el : null;
  }
  let shellFor = null;   // the screen and exam the nav was last set up for
  function syncShell() {
    const nav = $("appNav");
    if (!nav) return;
    const kind = shellKind();
    if (kind) document.body.dataset.shell = kind; else delete document.body.dataset.shell;
    nav.hidden = !kind;
    if (!kind) { shellFor = null; return; }
    for (const b of nav.querySelectorAll("[data-nav]")) {
      const item = b.dataset.nav;
      b.parentNode.hidden = kind === "picker" ? !(item === "settings" || (item === "home" && chosenExam()))
        : item !== "home" && item !== "settings" && !navTarget(kind, item);
    }
    // A new screen or exam starts at Home (the picker is none of the items).
    const key = kind + ":" + current;
    if (shellFor !== key) { shellFor = key; setNavCurrent(kind === "picker" ? null : "home"); }
    renderNavExam(kind);
    const who = $("navWho");
    const A = root.SATPREP_ACCOUNT, u = A && typeof A.user === "function" ? A.user() : null;
    who.hidden = !(u && u.email);
    if (u && u.email) { who.innerHTML = ""; who.append("Signed in as", document.createElement("br")); const b = document.createElement("span"); b.className = "app-nav-email"; b.textContent = u.email; who.append(b); }
  }
  function setNavCurrent(item) {
    for (const b of document.querySelectorAll("#appNav [data-nav]")) {
      if (b.dataset.nav === item) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    }
  }
  function renderNavExam(kind) {
    const box = $("navExam");
    const id = kind === "sat" ? "sat" : kind === "picker" ? chosenExam() : current;
    if (!id) { box.innerHTML = ""; return; }
    if (R().features().examSwitcher) {
      const ids = myExams();
      if (!ids.includes(id)) ids.unshift(id);
      box.innerHTML = `<label class="app-nav-exam-label" for="navExamSelect">Your exam</label><select id="navExamSelect" class="field-input">` +
        ids.map(x => `<option value="${esc(x)}"${x === id ? " selected" : ""}>${esc(markedName(R().entry(x).name))}</option>`).join("") +
        `<option value="+add">Add another exam…</option></select>` +
        (kind === "exam" ? `<button type="button" class="link-btn app-nav-pick" data-eh-pick>Choose another exam</button>` : "");
    } else {
      box.innerHTML = `<span class="app-nav-exam-label">Your exam</span><span class="app-nav-exam-name">${esc(markedName(examName(id)))}</span>` +
        (kind === "exam" ? `<button type="button" class="link-btn app-nav-pick" data-eh-pick>Choose another exam</button>` : "");
    }
  }
  function goNav(item) {
    const kind = shellKind();
    if (!kind) return;
    if (item === "settings") { const b = $("settingsBtn"); if (b) b.click(); return; }
    if (kind === "picker") { const id = chosenExam(); if (item === "home" && id) choose(id); return; }
    setNavCurrent(item);
    const reduce = root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (item === "home") {
      root.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      const h = kind === "exam" ? $("ehTitle") : null;
      if (h) h.focus({ preventScroll: true });
      return;
    }
    const el = navTarget(kind, item);
    if (!el) return;
    el.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
    // Keyboard and screen-reader users land on the section's heading.
    const h = el.querySelector("h2");
    if (h) { if (!h.hasAttribute("tabindex")) h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  }
  document.addEventListener("click", (e) => {
    // (The sidebar's "Choose another exam" is [data-eh-pick], handled below.)
    const b = e.target.closest && e.target.closest("#appNav [data-nav]");
    if (b) goNav(b.dataset.nav);
  });
  document.addEventListener("change", (e) => {
    if (e.target.id !== "navExamSelect") return;
    const v = e.target.value;
    if (v === "+add") { showPicker(); return; }
    if (v && v !== (shellKind() === "sat" ? "sat" : current)) choose(v);
  });
  // The screen on show (script.js showScreen sets body[data-screen]), the
  // workspace and SAT's weak spots appearing or going decide what the nav shows.
  if (typeof MutationObserver === "function") {
    new MutationObserver(() => syncShell()).observe(document.body, { attributes: true, attributeFilter: ["data-screen", "data-workspace", "data-guest"] });
    const mb = $("mistakeBank"), pc = $("progressChart");
    for (const el of [mb, pc]) if (el) new MutationObserver(() => syncShell()).observe(el, { attributes: true, attributeFilter: ["hidden"] });
  }

  // ── Wiring ──

  document.addEventListener("click", (e) => {
    const opt = e.target.closest && e.target.closest(".exam-option[data-exam], .sch-card[data-exam]");
    if (opt) { choose(opt.dataset.exam); return; }
    if (e.target.closest && e.target.closest("[data-open-settings]")) { const b = $("settingsBtn"); if (b) b.click(); return; }
    if (e.target.id === "ehPick" || (e.target.closest && e.target.closest("[data-eh-pick]"))) { showPicker(); return; }
    if (e.target.closest && e.target.closest("#pausedGo")) { e.preventDefault(); leavePaused(); return; }
    if (e.target.closest && e.target.closest("[data-eh-retry]") && current) { openExam(current); return; }
    const med = e.target.closest && e.target.closest("[data-medium],[data-medium-change]");
    if (med) { if (med.hasAttribute("data-medium-change")) changeMedium(); else pickMedium(med.dataset.medium); return; }
    const my = e.target.closest && e.target.closest("[data-my-exam],[data-my-exam-remove],#myExamsAdd");
    if (my) {
      if (my.id === "myExamsAdd") { if (typeof root.closeSettings === "function") root.closeSettings(); showPicker(); return; }
      if (my.dataset.myExamRemove) {
        const K = root.STORAGE_KEYS;
        K.writeMyExams(localStorage, keepPaused(myExams().filter(x => x !== my.dataset.myExamRemove)));
        renderMyExams();
        return;
      }
      if (typeof root.closeSettings === "function") root.closeSettings();
      choose(my.dataset.myExam);
      return;
    }
    if (e.target.id === "examSwitchGo") {
      const id = $("examSwitch").value;
      if (!id || id === current) return;
      if (typeof root.closeSettings === "function") root.closeSettings();
      choose(id);
    }
  });
  document.addEventListener("change", (e) => { if (e.target.id === "examSwitch") syncSwitchButton(); });

  // Home page: in-page links, the popular exams and the footer's exam links
  // (each opens its exam as its card does; the href is the fallback).
  // The scholarship home's clicks, in the landing funnel's counts (track.js; no new event type,
  // so no server change): a card opens its exam, which track.js counts as exam_picked (with the
  // exam); the top bar's Sign up and Sign in are lp_signup_click 30 and 31 (the landing's own
  // buttons are 1-5, 10 and 20). Bare counts, once per page load, nothing about the visitor.
  const HOME_PLACE = { signup: 30, signin: 31 };
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("#examPicker [data-guest-act]");
    if (!b || !schMode() || !HOME_PLACE[b.dataset.guestAct]) return;
    try { if (root.TRACK) root.TRACK.once("lp_signup_click", { value: HOME_PLACE[b.dataset.guestAct] }); } catch (_) {}
  }, true);
  document.addEventListener("click", (e) => {
    const j = e.target.closest && e.target.closest("[data-home-jump]");
    if (j) { e.preventDefault(); jump(j.dataset.homeJump); return; }
    const q = e.target.closest && e.target.closest("[data-quick-exam]");
    if (q && R().entry(q.dataset.quickExam)) { e.preventDefault(); choose(q.dataset.quickExam); }
  });
  // The search box filters the cards as the visitor types (no "Find" button);
  // Enter opens the best match, or the first "Did you mean". The form's
  // submit (a browser without the keydown) does the same.
  function openBest() {
    const box = $("examSearch");
    if (!box || !box.value.trim() || !pickable) return;
    const first = document.querySelector("#examBuild [data-build-exam], #examList .exam-option[data-exam]");
    if (first) choose(first.dataset.buildExam || first.dataset.exam);
  }
  document.addEventListener("submit", (e) => {
    if (e.target.id !== "examSearchForm") return;
    e.preventDefault();
    renderPicker();
    openBest();
  });
  document.addEventListener("input", (e) => { if (e.target.id === "examSearch") renderPicker(); });
  document.addEventListener("keydown", (e) => {
    if (e.target.id !== "examSearch" || e.key !== "Enter" || e.isComposing) return;
    e.preventDefault();
    openBest();
  });
  // #examBuild: a suggested or related exam, "Request “<query>”" (opens the
  // card) and "Request <exam>".
  document.addEventListener("click", (e) => {
    const t = e.target.closest && e.target.closest("#examBuild [data-build-exam], #examBuild [data-build-show], #examBuildGo");
    if (!t) return;
    if (t.dataset.buildExam) { choose(t.dataset.buildExam); return; }
    if (t.id === "examBuildGo") { submitBuild(t); return; }
    const S = root.EXAM_SEARCH;
    const view = S.classify($("examSearch").value || "", R().catalog());
    build.sig = buildKey(view) + "|";   // keeps it open for this name
    build.open = true;
    renderBuild(view);
    const go = $("examBuildNotify") || $("examBuildGo");
    if (go) go.focus();
  });
  // Settings opened: the switcher shows the workspace on show.
  document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest("#settingsBtn")) syncSwitcher(); }, true);

  // Back/forward between exam paths reopens the workspace the path names.
  // Back or Forward: the exam the path names, else the one the history entry
  // remembers, else (at the root) the stored exam. SAT and GRE live at the root.
  root.addEventListener("popstate", (e) => {
    const p = R().parse(location.pathname);
    if (p.paused) { showPaused(p.paused); return; }
    // Back to the scholarship home's own entry: the home page, whichever exam was on show.
    if (p.root && e.state && e.state.home === true) { if (document.body.dataset.screen !== "examPicker") showPicker(); return; }
    let id = p.exam || (e.state && typeof e.state.exam === "string" && R().entry(e.state.exam) ? e.state.exam : null);
    if (!id && p.root) id = R().activeExam(localStorage);
    // Forward from a paused address to the root: the home page.
    if (!id && p.root && document.body.dataset.screen === "examPaused") { showPicker(); return; }
    if (!id || id === current) return;
    if (id === "sat" && !gated()) openSat(); else openExam(id);
  });

  // Progress from another device while the picker shows: an active exam
  // chosen there, or SAT progress, opens that workspace.
  root.addEventListener("satprep:progress-updated", () => {
    const pick = $("examPicker");
    if (!pick || pick.hidden || current) return;
    const r = R().resolve({ pathname: location.pathname, storage: localStorage, satUser: !root.SATPREP_NO_SAT_DEFAULT && typeof root.isSatUser === "function" && root.isSatUser() });
    if (r.exam === "sat") openSat();
    else if (r.exam) openExam(r.exam);
  });

  root.WORKSPACE = { start, showPicker, showPaused, choose, openExam, openSat, current: () => current, syncSwitcher, syncShell };
})(typeof self !== "undefined" ? self : globalThis);
