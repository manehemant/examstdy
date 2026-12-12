/*
 * Mock tests for the platform's exam packs (platform P5; E2.2's form
 * builder and runner, E2.3's marking schemes and qualifying rules): a paper
 * built from the pack's approved questions to its pattern in pack.json, run
 * like a computer-based test, marked by the pack's schemes, with results,
 * a review and a history. SAT keeps its own full test in script.js.
 *
 * Papers (papers()): JEE Advanced's variant papers (Paper 1, Paper 2); UPSC
 * and MPSC Prelims' two papers (each paper.sections entry has its own minutes
 * and the pack says both must be taken: GS Paper I and CSAT Paper II are
 * separate sittings); otherwise the pack's paper.sections as one paper (JEE
 * Main Paper 1, NEET), with a clock per section when every section has its own
 * minutes in one sitting (GRE, held back while contentHold is set). Written
 * sections (GRE's essay) are left out: there is no marking for them yet.
 *
 * Assembly (plan()): per section, its count of questions of its types (a
 * single-answer type with a structured stem, such as assertion-reason, fills a
 * multiple-choice section when no other section of that subject asks for it),
 * spread over the chapters by the syllabus weights (weightedPick: the chapter
 * furthest below its share goes next), questions not seen in practice and not
 * used in recent mocks first, a set's questions kept together. No question
 * twice. Where the bank has fewer than the pattern asks, the paper is a "mini
 * mock" of what there is, labelled with the actual count, its time scaled to
 * the share of questions (never padded).
 *
 * Running: a countdown per paper (wall clock: a reload or a closed tab doesn't
 * stop it; there is no pause, as in the exam), section tabs, a question palette
 * with the usual computer-based-test states (not visited, not answered,
 * answered, marked for review, answered and marked: answered-and-marked counts
 * as answered), Save & next, Mark for review & next, Clear response, Previous
 * and Next, and Submit with a confirmation inside the page. Only saved answers
 * count: a choice made and left without saving is dropped, and the screen says
 * so. At time-up the paper is submitted with the saved answers. Everything is
 * kept on this device as the student goes, so a reload resumes the mock.
 *
 * Results: marks by the pack's schemes (negative marks, JEE Advanced partial
 * marks, numeric answers without negative marks), attempted / correct / wrong /
 * unattempted, accuracy and time, per section and per subject; for a
 * qualifying paper (CSAT) whether it reached the qualifying share, shown as
 * qualifying; for a paper with an eligibility line (the scholarship exams:
 * 40% of each paper, scoring.qualifying[paper] kind "eligibility") whether
 * it reached it, with the topics to practise next and the conducting body's
 * own published results, labelled with their year; for a full-length mock only, a practice estimate for the
 * paper (a mini mock shows the marks it scored and nothing scaled up; owner
 * decision on compliance F2); the chapters it covered; a review of every
 * question with its explanation. Each finished full-length mock is a diamond
 * on the pack's progress chart (script.js renderProgressChart, through
 * chartTests()); a mini mock is in the history only.
 *
 * Stored: xp.<pack>.mocks (core/storage-keys.js kind "mocks", device only, in
 * the data export like every xp key): { v: 1, live: the mock in progress or
 * null, done: the last HISTORY_CAP finished mocks }. A mock also counts as
 * practice does (coordinator, P5): its answered questions go to the one daily
 * goal across all exams (sat-prep-daily: answered and right) and to the
 * banks' seen lists and weak spots (xp.<bank>.seen / .mistakes; a wrong or
 * partly right answer is a weak spot), through RUNNER.recordMock; its time on
 * screen to sat-prep-study-time (RUNNER.addStudySeconds) by the runner's study
 * clock rules: paused while the tab is hidden, stopped when the mock leaves
 * the screen by any route. The mock's own countdown never pauses. No practice
 * keys (scores, level, plan, practice) and no SAT keys.
 *
 *   MOCK.papers(pack)                   the pack's papers for mocks
 *   MOCK.plan(pack, paper, pool, opts)  a paper's questions from a pool (pure; opts:
 *                                       { random, seen: Set, recent: Set })
 *   MOCK.homeHtml(pack) / afterHome(pack)  the workspace's mock card; a mock in
 *                                       progress resumes, or is submitted if its time ran out
 *   MOCK.open(paperKey)                 the start screen of a paper
 *   MOCK.startPlan(paper, plan)         starts an assembled paper (the start screen; tests)
 *   MOCK.history(packId), chartTests(pack)  finished mocks; the chart's diamonds
 *   MOCK.state(), last(), states()      the mock on show, the last results, every
 *                                       question's palette state (tests)
 */
(function (root) {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const P = () => root.EXAM_PACKS;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const T = (v) => (P() ? P().text(v) : v && typeof v === "object" ? v.en : v || "");
  const F = (v) => (P() ? P().factValue(v) : v);
  // core/strings.js entries the page's translator can't match by their English (dom: false), asked for directly.
  const say = (key, vals, en) => (root.I18N && typeof root.I18N.t === "function" ? root.I18N.t(key, vals) : en);
  const now = () => Date.now();
  const preview = () => { try { return !!(root.EXAMSTDY_PREVIEW && root.EXAMSTDY_PREVIEW()); } catch (_) { return false; } };
  const HISTORY_CAP = 20;
  // The owner's preview link (core/preview.js): the guest gate lets a mock through while it says true.
  const inPreview = () => { try { return typeof root.EXAMSTDY_PREVIEW === "function" && root.EXAMSTDY_PREVIEW() === true; } catch (_) { return false; } };
  const RECENT_MOCKS = 3;               // their questions come last in a new mock
  const ANNOUNCE_AT = [600, 300, 60];   // seconds left: said once each to screen readers
  const SAVE_EVERY = 15000;             // time spent is saved this often (answers at once)
  const STUDY_EVERY = 5000;             // study seconds are added this often
  const STUDY_CAP = 60;                 // at most this many seconds per commit (a sleeping computer isn't study)
  const SINGLE_LIKE = ["assertion-reason", "statement-count", "match-list", "quant-comparison", "select-sentence"];
  // Palette states, as computer-based tests name them (generic wording and colours).
  const STATES = {
    "not-visited": "Not visited", "not-answered": "Not answered", answered: "Answered",
    marked: "Marked for review", "answered-marked": "Answered and marked for review",
  };
  // What every estimate says (compliance F5's wording, for a mock).
  // The last sentence: compliance F1 on the difficulty floor (2026-11-21).
  // The eligibility line and what follows it (the scholarship exams, 2026-12-06): one place; each
  // English is an entry of core/strings.js (msse.elig.*, msse.weak.*, msse.pub.*), which
  // core/i18n.js shows in Marathi.
  const ELIG = {
    tag: (pct) => pct + "% to be eligible",
    intro: (pct, marks, max) => marks ? "To be eligible for a scholarship you need at least " + pct + "% in each paper (" + marks + " of " + max + ")." : "To be eligible for a scholarship you need at least " + pct + "% in each paper.",
    ok: "Eligibility mark reached.",
    below: "Below the eligibility mark.",
    result: (got, max, pctGot, pct, need, mini) => "You scored " + got + " of " + max + " (" + pctGot + "%). At least " + pct + "% (" + need + " marks" + (mini ? " in this mini mock" : "") + ") is needed in each paper to be eligible for a scholarship.",
    histOk: " · eligibility mark reached",
    histBelow: " · below the eligibility mark",   // " · " parts: core/i18n.js translates each
    weakTitle: "What to practise next",
    weakIntro: "The topics where this paper cost you the most marks.",
    weakGo: "Practise",
    weakNone: "No weak topic in this paper: keep going with the full papers.",
    publishedTitle: "MSCE's published results",
    published: (r) => r.exam + ": " + num(r.appeared) + " appeared, " + num(r.eligible) + " (" + r.eligiblePercent + "%) eligible, " + num(r.scholarships) + " scholarships awarded.",
    cutoffs: (year) => "Cut-off marks " + year + " (MSCE, PDF)",
  };
  const num = (n) => { try { return Number(n).toLocaleString("en-IN"); } catch (_) { return String(n); } };
  const WEAK_MAX = 3;          // topics listed under "What to practise next"
  const WEAK_BELOW = 0.6;      // a topic is weak below this share of its marks
  // Compliance ruling 2026-12-10 (2cd3938b): only "not a predicted score" is required; the owner's lean
  // rule drops any precautionary sentence after it (r18 round 2). Alone it is plan.rough's English, so
  // core/i18n.js shows its Marathi; with the full-paper marks in front it is mk.res.estimate.
  const ROUGH = "Practice estimate, not a predicted score.";

  let pack = null;      // the pack on show
  let run = null;       // the mock in progress on screen: { live, plan-ish data, questions, st, ... }
  let intro = null;     // the start screen's assembled paper: { paper, plan }
  let last = null;      // the results on show: { entry, byId }
  let freeTierMock = false;   // the start screen's mock counts toward the free tier (P7)

  // ── Storage: xp.<pack>.mocks (try/catch, like script.js) ──
  function keyOf(id) { return root.STORAGE_KEYS.packKey(id, "mocks"); }
  function readStore(id) {
    try {
      const v = JSON.parse(localStorage.getItem(keyOf(id)) || "null");
      if (v && typeof v === "object" && !Array.isArray(v)) {
        return { v: 1, live: v.live && typeof v.live === "object" && Array.isArray(v.live.ids) ? v.live : null, done: Array.isArray(v.done) ? v.done.filter(x => x && typeof x === "object" && x.total) : [] };
      }
    } catch (_) {}
    return { v: 1, live: null, done: [] };
  }
  function writeStore(id, s) {
    try { localStorage.setItem(keyOf(id), JSON.stringify({ v: 1, live: s.live || null, done: (s.done || []).slice(-HISTORY_CAP) })); return true; } catch (_) { return false; }
  }
  function history(id) { return readStore(id).done; }

  // ── Papers, from pack.json ──
  function defaultVariant(J) { return (J.variants || []).find(x => x.default) || (J.variants || [])[0] || {}; }
  // p: the pack, whose subject names a section with no name of its own takes (the scholarship papers).
  function normSection(s, p) {
    const qtype = Array.isArray(s.qtype) && s.qtype.length ? s.qtype : ["mcq-single"];
    const sub = p && p.model ? (p.model.subjects || []).find(x => x.id === s.subject) : null;
    return {
      id: s.id, name: T(s.name) || (sub ? T(sub.name) : "") || s.id, subject: s.subject, count: Number(F(s.count)) || 0, qtype,
      marking: s.marking || null, minutes: Number(s.minutes) > 0 ? Number(s.minutes) : null,
      set: s.set && s.set.childQtype ? s.set : null, written: qtype.every(x => x === "written"),
    };
  }
  // The student's variant (EXAM_PACKS.activeVariant: the scholarship exams' school medium), else the default.
  function variantOfPack(p) { const J = p.json; return (P().activeVariant && P().variantOf(J, P().activeVariant(p.id))) || defaultVariant(J); }
  function papers(p) {
    const J = p.json, v = variantOfPack(p), paper = J.paper || {};
    const romanize = (id) => String(id).replace(/^p/, "");
    if (Array.isArray(v.papers)) {
      return v.papers.map(x => ({ key: x.id, name: "Paper " + romanize(x.id), minutes: Number(x.minutes) || Number(paper.minutesPerPaper) || 0,
        sections: (x.sections || []).map(sec => normSection(sec, p)), sectionTimed: false }));
    }
    const secs = (Array.isArray(F(paper.sections)) ? F(paper.sections) : []).map(s => normSection(s));
    const breaks = F(paper.breaks);
    // UPSC and MPSC: two papers in separate sittings (both must be taken).
    const separate = secs.length > 1 && secs.every(s => s.minutes) && (F(paper.mustAppearInBoth) === true || (Array.isArray(breaks) && breaks.length > 0));
    if (separate) return secs.map(s => ({ key: s.id, name: s.name, minutes: s.minutes, sections: [s], sectionTimed: false }));
    const counted = secs.filter(s => !s.written);
    const timed = counted.length > 1 && counted.every(s => s.minutes);
    const minutes = timed ? counted.reduce((a, s) => a + s.minutes, 0) : Number(F(paper.totalMinutes)) || 0;
    return [{ key: "paper", name: T((J.exam || {}).paper) || "Full paper", minutes, sections: secs, sectionTimed: timed }];
  }
  // A previous-year paper (core/pyq.js; key "pyq:...") is a paper too: resume, results and review find it here.
  function paperOf(p, key) { if (root.PYQ && String(key).startsWith(root.PYQ.KEY_PREFIX)) return root.PYQ.paperOf(p, key); return papers(p).find(x => x.key === key) || null; }
  function schemeOf(p, sec) { return ((p.json.marking || {})[sec.marking]) || { correct: 1, wrong: 0, blank: 0 }; }
  function maxOf(p, sec) { return root.SCORING.maxMarks(schemeOf(p, sec)); }
  // The full paper's marks (every section's count at its scheme's top mark).
  function fullMax(p, paper) { return paper.sections.filter(s => !s.written).reduce((a, s) => a + s.count * maxOf(p, s), 0); }
  // A qualifying paper (UPSC and MPSC CSAT): scoring.qualifying[subject] with a minimum share.
  // A paper with an eligibility line (scholarship exams): scoring.qualifying[paper id] with kind "eligibility".
  function qualifyingOf(p, paper) {
    const own = ((p.json.scoring || {}).qualifying || {})[paper.variantPaper || paper.key];
    if (own && typeof own === "object" && own.kind === "eligibility" && Number.isFinite(own.minPercent)) return { minPercent: own.minPercent, minMarks: Number.isFinite(own.minMarks) ? own.minMarks : null, kind: "eligibility" };
    const secs = paper.sections.filter(s => !s.written);
    if (secs.length !== 1) return null;
    const q = ((p.json.scoring || {}).qualifying || {})[secs[0].subject];
    return q && typeof q === "object" && Number.isFinite(q.minPercent) ? { minPercent: q.minPercent, minMarks: Number.isFinite(q.minMarks) ? q.minMarks : null } : null;
  }
  // The paper whose marks decide merit when another one is only qualifying.
  function meritNote(p, paper) {
    if ((p.json.scoring || {}).model !== "qualifying" || qualifyingOf(p, paper)) return "";
    if (papers(p).some(x => (qualifyingOf(p, x) || {}).kind === "eligibility")) return "";
    const q = papers(p).find(x => qualifyingOf(p, x));
    return q ? "In the exam, this paper's marks decide the cut-off, for candidates who reach the qualifying mark in " + q.name.replace(/\s*\(.*\)$/, "") + "." : "";
  }

  // ── Assembly ──
  // The pack's chapters as the runner knows them (core/runner.js ctx: subject,
  // series, name, syllabus order) plus each chapter's weight.
  function ctx(p) { return root.RUNNER.ctxFor(p); }
  function weights(p) {
    const out = {};
    for (const sec of P().syllabus(p.id)) for (const sub of sec.subjects) for (const c of sub.chapters) out[c.id] = c.weight;
    return out;
  }
  function sectionIdOf(p, subject) { return (p.model.sections.find(s => s.subjects.includes(subject)) || {}).id || null; }
  // How a question fits a section: "exact" (its type is the section's), "like"
  // (a structured single-answer type in a multiple-choice section), or null.
  function fit(p, C, paper, sec, q) {
    const ch = C.chapter[q._section];
    if (!ch || sec.written) return null;
    if (!(sec.subject === ch.subject || sec.subject === sectionIdOf(p, ch.subject))) return null;
    if (sec.set) return q._set && q.qtype === sec.set.childQtype ? "exact" : null;
    if (q._set && !sec.qtype.includes("set")) return null;
    if (sec.qtype.includes(q.qtype)) return "exact";
    const sameSubject = paper.sections.filter(o => o.subject === sec.subject);
    if (SINGLE_LIKE.includes(q.qtype) && sec.qtype.includes("mcq-single") && !sameSubject.some(o => o.qtype.includes(q.qtype))) return "like";
    return null;
  }
  function shuffle(a, random) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  // Units from want items: chapter with the largest shortfall against its
  // weighted share goes next; a unit (a set's questions) is taken only whole
  // and only if it still fits.
  function weightedPick(units, want, wt) {
    const byCh = new Map();
    for (const u of units) { if (!byCh.has(u.ch)) byCh.set(u.ch, []); byCh.get(u.ch).push(u); }
    const chs = [...byCh.keys()];
    const known = chs.map(c => wt[c]).filter(w => Number.isFinite(w) && w > 0);
    const fallback = known.length ? known.reduce((a, b) => a + b, 0) / known.length : 1;
    const w = Object.fromEntries(chs.map(c => [c, Number.isFinite(wt[c]) && wt[c] > 0 ? wt[c] : fallback]));
    const total = chs.reduce((a, c) => a + w[c], 0) || 1;
    const got = Object.fromEntries(chs.map(c => [c, 0]));
    const out = [];
    let n = 0;
    for (;;) {
      let best = null, bestGap = -Infinity;
      for (const c of chs) {
        const list = byCh.get(c);
        while (list.length && list[0].qs.length > want - n) list.shift();   // can't fit any more
        if (!list.length) continue;
        const gap = want * w[c] / total - got[c];
        if (gap > bestGap) { bestGap = gap; best = c; }
      }
      if (best === null) break;
      const u = byCh.get(best).shift();
      out.push(u);
      got[best] += u.qs.length;
      n += u.qs.length;
      if (n >= want) break;
    }
    return out;
  }
  // A paper from a pool of questions. Returns { paper, sections: [{ ...section,
  // want, qs }], questions, want, n, mini, minutes, sectionMinutes }.
  function plan(p, paper, pool, opts) {
    const o = opts || {};
    const random = o.random || Math.random;
    const seen = o.seen || new Set(), recent = o.recent || new Set();
    const C = ctx(p), wt = weights(p);
    const order = Object.fromEntries(C.order.map((c, i) => [c, i]));
    // Units: a set's questions together, in their order.
    const groups = new Map();
    for (const q of pool) {
      if (!C.chapter[q._section]) continue;
      const k = q._set || q._id;
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(q);
    }
    // Fresh first: not used in a recent mock, then not seen in practice.
    const stale = (u) => (u.qs.some(q => recent.has(q._id)) ? 2 : 0) + (u.qs.some(q => seen.has(q._id)) ? 1 : 0);
    const units = shuffle([...groups.values()].map(qs => ({ qs, ch: qs[0]._section })), random).sort((a, b) => stale(a) - stale(b));
    const used = new Set();
    // A question fits at most one section of its subject ("like" only where no
    // section of the subject names its type), so one pass in paper order does.
    const sections = paper.sections.map(s => ({ ...s, want: s.written ? 0 : s.count, picked: [] }));
    sections.forEach((s, si) => {
      if (!s.want) return;
      const cands = units.filter(u => !used.has(u) && u.qs.every(q => fit(p, C, paper, paper.sections[si], q)));
      for (const u of weightedPick(cands, s.want, wt)) { used.add(u); s.picked.push(u); }
    });
    for (const s of sections) {
      // Chapter by chapter, in syllabus order (a set stays whole).
      s.qs = [].concat(...s.picked.sort((a, b) => (order[a.ch] || 0) - (order[b.ch] || 0)).map(u => u.qs));
      delete s.picked;
    }
    const want = sections.reduce((a, s) => a + s.want, 0);
    const n = sections.reduce((a, s) => a + s.qs.length, 0);
    const mini = n < want;
    const scale = (m) => (mini && want ? Math.max(1, Math.ceil(m * n / want)) : m);
    const sectionMinutes = paper.sectionTimed ? sections.map(s => (s.qs.length ? (s.want ? Math.max(1, Math.ceil(s.minutes * s.qs.length / s.want)) : s.minutes) : 0)) : null;
    const minutes = paper.sectionTimed ? sectionMinutes.reduce((a, b) => a + b, 0) : scale(paper.minutes);
    return { paper, sections, questions: [].concat(...sections.map(s => s.qs)), want, n, mini, minutes, sectionMinutes };
  }
  // The same plan from the manifest's counts alone (no download), for the
  // workspace's tile: one stand-in per question (sets aren't known there, so
  // the start screen, which has the questions, gives the exact count).
  function planFromCounts(p, paper) {
    const C = ctx(p), M = C.store.manifest, counts = M.counts || {};
    const pool = [];
    for (const c of M.chunks) {
      if (!C.chapter[c.id]) continue;
      // Levels below the difficulty floor (core/variety.js) aren't served, so they don't count.
      for (const t of c.topics) {
        // With practice buckets (packs that reserve years or keep easy-playing past questions
        // out), only as many as practice may serve: a reserved paper is no mini mock's.
        let left = root.RUNNER.servedIn ? root.RUNNER.servedIn(p, t) : null;
        for (const [level, lv] of Object.entries(counts[t] || {})) for (const [qt, k] of Object.entries(lv)) {
          if (!servableLevel(level) || (left !== null && qt === "set")) continue;
          for (let i = 0; i < k && (left === null || left > 0); i++) { pool.push({ _id: c.id + ":" + t + ":" + qt + ":" + i + ":" + pool.length, _section: c.id, qtype: qt }); if (left !== null) left--; }
        }
      }
    }
    let seed = 1;
    return plan(p, paper, pool, { random: () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; } });
  }
  // Chapters with questions for the paper's subjects, of the syllabus's chapters for them.
  function coverage(p, paper) {
    const C = ctx(p);
    const subjects = new Set();
    for (const s of paper.sections) {
      if (s.written) continue;
      const sec = p.model.sections.find(x => x.id === s.subject);
      for (const sub of sec ? sec.subjects : [s.subject]) subjects.add(sub);
    }
    const K = p.model.subjects.filter(s => subjects.has(s.id)).reduce((a, s) => a + s.topics.length, 0);
    const n = Object.values(C.chapter).filter(c => c.count && subjects.has(c.subject)).length;
    return { n, K };
  }
  // The difficulty floor (core/variety.js, owner 2026-11-20): a mock has no
  // question below medium. The pattern has no per-difficulty slots, so only the pool changes.
  const servableLevel = (d) => (root.VARIETY ? root.VARIETY.servable(d) : d !== "easy");
  function loadPool(p) {
    const C = ctx(p);
    // Only servable questions (the difficulty floor, core/variety.js; past-paper questions are exempt) that practice may draw (core/pyq.js: no reserved, outdated or disputed past questions).
    return C.store.ensureChunks(C.order.slice()).then(list => [].concat(...list.map(d => d.questions)).filter(q => q._levels && q._levels[C.id] && C.chapter[q._section] && (q._pyq || servableLevel(q._levels[C.id])) && (!root.PYQ || root.PYQ.inPractice(p, q))));
  }
  function seenIds(p) {
    const C = ctx(p), s = new Set();
    for (const b of C.banks) {
      try { for (const id of JSON.parse(localStorage.getItem(root.STORAGE_KEYS.bankKey(b, "seen")) || "[]")) if (typeof id === "string") s.add(id); } catch (_) {}
    }
    return s;
  }
  function recentIds(id) {
    const s = new Set();
    for (const e of history(id).slice(-RECENT_MOCKS)) for (const it of e.items || []) if (Array.isArray(it)) s.add(it[0]);
    return s;
  }

  // ── Text helpers ──
  function clock(secs) {
    const s = Math.max(0, Math.floor(secs));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
    return (h ? h + ":" + String(m).padStart(2, "0") : String(m)) + ":" + String(x).padStart(2, "0");
  }
  function minutesText(n) {
    if (!(n > 0)) return "";
    const h = Math.floor(n / 60), m = n % 60;
    return (h ? h + (h === 1 ? " hour" : " hours") : "") + (h && m ? " " : "") + (m ? m + (m === 1 ? " minute" : " minutes") : "");
  }
  const round2 = (x) => Math.round(x * 100) / 100;
  function marksText(n) { const r = round2(n); return (r < 0 ? "−" : "") + Math.abs(r); }
  function signed(n) { const r = Math.round(n * 1000) / 1000; return (r > 0 ? "+" : r < 0 ? "−" : "") + Math.abs(r); }
  function markingText(m) {
    if (!m) return "";
    const parts = [];
    if (Array.isArray(m.optionMarks)) return "graded options (" + m.optionMarks.map(x => signed(x).replace(/^\+/, "")).join(" / ") + "), no negative marking";
    if (typeof m.full === "number") { parts.push(signed(m.full) + " all correct"); if (Array.isArray(m.partial) && m.partial.length) parts.push("partial marks"); }
    else if (typeof m.correct === "number") parts.push(signed(m.correct) + " correct");
    const wrong = typeof m.wrong === "number" ? m.wrong : typeof m.otherwise === "number" ? m.otherwise : null;
    if (wrong !== null) parts.push(wrong === 0 ? "no negative marking" : signed(wrong) + " wrong");
    return parts.join(", ");
  }
  const QTYPE_TEXT = {
    "mcq-single": "multiple choice, one answer", "mcq-multi": "multiple choice, one or more answers", numeric: "numerical answer",
    "assertion-reason": "assertion and reason", "statement-count": "statements", "match-list": "match the lists",
    "quant-comparison": "quantitative comparison", "multi-blank": "text completion", "select-two": "sentence equivalence",
    "select-sentence": "select a sentence", set: "passage or data sets",
  };
  function examName(p) { return T(p.json.names).replace(/[®™]/g, ""); }
  function paperLabel(p, paper) { return paper.pyq ? paper.name : examName(p) + " · " + paper.name; }

  // ── The workspace's mock card (inside #ehPractice, core/runner.js renderHome) ──
  function homeHtml(p) {
    pack = p;
    const store = readStore(p.id);
    // A paper with no questions to serve isn't listed (owner, 2026-11-21: no "not enough
    // questions yet" or "k of K" coverage copy); one with a mock in progress always is.
    const list = papers(p).filter(paper => planFromCounts(p, paper).n || (store.live && store.live.paper === paper.key)).map(paper => {
      const counted = paper.sections.filter(s => !s.written);
      const pl = planFromCounts(p, paper);
      const live = store.live && store.live.paper === paper.key ? store.live : null;
      const marks = [...new Set(counted.map(s => markingText(schemeOf(p, s))).filter(Boolean))];
      const q = qualifyingOf(p, paper);
      const head = `<div class="mk-paper-head"><h3 class="mk-paper-name">${esc(paper.name)}</h3>` +
        (q ? `<span class="mk-tag mk-tag-qual">${esc(q.kind === "eligibility" ? ELIG.tag(q.minPercent) : "Qualifying")}</span>` : "") + `</div>`;
      const facts = `<p class="mk-paper-facts">${counted.length > 1 ? counted.length + " sections · " : ""}${pl.want} questions · ${esc(minutesText(paper.minutes))}${paper.sectionTimed ? " (timed per section)" : ""} · ${esc(fullMax(p, paper))} marks</p>` +
        (marks.length ? `<p class="mk-paper-marking">Marking: ${esc(marks.join("; "))}.</p>` : "");
      let action;
      if (live) {
        const left = Math.max(0, Math.round((live.endsAt - now()) / 1000));
        action = `<p class="mk-live" id="mkLive-${esc(paper.key)}">Mock in progress: ${esc(clock(left))} left. The timer keeps running.</p>` +
          `<button type="button" class="btn btn-primary mk-go" data-mk-resume="${esc(paper.key)}">Resume mock</button>`;
      } else {
        action = (pl.mini ? `<p class="mk-paper-mini">A <b>mini mock</b> in this paper's pattern: ${pl.n} questions in ${esc(minutesText(pl.minutes))}.</p>` : "") +
          `<button type="button" class="btn btn-primary mk-go" data-mk-open="${esc(paper.key)}">${pl.mini ? "Start mini mock" : "Start full-length mock"}</button>`;
      }
      return `<li class="mk-paper" data-mk-paper="${esc(paper.key)}">${head}${facts}${action}</li>`;
    }).join("");
    const done = store.done.slice(-5).reverse();
    // A paper still in the pack is named from it in the page's language (as its results are, r13 B1),
    // so a switch doesn't leave the label saved at submit time; else the saved label (r14 F2).
    const histLabel = (e) => { const f = paperOf(p, e.paper); return f ? paperLabel(p, f) : e.label; };
    const hist = done.length
      ? `<h3 class="mk-sub">Your mocks</h3><ul class="mk-history" id="mkHistory">${done.map(e => `<li class="mk-hist-item"><span class="mk-hist-text"><span class="mk-hist-date">${esc(dayText(e.date))}</span> ${esc(histLabel(e))}${e.mini ? ` <span class="mk-tag">Mini · ${e.n} questions</span>` : ""}</span>` +
        `<span class="mk-hist-marks">${esc(marksText(e.total.marks))} / ${esc(round2(e.total.max))}${e.qual ? (e.qual.kind === "eligibility" ? (e.qual.ok ? ELIG.histOk : ELIG.histBelow) : e.qual.ok ? " · qualified" : " · below qualifying") : ""}</span>` +
        `<button type="button" class="btn btn-secondary mk-hist-review" data-mk-review="${esc(e.id)}">${esc(say("mk.histReview", null, "Review"))}</button></li>`).join("")}</ul>`
      : "";
    if (!list && !hist) return "";
    return `<section class="eh-card mk-card" id="mkHome" aria-labelledby="mkHomeTitle"><h2 id="mkHomeTitle" class="eh-card-title">Mock tests</h2>` +
      `<p class="mk-intro-text">The exam's pattern, timing and marking, with questions from our question bank. Answers count only when saved; the timer doesn't pause.</p>` +
      `<ul class="mk-papers">${list}</ul>${hist}</section>`;
  }
  function dayText(day) {
    // Marathi month names on a Marathi page (tester B5: "7 Dec" on Marathi results).
    const loc = root.I18N && typeof root.I18N.lang === "function" && root.I18N.lang() === "mr" ? "mr-IN" : "en-IN";
    try { return new Intl.DateTimeFormat(loc, { day: "numeric", month: "short" }).format(new Date(day + "T12:00:00")); } catch (_) { return day; }
  }
  // After the workspace shows: a mock in progress whose time ran out is
  // submitted with its saved answers; one left by a reload (not by Leave) resumes.
  function afterHome(p) {
    pack = p;
    const live = readStore(p.id).live;
    if (!live || run) return;
    if (now() >= live.endsAt) { resume(live.paper, { expired: true }); return; }
    if (!live.left) resume(live.paper);
  }

  // ── The start screen (#mkIntro) ──
  function open(key, checked) {
    // A visitor without an account (P2 guest mode) gets no mocks: a mock saves
    // as it goes (xp.<pack>.mocks), and a guest's progress writes are dropped.
    if (root.SATPREP_GUEST && !inPreview()) return;
    const paper = paperOf(pack, key);
    if (!paper) return;
    // Plans (P7, core/plans.js): with the free tier's limits on, a mock is
    // checked before its start screen (never once it runs): the upgrade card
    // instead when this month's free mock for the exam is used.
    if (!checked && root.PLANS && root.PLANS.active()) {
      root.PLANS.gateMock(pack.id).then(g => { if (g.ok) open(key, { count: g.count }); });
      return;
    }
    intro = null;
    freeTierMock = !!(checked && checked.count);
    root.showScreen("mkIntro");
    $("mkIntroTitle").textContent = paperLabel(pack, paper) + " · mock test";
    $("mkIntroBody").innerHTML = `<p class="mk-loading" role="status">Building your paper…</p>`;
    $("mkIntroStart").disabled = true;
    $("mkIntroTitle").focus({ preventScroll: true });
    Promise.all([loadPool(pack), root.EXAM_ROUTER.loadMath().catch(() => null)]).then(([pool]) => {
      const pl = plan(pack, paper, pool, { seen: seenIds(pack), recent: recentIds(pack.id) });
      intro = { paper, plan: pl };
      $("mkIntroBody").innerHTML = introHtml(pack, paper, pl);
      $("mkIntroStart").disabled = !pl.n;
      $("mkIntroStart").textContent = pl.mini ? "Start mini mock" : "Start full-length mock";
    }).catch(err => {
      console.warn("Mock didn't load: " + (err && err.stack || err));
      $("mkIntroBody").innerHTML = `<p class="mk-loading" role="alert">The questions couldn't load. Check your connection and try again.</p>`;
    });
  }
  function introHtml(p, paper, pl) {
    const J = p.json, v = variantOfPack(p), q = qualifyingOf(p, paper);
    const rows = pl.sections.filter(s => !s.written).map((s, i) => `<tr><th scope="row">${esc(s.name)}</th>` +
      `<td data-label="Questions">${s.qs.length}</td>` +
      `<td data-label="Question types">${esc(s.qtype.map(t => QTYPE_TEXT[t] || t).join("; "))}</td>` +
      `<td data-label="Marking">${esc(markingText(schemeOf(p, s)))}</td>` +
      (paper.sectionTimed ? `<td data-label="Time">${esc(minutesText(pl.sectionMinutes[i]))}</td>` : "") + `</tr>`).join("");
    const left = paper.sections.filter(s => s.written);
    const tiles = [["Questions", pl.mini ? pl.n : pl.want], ["Time", minutesText(pl.minutes)], ["Marks", round2(pl.questions.reduce((a, x) => a + maxOf(p, pl.sections.find(s => s.qs.includes(x))), 0))]];
    return (pl.mini ? `<p class="mk-mini-note" id="mkMiniNote"><b>Mini mock: ${pl.n} questions.</b> The paper's sections, question types and marking, nothing repeated, with the time scaled to match (${esc(minutesText(pl.minutes))} instead of ${esc(minutesText(paper.minutes))}).</p>` : "") +
      `<dl class="eh-tiles mk-tiles">${tiles.map(([a, b]) => `<div class="eh-tile"><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>` +
      `<div class="eh-table-wrap"><table class="eh-table mk-table"><caption>${esc(T(v.name) || "Pattern")}</caption><thead><tr><th scope="col">Section</th><th scope="col">Questions</th><th scope="col">Question types</th><th scope="col">Marking</th>${paper.sectionTimed ? '<th scope="col">Time</th>' : ""}</tr></thead><tbody>${rows}</tbody></table></div>` +
      (left.length ? `<p class="mk-note">Not in this mock: ${esc(left.map(s => s.name).join(", "))}, ${left.length > 1 ? "which are" : "which is"} answered in writing.</p>` : "") +
      (q && q.kind === "eligibility" ? `<p class="mk-note mk-qual-note">${esc(ELIG.intro(q.minPercent, q.minMarks, fullMax(p, paper)))}</p>` : "") +
      (q && q.kind !== "eligibility" ? `<p class="mk-note mk-qual-note">This paper is qualifying: in the exam you need at least ${q.minPercent}% of its marks${q.minMarks ? " (" + q.minMarks + " of " + fullMax(p, paper) + ")" : ""}; its marks don't count toward the merit list.</p>` : "") +
      (meritNote(p, paper) ? `<p class="mk-note">${esc(meritNote(p, paper))}</p>` : "") +
      `<p class="mk-note">The paper follows the exam's sections and question types, with questions spread across the chapters in our question bank by their share of the syllabus.</p>` +
      `<h2 class="eh-card-title">How it works</h2><ul class="mk-rules">` +
      `<li>The timer starts when you start and doesn't pause. If the page reloads, the mock picks up where you were, on this device.</li>` +
      (paper.sectionTimed ? `<li>Each section has its own time. When a section's time is up, the next one starts and you can't go back.</li>` : `<li>Move between sections and questions freely with the section tabs and the question palette.</li>`) +
      `<li>Choose an answer, then <b>Save &amp; next</b>. An answer you don't save doesn't count. <b>Mark for review &amp; next</b> saves your answer too and marks the question to come back to; an answered question marked for review is still marked.</li>` +
      `<li><b>Clear response</b> removes a saved answer. Unanswered questions get no marks either way.</li>` +
      `<li>When time runs out, the paper is submitted with your saved answers. You can submit earlier with <b>Submit</b>.</li>` +
      `<li>Keys: letters or numbers choose, <kbd>Enter</kbd> saves and moves on; Tab reaches every button.</li></ul>`;
  }

  // ── Starting, resuming ──
  function startFromIntro() {
    if (!intro || !intro.plan.n) return;
    // The free tier counts a mock when it starts (core/plans.js, P7).
    if (freeTierMock && root.PLANS) { root.PLANS.noteMock(pack.id); freeTierMock = false; }
    startPlan(intro.paper, intro.plan);
  }
  // Starts a paper's assembled plan (the start screen's; tests pass their own).
  function startPlan(paper, pl) {
    if (!pl || !pl.n || (root.SATPREP_GUEST && !inPreview())) return;
    if (run) stop();
    const t = now();
    const secIdx = [];
    pl.sections.forEach((s, si) => s.qs.forEach(() => secIdx.push(si)));
    const live = {
      id: "m" + t.toString(36), paper: paper.key, label: paperLabel(pack, paper), mini: pl.mini, want: pl.want, minutes: pl.minutes,
      startedAt: t, endsAt: t + pl.minutes * 60000, secMins: pl.sectionMinutes, secAt: 0, secEndsAt: pl.sectionMinutes ? t + pl.sectionMinutes[firstNonEmpty(pl.sections)] * 60000 : null,
      ids: pl.questions.map(q => q._id), sec: secIdx, sections: pl.sections.map(s => ({ id: s.id, want: s.want })),
      ans: pl.questions.map(() => null), mark: pl.questions.map(() => 0), seen: pl.questions.map(() => 0),
      qMs: pl.questions.map(() => 0), secMs: pl.sections.map(() => 0), cur: 0, left: false,
    };
    if (pl.sectionMinutes) { live.secAt = firstNonEmpty(pl.sections); live.cur = secIdx.indexOf(live.secAt); }
    const s = readStore(pack.id);
    s.live = live;
    writeStore(pack.id, s);
    begin(live, pl.questions, paper);
  }
  function firstNonEmpty(sections) { const i = sections.findIndex(s => s.qs.length); return i < 0 ? 0 : i; }
  function resume(key, opts) {
    const o = opts || {};
    const live = readStore(pack.id).live;
    if (!live || live.paper !== key) return;
    const paper = paperOf(pack, key);
    const C = ctx(pack);
    const note = $("pfHomeNote"); if (note && !o.expired) { note.textContent = "Loading your mock…"; note.hidden = false; }
    C.store.locate(live.ids).then(where => C.store.ensureChunks([...new Set(where.filter(Boolean))])).then(list => {
      const byId = new Map();
      for (const d of list) for (const q of d.questions) byId.set(q._id, q);
      const qs = live.ids.map(id => byId.get(id));
      if (!paper || qs.some(q => !q)) throw new Error("questions of the mock in progress are missing");
      return root.EXAM_ROUTER.loadMath().catch(() => null).then(() => {
        live.left = false;
        begin(live, qs, paper);
        if (run && (o.expired || now() >= live.endsAt)) finish({ auto: true });
      });
    }).catch(err => {
      console.warn("Mock in progress didn't load: " + (err && err.stack || err));
      if (note) { note.textContent = "Your mock in progress couldn't load. Check your connection and try again."; note.hidden = false; }
    });
  }

  // ── The test screen (#mkTest) ──
  function begin(live, questions, paper) {
    // Sign up first (2026-11-21): no question without a signed-in account (open() refuses a guest already).
    if ((root.SATPREP_GUEST || root.SATPREP_DEVICE_GUEST) && !inPreview()) return;
    installUi();
    const sections = paper.sections.map((s, i) => ({ ...s, want: (live.sections[i] || {}).want || 0 }));
    const nums = printedNums(!!paper.pyq, questions);
    run = { live, questions, paper, sections, pack: pack.id, st: null, shownAt: now(), savedAt: now(), timer: null, lastLeft: null, studyAt: 0,
      nums, of: nums ? Math.max(Number(paper.pyq.count) || 0, ...nums) : questions.length };
    root.showScreen("mkTest");
    run.studyAt = document.hidden ? 0 : now();
    $("mkTitle").textContent = titleText(live, paper);
    $("mkMiniTag").hidden = !live.mini;
    $("mkMiniTag").textContent = "Mini mock: " + questions.length + " questions";
    renderTabs();
    renderQuestion();
    tick();
    if (!run) return;   // its time had run out: tick() submitted it
    if (run.timer) clearInterval(run.timer);
    run.timer = setInterval(tick, 1000);
  }
  // The paper's title in the page's language now (live.label keeps the one it started with, for
  // the results history): a mock started in Marathi and resumed or switched to English reads in English.
  function titleText(live, paper) {
    const label = paper ? paperLabel(pack, paper) || live.label : live.label;
    return label + (live.mini ? " · mini mock" : "");
  }
  function persist() {
    if (!run) return;
    const s = readStore(run.pack);
    if (!s.live || s.live.id !== run.live.id) return;   // finished or replaced elsewhere
    s.live = run.live;
    writeStore(run.pack, s);
    run.savedAt = now();
  }
  // Time on screen goes to the question and its section.
  function account() {
    if (!run) return;
    const t = now(), ms = Math.max(0, Math.min(t - run.shownAt, 3600000));
    run.live.qMs[run.live.cur] += ms;
    run.live.secMs[run.live.sec[run.live.cur]] += ms;
    run.shownAt = t;
  }
  function timeLeft() {
    const L = run.live, t = now();
    return Math.max(0, Math.round(((L.secEndsAt ? Math.min(L.secEndsAt, L.endsAt) : L.endsAt) - t) / 1000));
  }
  function tick() {
    if (!run) return;
    const L = run.live, t = now();
    if (t >= L.endsAt) { finish({ auto: true }); return; }
    if (L.secEndsAt && t >= L.secEndsAt) { nextTimedSection(); if (!run) return; }
    const left = timeLeft();
    const el = $("mkTimer");
    el.textContent = clock(left);
    $("mkTimerWrap").classList.toggle("is-low", left <= 300);
    // Said once at 10, 5 and 1 minute left (not on every tick).
    if (run.lastLeft !== null) for (const th of ANNOUNCE_AT) if (run.lastLeft > th && left <= th) announce(th >= 120 ? th / 60 + " minutes left." : "1 minute left.");
    run.lastLeft = left;
    if (t - run.savedAt >= SAVE_EVERY) { account(); persist(); }
    if (run.studyAt && t - run.studyAt >= STUDY_EVERY) commitStudy();
  }
  // ── Study time toward the daily goal (the runner's study clock rules) ──
  function commitStudy() {
    if (!run || !run.studyAt) return;
    const secs = Math.floor((now() - run.studyAt) / 1000);
    if (secs <= 0) return;
    run.studyAt += secs * 1000;
    if (root.RUNNER && root.RUNNER.addStudySeconds) root.RUNNER.addStudySeconds(Math.min(secs, STUDY_CAP));
  }
  function pauseStudy() { commitStudy(); if (run) run.studyAt = 0; }
  function resumeStudy() {
    const scr = $("mkTest");
    if (run && !run.studyAt && scr && !scr.hidden && !document.hidden) run.studyAt = now();
  }
  function announce(text) {
    const a = $("mkAnnounce");
    a.textContent = "";
    setTimeout(() => { a.textContent = text; }, 50);
  }
  // Timed sections: the next one with questions, or the end.
  function nextTimedSection() {
    const L = run.live;
    account();
    let i = L.secAt + 1;
    while (i < run.sections.length && !L.sec.includes(i)) i++;
    if (i >= run.sections.length) { finish({ auto: true }); return; }
    L.secAt = i;
    L.secEndsAt = now() + L.secMins[i] * 60000;
    L.cur = L.sec.indexOf(i);
    persist();
    renderTabs();
    renderQuestion();
    announce(run.sections[i].name + " has started.");
  }

  // A past paper goes by its printed question numbers (provenance.pyq, q._pyq.n), not by place: where
  // a question was left out (2026 PSS Class 8 Paper 2, English medium, has no printed Q12) the places
  // run one behind from there, while stems still say "Question No. 67 to 71" (r32 tester note 1).
  // Printed numbers are unique in every sitting of either medium, so the palette and review keep their
  // order and simply skip the missing number; "of" is the printed paper's count. A mock, or a paper with
  // any question lacking its number, goes by place throughout, as before. null: by place.
  function printedNums(isPyq, qs) {
    if (!isPyq || !qs.length || !qs.every(q => q && q._pyq && Number.isInteger(q._pyq.n) && q._pyq.n > 0)) return null;
    const nums = qs.map(q => q._pyq.n);
    return new Set(nums).size === nums.length ? nums : null;
  }
  const numAt = (i) => (run.nums ? run.nums[i] : i + 1);
  function stateOf(i) {
    const L = run.live, a = L.ans[i] !== null && L.ans[i] !== undefined, m = !!L.mark[i];
    if (!L.seen[i] && !a && !m) return "not-visited";
    return a && m ? "answered-marked" : m ? "marked" : a ? "answered" : "not-answered";
  }
  function canGo(i) { return !run.paper.sectionTimed || run.live.sec[i] === run.live.secAt; }
  function renderTabs() {
    const L = run.live;
    const curSec = L.sec[L.cur];
    $("mkTabs").innerHTML = run.sections.map((s, si) => {
      const idx = L.sec.map((x, i) => (x === si ? i : -1)).filter(i => i >= 0);
      if (!idx.length) return "";
      const done = idx.filter(i => L.ans[i] !== null && L.ans[i] !== undefined).length;
      const locked = run.paper.sectionTimed && si !== L.secAt;
      return `<button type="button" class="mk-tab${si === curSec ? " is-current" : ""}" data-mk-sec="${si}"${si === curSec ? ' aria-current="true"' : ""}${locked ? " disabled" : ""}>` +
        `<span class="mk-tab-name">${esc(s.name)}</span><span class="mk-tab-count">${done}/${idx.length}</span></button>`;
    }).join("");
    $("mkTabs").hidden = run.sections.filter((s, si) => L.sec.includes(si)).length < 2;
  }
  function renderPalette() {
    const L = run.live, si = L.sec[L.cur];
    const idx = L.sec.map((x, i) => (x === si ? i : -1)).filter(i => i >= 0);
    const counts = {};
    for (const k of Object.keys(STATES)) counts[k] = 0;
    for (const i of idx) counts[stateOf(i)]++;
    $("mkPaletteSec").textContent = run.sections[si].name;
    $("mkLegend").innerHTML = Object.keys(STATES).map(k => `<li class="mk-legend-item"><span class="mk-pal-key mk-${k}" aria-hidden="true">${counts[k]}</span><span>${esc(STATES[k])}</span></li>`).join("");
    $("mkPalette").innerHTML = idx.map(i => {
      const st = stateOf(i);
      return `<li><button type="button" class="mk-pal mk-${st}${i === L.cur ? " is-current" : ""}" data-mk-q="${i}"${i === L.cur ? ' aria-current="true"' : ""} aria-label="Question ${numAt(i)}, ${esc(STATES[st].toLowerCase())}${i === L.cur ? ", on screen" : ""}">${numAt(i)}</button></li>`;
    }).join("");
  }
  function newState(q) {
    const t = root.QTYPES.of(q);
    return { struck: t.newStruck(q), selected: null, response: "", hinted: false, answer: null };
  }
  function renderQuestion() {
    const L = run.live, i = L.cur, q = run.questions[i], t = root.QTYPES.of(q), sec = run.sections[L.sec[i]];
    L.seen[i] = 1;
    run.shownAt = now();
    run.st = newState(q);
    if (L.ans[i] !== null && L.ans[i] !== undefined) t.restore(run.st, L.ans[i], null);
    const sch = root.PYQ ? root.PYQ.schemeFor(q, schemeOf(pack, sec)) : schemeOf(pack, sec);
    $("mkQNum").textContent = "Question " + numAt(i) + " of " + run.of;
    $("mkQSec").textContent = sec.name;
    $("mkQMarks").textContent = markingText(sch);
    const stim = $("mkStimulus");
    // Its screen-reader name in the page's language (the box is content, core/i18n.js skips it).
    stim.setAttribute("aria-label", root.QTYPES.say(q, "common.passage", "Shared passage"));
    if (q.passage) { stim.innerHTML = root.QTYPES.get("set").stimulusHtml(q); stim.hidden = false; }
    else { stim.innerHTML = ""; stim.hidden = true; }
    $("mkQArea").classList.toggle("has-stimulus", !!q.passage);
    $("mkQText").innerHTML = root.QTYPES.stemHtml(q);
    const box = $("mkOptions");
    box.className = "options pf-options mk-options";
    // index.html's label is English and core/i18n.js skips this area; the types that set their own replace it.
    box.setAttribute("aria-label", root.QTYPES.say(q, "common.answerChoices", "Answer choices"));
    t.render(box, q, run.st);
    syncAnswer();
    renderPalette();
    renderTabs();
    $("mkPrev").disabled = !prevIndex(i, -1);
    $("mkNext").disabled = !prevIndex(i, 1);
    const card = $("mkQCard");
    if (card) card.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }
  // The next question one may go to in direction d (timed sections stay inside theirs), or null.
  function prevIndex(i, d) {
    const j = i + d;
    if (j < 0 || j >= run.questions.length || !canGo(j)) return null;
    return { j };
  }
  function pending() {
    const L = run.live, i = L.cur, q = run.questions[i], t = root.QTYPES.of(q);
    // A two-answer item with one or three picks isn't complete, so Save & next leaves it unsaved, as select-two (r16).
    const ok = t.complete(run.st, q);
    const val = ok ? t.save(run.st) : null;
    const saved = L.ans[i] === undefined ? null : L.ans[i];
    return { ok, val, changed: ok && JSON.stringify(val) !== JSON.stringify(saved) };
  }
  function syncAnswer() {
    const q = run.questions[run.live.cur];
    root.QTYPES.of(q).sync($("mkOptions"), q, run.st, { answered: false, selected: run.st.selected });
    const p = pending(), t = root.QTYPES.of(q);
    const saved = run.live.ans[run.live.cur] === undefined ? null : run.live.ans[run.live.cur];
    // A saved pair kept while one or three picks show (it is still what counts): said, so the
    // student knows, and Clear response drops it (r17, tester r16 low 1). Never with p.changed (p.ok).
    const kept = !p.ok && saved !== null && t.keptNote ? t.keptNote(q, saved, run.st) : "";
    const un = $("mkUnsaved");
    // In the page's language when shown: it sits in .mk-qarea, which core/i18n.js skips (tester r15 bug 2).
    if (p.changed) un.textContent = say("mk.unsaved", null, "Not saved yet: use Save & next (or Mark for review & next) to keep this answer.");
    else if (kept) un.textContent = kept;
    un.hidden = !p.changed && !kept;
    un.dataset.kind = p.changed ? "unsaved" : kept ? "kept" : "";
    // Clear also drops picks on screen that aren't a full answer yet (multi-select: one or three of a pair).
    const shown = t.keptNote && !p.ok ? t.save(run.st) : null;
    $("mkClear").disabled = !p.ok && saved === null && !shown;
  }

  // QTYPES' answer-area handlers: while #mkTest shows they come here; otherwise
  // they go on to whoever had them (core/runner.js, then script.js).
  let uiInstalled = false;
  function installUi() {
    if (uiInstalled) return;
    const UI = root.QTYPES.ui({});
    const prev = { select: UI.select, strike: UI.strike, input: UI.input, enter: UI.enter };
    const mine = () => { const s = $("mkTest"); return !!(s && !s.hidden && run); };
    root.QTYPES.ui({
      select: (i) => (mine() ? select(i) : prev.select && prev.select(i)),
      strike: (i) => (mine() ? strike(i) : prev.strike && prev.strike(i)),
      input: (el) => (mine() ? input(el) : prev.input && prev.input(el)),
      enter: () => (mine() ? saveNext() : prev.enter && prev.enter()),
    });
    uiInstalled = true;
  }
  function select(i) {
    const q = run.questions[run.live.cur], t = root.QTYPES.of(q);
    if (t.choose) t.choose(run.st, i, q);
    else { if (run.st.struck[i]) run.st.struck[i] = false; run.st.selected = i; }
    syncAnswer();
  }
  function strike(i) {
    const q = run.questions[run.live.cur], t = root.QTYPES.of(q);
    if (!t.strikeable) return;
    run.st.struck[i] = !run.st.struck[i];
    if (run.st.struck[i] && run.st.selected === i) run.st.selected = null;
    syncAnswer();
  }
  function input(el) {
    root.QTYPES.of(run.questions[run.live.cur]).input(el, run.st);
    syncAnswer();
  }

  // ── Actions ──
  function go(i) {
    if (!run || i === run.live.cur || i < 0 || i >= run.questions.length || !canGo(i)) return;
    account();
    run.live.cur = i;
    persist();
    renderQuestion();
  }
  function advance() {
    const n = prevIndex(run.live.cur, 1);
    if (n) go(n.j);
    else { persist(); renderQuestion(); }
  }
  function saveNext() {
    if (!run) return;
    const L = run.live, p = pending();
    if (p.ok) { L.ans[L.cur] = p.val; L.mark[L.cur] = 0; }
    else if (L.ans[L.cur] !== null && L.ans[L.cur] !== undefined) L.mark[L.cur] = 0;
    persist();
    advance();
  }
  function markNext() {
    if (!run) return;
    const L = run.live, p = pending();
    if (p.ok) L.ans[L.cur] = p.val;
    L.mark[L.cur] = 1;
    persist();
    advance();
  }
  function clearResponse() {
    if (!run) return;
    const L = run.live;
    L.ans[L.cur] = null;
    persist();
    const q = run.questions[L.cur];
    run.st = newState(q);
    root.QTYPES.of(q).render($("mkOptions"), q, run.st);
    syncAnswer();
    renderPalette();
    renderTabs();
    announce("Response cleared.");
  }
  function counts(filter) {
    const L = run.live, out = { answered: 0, "not-answered": 0, marked: 0, "answered-marked": 0, "not-visited": 0 };
    L.ids.forEach((_, i) => { if (!filter || filter(i)) out[stateOf(i)]++; });
    return out;
  }
  // The confirmation inside the page (a modal <dialog>): counts per section.
  function askSubmit() {
    if (!run) return;
    const p = pending();
    const rows = run.sections.map((s, si) => {
      if (!run.live.sec.includes(si)) return "";
      const c = counts(i => run.live.sec[i] === si);
      return `<tr><th scope="row">${esc(s.name)}</th><td data-label="Answered">${c.answered + c["answered-marked"]}</td><td data-label="Not answered">${c["not-answered"] + c.marked}</td><td data-label="Marked">${c.marked + c["answered-marked"]}</td><td data-label="Not visited">${c["not-visited"]}</td></tr>`;
    }).join("");
    showDialog("Submit the paper?",
      (p.changed ? `<p class="mk-warn">The answer on screen isn't saved, so it won't count. Go back and use Save &amp; next to keep it.</p>` : "") +
      `<div class="eh-table-wrap"><table class="eh-table mk-table"><thead><tr><th scope="col">Section</th><th scope="col">Answered</th><th scope="col">Not answered</th><th scope="col">Marked</th><th scope="col">Not visited</th></tr></thead><tbody>${rows}</tbody></table></div>` +
      `<p class="mk-note">Answered questions marked for review are counted as answers. After you submit, you can't change anything.</p>`,
      [{ id: "mkDlgBack", text: "Back to the test", cls: "btn-secondary" }, { id: "mkDlgSubmit", text: "Yes, submit", cls: "btn-primary" }], "mkDlgBack");
  }
  // to: where Leave goes (the practice bar: "home" for the exam picker); the exam's workspace by default.
  let leaveTo = null;
  function askLeave(to) {
    leaveTo = to || null;
    showDialog("Leave the mock?",
      `<p>The timer keeps running while you're away, as in the exam. Your saved answers stay on this device; resume from the exam's page. When the time is up, the paper is submitted with your saved answers.</p>`,
      [{ id: "mkDlgBack", text: "Stay", cls: "btn-secondary" }, { id: "mkDlgLeave", text: "Leave", cls: "btn-primary" }], "mkDlgBack");
  }
  let dlgReturn = null;
  function showDialog(title, body, buttons, focusId) {
    const d = $("mkDialog");
    dlgReturn = document.activeElement;
    $("mkDlgTitle").textContent = title;
    $("mkDlgBody").innerHTML = body;
    $("mkDlgActions").innerHTML = buttons.map(b => `<button type="button" id="${b.id}" class="btn ${b.cls}">${esc(b.text)}</button>`).join("");
    if (typeof d.showModal === "function") { if (!d.open) d.showModal(); } else d.setAttribute("open", "");
    const f = $(focusId);
    if (f) f.focus();
  }
  function closeDialog(restore) {
    const d = $("mkDialog");
    if (d.open && typeof d.close === "function") d.close(); else d.removeAttribute("open");
    if (restore && dlgReturn && document.contains(dlgReturn)) dlgReturn.focus({ preventScroll: true });
    dlgReturn = null;
  }
  function leave() {
    if (!run) return;
    const to = leaveTo;
    leaveTo = null;
    account();
    run.live.left = true;
    persist();
    stop();
    if (to === "home") root.WORKSPACE.showPicker(); else root.WORKSPACE.openExam(pack.id);
  }
  function stop() {
    commitStudy();
    if (run && run.timer) clearInterval(run.timer);
    run = null;
  }

  // ── Marking and results ──
  // An entry for history from the questions and the saved answers.
  function score(p, paper, live, questions, sections, auto) {
    const C = ctx(p);
    const items = questions.map((q, i) => {
      const sec = sections[live.sec[i]], sch = root.PYQ ? root.PYQ.schemeFor(q, schemeOf(p, sec)) : schemeOf(p, sec), max = root.SCORING.maxMarks(sch), a = live.ans[i];
      const given = a !== null && a !== undefined;
      let res = null;
      if (given) res = root.QTYPES.result(q, Object.assign(root.QTYPES.of(q).fromSaved(a), { hinted: false }));
      const m = root.SCORING.marks(given ? res : null, sch);
      const kind = !given || m.kind === "blank" ? "blank" : res.correct || m.kind === "correct" ? "correct" : m.kind === "partial" ? "partial" : "wrong";
      return { q, i, si: live.sec[i], a: given ? a : null, marks: m.marks, max, kind, secs: Math.round((live.qMs[i] || 0) / 1000), marked: !!live.mark[i], ch: C.chapter[q._section] };
    });
    const sum = (list) => {
      const o = { n: list.length, att: 0, cor: 0, wrong: 0, part: 0, marks: 0, max: 0 };
      for (const x of list) {
        o.max += x.max;
        if (x.kind === "blank") continue;
        o.att++; o.marks += x.marks;
        if (x.kind === "correct") o.cor++; else if (x.kind === "partial") o.part++; else o.wrong++;
      }
      o.marks = round2(o.marks); o.max = round2(o.max);
      return o;
    };
    const total = sum(items);
    const secOut = sections.map((s, si) => Object.assign({ id: s.id, name: s.name, subject: s.subject, secs: Math.round((live.secMs[si] || 0) / 1000) }, sum(items.filter(x => x.si === si)))).filter(s => s.n);
    const subjOut = [];
    for (const x of items) {
      const k = x.ch ? x.ch.subject : "other";
      let e = subjOut.find(s => s.id === k);
      if (!e) { e = { id: k, name: (x.ch && C.subjectName[k]) || k, list: [] }; subjOut.push(e); }
      e.list.push(x);
    }
    const subjects = subjOut.map(e => Object.assign({ id: e.id, name: e.name }, sum(e.list)));
    const series = {};
    for (const x of items) {
      const k = x.ch && x.ch.series;
      if (!k) continue;
      const e = series[k] || (series[k] = { marks: 0, max: 0 });
      e.marks += x.kind === "blank" ? 0 : x.marks; e.max += x.max;
    }
    for (const e of Object.values(series)) { e.marks = round2(e.marks); e.max = round2(e.max); e.f = e.max > 0 ? Math.round(Math.max(0, Math.min(1, e.marks / e.max)) * 10000) / 10000 : 0; }
    const q = qualifyingOf(p, paper);
    const fm = fullMax(p, paper);
    let qual = null;
    if (q) {
      const need = round2(total.max * q.minPercent / 100);
      qual = { minPercent: q.minPercent, need, got: total.marks, max: total.max, ok: total.marks >= need - 1e-9, fullNeed: q.minMarks, fullMax: fm };
      if (q.kind === "eligibility") qual.kind = "eligibility";
    }
    // A full-length mock's own marks on the paper (with the estimate caveat on
    // screen); a mini mock gets no figure scaled up to the full paper.
    const est = !live.mini && total.max > 0 ? { marks: Math.round(Math.max(0, total.marks) / total.max * fm), max: fm } : null;
    const cv = coverage(p, paper);
    const end = Math.min(now(), live.endsAt);
    return {
      id: live.id, date: root.localDateString(new Date(live.startedAt)), at: new Date(live.startedAt).toISOString(), paper: paper.key, label: live.label,
      mini: !!live.mini, n: questions.length, want: live.want, minutes: live.minutes, usedSecs: Math.max(0, Math.round((end - live.startedAt) / 1000)), auto: !!auto,
      total, sections: secOut, subjects, series, qual, est, cov: { n: cv.n, K: cv.K }, pyq: paper.pyq || undefined,
      items: items.map(x => [x.q._id, x.si, x.a, Math.round(x.marks * 10000) / 10000, x.kind[0], x.secs, x.marked ? 1 : 0]),
    };
  }
  function finish(opts) {
    if (!run) return;
    const o = opts || {};
    closeDialog(false);
    account();
    const r = run, p = P().get(r.pack);
    stop();
    const entry = score(p, r.paper, r.live, r.questions, r.sections, o.auto);
    const s = readStore(p.id);
    s.live = null;
    s.done = s.done.filter(e => e.id !== entry.id).concat([entry]);
    writeStore(p.id, s);
    // The daily goal's counts, seen lists and weak spots, as a practice set's.
    const answered = r.questions.map((q, i) => ({ q, kind: entry.items[i][4] })).filter(x => x.kind !== "b");
    if (root.RUNNER && root.RUNNER.recordMock) root.RUNNER.recordMock(answered.map(x => ({ q: x.q, correct: x.kind === "c" })));
    // The visit counts (track.js): a mock finished.
    if (root.TRACK) root.TRACK.event("mock_completed", { exam: p.id, value: answered.length });
    const byId = new Map(r.questions.map(q => [q._id, q]));
    showResults(p, entry, byId);
  }
  function showResults(p, entry, byId) {
    pack = p;
    last = { entry, byId };
    renderResults(p, entry, byId);
    root.showScreen("mkResults");
    const h = $("mkResTitle");
    if (!h) return;
    h.focus({ preventScroll: true });
    // Time ran out with a figure's full-size view open (r24, tester Low 2 of r22): the modal made
    // the page inert, so that focus didn't take; the view closes itself once its figure is hidden
    // (core/qtypes.js figZoom), and focus comes here then, unless something else already has it.
    // Still on the view's close button counts as nobody's: the browser moves focus off a closed
    // dialog only at its next style update, after this event.
    // The page also stayed at the figure's scroll, the heading far above the screen (r25, tester
    // Low 1 of r24): showScreen's smooth scroll to the top didn't hold under the modal, so the top
    // comes now, at once, before the focus (and the view's own Back no longer puts the old scroll
    // back, core/qtypes.js push).
    const zoom = document.getElementById("figZoom");
    if (zoom && zoom.open) {
      zoom.addEventListener("close", () => {
        if (!h.isConnected || !h.getClientRects().length) return;
        root.scrollTo({ top: 0, behavior: "instant" });
        const a = document.activeElement;
        if (!a || a === document.body || zoom.contains(a)) h.focus({ preventScroll: true });
      }, { once: true });
    }
  }
  // A language switch with a paper's results open, just finished or a saved one reopened
  // (core/i18n.js redraw, r13): drawn again in the new language, open answers kept open, as
  // core/runner.js redrawResults does for a practice set.
  function redrawResults() {
    if (!last || !pack) return false;
    root.RUNNER.keepOpen($("mkReview"), () => renderResults(pack, last.entry, last.byId));
    return true;
  }
  function reviewPast(id) {
    const e = history(pack.id).find(x => x.id === id);
    if (!e) return;
    const C = ctx(pack);
    const ids = e.items.map(x => x[0]);
    C.store.locate(ids).then(where => C.store.ensureChunks([...new Set(where.filter(Boolean))])).then(list => {
      const byId = new Map();
      for (const d of list) for (const q of d.questions) byId.set(q._id, q);
      return root.EXAM_ROUTER.loadMath().catch(() => null).then(() => showResults(pack, e, byId));
    }).catch(err => {
      console.warn("Mock review didn't load: " + (err && err.stack || err));
      const n = $("pfHomeNote"); if (n) { n.textContent = "That mock's questions couldn't load. Check your connection and try again."; n.hidden = false; }
    });
  }

  function renderResults(p, e, byId) {
    const found = paperOf(p, e.paper);
    const paper = found || { name: e.label, sections: [] };
    // Names come from the pack in the page's language where the paper (and section, subject) is
    // still in it, so a language switch or a saved paper reads as a fresh one would (r13 B1); the
    // entry's saved names are the fallback. The saved entry itself is never changed.
    const secName = (s) => ((found && found.sections.find(x => x.id === s.id)) || s).name;
    const subName = (s) => (s.id !== "other" && ctx(p).subjectName[s.id]) || s.name;
    $("mkResTitle").textContent = (found ? paperLabel(p, found) : e.label) + (e.pyq ? " · results" : " · mock results");
    const bits = [dayText(e.date)];
    if (e.mini) bits.push("Mini mock: " + e.n + " questions");
    if (e.auto) bits.push("Submitted automatically when time ran out");
    $("mkResMeta").textContent = bits.join(" · ");
    const t = e.total;
    const acc = t.att ? Math.round(100 * t.cor / t.att) : 0;
    const tiles = [["Marks", marksText(t.marks) + " of " + t.max, "mkResMarks"], ["Attempted", t.att + " of " + t.n, "mkResAtt"],
      ["Correct", t.cor + (t.part ? " (+" + t.part + " partly)" : ""), "mkResCor"], ["Wrong", t.wrong, "mkResWrong"], ["Unattempted", t.n - t.att, "mkResUn"],
      ["Accuracy", acc + "%", "mkResAcc"], ["Time used", clock(e.usedSecs) + " of " + clock(e.minutes * 60), "mkResTime"]];
    // Marks lost to wrong answers (negative marking) and the time per answered question.
    const lost = round2(-(e.items || []).filter(it => it[4] === "w" && it[3] < 0).reduce((a, it) => a + it[3], 0));
    const answered = (e.items || []).filter(it => it[4] !== "b");
    if (lost > 0) tiles.push(["Marks lost to wrong answers", "−" + lost, "mkResLost"]);
    if (answered.length) tiles.push(["Time per answered question", clock(answered.reduce((a, it) => a + (it[5] || 0), 0) / answered.length), "mkResPerQ"]);
    $("mkResTiles").innerHTML = tiles.map(([a, b, id]) => `<div class="eh-tile" id="${id}"><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("");
    // Qualifying paper: reached or not, shown as qualifying.
    const qual = $("mkResQual");
    if (e.qual && e.qual.kind === "eligibility") {
      const pct = e.qual.max > 0 ? Math.round(1000 * e.qual.got / e.qual.max) / 10 : 0;
      qual.className = "mk-qual " + (e.qual.ok ? "is-ok" : "is-below");
      qual.innerHTML = `<b>${esc(e.qual.ok ? ELIG.ok : ELIG.below)}</b> ` + esc(ELIG.result(marksText(e.qual.got), e.qual.max, pct, e.qual.minPercent, e.qual.need, e.mini));
      qual.hidden = false;
    } else if (e.qual) {
      const pct = e.qual.max > 0 ? Math.round(1000 * e.qual.got / e.qual.max) / 10 : 0;
      qual.className = "mk-qual " + (e.qual.ok ? "is-ok" : "is-below");
      qual.innerHTML = `<b>${e.qual.ok ? "Qualifying mark reached" : "Below the qualifying mark"}.</b> This paper is qualifying: you scored ${esc(marksText(e.qual.got))} of ${esc(e.qual.max)} (${pct}%), and ${e.qual.minPercent}% (${esc(e.qual.need)} marks${e.mini ? " in this mini mock" : ""}) is needed` +
        (e.qual.fullNeed ? `; in the full paper that's ${e.qual.fullNeed} of ${e.qual.fullMax}` : "") + `. Its marks don't count toward the merit list.`;
      qual.hidden = false;
    } else { qual.hidden = true; qual.textContent = ""; }
    const notes = [];
    notes.push("Marks follow the exam's marking scheme for each section" + (paper.sections.some(s => { const m = schemeOf(p, s); return (m.wrong || 0) < 0 || (m.otherwise || 0) < 0; }) ? ", including negative marks for wrong answers" : "") + ". Only saved answers count.");
    const mn = meritNote(p, paper);
    if (mn) notes.push(mn);
    $("mkResNote").textContent = notes.join(" ");
    const estEl = $("mkResEstimate");
    if (e.pyq || (e.qual && e.qual.kind === "eligibility")) { estEl.textContent = ""; estEl.hidden = true; }
    else if (!e.mini && e.est && !e.qual) {
      estEl.textContent = "For the full paper: about " + e.est.marks + " of " + e.est.max + " marks. " + ROUGH;
      estEl.hidden = false;
    } else if (!e.mini && e.qual) { estEl.textContent = ROUGH; estEl.hidden = false; }
    else { estEl.textContent = ""; estEl.hidden = true; }
    const cell = (label, v) => `<td data-label="${esc(label)}">${esc(v)}</td>`;
    const secRows = e.sections.map(s => `<tr><th scope="row">${esc(secName(s))}</th>${cell("Questions", s.n)}${cell("Attempted", s.att)}${cell("Correct", s.cor + (s.part ? " +" + s.part : ""))}${cell("Wrong", s.wrong)}${cell("Unattempted", s.n - s.att)}${cell("Marks", marksText(s.marks) + " / " + s.max)}${cell("Time", clock(s.secs))}</tr>`).join("");
    const subRows = e.subjects.map(s => `<tr><th scope="row">${esc(subName(s))}</th>${cell("Questions", s.n)}${cell("Attempted", s.att)}${cell("Correct", s.cor + (s.part ? " +" + s.part : ""))}${cell("Wrong", s.wrong)}${cell("Accuracy", (s.att ? Math.round(100 * s.cor / s.att) : 0) + "%")}${cell("Marks", marksText(s.marks) + " / " + s.max)}</tr>`).join("");
    $("mkResBreak").innerHTML =
      `<div class="eh-table-wrap"><table class="eh-table mk-table" id="mkResSections"><caption>By section</caption><thead><tr><th scope="col">Section</th><th scope="col">Questions</th><th scope="col">Attempted</th><th scope="col">Correct</th><th scope="col">Wrong</th><th scope="col">Unattempted</th><th scope="col">Marks</th><th scope="col">Time</th></tr></thead><tbody>${secRows}</tbody></table></div>` +
      (e.subjects.length > 1 || e.subjects.length !== e.sections.length
        ? `<div class="eh-table-wrap"><table class="eh-table mk-table" id="mkResSubjects"><caption>By subject</caption><thead><tr><th scope="col">Subject</th><th scope="col">Questions</th><th scope="col">Attempted</th><th scope="col">Correct</th><th scope="col">Wrong</th><th scope="col">Accuracy</th><th scope="col">Marks</th></tr></thead><tbody>${subRows}</tbody></table></div>` : "") +
      topicTable(p, e, byId) + (e.qual && e.qual.kind === "eligibility" ? weakHtml(p, e, byId) + publishedHtml(p) : "");
    // Review, by section.
    // A section the pack no longer has: its name as saved (r14 F4). e.sections keeps only the sections
    // with questions, in paper order, which are the items' section numbers in order; else "Section n".
    const used = [...new Set(e.items.map(it => it[1]))].sort((a, b) => a - b);
    const savedSec = (si) => (used.length === (e.sections || []).length ? e.sections[used.indexOf(si)] : null) || {};
    const groups = [];
    // A past paper's review shows the printed numbers, as its palette did (printedNums); a question no
    // longer in the bank has none to show, so it gets a dash rather than a place that could be another's.
    const qs = e.items.map(it => byId.get(it[0]));
    const nums = printedNums(!!e.pyq, qs.filter(Boolean)) ? qs.map(q => (q ? q._pyq.n : "–")) : null;
    e.items.forEach((it, i) => {
      const si = it[1];
      let g = groups.find(x => x.si === si);
      if (!g) { g = { si, name: (paper.sections[si] || {}).name || savedSec(si).name || say("mk.sectionN", { n: si + 1 }, "Section " + (si + 1)), html: [] }; groups.push(g); }
      g.html.push(reviewItem(p, byId.get(it[0]), it, i, paper.sections[si], nums ? nums[i] : i + 1));
    });
    $("mkReview").innerHTML = groups.map(g => `<section class="mk-review-sec"><h3 class="mk-sub">${esc(g.name)}</h3><ol class="pf-review mk-review-list">${g.html.join("")}</ol></section>`).join("");
  }
  // By topic (chapter): questions, attempted, correct, wrong, marks, time; in syllabus order.
  function topicTable(p, e, byId) {
    const C = ctx(p), rows = new Map();
    for (const it of e.items || []) {
      const q = byId && byId.get(it[0]);
      const ch = q && C.chapter[q._section];
      if (!ch) continue;
      const r = rows.get(ch.id) || { name: ch.name, n: 0, att: 0, cor: 0, wrong: 0, marks: 0, max: 0, secs: 0 };
      r.n++; r.secs += it[5] || 0; r.max += maxOf(p, (paperOf(p, e.paper) || { sections: [] }).sections[it[1]] || {});
      if (it[4] !== "b") { r.att++; r.marks += it[3]; if (it[4] === "c") r.cor++; else if (it[4] === "w") r.wrong++; }
      rows.set(ch.id, r);
    }
    if (rows.size < 2) return "";
    const cell = (label, v) => `<td data-label="${esc(label)}">${esc(v)}</td>`;
    const rank = C.all || C.order;   // a full paper's topics needn't be practice ones
    const body = [...rows.entries()].sort((a, b) => rank.indexOf(a[0]) - rank.indexOf(b[0])).map(([, r]) =>
      `<tr><th scope="row">${esc(r.name)}</th>${cell("Questions", r.n)}${cell("Attempted", r.att)}${cell("Correct", r.cor)}${cell("Wrong", r.wrong)}${cell("Marks", marksText(r.marks) + " / " + round2(r.max))}${cell("Time", clock(r.secs))}</tr>`).join("");
    return `<div class="eh-table-wrap"><table class="eh-table mk-table" id="mkResTopics"><caption>By topic</caption><thead><tr><th scope="col">Topic</th><th scope="col">Questions</th><th scope="col">Attempted</th><th scope="col">Correct</th><th scope="col">Wrong</th><th scope="col">Marks</th><th scope="col">Time</th></tr></thead><tbody>${body}</tbody></table></div>`;
  }
  // The topics that cost the most marks (share of their marks below WEAK_BELOW, the lowest first),
  // each with a button to practise it (core/runner.js chapter practice).
  function weakTopics(p, e, byId) {
    const C = ctx(p), rows = new Map(), paper = paperOf(p, e.paper) || { sections: [] };
    for (const it of e.items || []) {
      const q = byId && byId.get(it[0]);
      const ch = q && C.chapter[q._section];
      if (!ch) continue;
      const r = rows.get(ch.id) || { id: ch.id, name: ch.name, marks: 0, max: 0, n: 0 };
      r.n++; r.max += maxOf(p, paper.sections[it[1]] || {});
      if (it[4] !== "b") r.marks += it[3];
      rows.set(ch.id, r);
    }
    return [...rows.values()].filter(r => r.max > 0 && r.marks / r.max < WEAK_BELOW && C.order.includes(r.id))
      .sort((a, b) => a.marks / a.max - b.marks / b.max || b.max - a.max).slice(0, WEAK_MAX);
  }
  function weakHtml(p, e, byId) {
    const list = weakTopics(p, e, byId);
    return `<section class="mk-weak" id="mkResWeak"><h3 class="mk-sub">${esc(ELIG.weakTitle)}</h3>` +
      (list.length ? `<p class="mk-note">${esc(ELIG.weakIntro)}</p><ul class="mk-weak-list">` +
        list.map(r => `<li><span class="mk-weak-name">${esc(r.name)}</span> <span class="mk-weak-marks">${esc(marksText(round2(r.marks)) + " / " + round2(r.max))}</span>` +
          ` <button type="button" class="btn btn-secondary mk-weak-go" data-mk-practise="${esc(r.id)}">${esc(ELIG.weakGo)}</button></li>`).join("") + `</ul>`
        : `<p class="mk-note">${esc(ELIG.weakNone)}</p>`) + `</section>`;
  }
  // The conducting body's own figures (pack.json results: published, cutoffs), each with its year; nothing predicted.
  function publishedHtml(p) {
    const R = p.json.results || {}, pub = Array.isArray(R.published) ? R.published : [];
    if (!pub.length && !R.cutoffs) return "";
    const src = (id) => (((p.json.facts || {}).sources || {})[id] || {}).url || "";
    const cut = R.cutoffs && src(R.cutoffs.source) ? `<p class="mk-note"><a href="${esc(src(R.cutoffs.source))}" target="_blank" rel="noopener">${esc(ELIG.cutoffs(R.cutoffs.year))}</a></p>` : "";
    return `<section class="mk-published" id="mkResPublished"><h3 class="mk-sub">${esc(ELIG.publishedTitle)}</h3>` +
      pub.map(r => `<p class="mk-note">${esc(ELIG.published(r))}</p>`).join("") + cut + `</section>`;
  }
  function reviewItem(p, q, it, i, sec, num) {
    const kind = { c: "correct", w: "wrong", p: "partial", b: "blank" }[it[4]] || "blank";
    const marks = it[3], secs = it[5], marked = !!it[6];
    if (!q) return `<li class="pf-review-item pf-skipped"><details><summary><span class="pf-review-num">${esc(num)}</span><span class="pf-review-status">This question is no longer in our bank</span></summary></details></li>`;
    const t = root.QTYPES.of(q), a = it[2];
    const C = ctx(p), ch = C.chapter[q._section];
    const status = kind === "blank" ? "Not answered" : kind === "correct" ? "Correct" : kind === "partial" ? "Partly right" : "Wrong";
    const cls = kind === "blank" ? "skipped" : kind;
    const saved = a === null || a === undefined ? null : t.fromSaved(a);
    const rec = Object.assign({}, q, root.QTYPES.recordExtra(q) || {}, saved ? { picked: saved.picked, response: saved.response, isCorrect: kind === "correct" } : { picked: null, response: null, isCorrect: false });
    const yours = saved ? t.yourAnswer(rec) : "";
    const rightAns = t.rightAnswer(rec);
    return `<li class="pf-review-item pf-${cls}" data-mk-item="${i}"><details><summary><span class="pf-review-num">${esc(num)}</span>` +
      `<span class="pf-review-status">${esc(status)}${marked ? " · marked for review" : ""}</span>` +
      `<span class="pf-review-chapter">${esc(ch ? ch.name : "")} · ${esc(clock(secs))}</span>` +
      `<span class="pf-review-marks">${esc(signed(marks))}</span></summary>` +
      `<div class="detail-body">` + (q.passage ? `<div class="passage pf-passage">${root.QTYPES.get("set").stimulusHtml(q)}</div>` : "") +
      `<p class="question-text">${root.QTYPES.stemHtml(q)}</p>` +
      `<div class="detail-options">${t.reviewOptionsHtml(rec, !saved, yours == null ? "" : String(yours), rightAns == null ? "" : String(rightAns))}</div>` +
      `<div class="feedback-explanation"><b>Explanation.</b> ${root.QTYPES.bothHtml(q, "explanation")}</div>` + (root.PYQ ? root.PYQ.disputeHtml(q) : "") +
      (root.REPORT ? root.REPORT.linkHtml({ id: q._id, rev: q._rev, pack: p.id }) : "") + `</div></details></li>`;
  }

  // The chart's diamonds (script.js renderProgressChart): one entry per
  // finished full-length mock, with its fraction per score series (marks of
  // the marks available in that series, negative totals at 0). Mini mocks
  // stay off the chart (coordinator, release test bug 2): on the pack's scale
  // their share would read as a full-paper score; they keep their actual
  // marks in the history.
  function chartTests(p) {
    if (!p || p.id === "sat") return [];
    // Previous year papers (e.pyq) stay off the chart: history only.
    return history(p.id).filter(e => !e.mini && !e.pyq && typeof e.date === "string" && e.series && typeof e.series === "object").map(e => ({
      date: e.date, mock: true, label: e.label, mini: !!e.mini,
      sections: Object.fromEntries(Object.entries(e.series).filter(([, v]) => v && Number.isFinite(v.f)).map(([k, v]) => [k, { f: v.f }])),
    }));
  }
  // Whether a pack offers mocks (its practice is ready).
  // "Practise" under What to practise next: a set on that topic, at the student's level.
  function practiseTopic(chapter) {
    if (!pack || !root.RUNNER) return;
    const C = ctx(pack), ch = C.chapter[chapter];
    if (!ch) return;
    root.RUNNER.start({ pack: pack.id, series: ch.series, chapters: [chapter], difficulty: "auto", label: ch.name + " · Auto", name: { chapter, tail: "Auto" } });
  }
  function available(p) { return !!(p && p.id !== "sat" && root.RUNNER && root.RUNNER.hasContent(p.id)); }

  // ── Wiring ──
  // The practice bar on the mock's screens (index.html .pbar): during the paper
  // the logo and Dashboard ask as Leave does (the same dialog; the timer keeps
  // running); on the start and results screens they go straight there.
  document.addEventListener("click", (e) => {
    const bar = e.target.closest && e.target.closest("#mkIntro [data-pbar], #mkTest [data-pbar], #mkResults [data-pbar]");
    if (!bar) return;
    if (bar.tagName === "A" && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return;
    e.preventDefault();
    const to = bar.dataset.pbar === "home" ? "home" : "dash";
    if (run && !$("mkTest").hidden) askLeave(to);
    else if (to === "home") root.WORKSPACE.showPicker();
    else if (pack) root.WORKSPACE.openExam(pack.id);
  });
  document.addEventListener("click", (e) => {
    const el = e.target.closest && e.target.closest("[data-mk-open],[data-mk-resume],[data-mk-review],[data-mk-practise],[data-mk-q],[data-mk-sec],#mkIntroStart,#mkIntroBack,#mkSaveNext,#mkMarkNext,#mkClear,#mkPrev,#mkNext,#mkSubmitBtn,#mkLeave,#mkDlgBack,#mkDlgSubmit,#mkDlgLeave,#mkResHome,#mkResReview");
    if (!el) return;
    if (el.dataset.mkOpen) { if (!pack && root.RUNNER) pack = root.RUNNER.pack(); open(el.dataset.mkOpen); return; }
    if (el.dataset.mkResume) { if (!pack && root.RUNNER) pack = root.RUNNER.pack(); resume(el.dataset.mkResume); return; }
    if (el.dataset.mkReview) { if (!pack && root.RUNNER) pack = root.RUNNER.pack(); reviewPast(el.dataset.mkReview); return; }
    if (el.dataset.mkPractise) { practiseTopic(el.dataset.mkPractise); return; }
    if (el.id === "mkIntroStart") startFromIntro();
    else if (el.id === "mkIntroBack") root.WORKSPACE.openExam(pack.id);
    else if (el.id === "mkResHome") root.WORKSPACE.openExam(pack.id);
    else if (el.id === "mkResReview") { const r = $("mkReviewTitle"); if (r) { r.scrollIntoView({ block: "start" }); r.focus({ preventScroll: true }); } }
    if (!run) return;
    if (el.dataset.mkQ !== undefined) go(Number(el.dataset.mkQ));
    else if (el.dataset.mkSec !== undefined) {
      const si = Number(el.dataset.mkSec), L = run.live;
      const idx = L.sec.map((x, i) => (x === si ? i : -1)).filter(i => i >= 0);
      const firstOpen = idx.find(i => stateOf(i) === "not-visited" || stateOf(i) === "not-answered");
      // Focus moves to that section's question (renderQuestion), so Enter then saves it.
      go(firstOpen !== undefined ? firstOpen : idx[0]);
    } else if (el.id === "mkSaveNext") saveNext();
    else if (el.id === "mkMarkNext") markNext();
    else if (el.id === "mkClear") clearResponse();
    else if (el.id === "mkPrev") { const n = prevIndex(run.live.cur, -1); if (n) go(n.j); }
    else if (el.id === "mkNext") { const n = prevIndex(run.live.cur, 1); if (n) go(n.j); }
    else if (el.id === "mkSubmitBtn") askSubmit();
    else if (el.id === "mkLeave") askLeave();
    else if (el.id === "mkDlgBack") closeDialog(true);
    else if (el.id === "mkDlgSubmit") finish({ auto: false });
    else if (el.id === "mkDlgLeave") { closeDialog(false); leave(); }
  });
  // Keys: letters or digits choose (Shift+letter crosses out), Enter saves and
  // moves on; typed answers: just type, Enter saves. Esc closes the dialog
  // (the browser's own); it never leaves the mock.
  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const scr = $("mkTest");
    if (!scr || scr.hidden || !run || document.querySelector("dialog[open]")) return;
    const t = e.target;
    const inBox = !!(t && (t.id === "sprInput" || t.id === "sprDen") && scr.contains(t));
    // A typed answer: Enter in the box saves and moves on (the fraction's
    // denominator box handles its own Enter through QTYPES' enter, and marks it
    // handled, so it isn't seen here); other keys are the box's.
    if (inBox) { if (e.key === "Enter") { e.preventDefault(); if (!e.repeat) saveNext(); } return; }
    if (t && (t.tagName === "INPUT" || t.tagName === "SELECT" || t.tagName === "TEXTAREA")) return;
    const q = run.questions[run.live.cur], type = root.QTYPES.of(q);
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (type.typed && /^[0-9.\/-]$/.test(e.key)) {
      const box = $("mkOptions").querySelector("#sprInput");
      if (box && !box.disabled) box.focus({ preventScroll: true });
      return;
    }
    const keys = type.typed ? {} : root.QTYPES.optionKeys(type.choices(q));
    if (keys[key] !== undefined) {
      e.preventDefault();
      if (e.shiftKey && /^[a-z]$/.test(key)) strike(keys[key]); else select(keys[key]);
      return;
    }
    if (e.key === "Enter") {
      if (t && t.closest && t.closest("button, a, summary") && !t.classList.contains("option")) return;
      e.preventDefault();
      if (!e.repeat) saveNext();
    }
  });
  // The dialog closed by Esc: focus back where it was.
  document.addEventListener("close", (e) => { if (e.target && e.target.id === "mkDialog" && dlgReturn) { const r = dlgReturn; dlgReturn = null; if (document.contains(r)) r.focus({ preventScroll: true }); } }, true);
  // Leaving the page mid-mock: save the time spent so far (the answers are saved already).
  root.addEventListener("pagehide", () => { if (run) { account(); persist(); commitStudy(); } });
  root.addEventListener("beforeunload", () => commitStudy());
  document.addEventListener("visibilitychange", () => { if (document.hidden) pauseStudy(); else resumeStudy(); });
  // A language switch mid-paper: the answer area is skipped by core/i18n.js, so its labels, the
  // choice-type instruction and count, and "Not saved yet" are drawn again here, keeping the picks
  // (renderQuestion would start the question afresh). A typed box is left as it is, mid-entry.
  if (root.I18N && typeof root.I18N.onChange === "function") root.I18N.onChange(() => {
    const scr = $("mkTest");
    if (!run || !scr || scr.hidden) return;
    const q = run.questions[run.live.cur], t = root.QTYPES.of(q), box = $("mkOptions");
    $("mkStimulus").setAttribute("aria-label", root.QTYPES.say(q, "common.passage", "Shared passage"));
    if (!t.typed) { box.setAttribute("aria-label", root.QTYPES.say(q, "common.answerChoices", "Answer choices")); t.render(box, q, run.st); }
    syncAnswer();
    // The paper's title, its section names (tabs, palette, question line) and the question's text
    // (its previous-year source line, core/pyq.js labelFor) are drawn again too. After every
    // listener has run: core/exam-packs.js rebuilds the pack's subject names, which a section
    // without a name of its own is named for, in its own listener, registered after this one.
    Promise.resolve().then(relabelTest);
  });
  function relabelTest() {
    const scr = $("mkTest");
    if (!run || !scr || scr.hidden || !pack || pack.id !== run.pack) return;
    try {
      const L = run.live, fresh = paperOf(pack, L.paper);
      if (fresh && Array.isArray(fresh.sections)) {
        run.sections = run.sections.map((s, i) => { const f = fresh.sections[i]; return f && f.id === s.id && f.name ? { ...s, name: f.name } : s; });
      }
      $("mkTitle").textContent = titleText(L, fresh);
      const q = run.questions[L.cur], sec = run.sections[L.sec[L.cur]];
      if (sec) $("mkQSec").textContent = sec.name;
      if (q.passage) $("mkStimulus").innerHTML = root.QTYPES.get("set").stimulusHtml(q);
      $("mkQText").innerHTML = root.QTYPES.stemHtml(q);
      renderTabs();
      renderPalette();
    } catch (err) { console.warn("Mock relabel after a language change: " + (err && err.message || err)); }
  }
  // The paper hidden by any other route (Settings' exam switch, Back to the
  // picker): the mock is left as with Leave (saved, its countdown running) and
  // its study clock stops; Submit and Leave have stopped it already.
  (function watchTest() {
    const scr = $("mkTest");
    if (!scr || typeof MutationObserver !== "function") return;
    new MutationObserver(() => {
      if (!scr.hidden || !run) return;
      account();
      run.live.left = true;
      persist();
      stop();
    }).observe(scr, { attributes: true, attributeFilter: ["hidden"] });
  })();

  root.MOCK = {
    papers, plan, planFromCounts, coverage, homeHtml, afterHome, open, startPlan, history, chartTests, available, score, fullMax, qualifyingOf, weakTopics,
    state: () => run, last: () => last, intro: () => intro, ROUGH, STATES,
    states: () => (run ? run.live.ids.map((_, i) => stateOf(i)) : []),
    keyOf, pack: () => pack, markingText, redrawResults,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = root.MOCK;
})(typeof self !== "undefined" ? self : globalThis);
