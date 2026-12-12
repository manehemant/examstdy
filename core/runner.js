/*
 * Practice for the platform's exam packs (platform E2.5, with E2.3's scoring
 * basics): JEE Main, JEE Advanced, NEET, UPSC and MPSC Prelims, GRE. SAT keeps
 * its own runner in script.js, untouched; this is a parallel runner that
 * reuses what is already pack-driven:
 *   - questions: core/loader.js (the pack's content manifest, embedded in its
 *     pack.js by tools/build-packs.js once a bank has approved items) and
 *     core/qtypes.js (every type renders, reads, checks and reviews itself);
 *   - the look: script.js's classes (.option, .feedback, .detail-option, ...);
 *   - the dashboard: script.js's pack functions (renderProgressChart(pack),
 *     loadScores/saveScores(pack), skillLevels(pack), levelEstimate(pack),
 *     dashSeries(pack), levelPrior(pack), packProfile(pack)), COACH's levels
 *     and plan, and the one daily goal, streak and study time across all exams
 *     (sat-prep-daily, sat-prep-study-time: counts only; never SAT's stats,
 *     activity or badges).
 *
 * Where it shows (core/workspace.js): an exam whose pack has a content
 * manifest opens #examHome as before (chart, pattern, syllabus) with
 * #ehPractice filled in here: today's plan (from the pack's series), the
 * skill levels, and a practice tile per score series (subject or paper) with
 * an Auto set (difficulty from the student's level), or a set by chapter and
 * difficulty. A set runs on #pfQuiz and ends on #pfResults (script.js
 * showScreen hides both with every other screen: data-pf-screen).
 *
 * Scoring (E2.3): each answer gets the marks of the pack's marking scheme for
 * its section (pack.json paper sections, by subject and question type):
 * +4/−1, numeric without negative marking, JEE Advanced partial marks for
 * mcq-multi; GRE's practice is unscored (no marks, its raw score is the
 * number right). An answer given after the hint keeps its marks on the
 * results screen (labelled "with hint") but counts as not mastered: wrong for
 * the estimate and the level, and it goes to the weak spots (script.js still
 * counts a hinted SAT answer as right; SAT is unchanged). The chart value of
 * each series: the set's ability estimate (core/scoring.js practiceEstimate,
 * item parameters from the pack's levels and each qtype's guessing floor) as
 * expected marks on that series' paper sections (SCORING.expectedMarks) on the
 * pack's chart scale; GRE (irt-scaled): the position on the 130–170 scale.
 *
 * Stored (all existing kinds of core/storage-keys.js; no new key, no new
 * field of a synced key): xp.<pack>.scores (the chart), .level, .plan,
 * .practice (set options and per-chapter record), xp.<bank>.seen and
 * xp.<bank>.mistakes, plus two platform-wide counts SAT already keeps and
 * syncs: sat-prep-daily (questions answered and right per day, goal met) and
 * sat-prep-study-time (seconds per day), which make the one daily goal and
 * streak across all exams; no item IDs. Since the P2-P4 compliance round these
 * packs' xp keys sync like SAT's (STORAGE_KEYS.SCOPES, F9); a parent reads a
 * child's read-only. The data export includes them.
 *
 *   RUNNER.hasContent(id)     the pack has a content manifest (practice ready)
 *   RUNNER.renderHome(pack)   fills #ehPractice
 *   RUNNER.start(spec)        { series, chapters, difficulty, length, label, task, ids,
 *                               name ({ series | chapter, tail }: the label rebuilt in
 *                               the page's language on the results, specLabel),
 *                               pack (open that pack first), guest (record nothing:
 *                               no xp keys, streak or stats; E1.9 try-before-sign-up),
 *                               cap (at most that many questions); with the free
 *                               tier's limits on (core/plans.js, P7) a set is
 *                               checked here as it starts: capped to what's left
 *                               today, or an upgrade card instead }
 *                             link: a question link's question (core/qlink.js; ids: its one ID):
 *                               { reveal, choice, more }. It may come from a year kept for
 *                               the full papers (never an outdated or disputed one). reveal:
 *                               shown answered at once, with choice (0-3) submitted as the
 *                               answer, or with none just the key and explanation (recorded
 *                               nowhere). Its button says more ("Practise more UPSC Prelims
 *                               past papers") and goes to the exam's past-paper card; an
 *                               answer is recorded then (or on Back) like a set's, except the
 *                               progress chart and the level (one question isn't an estimate)
 *   RUNNER.state()            the set on show (tests)
 *   RUNNER.ctxFor(pack)       the pack's chapters, series and sections as above
 *                             (core/mock.js, the full mock tests on #ehPractice)
 *   RUNNER.recordMock(items), addStudySeconds(secs)
 *                             a finished mock's answers to the daily goal's counts
 *                             and the banks' seen lists and weak spots, and its
 *                             study time, as a set's (core/mock.js)
 *
 * Sign up first (owner, 2026-11-21: "force the user to sign up first. Just
 * like Khan Academy"): no question is shown without a signed-in account. A
 * visitor without one (account.js guest mode: the exam search and each
 * exam's overview, pattern and syllabus) gets renderGuest(pack) in
 * #ehPractice: what practice offers and Sign up / Sign in, nothing to answer;
 * start() refuses them (signedOut()). The 10-question trial of before
 * (platform P2, E1.9) is gone; its answers may still be in satprep:guest on a
 * device that used it: when an account opens the app here (a student, or a
 * child on the family picker; never a parent account), importGuest() records
 * them into that account's xp keys exactly as a finished set would (seen,
 * weak spots, chapter record, chart and level; not the daily goal or streak)
 * and removes satprep:guest. They then sync with the account.
 *   RUNNER.renderGuest(pack)  RUNNER.guestAnswers()  RUNNER.importGuest()  RUNNER.signedOut()
 */
(function (root) {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const P = () => root.EXAM_PACKS;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const T = (v) => (P() ? P().text(v) : v);
  const F = (v) => (P() ? P().factValue(v) : v);
  const today = () => root.localDateString();
  const SEEN_CAP = 3000;
  const REVIEW_STEPS = [1, 3, 7, 14, 30];   // days, as SAT's weak spots
  const LEVEL_B = { easy: -1, medium: 0, "medium-hard": 0.6, hard: 1.2 };
  const BUCKET = { easy: "easy", medium: "medium", "medium-hard": "hard", hard: "hard" };
  const DIFF_NAMES = { auto: "Auto (your level)", mixed: "Mixed", easy: "Easy", medium: "Medium", hard: "Hard" };
  // The difficulty floor (core/variety.js, owner 2026-11-20): nothing below
  // medium is served, in practice, plans, reviews, guest sets or mocks.
  const FLOOR = () => root.VARIETY || { servable: d => d !== "easy", floor: d => (d === "easy" ? "medium" : d), choices: l => l.filter(d => d !== "easy"),
    floorMix: m => { const o = Object.assign({}, m); o.medium = (o.medium || 0) + (o.easy || 0); delete o.easy; return o; } };
  const GUEST_KEY = "satprep:guest";
  // Preview mode (core/preview.js): no question cap, whatever the spec says.
  const preview = () => { try { return !!(root.EXAMSTDY_PREVIEW && root.EXAMSTDY_PREVIEW()); } catch (_) { return false; } };

  let pack = null;      // the pack on show
  let run = null;       // the set in progress: { spec, questions, states, index, started, ... }
  let last = null;      // the last finished set, for the results screen
  // A home line that outlives the home's own redraws: renderHome draws again once noteLevels has
  // run (tester I2), which wiped the refused ?q= line after ~20 ms when weak spots were due (tester
  // B1, c2931566). { pack, text } until a set starts, another exam's home is drawn, or the user
  // presses a button or link (not the language switch, which keeps it in the other language).
  let heldNote = null;
  function holdNote(packId, text) {
    heldNote = text ? { pack: packId, text } : null;
    const n = $("pfHomeNote");
    if (n && heldNote && pack && pack.id === packId) { n.textContent = text; n.hidden = false; }
  }
  if (typeof document !== "undefined") document.addEventListener("click", (e) => {
    const t = e.target && e.target.closest && e.target.closest("button, a");
    if (heldNote && t && !t.closest(".lang-switch")) heldNote = null;
  }, true);
  const ctxCache = {};

  function hasContent(id) {
    try { return !!(root.LOADER && root.LOADER.forPack(id)); } catch (_) { return false; }
  }

  // ── Storage (try/catch, like script.js) ──
  function keyOf(kind, scope) {
    const K = root.STORAGE_KEYS;
    return kind === "seen" || kind === "mistakes" ? K.bankKey(scope, kind) : K.packKey(scope, kind);
  }
  function readJson(key, dflt) {
    try { const v = JSON.parse(localStorage.getItem(key) || "null"); return v === null ? dflt : v; } catch (_) { return dflt; }
  }
  function writeJson(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); return true; } catch (_) { return false; } }
  function readObj(key) { const v = readJson(key, {}); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }

  // ── The pack, as this runner needs it ──
  // { id, json, store, series: [{ key, label, subjects, chapters }], chapter: { id: { name, subject, series, bank, count } },
  //   model (SCORING.model), priors, sections (paper sections of the default variant) }
  // variant: the student's (EXAM_PACKS.activeVariant: the school medium of the
  // scholarship exams). A pack whose variants list their subjects keeps only
  // those chapters, and its sections are that variant's papers'.
  function ctx(p) {
    const variant = P().activeVariant ? P().activeVariant(p.id) : null;
    // The language too: series and chapter names are in it (core/i18n.js redraws on a switch).
    const cacheKey = p.id + "|" + (variant || "") + "|" + (root.I18N ? root.I18N.lang() : "en");
    if (ctxCache[cacheKey]) return languages(ctxCache[cacheKey]);
    const J = p.json, M = root.LOADER.forPack(p.id).manifest;
    const only = P().variantSubjects ? P().variantSubjects(J, variant) : null;
    const syl = P().syllabus(p.id);
    const chapterName = {};
    for (const sec of syl) for (const sub of sec.subjects) for (const c of sub.chapters) chapterName[c.id] = c.name;
    const subjectOfChapter = {}, subjectName = {};
    for (const s of p.model.subjects) { subjectName[s.id] = T(s.name) || s.id; for (const t of s.topics) subjectOfChapter[t] = s.id; }
    const sectionOfSubject = {};
    for (const sec of p.model.sections) for (const s of sec.subjects) sectionOfSubject[s] = sec.id;
    const series = root.dashSeries(p);
    const seriesOf = (subject) => { const k = sectionOfSubject[subject]; return series.some(x => x.key === k) ? k : series.some(x => x.key === subject) ? subject : null; };
    // Questions per chapter for this pack (manifest counts are per topic and
    // level). count: only levels at or above the difficulty floor; a chapter
    // with only easy questions stays known (names in old results and mocks)
    // but isn't in order, so no set, plan or mock offers it.
    // A manifest with "practice" buckets (tools/build-content.js: packs that pin
    // years for full papers or keep easy-playing past questions out) counts only
    // what PYQ.inPractice lets through, so a reserved year or a toughness-1
    // question is never offered as a set, a plan task or a mini mock.
    const counts = M.counts || {}, served = M.practice && typeof M.practice === "object" ? M.practice : null;
    const chapter = {};
    for (const c of M.chunks) {
      const subject = subjectOfChapter[c.id];
      if (!subject || (only && !only.includes(subject))) continue;
      // perQ: the same count per question difficulty (BUCKET); parts: its passages that mix
      // difficulties (mixedParts); by: per set difficulty, as pickUnits serves this chapter alone
      // (unitBy), so a plan task can say how many questions its set really serves (taskServes).
      let n = 0, all = 0;
      const perQ = {};
      for (const t of c.topics) for (const [level, lv] of Object.entries(counts[t] || {})) for (const k of Object.values(lv)) { all += k; if (!served && FLOOR().servable(level)) { n += k; bump(perQ, level, k); } }
      if (served) for (const t of c.topics) n += practiceCount(p, served[t], perQ);
      if (!all) continue;
      const parts = mixedParts(p, (M.units || {})[c.id], !!served);
      chapter[c.id] = { id: c.id, name: chapterName[c.id] || c.id, subject, series: seriesOf(subject), bank: c.bank, count: n, perQ, parts };
      chapter[c.id].by = unitBy({ chapter }, [c.id]);
    }
    // order: chapters practice can serve; all: every chapter with questions (the full past
    // papers load from these: a paper keeps its reserved year and easy questions, tester N1).
    const order = [], all = [];
    for (const s of p.model.subjects) for (const t of s.topics) if (chapter[t]) { all.push(t); if (chapter[t].count) order.push(t); }
    const bi = bilingualOf(J, variant, chapter);
    const store = bi ? bilingualStore(root.LOADER.forPack(p.id), bi) : root.LOADER.forPack(p.id);
    const out = {
      id: p.id, json: J, store, chapter, order, all, subjectName, variant, bi,
      // total: the series' chapters in the syllabus (with questions or not; tests, never shown).
      series: series.map(x => {
        const subs = (p.model.sections.find(sec => sec.id === x.key) || { subjects: [x.key] }).subjects.filter(sub => !only || only.includes(sub));
        const total = p.model.subjects.filter(s => subs.includes(s.id)).reduce((a, s) => a + s.topics.length, 0);
        return { key: x.key, label: x.label, chapters: order.filter(c => chapter[c].series === x.key), total };
      }),
      banks: [...new Set(Object.values(chapter).map(c => c.bank))],
      sections: paperSections(J, variant),
      unscored: (J.scoring || {}).model === "irt-scaled",
    };
    const irt = J.irt || {};
    out.model = root.SCORING.model({ grid: { min: -4, max: 4, step: 0.05 }, thetaSpan: irt.thetaSpan || 2.2, practiceReach: irt.practiceReach || 1.0 });
    out.priors = { bByDifficulty: LEVEL_B, bJitter: 0.25, aDefault: 1, cByQtype: irt.cByQtype || {}, qtypeOf: (q) => root.QTYPES.of(q).name };
    return languages(ctxCache[cacheKey] = out);
  }

  const bump = (by, level, k) => { const b = BUCKET[level] || "medium"; by[b] = (by[b] || 0) + (Number(k) || 0); };
  // A unit's set difficulty (a passage's questions stay together): Hard when any of its
  // questions is, else its first question's. pickUnits serves by it and the counts below
  // (unitBy) count by it, so a Medium set never holds a hard question and no title or
  // Difficulty choice names a level its set won't serve.
  const unitBucket = (levels) => levels.some(l => BUCKET[l] === "hard") ? "hard" : (BUCKET[levels[0]] || "medium");
  // Whether practice serves a practice bucket's questions ("level|exam|year|flags", tools/build-content.js
  // practiceBucket): the same tests as loadChapters (servable, then PYQ.inPractice) on a stand-in question.
  // Field 5, when there, is the medium the question was printed for (shift): counted for that medium only.
  function practiceServes(p, key) {
    const [level, exam, year, flags, , shift] = key.split("|");
    const f = Number(flags) || 0, y = Number(year) || 0;
    const q = { _levels: { [p.id]: level }, _difficulty: level, _toughness: f & 1 ? 1 : 2 };
    if (exam) q._pyq = { exam, year: y, keyDisputed: !!(f & 2), asOf: f & 4 ? y : null, shift: shift || null };
    if (!q._pyq && !FLOOR().servable(level)) return false;
    return !(root.PYQ && !root.PYQ.inPractice(p, q));
  }
  // The questions one topic's practice buckets ("level|exam|year|flags|n;...") may serve.
  // by (optional): also counted per question difficulty.
  function practiceCount(p, text, by) {
    let n = 0;
    for (const b of typeof text === "string" && text ? text.split(";") : []) {
      const level = b.split("|")[0], k = b.split("|")[4];
      if (!practiceServes(p, b)) continue;
      n += Number(k) || 0;
      if (by) bump(by, level, k);
    }
    return n;
  }
  // A chapter's passages that mix set difficulties (the manifest's "units", tools/build-content.js
  // mixedUnits: "setId=key,key;..."), as [set id, levels] of the questions practice serves, the ones
  // the chapter's counts hold: served (a pack with practice buckets) practiceServes, else the floor.
  function mixedParts(p, text, served) {
    const out = [];
    for (const u of typeof text === "string" && text ? text.split(";") : []) {
      const at = u.indexOf("=");
      const levels = u.slice(at + 1).split(",").filter(k => served ? practiceServes(p, k) : FLOOR().servable(k.split("|")[0])).map(k => k.split("|")[0]);
      if (at > 0 && levels.length) out.push([u.slice(0, at), levels]);
    }
    return out;
  }
  // Questions per set difficulty a set of these chapters serves (pickUnits takes whole units, by
  // unitBucket): each chapter's question counts (perQ), with the questions of a mixed passage moved
  // to the passage's level. A passage split over chapters is one unit when they're picked together,
  // as in pickUnits' pool. A manifest without "units" (built before them): the question counts.
  function unitBy(C, chapters) {
    const by = {}, parts = new Map();
    for (const c of chapters) {
      const ch = C.chapter[c];
      if (!ch) continue;
      for (const [b, k] of Object.entries(ch.perQ || ch.by || {})) by[b] = (by[b] || 0) + k;
      for (const [id, levels] of ch.parts || []) parts.set(id, (parts.get(id) || []).concat(levels));
    }
    for (const levels of parts.values()) {
      for (const l of levels) bump(by, l, -1);
      bump(by, unitBucket(levels), levels.length);
    }
    return by;
  }

  // Both languages together (pack.json languages.bilingual: the scholarship
  // exams' Marathi-medium maths and intelligence test, which the booklets print
  // in Marathi and English): { order, lang, chapters } for this variant, else
  // null. Questions of those chapters load their translation (q.tr[lang]) with
  // the chapter, and core/qtypes.js shows both while this pack is in use.
  function bilingualOf(J, variant, chapter) {
    const B = (J.languages || {}).bilingual;
    // With languages.bilingualToggle every medium follows the page's language (an English-medium student
    // with the page in Marathi sees the Marathi translation too); without it, only B.variants.
    const toggle = (J.languages || {}).bilingualToggle === true;
    if (!B || !Array.isArray(B.order) || !(toggle || (Array.isArray(B.variants) && B.variants.includes(variant)))) return null;
    const lang = B.order.find(l => l !== "en");
    const chapters = new Set(Object.keys(chapter).filter(c => (B.subjects || []).includes(chapter[c].subject)));
    // languages.bilingualToggle: the page's language picks the question language too. English
    // shows English only; the other language shows both, as above.
    return lang && chapters.size ? { order: B.order.slice(), lang, chapters, toggle } : null;
  }
  // The pack's chunk store, whose ensureChunks also loads those chapters'
  // translations (a missing or failed one: that question in English only).
  function bilingualStore(base, bi) {
    const store = Object.create(base);
    store.ensureChunks = (ids) => base.ensureChunks(ids).then(list => {
      const want = (ids || []).filter(id => bi.chapters.has(id) && (base.manifest.chunks.find(c => c.id === id) || {}).langs && base.manifest.chunks.find(c => c.id === id).langs[bi.lang]);
      return Promise.all(want.map(id => base.loadLang(id, bi.lang).catch(err => console.warn("Translation didn't load: " + (err && err.message || err))))).then(() => list);
    });
    return store;
  }
  function languages(C) {
    if (root.QTYPES && root.QTYPES.bilingual) root.QTYPES.bilingual(C.bi ? { order: C.bi.order, test: q => C.bi.chapters.has(q._section), toggle: C.bi.toggle } : null);
    return C;
  }

  // A variant's paper sections (every paper's, for JEE Advanced); the default variant's when none is given.
  function paperSections(J, variant) {
    const v = (J.variants || []).find(x => x.id === variant) || (J.variants || []).find(x => x.default) || {};
    if (Array.isArray(v.papers)) return [].concat(...v.papers.map(x => x.sections || []));
    const s = F((J.paper || {}).sections);
    return Array.isArray(s) ? s : [];
  }

  // ── Questions ──
  const levelOf = (C, q) => (q._levels && q._levels[C.id]) || q._difficulty || "medium";
  // Whether q may be served in this pack (its level here at or above the floor).
  // Past-paper questions (core/pyq.js) are served as the exam set them: exempt from the floor (owner decision 2026-11-21).
  const servable = (C, q) => !!q._pyq || FLOOR().servable(levelOf(C, q));
  const chapterOf = (q) => q._section;   // format 4: the chunk id is the chapter
  function itemParams(C, q) { return root.SCORING.itemParams(Object.assign({}, q, { _difficulty: levelOf(C, q) }), C.priors); }

  // The marking scheme of q: the paper section for its subject (or its paper)
  // and question type; a set's questions use the section of sets; single-answer
  // types with a structured stem count as mcq-single; else the subject's first section.
  const SINGLE_LIKE = ["assertion-reason", "statement-count", "match-list", "quant-comparison", "select-sentence"];
  function sectionFor(C, q) {
    const ch = C.chapter[chapterOf(q)];
    if (!ch) return null;
    const secId = (pack.model.sections.find(s => s.subjects.includes(ch.subject)) || {}).id;
    const mine = C.sections.filter(s => s.subject === ch.subject || s.subject === secId);
    const has = (s, t) => Array.isArray(s.qtype) && s.qtype.includes(t);
    return (q._set && mine.find(s => has(s, "set") && !has(s, "mcq-single"))) || mine.find(s => has(s, q.qtype)) ||
      (SINGLE_LIKE.includes(q.qtype) && mine.find(s => has(s, "mcq-single"))) || mine[0] || null;
  }
  function schemeFor(C, q) {
    const s = sectionFor(C, q);
    const base = (s && (C.json.marking || {})[s.marking]) || { correct: 1, wrong: 0, blank: 0 };
    // A past question marked on its own terms (graded options, no negative marks): core/pyq.js.
    return root.PYQ ? root.PYQ.schemeFor(q, base) : base;
  }

  // ── Picking a set ──
  // Every pool of this runner (sets, plan tasks, reviews by id, guest sets) comes from here: only servable questions.
  function loadChapters(C, chapters) {
    return C.store.ensureChunks(chapters).then(list => [].concat(...list.map(d => d.questions)).filter(q => practiceTakes(C, q)));
  }
  // Past questions reserved for the full papers, outdated, with a disputed key, playing easy or
  // printed for the other medium never come into practice (core/pyq.js). dueIds asks the same.
  const practiceTakes = (C, q) => !!(q && q._levels && q._levels[C.id] && C.chapter[chapterOf(q)] && servable(C, q) && (!root.PYQ || root.PYQ.inPractice(pack, q)));
  // A question link's question (spec.link, core/qlink.js): a past-paper question of this pack, from any
  // year, the full papers' reserved years included (core/pyq.js linkable: for some packs only the
  // landing's showcase questions); never an outdated one or one with a disputed key. link.medium (the
  // link waited for the medium picker, core/qlink.js open): not another medium's either, by the item
  // itself, as the link file could be stale (r19).
  function loadLinked(C, chapters, link) {
    const medium = !!(link && link.medium && root.PYQ && root.PYQ.otherMedium);
    return C.store.ensureChunks(chapters).then(list => [].concat(...list.map(d => d.questions)).filter(q => q._pyq && q._levels && q._levels[C.id] && C.chapter[chapterOf(q)] &&
      !(root.PYQ && (root.PYQ.isOutdated(q) || root.PYQ.isDisputed(q) || (root.PYQ.linkable && !root.PYQ.linkable(pack, q)) || (medium && root.PYQ.otherMedium(pack, q))))));
  }
  function seenSet(C) {
    const s = new Set();
    for (const b of C.banks) for (const id of readJson(keyOf("seen", b), [])) if (typeof id === "string") s.add(id);
    return s;
  }
  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  // n questions from pool: unseen first; a set's questions stay together, in order.
  // Variety (core/variety.js; repetition audit fix 1): one per template and per
  // choice set (statement codes and Assertion-Reason: 2 in 10, 3 in 20), skills
  // spread, nothing from the last sets' templates; relaxed only when needed.
  // guest: a guest session stores nothing, the across-sets window included.
  function pick(C, pool, n, difficulty, series, guest) {
    const out = pickUnits(C, pool, n, difficulty, series);
    if (root.VARIETY && !guest) root.VARIETY.remember(out);
    return out;
  }
  function pickUnits(C, pool, n, difficulty, series) {
    const V = root.VARIETY;
    difficulty = FLOOR().floor(difficulty);
    pool = pool.filter(q => servable(C, q));
    const ctx = V ? V.newSet(n, pool) : null;
    const fits = (u, level) => !V || u.every(q => V.allows(ctx, q, level));
    const took = (u) => { if (V) for (const q of u) V.add(ctx, q); };
    const seen = seenSet(C);
    const groups = new Map();
    for (const q of pool) {
      const k = q._set || q._id;
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(q);
    }
    const units = shuffle([...groups.values()]).sort((a, b) => (a.some(q => seen.has(q._id)) ? 1 : 0) - (b.some(q => seen.has(q._id)) ? 1 : 0));
    const bucketOf = (u) => unitBucket(u.map(q => levelOf(C, q)));
    let want = null;
    if (difficulty === "auto") {
      const lv = root.skillLevels(pack)[series] || root.skillLevels(pack)[Object.keys(root.skillLevels(pack))[0]];
      const mix = FLOOR().floorMix((lv && lv.mix) || { medium: 0.75, hard: 0.25 });
      want = {};
      let left = n;
      for (const k of ["medium", "easy", "hard"]) { want[k] = Math.round(n * (mix[k] || 0)); }   // easy: 0 (the floor)
      const sum = want.easy + want.medium + want.hard;
      want.medium += left - sum;
    } else if (difficulty && difficulty !== "mixed") {
      const only = units.filter(u => bucketOf(u) === difficulty);
      if (only.length) return take(only, n, fits, took);
      // None at that difficulty: the other of medium and hard before anything else, so a medium
      // set falls back to hard, never to an easy past question (owner: medium up to hard, never easy).
      const other = units.filter(u => bucketOf(u) === (difficulty === "medium" ? "hard" : "medium"));
      if (other.length) return take(other, n, fits, took);
    }
    if (!want) return take(units, n, fits, took);
    const out = [], used = new Set();
    for (const level of [0, 1, 2, 3, 4]) {
      for (const k of ["easy", "medium", "hard"]) {
        let need = want[k] - out.filter(q => bucketOf([q]) === k).length;
        for (const u of units) {
          if (need <= 0 || used.has(u) || bucketOf(u) !== k || out.length + u.length > n + 1 || !fits(u, level)) continue;
          out.push(...u); used.add(u); took(u); need -= u.length;
        }
      }
    }
    for (const level of [0, 1, 2, 3, 4]) {
      for (const u of units) { if (out.length >= n) break; if (!used.has(u) && fits(u, level)) { out.push(...u); used.add(u); took(u); } }
    }
    return out.slice(0, n);
  }
  function take(units, n, fits, took) {
    const out = [], used = new Set();
    for (const level of [0, 1, 2, 3, 4]) {
      for (const u of units) {
        if (out.length >= n) break;
        if (used.has(u) || (out.length && out.length + u.length > n + 1)) continue;   // a set may run one over
        if (fits && !fits(u, level)) continue;
        out.push(...u); used.add(u); if (took) took(u);
      }
    }
    return out;
  }

  // ── Starting a set ──
  // No account on this page (account.js guest mode): no question is shown (sign up first),
  // except in the owner's preview (core/preview.js, window.EXAMSTDY_PREVIEW()).
  const inPreview = () => { try { return typeof root.EXAMSTDY_PREVIEW === "function" && root.EXAMSTDY_PREVIEW() === true; } catch (_) { return false; } };
  const signedOut = () => !!(root.SATPREP_GUEST || root.SATPREP_DEVICE_GUEST) && !inPreview();
  function start(spec) {
    // spec.pack: open another pack first.
    if (spec && spec.pack && (!pack || pack.id !== spec.pack)) pack = P().get(spec.pack);
    // Sign up first: a visitor without an account (or an old guest-trial spec) gets the sign-up card, never a question.
    if (signedOut() || (spec && spec.guest)) {
      if (pack) { root.WORKSPACE.openExam(pack.id); setTimeout(() => { const n = $("pfHomeNote"); if (n) { n.textContent = "Sign up or sign in to start practising."; n.hidden = false; } }, 0); }
      return Promise.resolve();
    }
    // Plans (P7, core/plans.js): with the free tier's limits on, a signed-in
    // set is checked as it starts (never in the middle): shortened to the
    // questions left today, or the upgrade card instead. Off (the demo, the
    // default): nothing here runs.
    if (spec && !spec.guest && !spec.planChecked && root.PLANS && root.PLANS.active()) {
      return root.PLANS.gatePractice(pack.id, spec.length).then(g => {
        if (!g.length) return;
        return start(Object.assign({}, spec, { planChecked: true, freeTier: g.count }, g.count ? { cap: g.length } : null));
      });
    }
    const C = ctx(pack);
    const s = Object.assign({ series: null, chapters: [], difficulty: "auto", length: practiceStore().length || 10 }, spec);
    // spec.cap: the most questions this session may show (the free tier's limit); none in preview mode.
    if (Number.isInteger(s.cap) && s.cap > 0 && !preview()) { s.length = Math.min(s.length, s.cap); if (s.ids) s.ids = s.ids.slice(0, s.cap); }
    const chapters = s.ids ? null : (s.chapters && s.chapters.length ? s.chapters : C.order.filter(c => !s.series || C.chapter[c].series === s.series));
    heldNote = null;
    const note = $("pfHomeNote"); if (note) { note.textContent = "Loading questions…"; note.hidden = false; }
    const load = s.ids
      ? C.store.locate(s.ids).then(where => {
        const chunks = [...new Set(where.filter(Boolean))];
        // How many of the IDs exist but are below the difficulty floor (for the message when none can be shown).
        return C.store.ensureChunks(chunks).then(list => {
          const byId = new Map();
          for (const d of list) for (const q of d.questions) byId.set(q._id, q);
          if (s.review) keepWeak(C, s.ids, byId);
          s.floored = s.ids.filter(id => { const q = byId.get(id); return !!q && !!q._levels && !!q._levels[C.id] && !servable(C, q); }).length;
          return (s.link ? loadLinked(C, chunks, s.link) : loadChapters(C, chunks)).then(all => s.ids.map(id => all.find(q => q._id === id)).filter(Boolean));
        });
      })
      : loadChapters(C, chapters).then(pool => {
        // A chosen chapter with fewer new questions than the set (repetition audit fix 7): the set says so.
        const seen = seenSet(C);
        const fresh = pool.filter(q => !seen.has(q._id)).length;
        s.usedUp = !!(s.chapters && s.chapters.length) && pool.length > 0 && fresh < Math.min(s.length, pool.length);
        s.usedUpAll = s.usedUp && fresh === 0;
        return pick(C, pool, s.length, s.difficulty, s.series, !!s.guest);
      });
    return Promise.all([load, root.EXAM_ROUTER.loadMath().catch(() => null)]).then(([questions]) => {
      // Weak spots that exist but are below the floor say so; retired ones get the usual line (tester, 2026-11-21).
      // A review task whose set loads empty is done: it could never be (tester B6, 2cd3938b: a task that stuck).
      if (!questions.length && s.review && s.task) markTaskDone(C, s.task);
      // A question link loadLinked refuses (a file that got past QLINK.accept): said, not a bare fallback (tester N1).
      // Held (holdNote), so the home's own redraw after noteLevels keeps it (as tester B1 for QLINK.open).
      if (!questions.length && s.link) { const t = root.QLINK && root.QLINK.REFUSED || "There are no questions for that choice."; holdNote(pack.id, t); backHome(t); return; }
      // Never calls them easy (owner copy rules; tester low 2 on 7aa18ac0); core/strings.js q.weakSetAside in Marathi.
      if (!questions.length && s.ids && s.floored) { backHome("These weak spots aren't part of practice any more, so they're set aside."); return; }
      if (!questions.length) { backHome("There are no questions for that choice."); return; }
      if (run) stopRun();   // a set already running ends first (its clock with it)
      // A plan task's line shows the count its set really served (taskLabel).
      if (s.task && !s.ids) noteServed(C, s.task, questions.length);
      run = {
        spec: s, pack: pack.id, questions, index: 0, started: Date.now(), strike: false,
        states: questions.map(q => newState(q)),
      };
      showQuiz();
      if (s.link && s.link.reveal) revealLink(s.link.choice);
    }).catch(err => {
      console.warn("Practice set didn't load: " + (err && err.stack || err));
      backHome("Those questions couldn't load. Check your connection and try again.");
    });
  }
  function newState(q) {
    const t = root.QTYPES.of(q);
    return { struck: t.newStruck(q), selected: null, response: "", hinted: false, answer: null, shownAt: 0, secs: 0 };
  }

  // ── The quiz screen ──
  function showQuiz() {
    installUi();
    // SAT's answer area may still hold a typed-answer box with the same ids.
    const satOptions = $("options");
    if (satOptions && $("quiz") && $("quiz").hidden) satOptions.innerHTML = "";
    root.showScreen("pfQuiz");
    // Study time counts toward the one daily goal across all exams (not for guests).
    if (!run.spec.guest) { run.studyAt = document.hidden ? 0 : Date.now(); run.studyTimer = setInterval(commitStudy, 5000); }
    quizTitle();
    const usedUp = $("pfQuizNote");
    if (usedUp) {
      // No "more are on the way" (owner copy rules, 2026-11-21); core/strings.js q.usedUp* in Marathi.
      usedUp.textContent = run.spec.usedUpAll ? "You've answered every question in this chapter, so this set repeats questions. Try another chapter for new ones."
        : run.spec.usedUp ? "This chapter has only a few questions you haven't seen, so some repeat. Try another chapter for new ones." : "";
      usedUp.hidden = !run.spec.usedUp;
    }
    $("pfQuizExam").textContent = "Back";
    $("pfBack").setAttribute("aria-label", "Back to " + examName() + " (Esc)");
    tick();
    if (run.timer) clearInterval(run.timer);
    run.timer = setInterval(tick, 1000);
    renderQuestion();
  }
  // The quiz title from the pack in the page's language (specLabel, as the results title), so a
  // language switch mid-set reads as a fresh set would (r15; before, "पेपर १ · Auto" after mr→en).
  function quizTitle() { $("pfQuizTitle").textContent = specLabel(ctx(pack), run.spec) || "Practice set"; }
  // core/i18n.js redraw with the quiz open: the title and the question's chapter line again; the
  // question itself, its answer and the timer are left as they are.
  function redrawQuiz() {
    if (!run || !pack) return false;
    quizTitle();
    const q = current(), ch = q && ctx(pack).chapter[chapterOf(q)];
    if (q) $("pfQMeta").textContent = (ch ? ch.name : "") + (q._set ? " · question set" : "");
    // The question itself in the new language (a pack with languages.bilingualToggle, core/qtypes.js):
    // drawn again from its state, so the pick, crossed-out options, hint and checked answer stay,
    // and its time keeps running (shownAt kept); a typed box mid-entry is left as it is.
    if (q && run.states[run.index]) {
      const st = run.states[run.index], t = root.QTYPES.of(q), at = st.shownAt;
      const y = window.scrollY, focused = document.activeElement;
      if (!t.typed || st.answer) renderQuestion();
      else $("pfQText").innerHTML = root.QTYPES.stemHtml(q);
      st.shownAt = at;
      window.scrollTo({ top: y });
      if (focused && document.contains(focused)) focused.focus({ preventScroll: true });
    }
    return true;
  }
  function tick() {
    if (!run) return;
    const s = Math.floor((Date.now() - run.started) / 1000);
    $("pfTimer").textContent = "⏱️ " + Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }

  function current() { return run && run.questions[run.index]; }
  function renderQuestion() {
    const q = current(), st = run.states[run.index], t = root.QTYPES.of(q);
    st.shownAt = Date.now();
    $("pfProgressText").textContent = "Question " + (run.index + 1) + " of " + run.questions.length;
    $("pfProgressFill").style.width = Math.round(100 * run.states.filter(s => s.answer).length / run.questions.length) + "%";
    const ch = ctx(pack).chapter[chapterOf(q)];
    $("pfQMeta").textContent = (ch ? ch.name : "") + (q._set ? " · question set" : "");
    const stim = $("pfStimulus");
    // Its screen-reader name in the page's language: the box is content, which core/i18n.js skips (tester B5).
    stim.setAttribute("aria-label", root.QTYPES.say(q, "common.passage", "Shared passage"));
    if (q.passage) { stim.innerHTML = root.QTYPES.get("set").stimulusHtml(q); stim.hidden = false; }
    else { stim.innerHTML = ""; stim.hidden = true; }
    $("pfQuizBody").classList.toggle("has-stimulus", !!q.passage);
    $("pfQText").innerHTML = root.QTYPES.stemHtml(q);
    const box = $("pfOptions");
    box.className = "options pf-options" + (run.strike ? " strike-mode" : "");
    t.render(box, q, st);
    $("pfStrike").hidden = !t.strikeable;
    $("pfStrike").setAttribute("aria-pressed", run.strike ? "true" : "false");
    const hint = q.hint || "";
    $("pfHintBtn").hidden = !hint;
    $("pfHintBox").hidden = !st.hinted;
    $("pfHintBox").innerHTML = st.hinted ? "<b>Hint.</b> " + root.QTYPES.bothHtml(q, "hint") : "";
    $("pfHintBtn").setAttribute("aria-expanded", st.hinted ? "true" : "false");
    $("pfFeedback").hidden = true;
    if (st.answer) showAnswered(q, st);
    else { $("pfSubmit").hidden = false; $("pfNext").hidden = true; }
    sync();
    const card = $("pfQCard");
    if (card) card.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }
  function sync() {
    const q = current(), st = run.states[run.index];
    const ok = root.QTYPES.of(q).sync($("pfOptions"), q, st, { answered: !!st.answer, selected: st.answer ? null : st.selected });
    $("pfSubmit").disabled = !ok || !!st.answer;
  }

  // QTYPES' answer-area handlers (script.js sets SAT's): while #pfQuiz shows,
  // they come here; otherwise they go to SAT's exactly as before.
  let uiInstalled = false;
  function installUi() {
    if (uiInstalled) return;
    const UI = root.QTYPES.ui({});
    const sat = { select: UI.select, strike: UI.strike, input: UI.input, enter: UI.enter };
    const mine = () => { const s = $("pfQuiz"); return !!(s && !s.hidden && run); };
    root.QTYPES.ui({
      select: (i) => (mine() ? select(i) : sat.select && sat.select(i)),
      strike: (i) => (mine() ? strike(i) : sat.strike && sat.strike(i)),
      input: (el) => (mine() ? input(el) : sat.input && sat.input(el)),
      enter: () => (mine() ? enter() : sat.enter && sat.enter()),
    });
    uiInstalled = true;
  }
  function select(i) {
    const q = current(), st = run.states[run.index], t = root.QTYPES.of(q);
    if (st.answer) return;
    if (t.choose) t.choose(st, i, q);
    else {
      if (st.struck[i]) st.struck[i] = false;
      st.selected = i;
    }
    sync();
  }
  function strike(i) {
    const q = current(), st = run.states[run.index], t = root.QTYPES.of(q);
    if (st.answer || !t.strikeable) return;
    st.struck[i] = !st.struck[i];
    if (st.struck[i] && st.selected === i) st.selected = null;
    sync();
  }
  function input(el) {
    const q = current(), st = run.states[run.index];
    if (st.answer) return;
    root.QTYPES.of(q).input(el, st);
    sync();
  }
  function enter() {
    if (!$("pfSubmit").hidden) submit();
    else if (!$("pfNext").hidden) next();
  }
  function showHint() {
    const q = current(), st = run.states[run.index];
    if (!q.hint || st.answer) return;
    st.hinted = true;
    $("pfHintBox").innerHTML = "<b>Hint.</b> " + root.QTYPES.bothHtml(q, "hint");
    $("pfHintBox").hidden = false;
    $("pfHintBtn").setAttribute("aria-expanded", "true");
  }

  function submit() {
    const q = current(), st = run.states[run.index], t = root.QTYPES.of(q);
    if (st.answer) return;
    const resp = t.response(st, st.selected, q);
    if (!resp) return;
    if (st.hinted) resp.hinted = true;
    const C = ctx(pack);
    const res = root.QTYPES.result(q, resp);
    const m = root.SCORING.marks(res, schemeFor(C, q));
    st.secs = Math.round((Date.now() - st.shownAt) / 1000);
    st.answer = { picked: resp.picked, response: resp.response, isCorrect: res.correct, partial: res.partial, hinted: !!resp.hinted,
      marks: m.marks, kind: m.kind, max: root.SCORING.maxMarks(schemeFor(C, q)) };
    // The visit counts (track.js): the tab's first answered question.
    if (root.TRACK) root.TRACK.once("first_question", { exam: pack.id });
    // The free tier's count (core/plans.js, P7): only for a set it capped.
    if (run.spec.freeTier && root.PLANS) root.PLANS.notePractice(pack.id);
    showAnswered(q, st);
    $("pfProgressFill").style.width = Math.round(100 * run.states.filter(s => s.answer).length / run.questions.length) + "%";
    sync();
  }

  function marksText(n) {
    const r = Math.round(n * 100) / 100;
    return (r > 0 ? "+" : r < 0 ? "−" : "") + Math.abs(r);
  }
  function showAnswered(q, st) {
    const C = ctx(pack), t = root.QTYPES.of(q), a = st.answer;
    t.markAnswered($("pfOptions"), q, a);
    const fb = $("pfFeedback");
    fb.hidden = false;
    fb.classList.remove("correct", "wrong", "revealed");
    fb.classList.add(a.revealed ? "revealed" : a.isCorrect ? "correct" : "wrong");
    $("pfFeedbackIcon").textContent = a.revealed ? "i" : a.isCorrect ? "✓" : a.kind === "partial" ? "½" : "✕";
    // A question link's question revealed without an answer (revealLink): the key, no verdict, no marks.
    const title = a.revealed ? "The answer" : a.isCorrect ? "Correct!" : a.kind === "partial" ? "Partly right." : "Not quite.";
    const marks = C.unscored || a.revealed ? "" : `<span class="pf-marks pf-marks-${a.kind}">${marksText(a.marks)} mark${Math.abs(a.marks) === 1 ? "" : "s"}</span>`;
    $("pfFeedbackTitle").innerHTML = esc(title) + marks + (a.hinted ? `<span class="pf-tag">With hint: counts as not yet mastered</span>` : "");
    const parts = t.feedback(q, a.picked !== null && a.picked !== undefined ? a.picked : a.response, chapterOf(q));
    $("pfFeedbackExpl").innerHTML = parts.lead + `<div class="feedback-explanation">${root.QTYPES.bothHtml(q, "explanation")}</div>` + parts.notes + reportHtml(q);
    $("pfSubmit").hidden = true;
    $("pfHintBtn").hidden = true;
    $("pfNext").hidden = false;
    $("pfNext").textContent = run.spec.link ? run.spec.link.more + " →" : run.index + 1 >= run.questions.length ? "See results →" : "Next →";
  }

  // ── A question link's question (spec.link, core/qlink.js) ──
  // Revealed as it opens: their choice submitted as the answer (marked as
  // any answer is), or with no choice the key and explanation alone.
  function revealLink(choice) {
    if (!run || !run.spec.link) return;
    const q = current(), st = run.states[run.index], t = root.QTYPES.of(q);
    if (Number.isInteger(choice) && choice >= 0 && choice < t.choices(q)) { select(choice); submit(); return; }
    const C = ctx(pack);
    st.answer = { picked: null, response: null, isCorrect: false, partial: null, hinted: false, marks: 0, kind: "revealed", max: root.SCORING.maxMarks(schemeFor(C, q)), revealed: true };
    showAnswered(q, st);
    sync();
  }
  // Its button, and Back: the answer is recorded like a set's (the daily goal,
  // seen and weak spots, the chapter's record; not the chart or the level),
  // then the exam's workspace, at its past-paper card with more.
  function endLink(more, to) {
    const r = run, C = ctx(pack);
    const answered = r.questions.map((q, i) => ({ q, st: r.states[i], ch: C.chapter[chapterOf(q)] })).filter(x => x.st.answer && !x.st.answer.revealed);
    if (answered.length) {
      const day = today();
      recordDaily(answered);
      recordBanks(answered, day);
      recordRest(C, answered, r.spec, answered, day);
    }
    stopRun();
    if (to === "home") { toHome(); return; }
    backHome();
    if (more) setTimeout(() => {
      const card = $("pyqHome");
      if (!card) return;
      card.scrollIntoView({ block: "start", behavior: root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      const h = $("pyqTitle");
      if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
    }, 0);
  }

  function next() {
    if (!run) return;
    if (run.spec.link) { endLink(true); return; }
    if (run.index + 1 >= run.questions.length) { finish(); return; }
    run.index++;
    renderQuestion();
    $("pfSubmit").focus({ preventScroll: true });
  }

  // Back, Esc and the practice bar's Dashboard go to the exam's workspace; the
  // bar's logo (to "home") to the home page, the exam picker. Either way a set
  // with answers asks first, and a question link records its answer (endLink).
  function leave(to) {
    if (!run) return to === "home" ? toHome() : backHome();
    if (run.spec.link) { endLink(false, to); return; }
    const answered = run.states.filter(s => s.answer).length;
    // A confirm box isn't in the page, so the translator never sees it: ask I18N (tester L2 of a7e0ad68).
    const done = answered >= run.questions.length;
    const ask = root.I18N && typeof root.I18N.t === "function" ? root.I18N.t(done ? "q.leaveDone" : "q.leave")
      : done ? "Leave without seeing your results? This set won't be recorded." : "Leave this set and go back? It won't be recorded.";
    if (answered && !window.confirm(ask)) return;
    stopRun();
    if (to === "home") toHome(); else backHome();
  }
  function stopRun() {
    if (run && run.timer) clearInterval(run.timer);
    commitStudy();
    if (run && run.studyTimer) clearInterval(run.studyTimer);
    run = null;
  }

  // ── The one daily goal, streak and study time across all exams ──
  // (coordinator decision on the E2.5 tester's bug 1; core/storage-keys.js
  // keeps daily and study-time platform-wide). A platform set writes only those
  // two counts (questions answered and right per day, seconds per day): never
  // SAT's stats, activity or badges, so no SAT badge or milestone fires for an
  // exam that isn't SAT, and SAT's "first set" and question-count badges stay
  // SAT's. Its own toast says the goal and streak count every exam.
  function commitStudy() {
    if (!run || !run.studyAt || run.spec.guest) return;
    const secs = Math.floor((Date.now() - run.studyAt) / 1000);
    if (secs <= 0) return;
    run.studyAt += secs * 1000;
    addStudySeconds(secs);
  }
  // Seconds of study today, toward the one daily goal (also core/mock.js's clock).
  function addStudySeconds(secs) {
    if (!(secs > 0)) return;
    const data = root.loadStudyData();
    const day = today();
    data[day] = (data[day] || 0) + secs;
    root.saveStudyData(data);
    goalCheck();
  }
  // The study clock runs only while a set is on screen in a visible tab, as
  // SAT's does (script.js: visibilitychange ends studying, coming back to the
  // quiz resumes it; beforeunload commits). A hidden tab is credited nothing
  // (studyAt 0 = paused), and a set whose screen is hidden by any route (Back,
  // a pack or exam switch, the picker, results) ends: its run and clock stop.
  function pauseStudy() { commitStudy(); if (run) run.studyAt = 0; }
  function resumeStudy() {
    const q = $("pfQuiz");
    if (run && !run.spec.guest && !run.studyAt && q && !q.hidden && !document.hidden) run.studyAt = Date.now();
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) pauseStudy(); else resumeStudy(); });
  root.addEventListener("beforeunload", () => commitStudy());
  // Browser Back/Forward during a set leaves it. Another exam's path has already
  // been opened by core/workspace.js (its listener runs first, and the watcher
  // below stops the run); the same exam's goes back to its workspace.
  root.addEventListener("popstate", () => {
    if (!run) return;
    stopRun();
    const q = $("pfQuiz");
    if (q && !q.hidden && pack) backHome();
  });
  (function watchQuiz() {
    const q = $("pfQuiz");
    if (!q || typeof MutationObserver !== "function") return;
    new MutationObserver(() => { if (q.hidden && run) stopRun(); }).observe(q, { attributes: true, attributeFilter: ["hidden"] });
  })();
  function recordDaily(answered) {
    if (!answered.length) return;
    const daily = root.loadDaily();
    const day = today();
    const rec = daily[day] || (daily[day] = { q: 0, c: 0 });
    rec.q += answered.length;
    rec.c += answered.filter(x => mastered(x.st.answer)).length;
    root.saveDaily(daily);
    goalCheck();
  }
  function goalCheck() {
    const daily = root.loadDaily();
    const day = today();
    const rec = daily[day] || { q: 0, c: 0 };
    if (rec.met || !root.COACH.goalProgress(root.loadGoal(), rec, root.todayStudySeconds()).met) return;
    rec.met = true;
    daily[day] = rec;
    root.saveDaily(daily);
    const info = root.streakNow();
    if (root.celebrate) root.celebrate("🔥", "Daily goal met!", (info.current > 1 ? "That's a " + info.current + "-day streak" : "Your streak has started") + ", across all your exams.");
  }
  // "Today across all your exams: 12 of 20 questions · 🔥 3-day streak"
  function todayAcrossHtml() {
    const goal = root.loadGoal();
    const prog = root.COACH.goalProgress(goal, root.loadDaily()[today()], root.todayStudySeconds());
    const info = root.streakNow();
    const unit = goal.type === "minutes" ? "minutes" : "questions";
    return `Today across all your exams: <b>${prog.done}</b> of ${prog.target} ${unit}${prog.met ? " ✓" : ""} · 🔥 ` +
      (info.current > 0 ? info.current + "-day streak" : "No streak yet");
  }
  // The home page (the exam picker) in place: a visit of / would reopen the active exam.
  function toHome() { root.WORKSPACE.showPicker(); }
  function backHome(note) {
    root.WORKSPACE.openExam(pack.id);
    if (note) setTimeout(() => { const n = $("pfHomeNote"); if (n) { n.textContent = note; n.hidden = false; } }, 0);
  }
  function examName() { return T(pack.json.names).replace(/[®™]/g, ""); }

  // ── Results and recording ──
  function finish() {
    const C = ctx(pack), r = run;
    clearInterval(r.timer);
    const secs = Math.round((Date.now() - r.started) / 1000);
    const items = r.questions.map((q, i) => ({ q, st: r.states[i], ch: C.chapter[chapterOf(q)] }));
    // A guest session (E1.9, "try 10 questions before sign-up") records nothing.
    const estimates = r.spec.guest ? {} : record(C, items, r.spec);
    if (root.TRACK) root.TRACK.event("set_completed", { exam: pack.id, value: items.filter(x => x.st && x.st.answer).length });
    last = { spec: r.spec, items, secs, estimates };
    stopRun();
    renderResults(C, last);
    renderGuestPrompt();
    root.showScreen("pfResults");
    const h = $("pfResultsTitle");
    if (h) h.focus({ preventScroll: true });
  }

  const mastered = (a) => !!(a && a.isCorrect && !a.hinted);

  function record(C, items, spec) {
    const day = today();
    const answered = items.filter(x => x.st.answer);
    // The daily goal across all exams (recordDaily: answered and right; a
    // hinted answer isn't counted right). Nothing of SAT's stats or badges.
    // Answers brought in from a guest session (importGuest) don't count toward
    // the goal or streak.
    if (!spec.imported) recordDaily(answered);
    recordBanks(answered, day);
    // Per-chapter record (plan) and set options.
    recordRest(C, items, spec, answered, day);
    return recordChart(C, answered, spec, day);
  }
  // Seen and weak spots, per bank: every answered question is seen; one not
  // mastered goes to the weak spots, a mastered one moves a step along them.
  function recordBanks(answered, day) {
    const byBank = {};
    for (const x of answered) (byBank[x.q._bank] = byBank[x.q._bank] || []).push(x);
    for (const [bank, list] of Object.entries(byBank)) {
      const seenKey = keyOf("seen", bank);
      const seen = readJson(seenKey, []).filter(id => typeof id === "string");
      const ids = new Set(list.map(x => x.q._id));
      writeJson(seenKey, seen.filter(id => !ids.has(id)).concat([...ids]).slice(-SEEN_CAP));
      const mk = keyOf("mistakes", bank);
      const m = readObj(mk);
      for (const x of list) {
        const id = x.q._id, e = m[id];
        // lv: the question's level in each pack (a bank is shared by packs), so due counts can leave out those below the floor.
        const lv = x.q._levels && typeof x.q._levels === "object" ? { ...x.q._levels } : (e && e.lv) || null;
        if (!mastered(x.st.answer)) m[id] = Object.assign({ t: chapterOf(x.q), s: 0, d: addDays(day, REVIEW_STEPS[0]) }, lv ? { lv } : null);
        else if (e) {
          const s = (Number.isInteger(e.s) ? e.s : 0) + 1;
          if (s >= REVIEW_STEPS.length) delete m[id];
          else m[id] = Object.assign({ t: e.t, s, d: addDays(day, REVIEW_STEPS[s]) }, lv ? { lv } : null);
        }
      }
      writeJson(mk, m);
    }
  }
  function recordRest(C, items, spec, answered, day) {
    const pr = practiceStore();
    pr.chapters = pr.chapters && typeof pr.chapters === "object" ? pr.chapters : {};
    for (const x of answered) {
      const c = pr.chapters[chapterOf(x.q)] || { n: 0, c: 0, r: "" };
      c.n++; if (mastered(x.st.answer)) c.c++;
      c.r = (String(c.r || "") + (mastered(x.st.answer) ? "1" : "0")).slice(-20);
      pr.chapters[chapterOf(x.q)] = c;
    }
    if (!spec.review && !spec.imported && !spec.link) pr.length = spec.length;
    writeJson(keyOf("practice", C.id), pr);
  }
  // Chart and levels, per series.
  function recordChart(C, answered, spec, day) {
    const bySeries = {};
    for (const x of answered) {
      if (!x.ch || !x.ch.series) continue;
      (bySeries[x.ch.series] = bySeries[x.ch.series] || []).push(Object.assign(itemParams(C, x.q), { u: mastered(x.st.answer) ? 1 : 0 }));
    }
    const scores = root.loadScores(pack);
    if (!scores[day]) scores[day] = root.emptyScoreDay(pack);
    const keys = C.series.map(s => s.key);
    const levelKey = keyOf("level", C.id);
    const levels = readObj(levelKey);
    const prior = root.levelPrior(pack), stage = root.packStage(pack);
    let levelsChanged = false;
    const est = {};
    for (const key of keys) {
      const list = bySeries[key];
      if (!list || !list.length) continue;
      const pe = C.model.practiceEstimate(list);
      const f = seriesFraction(C, key, pe.theta);
      if (!scores[day].irt) scores[day].irt = Object.fromEntries(keys.map(k => [k, []]));
      scores[day].irt[key].push(Math.round(f * 10000) / 10000);
      est[key] = f;
      if (!spec.review && list.length >= root.COACH.LEVEL_RULES.minAnswers) {
        const res = root.COACH.recordLevelSet(levels[key], stage, { n: list.length, c: list.filter(x => x.u).length, th: pe.theta }, day, prior);
        levels[key] = res.rec;
        levelsChanged = true;
        if (res.moved && root.celebrate && !spec.imported) {
          const name = (C.series.find(s => s.key === key) || {}).label || key;
          const to = root.COACH.LEVELS[root.COACH.levelIndex(res.to)].label;
          root.celebrate(res.moved === "up" ? "📈" : "🧭", name + " level: " + to, res.moved === "up" ? "Your recent sets were strong, so Auto sets now include more harder questions." : "Auto sets have more medium questions for now, so you can build back up.");
        }
      }
    }
    root.saveScores(scores, pack);
    if (levelsChanged) writeJson(levelKey, levels);
    if (spec.task) markTaskDone(C, spec.task);
    return est;
  }

  // A series' chart value (0–1 of the pack's chart scale) at ability θ.
  function seriesFraction(C, key, theta) {
    if (C.unscored) return C.model.scaleFraction(theta);
    const subjects = (pack.model.sections.find(s => s.id === key) || { subjects: [key] }).subjects;
    const secs = C.sections.filter(s => (subjects.includes(s.subject) || s.subject === key) && !(s.qtype || []).every(x => x === "written"));
    const items = [];
    let max = 0;
    for (const s of secs) {
      const sch = (C.json.marking || {})[s.marking] || { correct: 1 };
      const full = root.SCORING.maxMarks(sch);
      const wrong = typeof sch.wrong === "number" ? sch.wrong : typeof sch.otherwise === "number" ? sch.otherwise : typeof sch.anyWrong === "number" ? sch.anyWrong : 0;
      const qt = (s.qtype || ["mcq-single"]).find(x => x !== "set") || "numeric";
      const c = root.SCORING.guessFloor(qt === "set" ? "numeric" : qt, s.options || 4, (C.priors.cByQtype || {})[qt]);
      const n = F(s.count) || 0;
      for (let i = 0; i < n; i++) items.push({ a: 1, b: 0, c, marking: { correct: full, wrong, blank: 0 } });
      max += n * full;
    }
    if (!items.length || !(max > 0)) return C.model.scaleFraction(theta);
    const em = root.SCORING.expectedMarks(theta, items).marks;
    const cs = (C.json.dashboard || {}).chartScale || {};
    const f = cs.unit === "percent" || !(Number.isFinite(cs.min) && Number.isFinite(cs.max)) ? em / max : (em - cs.min) / (cs.max - cs.min);
    return Math.max(0, Math.min(1, f));
  }

  // A set's title from the pack in the page's language where its spec says what it was made of
  // (spec.name: series or chapter, and the English tail the translator matches, "Auto" or a level),
  // so a language switch on its results reads as a fresh set would (r14 F2: "पेपर १ · Auto · results"
  // after mr→en). Else the label the set started with.
  function specLabel(C, spec) {
    const n = spec && spec.name;
    if (!n) return spec && spec.label;
    const base = n.chapter ? (C.chapter[n.chapter] || {}).name : (C.series.find(s => s.key === n.series) || {}).label;
    return base && n.tail ? base + " · " + n.tail : spec.label;
  }
  function renderResults(C, R) {
    const answered = R.items.filter(x => x.st.answer);
    const right = answered.filter(x => x.st.answer.isCorrect).length;
    const total = R.items.length;
    const marks = answered.reduce((a, x) => a + x.st.answer.marks, 0);
    const max = R.items.reduce((a, x) => a + root.SCORING.maxMarks(schemeFor(C, x.q)), 0);
    const hinted = answered.filter(x => x.st.answer.hinted).length;
    const partial = answered.filter(x => x.st.answer.kind === "partial").length;
    $("pfResultsTitle").textContent = (specLabel(C, R.spec) || "Practice set") + " · results";
    const tiles = [];
    const tile = (label, value, id) => tiles.push(`<div class="eh-tile"${id ? ` id="${id}"` : ""}><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`);
    if (C.unscored) tile("Raw score", right + " of " + total, "pfResMarks");
    else tile("Marks", marksText(marks) + " of " + Math.round(max * 100) / 100, "pfResMarks");
    tile("Accuracy", (total ? Math.round(100 * right / total) : 0) + "%", "pfResAcc");
    tile("Time", Math.floor(R.secs / 60) + ":" + String(R.secs % 60).padStart(2, "0"), "pfResTime");
    tile("Right", right + (partial ? " (+" + partial + " partly)" : ""));
    if (hinted) tile("With hint", hinted);
    $("pfResTiles").innerHTML = tiles.join("");
    const notes = [];
    if (C.unscored) notes.push("Practice for the GRE® General Test is unscored here: your raw score is the number right, with nothing taken off for a wrong answer.");
    else notes.push("Marks follow the exam's marking scheme for each question's section" + (C.sections.some(s => (C.json.marking || {})[s.marking] && (((C.json.marking || {})[s.marking].wrong || 0) < 0 || ((C.json.marking || {})[s.marking].otherwise || 0) < 0)) ? ", including negative marks for wrong answers" : "") + ".");
    if (hinted) notes.push("Answers given after a hint keep their marks here but count as not yet mastered: they come back in your weak spots and don't raise your level.");
    $("pfResNote").textContent = notes.join(" ");
    // What the chart got from this set, per series, on its scale.
    const cs = (C.json.dashboard || {}).chartScale || { min: 0, max: 100 };
    const unit = cs.unit === "percent" ? "%" : cs.unit === "marks" ? " marks" : "";
    const est = Object.entries(R.estimates || {}).map(([k, f]) => {
      const name = (C.series.find(s => s.key === k) || {}).label || k;
      return name + " about " + Math.round(cs.min + f * (cs.max - cs.min)) + unit;
    });
    $("pfResEstimate").textContent = est.length ? "Added to your progress chart: " + est.join(", ") + ". " + estimateCaveat(C) : "";
    $("pfResEstimate").hidden = !est.length;
    // Accuracy by subject and by chapter.
    const groups = (keyFn, nameFn) => {
      const g = new Map();
      for (const x of R.items) {
        const k = keyFn(x);
        if (!g.has(k)) g.set(k, { name: nameFn(x), n: 0, right: 0, marks: 0 });
        const e = g.get(k);
        e.n++;
        if (x.st.answer && x.st.answer.isCorrect) e.right++;
        if (x.st.answer) e.marks += x.st.answer.marks;
      }
      return [...g.values()];
    };
    const row = (e) => `<tr><th scope="row">${esc(e.name)}</th><td>${e.right} / ${e.n}</td><td>${Math.round(100 * e.right / e.n)}%</td>${C.unscored ? "" : `<td>${marksText(e.marks)}</td>`}</tr>`;
    const head = (first) => `<thead><tr><th scope="col">${first}</th><th scope="col">Right</th><th scope="col">Accuracy</th>${C.unscored ? "" : '<th scope="col">Marks</th>'}</tr></thead>`;
    const bySubject = groups(x => x.ch ? x.ch.series : "", x => (x.ch && (C.series.find(s => s.key === x.ch.series) || {}).label) || "Other");
    const byChapter = groups(x => chapterOf(x.q), x => (x.ch && x.ch.name) || chapterOf(x.q));
    $("pfResBreak").innerHTML =
      `<div class="eh-table-wrap"><table class="eh-table pf-table" id="pfResSubjects"><caption>By subject</caption>${head("Subject")}<tbody>${bySubject.map(row).join("")}</tbody></table></div>` +
      `<div class="eh-table-wrap"><table class="eh-table pf-table" id="pfResChapters"><caption>By chapter</caption>${head("Chapter")}<tbody>${byChapter.map(row).join("")}</tbody></table></div>`;
    // Review list.
    $("pfReview").innerHTML = R.items.map((x, i) => reviewItem(C, x, i)).join("");
  }
  // A language switch with the results open (core/i18n.js redraw, r13): drawn again as a fresh
  // render in the new language would be. The review's tags and partial-marks lines are written in
  // the page language (core/qtypes.js say) inside content the translator skips, so it can't switch
  // them; chapter names come from the pack in the new language too. Open answers stay open.
  function redrawResults() {
    if (!last || !pack) return false;
    const C = ctx(pack);
    last = Object.assign({}, last, { items: last.items.map(x => Object.assign({}, x, { ch: C.chapter[chapterOf(x.q)] })) });
    keepOpen($("pfReview"), () => renderResults(C, last));
    return true;
  }
  // draw() replaces list's review items: the ones open before are opened again (same order), and
  // the item in view stays where it was on screen (core/mock.js uses it too). core/i18n.js
  // translates the new items after draw (its observer, a microtask later), which changes the
  // heights above, so the place is set again once that has run, and before the next paint (r13 B2).
  function keepOpen(list, draw) {
    const items = list ? [...list.querySelectorAll("details")] : [];
    const open = items.map(d => d.open);
    const y = root.scrollY, vh = root.innerHeight || 0;
    // The anchor: the first item starting inside the viewport, else the first one showing at all.
    let at = items.findIndex(d => { const r = d.getBoundingClientRect(); return r.top >= 0 && r.top < vh; });
    if (at < 0) at = items.findIndex(d => { const r = d.getBoundingClientRect(); return r.bottom > 0 && r.top < vh; });
    const top = at >= 0 ? items[at].getBoundingClientRect().top : 0;
    draw();
    const now = list ? [...list.querySelectorAll("details")] : [];
    now.forEach((d, i) => { if (open[i]) d.open = true; });
    const place = () => {
      if (typeof root.scrollTo !== "function") return;
      const d = at >= 0 && now[at] && now[at].isConnected ? now[at] : null;
      if (d) root.scrollBy(0, d.getBoundingClientRect().top - top);
      else root.scrollTo(root.scrollX, y);
    };
    place();
    Promise.resolve().then(place);
    if (typeof root.requestAnimationFrame === "function") root.requestAnimationFrame(place);
  }

  function reviewItem(C, x, i) {
    const q = x.q, a = x.st.answer, t = root.QTYPES.of(q);
    const status = !a ? "Not answered" : a.isCorrect ? "Correct" : a.kind === "partial" ? "Partly right" : "Wrong";
    const cls = !a ? "skipped" : a.isCorrect ? "correct" : a.kind === "partial" ? "partial" : "wrong";
    const rec = Object.assign({}, q, root.QTYPES.recordExtra(q) || {}, a ? { picked: a.picked, response: a.response, isCorrect: a.isCorrect } : { picked: null, response: null, isCorrect: false });
    const yours = a ? t.yourAnswer(rec) : "";
    const rightAns = t.rightAnswer(rec);
    return `<li class="pf-review-item pf-${cls}"><details><summary><span class="pf-review-num">${i + 1}</span>` +
      `<span class="pf-review-status">${esc(status)}${a && a.hinted ? " · with hint" : ""}</span>` +
      `<span class="pf-review-chapter">${esc(x.ch ? x.ch.name : "")}</span>` +
      (C.unscored || !a ? "" : `<span class="pf-review-marks">${marksText(a.marks)}</span>`) + `</summary>` +
      `<div class="detail-body">` + (q.passage ? `<div class="passage pf-passage">${root.QTYPES.get("set").stimulusHtml(q)}</div>` : "") +
      `<p class="question-text">${root.QTYPES.stemHtml(q)}</p>` +
      `<div class="detail-options">${t.reviewOptionsHtml(rec, !a, yours == null ? "" : String(yours), rightAns == null ? "" : String(rightAns))}</div>` +
      `<div class="feedback-explanation"><b>Explanation.</b> ${root.QTYPES.bothHtml(q, "explanation")}</div>` + (root.PYQ ? root.PYQ.disputeHtml(q) : "") + reportHtml(q) + `</div></details></li>`;
  }
  // "Report a problem" (core/report.js, P8): the question's ID and revision, and this pack.
  function reportHtml(q) { return root.REPORT && pack ? root.REPORT.linkHtml({ id: q._id, rev: q._rev, pack: pack.id }) : ""; }

  // What every estimate this runner shows must say (compliance F5, E2.5; ruling 2026-12-10,
  // 2cd3938b): it is a practice estimate, not a predicted score; for GRE also that it isn't ETS's.
  const ROUGH = "Practice estimate, not a predicted score.";
  function estimateCaveat(C) { return ROUGH + (C && C.unscored ? " This isn't an ETS score." : ""); }

  // ── Plan, levels and the practice tiles (#ehPractice) ──
  function practiceStore() { return readObj(keyOf("practice", pack.id)); }
  function addDays(day, n) {
    const d = new Date(day + "T12:00:00");
    d.setDate(d.getDate() + n);
    return root.localDateString(d);
  }
  // Levels of weak spots noted on this device (noteLevels): device only, never
  // synced, question IDs and their level per pack; shared with script.js
  // (WEAK_LEVELS_KEY), kept apart from the weak spots so opening an exam
  // rewrites no saved progress.
  const WEAK_LEVELS_KEY = "satprep:weak-levels";
  const levelsOf = (id, e) => (e && e.lv && typeof e.lv === "object" ? e.lv : (() => { const v = readObj(WEAK_LEVELS_KEY)[id]; return v && typeof v === "object" ? v : null; })());
  // A saved weak spot this pack can't serve, by its levels (lv on a miss saved
  // since the floor, or noted on this device): below the floor here, or not
  // one of this pack's questions at all (a shared bank's question with no level here).
  const entryFloored = (C, id, e) => { const lv = levelsOf(id, e); return !!lv && (typeof lv[C.id] !== "string" || !FLOOR().servable(lv[C.id])); };
  // Due weak spots' questions as loaded (noteLevels, a review set), by pack and ID, null for one
  // that's gone: page memory only. A weak spot practice would refuse (the other medium's past
  // question, toughness 1, a disputed key, retired) isn't due (tester B6, 2cd3938b: "Review 3"
  // that served none and never checked off). The saved weak spots stay as they are, so switching
  // back to that medium brings them back (PYQ.inPractice reads the medium each time).
  const weakQs = {};
  function keepWeak(C, ids, byId) {
    const m = weakQs[C.id] = weakQs[C.id] || {};
    for (const id of ids) m[id] = byId.get(id) || null;
  }
  const entryRefused = (C, id) => { const m = weakQs[C.id]; return !!m && id in m && !practiceTakes(C, m[id]); };
  function dueIds(C) {
    const out = [];
    const t = today();
    for (const b of C.banks) {
      const m = readObj(keyOf("mistakes", b));
      for (const [id, e] of Object.entries(m)) if (e && C.chapter[e.t] && typeof e.d === "string" && e.d <= t && !entryFloored(C, id, e) && !entryRefused(C, id)) out.push(id);
    }
    return out;
  }
  // The due weak spots' chapters load quietly, once per pack, medium and page: each question is
  // kept (keepWeak) and one saved before the difficulty floor (no lv) gets its levels, so the due
  // count and the plan's review leave out what practice won't serve from then on (tester,
  // 2026-11-21: an easy-only review task that never checked off; B6 above). Resolves to whether
  // the due count or any levels changed; a second call waits for the first.
  const levelsAsked = {};
  // Whether the due weak spots' questions are known (noteLevels has finished, or failed and left the
  // count as it was): until then the home holds back a review task (renderHome, tester I2, e85d2c76).
  const levelsKnown = {};
  const weakKey = (C) => C.id + "|" + (C.variant || "");
  const weakKnown = (C) => !!levelsKnown[weakKey(C)];
  function noteLevels(C) {
    const key = weakKey(C);
    if (levelsAsked[key]) return levelsAsked[key].then(() => false);
    const t = today(), want = new Map();
    for (const b of C.banks) {
      const m = readObj(keyOf("mistakes", b));
      for (const [id, e] of Object.entries(m)) if (e && C.chapter[e.t] && typeof e.d === "string" && e.d <= t) want.set(id, e);
    }
    if (!want.size) { levelsKnown[key] = true; return (levelsAsked[key] = Promise.resolve(false)); }
    const before = dueIds(C).length, ids = [...want.keys()];
    return (levelsAsked[key] = C.store.locate(ids).then(where => C.store.ensureChunks([...new Set(where.filter(Boolean))])).then(list => {
      const byId = new Map();
      for (const d of list) for (const q of d.questions) byId.set(q._id, q);
      keepWeak(C, ids, byId);
      const lv = readObj(WEAK_LEVELS_KEY);
      let changed = false;
      for (const [id, e] of want) { const q = byId.get(id); if (q && q._levels && !levelsOf(id, e) && !lv[id]) { lv[id] = { ...q._levels }; changed = true; } }
      if (changed) writeJson(WEAK_LEVELS_KEY, lv);
      levelsKnown[key] = true;
      return changed || dueIds(C).length !== before;
    }).catch(() => { delete levelsAsked[key]; levelsKnown[key] = true; return false; }));
  }

  function planState(C) {
    const p = root.packProfile(pack);
    const t = today();
    let daysLeft = p.testDate ? root.COACH.dayDiff(t, p.testDate) : null;
    if (daysLeft !== null && daysLeft < 0) daysLeft = null;
    const chapters = practiceStore().chapters || {};
    const topics = {};
    for (const [id, v] of Object.entries(chapters)) if (v && Number.isInteger(v.n)) topics[id] = { n: v.n, c: v.c || 0 };
    const level = root.levelEstimate(pack);
    const names = {};
    for (const s of C.series) names[s.key] = s.label;
    const all = root.dashSeries(pack), counted = all.filter(x => x.inTotal);
    const series = (counted.length ? counted : all).map(x => ({ key: x.key, name: names[x.key], weight: x.weight }));
    const gap = root.COACH.seriesGap(level, p.targetScore, series, 1);
    const topicNames = {};
    for (const c of Object.values(C.chapter)) topicNames[c.id] = c.name;
    // No full practice tests for these packs yet: lastTestDate today keeps one out of the plan.
    return { today: t, testDate: daysLeft === null ? null : p.testDate, daysLeft, targetScore: p.targetScore, schedule: root.loadGoal().schedule,
      goal: root.loadGoal(), due: dueIds(C).length, lastTestDate: t, testInProgress: false, setsTotal: 0, topics,
      sectionTopics: Object.fromEntries(C.series.map(s => [s.key, s.chapters])), sectionNames: names, topicNames,
      gapSection: gap.gapSection, gapWhy: gap.gapWhy, level, skill: root.skillLevels(pack) };
  }
  function currentPlan(C) {
    const st = planState(C);
    const key = keyOf("plan", C.id);
    let store = readObj(key);
    const sig = JSON.stringify([st.goal.type, st.goal.amount, st.testDate || "", st.targetScore || "", Object.values(st.skill).map(l => l.id)]);
    if (store.day !== st.today || store.sig !== sig || !Array.isArray(store.tasks)) {
      const kept = store.day === st.today && Array.isArray(store.tasks) ? store.tasks.filter(x => (store.done || []).includes(x.id)) : [];
      const plan = root.COACH.buildPlan(st);
      store = { day: st.today, sig, kind: plan.kind, note: /full (practice )?test/i.test(plan.note || "") ? "" : plan.note, tasks: kept.concat(plan.tasks.filter(x => x.kind !== "test" && !kept.some(k => k.id === x.id))), done: store.day === st.today ? (store.done || []) : [] };
      // Not stored here: opening a workspace writes nothing. The plan is kept
      // once the student starts one of its tasks (startTask), so it can be
      // checked off; until then the same plan is simply made again.
    }
    // Nothing due (old weak spots below the floor): a review task not started yet goes; it could never be done.
    if (st.due === 0) store.tasks = store.tasks.filter(t => !t || t.kind !== "review" || (store.done || []).includes(t.id));
    // A set planned before the difficulty floor reads as medium (its id stays, so it still checks off).
    for (const t of store.tasks) {
      if (t && t.kind === "set" && t.difficulty === "easy") { t.difficulty = "medium"; if (typeof t.label === "string") t.label = t.label.replace(/, easy$/, ", medium"); }
    }
    return { store, state: st };
  }
  function markTaskDone(C, id) {
    const key = keyOf("plan", C.id);
    const s = readObj(key);
    if (s.day !== today() || !Array.isArray(s.tasks) || !s.tasks.some(t => t.id === id)) return;
    s.done = Array.isArray(s.done) ? s.done : [];
    if (!s.done.includes(id)) s.done.push(id);
    writeJson(key, s);
  }
  function startTask(id) {
    const C = ctx(pack);
    const { store } = currentPlan(C);
    const t = store.tasks.find(x => x.id === id);
    if (!t) return;
    writeJson(keyOf("plan", C.id), store);   // kept from now on, so finishing the task checks it off
    if (t.kind === "review") {
      // After the due weak spots' questions are known (noteLevels), so the set is the count its line says.
      const p = pack;
      return noteLevels(C).then(() => {
        if (!pack || pack.id !== p.id) return;
        const ids = dueIds(C).slice(0, t.count || 10);
        // Nothing left to review (all below the floor, another medium's, or done elsewhere): the task is done.
        if (!ids.length) { markTaskDone(C, t.id); renderHome(pack); return; }
        return start({ ids, review: true, label: "Review weak spots", task: t.id, length: ids.length });
      });
    }
    const diff = taskDiff(C, t);
    const chapters = (t.topics || []).filter(c => C.chapter[c]);
    start({ series: t.section === "mixed" ? null : t.section, chapters, difficulty: diff, length: t.length || 10, task: t.id,
      label: "Plan · " + (chapters.length ? chapters.map(c => C.chapter[c].name).join(", ") : "Mixed") + " · " + (DIFF_NAMES[diff] || diff) });
  }
  // A plan task's set difficulty (easy: a task planned before the floor).
  const TASK_DIFF = { easy: "medium", medium: "medium", hard: "hard" };
  // How many questions a plan set task's set serves (startTask, then pickUnits): one difficulty
  // takes only that difficulty's questions when its chapters have any, else any of them; never
  // more than the task's length. A thin chapter's "10-question" task serves fewer.
  function taskServes(C, t) {
    const len = t.length || 10;
    const chapters = (t.topics || []).filter(c => C.chapter[c]);
    if (!chapters.length) return len;
    const diff = taskDiff(C, t);
    const total = chapters.reduce((a, c) => a + C.chapter[c].count, 0);
    const one = diff === "mixed" ? 0 : unitBy(C, chapters)[diff] || 0;
    return Math.min(len, one || total);
  }
  // The difficulty a plan set task's set really serves, which its line names (tester, 2026-12-08:
  // a "medium" task on a chapter with only hard questions served hard): its own when its chapters
  // have questions at it, else the other of medium and hard (pickUnits does the same). Never easy.
  function taskDiff(C, t) {
    return servedDiff(C, TASK_DIFF[t.difficulty] || "mixed", (t.topics || []).filter(c => C.chapter[c]), t.length || 10);
  }
  // The difficulty a set of these chapters really serves when asked for diff (plan tasks and
  // Choose chapter › Start set alike, so neither title claims a level it doesn't serve).
  // len (plan tasks): the other level too when diff has fewer than the task's length and the
  // other has more (tester B7, 2cd3938b: a 1-question "medium" task beside 34 hard ones).
  function servedDiff(C, diff, chapters, len) {
    if ((diff !== "medium" && diff !== "hard") || !chapters.length) return diff;
    const by = unitBy(C, chapters), n = (d) => by[d] || 0;
    const other = diff === "medium" ? "hard" : "medium";
    return n(diff) < (len || 1) && n(other) > n(diff) ? other : diff;
  }
  // The task's line with the true count and difficulty, in the page's language (coach.js writes
  // "<length>-question <series> set: <chapter>, <difficulty>" with the names of the day's language;
  // the page's translator puts it in Marathi, plan.setMedium). Rebuilt here from the task's series
  // and chapter, so a line kept in Marathi reads English after a switch and the other way round.
  // The count: what its set served once started (served, noteServed), before that what it will
  // serve. Never a promise of more.
  // A review task's count now: the weak spots its set will serve (a plan kept from before they were known, B6).
  const reviewShows = (C, t) => Math.min(t.count || 10, dueIds(C).length);
  function taskLabel(C, t) {
    if (t && t.kind === "review" && typeof t.label === "string") {
      const n = reviewShows(C, t);
      return n > 0 && n !== t.count ? "Review " + n + " due weak spot" + (n === 1 ? "" : "s") : t.label;
    }
    if (!t || t.kind !== "set" || typeof t.label !== "string") return t ? t.label : "";
    const n = Number.isInteger(t.served) && t.served > 0 ? t.served : taskServes(C, t);
    const diff = taskDiff(C, t);
    const chapters = (t.topics || []).filter(c => C.chapter[c]);
    const series = C.series.find(s => s.key === t.section);
    if (series && chapters.length === 1) return n + "-question " + series.label + " set: " + C.chapter[chapters[0]].name + ", " + diff;
    // Any other line (the taper's mixed warm-up has no names): its count and difficulty.
    const line = n === t.length ? t.label : t.label.replace(/^\d+-question /, n + "-question ");
    return diff === "mixed" ? line : line.replace(/, (easy|medium|hard)\b/, ", " + diff);
  }
  // The task's reason with its chapter and series names in the page's language (coach.js wrote
  // them in the day's language): every language's name in pack.json put back as today's.
  function taskWhy(C, t) {
    // A review whose count has dropped to one says it of one question (plan.spaced1), as its line
    // does (tester L1, e85d2c76: "Review 1 due weak spot" over "…these questions… they stick").
    if (t && t.kind === "review" && typeof t.why === "string" && t.why && reviewShows(C, t) === 1 && t.count !== 1)
      return "Spaced review: this question you missed is due again today, so it sticks.";
    if (!t || typeof t.why !== "string" || !t.why || t.kind !== "set") return t ? t.why || "" : "";
    const swap = [];
    const add = (v, now) => { if (v && typeof v === "object" && now) for (const s of Object.values(v)) if (typeof s === "string" && s && s !== now) swap.push([s, now]); };
    for (const sub of Array.isArray(C.json.syllabus) ? C.json.syllabus : []) {
      for (const ch of Array.isArray(sub && sub.chapters) ? sub.chapters : []) if (ch && (t.topics || []).includes(ch.id) && C.chapter[ch.id]) add(ch.name, C.chapter[ch.id].name);
    }
    const series = C.series.find(s => s.key === t.section);
    for (const x of ((C.json.dashboard || {}).series || [])) if (series && x && x.key === t.section) add(x.label, series.label);
    // Longest first, so a name inside a longer one isn't half swapped.
    return swap.sort((a, b) => b[0].length - a[0].length).reduce((s, [from, to]) => s.split(from).join(to), t.why);
  }
  // A plan task's set has started with n questions: kept on today's plan, so its line says so.
  function noteServed(C, id, n) {
    const key = keyOf("plan", C.id);
    const s = readObj(key);
    if (s.day !== today() || !Array.isArray(s.tasks)) return;
    const t = s.tasks.find(x => x && x.id === id);
    if (!t || t.kind !== "set" || t.served === n) return;
    t.served = n;
    writeJson(key, s);
  }

  // The stat tiles at the top of the exam's home (web layout): today's goal
  // and the streak (across all exams, as the plan says), and this exam's
  // accuracy and questions answered from its chapter record (.practice
  // chapters: n answered, c right without a hint).
  function statsHtml(C) {
    const goal = root.loadGoal();
    const prog = root.COACH.goalProgress(goal, root.loadDaily()[today()], root.todayStudySeconds());
    const info = root.streakNow();
    const ch = practiceStore().chapters || {};
    let n = 0, c = 0;
    for (const v of Object.values(ch)) if (v && Number.isInteger(v.n) && v.n > 0) { n += v.n; c += Number.isInteger(v.c) ? Math.min(v.c, v.n) : 0; }
    const name = esc(examName());
    const tile = (label, value, note) => `<div class="pf-stat"><dt>${label}</dt><dd class="pf-stat-value">${value}</dd><dd class="pf-stat-note">${note}</dd></div>`;
    return `<dl class="pf-stats" id="pfStats" aria-label="Your practice at a glance">` +
      tile("Today", `${prog.done} of ${prog.target}`, `${goal.type === "minutes" ? "minutes" : "questions"} across your exams${prog.met ? " · goal met" : ""}`) +
      tile("Streak", `${info.current} day${info.current === 1 ? "" : "s"}`, info.current > 0 ? "across your exams" : "practise today to start one") +
      tile("Accuracy", n ? Math.round(100 * c / n) + "%" : `<span aria-hidden="true">–</span><span class="sr-only">none yet</span>`, n ? "right without a hint, in " + name : "after your first set") +
      tile("Questions answered", String(n), "in " + name + " practice") + `</dl>`;
  }

  function renderHome(p) {
    pack = p;
    const box = $("ehPractice");
    if (!box) return;
    const C = ctx(p);
    if (heldNote && heldNote.pack !== p.id) heldNote = null;
    // Old weak spots without levels: noted quietly, then drawn again (see noteLevels). Until the due
    // weak spots' questions are known, a review task not done waits (its count could still include
    // ones practice refuses, tester I2), and the home is drawn again once they are.
    let held = false;
    noteLevels(C).then(changed => { if ((changed || held) && pack && pack.id === p.id && !box.hidden && !(run && run.pack === p.id)) renderHome(p); });
    const { store, state } = currentPlan(C);
    if (!weakKnown(C)) {
      const n = store.tasks.length;
      store.tasks = store.tasks.filter(t => !t || t.kind !== "review" || (store.done || []).includes(t.id));
      held = store.tasks.length !== n;
    }
    // Nothing practice may serve yet (every approved question reserved for the full papers or
    // playing easy): no plan tasks, chapter choice or subject rows that would open an empty set
    // (tester B1, 2026-12-07). The full timed papers below still show. No "coming soon" copy.
    const serves = C.order.length > 0;
    if (!serves) store.tasks = [];
    const lv = state.skill;
    const pr = practiceStore();
    const length = [5, 10, 20].includes(pr.length) ? pr.length : ((p.json.practice || {}).defaultLength || 10);
    const lens = ((p.json.practice || {}).setLengths || [5, 10, 20]);
    const diffs = FLOOR().choices((p.json.practice || {}).difficulties || ["auto", "mixed", "medium", "hard"]);
    const level = root.levelEstimate(p);
    const scale = (p.json.dashboard || {}).chartScale || {};
    // The unit in its own span, so its text node is just "marks", which core/i18n.js shows as "गुण"
    // (plan.unitMarks); it stayed English on the Marathi home (tester B2, c2931566).
    const unit = scale.unit === "percent" ? "%" : scale.unit === "marks" ? ` <span class="pf-unit">marks</span>` : "";
    const est = C.series.filter(s => level[s.key] !== null && level[s.key] !== undefined).map(s => esc(s.label) + " <b>" + level[s.key] + "</b>" + unit);
    const tasks = store.tasks.map(t => {
      const done = (store.done || []).includes(t.id);
      return `<li class="pf-task${done ? " is-done" : ""}"><div class="pf-task-text"><span class="pf-task-label">${done ? "✓ " : ""}${esc(taskLabel(C, t))}</span>${t.why ? `<span class="pf-task-why">${esc(taskWhy(C, t))}</span>` : ""}</div>` +
        (done ? `<span class="pf-task-done">Done</span>` : `<button type="button" class="btn btn-primary pf-task-go" data-pf-task="${esc(t.id)}">Start</button>`) + `</li>`;
    }).join("");
    // Practice by subject: one row per score series (subject or paper) with
    // its level and questions, and Choose chapter (opens the chapter and
    // difficulty row under it, listing only chapters with servable questions)
    // / Auto set. No chapter count and no row for a series with no questions
    // (owner, 2026-11-21: no "k of K chapters" or "Coming soon" copy).
    const rows = C.series.map(s => {
      const n = s.chapters.reduce((a, c) => a + C.chapter[c].count, 0);
      const l = lv[s.key];
      const level = l ? `<span class="pf-level">${esc(l.label)}</span>` : `<span class="pf-level is-none">Not yet<span class="sr-only"> (after your first set)</span></span>`;
      const head = `<th scope="row" class="pf-series-name">${esc(s.label)}</th><td class="pf-series-level"><span class="pf-cell-label">Your level: </span>${level}</td>`;
      if (!n) return "";
      const id = "pf-" + s.key;
      return `<tr class="pf-series" data-series="${esc(s.key)}">${head}` +
        `<td class="pf-series-q">${n} question${n === 1 ? "" : "s"}</td>` +
        `<td class="pf-series-act"><button type="button" class="btn btn-secondary pf-choose-btn" data-pf-choose="${esc(s.key)}" aria-expanded="false" aria-controls="${id}-row">Choose chapter<span class="sr-only"> in ${esc(s.label)}</span></button>` +
        `<button type="button" class="btn btn-primary pf-auto" data-pf-auto="${esc(s.key)}">Auto set<span class="sr-only"> in ${esc(s.label)} at your level</span></button></td></tr>` +
        `<tr class="pf-choose-row" id="${id}-row" hidden><td colspan="4"><div class="pf-choose">` +
        `<label class="pf-field" for="${id}-ch"><span>Chapter</span><select id="${id}-ch" data-pf-chapter="${esc(s.key)}"><option value="">All chapters</option>` +
        s.chapters.map(c => `<option value="${esc(c)}">${esc(C.chapter[c].name)} (${C.chapter[c].count})</option>`).join("") + `</select></label>` +
        `<label class="pf-field" for="${id}-df"><span>Difficulty</span><select id="${id}-df" data-pf-diff="${esc(s.key)}">` +
        diffs.filter(d => d !== "auto").map(d => `<option value="${esc(d)}">${esc(DIFF_NAMES[d] || d)}</option>`).join("") + `</select></label>` +
        `<button type="button" class="btn btn-secondary pf-start" data-pf-start="${esc(s.key)}">Start set</button></div></td></tr>`;
    }).join("");
    // The first plan task not done yet: "Start today's practice" starts it.
    const next = store.tasks.find(t => !(store.done || []).includes(t.id));
    box.innerHTML =
      `<div class="pf-top"><p class="pf-switch"><button type="button" class="link-btn" data-eh-pick>Choose another exam</button></p>` +
      `<div class="pf-top-actions">${serves ? `<button type="button" class="btn btn-secondary" data-pf-jump="pfPracticeCard">Choose a chapter</button>` : ""}` +
      (next ? `<button type="button" class="btn btn-primary" data-pf-task="${esc(next.id)}">Start today's practice</button>` : "") + `</div></div>` +
      (heldNote ? `<p id="pfHomeNote" class="pf-home-note" role="status">${esc(heldNote.text)}</p>` : `<p id="pfHomeNote" class="pf-home-note" role="status" hidden></p>`) +
      // The stats strip counts practice sets: without any to serve it would show zeros and
      // prompts to sets that don't exist (tester B1 residue).
      (serves ? statsHtml(C) : "") + (serves ?
      `<section class="eh-card pf-today" id="pfTodayCard" aria-labelledby="pfTodayTitle"><h2 id="pfTodayTitle" class="eh-card-title">Today's plan</h2>` +
      `<p class="pf-today-goal" id="pfTodayGoal">${todayAcrossHtml()}</p>` +
      (est.length
        ? `<p class="plan-level" id="pfPlanLevel" aria-describedby="pfEstimateNote" title="${esc(estimateCaveat(C))}"><span>Practice estimate</span> ${est.join(" · ")}</p>` +
          `<p class="pf-caveat" id="pfEstimateNote">${esc(estimateCaveat(C))}</p>`
        : `<p class="plan-level" id="pfPlanLevel">Finish a set and a practice estimate shows here.</p>`) +
      (tasks ? `<ol class="pf-tasks" id="pfTasks">${tasks}</ol>` : "") + (store.note ? `<p class="plan-note">${esc(store.note)}</p>` : "") + `</section>` +
      `<section class="eh-card pf-practice" id="pfPracticeCard" aria-labelledby="pfPracticeTitle"><div class="pf-practice-head"><h2 id="pfPracticeTitle" class="eh-card-title" tabindex="-1">Practice by subject</h2>` +
      `<label class="pf-field pf-length" for="pfLength"><span>Questions per set</span><select id="pfLength">${lens.map(n => `<option value="${n}"${n === length ? " selected" : ""}>${n}</option>`).join("")}</select></label></div>` +
      `<table class="pf-subjects"><caption class="sr-only">Practice by subject</caption><thead><tr><th scope="col">Subject</th><th scope="col">Your level</th><th scope="col">Questions</th><th scope="col"><span class="sr-only">Start a set</span></th></tr></thead>` +
      `<tbody>${rows}</tbody></table>` +
      `<p class="hint">Auto sets start at medium and move up to hard as you get questions right in that subject. Sets skip questions you've seen recently. Answers count by the exam's marking scheme.</p></section>` : "") +
      // Full mock tests per paper (core/mock.js, P5).
      (root.MOCK ? root.MOCK.homeHtml(p) : "") +
      // Previous year papers (core/pyq.js), when the pack has them.
      (root.PYQ ? root.PYQ.homeHtml(p) : "");
    box.hidden = false;
    // The progress chart charts practice sets: with none to serve, it isn't offered either.
    const slot = $("ehChartSlot");
    if (slot) slot.hidden = !serves;
    if (root.MOCK) root.MOCK.afterHome(p);
  }

  function lengthChoice() { const s = $("pfLength"); return s ? Number(s.value) || 10 : 10; }

  // ── Wiring ──
  // The practice bar on #pfQuiz and #pfResults (index.html .pbar): during a set
  // through leave() (its confirm), after it straight there. A modified click on
  // the logo (a new tab or window) is the browser's.
  document.addEventListener("click", (e) => {
    const bar = e.target.closest && e.target.closest("#pfQuiz [data-pbar], #pfResults [data-pbar]");
    if (!bar) return;
    if (bar.tagName === "A" && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return;
    e.preventDefault();
    const to = bar.dataset.pbar === "home" ? "home" : "dash";
    if (!$("pfQuiz").hidden) leave(to);
    else if (to === "home") toHome();
    else if (pack) backHome();
  });
  document.addEventListener("click", (e) => {
    const el = e.target.closest && e.target.closest("[data-pf-auto],[data-pf-start],[data-pf-task],[data-pf-choose],[data-pf-jump],#pfBack,#pfSubmit,#pfNext,#pfHintBtn,#pfStrike,#pfAgain,#pfHome");
    if (!el || !pack) return;
    // Choose chapter: shows (or hides) the subject's chapter and difficulty row.
    if (el.dataset.pfChoose) {
      const row = $(el.getAttribute("aria-controls"));
      if (!row) return;
      row.hidden = !row.hidden;
      el.setAttribute("aria-expanded", row.hidden ? "false" : "true");
      if (!row.hidden) { const sel = row.querySelector("select"); if (sel) sel.focus(); }
      return;
    }
    if (el.dataset.pfJump) {
      const sec = $(el.dataset.pfJump);
      if (!sec) return;
      sec.scrollIntoView({ block: "start", behavior: root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      const h = sec.querySelector("h2[tabindex]");
      if (h) h.focus({ preventScroll: true });
      return;
    }
    const C = ctx(pack);
    if (el.dataset.pfAuto) {
      const s = C.series.find(x => x.key === el.dataset.pfAuto);
      start({ series: s.key, difficulty: "auto", length: lengthChoice(), label: s.label + " · Auto", name: { series: s.key, tail: "Auto" } });
    } else if (el.dataset.pfStart) {
      const key = el.dataset.pfStart, s = C.series.find(x => x.key === key);
      const ch = document.querySelector(`[data-pf-chapter="${key}"]`).value;
      // The level the set really serves (a medium set on a hard-only chapter serves hard), for its title too.
      const diff = servedDiff(C, document.querySelector(`[data-pf-diff="${key}"]`).value, ch ? [ch] : C.order.filter(c => C.chapter[c].series === key));
      start({ series: key, chapters: ch ? [ch] : [], difficulty: diff, length: lengthChoice(),
        label: (ch ? C.chapter[ch].name : s.label) + " · " + (DIFF_NAMES[diff] || diff),
        name: ch ? { chapter: ch, tail: DIFF_NAMES[diff] || diff } : { series: key, tail: DIFF_NAMES[diff] || diff } });
    } else if (el.dataset.pfTask) startTask(el.dataset.pfTask);
    else if (el.id === "pfBack") leave();
    else if (el.id === "pfSubmit") submit();
    else if (el.id === "pfNext") next();
    else if (el.id === "pfHintBtn") showHint();
    else if (el.id === "pfStrike" && run) { run.strike = !run.strike; $("pfOptions").classList.toggle("strike-mode", run.strike); el.setAttribute("aria-pressed", run.strike ? "true" : "false"); }
    else if (el.id === "pfAgain" && last) start(Object.assign({}, last.spec, { task: null, planChecked: false, freeTier: false, cap: undefined }));
    else if (el.id === "pfHome") backHome();
  });

  // Keys, as in SAT: letters or digits choose, Shift+letter crosses out, H
  // hint, Enter submit / next, Esc back; typed answers: just type, Enter submits.
  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const quiz = $("pfQuiz"), results = $("pfResults");
    if (document.querySelector("dialog[open]")) return;
    if (results && !results.hidden && e.key === "Escape") { e.preventDefault(); backHome(); return; }
    if (!quiz || quiz.hidden || !run) return;
    const t = e.target;
    const inBox = !!(t && (t.id === "sprInput" || t.id === "sprDen") && quiz.contains(t));
    if (e.key === "Escape") { e.preventDefault(); leave(); return; }
    if (t && (t.tagName === "INPUT" || t.tagName === "SELECT" || t.tagName === "TEXTAREA") && !inBox) return;
    if (inBox) { if (e.key === "Enter") { e.preventDefault(); if (!e.repeat) enter(); } return; }
    const q = current(), type = root.QTYPES.of(q), st = run.states[run.index];
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (type.typed && /^[0-9.\/-]$/.test(e.key)) {
      const box = $("pfOptions").querySelector("#sprInput");
      if (box && !box.disabled) box.focus({ preventScroll: true });
      return;
    }
    const keys = type.typed ? {} : root.QTYPES.optionKeys(type.choices(q));
    // H is the hint, unless the question has a choice H (GRE's three-blank
    // completions run to I); then the Hint button gives it.
    if (key === "h" && keys.h === undefined) { e.preventDefault(); if (!e.repeat) showHint(); return; }
    if (keys[key] !== undefined && !st.answer) {
      e.preventDefault();
      if (e.shiftKey && /^[a-z]$/.test(key)) strike(keys[key]);
      else select(keys[key]);
      return;
    }
    if (e.key === "Enter") {
      if (t && t.closest && t.closest("button, a, summary") && !t.classList.contains("option") && t.id !== "pfSubmit" && t.id !== "pfNext") return;
      e.preventDefault();
      if (!e.repeat) enter();
    }
  });
  document.addEventListener("change", (e) => {
    if (e.target && e.target.id === "pfLength" && pack) {
      const pr = practiceStore();
      pr.length = Number(e.target.value) || 10;
      writeJson(keyOf("practice", pack.id), pr);
    }
    // Choose chapter: a level the chapter has no questions at isn't offered (a hard-only chapter
    // offers Mixed and Hard), so the Difficulty list never names a level the set won't serve.
    const key = e.target && e.target.dataset && e.target.dataset.pfChapter;
    if (key !== undefined && pack) {
      const C = ctx(pack), sel = document.querySelector(`[data-pf-diff="${key}"]`);
      if (!sel) return;
      const chosen = e.target.value ? [e.target.value] : C.order.filter(c => C.chapter[c].series === key);
      for (const o of sel.options) { const off = servedDiff(C, o.value, chosen) !== o.value; o.hidden = off; o.disabled = off; }
      if (sel.selectedOptions[0] && sel.selectedOptions[0].disabled) sel.value = servedDiff(C, sel.value, chosen);
    }
  });

  // ── Answers from the old 10-question trial (P2, before sign up first; see the top) ──
  function guestStore() {
    const v = readJson(GUEST_KEY, null);
    return v && typeof v === "object" && Array.isArray(v.answers) ? v : { v: 1, exam: null, answers: [] };
  }
  function guestAnswers() { return guestStore().answers.filter(a => a && typeof a.p === "string" && typeof a.id === "string"); }
  // "No card needed" beside Sign up free (ads gate G3), only while plans and
  // the paywall are both off (core/plans.js flags(); campaign rule G13: no
  // "free" claim once either is on). Without core/plans.js it isn't shown.
  const noCard = () => { const f = root.PLANS && root.PLANS.flags ? root.PLANS.flags() : null; return !!f && !f.plans && !f.paywall; };
  const signUpButtons = () =>
    `<div class="pf-guest-actions"><button type="button" class="btn btn-primary" data-guest-act="signup">Sign up free</button>` +
    `<button type="button" class="btn btn-secondary" data-guest-act="signin">Sign in</button>` +
    (noCard() ? `<span class="pf-guest-nocard">No card needed</span>` : "") + `</div>`;
  const brandName = () => (root.SATPREP_BRAND && root.SATPREP_BRAND.name) || "Our";
  // Who can sign up: anyone, in one step (landing release, 2026-11-29: no country or
  // age asked, and no new route through a parent advertised: age is parked until May
  // 2027). Kept as a hook ("": callers leave the line out).
  const under18Line = () => "";
  // #ehPractice for a visitor without an account: what practice offers and
  // Sign up / Sign in (sign up first: nothing to answer here). The overview,
  // pattern and syllabus stay on the page above it (core/workspace.js).
  function renderGuest(p) {
    pack = p;
    const box = $("ehPractice");
    if (!box) return;
    const ready = hasContent(p.id);
    const name = esc(examName());
    const offer = ready
      ? `<p class="pf-guest-text">Adaptive practice sets, a daily plan, your level per subject, a progress chart and timed mock tests in the exam's pattern. Sign up free to start: practice is for signed-in students, so your progress is saved from the first question.</p>`
      : `<p class="pf-guest-text">Sign up free and ${name} is in your account, with its exam pattern and syllabus.</p>`;
    box.innerHTML =
      `<p class="pf-switch"><button type="button" class="link-btn" data-eh-pick>Choose another exam</button></p><p id="pfHomeNote" class="pf-home-note" role="status" hidden></p>` +
      // An exam with no practice: no "Start practice" or "to practise" (tester N2, a false claim).
      `<section class="eh-card pf-guest" id="pfGuest" aria-labelledby="pfGuestTitle"><h2 id="pfGuestTitle" class="eh-card-title">${ready ? `Start ${name} practice` : `${name} in your account`}</h2>${offer}` +
      `<div class="pf-guest-save">${ready ? `<p class="pf-guest-save-title"><b>Sign up or sign in to practise.</b></p>` : ""}` +
      (under18Line() ? `<p class="pf-guest-text">${under18Line()}</p>` : "") + signUpButtons() +
      // A mock needs an account: signing up from here opens this exam's mock
      // start screen afterwards (sign-in intent, core/intent.js).
      (ready && root.MOCK && root.MOCK.available(p) && root.MOCK.papers(p).length
        ? `<p class="pf-guest-mock"><button type="button" class="link-btn" id="pfGuestMock" data-guest-act="signup" data-intent="${esc(JSON.stringify({ kind: "exam", id: p.id, mode: "mock" }))}">Start a mock test</button></p>` : "") +
      `</div></section>`;
    box.hidden = false;
  }
  // The results screen: every set is a signed-in one now (sign up first), so the old guest prompt stays hidden.
  function renderGuestPrompt() {
    const el = $("pfGuestPrompt");
    if (el) { el.hidden = true; el.innerHTML = ""; }
    const again = $("pfAgain");
    if (again) again.hidden = false;
  }
  // Records a guest's answers into the account now on this device (see the
  // top). Resolves to how many answers were recorded; satprep:guest is removed
  // once they are (also when none of its questions can be found any more).
  async function importGuest() {
    const answers = guestAnswers();
    if (!answers.length) { try { localStorage.removeItem(GUEST_KEY); } catch (_) {} return 0; }
    const byPack = {};
    for (const a of answers) (byPack[a.p] = byPack[a.p] || []).push(a);
    const before = pack;
    let n = 0;
    try {
      for (const [id, list] of Object.entries(byPack)) {
        // A pack no longer offered, or without practice now, has nothing to record into.
        if (!root.EXAM_ROUTER.entry(id)) continue;
        // Its pack.js (with the content manifest) loads first; if it can't, the
        // answers stay for the next start.
        const p = await root.EXAM_ROUTER.loadPack(id);
        if (!hasContent(id)) continue;
        pack = p;
        const C = ctx(p);
        const where = await C.store.locate(list.map(a => a.id));
        const all = await loadChapters(C, [...new Set(where.filter(Boolean))]);
        const items = [];
        for (const a of list) {
          const q = all.find(x => x._id === a.id);
          if (!q) continue;
          items.push({ q, st: { answer: { isCorrect: !!a.ok, hinted: !!a.h, marks: 0 } }, ch: C.chapter[chapterOf(q)] });
        }
        if (items.length) record(C, items, { imported: true });
        n += items.length;
      }
    } finally { pack = before; }
    try { localStorage.removeItem(GUEST_KEY); } catch (_) {}
    return n;
  }

  root.RUNNER = {
    hasContent, renderHome, start, renderGuest, guestAnswers, importGuest, GUEST_KEY, signedOut, under18Line,
    // core/qlink.js: the refused link's line, kept through home redraws (tester B1, c2931566).
    holdNote, heldNote: () => heldNote,
    state: () => run,
    last: () => last,
    // core/i18n.js after a language switch on the results screen (and, r15, the quiz screen); keepOpen for core/mock.js's.
    redrawResults, keepOpen, redrawQuiz,
    // For tests: a question's marking scheme and the chart value at θ.
    schemeFor: (q) => schemeFor(ctx(pack), q),
    // The estimate caveat for a pack (core/workspace.js puts it on the chart title).
    caveatFor: (p) => estimateCaveat({ unscored: !!(p && p.json && (p.json.scoring || {}).model === "irt-scaled") }),
    ROUGH,
    seriesFraction: (key, theta) => seriesFraction(ctx(pack), key, theta),
    pack: () => pack,
    // The pack as this runner knows it (core/mock.js builds its papers from it).
    ctxFor: (p) => ctx(p),
    // For tests: how many questions a plan task's set serves, at which difficulty, and its line and reason.
    taskServes: (t) => taskServes(ctx(pack), t),
    taskDiff: (t) => taskDiff(ctx(pack), t),
    taskLabel: (t) => taskLabel(ctx(pack), t),
    taskWhy: (t) => taskWhy(ctx(pack), t),
    // For tests: questions per set difficulty that a set of these chapters serves (whole passages).
    unitBy: (chapters) => unitBy(ctx(pack), chapters),
    // The questions practice may serve in one topic (manifest "practice" buckets), or null without them.
    servedIn: (p, topic) => { const M = root.LOADER.forPack(p.id).manifest; return M && M.practice ? practiceCount(p, M.practice[topic]) : null; },
    // A finished mock's answers (core/mock.js): the daily goal's counts across
    // all exams and the banks' seen lists and weak spots, as a set's are.
    // items: [{ q, correct }] of the answered questions.
    recordMock: (items) => {
      const answered = items.map(x => ({ q: x.q, st: { answer: { isCorrect: !!x.correct, hinted: false } } }));
      recordDaily(answered);
      recordBanks(answered, today());
    },
    addStudySeconds,
  };
})(typeof self !== "undefined" ? self : globalThis);
