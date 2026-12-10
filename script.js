const landing = document.getElementById("landing");
const quiz = document.getElementById("quiz");
const results = document.getElementById("results");
const sectionCards = document.querySelectorAll(".section-card");
const sectionLabel = document.getElementById("sectionLabel");
const qNumEl = document.getElementById("qNum");
const qTotalEl = document.getElementById("qTotal");
const progressFill = document.getElementById("progressFill");
const passageBox = document.getElementById("passageBox");
const figureBox = document.getElementById("figureBox");
const questionText = document.getElementById("questionText");
const optionsEl = document.getElementById("options");
const stimulusPane = document.getElementById("stimulusPane");
const itemPane = document.getElementById("itemPane");
const submitBtn = document.getElementById("submitBtn");
const nextBtn = document.getElementById("nextBtn");
const feedback = document.getElementById("feedback");
const feedbackIcon = document.getElementById("feedbackIcon");
const feedbackTitle = document.getElementById("feedbackTitle");
const feedbackExpl = document.getElementById("feedbackExpl");
const backBtn = document.getElementById("backBtn");
const resultEmoji = document.getElementById("resultEmoji");
const resultTitle = document.getElementById("resultTitle");
const scoreCorrect = document.getElementById("scoreCorrect");
const scoreTotal = document.getElementById("scoreTotal");
const scorePct = document.getElementById("scorePct");
const scoreBarInner = document.getElementById("scoreBarInner");
const resultMsg = document.getElementById("resultMsg");
const againBtn = document.getElementById("againBtn");
const menuBtn = document.getElementById("menuBtn");
const reviewList = document.getElementById("reviewList");
const setTimerEl = document.getElementById("setTimer");
const loading = document.getElementById("loading");
const loadingText = document.getElementById("loadingText");
const loadingSpinner = document.getElementById("loadingSpinner");
const loadingError = document.getElementById("loadingError");
const loadingRetry = document.getElementById("loadingRetry");
const loadingBack = document.getElementById("loadingBack");
const onboarding = document.getElementById("onboarding");
// The exam picker and the workspace of an exam without runnable practice
// (platform E1.8, core/workspace.js).
const examPicker = document.getElementById("examPicker");
const examHome = document.getElementById("examHome");
const questionCard = document.getElementById("questionCard");
const testIntro = document.getElementById("testIntro");
const testBreak = document.getElementById("testBreak");
const moduleReview = document.getElementById("moduleReview");
const testReport = document.getElementById("testReport");
const testTimerWrap = document.getElementById("testTimerWrap");

// The exam's facts come from its pack: packs/sat/pack.json, registered by
// packs/sat/pack.js, with core/exam-packs.js building these views. Each view
// keeps the name, shape and key order script.js has always used.
const PACK_VIEWS = EXAM_PACKS.views(EXAM_PACKS.active().id);

// Topics with no question at or above the difficulty floor in this data
// release (SAT 2026-11-21: Foundations, arithmetic and numbers, all easy since
// the Math quality retag) are hidden: not in topic lists, the practice dialog,
// test domains or the study plan; a saved choice or planned set naming one
// drops it. The counts are the content manifest's (build-bank.js, levels per
// chunk), so nothing is fetched to know; a topic it gives no counts for shows.
// Lookups (names, sections, domains of a topic) keep every topic.
const HIDDEN_TOPICS = (() => {
  const out = new Set();
  try {
    const ok = (window.VARIETY && window.VARIETY.servable) || (d => d !== "easy");
    for (const c of LOADER.forPack(EXAM_PACKS.active().id).manifest.chunks) {
      for (const [t, lv] of Object.entries(c.levels || {})) if (!Object.entries(lv || {}).some(([d, n]) => n > 0 && ok(d))) out.add(t);
    }
  } catch (_) {}
  return out;
})();
const shownTopic = (t) => !HIDDEN_TOPICS.has(t);
// A domain list without hidden topics; a domain left with none goes.
const shownDomains = (list) => list.map(d => ({ ...d, topics: d.topics.filter(shownTopic) })).filter(d => d.topics.length);

const SECTION_LABELS = PACK_VIEWS.sectionLabels; // rw, reading, writing, math, mixed
// Layout breakpoints (match styles.css): phones scroll one column with the
// floating Submit bar; from 768px the quiz has fixed top and bottom bars;
// from 1024px a passage or figure sits beside the question.
const media = (q) => (window.matchMedia ? window.matchMedia(q) : null);
const PHONE_QUERY = media("(max-width: 767.98px)");
const SHELL_QUERY = media("(min-width: 768px)");

const QUESTIONS_PER_SET = PACK_VIEWS.practice.questionsPerSet; // 10
const NEXT_GUARD_MS = 400;
let nextShownAt = 0; // when the Next button last appeared (see the nextBtn click guard)

// Someone who used the app before onboarding existed has real saved progress
// (scores, mistakes or seen questions); they skip the first-run screen. Study
// time alone doesn't count.
const IS_RETURNING_USER = (() => {
  try {
    return ["sat-prep-history", "sat-prep-scores", "sat-prep-mistakes", "sat-prep-seen"]
      .some(k => localStorage.getItem(k) !== null);
  } catch (_) { return false; }
})();


const TOPIC_NAMES = PACK_VIEWS.topicNames;
const TOPIC_ICONS = PACK_VIEWS.topicIcons;

// Speed-solving tips per topic — shown in feedback after every question.
const TOPIC_TIPS = PACK_VIEWS.topicTips;

// Fallback topic-based difficulty for hand-written questions (questions.js) that don't have _difficulty.
const TOPIC_DIFFICULTY = PACK_VIEWS.topicDifficulty;

// Which section each topic belongs to (topics never span sections): reading,
// writing, math, as the data files are split.
// The test has one Reading and Writing section; its questions still live in the
// reading and writing data files, under the same topic keys as before. So
// SECTION_TOPICS also has rw (reading then writing), and TOPIC_SECTION maps a
// topic to reading, writing or math, never rw.
const SECTION_TOPICS = Object.fromEntries(Object.entries(PACK_VIEWS.sectionTopics).map(([k, v]) => [k, v.filter(shownTopic)]));
const TOPIC_SECTION = PACK_VIEWS.topicSection;

// Content domains of the digital test. Reading and Writing sets and test
// modules are ordered by domain in this order, as on the real test; in a test
// module, questions of one type (topic) are grouped in the order listed here.
// Each is { key, name, topics }; TOPIC_DOMAIN maps a topic to its domain object.
const RW_DOMAINS = shownDomains(PACK_VIEWS.domains.rw);     // craft, info, conventions, expression
const MATH_DOMAINS = shownDomains(PACK_VIEWS.domains.math); // algebra, advanced, psda, geometry
// (A hidden topic still maps to its pack domain.)
const TOPIC_DOMAIN = { ...PACK_VIEWS.topicDomain };
for (const d of RW_DOMAINS.concat(MATH_DOMAINS)) for (const t of d.topics) TOPIC_DOMAIN[t] = d;
const RW_DOMAIN_ORDER = Object.fromEntries(RW_DOMAINS.map((d, i) => [d.key, i]));

// Reading and Writing questions in domain order (stable within a domain).
function orderByDomain(questions) {
  return questions.map((q, i) => ({ q, i }))
    .sort((a, b) => domainRank(a.q) - domainRank(b.q) || a.i - b.i)
    .map(x => x.q);
}
function domainRank(q) {
  const d = TOPIC_DOMAIN[topicFor(q)];
  return d && RW_DOMAIN_ORDER[d.key] !== undefined ? RW_DOMAIN_ORDER[d.key] : 99;
}

// How a question is answered (core/qtypes.js): its qtype when it has one,
// else typed (_spr, numeric) or a single choice (mcq-single).
function qtypeOf(q) { return QTYPES.of(q); }
function isSpr(q) { return qtypeOf(q).name === "numeric"; }

function difficultyFor(q) {
  if (!q) return "medium";
  if (q._difficulty) return q._difficulty;
  const topic = topicFor(q);
  return TOPIC_DIFFICULTY[topic] || "medium";
}

function difficultyLabel(d) {
  return d === "easy" ? "Easy" : d === "hard" ? "Hard" : "Medium";
}

// The difficulty floor (core/variety.js, owner 2026-11-20): no question below
// medium is served in any mode. The data keeps its easy questions; every pool
// below asks servable(q), and every difficulty asked for goes through floor.
const DIFF_FLOOR = window.VARIETY || {
  servable: d => d !== "easy", floor: d => (d === "easy" ? "medium" : d), choices: l => l.filter(d => d !== "easy"),
  floorMix: m => { const o = { ...m }; o.medium = (o.medium || 0) + (o.easy || 0); delete o.easy; return o; },
};
function servable(q) { return DIFF_FLOOR.servable(difficultyFor(q)); }
// A loaded list's servable questions, worked out once per list (a section's byTopic lists don't change once loaded).
const servableLists = new WeakMap();
function servableOf(list) {
  let s = servableLists.get(list);
  if (!s) { s = list.filter(servable); servableLists.set(list, s); }
  return s;
}
// Levels of weak spots noted on this device (noteWeakSpotLevels): device
// only, never synced, nothing about the student (question IDs and their
// level); shared with core/runner.js (pack IDs: { pack: level }). Kept apart
// from the weak spots themselves so that opening the app rewrites no saved
// progress (tests/exam-routing-test.js "byte for byte").
const WEAK_LEVELS_KEY = "satprep:weak-levels";
// Noted for a weak spot whose question left the bank in a content release
// (not in the loaded data, not renamed): never due; the next review drops it.
const RETIRED_LEVEL = "retired";
// The SAT levels are noted against one data release: WEAK_LEVELS_VERSION_KEY
// holds the data version (sw.js DATA_VERSION) they were read from. A content
// release can change a question's level (the 2026-11-21 Math retag made 6,814
// medium or hard questions easy) or rename or retire it, so levels noted
// against another version are not used, and are noted again once the
// questions load (checkWeakSpotLevels). Pack entries ({ pack: level },
// core/runner.js) are kept as they are.
const WEAK_LEVELS_VERSION_KEY = "_v";
let weakLevelsCache = null;
function weakLevelsRaw() {
  try { const v = JSON.parse(localStorage.getItem(WEAK_LEVELS_KEY) || "{}"); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; } catch (_) { return {}; }
}
// SAT levels noted against the data now loaded ({} when noted against another).
function weakLevels() {
  if (weakLevelsCache) return weakLevelsCache;
  const raw = weakLevelsRaw();
  weakLevelsCache = raw[WEAK_LEVELS_VERSION_KEY] === CONTENT.version ? raw : {};
  return weakLevelsCache;
}
// The level of a weak spot's question in the loaded data: the question itself,
// or the question it was renamed to (renames.json, once fetched); null when
// neither is loaded.
function loadedLevel(id) {
  let q = questionById(id);
  if (!q && renameMapNow && Object.prototype.hasOwnProperty.call(renameMapNow, id)) q = questionById(renameMapNow[id]);
  return q ? difficultyFor(q) : null;
}
// A weak spot below the floor. The loaded question (or its rename target)
// decides when there is one; else the level noted on this device against this
// data version; else lv saved with the miss (it may be from older data); an
// unknown one isn't counted as below. x: the saved entry or an ID.
function knownBelowFloor(x) {
  const id = typeof x === "string" ? x : x && x.id;
  const now = loadedLevel(id);
  if (now) return !DIFF_FLOOR.servable(now);
  const noted = weakLevels()[id];
  if (noted === RETIRED_LEVEL) return true;   // its question left the bank: nothing to review
  if (typeof noted === "string") return !DIFF_FLOOR.servable(noted);
  if (x && typeof x === "object" && typeof x.lv === "string") return !DIFF_FLOOR.servable(x.lv);
  return false;
}

function topicFor(q) {
  return (q && q._topic) || null;
}

// ── Question data (lazy-loaded per section) ──
// `node build-bank.js` writes data/v4/<section>.json and the pack's content
// manifest (packs/sat/manifest.json, embedded in packs/sat/pack.js), which
// core/loader.js loads them from. Nothing is downloaded until a section is
// started; the service worker then keeps a copy for offline use. Every
// question carries a stable content-hash ID ("m3fa9c01b2d"): the first letter
// is the section, so an ID alone tells us which file to load. The names below
// are the ones script.js (and the tests) have always used, now read from the
// loader: a section is one of the manifest's chunks.
const CONTENT = LOADER.forPack(EXAM_PACKS.active().id);

const SECTIONS = CONTENT.chunkIds(); // reading, writing, math
// The data format this page reads (see DATA_FORMAT in build-bank.js and the
// decoder in core/loader.js): 3 (Phase 2C) rows may carry a figure or data
// display (fig, see figures.js), so an older page must not read these files.
const DATA_FORMAT = CONTENT.dataFormat;
// The data's release, which is also in its path (data/v4/…). Raised whenever
// question IDs change, so pages from different releases never read each
// other's files (see DATA_RELEASE in build-bank.js; sw.js has the same DATA_DIR).
// 4: the 2026-10 content audit removed and renamed questions (schema 6 below).
const DATA_RELEASE = CONTENT.release;
const DATA_DIR = CONTENT.dir;
const ID_SECTION = CONTENT.idChunks(); // { r: "reading", w: "writing", m: "math" }

// The server has data this page can't read (see core/loader.js): reloading the
// app helps, trying again doesn't.
const DataVersionError = LOADER.DataVersionError;

const sectionData = CONTENT.data; // section -> { questions: [...], byId: Map, byTopic: { topic: [...] } }

function sectionOfId(id) {
  return CONTENT.chunkOfId(id);
}

function fetchJson(url) {
  return LOADER.fetchJson(url);
}

function loadSection(section) {
  return CONTENT.loadChunk(section);
}

function loadSections(sections) {
  return CONTENT.loadChunks(sections);
}

// Turns the compact build format back into the question objects the UI uses.
function expandSection(section, raw) {
  return CONTENT.expand(section, raw);
}

// Shows the loading screen until every section is in memory. Resolves true when
// ready, false if the user went back to the menu meanwhile. Failures show an
// error with a retry button instead of resolving.
let loadToken = 0;

function ensureSections(sections) {
  const missing = CONTENT.missing(sections);
  if (missing.length === 0) return Promise.resolve(true);
  const token = ++loadToken;
  return new Promise(resolve => {
    const attempt = () => {
      if (token !== loadToken) return resolve(false);
      const both = missing.includes("reading") && missing.includes("writing");
      const names = (both ? ["Reading and Writing"].concat(missing.filter(s => s === "math").map(s => SECTION_LABELS[s]))
        : missing.map(s => SECTION_LABELS[s])).join(", ");
      showLoading("Loading " + names + " questions…");
      CONTENT.ensureChunks(missing)
        .then(() => resolve(token === loadToken))
        .catch(err => {
          if (token !== loadToken) return resolve(false);
          console.warn("Question data failed to load:", err);
          if (err instanceof DataVersionError) showUpdateNeeded();
          else showLoadingError(navigator.onLine === false
            ? "You're offline, and these questions haven't been saved on this device yet. Connect to the internet and try again."
            : "Couldn't load the questions. Check your connection and try again.", attempt);
        });
    };
    attempt();
  });
}

function showLoading(text) {
  loadingText.textContent = text;
  loadingSpinner.hidden = false;
  loadingError.hidden = true;
  loadingRetry.hidden = true;
  loadingRetry.onclick = null;
  showScreen("loading");
}

function showLoadingError(message, retry, retryLabel) {
  if (loading.hidden) showScreen("loading");
  loadingSpinner.hidden = true;
  loadingText.textContent = "";
  loadingError.textContent = message;
  loadingError.hidden = false;
  loadingRetry.hidden = false;
  loadingRetry.disabled = false;
  loadingRetry.textContent = retryLabel || "Try again";
  loadingRetry.onclick = retry;
  loadingRetry.focus();
}

// The product name lives in supabase/functions/_shared/brand.js (index.html loads it first).
const APP_NAME = (self.SATPREP_BRAND && self.SATPREP_BRAND.name) || "The app";
const UPDATE_NEEDED_TEXT = APP_NAME + " has been updated, and this page is from an older version, so it can't open these questions. Reload to get the new version. Your progress is saved on this device.";

// The question files on the server are a different version from this page.
function showUpdateNeeded() {
  showLoadingError(UPDATE_NEEDED_TEXT, reloadForUpdate, "Reload");
}

// Reloads into the newest version. With a service worker, the new version has
// to be activated first, or the reload would show the old cached page again.
let reloadingForUpdate = false;
function reloadForUpdate() {
  if (reloadingForUpdate) return;
  reloadingForUpdate = true;
  loadingRetry.disabled = true;
  loadingRetry.textContent = "Reloading…";
  const reloadNow = () => { clearTimeout(fallback); window.location.reload(); };
  const fallback = setTimeout(() => window.location.reload(), 8000);
  const activate = (worker) => {
    swUpdateRequested = true;
    if (worker.state === "installed") worker.postMessage("skipWaiting");
    else worker.addEventListener("statechange", () => { if (worker.state === "installed") worker.postMessage("skipWaiting"); });
  };
  if (pendingWorker) { activate(pendingWorker); return; }
  if (!("serviceWorker" in navigator) || !navigator.serviceWorker.controller) { reloadNow(); return; }
  navigator.serviceWorker.getRegistration()
    .then(reg => (reg ? reg.update().then(() => reg) : null))
    .then(reg => {
      const worker = reg && (reg.waiting || reg.installing);
      if (worker) activate(worker); else reloadNow();
    })
    .catch(reloadNow);
}

function cancelLoading() {
  loadToken++;
  showScreen("landing");
}

// ── Stored-data versioning and migration ──
// Version 1 (no key): mistake IDs were array positions like "math-1234".
// Version 2: mistake IDs are stable content-hash IDs. The build keeps a frozen
// map (data/legacy/<section>.json: old index -> new ID) of the last
// positional build, so old IDs convert correctly even after future rebuilds.
// Version 3: questions fixed in a rebuild (e.g. "44.800000000000004" -> "44.8")
// got new IDs; data/legacy/renames.json (old ID -> new ID) is applied to saved
// weak spots and seen lists. It is only fetched when there are saved IDs.
// Version 4 (Phase 2B): math distractors fixed and writing questions reworded
// in the digital style; renames.json gained those IDs, so it is applied again
// (applying it is idempotent: current IDs are never keys in it).
// Version 5 (Phase 3): fixed probability, style and parallel-structure questions
// got new IDs (renames.json applied again), and weak spots get a due date for
// spaced review: all due now, at the step their correct-answer count reached.
// Version 6 (data release 4, the 2026-10 content audit): retired templates and
// duplicate copies were removed and fixed questions renamed. renames.json is
// applied again, and data/legacy/retired-v4.json (the IDs of removed questions)
// drops weak spots and seen entries on them up front. Tests keep their removed
// questions' IDs: a finished test keeps its scores, and a removed question in
// the module in progress is replaced when the module opens (see
// replaceMissingTestQuestions). A renamed weak spot is stamped with this release
// (rel), so a tab still open on the old data doesn't take it for a removed one.

const SCHEMA_KEY = "sat-prep-schema";
const SCHEMA_VERSION = 6;
const RETIRED_FILE = "data/legacy/retired-v4.json";
const LEGACY_ID_RE = /^(reading|writing|math)-(\d+)$/;

function loadSchemaVersion() {
  try { return parseInt(localStorage.getItem(SCHEMA_KEY), 10) || 1; }
  catch (_) { return SCHEMA_VERSION; } // storage unavailable: nothing to migrate
}
function saveSchemaVersion(v) {
  try { localStorage.setItem(SCHEMA_KEY, String(v)); } catch (_) {}
}

function legacySectionsInMistakes(m) {
  const sections = new Set();
  for (const arr of Object.values(m)) {
    if (!Array.isArray(arr)) continue;
    for (const item of arr) {
      const match = item && LEGACY_ID_RE.exec(item.id);
      if (match) sections.add(match[1]);
    }
  }
  return [...sections];
}

let migrationPromise = null;

// Runs once per browser: resolves when stored IDs are in the current format.
// Only the small maps that are actually needed are fetched: the legacy map of
// each section with old index IDs, and renames.json (plus, coming from before
// version 6, the retired list) if any IDs are saved at all.
function ensureMigrated() {
  const from = loadSchemaVersion();
  if (from >= SCHEMA_VERSION) return Promise.resolve();
  if (migrationPromise) return migrationPromise;
  const mistakes = loadMistakes();
  const sections = legacySectionsInMistakes(mistakes);
  const hasSavedIds = hasStoredQuestionIds(mistakes);
  if (!hasSavedIds) {
    saveSchemaVersion(SCHEMA_VERSION);
    return Promise.resolve();
  }
  migrationPromise = Promise.all([fetchJson("data/legacy/renames.json"),
    from < 6 ? fetchJson(RETIRED_FILE) : null,
    ...sections.map(s => fetchJson("data/legacy/" + s + ".json"))])
    .then(([renamed, gone, ...maps]) => {
      const renames = (renamed && renamed.ids && typeof renamed.ids === "object") ? renamed.ids : {};
      const retired = new Set(gone && Array.isArray(gone.ids) ? gone.ids : []);
      const legacy = {};
      sections.forEach((s, i) => { legacy[s] = maps[i].ids || []; });
      const before = loadMistakes();
      const after = migrateMistakeIds(before, legacy, renames, retired);
      saveMistakes(scheduleSavedReviews(after));
      renameSeenIds(renames, retired);
      renameTestIds(renames, retired);
      saveSchemaVersion(SCHEMA_VERSION);
      const dropped = countItems(before) - countItems(after);
      if (retired.size && dropped > 0) {
        celebrate("🔄", "The question bank was updated",
          plural(dropped, "weak spot") + " on questions that were retired " + (dropped === 1 ? "was" : "were") + " taken off your review list. Everything else is kept.");
      }
      if (!landing.hidden) renderLanding();
    })
    .finally(() => { migrationPromise = null; });
  return migrationPromise;
}

function countItems(m) {
  return Object.values(m).reduce((n, arr) => n + (Array.isArray(arr) ? arr.length : 0), 0);
}

// Every place that stores question IDs: weak spots, seen lists, the full test in
// progress and finished tests. Migration maps all of them.
function hasStoredQuestionIds(mistakes) {
  return Object.keys(mistakes).length > 0 || SECTIONS.some(s => seenIds[s].size > 0) ||
    (!!fullTest && fullTest.modules.some(m => Array.isArray(m.ids) && m.ids.length > 0)) || loadTestHistory().length > 0;
}

// Renamed IDs in the full test in progress and in finished tests. A module keeps
// answers, marks and cross-outs in lists by position, so only its ID list changes;
// a renamed question keeps its choices in the same order (see build-bank.js).
// Removed questions keep their IDs (their stored results and item parameters
// still score the test); in the test in progress their positions are listed in
// the module's `gone`, so finishing the test doesn't save weak spots on them.
function renameTestIds(renames, retired) {
  const map = (id) => (typeof id === "string" && Object.prototype.hasOwnProperty.call(renames, id) ? renames[id] : id);
  const mapModules = (mods, markGone) => {
    let changed = false;
    for (const m of mods || []) {
      if (!Array.isArray(m.ids)) continue;
      const ids = m.ids.map(map);
      if (ids.some((x, i) => x !== m.ids[i])) { m.ids = ids; changed = true; }
      if (markGone && retired && retired.size) {
        const gone = ids.map((id, i) => (retired.has(id) ? i : -1)).filter(i => i >= 0);
        if (gone.length) { m.gone = [...new Set((Array.isArray(m.gone) ? m.gone : []).concat(gone))].sort((a, b) => a - b); changed = true; }
      }
    }
    return changed;
  };
  if (fullTest && mapModules(fullTest.modules, true)) saveFullTest();
  const list = loadTestHistory();
  if (list.some(e => mapModules(e.modules))) saveTestHistory(list);
  if (testReportView) {
    const fresh = list.find(e => String(e.id) === String(testReportView.id));
    if (fresh) testReportView = fresh;
  }
}

// Weak spots saved before spaced review get a due date (today).
function scheduleSavedReviews(m) {
  const today = localDateString();
  const out = {};
  for (const [topic, arr] of Object.entries(m)) out[topic] = arr.map(item => COACH.srsFromLegacy(item, today));
  return out;
}

// Converts "section-index" IDs through the legacy maps and renamed IDs through
// renames.json; merges duplicates and drops IDs that no longer point at a
// question (an empty legacy slot, or a retired question). A renamed entry gets
// this release's rel (see reconcileMissing).
function migrateMistakeIds(m, legacy, renames, retired) {
  const out = {};
  for (const [topic, arr] of Object.entries(m)) {
    if (!Array.isArray(arr)) continue;
    const byId = new Map();
    for (const item of arr) {
      if (!item || typeof item.id !== "string") continue;
      let id = item.id;
      const match = LEGACY_ID_RE.exec(id);
      if (match) {
        id = (legacy[match[1]] || [])[parseInt(match[2], 10)];
        if (!id) continue;
      }
      const renamed = !!renames && Object.prototype.hasOwnProperty.call(renames, id);
      if (renamed) id = renames[id];
      if (retired && retired.has(id)) continue;
      const prev = byId.get(id);
      if (prev) {
        prev.timesMissed = (prev.timesMissed || 0) + (item.timesMissed || 0);
        prev.timesFixed = Math.min(prev.timesFixed || 0, item.timesFixed || 0);
        if (renamed) prev.rel = DATA_RELEASE;
      } else {
        byId.set(id, renamed ? { ...item, id, rel: DATA_RELEASE } : { ...item, id });
      }
    }
    if (byId.size > 0) out[topic] = [...byId.values()];
  }
  return out;
}

// ── Seen questions (persisted, so a reload doesn't repeat recent questions) ──
// Per section, the most recent SEEN_CAP IDs in the order they were shown.

const SEEN_KEY = "sat-prep-seen";
const SEEN_CAP = 3000;

function loadSeen() {
  const out = { reading: new Set(), writing: new Set(), math: new Set() };
  try {
    const raw = JSON.parse(localStorage.getItem(SEEN_KEY) || "{}") || {};
    for (const s of SECTIONS) {
      if (Array.isArray(raw[s])) raw[s].forEach(id => { if (typeof id === "string") out[s].add(id); });
    }
  } catch (_) {}
  return out;
}

// Swaps renamed IDs in place, keeping the order (oldest first) of the seen
// lists, and leaves out retired ones (they only took up room under SEEN_CAP).
function renameSeenIds(renames, retired) {
  let changed = false;
  for (const s of SECTIONS) {
    const next = new Set();
    for (const id of seenIds[s]) {
      const to = Object.prototype.hasOwnProperty.call(renames, id) ? renames[id] : id;
      if (to !== id) changed = true;
      if (retired && retired.has(to)) { changed = true; continue; }
      next.add(to);
    }
    seenIds[s] = next;
  }
  if (changed) saveSeen();
}

function saveSeen() {
  const raw = {};
  for (const s of SECTIONS) {
    const set = seenIds[s];
    // Sets keep insertion order, so dropping from the front forgets the oldest.
    while (set.size > SEEN_CAP) set.delete(set.values().next().value);
    raw[s] = [...set];
  }
  try { localStorage.setItem(SEEN_KEY, JSON.stringify(raw)); } catch (_) {}
}

const sessionStats = {
  totalAnswered: 0,
  totalCorrect: 0,
  bySection: {
    reading: { answered: 0, correct: 0 },
    writing: { answered: 0, correct: 0 },
    math:    { answered: 0, correct: 0 },
  },
  byTopic: {}, // topicKey -> { answered, correct }
  // Every answer of the session with its item parameters, per test section,
  // for the score estimate (irt.js): [{ a, b, c, u }].
  responses: { rw: [], math: [] },
};

const sessionBlock = document.getElementById("sessionBlock");
const sessionCorrectEl = document.getElementById("sessionCorrect");
const sessionTotalEl = document.getElementById("sessionTotal");
const sessionPctEl = document.getElementById("sessionPct");
const sessionBarFill = document.getElementById("sessionBarFill");
const sessionSectionBreak = document.getElementById("sessionSectionBreak");
const insightsBlock = document.getElementById("insightsBlock");
const strengthList = document.getElementById("strengthList");
const weakList = document.getElementById("weakList");
const recommendationEl = document.getElementById("recommendation");

let currentSection = null;
let currentPlanTask = null;  // ID of the study-plan task the current set completes, if any
let lastPlanSet = null;      // the last planned set, for "New random set" on its results
let currentQuestions = [];
let currentIndex = 0;
let selectedIdx = null;   // selection on the question being shown (mirrors qStates[currentIndex].selected)
let stats = { correct: 0, wrong: 0 };
let answerHistory = [];   // one record per answered question, in the order they were answered
// Per question of the current set: { selected, struck: [bool x4], flagged, answer: null | { picked, isCorrect } }
let qStates = [];
let strikeMode = false;   // answer eliminator on/off (stays on across questions and sets, like Bluebook)

const seenIds = loadSeen();

const navToggle = document.getElementById("navToggle");
const navPanel = document.getElementById("navPanel");
const navGrid = document.getElementById("navGrid");
const flagBtn = document.getElementById("flagBtn");
const flagLabel = document.getElementById("flagLabel");
const flagShort = document.getElementById("flagShort");
const strikeModeBtn = document.getElementById("strikeModeBtn");
const hintBtn = document.getElementById("hintBtn");
const hintBox = document.getElementById("hintBox");
const calcBtn = document.getElementById("calcBtn");
const refBtn = document.getElementById("refBtn");

sectionCards.forEach(card => {
  card.addEventListener("click", () => startSection(card.dataset.section));
});
document.querySelectorAll("[data-options-for]").forEach(btn => {
  btn.addEventListener("click", () => openPractice(btn.dataset.optionsFor));
});

backBtn.addEventListener("click", leaveQuiz);
menuBtn.addEventListener("click", () => showScreen("landing"));
againBtn.addEventListener("click", () => {
  if (currentSection && currentSection.startsWith("bank:")) startBankReview(currentSection.slice(5));
  else if (currentSection === "due") { if (dueItems().length) startDueReview(); else showScreen("landing"); }
  else if (currentSection === "plan") startSection(lastPlanSet.section, { allowShort: true, opts: lastPlanSet.opts, label: lastPlanSet.label });
  else startSection(currentSection, { allowShort: true });
});
submitBtn.addEventListener("click", handleSubmit);
// Next appears exactly where Submit was, so the second click of a double-click
// on Submit lands on Next (click count 2). Ignore that one click; single clicks
// and keyboard presses always go through.
nextBtn.addEventListener("click", (e) => {
  if (e.detail >= 2 && Date.now() - nextShownAt < NEXT_GUARD_MS) return;
  nextQuestion();
});
flagBtn.addEventListener("click", toggleFlag);
strikeModeBtn.addEventListener("click", () => {
  strikeMode = !strikeMode;
  syncTools();
});
hintBtn.addEventListener("click", showHint);
navToggle.addEventListener("click", () => setNavOpen(navPanel.hidden));

// "← Menu" and Esc: ask first if any question in the set has been answered.
// In a full test, always ask; the test (and its clock) is saved for later.
function leaveQuiz() {
  if (fullTest && (testMode || !moduleReview.hidden || !testBreak.hidden)) {
    if (!window.confirm("Leave the practice test? Your answers and the time left are saved, so you can resume it from the menu.")) return;
    pauseFullTest();
    showScreen("landing");
    return;
  }
  if (answerHistory.length > 0) {
    const msg = answerHistory.length >= currentQuestions.length
      ? "Leave without seeing your results? This set won't be recorded."
      : "Leave this set and go back to the menu?";
    if (!window.confirm(msg)) return;
  }
  showScreen("landing");
}
loadingBack.addEventListener("click", cancelLoading);

function showScreen(name) {
  // Leaving the module screens of a full test stops its clock (and saves it).
  if (fullTest && name !== "quiz" && name !== "moduleReview" && name !== "testBreak") pauseFullTest();
  landing.hidden = name !== "landing";
  quiz.hidden = name !== "quiz";
  results.hidden = name !== "results";
  loading.hidden = name !== "loading";
  onboarding.hidden = name !== "onboarding";
  if (examPicker) examPicker.hidden = name !== "examPicker";
  if (examHome) examHome.hidden = name !== "examHome";
  // Platform practice screens (core/runner.js, E2.5): pfQuiz, pfResults.
  document.querySelectorAll("main .screen[data-pf-screen]").forEach(s => { s.hidden = s.id !== name; });
  testIntro.hidden = name !== "testIntro";
  testBreak.hidden = name !== "testBreak";
  moduleReview.hidden = name !== "moduleReview";
  testReport.hidden = name !== "testReport";
  // The screen on show, for layout: from 768px the quiz is a fixed app screen (styles.css).
  document.body.dataset.screen = name;
  // Practice-set timer vs the test's countdown in the quiz header.
  setTimerEl.hidden = testMode;
  testTimerWrap.hidden = !testMode;
  quiz.classList.toggle("test-mode", testMode);
  if (name !== "quiz" && name !== "moduleReview") testMode = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
  // A focused button on a screen that just got hidden would still receive Enter
  // (e.g. a section card re-starting the set), so let focus go back to the page.
  const active = document.activeElement;
  if (active && active !== document.body && active.closest(".screen[hidden]")) active.blur();
  syncUpdateBanner();
  syncFloatAction();

  if (name === "quiz" || name === "moduleReview") {
    beginStudying();
    if (testMode) stopSetTimerLoop(); else startSetTimerLoop();
  } else {
    endStudying();
    stopSetTimerLoop();
    closePanels();
  }
  if (name !== "quiz") {
    quiz.classList.remove("kbd-open");
    document.getElementById("kbdToggle").setAttribute("aria-expanded", "false");
  }

  if (name === "landing") {
    renderLanding();
    startStudyDisplayLoop();
  } else {
    stopStudyDisplayLoop();
  }
}

function renderLanding() {
  renderToday();
  renderProgressChart();
  renderMistakeBank();
  renderGoal();
  renderTestLabels();
  renderSetupSummaries();
  renderSkillLevel();
  renderGradePrompt();
  renderFullTestCard();
}

// ── Practice options (topics, difficulty, set length) ──
// Saved per section; tapping a section card starts straight away with them
// (the one-tap path), the Options button opens the dialog to change them.
// Mixed sets only have difficulty and length.
// Difficulty "auto" (the default since Phase 4a) follows the student's skill
// level per section (see "Skill level" below); "mixed" is the whole bank as it
// comes. Before Phase 4a "mixed" was the default, so a saved "mixed" without
// the v: 2 mark (written by this version) reads as "auto"; easy, medium and
// hard were always explicit choices and stay as they are.

const PRACTICE_KEY = "sat-prep-practice";
const SET_LENGTHS = PACK_VIEWS.practice.setLengths;   // [5, 10, 20]
// The pack's choices without those below the difficulty floor: ["auto", "mixed", "medium", "hard"].
const DIFFICULTIES = DIFF_FLOOR.choices(PACK_VIEWS.practice.difficulties);

function loadPractice(section) {
  const all = parseStoredObject(PRACTICE_KEY);
  const o = all[section] && typeof all[section] === "object" ? all[section] : {};
  const allowed = SECTION_TOPICS[section] || [];
  // A saved "easy" (from before the difficulty floor) reads as medium.
  const saved = DIFF_FLOOR.floor(o.difficulty);
  let difficulty = DIFFICULTIES.includes(saved) ? saved : "auto";
  if (difficulty === "mixed" && o.v !== 2) difficulty = "auto";
  return {
    topics: Array.isArray(o.topics) ? [...new Set(o.topics.filter(t => allowed.includes(t)))] : [],
    difficulty,
    length: SET_LENGTHS.includes(o.length) ? o.length : QUESTIONS_PER_SET,
  };
}
function savePractice(section, opts) {
  const all = parseStoredObject(PRACTICE_KEY);
  all[section] = { ...opts, v: 2 };
  try { localStorage.setItem(PRACTICE_KEY, JSON.stringify(all)); } catch (_) {}
}

// Data files a set needs. Reading and Writing loads only the file(s) holding
// the chosen topics (both when no topic is chosen).
function sectionsFor(section, opts) {
  if (section === "mixed") return SECTIONS;
  if (section === "rw") {
    const topics = opts && opts.topics && opts.topics.length ? opts.topics : SECTION_TOPICS.rw;
    return ["reading", "writing"].filter(s => topics.some(t => TOPIC_SECTION[t] === s));
  }
  return [section];
}

// Every loaded question matching the options (sections must be loaded).
function practicePool(section, opts) {
  const pool = [];
  for (const s of sectionsFor(section, opts)) {
    const data = sectionData[s];
    // Only questions at or above the difficulty floor; no topic chosen: every
    // scored topic (the unscored Foundations topics only when chosen).
    const unscored = unscoredTopics(activePack());
    const source = opts.topics.length ? opts.topics.flatMap(t => (data.byTopic[t] ? servableOf(data.byTopic[t]) : [])) : servableOf(unscored.size ? data.questions.filter(q => !unscored.has(q._topic)) : data.questions);
    for (const q of source) {
      if (opts.difficulty === "mixed" || opts.difficulty === "auto" || difficultyFor(q) === opts.difficulty) pool.push(q);
    }
  }
  return pool;
}

// Thin cells (repetition audit fix 7): a topic and difficulty choice with
// fewer than THIN_CELL questions not seen recently isn't offered (the dialog
// greys it out), and a set asked for it (the study plan, saved options) moves
// to the next difficulty or to all difficulties instead of repeating.
const THIN_CELL = 60;
const unseenIn = (pool) => pool.reduce((n, q) => n + (seenIds[q._section] && seenIds[q._section].has(q._id) ? 0 : 1), 0);
function thinDifficulty(section, opts, d) {
  return ["medium", "hard"].includes(d) && unseenIn(practicePool(section, { ...opts, difficulty: d })) < THIN_CELL;
}
// The options to use for a set: opts, or, at a thin difficulty, the next one with enough new questions, else all difficulties.
function widenThin(section, opts) {
  if (!thinDifficulty(section, opts, opts.difficulty)) return { opts, widened: null };
  const next = { hard: ["medium"], medium: [] }[opts.difficulty] || [];
  for (const d of next) if (!thinDifficulty(section, opts, d)) return { opts: { ...opts, difficulty: d }, widened: d };
  return { opts: { ...opts, difficulty: opts.difficulty === "auto" ? "auto" : "mixed" }, widened: "mixed" };
}

function isDefaultPractice(opts) {
  return opts.topics.length === 0 && opts.difficulty === "auto";
}

// How a difficulty choice reads in summaries and set labels ("auto" names the
// level it follows: one section's, or both when the set mixes them).
function difficultySummary(section, d) {
  if (d === "mixed") return "Mixed difficulty";
  if (d !== "auto") return difficultyLabel(d);
  const lv = skillLevels();
  if (section === "math") return "Auto · " + lv.math.label;
  if (section === "rw" || section === "reading" || section === "writing") return "Auto · " + lv.rw.label;
  return lv.rw.id === lv.math.id ? "Auto · " + lv.rw.label : "Auto (your levels)";
}

function topicsSummary(opts) {
  if (opts.topics.length === 0) return "All topics";
  if (opts.topics.length === 1) return TOPIC_NAMES[opts.topics[0]] || opts.topics[0];
  return opts.topics.length + " topics";
}

function setupSummary(section, opts) {
  const parts = [opts.length + " questions"];
  if (section !== "mixed") parts.push(topicsSummary(opts));
  parts.push(difficultySummary(section, opts.difficulty));
  return parts.join(" · ");
}

function renderSetupSummaries() {
  document.querySelectorAll("[data-setup-for]").forEach(el => {
    el.textContent = setupSummary(el.dataset.setupFor, loadPractice(el.dataset.setupFor));
  });
}

// Quick start (section card, "New random set") and the dialog's Start button.
// When fewer questions match than the set length, the dialog explains and offers
// what's available, unless the user already accepted that (allowShort).
// A set from the study plan passes its own options and label (the saved
// practice options stay as they are), plus the plan task it completes.
function startSection(section, { allowShort = false, opts: planOpts = null, label: planLabel = null, planTask = null } = {}) {
  if (signedOut()) return; // sign up first: nothing starts without an account
  let opts = planOpts || loadPractice(section);
  // A plan task from before the difficulty floor may still ask for easy.
  if (planOpts) opts = { ...opts, difficulty: DIFF_FLOOR.floor(opts.difficulty) };
  ensureSections(sectionsFor(section, opts)).then(ready => {
    if (!ready) return;
    const asked = opts.difficulty;
    const wide = widenThin(section, opts);
    opts = wide.opts;
    if (wide.widened && planLabel) planLabel = planLabel.replace(", " + asked, ", " + (wide.widened === "mixed" ? "all difficulties" : wide.widened)) + " (few new " + asked + " questions left)";
    let pool = practicePool(section, opts);
    // A planned set never stops for options: with nothing at that difficulty, any difficulty will do.
    if (planOpts && pool.length === 0) pool = practicePool(section, { ...opts, difficulty: "mixed" });
    if (pool.length === 0 || (pool.length < opts.length && !allowShort)) {
      if (landing.hidden) showScreen("landing");
      openPractice(section);
      return;
    }
    currentSection = planOpts ? "plan" : section;
    currentPlanTask = planTask;
    if (planOpts) lastPlanSet = { section, opts, label: planLabel };
    currentQuestions = pickPracticeSet(pool, opts.length, section, opts.difficulty === "auto");
    let label = SECTION_LABELS[section] || section;
    if (planLabel) label = planLabel;
    else if (!isDefaultPractice(opts)) {
      // Only what differs from the default (all topics, Auto); never a bare " · ".
      const bits = [];
      if (section !== "mixed" && opts.topics.length) bits.push(topicsSummary(opts));
      if (opts.difficulty !== "auto") bits.push(difficultySummary(section, opts.difficulty));
      if (bits.length) label += " · " + bits.join(" · ");
    }
    beginSet(label);
  });
}

const practiceDialog = document.getElementById("practiceDialog");
const practiceForm = document.getElementById("practiceForm");
const practiceTitle = document.getElementById("practiceTitle");
const topicGroup = document.getElementById("topicGroup");
const topicList = document.getElementById("topicList");
const practiceAvail = document.getElementById("practiceAvail");
const practiceStart = document.getElementById("practiceStart");
let practiceSection = null;

function openPractice(section) {
  practiceSection = section;
  const opts = loadPractice(section);
  practiceTitle.textContent = (section === "mixed" ? "Mixed set" : SECTION_LABELS[section]) + " practice";
  const topics = SECTION_TOPICS[section] || [];
  topicGroup.hidden = topics.length === 0;
  const chip = (t) => `<label class="topic-chip"><input type="checkbox" name="topic" value="${t}"${opts.topics.includes(t) ? " checked" : ""} /><span><span class="chip-text">${escapeHtml(TOPIC_NAMES[t] || t)}</span></span></label>`;
  // Reading and Writing topics are grouped by the test's content domains.
  const body = section === "rw"
    ? RW_DOMAINS.map(d => `<p class="topic-domain-name">${escapeHtml(d.name)}</p>` + d.topics.map(chip).join("")).join("")
    : topics.map(chip).join("");
  topicList.innerHTML = topics.length === 0 ? "" :
    `<label class="topic-chip topic-all"><input type="checkbox" name="topic" value="all"${opts.topics.length ? "" : " checked"} /><span><span class="chip-text">All topics</span></span></label>` + body;
  practiceForm.elements.difficulty.value = opts.difficulty;
  practiceForm.elements.setLength.value = String(opts.length);
  if (!practiceDialog.open) {
    if (typeof practiceDialog.showModal === "function") practiceDialog.showModal();
    else practiceDialog.setAttribute("open", "");
  }
  updatePracticeAvail();
}

// Counts matching questions once the data they need is in (fetched quietly,
// no loading screen); choosing topics in another data file fetches that file.
function loadForPracticeCount() {
  const section = practiceSection;
  const needed = sectionsFor(section, readPracticeForm()).filter(s => !sectionData[s]);
  if (needed.length === 0) return;
  loadSections(needed)
    .then(() => { if (practiceDialog.open && practiceSection === section) updatePracticeAvail(); })
    .catch((err) => { if (practiceDialog.open && practiceSection === section) updatePracticeAvail(err instanceof DataVersionError ? "update" : true); });
}

function closePractice() {
  if (typeof practiceDialog.close === "function") practiceDialog.close();
  else practiceDialog.removeAttribute("open");
}

function readPracticeForm() {
  const topics = [...practiceForm.querySelectorAll('input[name="topic"]:checked')]
    .map(i => i.value).filter(v => v !== "all");
  return {
    topics,
    difficulty: DIFFICULTIES.includes(practiceForm.elements.difficulty.value) ? practiceForm.elements.difficulty.value : "auto",
    length: SET_LENGTHS.includes(Number(practiceForm.elements.setLength.value)) ? Number(practiceForm.elements.setLength.value) : QUESTIONS_PER_SET,
  };
}

// What "Auto" means for this section, under the difficulty choices.
function syncPracticeLevelNote(opts) {
  const lv = skillLevels();
  const names = practiceSection === "math" ? "Math: " + lv.math.label
    : practiceSection === "mixed" ? "Reading and Writing: " + lv.rw.label + ", Math: " + lv.math.label
    : "Reading and Writing: " + lv.rw.label;
  document.getElementById("practiceLevelNote").textContent = opts.difficulty === "auto"
    ? "Auto mixes medium and hard questions around your level (" + names + ") and adapts as your results change."
    : "This difficulty stays as you set it. Choose Auto to follow your level (" + names + ").";
}

function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }

function updatePracticeAvail(loadFailed) {
  const opts = readPracticeForm();
  syncPracticeLevelNote(opts);
  practiceAvail.classList.remove("warn");
  practiceStart.disabled = false;
  practiceStart.textContent = "Start " + plural(opts.length, "question");
  if (sectionsFor(practiceSection, opts).some(s => !sectionData[s])) {
    practiceAvail.textContent = loadFailed === "update"
      ? "A new version of " + APP_NAME + " is available. Reload the app to practice with it."
      : loadFailed
      ? "Couldn't count matching questions right now. You can still start."
      : "Counting matching questions…";
    if (!loadFailed) loadForPracticeCount();
    return;
  }
  // Thin cells: greyed out; one already chosen moves to Auto.
  let thinNote = "";
  for (const input of practiceForm.querySelectorAll('input[name="difficulty"]')) {
    const thin = thinDifficulty(practiceSection, opts, input.value);
    input.disabled = thin;
    input.closest("label").classList.toggle("is-thin", thin);
    input.closest("label").title = thin ? "Fewer than " + THIN_CELL + " new questions here right now" : "";
    if (thin && input.checked) {
      thinNote = "Few new " + input.value + " questions are left in " + (opts.topics.length ? "these topics" : "this section") + ", so Auto mixes difficulties instead. ";
      practiceForm.elements.difficulty.value = "auto";
      opts.difficulty = "auto";
    }
  }
  const n = practicePool(practiceSection, opts).length;
  if (n === 0) {
    practiceAvail.textContent = "No questions match these choices. Try another difficulty or add topics.";
    practiceAvail.classList.add("warn");
    practiceStart.disabled = true;
  } else if (n < opts.length) {
    practiceAvail.textContent = "Only " + plural(n, "question") + " match" + (n === 1 ? "es" : "") +
      " these choices, so this set will have " + n + ".";
    practiceAvail.classList.add("warn");
    practiceStart.textContent = "Start " + plural(n, "question");
  } else {
    practiceAvail.textContent = n.toLocaleString() + " questions match.";
  }
  if (thinNote) practiceAvail.textContent = thinNote + practiceAvail.textContent;
}

// "All topics" and specific topics are mutually exclusive; no topic ticked means all.
practiceForm.addEventListener("change", (e) => {
  if (e.target.name === "topic") {
    const all = practiceForm.querySelector('input[name="topic"][value="all"]');
    const specific = [...practiceForm.querySelectorAll('input[name="topic"]:not([value="all"])')];
    if (e.target === all) {
      all.checked = true;
      specific.forEach(i => { i.checked = false; });
    } else {
      all.checked = !specific.some(i => i.checked);
    }
  }
  updatePracticeAvail();
});
practiceForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (practiceStart.disabled || !practiceSection) return;
  const section = practiceSection;
  savePractice(section, readPracticeForm());
  closePractice();
  renderSetupSummaries();
  startSection(section, { allowShort: true });
});
document.getElementById("practiceClose").addEventListener("click", closePractice);
document.getElementById("practiceCancel").addEventListener("click", closePractice);
practiceDialog.addEventListener("click", (e) => { if (e.target === practiceDialog) closePractice(); });

// Resets the per-set state and shows the first question of currentQuestions.
// Sign up first (owner, 2026-11-21): no question shows without a signed-in
// account. account.js guest mode never opens SAT practice (core/workspace.js
// gives a visitor SAT's sign-up card); this is the backstop for any other way in.
// The owner's preview link (branch preview-link, core/preview.js): while
// window.EXAMSTDY_PREVIEW() says true, the sign-up-first gate lets practice
// through (tracking is off there). Works whether or not preview.js is loaded.
const inPreview = () => { try { return typeof window.EXAMSTDY_PREVIEW === "function" && window.EXAMSTDY_PREVIEW() === true; } catch (_) { return false; } };
const signedOut = () => !!(window.SATPREP_GUEST || window.SATPREP_DEVICE_GUEST) && !inPreview();

function beginSet(label) {
  if (signedOut()) return;
  currentIndex = 0;
  selectedIdx = null;
  stats = { correct: 0, wrong: 0 };
  answerHistory = [];
  qStates = currentQuestions.map(newQState);
  sectionLabel.textContent = label;
  qTotalEl.textContent = currentQuestions.length;
  setNavOpen(false);
  resetCalculator();
  resetSetTimer();
  showScreen("quiz");
  renderQuestion();
  focusQuestion();
}

// selected: chosen option index; response: typed answer (SPR questions);
// hinted: the hint was shown before answering (recorded, never scored).
function newQState(q) {
  return { selected: null, response: "", struck: qtypeOf(q).newStruck(q), flagged: false, answer: null, hinted: false };
}

// Puts keyboard focus on the question so Enter / letter keys act on the quiz;
// on a typed-answer question with a real keyboard, straight into the answer box.
// From 768px that is the question pane (a scroll region), so the scroll keys
// work as well as the shortcuts; its scroll position is left as it is.
function focusQuestion() {
  const input = document.getElementById("sprInput");
  if (input && !input.disabled && FINE_POINTER) input.focus({ preventScroll: true });
  else if (isShell()) itemPane.focus({ preventScroll: true });
  else questionCard.focus({ preventScroll: true });
}
const FINE_POINTER = !!(window.matchMedia && window.matchMedia("(pointer: fine)").matches);

// n questions from the pool, preferring ones not seen recently. When the pool
// runs out of unseen questions, only this pool's questions are forgotten, so a
// filtered set (one topic, one difficulty) doesn't reset the rest of the section.
// ctx: the set's variety rules (core/variety.js: one per template and per
// choice set, skills spread, nothing from the last sets' templates), shared
// by the parts of one set; a new one when not given.
// strict: keep one per template and per choice set even if that leaves the
// set short (pickByLevel then fills the rest from the other difficulties).
function pickRandomQuestions(pool, n, ctx, strict) {
  const V = window.VARIETY;
  const set = ctx || (V ? V.newSet(n, pool) : null);
  const isSeen = q => seenIds[q._section].has(q._id);
  const unseen = pool.filter(q => !isSeen(q));
  const draw = (list, k) => (V ? V.take(shuffle(list), k, set, strict ? 2 : 4) : sampleN(list, k));
  let picked;
  if (unseen.length >= n) {
    picked = draw(unseen, n);
  } else {
    const rest = pool.filter(isSeen);
    for (const q of pool) seenIds[q._section].delete(q._id);
    const first = draw(unseen, unseen.length);
    picked = shuffle(first.concat(draw(rest, Math.min(n - first.length, rest.length))));
  }
  picked = picked.map(q => ({ ...q }));
  picked.forEach(q => { seenIds[q._section].add(q._id); });
  saveSeen();
  return picked;
}

// About a quarter of real math questions are typed answers, so a math set gets
// that share of SPR questions whatever the pool's mix (when the pool has both).
// Reading and Writing sets are ordered by content domain, as on the test.
const SPR_SHARE = PACK_VIEWS.practice.sprShare; // 0.25

// byLevel: an "auto" set, whose difficulty mix follows the skill level of each
// question's section (pickByLevel); otherwise questions come as the pool has them.
function pickPracticeSet(pool, n, section, byLevel) {
  let picked;
  const V = window.VARIETY;
  const ctx = V ? V.newSet(n, pool) : null;
  const pick = (p, k) => (byLevel ? pickByLevel(p, k, ctx) : pickRandomQuestions(p, k, ctx));
  const spr = pool.filter(isSpr);
  if (spr.length > 0 && spr.length < pool.length && pool.every(q => q._section === "math")) {
    const choices = pool.filter(q => !isSpr(q));
    const mcN = Math.min(choices.length, n - Math.round(n * SPR_SHARE));
    const sprN = Math.min(spr.length, n - mcN);
    picked = shuffle(pick(choices, Math.min(choices.length, n - sprN)).concat(pick(spr, sprN)));
  } else {
    picked = pick(pool, n);
  }
  if (V) V.remember(picked);
  return section === "rw" || section === "reading" || section === "writing" ? orderByDomain(picked) : picked;
}

// n questions from the pool in the difficulty mix of the student's level: the
// pool is split by level section (Reading and Writing / Math) and difficulty;
// each section keeps its share of the pool (so a Mixed set stays as mixed as
// before) and splits it by its level's mix. A part with too few questions
// passes what it can't fill to the others.
function pickByLevel(pool, n, ctx) {
  if (n <= 0 || pool.length === 0) return [];
  const levels = skillLevels();
  const parts = {};
  for (const q of pool) {
    const sec = q._section === "math" ? "math" : "rw";
    const key = sec + ":" + difficultyFor(q);
    (parts[key] = parts[key] || []).push(q);
  }
  const secCount = { rw: 0, math: 0 };
  for (const [key, qs] of Object.entries(parts)) secCount[key.split(":")[0]] += qs.length;
  const want = {};
  for (const key of Object.keys(parts)) {
    const [sec, diff] = key.split(":");
    const mix = DIFF_FLOOR.floorMix(levels[sec].mix);
    // Present difficulties of the section share its part of the set.
    const present = Object.keys(mix).filter(d => parts[sec + ":" + d]);
    const total = present.reduce((a, d) => a + mix[d], 0);
    want[key] = (secCount[sec] / pool.length) * (total > 0 ? (mix[diff] || 0) / total : 1 / Object.keys(parts).filter(k => k.startsWith(sec + ":")).length);
  }
  const counts = apportion(want, Math.min(n, pool.length));
  let short = 0;
  for (const key of Object.keys(counts)) {
    if (counts[key] > parts[key].length) { short += counts[key] - parts[key].length; counts[key] = parts[key].length; }
  }
  while (short > 0) {
    const room = Object.keys(counts).filter(k => counts[k] < parts[k].length).sort((a, b) => want[b] - want[a]);
    if (!room.length) break;
    counts[room[0]]++;
    short--;
  }
  const set = ctx || (window.VARIETY ? window.VARIETY.newSet(n, pool) : null);
  if (!set) return shuffle(Object.keys(counts).flatMap(key => (counts[key] ? pickRandomQuestions(parts[key], counts[key]) : [])));
  // Variety first (Math quality audit 2026-11-20: a small hard pool from one
  // template must not fill a quarter of every set with copies): each part keeps
  // one per template and choice set; what a part can't fill comes from the
  // other difficulties the same way, and only then are the rules relaxed.
  const got = Object.keys(counts).flatMap(key => (counts[key] ? pickRandomQuestions(parts[key], counts[key], set, true) : []));
  const total = Math.min(n, pool.length);
  if (got.length < total) {
    const have = new Set(got.map(q => q._id));
    const rest = pool.filter(q => !have.has(q._id));
    got.push(...pickRandomQuestions(rest, total - got.length, set, true));
    if (got.length < total) { const have2 = new Set(got.map(q => q._id)); got.push(...pickRandomQuestions(pool.filter(q => !have2.has(q._id)), total - got.length, set)); }
  }
  return shuffle(got);
}

// n random items without replacement, without shuffling the whole (large) pool.
function sampleN(arr, n) {
  const picked = new Set();
  while (picked.size < n) picked.add(Math.floor(Math.random() * arr.length));
  return [...picked].map(i => arr[i]);
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Whether a question counts as answered: submitted in practice; in a full test
// (nothing is submitted until the module is), a choice is selected or a
// complete answer is typed.
function isAnsweredState(st, q) {
  if (!st) return false;
  if (!testMode) return !!st.answer;
  return qtypeOf(q).complete(st, q);
}

function answeredCount() {
  return qStates.filter((s, i) => isAnsweredState(s, currentQuestions[i])).length;
}

// Next unanswered question after index i (wrapping around), or -1 when all are done.
function nextUnansweredAfter(i) {
  const n = qStates.length;
  for (let k = 1; k <= n; k++) {
    const j = (i + k) % n;
    if (!qStates[j].answer) return j;
  }
  return -1;
}

function updateProgress() {
  progressFill.style.width = (answeredCount() / currentQuestions.length) * 100 + "%";
}

// Draws the current question in its saved state: unanswered (selection, typed
// answer and cross-outs restored) or answered (the reviewed state with
// feedback). In a full test nothing is answered until the module is submitted:
// choices are only selected, and Back / Next replace Submit.
function renderQuestion() {
  const q = currentQuestions[currentIndex];
  const st = qStates[currentIndex];
  qNumEl.textContent = currentIndex + 1;
  updateProgress();

  if (q.passage) {
    // A platform set's stimulus (core/qtypes.js set): paragraphs and maths.
    if (q._set) passageBox.innerHTML = QTYPES.get("set").stimulusHtml(q);
    else passageBox.textContent = q.passage;
    passageBox.hidden = false;
  } else {
    passageBox.hidden = true;
    passageBox.textContent = "";
  }

  figureBox.innerHTML = q.fig ? FIGURES.render(q.fig) : "";
  figureBox.hidden = !q.fig;
  // Desktop: the passage or figure gets its own pane beside the question.
  const changed = quiz.dataset.qid !== String(q._id) + ":" + currentIndex;
  quiz.dataset.qid = String(q._id) + ":" + currentIndex;
  quiz.classList.toggle("has-stimulus", !!(q.passage || q.fig));
  stimulusPane.setAttribute("aria-label", q.passage && q.fig ? "Passage and figure" : q.fig ? "Figure" : "Passage");
  document.getElementById("qStripNum").textContent = currentIndex + 1;
  if (changed) for (const el of [questionCard, stimulusPane, itemPane]) el.scrollTop = 0;
  fitPanes();

  questionText.innerHTML = QTYPES.stemHtml(q); // SAT: mathHtml(q.question)
  renderHint(q, st);

  qtypeOf(q).render(optionsEl, q, st);

  selectedIdx = st.answer ? null : st.selected;
  feedback.hidden = true;
  if (st.answer) {
    showAnswered(q, st);
  } else {
    submitBtn.hidden = testMode;
    nextBtn.hidden = true;
  }
  syncOptions();
  syncTools();
  syncTestNav();
  renderNavigator();
}

// Answer choices (mcq-single in core/qtypes.js): a button per choice with its
// letter, and a cross-out button beside it.
function renderChoices(q) {
  QTYPES.get("mcq-single").render(optionsEl, q);
}

// ── Typed answers (student-produced response) ──
// A text box instead of choices, with a live preview of exactly what will be
// submitted (numeric in core/qtypes.js). The rules (spr.js) follow the College
// Board's: fractions or decimals, up to 5 characters (6 for a negative), no
// mixed numbers or symbols.

function renderSprEntry(q, st) {
  QTYPES.get("numeric").render(optionsEl, q, st);
}

function onSprInput(input) {
  const st = qStates[currentIndex];
  if (!st || st.answer) return;
  qtypeOf(currentQuestions[currentIndex]).input(input, st);
  syncOptions();
  if (testMode) {
    updateProgress();
    renderNavigator();
    saveTestProgress();
  }
}

function updateSprPreview(text, dropped) { QTYPES.get("numeric").updatePreview(document, text, dropped); }

// A parsed answer as it would print: −7/4 as a stacked fraction, decimals as typed.
function sprValueHtml(p) { return QTYPES.get("numeric").valueHtml(p); }

function displayNumber(t) { return QTYPES.get("numeric").displayNumber(t); }

// "7/4 (or 1.75)", and "4 or −4" when several values are right.
function sprAnswerSummary(answers) { return QTYPES.get("numeric").answerSummary(answers); }

// ── Floating action button (phones) ──
// While the Submit / Next row is scrolled off the screen, a copy of its main
// button sits in an opaque bar across the bottom edge (see .float-dock in
// styles.css), so it stays in reach. Phase 3 floated a small button in a free
// corner, which could sit over the empty right-hand side of an answer choice:
// a tap meant for the choice submitted instead. The bar spans the full width
// and nothing shows through or beside it, and the quiz screen keeps a gutter
// of its height, so anything under it can be scrolled into view; a visible part
// of a choice is therefore always the choice. It is a normal button in the Tab
// order, labelled like the button it copies, and it steps aside for the update banner.
const floatAction = document.getElementById("floatAction");
const floatDock = document.getElementById("floatDock");
const quizActions = document.querySelector(".quiz-actions");
let actionsInView = true;
if ("IntersectionObserver" in window) {
  // In view = (almost) fully on screen; a row cut off at the bottom edge would
  // sit under the bar, so the bar shows until the real buttons are clear of it.
  new IntersectionObserver((entries) => {
    const e = entries[entries.length - 1];
    actionsInView = e.isIntersecting && e.intersectionRatio >= 0.98;
    syncFloatAction();
  }, { threshold: [0, 0.98, 1] }).observe(quizActions);
}
function primaryAction() {
  if (testMode) return testNextBtn.hidden ? null : testNextBtn;
  if (!submitBtn.hidden) return submitBtn;
  if (!nextBtn.hidden) return nextBtn;
  return null;
}
function syncFloatAction() {
  const btn = quiz.hidden ? null : primaryAction();
  const narrow = !!(PHONE_QUERY && PHONE_QUERY.matches);
  const show = narrow && !!btn && !btn.disabled && !actionsInView && !document.body.classList.contains("has-update-banner");
  if (show) floatAction.textContent = btn.textContent;
  floatAction.hidden = !show;
  floatDock.hidden = !show;
}
let floatFrame = 0;
const queueFloatSync = () => { if (!floatFrame) floatFrame = requestAnimationFrame(() => { floatFrame = 0; if (!quiz.hidden) syncFloatAction(); }); };
window.addEventListener("scroll", queueFloatSync, { passive: true });
window.addEventListener("resize", queueFloatSync);
floatAction.addEventListener("click", (e) => {
  const btn = primaryAction();
  if (!btn || btn.disabled) return;
  // Like the real Next: the second click of a double-click on Submit doesn't skip the feedback.
  if (btn === nextBtn && e.detail >= 2 && Date.now() - nextShownAt < NEXT_GUARD_MS) return;
  btn.click();
});

// Reflects selection and cross-outs (or the typed answer) of the current question.
function syncOptions() {
  const st = qStates[currentIndex];
  const q = currentQuestions[currentIndex];
  const answered = !!st.answer;
  const ready = qtypeOf(q).sync(optionsEl, q, st, { answered, selected: selectedIdx });
  submitBtn.disabled = answered || !ready;
  syncFloatAction();
}

function selectOption(idx) {
  const st = qStates[currentIndex];
  const qt = qtypeOf(currentQuestions[currentIndex]);
  if (!st || st.answer || qt.typed) return;
  if (qt.choose) {
    // Several answers, or one per blank (core/qtypes.js): the type keeps them.
    qt.choose(st, idx, currentQuestions[currentIndex]);
    selectedIdx = st.selected;
  } else {
    // Like Bluebook: choosing a crossed-out answer restores it.
    if (st.struck[idx]) st.struck[idx] = false;
    st.selected = idx;
    selectedIdx = idx;
  }
  syncOptions();
  if (testMode) {
    updateProgress();
    renderNavigator();
    saveTestProgress();
  }
}

// Answer eliminator: cross out / restore a choice. A crossed-out choice can't
// stay selected, so it can never be submitted.
function toggleStrike(idx) {
  const st = qStates[currentIndex];
  if (!st || st.answer || idx >= st.struck.length) return;
  st.struck[idx] = !st.struck[idx];
  if (st.struck[idx] && st.selected === idx) {
    st.selected = null;
    selectedIdx = null;
  }
  syncOptions();
  if (testMode) {
    updateProgress();
    renderNavigator();
    saveTestProgress();
  }
}

function toggleFlag() {
  const st = qStates[currentIndex];
  if (!st) return;
  st.flagged = !st.flagged;
  syncTools();
  renderNavigator();
  if (testMode) saveTestProgress();
}

// ── Hints ──
// Practice only (never in a full test): a short strategy prompt for the
// question, from coach.js, that doesn't give the answer away. Using one is
// recorded with the answer but doesn't change the score.

function hintFor(q) { return (q && q._bank && q.hint) || COACH.hintText(q && q._hint, topicFor(q)); }

function renderHint(q, st) {
  const show = !testMode && !!(st && st.hinted);
  hintBox.hidden = !show;
  hintBox.innerHTML = show ? `<span class="hint-label">💡 Hint</span> ${QTYPES.textHtml(q, hintFor(q))}` : "";
}

function showHint() {
  const st = qStates[currentIndex];
  const q = currentQuestions[currentIndex];
  if (testMode || !st || st.answer || !q || !hintFor(q)) return;
  st.hinted = true;
  renderHint(q, st);
  syncTools();
}

// Test modules from 768px: like Bluebook, the question number and Mark for
// review sit in a strip above the question; otherwise Mark is the first tool.
const qStrip = document.getElementById("qStrip");
const qTools = document.querySelector(".q-tools");
function placeFlag() {
  const strip = testMode && isShell();
  qStrip.hidden = !strip;
  if (strip && flagBtn.parentElement !== qStrip) qStrip.appendChild(flagBtn);
  else if (!strip && flagBtn.parentElement !== qTools) qTools.prepend(flagBtn);
}

// Toolbar state: mark-for-review, eliminator mode, hint, and the math-only tools.
// Cross-out has nothing to cross out on a typed-answer question.
function syncTools() {
  placeFlag();
  const st = qStates[currentIndex];
  const flagged = !!(st && st.flagged);
  flagBtn.setAttribute("aria-pressed", flagged ? "true" : "false");
  flagLabel.textContent = flagged ? "Marked for review" : "Mark for review";
  flagShort.textContent = flagged ? "Marked" : "Mark";
  flagBtn.setAttribute("aria-label", flagged ? "Marked for review" : "Mark for review");
  flagBtn.title = flagged ? "Marked for review (F)" : "Mark for review (F)";
  const q = currentQuestions[currentIndex];
  const typed = !qtypeOf(q).strikeable;
  strikeModeBtn.hidden = typed;
  strikeModeBtn.setAttribute("aria-pressed", strikeMode ? "true" : "false");
  optionsEl.classList.toggle("strike-mode", strikeMode && !typed);
  const isMath = !!q && q._section === "math";
  calcBtn.hidden = !isMath;
  refBtn.hidden = !isMath;
  if (!isMath) closePanels();
  // Hint: offered before answering in practice sets; once shown, it stays in view.
  hintBtn.hidden = testMode || !st || !!st.answer || !hintFor(q);
  hintBtn.disabled = !!(st && st.hinted);
  hintBtn.setAttribute("aria-expanded", st && st.hinted ? "true" : "false");
}

// ── Question navigator ──

function setNavOpen(open) {
  navPanel.hidden = !open;
  navToggle.setAttribute("aria-expanded", open ? "true" : "false");
}

function renderNavigator() {
  navGrid.innerHTML = qStates.map((st, i) => {
    const done = isAnsweredState(st, currentQuestions[i]);
    const cls = (done ? " answered" : " open") + (i === currentIndex ? " current" : "") + (st.flagged ? " flagged" : "");
    const words = [done ? "answered" : "unanswered"];
    if (st.flagged) words.push("marked for review");
    if (i === currentIndex) words.push("current");
    return `<button type="button" class="nav-q${cls}" data-nav="${i}"` +
      `${i === currentIndex ? ' aria-current="step"' : ""} aria-label="Question ${i + 1}, ${words.join(", ")}">` +
      `${i + 1}${st.flagged ? '<span class="nav-flag" aria-hidden="true"></span>' : ""}</button>`;
  }).join("") + (testMode ? `<button type="button" class="btn btn-secondary nav-review" data-nav-review>Go to review page</button>` : "");
}

navGrid.addEventListener("click", (e) => {
  if (e.target.closest("[data-nav-review]")) { setNavOpen(false); showModuleReview(); return; }
  const btn = e.target.closest("[data-nav]");
  if (!btn) return;
  goToQuestion(parseInt(btn.dataset.nav, 10));
});

function goToQuestion(i) {
  if (!(i >= 0 && i < currentQuestions.length)) return;
  setNavOpen(false);
  if (i !== currentIndex) {
    currentIndex = i;
    renderQuestion();
    if (testMode) saveTestProgress();
  }
  focusQuestion();
}

function handleSubmit() {
  if (testMode || submitBtn.hidden || submitBtn.disabled) return;
  const st = qStates[currentIndex];
  const q = currentQuestions[currentIndex];
  if (!st || st.answer) return;
  const qt = qtypeOf(q);
  const resp = qt.response(st, selectedIdx, q);
  if (!resp) return;
  const { picked, response } = resp;
  const isCorrect = qt.score(q, resp);

  if (isCorrect) stats.correct++;
  else stats.wrong++;

  const topic = topicFor(q);

  // Spaced review: a miss is due again tomorrow; a correct answer to a weak spot
  // that is due moves it along (wherever the question came up).
  updateReview(q._id, topic, isCorrect);

  st.answer = { picked, response, isCorrect };
  const rec = historyRecord(q, currentIndex, picked, response, isCorrect);
  rec.hinted = !!st.hinted;
  answerHistory.push(rec);
  recordAnswers([{ topic, isCorrect, hinted: !!st.hinted }]);
  // The visit counts (track.js): the tab's first answered question.
  if (self.TRACK) self.TRACK.once("first_question", { exam: "sat" });

  // Update session stats immediately
  sessionStats.totalAnswered++;
  if (isCorrect) sessionStats.totalCorrect++;
  const secBucket = sessionStats.bySection[q._section];
  if (secBucket) {
    secBucket.answered++;
    if (isCorrect) secBucket.correct++;
  }
  const group = scoreGroupOf(activePack(), q._topic, q._section); // SAT: math, else rw
  if (group !== null && group !== undefined) (sessionStats.responses[group] = sessionStats.responses[group] || []).push({ ...IRT.itemParams(q), u: isCorrect ? 1 : 0 });
  if (topic) {
    if (!sessionStats.byTopic[topic]) sessionStats.byTopic[topic] = { answered: 0, correct: 0 };
    sessionStats.byTopic[topic].answered++;
    if (isCorrect) sessionStats.byTopic[topic].correct++;
  }

  // Keep keyboard focus in the quiz: the focused option/submit button just got disabled or hidden.
  const focusWasInQuiz = quiz.contains(document.activeElement);
  selectedIdx = null;
  showAnswered(q, st);
  syncOptions();
  syncTools();
  updateProgress();
  renderNavigator();
  nextShownAt = Date.now();
  if (focusWasInQuiz) nextBtn.focus({ preventScroll: true });
  revealFeedback();
}

// ── Desktop panes and bars ──
// From 768px the quiz is an app screen (styles.css). A few pieces move in the
// DOM so that reading order and Tab order follow the screen, top bar → panes →
// bottom bar; on phones they go back where they were:
// - the feedback shows in the question pane, under the choices (the bottom bar
//   keeps Next in view); on phones it stays after the buttons;
// - "Question x of N" and its navigator popover sit in the bottom bar;
// - the passage and question panes are focusable scroll regions, so the
//   keyboard can scroll them (see paneScrollKey).
const quizBottom = document.getElementById("quizBottom");
const quizMeta = document.querySelector(".quiz-meta");
const quizProgress = document.querySelector("#quiz .progress");
const quizActionsRow = quizBottom.querySelector(".quiz-actions");
function isShell() { return !!(SHELL_QUERY && SHELL_QUERY.matches); }
// Moving a node out of the document and back drops keyboard focus inside it
// (the navigator button, the feedback, the result buttons), so whatever had
// focus gets it back after the move, without scrolling.
function placeQuizChrome() {
  const active = document.activeElement;
  const shell = isShell();
  if (shell) {
    if (navToggle.parentElement !== quizBottom) {
      quizBottom.insertBefore(navToggle, quizActionsRow);
      quizBottom.insertBefore(navPanel, quizActionsRow);
    }
  } else if (navToggle.parentElement !== quizMeta) {
    quizMeta.appendChild(navToggle);
    quizProgress.after(navPanel);
  }
  const home = shell ? itemPane : quiz;
  if (feedback.parentElement !== home) home.appendChild(feedback);
  for (const pane of [stimulusPane, itemPane]) {
    if (shell) pane.tabIndex = 0; else pane.removeAttribute("tabindex");
  }
  placeResultActions();
  if (!quiz.hidden) { syncTools(); }
  restoreFocus(active);
}

function restoreFocus(el) {
  if (el && el !== document.body && el.isConnected && document.activeElement !== el) el.focus({ preventScroll: true });
}

// Desktop results: the buttons sit under the score, in the summary column; on
// phones after "Where you stand", as before.
const resultActions = document.querySelector("#results .result-actions");
const DESK_QUERY = media("(min-width: 1024px)");
function placeResultActions() {
  const active = document.activeElement;
  const desk = !!(DESK_QUERY && DESK_QUERY.matches);
  const summary = document.querySelector("#results .result-summary");
  if (desk && resultActions.parentElement !== summary) summary.appendChild(resultActions);
  else if (!desk && resultActions.parentElement === summary) insightsBlock.after(resultActions);
  restoreFocus(active);
}
placeQuizChrome();
if (SHELL_QUERY) SHELL_QUERY.addEventListener("change", placeQuizChrome);
if (DESK_QUERY) DESK_QUERY.addEventListener("change", placeResultActions);

// Keyboard scrolling of the panes. Chrome and Firefox scroll a focused scroll
// region by themselves; WebKit doesn't, so the keys are handled here for all
// browsers alike: PageUp/PageDown, Space (Shift+Space up), the up/down arrows,
// Home and End scroll the pane (or, between 768 and 1023px, the question area)
// that has focus or contains it. Keys on controls (choices, buttons, the answer
// box, the divider) keep their own meaning; the shortcut letters, Enter and Esc
// are handled further down as before.
function scrollRegionFor(el) {
  for (let e = el; e && e !== quiz; e = e.parentElement) {
    if (e === stimulusPane || e === itemPane || e === questionCard) {
      const oy = getComputedStyle(e).overflowY;
      if ((oy === "auto" || oy === "scroll") && e.scrollHeight > e.clientHeight + 1) return e;
    }
  }
  return null;
}
document.addEventListener("keydown", (e) => {
  if (quiz.hidden || !isShell() || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
  const t = e.target;
  if (!t || !t.closest || !questionCard.contains(t)) return;
  if (t.closest("button, input, select, textarea, summary, a, [role=separator]")) return;
  const region = scrollRegionFor(t);
  if (!region) return;
  const page = Math.max(40, region.clientHeight - 48);
  const by = { PageDown: page, PageUp: -page, ArrowDown: 40, ArrowUp: -40, " ": e.shiftKey ? -page : page }[e.key];
  if (by === undefined && e.key !== "Home" && e.key !== "End") return; // not a scroll key
  e.preventDefault();
  if (e.key === "Home") region.scrollTop = 0;
  else if (e.key === "End") region.scrollTop = region.scrollHeight;
  else region.scrollTop += by;
}, true);

// A click in a pane's text (not on a control) gives that pane the focus, so the
// scroll keys work straight away (WebKit doesn't focus it on its own).
questionCard.addEventListener("mousedown", (e) => {
  if (!isShell() || e.button !== 0) return;
  const pane = e.target.closest && e.target.closest(".q-pane");
  if (!pane || e.target.closest("button, input, select, textarea, summary, a, [role=separator], [tabindex]:not(.q-pane)")) return;
  requestAnimationFrame(() => {
    const sel = window.getSelection && window.getSelection();
    if (document.activeElement !== pane && !(sel && String(sel).length)) pane.focus({ preventScroll: true });
  });
});

// Scrolls the question pane so the new feedback is in view (its top, if it's taller than the pane).
// Phones (below 768px) scroll the page instead, when less than about 120px of the
// feedback shows: straight away (the page answers the tap), the feedback comes up as
// far as it can while the real Next button stays on the screen (so the floating copy
// goes away). A quick second tap then lands on the feedback, not on Next.
function revealFeedback() {
  if (feedback.hidden) return;
  if (!(SHELL_QUERY && SHELL_QUERY.matches)) {
    const f = feedback.getBoundingClientRect(), a = quizActions.getBoundingClientRect();
    const room = window.innerHeight - 16;
    if (!f.height || f.bottom <= room || f.top <= window.innerHeight - 120) return;
    const delta = Math.min(f.bottom - room, a.top - 12);
    if (delta > 0) window.scrollBy(0, delta);
    return;
  }
  const pane = quiz.classList.contains("has-stimulus") && getComputedStyle(itemPane).overflowY === "auto" ? itemPane : questionCard;
  const p = pane.getBoundingClientRect(), f = feedback.getBoundingClientRect();
  if (f.bottom <= p.bottom && f.top >= p.top) return;
  const delta = f.height > p.height - 24 ? f.top - p.top - 16 : f.bottom - p.bottom + 16;
  pane.scrollTop += delta;
}

// One answered question as the results review and the score report show it.
function historyRecord(q, index, picked, response, isCorrect) {
  const topic = topicFor(q);
  const rec = {
    index,
    id: q._id,
    question: q.question,
    passage: q.passage || null,
    fig: q.fig || null,
    options: q.options || null,
    correct: qtypeOf(q).key(q),
    picked,
    response,
    answers: q.answers || null,
    spr: isSpr(q),
    isCorrect,
    section: q._section,
    explanation: q.explanation,
    tip: q.tip || (topic && TOPIC_TIPS[topic]) || null,
    topic,
    difficulty: difficultyFor(q),
    why: q._why || null,
  };
  // Platform items (core/qtypes.js recordExtra): qtype, bank, structured parts; SAT: none.
  const extra = QTYPES.recordExtra(q);
  return extra ? Object.assign(rec, extra) : rec;
}

// ── Exponents ──
// The bank writes powers with a caret, as typed: x^2, 10^-3, 2^(n + 1),
// (3x^2)^4. On screen they are superscripts: x², 10⁻³ (with a real minus) and
// 2 to the n + 1 without the grouping parentheses. Only display changes; the
// stored text (and so the question IDs) is untouched. Takes plain text and
// returns HTML (escaped first).
const EXPONENT_RE = /\^(?:\(([^()]*)\)|([-−]?\d+(?:\.\d+)?|[-−]?[A-Za-z]))/g;
function mathHtml(text) {
  const html = escapeHtml(text);
  if (!html.includes("^")) return html;
  return html.replace(EXPONENT_RE, (_, group, simple) =>
    `<sup class="exp">${(group !== undefined ? group : simple).replace(/^-/, "−")}</sup>`);
}

// ── Filling a blank ──
// Digital-style texts have a blank ("______"). A choice that ends with a
// punctuation mark the text already has right after the blank ("…by the
// seasons." before ". In winter") is shown with just one mark.
const BLANK = "______";
function fillBlank(text, choice) {
  const at = text.indexOf(BLANK);
  if (at < 0) return text;
  let after = text.slice(at + BLANK.length);
  const c = String(choice);
  if (/[.,;:!?]$/.test(c) && /^[.,;:!?]/.test(after)) after = after.slice(1);
  return text.slice(0, at) + c + after;
}
// The text with the right choice in its blank, as HTML with the choice marked.
function filledTextHtml(passage, choice) {
  const filled = fillBlank(passage, choice);
  const at = passage.indexOf(BLANK);
  const c = String(choice);
  return escapeHtml(filled.slice(0, at)) + "<mark>" + escapeHtml(c) + "</mark>" + escapeHtml(filled.slice(at + c.length));
}

// ── Why the wrong choices are wrong ──
// Only choices whose distractor the build knows how it was made carry a code
// (see coach.js); the others get no note rather than a guess (mcq-single in
// core/qtypes.js; the student's own wrong choice first).
function choiceNotes(options, why, picked) { return QTYPES.get("mcq-single").notes(options, why, picked); }

function choiceNotesHtml(options, why, picked, topic) { return QTYPES.get("mcq-single").notesHtml(options, why, picked, topic); }

// What the question types (core/qtypes.js) draw with: the page's helpers and
// the answer handlers.
QTYPES.ui({
  mathHtml, escapeHtml, filledTextHtml, BLANK,
  rationaleText: (code, opt) => COACH.rationaleText(code, opt),
  guideFor: (topic) => (TOPIC_SECTION[topic] === "reading" ? COACH.READING_GUIDE[topic] : ""),
  testMode: () => testMode,
  select: (i) => selectOption(i),
  strike: (i) => toggleStrike(i),
  input: (el) => onSprInput(el),
  enter: () => enterAction(),
});

// The reviewed state of an answered question: marked options, feedback, Next.
function showAnswered(q, st) {
  const { picked, isCorrect } = st.answer;
  const topic = topicFor(q);
  const qt = qtypeOf(q);
  qt.markAnswered(optionsEl, q, st.answer);

  feedback.hidden = false;
  feedback.classList.remove("correct", "wrong");
  feedback.classList.add(isCorrect ? "correct" : "wrong");
  feedbackIcon.textContent = isCorrect ? "✓" : "✕";
  const diff = difficultyFor(q);
  feedbackTitle.innerHTML = (isCorrect ? "Correct!" : "Not quite.") +
    `<span class="difficulty-badge diff-${diff}" title="Question difficulty">${difficultyLabel(diff)}</span>`;
  const tipText = q.tip || (topic && TOPIC_TIPS[topic]) || "";
  // The type's part: the right answer or the completed text, then why the other choices are wrong.
  const parts = qt.feedback(q, picked, topic);
  feedbackExpl.innerHTML = parts.lead + `<div class="feedback-explanation">${QTYPES.textHtml(q, q.explanation)}</div>` +
    parts.notes +
    (tipText ? `<div class="feedback-tip"><span class="tip-label">💡 Speed tip</span> ${escapeHtml(tipText)}</div>` : "");

  submitBtn.hidden = true;
  nextBtn.hidden = false;
  nextBtn.textContent = nextUnansweredAfter(currentIndex) === -1 ? "See results →" : "Next →";
}

// Next goes to the next unanswered question (so skipped and marked ones come
// back round), and to the results once every question is answered.
function nextQuestion() {
  if (nextBtn.hidden) return;
  const focusWasInQuiz = quiz.contains(document.activeElement);
  const next = nextUnansweredAfter(currentIndex);
  if (next === -1) {
    showResults();
  } else {
    currentIndex = next;
    renderQuestion();
    // The focused Next button is now hidden; park focus on the new question.
    if (focusWasInQuiz) focusQuestion();
  }
}

// One question in an answer review (practice results and the test report).
// a: a historyRecord(); an unanswered test question has picked and response null.
function reviewItemHtml(a, flagged) {
  const qt = QTYPES.ofRecord(a);
  const omitted = a.picked === null && (a.response === null || a.response === "");
  const yourAns = omitted ? "No answer" : qt.yourAnswer(a);
  const rightAns = qt.rightAnswer(a);
  // Digital-style questions share one stem ("Which choice completes the text…"),
  // so the text with its blank says more about which question this was.
  const title = a.passage && a.passage.includes("______") ? a.passage : a.question;
  // (A cut inside an exponent group drops the unfinished group.)
  const qShort = title.length > 120 ? title.slice(0, 117).replace(/\^\([^)]*$/, "") + "…" : title;

  const optionsHtml = qt.reviewOptionsHtml(a, omitted, yourAns, rightAns);
  const rt = (s) => QTYPES.textHtml(a, s); // SAT: mathHtml

  const passageHtml = (a.passage ? `<div class="detail-passage">${a.set ? QTYPES.get("set").stimulusHtml(a) : escapeHtml(a.passage)}</div>` +
    qt.reviewFilledHtml(a) : "") +
    (a.fig ? FIGURES.render(a.fig) : "");
  const hintHtml = a.hinted ? `<span class="review-hint" title="You used the hint">💡 Hint used</span>` : "";
  const tipHtml = a.tip ? `<div class="detail-tip"><b>💡 Speed tip.</b> ${escapeHtml(a.tip)}</div>` : "";
  const diffHtml = a.difficulty ? `<span class="difficulty-badge diff-${a.difficulty}" style="margin-left:0.5rem;">${difficultyLabel(a.difficulty)}</span>` : "";
  const flagHtml = flagged ? `<span class="review-flag">Marked for review</span>` : "";
  const pretestHtml = a.pretest ? `<span class="review-pretest" title="Like the real test, each module had 2 questions that don't count toward the score. Missing one still adds it to your weak spots.">Unscored (pretest)</span>` : "";
  return `
      <div class="review-q">${rt(qShort)}${diffHtml}${pretestHtml}${flagHtml}${hintHtml}</div>
      <div class="review-a">
        ${a.isCorrect
          ? `Your answer: <b>${rt(yourAns)}</b> ✓`
          : `Your answer: <i>${rt(yourAns)}</i> · Correct: <b>${rt(rightAns)}</b>`}
      </div>
      <details class="review-inline-details">
        <summary>Show detailed explanation</summary>
        <div class="detail-body${passageHtml ? " has-stim" : ""}">
          ${passageHtml ? `<div class="detail-stim">${passageHtml}</div>` : ""}
          <div class="detail-main">
            <div class="detail-question">${rt(a.question)}</div>
            <div class="detail-options">${optionsHtml}</div>
            <div class="detail-explanation"><b>Explanation.</b> ${rt(a.explanation || "")}</div>
            ${tipHtml}
            ${reportLinkHtml(a)}
          </div>
        </div>
      </details>
    `;
}

// "Report a problem" on a reviewed question (core/report.js, P8): its stable
// ID and revision, and the exam pack on show.
function reportLinkHtml(a) {
  if (!window.REPORT || !a || !a.id) return "";
  const q = questionById(a.id);
  return REPORT.linkHtml({ id: a.id, rev: (q && q._rev) || 1, pack: EXAM_PACKS.active().id });
}

function showResults() {
  const total = stats.correct + stats.wrong;
  const pct = Math.round((stats.correct / total) * 100);

  scoreCorrect.textContent = stats.correct;
  scoreTotal.textContent = total;
  scorePct.textContent = pct + "%";

  if      (pct >= 90) { resultEmoji.textContent = "🏆"; resultTitle.textContent = "Outstanding!";   resultMsg.textContent = "You're crushing it. Try Mixed on hard mode."; }
  else if (pct >= 75) { resultEmoji.textContent = "🎉"; resultTitle.textContent = "Great work!";     resultMsg.textContent = "Solid score. Do another set to sharpen further."; }
  else if (pct >= 50) { resultEmoji.textContent = "💪"; resultTitle.textContent = "Nice effort!";    resultMsg.textContent = "You're getting there. Review missed ones below."; }
  else                { resultEmoji.textContent = "📚"; resultTitle.textContent = "Keep going!";     resultMsg.textContent = "Read through the explanations — you'll bounce back."; }

  setTimeout(() => { scoreBarInner.style.width = pct + "%"; }, 100);

  recordDailyScores();
  recordLevelSets();
  recordSetFinished();
  if (self.TRACK) self.TRACK.event("set_completed", { exam: "sat", value: total });
  renderPsatScores();
  renderSessionProgress();
  renderInsights();

  reviewList.innerHTML = "";
  // In question order, whatever order they were answered in.
  answerHistory.slice().sort((a, b) => a.index - b.index).forEach((a) => {
    const li = document.createElement("li");
    const flagged = !!(qStates[a.index] && qStates[a.index].flagged);
    li.className = (a.isCorrect ? "correct" : "wrong") + (flagged ? " flagged" : "");
    li.innerHTML = reviewItemHtml(a, flagged);
    reviewList.appendChild(li);
  });
  setReviewFilter(document.querySelector('[data-filter-for="reviewList"]'), "all");

  showScreen("results");
  // Keyboard and screen-reader users start at the result, not at the top of the page.
  resultTitle.focus({ preventScroll: true });
}

// ── Tests and score scales ──
// The questions are PSAT 8/9 level whichever test is chosen; the test only sets
// the score scale and labels. Section scores (EBRW, Math) are estimates from
// item response theory (irt.js), placed on the scale as min + f × (max − min)
// with f from 0 to 1; the total is their sum.
// (pack variants: psat PSAT/NMSQT & PSAT 10 160–760, sat SAT 200–800, each as
// { name, min, max }). PSAT 8/9 is off the site (owner, 2026-11-29: US
// children's privacy law; student sign-up asks no country or age): no
// variant, grade or option offers it; LEGACY_TESTS only draws a past result
// taken on its scale, under a generic name (the College Board notice no
// longer names that mark, compliance N1); loadProfile moves a PSAT 8/9
// profile to the default, and loadFullTest discards a PSAT 8/9 test left in
// progress (its module 2 can't be built without the removed blueprint).
const TESTS = PACK_VIEWS.tests;
const DEFAULT_TEST = PACK_VIEWS.defaultTest; // "psat"
const LEGACY_TESTS = { psat89: { name: "Earlier practice test (120–720 scale)", min: 120, max: 720, legacy: true } };

// A test's name with its College Board marks (brand.js), for the first visible
// use on a screen: the dashboard badge, the results and score-report titles and
// the module intro. Later uses on the same screen stay plain, and a mark is
// always followed by a noun ("SAT® practice test", never "the SAT®").
function markedName(t) {
  const B = self.SATPREP_BRAND;
  return B && B.markTest ? B.markTest(t.name) : t.name;
}

// A full test's title: "<test> practice test" with its marks, or a retired
// scale's own name, which already says what it is (tester 2026-11-30: not
// "Earlier practice test (120–720 scale) practice test").
function testTitle(t) {
  return t.legacy ? t.name : markedName(t) + " practice test";
}
function testInfo(key) {
  return TESTS[key] || LEGACY_TESTS[key] || TESTS[DEFAULT_TEST];
}
function currentTest() {
  return testInfo(loadProfile().test);
}
function sectionScore(fraction, t) {
  return Math.round(t.min + Math.min(1, Math.max(0, fraction)) * (t.max - t.min));
}

// ── The dashboard's exam pack (platform E1.6) ──
// The progress chart, the estimate card, score history, skill levels and the
// plan read their series, colours, scale and storage keys from an exam pack
// (pack.dashboard in packs/<id>/pack.json), the active one unless a pack is
// passed. For SAT every value is what these functions used before: series rw
// (Reading and Writing, colour slot s1 = --chart-rw) and math (Math, s2 =
// --chart-math), each half the target, on the chosen test's section scale,
// stored under the sat-prep-* keys. Only the SAT pack is active until the
// pack switcher (E1.8); tests/dashboard-pack-test.js renders a synthetic one.
function activePack() { return EXAM_PACKS.active(); }
// A pack passed in, or the active one (these functions are also called with no
// argument, or with an event, from older call sites).
function packOr(pack) { return pack && pack.json && typeof pack.id === "string" ? pack : activePack(); }

// The pack's key of a kind (profile, scores, level, plan, ...): SAT keeps its
// legacy sat-prep-* names, new packs use xp.<pack>.<kind> (core/storage-keys.js).
function packStoreKey(pack, kind) {
  const K = self.STORAGE_KEYS;
  return K ? K.packKey(pack.id, kind) : pack.json.keys.prefix + kind;
}

// The pack's syllabus as { subjects, sections } (core/exam-packs.js model:
// SAT's pack.json syllabus itself; plan-shaped syllabi, GRE, UPSC, MPSC,
// turned into the same shape, E1.8).
function packSyllabus(pack) { return pack.model || pack.json.syllabus; }

// Names a pack writes as plain strings or as { en: ... }.
// In the page's language (core/exam-packs.js text: a pack's { en, mr } labels, e.g. the scholarship papers).
function packText(v) { return v && typeof v === "object" ? (window.EXAM_PACKS ? window.EXAM_PACKS.text(v) : v.en) : v; }

// The score series, in pack order: [{ key, label, color, cls, oldKeys, weight,
// inTotal }]. label: the series' own, else its syllabus section's name. cls:
// the CSS suffix of its marks and legend dot (chart-<cls>, legend-<cls>; SAT
// keeps rw and math, others use the colour slot: chart-s3). oldKeys: day
// fields holding the pre-IRT fraction-correct values (SAT's rw line includes
// the pre-2B reading and writing sets). inTotal: whether the estimate card's
// total counts it (dashboard.estimateCard.total: "sum" every series, a series
// key only that one, e.g. UPSC's gs1 without the qualifying CSAT, "none" no
// total). weight: share of the target, equal over the series in the total
// (over all of them when there is none) unless the series gives one.
function dashSeries(pack) {
  const J = pack.json, D = J.dashboard || {};
  const secName = {};
  for (const sec of packSyllabus(pack).sections) secName[sec.id] = packText(sec.name);
  const list = D.series || packSyllabus(pack).sections.map((sec, i) => ({ key: sec.id, color: "s" + (i % 4 + 1) }));
  const total = (D.estimateCard || {}).total;
  const inTotal = (x) => total === undefined || total === "sum" ? true : total === "none" ? false : x.key === total;
  const counted = list.filter(inTotal).length;
  return list.map(x => ({
    key: x.key,
    label: packText(x.label) || secName[x.key] || x.key,
    color: x.color,
    cls: x.classKey || x.color,
    oldKeys: Array.isArray(x.oldKeys) ? x.oldKeys : [x.key],
    weight: typeof x.weight === "number" ? x.weight : counted ? (inTotal(x) ? 1 / counted : 0) : 1 / list.length,
    inTotal: inTotal(x),
  }));
}
function seriesKeys(pack) { return dashSeries(pack).map(x => x.key); }
function seriesNames(pack) {
  const out = {};
  for (const x of dashSeries(pack)) out[x.key] = x.label;
  return out;
}
// Topics of each series (its syllabus section's subjects' topics, in subject order).
// Topics in an unscored domain (SAT: "Foundations", arithmetic and numbers;
// Math quality audit 2026-11-20): practice only when chosen, never in Auto or
// Mixed sets, full tests, score estimates or the study plan.
function unscoredTopics(pack) {
  const out = new Set();
  try { for (const sec of packSyllabus(pack).sections) for (const d of sec.domains || []) if (d.unscored) for (const t of d.topics) out.add(t.id || t); } catch (_) {}
  return out;
}
function seriesTopics(pack) {
  const syl = packSyllabus(pack);
  const bySubject = Object.fromEntries(syl.subjects.map(x => [x.id, x.topics]));
  const out = {};
  for (const key of seriesKeys(pack)) {
    const sec = syl.sections.find(x => x.id === key);
    out[key] = sec ? [].concat(...sec.subjects.map(x => bySubject[x] || [])) : [];
    if (pack === activePack()) out[key] = out[key].filter(shownTopic);
  }
  return out;
}
function packTopicNames(pack) {
  if (pack === activePack()) return TOPIC_NAMES;
  const out = {};
  for (const sec of packSyllabus(pack).sections) for (const d of sec.domains) for (const t of d.topics) out[t.id] = packText(t.name);
  return out;
}

// The series an answer counts towards, or null: the pack's scoreGroupOf hook
// (SAT: math, everything else rw), else the syllabus section holding its
// subject or topic.
function scoreGroupOf(pack, topic, subject) {
  if (unscoredTopics(pack).has(topic)) return null;
  if (pack.hooks.scoreGroupOf) return pack.hooks.scoreGroupOf(topic, subject);
  const keys = seriesKeys(pack);
  for (const sec of packSyllabus(pack).sections) {
    if (!keys.includes(sec.id)) continue;
    if (sec.subjects.includes(subject) || sec.domains.some(d => d.topics.some(t => t.id === topic))) return sec.id;
  }
  return null;
}

// The scale a series score is shown on, as { name, min, max, round }: the
// pack's dashboard.chartScale when it gives min and max (marks, with its own
// rounding step, default 1), else the active variant's section scale (SAT: the
// test chosen in the profile, exactly currentTest(), rounded to 10).
function dashScale(pack) {
  const cs = (pack.json.dashboard || {}).chartScale;
  if (cs && typeof cs === "object" && Number.isFinite(cs.min) && Number.isFinite(cs.max)) {
    return { name: packText(cs.name) || packText(pack.json.names), min: cs.min, max: cs.max, unit: cs.unit || "", round: Number.isFinite(cs.round) ? cs.round : 1 };
  }
  if (pack === activePack()) return currentTest();
  const v = pack.json.variants.find(x => x.default);
  return { name: packText(v.name) || packText(pack.json.names), min: v.sectionScale.min, max: v.sectionScale.max };
}
function scaleStep(scale) { return Number.isFinite(scale.round) ? scale.round : 10; }
// Whether the scale is the variant's default (SAT: PSAT 8/9, whose notes don't repeat the name).
function isDefaultScale(pack, scale) {
  return pack === activePack() ? scale === TESTS[DEFAULT_TEST] : false;
}

// Full practice tests (the 4-module runner) are SAT's until the pack-driven
// runner (E2.2): its history and the test in progress count only for a pack
// whose hooks say so.
function packTests(pack) { return pack.hooks.legacyFullTests ? loadTestHistory() : []; }
// What the progress chart draws as diamonds: SAT's full tests, or the other
// packs' full mock tests (core/mock.js, P5) as { date, mock: true, sections:
// { series: { f } } }. A mock may score only some series (UPSC's GS Paper I
// mock has no CSAT score). Only the chart reads mocks: the estimate and the
// plan stay on practice sets.
function packChartTests(pack) {
  if (pack.hooks.legacyFullTests) return loadTestHistory();
  return self.MOCK && MOCK.chartTests ? MOCK.chartTests(pack) : [];
}
// Whether the pack's chart shows full-test diamonds (SAT) or mock-test ones.
function packHasMocks(pack) { return !pack.hooks.legacyFullTests && !!(self.MOCK && MOCK.available && MOCK.available(pack)); }

// The pack's profile: SAT's own (loadProfile), else xp.<pack>.profile read
// leniently: { testDate, targetScore, stage }.
function packProfile(pack) {
  const key = packStoreKey(pack, "profile");
  if (key === PROFILE_KEY) return loadProfile();
  const p = parseStoredObject(key);
  return {
    testDate: parseLocalDate(p.testDate) ? p.testDate : null,
    targetScore: Number.isFinite(p.targetScore) && p.targetScore >= 0 ? p.targetScore : null,
    stage: p.stage === undefined ? null : p.stage,
  };
}
// The level prior from onboarding ({ options, levels } for coach.js, and the
// profile field it reads: SAT's grade, the plan's stage), or null.
function levelPrior(pack) {
  const ob = pack.json.onboarding || {};
  const src = ob.stage && ob.stage.levelPrior ? { field: "stage", def: ob.stage } : ob.grade && ob.grade.levelPrior ? { field: "grade", def: ob.grade } : null;
  if (!src) return null;
  return { field: src.field, options: src.def.options || Object.keys(src.def.levelPrior), levels: src.def.levelPrior };
}
function packStage(pack) {
  const prior = levelPrior(pack);
  return prior ? packProfile(pack)[prior.field] : null;
}

// Dates on the chart, in the pack's locale (dashboard.locale; en-US: "Nov 13"
// in titles and the table, "11/13" under the axis).
function dashDates(pack) {
  const locale = (pack.json.dashboard || {}).locale || "en-US";
  const long = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" });
  const short = new Intl.DateTimeFormat(locale, { month: "2-digit", day: "2-digit" });
  const at = (date) => new Date(date + "T12:00:00");
  return { day: (date) => long.format(at(date)), axis: (date) => short.format(at(date)) };
}

// ── Score history (localStorage) for daily progress ──
// Day -> { rw: [f, …], math: […] }: the score of each finished set as a
// position on the scale (0–1; the fraction correct before Phase 2C, the IRT
// estimate since, see recordDailyScores),
// so the chart can be drawn on whichever scale is chosen. Before Phase 2B,
// Reading and Writing were separate sections, recorded under reading / writing;
// those entries are kept and drawn as part of the Reading and Writing line.
// Before Phase 2 it was stored as PSAT 8/9 scaled scores under HISTORY_KEY;
// migrateHistory() converts that once.
const SCORES_KEY = "sat-prep-scores";
const HISTORY_KEY = "sat-prep-history";
const MISTAKES_KEY = "sat-prep-mistakes";
const STUDY_KEY = "sat-prep-study-time";

// ── Study timer (per local calendar day; resets at the user's own midnight) ──
// Entries saved before this change are keyed by IST (study time) or UTC (history)
// dates; they are kept as they are.

function localDateString(d) {
  const now = d || new Date();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return now.getFullYear() + "-" + mm + "-" + dd;
}

// Parses stored JSON, falling back to {} for anything that isn't a plain object.
function parseStoredObject(key) {
  try {
    const v = JSON.parse(localStorage.getItem(key) || "{}");
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch (_) { return {}; }
}

// Day -> seconds; anything that isn't a non-negative number is dropped.
function loadStudyData() {
  const raw = parseStoredObject(STUDY_KEY);
  const out = {};
  for (const [day, secs] of Object.entries(raw)) {
    const n = Number(secs);
    if (typeof secs !== "boolean" && secs !== null && Number.isFinite(n) && n >= 0) out[day] = Math.floor(n);
  }
  return out;
}
function saveStudyData(d) {
  try { localStorage.setItem(STUDY_KEY, JSON.stringify(d)); } catch (_) {}
}

let studyStartTime = null;
let studySaveInterval = null;
let studyDisplayInterval = null;
let setElapsedSeconds = 0;
let setTimerDisplayInterval = null;

function beginStudying() {
  if (studyStartTime !== null) return;
  studyStartTime = Date.now();
  if (studySaveInterval) clearInterval(studySaveInterval);
  studySaveInterval = setInterval(commitStudyElapsed, 5000);
}

function endStudying() {
  if (studyStartTime === null) return;
  commitStudyElapsed();
  studyStartTime = null;
  if (studySaveInterval) { clearInterval(studySaveInterval); studySaveInterval = null; }
}

function commitStudyElapsed() {
  if (studyStartTime === null) return;
  const now = Date.now();
  const elapsedMs = now - studyStartTime;
  if (elapsedMs <= 0) return;
  studyStartTime = now;
  const secs = Math.floor(elapsedMs / 1000);
  if (secs === 0) return;
  setElapsedSeconds += secs;
  const today = localDateString();
  const data = loadStudyData();
  data[today] = (data[today] || 0) + secs;
  saveStudyData(data);
  if (loadGoal().type === "minutes") refreshGoalMet();
}

// ── Per-set timer (resets each time a new set/quiz starts) ──

function resetSetTimer() {
  setElapsedSeconds = 0;
  updateSetTimerDisplay();
}

function currentSetSeconds() {
  const live = studyStartTime !== null ? Math.floor((Date.now() - studyStartTime) / 1000) : 0;
  return setElapsedSeconds + live;
}

function formatSetTime(secs) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return m + ":" + (s < 10 ? "0" + s : s);
}

function updateSetTimerDisplay() {
  if (!setTimerEl) return;
  setTimerEl.textContent = "⏱️ " + formatSetTime(currentSetSeconds());
}

function startSetTimerLoop() {
  updateSetTimerDisplay();
  if (setTimerDisplayInterval) return;
  setTimerDisplayInterval = setInterval(updateSetTimerDisplay, 1000);
}
function stopSetTimerLoop() {
  if (setTimerDisplayInterval) { clearInterval(setTimerDisplayInterval); setTimerDisplayInterval = null; }
}

function todayStudySeconds() {
  const today = localDateString();
  const data = loadStudyData();
  const banked = data[today] || 0;
  const live = studyStartTime !== null ? Math.floor((Date.now() - studyStartTime) / 1000) : 0;
  return banked + live;
}

function formatStudy(secs) {
  if (secs < 60) return secs + "s";
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  if (m < 60) return m + "m " + (s < 10 ? "0" + s : s) + "s";
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return h + "h " + (mm < 10 ? "0" + mm : mm) + "m";
}

function updateStudyDisplay() {
  const el = document.getElementById("studyTimerValue");
  if (!el) return;
  el.textContent = formatStudy(todayStudySeconds());
}

function startStudyDisplayLoop() {
  updateStudyDisplay();
  if (studyDisplayInterval) return;
  studyDisplayInterval = setInterval(updateStudyDisplay, 1000);
}
function stopStudyDisplayLoop() {
  if (studyDisplayInterval) { clearInterval(studyDisplayInterval); studyDisplayInterval = null; }
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) endStudying();
  else if (!quiz.hidden) beginStudying();
});
window.addEventListener("beforeunload", endStudying);

// ── Mistake bank persistence ──

// Topic -> [{ id, timesMissed, timesFixed }]. Drops malformed entries and IDs
// that are neither a stable ID nor an old index ID, plus unknown/empty topics.
const STABLE_ID_RE = /^[rwm][0-9a-f]{10}$/;

function loadMistakes() {
  const raw = parseStoredObject(MISTAKES_KEY);
  const out = {};
  for (const [topic, arr] of Object.entries(raw)) {
    if (!TOPIC_SECTION[topic] || !Array.isArray(arr)) continue;
    const items = arr.filter(x => x && typeof x === "object" && typeof x.id === "string" &&
      (STABLE_ID_RE.test(x.id) || LEGACY_ID_RE.test(x.id)));
    if (items.length > 0) out[topic] = items;
  }
  return out;
}
// Weak spots are also written to a second key that only this version (and
// later ones) uses. Pages from before Phase 3 deleted weak spots whose IDs were
// missing from the data they had loaded, so a tab left open across an update
// could throw away entries this version had already renamed. Whatever such a
// tab removes is restored from the copy on the next load.
const MISTAKES_COPY_KEY = "sat-prep-mistakes-copy";

function saveMistakes(m) {
  try {
    const json = JSON.stringify(m);
    localStorage.setItem(MISTAKES_KEY, json);
    localStorage.setItem(MISTAKES_COPY_KEY, json);
  } catch (_) {}
}

// Puts back weak spots that are in the copy but were removed from the main key
// by someone other than this version. Returns how many came back.
function restoreMistakesFromCopy() {
  let copy = null;
  try { copy = localStorage.getItem(MISTAKES_COPY_KEY); } catch (_) { return 0; }
  if (copy === null) return 0;
  const m = loadMistakes();
  const have = new Set(Object.values(m).flat().map(x => x.id));
  let back = 0;
  const saved = parseStoredObject(MISTAKES_COPY_KEY);
  for (const [topic, arr] of Object.entries(saved)) {
    if (!TOPIC_SECTION[topic] || !Array.isArray(arr)) continue;
    for (const item of arr) {
      if (!item || typeof item.id !== "string" || !STABLE_ID_RE.test(item.id) || have.has(item.id)) continue;
      (m[topic] = m[topic] || []).push(item);
      have.add(item.id);
      back++;
    }
  }
  if (back) saveMistakes(m);
  else if (JSON.stringify(m) !== copy) { try { localStorage.setItem(MISTAKES_COPY_KEY, JSON.stringify(m)); } catch (_) {} }
  return back;
}

// ── Weak spots whose question isn't in the loaded data ──
// Never deleted just for that: a renamed question is followed through
// renames.json; an entry is only removed when it is confirmed gone: missing
// from this release's data, not renamed, and saved by this release or an older
// one (rel). An entry saved by a newer release (this tab has older data) or met
// while the rename map can't be loaded is kept for later.
let renamesLoad = null;
let renameMapNow = null;   // the map once fetched (loadedLevel reads it synchronously)
function loadRenameMap() {
  if (!renamesLoad) {
    renamesLoad = fetchJson("data/legacy/renames.json")
      .then(r => (renameMapNow = (r && r.ids && typeof r.ids === "object" ? r.ids : {})))
      .catch(err => { renamesLoad = null; throw err; });
  }
  return renamesLoad;
}

// entries: [{ id, topic, … }] whose sections are loaded. Resolves to the
// entries that can be reviewed now (renamed ones under their new ID).
function reconcileMissing(entries) {
  const missing = entries.filter(x => !questionById(x.id));
  if (!missing.length) return Promise.resolve(entries);
  return loadRenameMap().catch(() => null).then(ren => {
    const m = loadMistakes();
    const out = [];
    const drop = new Set(), skip = new Set(), moved = new Map();
    for (const x of missing) {
      const to = ren && Object.prototype.hasOwnProperty.call(ren, x.id) ? ren[x.id] : null;
      if (to && questionById(to)) moved.set(x.id, to);
      else if (ren !== null && (Number.isInteger(x.rel) ? x.rel : 0) <= DATA_RELEASE) drop.add(x.id);
      else skip.add(x.id);
    }
    for (const [topic, arr] of Object.entries(m)) {
      const ids = new Set();
      m[topic] = arr.filter(it => !drop.has(it.id)).map(it => (moved.has(it.id) ? { ...it, id: moved.get(it.id) } : it))
        .filter(it => (ids.has(it.id) ? false : (ids.add(it.id), true)));
      if (!m[topic].length) delete m[topic];
    }
    if (drop.size || moved.size) saveMistakes(m);
    for (const x of entries) {
      if (drop.has(x.id) || skip.has(x.id)) continue;
      out.push(moved.has(x.id) ? { ...x, id: moved.get(x.id) } : x);
    }
    return out;
  });
}

// Only finds questions whose section has been loaded (see loadSection).
function questionById(id) {
  const data = sectionData[sectionOfId(id)];
  return (data && data.byId.get(id)) || null;
}

// ── Spaced review of weak spots ──
// Each saved weak spot is { id, timesMissed, timesFixed, due } (see coach.js):
// a miss is due again the next day, then 3, 7, 14 and 30 days after each correct
// review; the 30-day review answered right clears it; a wrong answer starts over.

function addMistake(id, topic) { updateReview(id, topic, false); }

// Applies one answer to the bank: a miss adds or reschedules the question; a
// correct answer only matters for a question already in the bank.
function updateReview(id, topic, isCorrect) {
  if (!id || !topic) return;
  const m = loadMistakes();
  const today = localDateString();
  const list = m[topic] ? m[topic].slice() : [];
  const i = list.findIndex(x => x.id === id);
  if (isCorrect) {
    if (i < 0) return;
    const next = COACH.srsCorrect(COACH.srsFromLegacy(list[i], today), today);
    if (next) list[i] = next === list[i] ? next : { ...next, rel: DATA_RELEASE }; else list.splice(i, 1);
  } else {
    const item = { ...COACH.srsMiss(i >= 0 ? COACH.srsFromLegacy(list[i], today) : { id, timesMissed: 0 }, today), rel: DATA_RELEASE };
    const q = questionById(id);
    if (q) item.lv = difficultyFor(q);
    if (i >= 0) list[i] = item; else list.push(item);
  }
  if (list.length) m[topic] = list; else delete m[topic];
  saveMistakes(m);
  // Its level is noted against this data now, so the next page load needn't fetch its section to know it.
  if (!isCorrect && questionById(id)) noteWeakSpotLevels();
}

// Weak spots due today (or overdue), oldest due date first. Not those whose
// question is loaded and below the difficulty floor (they stay saved, never
// served), unless all: every due one.
function dueItems(m, all) {
  const today = localDateString();
  const out = [];
  for (const [topic, arr] of Object.entries(m || loadMistakes())) {
    if (!all && !shownTopic(topic)) continue;   // a hidden topic (nothing servable): not offered
    for (const item of arr) if (COACH.isDue(item, today) && (all || !knownBelowFloor(item))) out.push({ ...item, topic });
  }
  const dueKey = (x) => (COACH.isDay(x.due) ? x.due : "0000-00-00");
  return out.sort((a, b) => dueKey(a).localeCompare(dueKey(b)) || (b.timesMissed || 0) - (a.timesMissed || 0));
}

// A topic's weak spots without those known to be below the difficulty floor.
function liveItems(arr) { return arr.filter(x => !knownBelowFloor(x)); }

// Each weak spot's level is noted (WEAK_LEVELS_KEY) once its question is
// loaded on this device, so the due counts leave out those below the floor
// from then on, before any section loads (tester, 2026-11-21: old easy weak
// spots kept showing as "N due today" and a plan review after every reload).
// Returns whether anything was noted.
// ren (renames.json's map, when loaded): a weak spot saved under an ID that a
// content release renamed gets its new question's level, and one whose
// question is confirmed gone (as reconcileMissing would drop it) RETIRED_LEVEL;
// the saved weak spots themselves are only rewritten by a review.
// A level noted against this data version, or a loaded question, counts as
// known (lv saved with a miss doesn't: it may be from older data).
const levelKnown = (x) => typeof weakLevels()[x.id] === "string";
// Notes (or, for a stale record, notes again) every weak spot whose question
// or rename target is loaded, and marks RETIRED_LEVEL those confirmed gone.
function noteWeakSpotLevels(ren) {
  ren = ren || renameMapNow;
  const raw = weakLevelsRaw();
  const fresh = raw[WEAK_LEVELS_VERSION_KEY] === CONTENT.version;
  // A record from other data: its SAT levels go (pack entries stay).
  const lv = {};
  for (const [k, v] of Object.entries(raw)) if (fresh || (v && typeof v === "object")) lv[k] = v;
  // (Nothing is written for a student with no SAT levels to note or drop.)
  let changed = !fresh && Object.entries(raw).some(([k, v]) => k !== WEAK_LEVELS_VERSION_KEY && typeof v === "string");
  for (const arr of Object.values(loadMistakes())) for (const x of arr) {
    if (!x || typeof x.id !== "string") continue;
    let q = questionById(x.id);
    if (!q && ren) {
      const to = Object.prototype.hasOwnProperty.call(ren, x.id) ? ren[x.id] : null;
      q = to ? questionById(to) : null;
      if (!q && sectionData[sectionOfId(x.id)] && (Number.isInteger(x.rel) ? x.rel : 0) <= DATA_RELEASE) {
        if (lv[x.id] !== RETIRED_LEVEL) { lv[x.id] = RETIRED_LEVEL; changed = true; }
        continue;
      }
    }
    if (!q) continue;
    const d = difficultyFor(q);
    if (lv[x.id] !== d) { lv[x.id] = d; changed = true; }
  }
  if (changed) {
    lv[WEAK_LEVELS_VERSION_KEY] = CONTENT.version;
    weakLevelsCache = lv;
    try { localStorage.setItem(WEAK_LEVELS_KEY, JSON.stringify(lv)); } catch (_) {}
  }
  return changed;
}
// On the dashboard: weak spots whose level isn't known yet (saved before the
// floor) load their sections quietly, once per page, then the counts and the
// plan are drawn again.
let weakSpotLevelsAsked = false;
function checkWeakSpotLevels() {
  if (weakSpotLevelsAsked) return;
  weakSpotLevelsAsked = true;
  const need = new Set();
  for (const arr of Object.values(loadMistakes())) for (const x of arr) {
    if (levelKnown(x)) continue;
    const s = sectionOfId(x.id);
    if (s && !sectionData[s]) need.add(s);
  }
  const redraw = () => {
    const done = (ren) => { if (noteWeakSpotLevels(ren) && !landing.hidden) renderLanding(); };
    // Weak spots still not in the data after loading: follow renames.json (fetched only then).
    const missing = Object.values(loadMistakes()).some(arr => arr.some(x => !levelKnown(x) && sectionData[sectionOfId(x.id)] && !questionById(x.id)));
    if (!missing) { done(null); return; }
    loadRenameMap().then(done, () => done(null));
  };
  if (!need.size) { redraw(); return; }
  loadSections([...need]).then(redraw).catch(() => { weakSpotLevelsAsked = false; });
}

function renderMistakeBank() {
  const listEl = document.getElementById("mbTopicList");
  const wrap = document.getElementById("mistakeBank");
  const note = document.getElementById("mbNote");
  const dueEl = document.getElementById("mbDue");
  if (!listEl || !wrap) return;

  restoreMistakesFromCopy(); // undo anything an older tab removed meanwhile
  checkWeakSpotLevels();
  const m = loadMistakes();
  // (Not hidden topics: nothing in them can be served.)
  const entries = Object.entries(m).filter(([topic]) => shownTopic(topic)).map(([topic, arr]) => [topic, Array.isArray(arr) ? liveItems(arr) : []]).filter(([, arr]) => arr.length > 0);
  const today = localDateString();
  const dueTotal = dueItems(m).length;

  wrap.hidden = false;
  dueEl.hidden = dueTotal === 0;
  dueEl.innerHTML = dueTotal ? `<span class="mb-due-count"><b>${dueTotal}</b> due today</span>` +
    `<button type="button" id="mbReviewDue" class="btn btn-primary mb-due-btn">Review ${Math.min(dueTotal, DUE_REVIEW_MAX)} due</button>` : "";
  if (dueTotal) document.getElementById("mbReviewDue").addEventListener("click", () => startDueReview());

  if (entries.length === 0) {
    listEl.innerHTML = `<div class="mb-empty">No weak spots yet. Miss a question and it'll show up here for targeted review.` +
      `<br><button type="button" class="link-btn empty-action" data-empty-start>Start today's practice</button></div>`;
    if (note) note.textContent = "";
    syncMbMore();
    return;
  }
  if (note) note.textContent = "Spaced review: a missed question comes back after 1 day, then 3, 7, 14 and 30 days each time you get it right.";

  entries.sort((a, b) => b[1].length - a[1].length);

  listEl.innerHTML = entries.map(([topic, arr]) => {
    const name = TOPIC_NAMES[topic] || topic;
    const icon = TOPIC_ICONS[topic] || "📌";
    const n = arr.length;
    const due = arr.filter(x => COACH.isDue(x, today)).length;
    return `
      <button class="mb-topic" data-bank-topic="${topic}">
        <span class="mb-topic-icon">${icon}</span>
        <span class="mb-topic-body">
          <span class="mb-topic-name">${escapeHtmlAttr(name)}</span>
          <span class="mb-topic-count">${n} question${n === 1 ? "" : "s"} to review</span>
          <span class="mb-topic-due${due ? " has-due" : ""}">${due ? due + " due today" : "Next: " + escapeHtml(nextDueLabel(arr, today))}</span>
        </span>
        <span class="mb-topic-arrow">→</span>
      </button>
    `;
  }).join("");

  listEl.querySelectorAll("[data-bank-topic]").forEach(btn => {
    btn.addEventListener("click", () => startBankReview(btn.dataset.bankTopic));
  });
  syncMbMore();
}

// Desktop: the weak-spot list scrolls inside the side column. While more rows
// are below, it fades out at the bottom and a line says how many more there are.
function syncMbMore() {
  const list = document.getElementById("mbTopicList"), more = document.getElementById("mbMore");
  if (!list || !more) return;
  const rows = [...list.querySelectorAll(".mb-topic")];
  const box = list.getBoundingClientRect();
  const below = rows.filter(r => r.getBoundingClientRect().bottom > box.bottom + 1).length;
  const scrolls = list.scrollHeight > list.clientHeight + 1;
  list.classList.toggle("has-more", scrolls && below > 0);
  more.hidden = !(scrolls && below > 0);
  more.textContent = below > 0 ? plural(below, "more topic") + " below · scroll the list" : "";
}
document.getElementById("mbTopicList").addEventListener("scroll", () => syncMbMore(), { passive: true });
window.addEventListener("resize", () => { if (!landing.hidden) syncMbMore(); });

// "tomorrow", "in 3 days", for the soonest review of a topic with nothing due.
function nextDueLabel(arr, today) {
  const days = arr.map(x => (COACH.isDay(x.due) ? COACH.dayDiff(today, x.due) : 0)).filter(d => d > 0);
  if (!days.length) return "today";
  const d = Math.min(...days);
  return d === 1 ? "tomorrow" : "in " + d + " days";
}

function escapeHtmlAttr(s) {
  return String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\"", "&quot;");
}

const DUE_REVIEW_MAX = 10;

function startBankReview(topic) {
  if (signedOut()) return; // sign up first: nothing starts without an account
  const initial = loadMistakes()[topic];
  if (!Array.isArray(initial) || initial.length === 0) return;

  // Old index-based IDs must be converted before we can look anything up.
  const token = ++loadToken;
  if (loadSchemaVersion() < SCHEMA_VERSION) showLoading("Updating your saved progress…");
  ensureMigrated()
    .then(() => {
      if (token !== loadToken) return;
      const items = (loadMistakes()[topic] || []).slice();
      const sections = new Set(items.map(x => sectionOfId(x.id)).filter(Boolean));
      if (TOPIC_SECTION[topic]) sections.add(TOPIC_SECTION[topic]);
      return ensureSections([...sections]).then(ready => {
        if (!ready) return;
        const now = loadToken; // ensureSections took a new token; still current unless the user left
        return reconcileMissing(items).then(found => { if (now === loadToken) runBankReview(topic, found); });
      });
    })
    .catch(err => {
      if (token !== loadToken) return;
      console.warn("Saved-progress migration failed:", err);
      showLoadingError("Couldn't update your saved weak spots. Check your connection and try again.",
        () => startBankReview(topic));
    });
}

function runBankReview(topic, items) {
  currentPlanTask = null;
  // Entries without a question here were reconciled before (see reconcileMissing);
  // those below the difficulty floor stay saved but aren't served.
  noteWeakSpotLevels();
  items = items.filter(x => questionById(x.id) && !knownBelowFloor(x));
  if (items.length === 0) { nothingToReview(topic); return; }
  const missedIds = new Set(items.map(x => x.id));
  // Due ones first (oldest first), then the rest by when they come due.
  const today = localDateString();
  const order = (x) => (COACH.isDue(x, today) ? "0" : "1") + (COACH.isDay(x.due) ? x.due : "0000-00-00");
  items = items.slice().sort((a, b) => order(a).localeCompare(order(b)));
  const dueInSet = items.filter(x => COACH.isDue(x, today)).length;

  // Layer 1: the exact questions you missed, tagged as bank items (the review schedule updates on answer)
  const missedQuestions = items.map(item => {
    const q = questionById(item.id);
    if (!q) return null;
    return { ...q, _fromBank: true };
  }).filter(Boolean);

  // Layer 2: additional questions in the same topic you have NOT missed yet.
  // Topics live in a single section, so only that section's data is needed.
  const sameTopic = (sectionData[TOPIC_SECTION[topic]] || { byTopic: {} }).byTopic[topic] || [];
  const additionalQuestions = sameTopic.filter(q => !missedIds.has(q._id) && servable(q));

  // Mix: missed ones first (due before not yet due), then fill up to 10 with fresh same-topic questions
  const target = 10;
  const shuffledMissed = missedQuestions;
  let combined;
  if (shuffledMissed.length >= target) {
    combined = shuffledMissed.slice(0, target);
  } else {
    const need = target - shuffledMissed.length;
    const fresh = sampleN(additionalQuestions, Math.min(need, additionalQuestions.length))
      .map(q => ({ ...q, _fromBank: false }));
    combined = [...shuffledMissed, ...fresh];
  }
  combined = shuffle(combined);
  if (combined.length === 0) { showScreen("landing"); return; }

  const missedInSet = combined.filter(q => q._fromBank).length;
  const freshInSet = combined.length - missedInSet;

  currentSection = "bank:" + topic;
  currentQuestions = combined;
  beginSet("Weak spot · " + (TOPIC_NAMES[topic] || topic) +
    "  (" + missedInSet + " missed" + (dueInSet ? ", " + Math.min(dueInSet, missedInSet) + " due" : "") + " + " + freshInSet + " new)");
}

// A weak-spot review found none of its questions (see reconcileMissing): either
// they were removed from the bank (and so from the weak spots), or they belong
// to a newer version of the app than this page. Back to the menu, saying which.
function nothingToReview(topic) {
  const pool = topic === null ? dueItems(null, true) : (loadMistakes()[topic] || []);
  // Not in this page's data and not renamed to a loaded question: kept for a
  // newer version (saved by a newer release than this page's data), or not
  // checked (the rename map couldn't be fetched). Only these get a "kept" message;
  // one below the floor or in a hidden topic is set aside.
  const missing = (x) => !loadedLevel(x.id) && weakLevels()[x.id] !== RETIRED_LEVEL;
  const left = pool.some(x => missing(x) && (Number.isInteger(x.rel) ? x.rel : 0) > DATA_RELEASE);
  const unchecked = !left && renameMapNow === null && pool.some(missing);
  const floored = topic === null ? dueItems(null, true).some(x => knownBelowFloor(x) || !shownTopic(x.topic)) : (!shownTopic(topic) || pool.some(x => knownBelowFloor(x)));
  const topicName = topic === null ? null : TOPIC_NAMES[topic] || topic;
  showScreen("landing");
  if (floored && !left) {
    celebrate("🎯", topicName ? "Nothing to review in " + topicName : "Nothing due to review",
      // No "easy" label on screen (owner rule); same wording as core/runner.js's q.weakSetAside.
      "The questions you missed " + (topicName ? "here " : "") + "aren't part of practice any more, so they're set aside. New misses will show up here again.");
    renderMistakeBank();
  } else if (left) {
    celebrate("🔄", "Reload to review these", "These weak spots are from a newer version of " + APP_NAME + ". Reload the app to review them; they're kept until then.");
  } else if (unchecked) {
    celebrate("📶", "Couldn't open these weak spots", "Check your connection and try again; they're kept until then.");
  } else {
    celebrate("🗂️", topicName ? "Nothing left to review in " + topicName : "Nothing due to review",
      "The questions you missed " + (topicName ? "here " : "") + "were retired in a question-bank update, so they were taken off your weak spots. New misses will show up here again.");
  }
}

// Every weak spot due today, across topics (up to DUE_REVIEW_MAX, oldest first).
function startDueReview(planTaskId) {
  if (signedOut()) return; // sign up first: nothing starts without an account
  if (dueItems().length === 0) { renderMistakeBank(); return; }
  const token = ++loadToken;
  if (loadSchemaVersion() < SCHEMA_VERSION) showLoading("Updating your saved progress…");
  ensureMigrated()
    .then(() => {
      if (token !== loadToken) return;
      const items = dueItems().slice(0, DUE_REVIEW_MAX);
      const sections = [...new Set(items.map(x => sectionOfId(x.id)).filter(Boolean))];
      const stored = countItems(loadMistakes());
      return ensureSections(sections).then(ready => {
        if (!ready) return;
        const now = loadToken; // ensureSections took a new token; still current unless the user left
        return reconcileMissing(items).then(found => {
        if (now !== loadToken) return;
        const qs = found.map(x => questionById(x.id)).filter(q => q && servable(q)).map(q => ({ ...q, _fromBank: true }));
        // All of these were removed from the bank, or are below the difficulty floor
        // (dueItems leaves those out now that their section is loaded): try the next ones that are due.
        noteWeakSpotLevels();
        const floored = found.some(x => knownBelowFloor(x.id));
        if (!qs.length && (countItems(loadMistakes()) < stored || floored) && dueItems().length > 0) { startDueReview(planTaskId); return; }
        if (!qs.length) { nothingToReview(null); return; }
        currentSection = "due";
        currentQuestions = qs;
        currentPlanTask = planTaskId || null;
        beginSet("Spaced review · " + plural(qs.length, "due question"));
        });
      });
    })
    .catch(err => {
      if (token !== loadToken) return;
      console.warn("Saved-progress migration failed:", err);
      showLoadingError("Couldn't update your saved weak spots. Check your connection and try again.", () => startDueReview(planTaskId));
    });
}

const roundFraction = (f) => Math.round(f * 10000) / 10000;

// Keeps only well-formed days: arrays of fractions in 0–1 per section. A pack
// other than SAT keeps its own history (xp.<pack>.scores) in the same shape:
// its subjects' and series' old fraction lists, and irt: { series: [f…] }.
function loadScores(pack) {
  pack = packOr(pack);
  const raw = parseStoredObject(packStoreKey(pack, "scores"));
  const subjects = packSyllabus(pack).subjects.map(x => x.id); // SAT: reading, writing, math (= SECTIONS)
  const series = dashSeries(pack);
  const out = {};
  const keep = (arr) => arr.filter(f => typeof f === "number" && f >= 0 && f <= 1);
  for (const [day, rec] of Object.entries(raw)) {
    if (!rec || typeof rec !== "object" || Array.isArray(rec)) continue;
    const clean = {};
    for (const s of subjects) {
      clean[s] = Array.isArray(rec[s]) ? keep(rec[s]) : [];
    }
    // Older fields of a series (SAT: rw, from Phase 2B until 2C).
    for (const x of series) for (const k of x.oldKeys) if (!(k in clean) && Array.isArray(rec[k])) clean[k] = keep(rec[k]);
    // Since Phase 2C, sets scored with IRT are kept apart from the older
    // fraction-correct values: { irt: { rw: [f…], math: [f…] } }.
    if (rec.irt && typeof rec.irt === "object") {
      clean.irt = {};
      for (const x of series) clean.irt[x.key] = Array.isArray(rec.irt[x.key]) ? keep(rec.irt[x.key]) : [];
    }
    out[day] = clean;
  }
  return out;
}

function saveScores(h, pack) {
  try { localStorage.setItem(packStoreKey(packOr(pack), "scores"), JSON.stringify(h)); return true; } catch (_) { return false; }
}

// One-time conversion of the old PSAT 8/9 scaled history (120–720) to fractions.
// Merging is harmless if it ever ran twice: the chart shows the best per day.
function migrateHistory() {
  let present = false;
  try { present = localStorage.getItem(HISTORY_KEY) !== null; } catch (_) { return; }
  if (!present) return;
  const old = parseStoredObject(HISTORY_KEY);
  const scores = loadScores();
  for (const [day, rec] of Object.entries(old)) {
    if (!rec || typeof rec !== "object" || Array.isArray(rec)) continue;
    for (const s of SECTIONS) {
      if (!Array.isArray(rec[s])) continue;
      for (const v of rec[s]) {
        if (typeof v !== "number" || !Number.isFinite(v)) continue;
        if (!scores[day]) scores[day] = { reading: [], writing: [], math: [] };
        scores[day][s].push(roundFraction(Math.min(1, Math.max(0, (v - 120) / 600))));
      }
    }
  }
  if (saveScores(scores)) {
    try { localStorage.removeItem(HISTORY_KEY); } catch (_) {}
  }
}

// Records this set's own score per test section (not the running session
// total): one value for its Reading and Writing questions, one for Math.
// Since Phase 2C the value is the set's practice estimate as a position on the
// scale (0–1, IRT.practiceEstimate), stored under day.irt so it is never mixed
// up with the older fraction-correct values (day.rw / reading / writing / math),
// which stay as they were and are drawn as "old scoring" (see the chart).
// This set's answers as IRT responses per test section: { rw: [...], math: [...] }
// (per score series of the pack: scoreGroupOf).
function setResponses(pack) {
  pack = packOr(pack);
  const bySection = {};
  for (const a of answerHistory) {
    const key = scoreGroupOf(pack, a.topic, a.section);
    if (key === null || key === undefined) continue;
    const q = questionById(a.id) || { _id: a.id, _topic: a.topic, _section: a.section, _difficulty: a.difficulty, _spr: a.spr };
    (bySection[key] = bySection[key] || []).push({ ...IRT.itemParams(q), u: a.isCorrect ? 1 : 0 });
  }
  return bySection;
}

// A new day in the score history: the subjects' old lists, empty (SAT:
// { reading: [], writing: [], math: [] }, as since Phase 2).
function emptyScoreDay(pack) {
  const day = {};
  for (const x of packSyllabus(pack).subjects) day[x.id] = [];
  return day;
}

function recordDailyScores(pack) {
  pack = packOr(pack);
  const bySection = setResponses(pack);
  const scores = loadScores(pack);
  const today = localDateString();
  if (!scores[today]) scores[today] = emptyScoreDay(pack);
  const keys = seriesKeys(pack);
  for (const key of keys) {
    const list = bySection[key];
    if (!list || list.length === 0) continue;
    if (!scores[today].irt) scores[today].irt = Object.fromEntries(keys.map(k => [k, []]));
    scores[today].irt[key].push(roundFraction(IRT.practiceEstimate(list).f));
  }
  saveScores(scores, pack);
}

// Series colours come from the theme: colour slots --chart-s1..s4 in styles.css
// (s1 = --chart-rw, s2 = --chart-math), through the classes chart-<cls> on the
// marks and legend-<cls> on the legend dots (SAT: chart-rw, chart-math).

// The legend under the chart, from the pack: a dot per series, the full-test
// diamond when the pack has full tests, and the "old scoring" key (hidden
// until a chart shows such a point). For SAT the markup index.html used to have
// (index.html leaves .chart-legend empty). Rebuilt only when the pack changes.
let chartLegendPack = null;
function renderChartLegend(pack) {
  pack = packOr(pack);
  const el = document.querySelector("#progressChart .chart-legend");
  if (!el || chartLegendPack === pack.id) return;
  const items = dashSeries(pack).map(x => `<span class="legend-item"><span class="legend-dot legend-${escapeHtmlAttr(x.cls)}"></span> ${escapeHtml(x.label)}</span>`);
  if (pack.hooks.legacyFullTests) items.push(`<span class="legend-item"><span class="legend-diamond" aria-hidden="true"></span> Full test</span>`);
  else if (packHasMocks(pack)) items.push(`<span class="legend-item"><span class="legend-diamond" aria-hidden="true"></span> Mock test</span>`);
  items.push(`<span id="legendOld" class="legend-item" hidden><span class="legend-hollow" aria-hidden="true"></span> Old scoring (share right, before the update)</span>`);
  el.innerHTML = "\n              " + items.join("\n              ") + "\n            ";
  chartLegendPack = pack.id;
}

function renderProgressChart(pack) {
  pack = packOr(pack);
  const svg = document.getElementById("progressSvg");
  const chartBlock = document.getElementById("progressChart");
  const emptyMsg = document.getElementById("chartEmpty");
  if (!svg || !chartBlock) return;
  renderChartLegend(pack);

  let history = loadScores(pack);
  let tests = packChartTests(pack);
  let dates = [...new Set(Object.keys(history).concat(tests.map(t => t.date)))].sort();
  // A demo deployment (no real server yet) shows a week of made-up scores,
  // labelled as a sample, until the visitor finishes a set of their own: one
  // made-up line per series of the pack (SAT: rw and math, as before E1.6).
  // Only for a pack whose practice is ready: a coming-soon exam can't finish a
  // set, so it keeps its empty text (compliance F6, E1.8).
  let sample = false;
  const practiceReady = !self.EXAM_ROUTER || (EXAM_ROUTER.entry(pack.id) || {}).practice === "ready";
  if (dates.length === 0 && practiceReady && self.SATPREP_BACKEND && SATPREP_BACKEND.isDemo && SATPREP_BACKEND.isDemo()) {
    const lines = [[0.38, 0.41, 0.40, 0.46, 0.49, 0.52, 0.55], [0.33, 0.37, 0.42, 0.41, 0.47, 0.50, 0.54]];
    const keys = seriesKeys(pack);
    history = {};
    for (let i = 0; i < 7; i++) {
      const d = new Date(); d.setDate(d.getDate() - (7 - i));
      const irt = {};
      keys.forEach((k, j) => { irt[k] = [lines[j % lines.length][i]]; });
      history[d.toISOString().slice(0, 10)] = { irt };
    }
    tests = [];
    dates = Object.keys(history).sort();
    sample = true;
  }
  const tableEl = document.getElementById("chartTable");
  // A fresh profile gets a one-line card (styles.css: .is-empty), not an empty chart.
  chartBlock.classList.toggle("is-empty", dates.length === 0);
  if (dates.length === 0) {
    chartBlock.hidden = false;
    if (emptyMsg) emptyMsg.hidden = false;
    svg.innerHTML = `<desc id="chartDesc">No scores yet.</desc>`;
    if (tableEl) tableEl.innerHTML = "";
    return;
  }

  const shown = dates.slice(-14);
  chartBlock.hidden = false;
  if (emptyMsg) emptyMsg.hidden = true;

  const W = 500, H = 200, padL = 42, padR = 12, padT = 12, padB = 28;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

  const test = dashScale(pack);
  const yMin = test.min, yMax = test.max;
  const yFor = (v) => padT + (H - padT - padB) * (1 - (v - yMin) / (yMax - yMin));
  const xStep = shown.length > 1 ? (W - padL - padR) / (shown.length - 1) : 0;
  const xFor = (i) => shown.length === 1 ? (W - padL - padR) / 2 + padL : padL + i * xStep;

  let markup = "";

  // Y-axis grid + labels
  const step = (yMax - yMin) / 5;
  for (let s = yMin + step; s <= yMax; s += step) {
    const y = yFor(s);
    markup += `<line class="chart-grid" x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke-width="1" />`;
    markup += `<text class="chart-axis" x="${padL - 6}" y="${y + 3}" text-anchor="end" font-size="9" font-family="system-ui, sans-serif">${s}</text>`;
  }

  // Optional dashed lines at fixed scores (dashboard.thresholds: [{ value,
  // label }], e.g. a cut-off), labelled at the right end. SAT has none.
  for (const th of (pack.json.dashboard || {}).thresholds || []) {
    if (!th || !Number.isFinite(th.value) || th.value < yMin || th.value > yMax) continue;
    const y = yFor(th.value).toFixed(1);
    const label = packText(th.label) || String(th.value);
    markup += `<line class="chart-threshold" x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke-width="1" stroke-dasharray="4 3"><title>${escapeHtml(label)}: ${th.value}</title></line>`;
    markup += `<text class="chart-axis chart-threshold-label" x="${W - padR}" y="${(Number(y) - 3).toFixed(1)}" text-anchor="end" font-size="8" font-family="system-ui, sans-serif">${escapeHtml(label)}</text>`;
  }

  // Two kinds of practice point (Phase 2C). Sets since the update are IRT
  // estimates (day.irt): filled dots joined into the trend line. Older days hold
  // the fraction right, which ran higher for the same work (10/10 math plotted at
  // the top), so they are drawn as hollow dots outside the trend line, labelled
  // "old scoring". They can't be converted honestly: only the fraction right was
  // saved, not which questions (or how hard) they were. A day with both kinds
  // shows the new one.
  // Reading and Writing old values include the pre-2B separate reading/writing sets.
  const bestOf = (keys, date) => {
    const rec = history[date] || {};
    const all = keys.flatMap(k => Array.isArray(rec[k]) ? rec[k] : []);
    return all.length ? sectionScore(Math.max(...all), test) : null;
  };
  const bestIrt = (key, date) => {
    const list = ((history[date] || {}).irt || {})[key] || [];
    return list.length ? sectionScore(Math.max(...list), test) : null;
  };

  const sections = dashSeries(pack);
  const label = (key) => sections.find(x => x.key === key).label;
  const fmt = dashDates(pack);
  const dayLabel = fmt.day;
  const rows = shown.map(date => {
    const row = { date };
    for (const sec of sections) row[sec.key] = null;
    for (const sec of sections) row[sec.key + "Old"] = false;
    row.test = null;
    return row;
  });

  let anyOld = false;
  for (const sec of sections) {
    const points = [], old = [];
    shown.forEach((date, i) => {
      const now = bestIrt(sec.key, date);
      if (now !== null) { points.push([xFor(i), yFor(now), now, date]); rows[i][sec.key] = now; return; }
      const before = bestOf(sec.oldKeys, date);
      if (before !== null) { old.push([xFor(i), yFor(before), before]); rows[i][sec.key] = before; rows[i][sec.key + "Old"] = true; }
    });
    const name = sec.label;
    if (points.length > 1) {
      const path = points.map((p, i) => (i === 0 ? "M" : "L") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
      markup += `<path class="chart-line chart-${sec.cls}" d="${path}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />`;
    }
    for (const p of points) {
      markup += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.5" class="chart-dot chart-${sec.cls}" stroke-width="1.5"><title>${escapeHtml(name)}, ${escapeHtml(dayLabel(p[3]))}: ${p[2]}</title></circle>`;
    }
    for (const p of old) {
      anyOld = true;
      markup += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.5" fill-opacity="0" class="chart-dot-old chart-${sec.cls}" stroke-width="1.8"><title>Old scoring (share right): ${p[2]}</title></circle>`;
    }
  }

  // Full practice tests: a diamond per section score (best test of the day),
  // so they stand apart from the practice-set dots. Tests scored the old way are hollow too.
  // A mock test (other packs) is drawn the same way, on the pack's own scale.
  const testWord = pack.hooks.legacyFullTests ? "Full test" : "Mock test";
  const scaled = (t, key) => (t.mock ? sectionScore(t.sections[key].f, test) : testSectionScaled(t, key, test));
  shown.forEach((date, i) => {
    const all = tests.filter(t => t.date === date);
    if (!all.length) return;
    for (const sec of sections) {
      const key = sec.key;
      const day = all.filter(t => t.sections && t.sections[key]);
      if (!day.length) continue;
      const best = day.reduce((b, t) => (b === null || scaled(t, key) > scaled(b, key) ? t : b), null);
      const score = scaled(best, key);
      const isOld = !best.mock && !isIrtScored(best);
      if (isOld) anyOld = true;
      const x = xFor(i), y = yFor(score), r = 5.5;
      markup += `<path class="chart-test chart-${sec.cls}${isOld ? " chart-test-old" : ""}${best.mock ? " chart-mock" : ""}" d="M${x.toFixed(1)},${(y - r).toFixed(1)} L${(x + r).toFixed(1)},${y.toFixed(1)} L${x.toFixed(1)},${(y + r).toFixed(1)} L${(x - r).toFixed(1)},${y.toFixed(1)} Z"${isOld ? ` fill-opacity="0"` : ""} stroke-width="1.5"><title>${testWord} ${escapeHtml(label(key))}: ${score}${isOld ? " (old scoring)" : ""}${best.mock && best.mini ? " (mini mock)" : ""}</title></path>`;
      rows[i].test = (rows[i].test ? rows[i].test + ", " : "") + label(key) + " " + score + (isOld ? " (old scoring)" : "") + (best.mock && best.mini ? " (mini mock)" : "");
    }
  });
  const legendOld = document.getElementById("legendOld");
  if (legendOld) legendOld.hidden = !anyOld;

  if (sample) markup += `<text class="chart-axis" x="${W - padR}" y="${padT + 8}" text-anchor="end" font-size="10" font-weight="600" font-family="system-ui, sans-serif">Sample data: finish a set to see yours</text>`;

  // X labels
  shown.forEach((date, i) => {
    markup += `<text class="chart-axis" x="${xFor(i).toFixed(1)}" y="${H - 9}" text-anchor="middle" font-size="9" font-family="system-ui, sans-serif">${escapeHtml(fmt.axis(date))}</text>`;
  });

  // Text alternative: a summary (the chart's description) and the numbers as a table for screen readers.
  const latest = (key) => { for (let i = rows.length - 1; i >= 0; i--) if (rows[i][key] !== null) return rows[i]; return null; };
  const summary = sections.map(sec => {
    const key = sec.key, r = latest(key);
    return r ? `${sec.label} ${r[key]} on ${dayLabel(r.date)}${r[key + "Old"] ? " (old scoring)" : ""}` : `no ${sec.label} scores yet`;
  });
  // Screen readers hear that a sample is a sample (compliance F6).
  const desc = (sample ? "Sample data, not your scores. " : "") + `Best score estimate per day on the ${test.min}–${test.max} scale, last ${plural(shown.length, "day")} with scores. Latest: ${summary.join("; ")}. The table that follows lists every day.`;
  svg.innerHTML = `<desc id="chartDesc">${escapeHtml(desc)}</desc>` + markup;
  if (tableEl) {
    const cell = (r, key) => (r[key] === null ? "—" : r[key] + (r[key + "Old"] ? " (old scoring)" : ""));
    const testCol = tests.length || pack.hooks.legacyFullTests || packHasMocks(pack);
    tableEl.innerHTML = `<table><caption>${sample ? "Sample data, not your scores: d" : "D"}aily progress, ${escapeHtml(test.name)} score estimates</caption>` +
      `<thead><tr><th scope="col">Day</th>${sections.map(sec => `<th scope="col">${escapeHtml(sec.label)}</th>`).join("")}${testCol ? `<th scope="col">${testWord}</th>` : ""}</tr></thead><tbody>` +
      rows.map(r => `<tr><th scope="row">${escapeHtml(dayLabel(r.date))}</th>${sections.map(sec => `<td>${cell(r, sec.key)}</td>`).join("")}${testCol ? `<td>${r.test ? escapeHtml(r.test) : "—"}</td>` : ""}</tr>`).join("") +
      `</tbody></table>`;
  }
}

// Score estimate of the session's answers (irt.js), per test section, with a
// ±1 standard-error range: wide after a short set, narrower as answers add up.
// The card follows the pack (dashboard.estimateCard, the plan's shape):
//   total     "sum" (SAT) the series' scores and their total; a series key: that
//             series is the total (the others are shown but not added); "none":
//             each series on its own, no total
//   showBand  with band: [[marks, percentile], ...] (ascending), a percentile
//             band for the likely range, labelled an estimate (until E2.3's
//             yearly tables)
//   passChip  a series key: a chip saying whether its estimate reaches the
//             qualifying mark, the dashboard threshold for that series
// "marks estimate" on a marks scale (chartScale.unit "marks"), else "score
// estimate". SAT keeps its element IDs (psatEbrw, psatMath, their ranges) and text.
const ESTIMATE_PART_IDS = { rw: "psatEbrw", math: "psatMath" };
function estimatePartId(key) { return ESTIMATE_PART_IDS[key] || "psatPart-" + key; }

// The card's per-series boxes, from the pack (SAT: the markup index.html had;
// index.html leaves .psat-breakdown empty). Rebuilt only when the pack changes.
let estimatePartsPack = null;
function renderEstimateParts(pack) {
  pack = packOr(pack);
  const box = document.querySelector("#psatBlock .psat-breakdown");
  if (!box || estimatePartsPack === pack.id) return;
  const cs = (pack.json.dashboard || {}).chartScale;
  const max = cs && Number.isFinite(cs.max) ? cs.max : pack.json.variants.find(v => v.default).sectionScale.max;
  box.innerHTML = dashSeries(pack).map(x => {
    const id = estimatePartId(x.key);
    return `
            <div class="psat-part">
              <div class="psat-part-label">${escapeHtml(x.label)}</div>
              <div class="psat-part-score"><span id="${escapeHtmlAttr(id)}">—</span><span class="psat-part-range" data-section-range>/${max}</span></div>
              <div id="${escapeHtmlAttr(id)}Range" class="psat-part-band"></div>
            </div>`;
  }).join("") + "\n          ";
  estimatePartsPack = pack.id;
}

// Percentile at a marks value, by straight lines between the table's points.
function bandPercentile(table, marks) {
  if (!Array.isArray(table) || !table.length) return null;
  if (marks <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++) {
    const [m0, p0] = table[i - 1], [m1, p1] = table[i];
    if (marks <= m1) return m1 === m0 ? p1 : p0 + (p1 - p0) * (marks - m0) / (m1 - m0);
  }
  return table[table.length - 1][1];
}

function renderEstimateCard(pack, responses) {
  pack = packOr(pack);
  const resp = responses || sessionStats.responses;
  const block = document.getElementById("psatBlock");
  if (!block) return;
  const series = dashSeries(pack);
  const list = (key) => resp[key] || [];
  if (series.every(x => list(x.key).length === 0)) { block.hidden = true; return; }
  block.hidden = false;
  renderEstimateParts(pack);

  const D = pack.json.dashboard || {};
  const card = D.estimateCard || {};
  const test = dashScale(pack);
  const est = {};
  for (const x of series) est[x.key] = list(x.key).length ? IRT.practiceEstimate(list(x.key), test) : null;
  const practised = series.filter(x => est[x.key]);
  // Only one section practiced so far: that section's score on its own scale,
  // not a "total" out of the whole test. With more than two series, those
  // practised so far are added up. No total at all: the first practised one
  // heads the card, the boxes show them all.
  const done = series.filter(x => x.inTotal && est[x.key]);
  const noTotal = card.total === "none";
  const single = done.length <= 1;
  const head = done.length ? done[0] : practised[0];
  const sum = (f) => done.reduce((a, x) => a + est[x.key][f], 0);
  const total = single ? est[head.key].score : sum("score");
  const low = single ? est[head.key].low : sum("low");
  const high = single ? est[head.key].high : sum("high");
  const name = single ? head.label + " " : "";
  const what = test.unit === "marks" ? "marks estimate" : "score estimate";
  document.getElementById("psatTitle").textContent = "📋 " + markedName(test) + " " + name + what;
  document.getElementById("psatTotalRange").textContent = "/" + (single ? test.max : test.max * done.length);
  block.querySelector(".psat-breakdown").hidden = single && !(noTotal && practised.length > 1);
  block.querySelectorAll("[data-section-range]").forEach(el => { el.textContent = "/" + test.max; });
  const answered = series.reduce((a, x) => a + list(x.key).length, 0);
  const cappedHigh = series.some(x => est[x.key] && est[x.key].capped === "high");
  let band = "";
  if (card.showBand && Array.isArray(card.band)) {
    const lo = bandPercentile(card.band, low), hi = bandPercentile(card.band, high);
    if (lo !== null && hi !== null) band = " About the " + Math.round(lo) + "–" + Math.round(hi) + " percentile band (estimate).";
  }
  document.getElementById("psatRangeNote").textContent = "Likely range " + low + "–" + high +
    (answered < 30 ? ". " + plural(answered, "answer") + " can only narrow it down so far; more practice, or a full test, gives a tighter range." : ".") +
    (cappedHigh ? " The estimate stays close to the hardest questions you got right: try harder questions to show a higher level." : "") + band;
  document.getElementById("psatNote").textContent = "An estimate from this session's answers, weighted by question difficulty. Not an official " +
    (isDefaultScale(pack, test) ? "" : test.name + " ") + "score.";
  document.getElementById("psatTotal").textContent = total;
  for (const x of series) {
    const e = est[x.key], id = estimatePartId(x.key);
    const scoreEl = document.getElementById(id), rangeEl = document.getElementById(id + "Range");
    if (scoreEl) scoreEl.textContent = e ? e.score : "—";
    if (rangeEl) rangeEl.textContent = e ? e.low + "–" + e.high : "";
  }

  // Qualifying chip (a paper that only has to be passed, e.g. UPSC's CSAT).
  let chip = document.getElementById("psatChip");
  const mark = card.passChip ? (D.thresholds || []).find(t => t && t.series === card.passChip && Number.isFinite(t.value)) : null;
  const qe = mark ? est[card.passChip] : null;
  if (!qe) { if (chip) chip.remove(); return; }
  if (!chip) {
    chip = document.createElement("p");
    chip.id = "psatChip";
    document.getElementById("psatRangeNote").before(chip);
  }
  const pass = qe.score >= mark.value;
  chip.className = "psat-chip " + (pass ? "psat-chip-ok" : "psat-chip-low");
  chip.textContent = (packText(mark.label) || "Qualifying mark " + mark.value) + ": " + (pass ? "likely to qualify" : "below the qualifying mark") + " (about " + qe.score + ")";
}
// The old name (results screen): the active pack's card for this session.
function renderPsatScores() { renderEstimateCard(activePack()); }

function renderSessionProgress() {
  const total = sessionStats.totalAnswered;
  if (total === 0) { sessionBlock.hidden = true; return; }
  sessionBlock.hidden = false;

  const correct = sessionStats.totalCorrect;
  const pct = Math.round((correct / total) * 100);
  sessionCorrectEl.textContent = correct;
  sessionTotalEl.textContent = total;
  sessionPctEl.textContent = pct + "%";
  setTimeout(() => { sessionBarFill.style.width = pct + "%"; }, 200);

  const r = sessionStats.bySection.reading, w = sessionStats.bySection.writing;
  const rows = { rw: { answered: r.answered + w.answered, correct: r.correct + w.correct }, math: sessionStats.bySection.math };
  const parts = [];
  for (const s of ["rw", "math"]) {
    const b = rows[s];
    if (b.answered === 0) continue;
    const spct = Math.round((b.correct / b.answered) * 100);
    parts.push(`
      <div class="sess-row">
        <span class="sess-label">${SECTION_LABELS[s]}</span>
        <div class="sess-bar-outer"><div class="sess-bar-fill sess-${s}" style="width:${spct}%"></div></div>
        <span class="sess-num">${b.correct}/${b.answered}</span>
      </div>
    `);
  }
  sessionSectionBreak.innerHTML = parts.length > 1 ? parts.join("") : "";
}

function renderInsights() {
  // Build per-topic accuracy from THIS session's totals
  const topics = Object.entries(sessionStats.byTopic)
    .map(([key, s]) => ({ key, name: TOPIC_NAMES[key] || key, answered: s.answered, correct: s.correct, pct: s.correct / s.answered }));

  if (topics.length === 0) { insightsBlock.hidden = true; return; }
  insightsBlock.hidden = false;

  // Strengths: highest pct (ties broken by more answered)
  const strengths = topics
    .filter(t => t.pct >= 0.7)
    .sort((a, b) => b.pct - a.pct || b.answered - a.answered)
    .slice(0, 3);

  // Weaknesses: lowest pct (need at least 1 attempt)
  const weaknesses = topics
    .filter(t => t.pct < 0.7)
    .sort((a, b) => a.pct - b.pct || b.answered - a.answered)
    .slice(0, 3);

  strengthList.innerHTML = strengths.length
    ? strengths.map(t => topicRow(t, "strong")).join("")
    : `<li class="insight-empty">Not enough data yet — do another set.</li>`;

  weakList.innerHTML = weaknesses.length
    ? weaknesses.map(t => topicRow(t, "weak")).join("")
    : `<li class="insight-empty">Nothing weak so far — keep it up!</li>`;

  recommendationEl.textContent = buildRecommendation(strengths, weaknesses);
}

function topicRow(t, kind) {
  const pct = Math.round(t.pct * 100);
  return `
    <li class="insight-item ${kind}">
      <div class="insight-item-head">
        <span class="insight-item-name">${escapeHtml(t.name)}</span>
        <span class="insight-item-num">${t.correct}/${t.answered} · ${pct}%</span>
      </div>
      <div class="insight-bar-outer"><div class="insight-bar-fill" style="width:${pct}%"></div></div>
    </li>
  `;
}

function buildRecommendation(strengths, weaknesses) {
  if (weaknesses.length === 0 && strengths.length > 0) {
    return `You're solid across the board. Try a harder Mixed set to push yourself.`;
  }
  if (weaknesses.length === 0) {
    return `Answer a few more questions to unlock personalized insights.`;
  }
  const w = weaknesses[0];
  const sectionHint = SECTION_LABELS[TOPIC_SECTION[w.key]] || "the relevant section";
  return `Your weakest area is ${w.name} (${Math.round(w.pct * 100)}%). Practice more ${sectionHint} problems targeting this.`;
}

// ── Full-length practice test ──
// One structure for all three tests (digital SAT, PSAT/NMSQT & PSAT 10, PSAT 8/9):
//   Reading and Writing: Module 1 and Module 2, 27 questions and 32 minutes each
//   an optional 10-minute break
//   Math: Module 1 and Module 2, 22 questions and 35 minutes each
// The blueprint (questions per content domain, typed answers, difficulty mix
// and the 2 unscored pretest questions in each module) is the config table in
// irt.js. Module 2 of each section is adaptive: the Module 1 estimate of θ
// (item response theory, irt.js) against the section's cut decides the route.
// Within a module the student moves freely and can change answers until
// submitting it (or until time runs out); earlier modules are closed. Nothing
// is graded until a module is submitted, and no feedback is shown until the
// report. The test in progress, including the time left on the current module,
// is saved in localStorage after every change and every second, so a reload or
// an accidental close can be resumed from the menu. Time only runs while a
// module is on screen.

const FULLTEST_KEY = "sat-prep-fulltest";
const TEST_HISTORY_KEY = "sat-prep-tests";
const TEST_HISTORY_CAP = 20;
const TEST_MODULES = [
  { section: "rw", n: 1, count: IRT.CONFIG.module.rw.count, minutes: IRT.CONFIG.module.rw.minutes },
  { section: "rw", n: 2, count: IRT.CONFIG.module.rw.count, minutes: IRT.CONFIG.module.rw.minutes },
  { section: "math", n: 1, count: IRT.CONFIG.module.math.count, minutes: IRT.CONFIG.module.math.minutes },
  { section: "math", n: 2, count: IRT.CONFIG.module.math.count, minutes: IRT.CONFIG.module.math.minutes },
];
const BREAK_MS = 10 * 60 * 1000;
const WARNING_MS = 5 * 60 * 1000;
// Difficulty mix of each kind of module (see irt.js), with every easy slot
// made medium by the difficulty floor (core/variety.js): Module 1 is 2/3
// medium and 1/3 hard, the harder Module 2 30% medium and 70% hard, the
// other Module 2 90% medium and 10% hard. The route names say so.
const TIER_MIX = Object.fromEntries(Object.entries(IRT.CONFIG.tierMix).map(([k, m]) => [k, DIFF_FLOOR.floorMix(m)]));
const TIER_LABELS = { standard: "Medium and hard", harder: "Harder", easier: "Medium" };

let fullTest = loadFullTest();   // the test in progress, or null
let testMode = false;            // a module is on screen (quiz or its review page)
let testTicker = null;
let testLastTick = 0;
let testLastSave = 0;
let testReportView = null;       // the finished test the report screen shows

function loadFullTest() {
  try {
    const t = JSON.parse(localStorage.getItem(FULLTEST_KEY) || "null");
    // A test of a retired scale (PSAT 8/9) left in progress: removed, so it doesn't linger.
    if (t && LEGACY_TESTS[t.test]) { localStorage.removeItem(FULLTEST_KEY); return null; }
    if (t && t.v === 1 && Array.isArray(t.modules) && t.modules.length === TEST_MODULES.length &&
        TESTS[t.test] && Number.isInteger(t.mod) && t.mod >= 0 && t.mod < TEST_MODULES.length) return t;
  } catch (_) {}
  return null;
}
function saveFullTest() {
  testLastSave = Date.now();
  try {
    if (fullTest) localStorage.setItem(FULLTEST_KEY, JSON.stringify(fullTest));
    else localStorage.removeItem(FULLTEST_KEY);
  } catch (_) {}
}

function loadTestHistory() {
  try {
    const list = JSON.parse(localStorage.getItem(TEST_HISTORY_KEY) || "[]");
    return Array.isArray(list) ? list.filter(t => t && typeof t.date === "string" && t.sections &&
      t.sections.rw && t.sections.math && Number.isFinite(t.sections.rw.correct) && Number.isFinite(t.sections.math.correct)) : [];
  } catch (_) { return []; }
}
function saveTestHistory(list) {
  try { localStorage.setItem(TEST_HISTORY_KEY, JSON.stringify(list.slice(-TEST_HISTORY_CAP))); } catch (_) {}
}

// ── Scoring (an estimate, not the College Board's scale) ──
// Since Phase 2C a section is scored with item response theory (irt.js): an
// EAP estimate of θ from every scored answer of both modules (pretest
// questions left out), mapped onto the test's scale with a ±1 standard-error
// range. The result is stored with the test as positions on the scale (f, lo,
// hi from 0 to 1), so it can be shown on any test's scale and never changes if
// the model is tuned later.
//
// Tests taken before Phase 2C have no stored score: they keep the score they
// were shown, from the old formula below, and are marked as scored the old
// way. p = fraction correct over both modules of the section:
//   harder: min + (max − min) × (0.2 + 0.8p)
//   easier: min + (max − min) × 0.75p
// rounded to the nearest 10.
function legacySectionScore(correct, total, route, t) {
  const p = total ? Math.min(1, Math.max(0, correct / total)) : 0;
  const f = route === "harder" ? 0.2 + 0.8 * p : 0.75 * p;
  return Math.round((t.min + f * (t.max - t.min)) / 10) * 10;
}
// Kept under its old name for anything (tests, older saved pages) that calls it.
const testSectionScore = legacySectionScore;
// Whether a stored test was scored with IRT (Phase 2C) or the old formula.
function isIrtScored(entry) {
  const s = entry && entry.sections;
  return !!(s && s.rw && s.math && Number.isFinite(s.rw.f) && Number.isFinite(s.math.f));
}
// A stored test's section score on a scale (its own test's unless one is given).
function testSectionScaled(entry, key, t) {
  const s = entry.sections[key];
  t = t || testInfo(entry.test);
  if (Number.isFinite(s.f)) return IRT.toScale(s.f, t);
  return legacySectionScore(s.correct, s.total, s.route, t);
}
// Its ±1 standard-error range on a scale, or null for a test scored the old way.
function testSectionRange(entry, key, t) {
  const s = entry.sections[key];
  t = t || testInfo(entry.test);
  if (!Number.isFinite(s.lo) || !Number.isFinite(s.hi)) return null;
  return [IRT.toScale(s.lo, t), IRT.toScale(s.hi, t)];
}

// Item parameters [a, b, c] of a question, rounded for storage with the test.
function compactParams(q) {
  const it = IRT.itemParams(q);
  return [it.a, it.b, it.c];
}
// Scored responses of a module for the estimate: [{ a, b, c, u }], pretest left out.
function moduleResponses(m) {
  const pre = new Set(Array.isArray(m.pretest) ? m.pretest : []);
  const out = [];
  (m.ids || []).forEach((id, i) => {
    if (pre.has(i)) return;
    let p = Array.isArray(m.params) ? m.params[i] : null;
    if (!Array.isArray(p)) {
      // A module saved before Phase 2C: parameters from the question, or (if
      // its data isn't loaded) a medium question of its topic.
      const q = questionById(id);
      p = compactParams(q || { _id: id, _topic: m.topics && m.topics[i], _section: m.section === "math" ? "math" : TOPIC_SECTION[m.topics && m.topics[i]] || "reading" });
    }
    out.push({ a: p[0], b: p[1], c: p[2], u: m.results && m.results[i] ? 1 : 0 });
  });
  return out;
}

// Largest-remainder split of n into parts proportional to weights.
function apportion(weights, n) {
  const keys = Object.keys(weights);
  const sum = keys.reduce((a, k) => a + weights[k], 0) || 1;
  const out = {};
  const rest = keys.map((k, i) => {
    const exact = n * weights[k] / sum;
    out[k] = Math.floor(exact);
    return { k, r: exact - out[k], i };
  });
  let left = n - keys.reduce((a, k) => a + out[k], 0);
  rest.sort((a, b) => b.r - a.r || a.i - b.i);
  for (let j = 0; left > 0; j = (j + 1) % rest.length, left--) out[rest[j].k]++;
  return out;
}

// Picks a module's questions: the blueprint's operational questions per
// content domain for the test (irt.js), plus the pretest questions, drawn
// from the same pool (their domains in proportion to the module's), the
// module's difficulty mix over all of them, a quarter typed answers in Math,
// one question per passage, nothing used earlier in this test, unseen
// questions first. Topics are spread evenly inside each domain. Seen lists
// only grow (never reset here), so a full test doesn't use up the practice pools.
// Order, as on the test: Reading and Writing by content domain, then by
// question type (the topic order in RW_DOMAINS), easiest to hardest within
// each type; Math from easiest to hardest across the module (by the item
// difficulty b, so the order is finer than the three labels). Pretest
// questions take their place in that order like any other question.
// Returns the questions; the array's `pretest` property lists the positions of
// the unscored ones.
const DIFF_RANK = { easy: 0, medium: 1, hard: 2 };

function buildModule(mod, testKey, usedIds, usedPassages) {
  const isMath = mod.section === "math";
  const domains = (isMath ? MATH_DOMAINS : RW_DOMAINS).filter(d => !d.unscored);   // Foundations: never in a test
  const counts = IRT.domainCounts(mod.section, testKey, mod.n);
  // Pretest questions go to domains at random, weighted by the operational counts.
  const pretestPer = {};
  const weights = domains.map(d => counts[d.key] || 0);
  for (let k = 0; k < IRT.CONFIG.pretestPerModule; k++) {
    let r = Math.random() * weights.reduce((a, b) => a + b, 0);
    const d = domains.find((_, i) => (r -= weights[i]) < 0) || domains[0];
    pretestPer[d.key] = (pretestPer[d.key] || 0) + 1;
  }
  const slots = {};
  for (const d of domains) slots[d.key] = (counts[d.key] || 0) + (pretestPer[d.key] || 0);
  const total = Object.values(slots).reduce((a, b) => a + b, 0);
  // Variety (core/variety.js): one per template and choice set across the module (a mixed set), relaxed only when needed.
  const variety = window.VARIETY ? window.VARIETY.newSet(total, [{ _topic: "a" }, { _topic: "b" }]) : null;
  const sprPlan = isMath ? apportion(slots, IRT.CONFIG.sprPerModule[mod.n - 1] || 0) : {};
  // The difficulty mix is set for the whole module, then dealt out across domains.
  const mix = TIER_MIX[mod.tier] || TIER_MIX.standard;
  const diffs = shuffle(Object.entries(apportion(mix, total)).flatMap(([diff, k]) => Array(k).fill(diff)));
  let dealt = 0;
  const picked = [];
  // Slots the bank couldn't fill at the planned difficulty (filled at the nearest one instead).
  const asked = {}, short = {};
  for (const d of domains) {
    const n = slots[d.key];
    const domainDiffs = diffs.slice(dealt, dealt + n);
    dealt += n;
    const got = [];
    domainDiffs.forEach((diff, k) => {
      const wantSpr = isMath ? k < (sprPlan[d.key] || 0) : null;
      const q = drawQuestion(d.topics, diff, wantSpr, usedIds, usedPassages, variety);
      if (!q) return;
      asked[diff] = (asked[diff] || 0) + 1;
      if (difficultyFor(q) !== diff) short[diff] = (short[diff] || 0) + 1;
      usedIds.add(q._id);
      if (q.passage) usedPassages.add(q.passage);
      got.push(q);
    });
    // Which of the domain's questions are pretest: random, so nothing marks them.
    const pre = new Set(shuffle(got.map((_, i) => i)).slice(0, pretestPer[d.key] || 0));
    got.forEach((q, i) => picked.push({ q, pretest: pre.has(i), b: IRT.itemParams(q).b }));
  }
  const ranked = shuffle(picked);
  if (isMath) {
    ranked.sort((a, b) => a.b - b.b);
  } else {
    ranked.sort((a, b) => domainRank(a.q) - domainRank(b.q) || typeRank(a.q) - typeRank(b.q) || a.b - b.b);
  }
  const out = ranked.map(x => x.q);
  out.pretest = ranked.map((x, i) => (x.pretest ? i : -1)).filter(i => i >= 0);
  // The module's difficulty plan as met: { hard: [asked, short] } where some slots had to move (shown in the report).
  const miss = Object.keys(short).filter(d => short[d] > 0);
  if (miss.length) out.mixShort = Object.fromEntries(miss.map(d => [d, [asked[d], short[d]]]));
  return out;
}

// Position of a question's type (topic) inside its content domain.
function typeRank(q) {
  const d = TOPIC_DOMAIN[topicFor(q)];
  return d ? d.topics.indexOf(topicFor(q)) : 99;
}

// One question from a domain: a random topic with candidates, then a random
// question, relaxing (unseen → seen, difficulty, typed/choice) only as needed.
// variety: the module's rules (core/variety.js), tried strictest first inside each tier.
function drawQuestion(topics, diff, wantSpr, usedIds, usedPassages, variety) {
  diff = DIFF_FLOOR.floor(diff);
  // Only questions at or above the difficulty floor, whichever tier finds one.
  const all = (t) => {
    const data = sectionData[TOPIC_SECTION[t]];
    return data && data.byTopic[t] ? servableOf(data.byTopic[t]) : [];
  };
  // Short of the asked difficulty (Math hard is thin since the 2026-11-20 retag):
  // the nearest difficulty first (hard -> medium, easy -> medium, medium -> hard,
  // then easy), before any difficulty at all.
  const near = { hard: ["medium", "easy"], easy: ["medium", "hard"], medium: ["hard", "easy"] }[diff] || [];
  const tiers = [
    (q) => difficultyFor(q) === diff && (wantSpr === null || isSpr(q) === wantSpr) && !seenIds[q._section].has(q._id),
    (q) => difficultyFor(q) === diff && (wantSpr === null || isSpr(q) === wantSpr),
    ...near.map(d => (q) => difficultyFor(q) === d && (wantSpr === null || isSpr(q) === wantSpr)),
    (q) => wantSpr === null || isSpr(q) === wantSpr,
    () => true,
  ];
  const V = window.VARIETY;
  // Variety before difficulty: a question at the nearest difficulty from a new
  // template beats another copy of a template already in the module.
  const passes = V && variety ? [[1, 2], [3, 4]] : [[4]];
  for (const levels of passes) for (const ok of tiers) {
    for (const level of levels) {
      const options = shuffle(topics).map(t => all(t).filter(q => !usedIds.has(q._id) && !(q.passage && usedPassages.has(q.passage)) && ok(q) && (level >= 4 || V.allows(variety, q, level))))
        .filter(list => list.length > 0);
      if (options.length) {
        const list = options[0];
        const q = list[Math.floor(Math.random() * list.length)];
        seenIds[q._section].add(q._id);
        if (V && variety) V.add(variety, q);
        return q;
      }
    }
  }
  return null;
}

function newModuleState(m) {
  return {
    section: m.section, n: m.n, tier: m.n === 1 ? "standard" : null,
    ids: [], topics: [], answers: [], flagged: [], struck: [], index: 0, pretest: [], params: [],
    limitMs: m.minutes * 60000, remainingMs: m.minutes * 60000, usedMs: 0,
    warned: false, submitted: false, timeUp: false, results: null, correct: null,
  };
}

function moduleLabel(mod) {
  return SECTION_LABELS[mod.section] + " · Module " + mod.n;
}
function moduleNeeds(mod) { return mod.section === "math" ? ["math"] : ["reading", "writing"]; }

function formatClock(ms) {
  const secs = Math.max(0, Math.ceil(ms / 1000));
  return Math.floor(secs / 60) + ":" + String(secs % 60).padStart(2, "0");
}

// ── Landing card ──

const ftStart = document.getElementById("ftStart");
const ftResume = document.getElementById("ftResume");
const ftResumeText = document.getElementById("ftResumeText");
const ftHistory = document.getElementById("ftHistory");

function renderFullTestCard() {
  const t = currentTest();
  document.getElementById("ftDesc").textContent = t.name + " format: Reading and Writing (2 × 27 questions, 32 min each), " +
    "a 10-minute break, then Math (2 × 22 questions, 35 min each). Module 2 adapts to how you did on Module 1, " +
    "and each module has 2 unscored questions, as on the real test.";
  ftResume.hidden = !fullTest;
  ftStart.hidden = !!fullTest;
  if (fullTest) {
    const mod = fullTest.modules[fullTest.mod];
    ftResumeText.textContent = fullTest.stage === "break"
      ? "Test in progress: break before Math (" + formatClock(fullTest.breakRemainingMs) + " left)."
      : "Test in progress: " + moduleLabel(mod) + (mod.ids.length ? ", " + formatClock(mod.remainingMs) + " left." : ", not started yet.");
  }
  const list = loadTestHistory().slice().reverse().slice(0, 5);
  ftHistory.hidden = list.length === 0;
  ftHistory.innerHTML = list.length === 0 ? "" :
    `<li class="ft-history-head">Past tests</li>` + list.map(e => {
      const tt = testInfo(e.test);
      const rw = testSectionScaled(e, "rw"), m = testSectionScaled(e, "math");
      return `<li><button type="button" class="ft-past" data-test-id="${escapeHtmlAttr(String(e.id))}">` +
        `<span class="ft-past-date">${escapeHtml(e.date)} · ${escapeHtml(tt.name)}</span>` +
        `<span class="ft-past-score"><b>${rw + m}</b>/${tt.max * 2}</span>` +
        `<span class="ft-past-parts">R&amp;W ${rw} · Math ${m}${isIrtScored(e) ? "" : " · old scoring"}</span></button></li>`;
    }).join("");
}

ftStart.addEventListener("click", startFullTest);
document.getElementById("ftResumeBtn").addEventListener("click", resumeFullTest);
document.getElementById("ftDiscardBtn").addEventListener("click", () => {
  if (!window.confirm("Discard the practice test in progress? Its answers will be lost.")) return;
  fullTest = null;
  saveFullTest();
  renderFullTestCard();
});
ftHistory.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-test-id]");
  if (!btn) return;
  const entry = loadTestHistory().find(t => String(t.id) === btn.dataset.testId);
  if (entry) showTestReport(entry);
});

function startFullTest() {
  if (signedOut()) return; // sign up first: nothing starts without an account
  const test = loadProfile().test;
  fullTest = {
    v: 1, test, startedAt: Date.now(), stage: "intro", mod: 0, note: "",
    modules: TEST_MODULES.map(newModuleState),
    breakRemainingMs: BREAK_MS, timerHidden: false,
  };
  saveFullTest();
  showTestIntro();
}

function resumeFullTest() {
  if (signedOut()) return; // sign up first: nothing starts without an account
  if (!fullTest) return;
  if (fullTest.stage === "break") showTestBreak();
  else showTestIntro();
}

// ── Before each module: what's coming, and a Start (or Resume) button ──

function showTestIntro() {
  const mod = fullTest.modules[fullTest.mod];
  const plan = TEST_MODULES[fullTest.mod];
  const started = mod.ids.length > 0;
  document.getElementById("tiLabel").textContent = testTitle(testInfo(fullTest.test));
  document.getElementById("tiTitle").textContent = moduleLabel(mod);
  document.getElementById("tiFacts").textContent = plan.count + " questions · " +
    (started ? formatClock(mod.remainingMs) + " left" : plan.minutes + " minutes") +
    (mod.n === 2 ? " · " + TIER_LABELS[mod.tier] + " module" : "");
  const note = document.getElementById("tiNote");
  note.textContent = fullTest.note || "";
  note.hidden = !fullTest.note;
  document.getElementById("tiMath").hidden = mod.section !== "math";
  // Desktop: the module at a glance, beside the directions.
  const glance = [
    ["Section", SECTION_LABELS[mod.section]],
    ["Module", mod.n + " of 2"],
    ["Questions", String(plan.count)],
    [started ? "Time left" : "Time", started ? formatClock(mod.remainingMs) : plan.minutes + " minutes"],
  ];
  if (mod.n === 2) glance.push(["Difficulty", TIER_LABELS[mod.tier] || "—"]);
  document.getElementById("tiGlance").innerHTML = glance.map(([k, v]) => `<div><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`).join("");
  document.getElementById("tiStart").textContent = started ? "Resume module" : "Start module";
  showScreen("testIntro");
  document.getElementById("tiStart").focus({ preventScroll: true });
}

document.getElementById("tiStart").addEventListener("click", beginModule);
// The test is saved after every change, so leaving here needs no confirmation.
document.getElementById("tiBack").addEventListener("click", () => {
  showScreen("landing");
  celebrate("💾", "Your practice test is saved", "Resume it anytime from Full practice test.");
});

function beginModule() {
  if (!fullTest) return;
  // A test saved by an older version may hold renamed IDs: migrate them first.
  if (loadSchemaVersion() < SCHEMA_VERSION) {
    const token = ++loadToken;
    showLoading("Updating your saved progress…");
    ensureMigrated()
      .then(() => { if (token === loadToken) beginModule(); })
      .catch(err => {
        if (token !== loadToken) return;
        console.warn("Saved-progress migration failed:", err);
        showLoadingError("Couldn't update your saved test for this version. Check your connection and try again.", beginModule);
      });
    return;
  }
  const mod = fullTest.modules[fullTest.mod];
  ensureSections(moduleNeeds(mod)).then(ready => {
    if (!ready || !fullTest) return;
    fullTest.note = "";
    if (mod.ids.length === 0) {
      const used = new Set(), passages = new Set();
      for (const m of fullTest.modules) for (const id of m.ids) {
        used.add(id);
        const q = questionById(id);
        if (q && q.passage) passages.add(q.passage);
      }
      const qs = buildModule(mod, fullTest.test, used, passages);
      saveSeen();
      mod.ids = qs.map(q => q._id);
      mod.topics = qs.map(q => q._topic);
      mod.pretest = qs.pretest || [];
      if (qs.mixShort) mod.mixShort = qs.mixShort;
      mod.params = qs.map(compactParams);
      mod.answers = qs.map(() => null);
      mod.flagged = qs.map(() => false);
      mod.struck = qs.map(q => qtypeOf(q).newStruck(q));
      mod.index = 0;
    }
    fullTest.stage = "module";
    saveFullTest();
    enterModule();
  });
}

// Questions of the module in progress that an update removed from the bank
// (its sections are loaded) are swapped for another question of the same type
// and difficulty, or failing that the same content domain, typed or with
// choices as before, not used elsewhere in this test. Answers, marks and
// cross-outs of every other question stay where they were; the new question
// starts unanswered and the module's item parameters follow it, so scoring and
// routing work as for any module. Returns how many were replaced, or -1 if one
// couldn't be (nothing is changed then).
function replaceMissingTestQuestions(mod) {
  return swapTestQuestions(mod, mod.ids.map((id, i) => (questionById(id) ? -1 : i)).filter(i => i >= 0));
}
// The difficulty floor: a test started before it (tester, 2026-11-21: 9 of
// 27 easy in a resumed Module 1) has its questions below the floor in the
// module on screen swapped the same way, for a medium or hard one (an easy
// slot is drawn as medium). Their answers, if any, are dropped: the module
// isn't submitted yet. Returns how many were swapped, or -1 (nothing changed).
function replaceBelowFloorTestQuestions(mod) {
  return swapTestQuestions(mod, mod.ids.map((id, i) => { const q = questionById(id); return q && !servable(q) ? i : -1; }).filter(i => i >= 0));
}
function swapTestQuestions(mod, missing) {
  if (!missing.length) return 0;
  const used = new Set(), passages = new Set();
  for (const m of fullTest.modules) for (const id of m.ids) {
    used.add(id);
    const q = questionById(id);
    if (q && q.passage) passages.add(q.passage);
  }
  const picks = [];
  for (const i of missing) {
    const topic = mod.topics[i];
    const p = Array.isArray(mod.params) ? mod.params[i] : null;
    const b = Array.isArray(p) && Number.isFinite(p[1]) ? p[1] : 0;
    const diff = b < -0.5 ? "easy" : b > 0.5 ? "hard" : "medium";
    const wantSpr = mod.section === "math" ? Array.isArray(mod.struck[i]) && mod.struck[i].length === 0 : null;
    const domain = TOPIC_DOMAIN[topic];
    let q = TOPIC_SECTION[topic] ? drawQuestion([topic], diff, wantSpr, used, passages) : null;
    if (!q && domain) q = drawQuestion(domain.topics, diff, wantSpr, used, passages);
    if (!q) return -1;
    used.add(q._id);
    if (q.passage) passages.add(q.passage);
    picks.push([i, q]);
  }
  for (const [i, q] of picks) {
    mod.ids[i] = q._id;
    mod.topics[i] = q._topic;
    if (Array.isArray(mod.params)) mod.params[i] = compactParams(q);
    mod.answers[i] = null;
    mod.flagged[i] = false;
    mod.struck[i] = qtypeOf(q).newStruck(q);
  }
  if (Array.isArray(mod.gone)) delete mod.gone;
  saveSeen();
  saveFullTest();
  return picks.length;
}

// Puts the current module on the quiz screen, restoring answers, marks and cross-outs.
function enterModule() {
  if (signedOut()) return;
  const mod = fullTest.modules[fullTest.mod];
  const replaced = replaceMissingTestQuestions(mod);
  const floored = replaced < 0 ? 0 : replaceBelowFloorTestQuestions(mod);
  const qs = mod.ids.map(questionById);
  if (replaced < 0 || floored < 0 || qs.some(q => !q)) {
    // A question vanished and nothing could stand in for it: the module can't be shown.
    window.alert("This test's questions are no longer available after an update, so it has to be discarded.");
    fullTest = null;
    saveFullTest();
    showScreen("landing");
    return;
  }
  if (replaced > 0) {
    celebrate("🔄", "Your test was updated",
      plural(replaced, "question") + " in this module " + (replaced === 1 ? "was" : "were") + " retired from the question bank and replaced with " +
      (replaced === 1 ? "a similar one" : "similar ones") + ". " + (replaced === 1 ? "It starts" : "They start") + " unanswered; your other answers are kept.");
  }
  if (floored > 0) {
    celebrate("🔄", "Your test was updated",
      // No "easy" label on screen (owner rule): the count says what changed, not how hard the old ones were.
      plural(floored, "question") + " in this module " + (floored === 1 ? "was" : "were") + " replaced with " + (floored === 1 ? "a medium or hard one" : "medium or hard ones") +
      ", because practice now starts at medium. " + (floored === 1 ? "It starts" : "They start") + " unanswered; your other answers are kept.");
  }
  testMode = true;
  currentSection = "test";
  currentQuestions = qs.map(q => ({ ...q }));
  answerHistory = [];
  stats = { correct: 0, wrong: 0 };
  qStates = currentQuestions.map((q, i) => {
    const st = newQState(q);
    qtypeOf(q).restore(st, mod.answers[i], mod.struck[i]);
    st.flagged = !!mod.flagged[i];
    return st;
  });
  currentIndex = Math.min(Math.max(0, mod.index || 0), currentQuestions.length - 1);
  // Section and module as two parts (same text), so the desktop bar can show
  // "Module 1" clearly next to the section name.
  const [secName, modName] = moduleLabel(mod).split(" · ");
  sectionLabel.innerHTML = `<span class="lbl-sec">${escapeHtml(secName)}</span><span class="lbl-sep"> · </span><span class="lbl-mod">${escapeHtml(modName || "")}</span>`;
  qTotalEl.textContent = currentQuestions.length;
  setNavOpen(false);
  resetCalculator();
  showScreen("quiz");
  renderQuestion();
  focusQuestion();
  startTestClock();
}

// Copies the on-screen state of the module into the saved test.
function saveTestProgress() {
  if (!fullTest || !testMode) return;
  const mod = fullTest.modules[fullTest.mod];
  qStates.forEach((st, i) => {
    const q = currentQuestions[i];
    const qt = qtypeOf(q);
    mod.answers[i] = qt.save(st);
    mod.flagged[i] = !!st.flagged;
    if (qt.strikeable) mod.struck[i] = st.struck.slice();
  });
  mod.index = currentIndex;
  saveFullTest();
}

// Back / Next in a module; Next on the last question opens the review page.
function testStep(dir) {
  if (!testMode) return;
  if (!moduleReview.hidden) return;
  const next = currentIndex + dir;
  if (next < 0) return;
  if (next >= currentQuestions.length) { showModuleReview(); return; }
  currentIndex = next;
  renderQuestion();
  saveTestProgress();
  focusQuestion();
}

const testBackBtn = document.getElementById("testBackBtn");
const testNextBtn = document.getElementById("testNextBtn");
testBackBtn.addEventListener("click", () => testStep(-1));
testNextBtn.addEventListener("click", () => testStep(1));

function syncTestNav() {
  testBackBtn.hidden = !testMode;
  testNextBtn.hidden = !testMode;
  if (!testMode) return;
  testBackBtn.disabled = currentIndex === 0;
  testNextBtn.textContent = currentIndex === currentQuestions.length - 1 ? "Review →" : "Next →";
  syncFloatAction();
}

// ── Clock ──
// remainingMs only counts down while a module (or its review page) is on
// screen. Each tick subtracts the real time since the last tick (Date.now), so
// throttled timers in a background tab still count correctly.

function startTestClock() {
  stopTestClock();
  testLastTick = Date.now();
  testTicker = setInterval(testTick, 250);
  renderTestClock();
}
function stopTestClock() {
  if (testTicker) { clearInterval(testTicker); testTicker = null; }
}

function testTick() {
  if (!fullTest) { stopTestClock(); return; }
  const now = Date.now();
  const dt = Math.max(0, now - testLastTick);
  testLastTick = now;
  if (fullTest.stage === "break") {
    fullTest.breakRemainingMs -= dt;
    renderBreakClock();
    if (fullTest.breakRemainingMs <= 0) { endBreak(); return; }
  } else {
    const mod = fullTest.modules[fullTest.mod];
    mod.remainingMs -= dt;
    mod.usedMs += dt;
    if (mod.remainingMs <= 0) {
      mod.remainingMs = 0;
      submitModule(true);
      return;
    }
    if (!mod.warned && mod.remainingMs <= WARNING_MS) {
      mod.warned = true;
      fullTest.timerHidden = false;
      showTimeWarning();
    }
    renderTestClock();
  }
  if (now - testLastSave >= 1000) {
    if (testMode) saveTestProgress(); else saveFullTest();
  }
}

// Leaving the module screens stops the clock and saves where it was.
function pauseFullTest() {
  if (!fullTest) return;
  if (testTicker) testTick();
  stopTestClock();
  if (testMode) saveTestProgress();
  else saveFullTest();
  testMode = false;
}

const testTimerEl = document.getElementById("testTimer");
const timerToggle = document.getElementById("timerToggle");
const reviewTimerEl = document.getElementById("reviewTimer");
const timeWarning = document.getElementById("timeWarning");

function renderTestClock() {
  if (!fullTest) return;
  const mod = fullTest.modules[fullTest.mod];
  const text = formatClock(mod.remainingMs);
  const low = mod.remainingMs <= WARNING_MS;
  const hidden = fullTest.timerHidden && !low;
  testTimerEl.textContent = text;
  testTimerEl.hidden = hidden;
  testTimerWrap.classList.toggle("low", low);
  timerToggle.hidden = low;
  timerToggle.textContent = hidden ? "Show timer" : "Hide";
  timerToggle.setAttribute("aria-pressed", hidden ? "true" : "false");
  reviewTimerEl.textContent = hidden ? "" : text + " left";
  reviewTimerEl.classList.toggle("low", low);
}

timerToggle.addEventListener("click", () => {
  if (!fullTest) return;
  fullTest.timerHidden = !fullTest.timerHidden;
  renderTestClock();
  saveFullTest();
});

function showTimeWarning() {
  timeWarning.hidden = false;
  timeWarning.textContent = "5 minutes left in this module.";
  setTimeout(() => { timeWarning.hidden = true; }, 8000);
}

// ── Review page at the end of a module ──

function showModuleReview() {
  if (!fullTest || !testMode) return;
  saveTestProgress();
  setNavOpen(false);
  closePanels();
  const mod = fullTest.modules[fullTest.mod];
  document.getElementById("mrTitle").textContent = moduleLabel(mod) + ": check your work";
  const unanswered = qStates.filter((st, i) => !isAnsweredState(st, currentQuestions[i])).length;
  const marked = qStates.filter(st => st.flagged).length;
  document.getElementById("mrSummary").textContent =
    plural(currentQuestions.length - unanswered, "question") + " answered · " + unanswered + " unanswered · " + marked + " marked for review";
  document.getElementById("mrGrid").innerHTML = qStates.map((st, i) => {
    const done = isAnsweredState(st, currentQuestions[i]);
    const words = [done ? "answered" : "unanswered"];
    if (st.flagged) words.push("marked for review");
    return `<button type="button" class="nav-q ${done ? "answered" : "open"}${st.flagged ? " flagged" : ""}" data-review-q="${i}" ` +
      `aria-label="Question ${i + 1}, ${words.join(", ")}">${i + 1}${st.flagged ? '<span class="nav-flag" aria-hidden="true"></span>' : ""}</button>`;
  }).join("");
  document.getElementById("mrSubmit").textContent = "Submit " + moduleLabel(mod).replace(" · ", " ");
  showScreen("moduleReview");
  renderTestClock();
  document.getElementById("mrTitle").focus({ preventScroll: true });
}

document.getElementById("mrGrid").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-review-q]");
  if (!btn) return;
  currentIndex = parseInt(btn.dataset.reviewQ, 10);
  backToModule();
});
document.getElementById("mrBack").addEventListener("click", () => {
  currentIndex = currentQuestions.length - 1;
  backToModule();
});
document.getElementById("mrSubmit").addEventListener("click", () => {
  const unanswered = qStates.filter((st, i) => !isAnsweredState(st, currentQuestions[i])).length;
  const msg = (unanswered ? "You have " + plural(unanswered, "unanswered question") + ". " : "") +
    "Submit this module? You can't come back to it.";
  if (!window.confirm(msg)) return;
  submitModule(false);
});
document.getElementById("mrMenu").addEventListener("click", leaveQuiz);

function backToModule() {
  testMode = true;
  showScreen("quiz");
  renderQuestion();
  saveTestProgress();
  focusQuestion();
}

// Grades the module (now final), routes Module 2 and moves on.
function submitModule(timeUp) {
  if (!fullTest) return;
  stopTestClock();
  if (testMode) saveTestProgress();
  const mod = fullTest.modules[fullTest.mod];
  mod.submitted = true;
  mod.timeUp = !!timeUp;
  mod.results = mod.ids.map((id, i) => {
    const q = questionById(id);
    const a = mod.answers[i];
    if (!q || a === null || a === undefined || a === "") return 0;
    return qtypeOf(q).scoreSaved(q, a) ? 1 : 0;
  });
  if (!Array.isArray(mod.params) || mod.params.length !== mod.ids.length) {
    mod.params = mod.ids.map((id, i) => { const q = questionById(id); return q ? compactParams(q) : null; });
  }
  const pre = new Set(mod.pretest || []);
  // Right answers to scored questions (pretest questions don't count).
  mod.correct = mod.results.reduce((s, v, i) => s + (pre.has(i) ? 0 : v), 0);
  if (mod.n === 1) {
    // Route by the Module 1 estimate of θ against the section's cut (irt.js).
    mod.theta = Math.round(IRT.eap(moduleResponses(mod)).theta * 1000) / 1000;
    fullTest.modules[fullTest.mod + 1].tier = IRT.route(mod.theta, mod.section);
  }
  testMode = false;
  closePanels();
  fullTest.note = timeUp ? "Time ran out, so " + moduleLabel(mod) + " was submitted automatically." : "";
  if (fullTest.mod === TEST_MODULES.length - 1) {
    finishFullTest();
    return;
  }
  fullTest.mod++;
  if (mod.section === "rw" && mod.n === 2) {
    fullTest.stage = "break";
    saveFullTest();
    showTestBreak();
  } else {
    fullTest.stage = "intro";
    saveFullTest();
    showTestIntro();
  }
}

// ── Break between the sections ──

function showTestBreak() {
  const note = document.getElementById("tbNote");
  note.textContent = fullTest.note || "";
  note.hidden = !fullTest.note;
  showScreen("testBreak");
  renderBreakClock();
  stopTestClock();
  testLastTick = Date.now();
  testTicker = setInterval(testTick, 250);
  document.getElementById("tbResume").focus({ preventScroll: true });
  // Fetch the math questions quietly now, so Math Module 1 starts without a wait.
  loadSections(["math"]).catch(() => {});
}
function renderBreakClock() {
  document.getElementById("tbClock").textContent = formatClock(fullTest.breakRemainingMs);
}
function endBreak() {
  stopTestClock();
  if (!fullTest) return;
  fullTest.stage = "intro";
  fullTest.note = "";
  saveFullTest();
  showTestIntro();
}
document.getElementById("tbResume").addEventListener("click", endBreak);
document.getElementById("tbMenu").addEventListener("click", leaveQuiz);

// ── The end: record, weak spots, report ──

// v2 (Phase 2C): sections hold the IRT estimate (theta, se and the scale
// positions f / lo / hi) next to the counts; modules hold the pretest
// positions and item parameters. correct / total count scored questions only.
// Version-1 readers only need correct, total and route, which are still there.
function finishFullTest() {
  const t = fullTest;
  const sections = {};
  for (const key of ["rw", "math"]) {
    const mods = t.modules.filter(m => m.section === key);
    const est = IRT.estimate(mods.flatMap(moduleResponses));
    sections[key] = {
      correct: mods.reduce((s, m) => s + m.correct, 0),
      total: mods.reduce((s, m) => s + m.ids.length - (m.pretest || []).length, 0),
      route: mods[1].tier,
      theta: est.theta, se: est.se, f: est.f, lo: est.lo, hi: est.hi,
    };
  }
  const entry = {
    v: 2, id: t.startedAt, date: localDateString(), completedAt: Date.now(), test: t.test, sections,
    modules: t.modules.map(m => ({
      section: m.section, n: m.n, tier: m.tier, ids: m.ids, topics: m.topics, answers: m.answers,
      flagged: m.flagged, results: m.results, usedMs: Math.round(m.usedMs), limitMs: m.limitMs, timeUp: m.timeUp,
      pretest: m.pretest || [], params: m.params || [], theta: m.theta, ...(m.mixShort ? { mixShort: m.mixShort } : {}),
    })),
  };
  // Every missed or unanswered question goes to spaced review; a right answer
  // to a weak spot that is due counts as its review. A question an update
  // removed from the bank (in a module submitted before the update) still
  // counts toward the score, but can't be reviewed, so it's left out here.
  let missed = 0;
  const answered = [];
  entry.modules.forEach((m, k) => m.ids.forEach((id, i) => {
    const a = m.answers[i];
    if (a !== null && a !== undefined && a !== "") answered.push({ topic: m.topics[i], isCorrect: !!m.results[i] });
    const gone = (Array.isArray(t.modules[k].gone) && t.modules[k].gone.includes(i)) || (!!sectionData[sectionOfId(id)] && !questionById(id));
    if (gone) return;
    if (m.results[i]) { updateReview(id, m.topics[i], true); return; }
    addMistake(id, m.topics[i]);
    missed++;
  }));
  entry.missed = missed;
  const list = loadTestHistory();
  list.push(entry);
  // The visit counts (track.js): a full test finished.
  if (self.TRACK) self.TRACK.event("mock_completed", { exam: "sat", value: answered.length });
  saveTestHistory(list);
  fullTest = null;
  saveFullTest();
  // The answers count toward today's goal, totals and badges (first test, target).
  const st = loadStats();
  st.tests++;
  saveStats(st);
  recordAnswers(answered);
  checkBadges(true);
  showTestReport(entry);
}

function showTestReport(entry) {
  testReportView = entry;
  const t = testInfo(entry.test);
  const irt = isIrtScored(entry);
  const rw = testSectionScaled(entry, "rw"), math = testSectionScaled(entry, "math");
  document.getElementById("trTitle").textContent = testTitle(t);
  document.getElementById("trDate").textContent = "Taken " + entry.date;
  document.getElementById("trTotal").textContent = rw + math;
  document.getElementById("trTotalRange").textContent = "/" + t.max * 2;
  const rr = testSectionRange(entry, "rw"), mr = testSectionRange(entry, "math");
  const trRange = document.getElementById("trRange");
  trRange.textContent = rr && mr ? "Likely range " + (rr[0] + mr[0]) + "–" + (rr[1] + mr[1]) + " (about ±1 standard error of each section estimate)" : "";
  trRange.hidden = !(rr && mr);
  // A module the bank couldn't build at its planned difficulty (buildModule mixShort): said plainly.
  const shortMods = (entry.modules || []).filter(m => m.mixShort && m.mixShort.hard && m.mixShort.hard[1] > 0);
  const shortNote = shortMods.length ? " " + shortMods.map(m => SECTION_LABELS[m.section] + " Module " + m.n + (m.tier === "harder" ? " (Harder)" : "") + " had " + m.mixShort.hard[1] + " of its " + m.mixShort.hard[0] + " hard questions replaced by easier ones").join("; ") +
    ": our bank has few hard questions there for now, so that part was easier than the real test and the estimate is less precise." : "";
  document.getElementById("trNote").textContent = (irt
    ? "This is an estimate: the scoring imitates the digital test's (harder questions count more, and Module 2's route matters); it is not an official " + (t.legacy ? "College Board" : t.name) + " score."
    : "Scored with the old method: this test was taken before scoring by question difficulty, so it keeps the score it was given then " +
      "(a simple formula from the number right, with the harder Module 2 opening the top of the scale). It's an estimate, not an official " + (t.legacy ? "College Board" : t.name) + " score.") + shortNote;
  document.getElementById("trHow").hidden = !irt;
  const sectionHtml = (key, score) => {
    const s = entry.sections[key];
    const range = testSectionRange(entry, key);
    const pre = entry.modules.filter(m => m.section === key).reduce((n, m) => n + ((m.pretest || []).length), 0);
    return `<div class="tr-section">
      <div class="tr-section-name">${escapeHtml(SECTION_LABELS[key])}</div>
      <div class="tr-section-score"><b>${score}</b><span>/${t.max}</span></div>
      ${range ? `<div class="tr-section-band">Range ${range[0]}–${range[1]}</div>` : `<div class="tr-section-band">Old scoring method</div>`}
      <div class="tr-section-meta">${s.correct} of ${s.total} scored questions correct${pre ? " · " + pre + " unscored" : ""} · Module 2: ${escapeHtml(TIER_LABELS[s.route] || "—")}</div>
    </div>`;
  };
  document.getElementById("trSections").innerHTML = sectionHtml("rw", rw) + sectionHtml("math", math);

  // Per-domain performance across both modules of each section (scored questions only).
  const domainRows = (domains, key) => domains.filter(d => !d.unscored).map(d => {
    let right = 0, total = 0;
    entry.modules.filter(m => m.section === key).forEach(m => m.topics.forEach((topic, i) => {
      if (!d.topics.includes(topic) || (m.pretest || []).includes(i)) return;
      total++;
      right += m.results[i] ? 1 : 0;
    }));
    if (!total) return "";
    const pct = Math.round(right / total * 100);
    return `<li class="insight-item ${pct >= 70 ? "strong" : "weak"}">
      <div class="insight-item-head"><span class="insight-item-name">${escapeHtml(d.name)}</span><span class="insight-item-num">${right}/${total} · ${pct}%</span></div>
      <div class="insight-bar-outer"><div class="insight-bar-fill" style="width:${pct}%"></div></div></li>`;
  }).join("");
  document.getElementById("trDomainsRw").innerHTML = domainRows(RW_DOMAINS, "rw");
  document.getElementById("trDomainsMath").innerHTML = domainRows(MATH_DOMAINS, "math");

  document.getElementById("trTimes").innerHTML = entry.modules.map(m =>
    `<li><span>${escapeHtml(moduleLabel(m))}</span><span>${formatClock(m.usedMs)} of ${formatClock(m.limitMs)}${m.timeUp ? " · time ran out" : ""}</span></li>`).join("");
  document.getElementById("trMissed").textContent = entry.missed
    ? plural(entry.missed, "missed or unanswered question") + " went to your weak spots for review."
    : "No missed questions — nothing new in your weak spots.";

  // Answer review, one collapsible list per module, filled in when opened
  // (the question data may need loading first).
  document.getElementById("trReview").innerHTML = entry.modules.map((m, k) => {
    const pre = new Set(m.pretest || []);
    const scored = m.ids.length - pre.size;
    const right = m.results.reduce((a, v, i) => a + (pre.has(i) ? 0 : v), 0);
    return `<details class="review-details tr-module" data-module="${k}">
      <summary>${escapeHtml(moduleLabel(m))} · ${right}/${scored} correct${pre.size ? " · " + pre.size + " unscored" : ""}</summary>
      <ol class="review-list"><li class="tr-loading">Loading questions…</li></ol>
    </details>`;
  }).join("");
  setReviewFilter(document.querySelector('[data-filter-for="trReview"]'), "all");
  showScreen("testReport");
  document.getElementById("trTitle").focus({ preventScroll: true });
}

document.getElementById("trReview").addEventListener("toggle", (e) => {
  const det = e.target;
  if (!det.matches || !det.matches(".tr-module") || !det.open || det.dataset.filled || !testReportView) return;
  const k = parseInt(det.dataset.module, 10);
  let m = testReportView.modules[k];
  // Renamed questions of an older test are found once its IDs are migrated.
  ensureMigrated().catch(() => {}).then(() => { m = testReportView.modules[k]; return loadSections(moduleNeeds(m)); }).then(() => {
    const list = det.querySelector(".review-list");
    list.innerHTML = m.ids.map((id, i) => {
      const q = questionById(id);
      if (!q) return retiredReviewItemHtml(m, i);
      const a = m.answers[i];
      const saved = qtypeOf(q).fromSaved(a);
      const rec = historyRecord(q, i, saved.picked, saved.response, !!m.results[i]);
      rec.pretest = (m.pretest || []).includes(i);
      const flagged = !!(m.flagged && m.flagged[i]);
      return `<li class="${m.results[i] ? "correct" : "wrong"}${rec.pretest ? " pretest" : ""}${flagged ? " flagged" : ""}">${reviewItemHtml(rec, flagged)}</li>`;
    }).join("");
    det.dataset.filled = "1";
  }).catch((err) => {
    det.querySelector(".review-list").innerHTML = err instanceof DataVersionError
      ? `<li class="wrong"><div class="review-q">${APP_NAME} has been updated since this page was opened. Reload the app, then open this list again.</div></li>`
      : `<li class="wrong"><div class="review-q">Couldn't load the questions. Check your connection and open this list again.</div></li>`;
  });
}, true);

// A finished test's question that an update removed from the bank: what the
// test stored about it (type, result, mark) instead of the question itself.
function retiredReviewItemHtml(m, i) {
  const ok = !!(m.results && m.results[i]);
  const a = m.answers ? m.answers[i] : null;
  const omitted = a === null || a === undefined || a === "";
  const pre = (m.pretest || []).includes(i);
  const flagged = !!(m.flagged && m.flagged[i]);
  const topic = m.topics && m.topics[i];
  const name = TOPIC_NAMES[topic] || "";
  return `<li class="${ok ? "correct" : "wrong"} retired${pre ? " pretest" : ""}${flagged ? " flagged" : ""}">
      <div class="review-q">Question ${i + 1}${name ? " · " + escapeHtml(name) : ""}<span class="review-retired" title="Removed from the question bank in an update">Retired</span>${pre ? `<span class="review-pretest">Unscored (pretest)</span>` : ""}${flagged ? `<span class="review-flag">Marked for review</span>` : ""}</div>
      <div class="review-a">${ok ? "Answered correctly ✓" : omitted ? "No answer" : "Answered incorrectly"}. This question was retired in a question-bank update, so it can't be shown here${pre ? "" : "; its result still counts in this test's score"}.</div>
    </li>`;
}

document.getElementById("trMenu").addEventListener("click", () => showScreen("landing"));

// ── Answer review filters (practice results and the score report) ──
// All / missed / marked (/ unscored in a test): CSS hides the other rows
// (data-filter on the list). Counts show next to each choice in a practice review.
function setReviewFilter(group, value) {
  if (!group) return;
  const target = document.getElementById(group.dataset.filterFor);
  const radio = group.querySelector(`input[value="${value}"]`);
  if (radio) radio.checked = true;
  target.dataset.filter = value;
  const rows = [...target.querySelectorAll(":scope > li, .review-list > li")].filter(li => !li.classList.contains("tr-loading"));
  for (const c of group.querySelectorAll("[data-count]")) {
    const k = c.dataset.count;
    c.textContent = String(k === "all" ? rows.length : rows.filter(li => li.classList.contains(k)).length);
  }
  const empty = target.parentElement.querySelector(".review-empty");
  if (empty) empty.hidden = value === "all" || rows.some(li => li.classList.contains(value));
  // In a test review, a filter opens every module's list so nothing matching is hidden away.
  if (target.id === "trReview" && value !== "all") target.querySelectorAll("details.tr-module").forEach(d => { d.open = true; });
}
document.querySelectorAll(".review-filter").forEach(group => {
  group.addEventListener("change", (e) => { if (e.target.matches("input[type=radio]")) setReviewFilter(group, e.target.value); });
});

// ── Keyboard shortcuts (quiz) ──
// A–D or 1–4 pick an option, Shift+A–D crosses one out, F marks for review,
// Enter submits then advances (in a full test: goes to the next question), Esc
// closes an open tool panel or the navigator, else goes back to the menu.
// On a typed-answer question the letter/number shortcuts are off: typing goes
// into the answer box, and Enter in the box submits.

// Shortcut keys of 4 choices (SAT): a–d and 1–4. A question with k choices
// gets QTYPES.optionKeys(k) (core/qtypes.js); a typed answer has none.
const OPTION_KEYS = QTYPES.optionKeys(4);
const optionKeysByCount = { 4: OPTION_KEYS };
function optionKeysFor(q) {
  if (!q) return OPTION_KEYS;
  const qt = qtypeOf(q);
  if (qt.typed) return {};
  const k = qt.choices(q);
  return optionKeysByCount[k] || (optionKeysByCount[k] = QTYPES.optionKeys(k));
}

function isTypingTarget(el) {
  if (!el || !el.tagName) return false;
  return el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable;
}

// Enter: submit, then next (practice); next question or the review page (test).
function enterAction() {
  if (testMode) testStep(1);
  else if (!submitBtn.hidden) handleSubmit();
  else nextQuestion();
}

document.addEventListener("keydown", (e) => {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
  const inSpr = !!(e.target && e.target.id === "sprInput");
  if ((isTypingTarget(e.target) && !inSpr) || settingsDialog.open || practiceDialog.open || goalDialog.open || badgesDialog.open || (document.getElementById("reportDialog") || {}).open) return;
  const key = e.key;
  // Keys pressed inside the calculator or reference sheet belong to them.
  const inPanel = !!(e.target && e.target.closest && e.target.closest(".tool-panel"));

  if (key === "Escape") {
    if (quiz.classList.contains("kbd-open")) {
      e.preventDefault();
      setKbdOpen(false, true);
    } else if (openPanelName) {
      e.preventDefault();
      closePanels(true);
    } else if (!quiz.hidden && !navPanel.hidden) {
      e.preventDefault();
      setNavOpen(false);
      navToggle.focus({ preventScroll: true });
    } else if (!quiz.hidden || !moduleReview.hidden || !testBreak.hidden) {
      e.preventDefault();
      leaveQuiz();
    } else if (!results.hidden || !testReport.hidden) {
      e.preventDefault();
      showScreen("landing");
    } else if (!loading.hidden) {
      e.preventDefault();
      cancelLoading();
    }
    return;
  }
  if (quiz.hidden || inPanel) return;

  if (inSpr) {
    if (key === "Enter") {
      e.preventDefault();
      if (!e.repeat) enterAction();
    }
    return; // everything else is typing
  }

  const q = currentQuestions[currentIndex];
  const typed = qtypeOf(q).typed;
  const lower = key.length === 1 ? key.toLowerCase() : key;
  if (typed && /^[0-9.\/-]$/.test(key)) {
    // Typing an answer anywhere in the quiz goes to the answer box (focus moves
    // before the character is inserted, so it lands in the box).
    const input = document.getElementById("sprInput");
    if (input && !input.disabled) input.focus({ preventScroll: true });
    return;
  }
  if (lower === "f") {
    e.preventDefault();
    if (!e.repeat) toggleFlag();
    return;
  }
  if (lower === "h" && !testMode) {
    e.preventDefault();
    if (!e.repeat) showHint();
    return;
  }

  const optionIdx = optionKeysFor(q)[lower];
  if (optionIdx !== undefined) {
    const btn = typed ? null : optionsEl.querySelectorAll(".option")[optionIdx];
    if (btn && !btn.disabled) {
      e.preventDefault();
      // Shift+letter crosses out (Shift+digit types a symbol, so it never gets here).
      if (e.shiftKey && /^[a-z]$/.test(lower)) toggleStrike(optionIdx);
      else selectOption(optionIdx);
    }
    return;
  }

  if (key === "Enter") {
    const t = e.target;
    const isOption = t.classList && t.classList.contains("option");
    // Other controls (e.g. "← Menu", review toggles) keep their own Enter behaviour.
    if (!isOption && t !== submitBtn && t !== nextBtn && quiz.contains(t) && t.closest("button, a, summary")) return;
    e.preventDefault();
    if (e.repeat) return;
    // Enter on a focused option selects it first; Enter again submits.
    if (isOption && !t.disabled) {
      const idx = parseInt(t.dataset.idx, 10);
      if (idx !== selectedIdx) { selectOption(idx); return; }
    }
    enterAction();
  }
});

// ── Math tools: graphing calculator and reference sheet ──
// Side panels on wide screens, full-screen sheets on phones. Only one is open
// at a time; both are offered on math questions only.

// Desmos API key. This is Desmos's public DEMO key, for development only: it
// must be replaced with a production key from https://www.desmos.com/api
// before relying on the calculator publicly.
const DESMOS_API_KEY = "dcb31709b452b1cf9dc26972add0fda6";
const DESMOS_SCRIPT_URL = "https://www.desmos.com/api/v1.11/calculator.js?apiKey=" + DESMOS_API_KEY;
const DESMOS_TIMEOUT_MS = 20000;

const calcPanel = document.getElementById("calcPanel");
const calcStatus = document.getElementById("calcStatus");
const calcContainer = document.getElementById("calcContainer");
const refPanel = document.getElementById("refPanel");
const PANELS = { calc: { panel: calcPanel, button: calcBtn }, ref: { panel: refPanel, button: refBtn } };
let openPanelName = null;
let desmosLoad = null;   // in-flight script load
let calculator = null;   // Desmos.GraphingCalculator, kept for the whole set

// On phones a panel is a full-screen sheet; where the page was scrolled to is
// put back when it closes.
const SHEET_QUERY = PHONE_QUERY;
let scrollBeforePanel = null;

function openPanel(name) {
  if (!openPanelName && SHEET_QUERY && SHEET_QUERY.matches) scrollBeforePanel = window.scrollY;
  for (const [key, p] of Object.entries(PANELS)) {
    p.panel.hidden = key !== name;
    p.button.setAttribute("aria-expanded", key === name ? "true" : "false");
  }
  openPanelName = name;
  document.body.classList.add("panel-open");
  syncPanelAria(panelWidthNow());
  fitPanes();
  PANELS[name].panel.querySelector(".tool-panel-head .icon-btn:not([data-dock])").focus({ preventScroll: true });
}

// returnFocus: put focus back on the tool button (when closed by the user).
function closePanels(returnFocus) {
  if (!openPanelName) return;
  const button = PANELS[openPanelName].button;
  for (const p of Object.values(PANELS)) {
    p.panel.hidden = true;
    p.button.setAttribute("aria-expanded", "false");
  }
  openPanelName = null;
  document.body.classList.remove("panel-open");
  fitPanes();
  if (scrollBeforePanel !== null) {
    window.scrollTo({ top: scrollBeforePanel, behavior: "instant" });
    scrollBeforePanel = null;
  }
  if (returnFocus && !button.hidden) button.focus({ preventScroll: true });
}

// Desmos handles (and swallows) keys typed into it, Esc included. Catching Esc
// on the way down (capture phase, before Desmos sees it) closes the panel
// without the key reaching the quiz, so it never asks to leave the set.
window.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !openPanelName) return;
  if (!(e.target && e.target.closest && e.target.closest(".tool-panel"))) return;
  e.preventDefault();
  e.stopPropagation();
  closePanels(true);
}, true);

function togglePanel(name) {
  if (openPanelName === name) closePanels(true);
  else {
    openPanel(name);
    if (name === "calc") ensureCalculator();
  }
}

calcBtn.addEventListener("click", () => togglePanel("calc"));
refBtn.addEventListener("click", () => togglePanel("ref"));
document.getElementById("calcClose").addEventListener("click", () => closePanels(true));
document.getElementById("refClose").addEventListener("click", () => closePanels(true));

// Loads the Desmos script once, on first use. Rejects on network errors,
// blocked requests and timeouts; a later call tries again.
function loadDesmos() {
  if (window.Desmos && window.Desmos.GraphingCalculator) return Promise.resolve(window.Desmos);
  if (desmosLoad) return desmosLoad;
  desmosLoad = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    const fail = (err) => {
      clearTimeout(timer);
      script.remove();
      desmosLoad = null;
      reject(err);
    };
    const timer = setTimeout(() => fail(new Error("Desmos load timed out")), DESMOS_TIMEOUT_MS);
    script.src = DESMOS_SCRIPT_URL;
    script.async = true;
    script.onload = () => {
      clearTimeout(timer);
      if (window.Desmos && window.Desmos.GraphingCalculator) { desmosLoad = null; resolve(window.Desmos); }
      else fail(new Error("Desmos script loaded without the calculator"));
    };
    script.onerror = () => fail(new Error("Desmos script failed to load"));
    document.head.appendChild(script);
  });
  return desmosLoad;
}

function ensureCalculator() {
  if (calculator) {
    calcStatus.hidden = true;
    if (typeof calculator.resize === "function") calculator.resize();
    return;
  }
  calcStatus.hidden = false;
  calcStatus.classList.remove("error");
  calcStatus.textContent = "Loading the calculator…";
  loadDesmos().then(Desmos => {
    if (!calculator) {
      calculator = Desmos.GraphingCalculator(calcContainer, {
        keypad: true,
        expressions: true,
        settingsMenu: false,
        border: false,
        language: "en",
        invertedColors: document.documentElement.getAttribute("data-theme") === "dark",
      });
    }
    calcStatus.hidden = true;
  }).catch(err => {
    console.info("Calculator unavailable:", err && err.message);
    calcStatus.hidden = false;
    calcStatus.classList.add("error");
    calcStatus.innerHTML = "<p>The calculator couldn't load. It needs an internet connection" +
      (navigator.onLine === false ? ", and you're offline right now" : "") +
      ". You can keep answering without it.</p>" +
      '<button type="button" class="btn btn-secondary" id="calcRetry">Try again</button>';
    document.getElementById("calcRetry").addEventListener("click", ensureCalculator);
  });
}

// A new set starts with a blank calculator; within a set it keeps its graphs.
function resetCalculator() {
  closePanels();
  if (calculator && typeof calculator.setBlank === "function") calculator.setBlank();
}

// ── Desktop layout: shortcut list, pane divider, side-panel size and side ──
// Layout preferences only (split and panel width, which side), kept on this device.

const LAYOUT_KEY = "sat-prep-layout";
function loadLayout() {
  try { const v = JSON.parse(localStorage.getItem(LAYOUT_KEY) || "{}"); return v && typeof v === "object" ? v : {}; } catch (_) { return {}; }
}
function saveLayout(patch) {
  try { localStorage.setItem(LAYOUT_KEY, JSON.stringify({ ...loadLayout(), ...patch })); } catch (_) {}
}

const kbdToggle = document.getElementById("kbdToggle");
function setKbdOpen(open, returnFocus) {
  quiz.classList.toggle("kbd-open", open);
  kbdToggle.setAttribute("aria-expanded", open ? "true" : "false");
  if (!open && returnFocus) kbdToggle.focus({ preventScroll: true });
}
kbdToggle.addEventListener("click", () => setKbdOpen(!quiz.classList.contains("kbd-open")));
document.addEventListener("click", (e) => {
  if (quiz.classList.contains("kbd-open") && !e.target.closest("#kbdToggle, #kbdHint")) setKbdOpen(false);
});

// Passage | question divider: drag it, or focus it and use the arrow keys (Home/End: the limits).
const paneDivider = document.getElementById("paneDivider");
const SPLIT_MIN = 30, SPLIT_MAX = 70;
function setSplit(pct, save) {
  const v = Math.round(Math.min(SPLIT_MAX, Math.max(SPLIT_MIN, pct)));
  questionCard.style.setProperty("--split", v + "%");
  paneDivider.setAttribute("aria-valuenow", String(v));
  paneDivider.setAttribute("aria-valuetext", v + "% passage, " + (100 - v) + "% question");
  if (save) saveLayout({ split: v });
}
// Default: half and half; on very wide screens a little more room for the question.
function defaultSplit() { return window.innerWidth >= 1600 ? 45 : 50; }
function savedSplit() { const v = Number(loadLayout().split); return v >= SPLIT_MIN && v <= SPLIT_MAX ? v : null; }
setSplit(savedSplit() || defaultSplit(), false);

// Drags a handle with the pointer; onMove gets the pointer's x.
function dragHandle(handle, onMove, onEnd) {
  handle.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    handle.setPointerCapture(e.pointerId);
    handle.classList.add("dragging");
    document.body.classList.add("resizing");
    const move = (ev) => onMove(ev.clientX);
    const up = () => {
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", up);
      handle.removeEventListener("pointercancel", up);
      handle.classList.remove("dragging");
      document.body.classList.remove("resizing");
      onEnd();
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", up);
    handle.addEventListener("pointercancel", up);
  });
}
dragHandle(paneDivider, (x) => {
  const r = questionCard.getBoundingClientRect();
  setSplit((x - r.left) / r.width * 100, false);
}, () => saveLayout({ split: Number(paneDivider.getAttribute("aria-valuenow")) }));
paneDivider.addEventListener("keydown", (e) => {
  const now = Number(paneDivider.getAttribute("aria-valuenow"));
  const step = e.shiftKey ? 10 : 5;
  const to = { ArrowLeft: now - step, ArrowRight: now + step, Home: SPLIT_MIN, End: SPLIT_MAX }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  setSplit(to, true);
});
paneDivider.addEventListener("dblclick", () => setSplit(defaultSplit(), true));

// Calculator / reference side panel: width (drag its inner edge, or arrow keys) and side.
const PANEL_MIN = 300;
function panelMax() { return Math.max(PANEL_MIN, Math.round(window.innerWidth * 0.6)); }
function setPanelWidth(px, save) {
  const w = Math.round(Math.min(panelMax(), Math.max(PANEL_MIN, px)));
  document.documentElement.style.setProperty("--panel-w", w + "px");
  syncPanelAria(w);
  if (calculator && typeof calculator.resize === "function") calculator.resize();
  fitPanes();
  if (save) saveLayout({ panelW: w });
}
// The resize grips' values are the panel width in pixels, between the same
// limits the width is clamped to at this window size.
function syncPanelAria(w) {
  const max = panelMax();
  const now = Math.round(Math.min(max, Math.max(PANEL_MIN, w)));
  document.querySelectorAll(".panel-resize").forEach(h => {
    h.setAttribute("aria-valuemin", String(PANEL_MIN));
    h.setAttribute("aria-valuemax", String(max));
    h.setAttribute("aria-valuenow", String(now));
    h.setAttribute("aria-valuetext", now + " pixels wide");
  });
}

// With a side panel open, a narrow question area can't hold two usable panes
// (240px for the passage or figure, 320px for the question): the passage then
// goes above the question in one scrolling column until there's room again.
const SPLIT_NEEDS = 240 + 24 + 320;
function fitPanes() {
  const desk = !!(DESK_QUERY && DESK_QUERY.matches);
  const stack = desk && !!openPanelName && quiz.classList.contains("has-stimulus") &&
    questionCard.getBoundingClientRect().width < SPLIT_NEEDS;
  quiz.classList.toggle("stack-panes", stack);
}
function setPanelSide(left, save) {
  document.body.classList.toggle("panel-left", left);
  document.querySelectorAll("[data-dock]").forEach(b => b.setAttribute("aria-label", "Move the panel to the " + (left ? "right" : "left") + " side"));
  if (calculator && typeof calculator.resize === "function") calculator.resize();
  if (save) saveLayout({ panelLeft: left });
}
{
  const saved = loadLayout();
  if (Number(saved.panelW) > 0) setPanelWidth(Number(saved.panelW), false);
  setPanelSide(saved.panelLeft === true, false);
}
// A saved width wider than 60% of a smaller window is narrowed to fit; the
// default split follows the window when none is saved.
window.addEventListener("resize", () => {
  const w = parseFloat(document.documentElement.style.getPropertyValue("--panel-w"));
  if (w > panelMax()) setPanelWidth(w, false);
  else if (openPanelName) syncPanelAria(panelWidthNow());
  if (!savedSplit()) setSplit(defaultSplit(), false);
  fitPanes();
});
function panelWidthNow() {
  const p = openPanelName ? PANELS[openPanelName].panel : null;
  return p ? p.getBoundingClientRect().width : 440;
}
document.querySelectorAll(".panel-resize").forEach(handle => {
  dragHandle(handle, (x) => {
    setPanelWidth(document.body.classList.contains("panel-left") ? x : window.innerWidth - x, false);
  }, () => saveLayout({ panelW: Math.round(panelWidthNow()) }));
  handle.addEventListener("keydown", (e) => {
    const left = document.body.classList.contains("panel-left");
    const grow = { ArrowLeft: left ? -1 : 1, ArrowRight: left ? 1 : -1 }[e.key];
    if (grow === undefined) return;
    e.preventDefault();
    setPanelWidth(panelWidthNow() + grow * (e.shiftKey ? 80 : 40), true);
  });
});
document.querySelectorAll("[data-dock]").forEach(b => b.addEventListener("click", () => {
  setPanelSide(!document.body.classList.contains("panel-left"), true);
}));

// ── Settings: theme and text size ──

const SETTINGS_KEY = "sat-prep-settings";
const THEMES = ["system", "light", "dark"];
const FONT_SIZES = ["s", "m", "l"];
const darkQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

const settingsDialog = document.getElementById("settingsDialog");
const settingsForm = document.getElementById("settingsForm");
const settingsDate = document.getElementById("settingsDate");
const settingsTest = document.getElementById("settingsTest");
const settingsGrade = document.getElementById("settingsGrade");
const settingsTarget = document.getElementById("settingsTarget");
const settingsError = document.getElementById("settingsError");
const settingsSaved = document.getElementById("settingsSaved");

function loadSettings() {
  const raw = parseStoredObject(SETTINGS_KEY);
  return {
    theme: THEMES.includes(raw.theme) ? raw.theme : "system",
    fontSize: FONT_SIZES.includes(raw.fontSize) ? raw.fontSize : "m",
  };
}
function saveSettings(st) {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(st)); } catch (_) {}
}

// Mirrors the inline script in index.html <head>, which runs before first paint.
function applySettings() {
  const st = loadSettings();
  const dark = st.theme === "dark" || (st.theme === "system" && !!darkQuery && darkQuery.matches);
  document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  document.documentElement.setAttribute("data-font-size", st.fontSize);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", dark ? "#0f0e1a" : "#fafafd");
  if (!landing.hidden) renderProgressChart();
  if (calculator && typeof calculator.updateSettings === "function") calculator.updateSettings({ invertedColors: dark });
}

if (darkQuery) {
  if (darkQuery.addEventListener) darkQuery.addEventListener("change", applySettings);
  else if (darkQuery.addListener) darkQuery.addListener(applySettings);
}

function openSettings() {
  const st = loadSettings();
  settingsForm.elements.theme.value = st.theme;
  settingsForm.elements.fontSize.value = st.fontSize;
  const p = loadProfile();
  settingsGrade.value = p.grade ? String(p.grade) : "";
  settingsTest.value = p.test;
  settingsTest.dataset.prev = p.test;
  settingsForm.querySelector("[data-target-note]").hidden = true;
  syncTestFields(settingsForm);
  syncGradeNote(settingsForm);
  settingsDate.value = p.testDate || "";
  settingsTarget.value = p.targetScore !== null ? String(p.targetScore) : "";
  settingsError.hidden = true;
  settingsSaved.hidden = true;
  if (typeof settingsDialog.showModal === "function") settingsDialog.showModal();
  else settingsDialog.setAttribute("open", "");
}

function closeSettings() {
  if (typeof settingsDialog.close === "function") settingsDialog.close();
  else settingsDialog.removeAttribute("open");
  renderGoal();
}

document.getElementById("settingsBtn").addEventListener("click", openSettings);
document.getElementById("settingsClose").addEventListener("click", closeSettings);
settingsDialog.addEventListener("close", renderGoal);
// A click on the backdrop lands on the <dialog> element itself.
settingsDialog.addEventListener("click", (e) => { if (e.target === settingsDialog) closeSettings(); });

settingsForm.addEventListener("change", (e) => {
  if (e.target === settingsTest) { syncTestFields(settingsForm); syncGradeNote(settingsForm); settingsSaved.hidden = true; return; }
  if (e.target === settingsGrade) { syncGradeNote(settingsForm); settingsSaved.hidden = true; return; }
  if (e.target.name !== "theme" && e.target.name !== "fontSize") return;
  saveSettings({ theme: settingsForm.elements.theme.value, fontSize: settingsForm.elements.fontSize.value });
  applySettings();
});

settingsForm.addEventListener("submit", (e) => {
  e.preventDefault();
  settingsSaved.hidden = true;
  const goal = readGoalInputs(settingsDate, settingsTarget, settingsError, settingsTest.value);
  if (!goal) return;
  const grade = readGrade(settingsGrade);
  saveProfile({ ...loadProfile(), ...goal, grade, gradeAsked: loadProfile().gradeAsked || grade !== null, onboarded: true });
  goalNoteText = "";
  settingsSaved.hidden = false;
  renderGoal();
  // The chart and labels follow the chosen test's scale; levels and the plan follow the grade.
  renderTestLabels();
  if (!landing.hidden) { renderProgressChart(); renderToday(); renderSkillLevel(); renderSetupSummaries(); renderGradePrompt(); }
});

// ── Goal: test date and target score (first-run onboarding + landing countdown) ──

const PROFILE_KEY = "sat-prep-profile";
const goalCountdown = document.getElementById("goalCountdown");
const goalTarget = document.getElementById("goalTarget");
const onboardForm = document.getElementById("onboardForm");

// "YYYY-MM-DD" -> local-midnight Date, or null if it isn't a real calendar date.
function parseLocalDate(v) {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  const [y, m, d] = v.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d ? dt : null;
}

function isValidTarget(n, test) {
  const t = testInfo(test);
  return Number.isInteger(n) && n >= t.min * 2 && n <= t.max * 2 && n % 10 === 0;
}

// Users from before the test choice existed (and PSAT 8/9 profiles, since it
// left the site on 2026-11-29) take the default test, PSAT/NMSQT & PSAT 10; a
// PSAT 8/9 target moves to its scale by position (convertTarget). Since Phase 4a
// the profile may also hold the student's grade (8–12) and gradeAsked (the
// one-time dashboard question about it was answered or dismissed); profiles
// without them load as before. Since E1.8, tourSeen is the version of the
// first-time tour last shown (core/tour.js); it's only written once set, so
// profiles that never saw a tour stay byte-for-byte as before.
function loadProfile() {
  const p = parseStoredObject(PROFILE_KEY);
  const test = TESTS[p.test] ? p.test : DEFAULT_TEST;
  const legacy = LEGACY_TESTS[p.test];
  const target = legacy && Number.isInteger(p.targetScore) && p.targetScore >= legacy.min * 2 && p.targetScore <= legacy.max * 2
    ? convertTarget(p.targetScore, p.test, test) : p.targetScore;
  return {
    test,
    testDate: parseLocalDate(p.testDate) ? p.testDate : null,
    targetScore: isValidTarget(target, test) ? target : null,
    onboarded: p.onboarded === true,
    // Grades 8 and 9 left with PSAT 8/9 (2026-11-29): only a grade the pack still offers is kept.
    grade: COACH.isGrade(p.grade) && PACK_VIEWS.gradeTest[p.grade] ? p.grade : null,
    gradeAsked: p.gradeAsked === true,
    ...(Number.isInteger(p.tourSeen) && p.tourSeen > 0 ? { tourSeen: p.tourSeen } : {}),
  };
}
function saveProfile(p) {
  try { localStorage.setItem(PROFILE_KEY, JSON.stringify(p)); } catch (_) {}
}

// Validates a date + target pair of inputs against the chosen test's scale. Both
// are optional. Returns null (and shows the error) when something is invalid.
function readGoalInputs(dateInput, targetInput, errorEl, test) {
  const t = testInfo(test);
  const dateVal = dateInput.value.trim();
  const targetVal = targetInput.value.trim();
  let error = "";
  if ((dateVal && !parseLocalDate(dateVal)) || (dateInput.validity && dateInput.validity.badInput)) {
    error = "Enter a valid test date.";
  } else if ((targetInput.validity && targetInput.validity.badInput) ||
             (targetVal !== "" && !isValidTarget(Number(targetVal), test))) {
    error = "Target " + t.name + " score must be from " + t.min * 2 + " to " + t.max * 2 + ", in steps of 10.";
  }
  errorEl.textContent = error;
  errorEl.hidden = !error;
  if (error) return null;
  return { test: TESTS[test] ? test : DEFAULT_TEST, testDate: dateVal || null, targetScore: targetVal === "" ? null : Number(targetVal) };
}

// A target score moved to another test's scale by its position in the old
// range (e.g. 1000 of PSAT 8/9's 240–1440 → 1100 of the SAT's 400–1600),
// rounded to 10 and kept inside the new range.
function convertTarget(n, from, to) {
  const a = testInfo(from), b = testInfo(to);
  const f = (n - a.min * 2) / ((a.max - a.min) * 2);
  const v = Math.round((b.min * 2 + f * (b.max - b.min) * 2) / 10) * 10;
  return Math.min(b.max * 2, Math.max(b.min * 2, v));
}

// When a form's test changes (by hand, by its grade or the grade's offer), a
// target already typed for the old test is converted, with a note saying so.
function retargetForm(form) {
  const select = form.querySelector("[data-test-select]");
  const input = form.querySelector('input[type="number"]');
  const note = form.querySelector("[data-target-note]");
  const prev = select.dataset.prev;
  select.dataset.prev = select.value;
  if (!prev || prev === select.value || !input || !TESTS[select.value]) return;
  const n = Number(input.value.trim());
  if (input.value.trim() === "" || !isValidTarget(n, prev)) return;
  const m = convertTarget(n, prev, select.value);
  input.value = String(m);
  if (note) {
    note.textContent = "Target changed from " + n + " (" + testInfo(prev).name + " scale) to " + m + " on the " + testInfo(select.value).name + " scale.";
    note.hidden = false;
  }
}

// Target hint and min/max follow the test picked in a form.
function syncTestFields(form) {
  retargetForm(form);
  const select = form.querySelector("[data-test-select]");
  const key = TESTS[select.value] ? select.value : DEFAULT_TEST;
  const t = testInfo(key);
  form.querySelectorAll("[data-target-hint]").forEach(el => { el.textContent = "(" + t.min * 2 + "–" + t.max * 2 + ")"; });
  form.querySelectorAll('input[type="number"]').forEach(el => { el.min = t.min * 2; el.max = t.max * 2; });
}

// ── Grade (8–12) ──
// The grade sets the starting skill level (coach.js) and suggests a test
// scale. The scale only follows it on its own in onboarding, until the test
// is picked by hand; anywhere else a different grade offers the switch.
const GRADE_TEST = PACK_VIEWS.gradeTest; // 10: psat; 11, 12: sat (grades 8 and 9 went with PSAT 8/9)

function readGrade(select) {
  const g = Number(select.value);
  return COACH.isGrade(g) ? g : null;
}

// The note under a grade field: which test the grade usually takes, with a
// button to switch the form's test when it differs.
function syncGradeNote(form) {
  const grade = readGrade(form.querySelector("[data-grade-select]"));
  const testSel = form.querySelector("[data-test-select]");
  const note = form.querySelector("[data-grade-note]");
  if (!note) return;
  const want = grade ? GRADE_TEST[grade] : null;
  if (!want || testSel.value === want) { note.hidden = true; note.innerHTML = ""; return; }
  note.innerHTML = "Students in grade " + grade + " usually take the " + escapeHtml(testInfo(want).name) + " test. " +
    `<button type="button" class="link-btn" data-grade-switch="${want}">Use the ${escapeHtml(testInfo(want).name)} scale</button>`;
  note.hidden = false;
}

document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-grade-switch]");
  if (!btn) return;
  const form = btn.closest("form");
  const testSel = form.querySelector("[data-test-select]");
  testSel.value = btn.dataset.gradeSwitch;
  testSel.dataset.touched = "1";
  syncTestFields(form);
  syncGradeNote(form);
  if (form === settingsForm) settingsSaved.hidden = true;
  testSel.focus({ preventScroll: true });
});

// The one-time dashboard question for users with no grade yet (from before
// grades existed, or who left it blank). Answering or "Not now" stores
// gradeAsked, so it doesn't come back; Settings can set the grade any time.
const gradePrompt = document.getElementById("gradePrompt");
function renderGradePrompt() {
  const p = loadProfile();
  const show = p.grade === null && !p.gradeAsked;
  // An answered prompt stays up while it offers the test switch.
  if (!show && document.getElementById("gradeOffer").hidden) gradePrompt.hidden = true;
  else if (show) {
    gradePrompt.hidden = false;
    document.getElementById("gradeAsk").hidden = false;
    document.getElementById("gradeOffer").hidden = true;
  }
}
function closeGradePrompt() {
  const hadFocus = gradePrompt.contains(document.activeElement);
  gradePrompt.hidden = true;
  document.getElementById("gradeOffer").hidden = true;
  if (hadFocus) document.getElementById("practiceHead").closest("section").querySelector(".section-card").focus({ preventScroll: true });
}
// Changes the saved test scale; a target score moves with it (convertTarget)
// and the goal card says so until Edit is chosen or the page reloads.
let goalNoteText = "";
function switchTest(test) {
  const p = loadProfile();
  if (!TESTS[test] || test === p.test) return;
  const next = { ...p, test };
  if (p.targetScore !== null) {
    next.targetScore = convertTarget(p.targetScore, p.test, test);
    goalNoteText = "Target changed to " + next.targetScore + " on the " + testInfo(test).name + " scale.";
  }
  saveProfile(next);
}
document.getElementById("goalNoteEdit").addEventListener("click", () => { goalNoteText = ""; renderGoal(); openSettings(); });

function refreshLandingForProfile() {
  renderGoal();
  renderTestLabels();
  renderToday();
  renderSkillLevel();
  renderSetupSummaries();
  renderProgressChart();
}
gradePrompt.addEventListener("click", (e) => {
  const g = e.target.closest("[data-grade]");
  if (g) {
    const grade = Number(g.dataset.grade);
    const p = loadProfile();
    saveProfile({ ...p, grade, gradeAsked: true });
    refreshLandingForProfile();
    const want = GRADE_TEST[grade];
    if (want === p.test) { closeGradePrompt(); return; }
    // Offer, don't force, the grade's usual test scale.
    document.getElementById("gradeAsk").hidden = true;
    document.getElementById("gradeOffer").hidden = false;
    const text = document.getElementById("gradeOfferText");
    text.textContent = "Students in grade " + grade + " usually take the " + testInfo(want).name + " test. Show your scores on that scale? You're on the " + testInfo(p.test).name + " scale now.";
    document.getElementById("gradeOfferSwitch").textContent = "Switch to the " + testInfo(want).name + " scale";
    document.getElementById("gradeOfferSwitch").dataset.test = want;
    document.getElementById("gradeOfferKeep").textContent = "Keep the " + testInfo(p.test).name + " scale";
    text.focus({ preventScroll: true });
    return;
  }
  if (e.target.id === "gradeNotNow") {
    saveProfile({ ...loadProfile(), gradeAsked: true });
    closeGradePrompt();
  } else if (e.target.id === "gradeOfferSwitch") {
    switchTest(e.target.dataset.test);
    closeGradePrompt();
    refreshLandingForProfile();
  } else if (e.target.id === "gradeOfferKeep") {
    closeGradePrompt();
  }
});

// Landing labels that name the chosen test.
function renderTestLabels() {
  const t = currentTest();
  document.getElementById("heroBadge").textContent = "🎯 " + markedName(t) + " practice";
  document.getElementById("chartTitle").textContent = "Daily progress · " + t.name + " score estimate";
}

function daysUntil(dateStr) {
  const target = parseLocalDate(dateStr);
  const today = parseLocalDate(localDateString());
  // Round: a DST change makes some days 23 or 25 hours long.
  return Math.round((target - today) / 86400000);
}

function renderGoal() {
  const p = loadProfile();
  const goalNote = document.getElementById("goalNote");
  document.getElementById("goalNoteText").textContent = goalNoteText;
  goalNote.hidden = !goalNoteText;
  const editBtn = document.getElementById("goalEditBtn");
  if (!p.testDate && p.targetScore === null) {
    goalCountdown.textContent = "🗓️ Add your test date and target score";
    goalTarget.hidden = true;
    editBtn.textContent = "Set goal";
    return;
  }
  editBtn.textContent = "Edit";
  if (p.testDate) {
    const n = daysUntil(p.testDate);
    if (n > 1)        goalCountdown.innerHTML = `🗓️ <b>${n}</b> days to your test`;
    else if (n === 1) goalCountdown.innerHTML = `🗓️ <b>1</b> day to your test`;
    else if (n === 0) goalCountdown.textContent = "🗓️ Test day — good luck!";
    else              goalCountdown.textContent = "🗓️ Your test date has passed";
  } else {
    goalCountdown.textContent = "🗓️ No test date set";
  }
  goalTarget.hidden = p.targetScore === null;
  const t = testInfo(p.test);
  if (p.targetScore !== null) goalTarget.innerHTML = `🎯 Target ${escapeHtml(t.name)} <b>${p.targetScore}</b><span class="goal-range">/${t.max * 2}</span>`;
}

document.getElementById("goalEditBtn").addEventListener("click", openSettings);

// The grade asked here counts as asked even when left blank (the dashboard
// doesn't ask again; Settings can set it).
onboardForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const goal = readGoalInputs(document.getElementById("onboardDate"), document.getElementById("onboardTarget"),
    document.getElementById("onboardError"), document.getElementById("onboardTest").value);
  if (!goal) return;
  saveProfile({ ...loadProfile(), ...goal, grade: readGrade(onboardGrade), gradeAsked: true, onboarded: true });
  showScreen("landing");
  maybeStartTour();
});

const onboardGrade = document.getElementById("onboardGrade");
const onboardTest = document.getElementById("onboardTest");
onboardTest.addEventListener("change", () => { onboardTest.dataset.touched = "1"; syncTestFields(onboardForm); syncGradeNote(onboardForm); });
// Until the test is picked by hand, it follows the grade.
onboardGrade.addEventListener("change", () => {
  const grade = readGrade(onboardGrade);
  if (grade && !onboardTest.dataset.touched) { onboardTest.value = GRADE_TEST[grade]; syncTestFields(onboardForm); }
  syncGradeNote(onboardForm);
});

// Skipping keeps the grade and test picked here (everything else stays unset).
document.getElementById("onboardSkip").addEventListener("click", () => {
  const test = onboardTest.value;
  saveProfile({ ...loadProfile(), test: TESTS[test] ? test : DEFAULT_TEST, grade: readGrade(onboardGrade), gradeAsked: true, onboarded: true });
  showScreen("landing");
  maybeStartTour();
});

// ── Progress: daily goal, streak, badges and the study plan ──
// The rules live in coach.js (shared with the tests); this part stores the
// numbers and draws them. Everything is local to this device:
//   sat-prep-stats   totals, sets, tests, hints, best streak, and per topic the
//                    last 20 results ("0110…") for mastery and the plan
//   sat-prep-daily   day -> { q answered, c correct, met: goal met that day }
//   sat-prep-goal    { type: questions|minutes, amount, schedule: [{ from, days }] }
//   sat-prep-badges  badge ID -> day earned
//   sat-prep-plan    today's tasks and which are done, plus planned/done per past day
//   sat-prep-activity day -> { rw: [answered, correct], math: [answered, correct] }
//                    (Phase 4c: the daily parent/tutor report's accuracy by section)

const STATS_KEY = "sat-prep-stats";
const DAILY_KEY = "sat-prep-daily";
const GOAL_KEY = "sat-prep-goal";
const BADGES_KEY = "sat-prep-badges";
const PLAN_KEY = "sat-prep-plan";
const ACTIVITY_KEY = "sat-prep-activity";
const DAILY_CAP = 400;   // days of daily records kept
const PLAN_LOG_CAP = 60; // days of planned/done kept for the week view
const GOAL_LIMITS = { questions: [5, 200], minutes: [5, 240] };
const GOAL_AMOUNTS = { questions: [10, 20, 30, 40, 60], minutes: [15, 20, 30, 45, 60] };
const GOAL_DEFAULTS = { questions: 20, minutes: 30 };

const count = (v) => (Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);

function loadStats() {
  const raw = parseStoredObject(STATS_KEY);
  const topics = {};
  if (raw.topics && typeof raw.topics === "object") {
    for (const [t, v] of Object.entries(raw.topics)) {
      if (!TOPIC_SECTION[t] || !v || typeof v !== "object") continue;
      topics[t] = { n: count(v.n), c: count(v.c), r: typeof v.r === "string" ? v.r.replace(/[^01]/g, "").slice(-COACH.MASTERY_WINDOW) : "" };
    }
  }
  return {
    v: 1, total: count(raw.total), correct: count(raw.correct), sets: count(raw.sets), tests: count(raw.tests),
    hints: count(raw.hints), bestStreak: count(raw.bestStreak), topics, since: COACH.isDay(raw.since) ? raw.since : null,
  };
}
function saveStats(st) { try { localStorage.setItem(STATS_KEY, JSON.stringify(st)); } catch (_) {} }

function loadDaily() {
  const out = {};
  for (const [d, v] of Object.entries(parseStoredObject(DAILY_KEY))) {
    if (!COACH.isDay(d) || !v || typeof v !== "object") continue;
    out[d] = { q: count(v.q), c: count(v.c) };
    if (v.met === true) out[d].met = true;
    if (v.legacy === true) out[d].legacy = true;
  }
  return out;
}
function saveDaily(daily) {
  const keep = Object.keys(daily).sort().slice(-DAILY_CAP);
  const out = {};
  for (const d of keep) out[d] = daily[d];
  try { localStorage.setItem(DAILY_KEY, JSON.stringify(out)); } catch (_) {}
}

function loadGoal() {
  const g = parseStoredObject(GOAL_KEY);
  const type = g.type === "minutes" ? "minutes" : "questions";
  const [lo, hi] = GOAL_LIMITS[type];
  const amount = Number.isInteger(g.amount) && g.amount >= lo && g.amount <= hi ? g.amount : GOAL_DEFAULTS[type];
  const schedule = (Array.isArray(g.schedule) ? g.schedule : [])
    .filter(e => e && COACH.isDay(e.from) && Array.isArray(e.days) && e.days.length > 0 && e.days.every(d => Number.isInteger(d) && d >= 0 && d <= 6))
    .map(e => ({ from: e.from, days: [...new Set(e.days)].sort() }))
    .sort((a, b) => a.from.localeCompare(b.from));
  return { type, amount, schedule };
}
function saveGoal(goal) { try { localStorage.setItem(GOAL_KEY, JSON.stringify(goal)); } catch (_) {} }

// Answers count toward the totals, today's goal and each topic's recent record.
// list: [{ topic, isCorrect, hinted }]
function recordAnswers(list) {
  if (!list.length) return;
  const st = loadStats();
  const today = localDateString();
  const daily = loadDaily();
  const day = daily[today] || (daily[today] = { q: 0, c: 0 });
  if (!st.since) st.since = today;
  for (const a of list) {
    st.total++;
    day.q++;
    if (a.isCorrect) { st.correct++; day.c++; }
    if (a.hinted) st.hints++;
    if (a.topic && TOPIC_SECTION[a.topic]) {
      const t = st.topics[a.topic] || (st.topics[a.topic] = { n: 0, c: 0, r: "" });
      t.n++;
      if (a.isCorrect) t.c++;
      t.r = (t.r + (a.isCorrect ? "1" : "0")).slice(-COACH.MASTERY_WINDOW);
    }
  }
  saveStats(st);
  saveDaily(daily);
  recordActivity(list, today);
  refreshGoalMet();
  checkBadges(true);
}

// Per day and test section, answered and correct (kept DAILY_CAP days).
function recordActivity(list, today) {
  const all = parseStoredObject(ACTIVITY_KEY);
  const day = all[today] && typeof all[today] === "object" ? all[today] : {};
  for (const a of list) {
    const section = TOPIC_SECTION[a.topic] === "math" ? "math" : TOPIC_SECTION[a.topic] ? "rw" : null;
    if (!section) continue;
    const v = Array.isArray(day[section]) ? day[section] : [0, 0];
    day[section] = [count(v[0]) + 1, count(v[1]) + (a.isCorrect ? 1 : 0)];
  }
  all[today] = day;
  const out = {};
  for (const d of Object.keys(all).filter(COACH.isDay).sort().slice(-DAILY_CAP)) out[d] = all[d];
  try { localStorage.setItem(ACTIVITY_KEY, JSON.stringify(out)); } catch (_) {}
}

// A practice set (or review) reached its results.
function recordSetFinished() {
  const st = loadStats();
  st.sets++;
  saveStats(st);
  if (currentPlanTask) markPlanTaskDone(currentPlanTask);
  currentPlanTask = null;
  checkBadges(true);
}

function streakNow() {
  return COACH.streakInfo(loadDaily(), loadGoal().schedule, localDateString());
}

// Marks today's goal as met once it is (never unmarks it), with a small celebration.
function refreshGoalMet() {
  const today = localDateString();
  const daily = loadDaily();
  const rec = daily[today] || { q: 0, c: 0 };
  if (rec.met) return false;
  if (!COACH.goalProgress(loadGoal(), rec, todayStudySeconds()).met) return false;
  rec.met = true;
  daily[today] = rec;
  saveDaily(daily);
  const info = streakNow();
  celebrate("🔥", "Daily goal met!", info.current > 1 ? "That's a " + info.current + "-day streak." : "Your streak has started.");
  checkBadges(true);
  if (!landing.hidden) renderToday();
  return true;
}

// ── Badges ──

function loadBadges() {
  const out = {};
  for (const [id, d] of Object.entries(parseStoredObject(BADGES_KEY))) {
    if (typeof d === "string" && (COACH.BADGES.some(b => b.id === id) || (id.startsWith("mastered:") && TOPIC_SECTION[id.slice(9)]))) out[id] = d;
  }
  return out;
}
function saveBadges(b) { try { localStorage.setItem(BADGES_KEY, JSON.stringify(b)); } catch (_) {} }

function badgeInfo(id) {
  if (id.startsWith("mastered:")) {
    const name = TOPIC_NAMES[id.slice(9)] || id.slice(9);
    return { icon: "🧠", name: "Mastered: " + name, desc: "At least 80% of your last 20 " + name + " questions right." };
  }
  return COACH.BADGES.find(b => b.id === id) || { icon: "🏅", name: id, desc: "" };
}

// A full practice test at or above the target score (on the test the target is for).
function targetReached() {
  const p = loadProfile();
  if (p.targetScore === null) return false;
  // A result on a retired scale (PSAT 8/9, before 2026-11-29) counts on the profile's scale, moved by
  // position as its target was (loadProfile); live tests count only on their own scale, as before.
  // An SAT goal works the same way: the legacy total goes through convertTarget straight to the
  // SAT's 400-1600, the same position-based map that moved the target (PSAT 8/9 -> PSAT/NMSQT at
  // loadProfile, then PSAT/NMSQT -> SAT when the test is changed in a form). Each map keeps the
  // fraction of the scale, so both sides agree up to convertTarget's rounding to 10.
  return loadTestHistory().some(e => {
    const total = testSectionScaled(e, "rw") + testSectionScaled(e, "math");
    if (e.test === p.test) return total >= p.targetScore;
    return !!LEGACY_TESTS[e.test] && convertTarget(total, e.test, p.test) >= p.targetScore;
  });
}

// Awards every badge whose condition now holds; celebrates new ones if asked.
function checkBadges(celebrateNew) {
  const st = loadStats();
  const info = streakNow();
  const best = Math.max(st.bestStreak, info.best);
  if (best > st.bestStreak) { st.bestStreak = best; saveStats(st); }
  const earned = COACH.earnedBadges({
    sets: st.sets, tests: st.tests, total: st.total, bestStreak: best,
    targetReached: targetReached(), mastered: COACH.masteredTopics(st.topics),
  });
  const have = loadBadges();
  const today = localDateString();
  const fresh = earned.filter(id => !have[id]);
  if (fresh.length === 0) return fresh;
  for (const id of fresh) have[id] = today;
  saveBadges(have);
  if (celebrateNew) for (const id of fresh) { const b = badgeInfo(id); celebrate(b.icon, "Badge earned: " + b.name, b.desc); }
  return fresh;
}

// ── Celebration (a small toast; no motion with prefers-reduced-motion) ──
// It never takes a tap (taps go through to whatever is under it) and goes
// away by itself, so it can't get in the way of answering.

const toastEl = document.getElementById("toast");
const toastQueue = [];
let toastTimer = null;

function celebrate(icon, title, text) {
  toastQueue.push({ icon, title, text });
  if (!toastTimer) nextToast();
}
function nextToast() {
  clearTimeout(toastTimer);
  const t = toastQueue.shift();
  if (!t) { toastEl.hidden = true; toastTimer = null; return; }
  toastEl.innerHTML = `<span class="toast-icon" aria-hidden="true">${t.icon}</span>` +
    `<span class="toast-body"><b>${escapeHtml(t.title)}</b>${t.text ? `<span>${escapeHtml(t.text)}</span>` : ""}</span>`;
  toastEl.hidden = false;
  toastEl.classList.remove("toast-in");
  void toastEl.offsetWidth; // restart the entrance animation
  toastEl.classList.add("toast-in");
  toastTimer = setTimeout(nextToast, 5000);
}

// ── Skill level (per section; the rules are in coach.js) ──
// sat-prep-level { rw: { tier, sets: [{ d, n, c, th }], moved, dir }, math: … }
// tier is null (or missing) while the level is still the one the grade gives,
// so a grade entered or changed later moves a level that results haven't
// moved yet. Written only when a practice set finishes.

// Per exam pack (E1.6): one record per score series of the pack, under its
// level key (SAT: sat-prep-level, rw and math), starting from the pack's level
// prior (onboarding levelPrior: SAT's grade 8 easy ... 11–12 hard).
const LEVEL_KEY = "sat-prep-level";
const LEVEL_SECTIONS = seriesKeys(activePack()); // ["rw", "math"]

function skillLevels(pack) {
  pack = packOr(pack);
  const raw = parseStoredObject(packStoreKey(pack, "level"));
  const grade = packStage(pack);
  const prior = levelPrior(pack);
  const today = localDateString();
  const out = {};
  for (const key of seriesKeys(pack)) out[key] = COACH.levelState(raw[key], grade, today, prior);
  return out;
}

// Practice sets (from the cards, Options or the plan) move the level; reviews of
// missed questions (a hard-for-you selection) and full tests don't.
function countsForLevel(section) {
  return !!section && section !== "due" && section !== "test" && !String(section).startsWith("bank:");
}

function recordLevelSets(pack) {
  pack = packOr(pack);
  if (!countsForLevel(currentSection)) return;
  const bySection = setResponses(pack);
  const levelKey = packStoreKey(pack, "level");
  const raw = parseStoredObject(levelKey);
  const grade = packStage(pack);
  const prior = levelPrior(pack);
  const names = seriesNames(pack);
  const today = localDateString();
  let changed = false;
  for (const key of seriesKeys(pack)) {
    const list = bySection[key];
    if (!list || list.length < COACH.LEVEL_RULES.minAnswers) continue;
    const res = COACH.recordLevelSet(raw[key], grade, { n: list.length, c: list.filter(r => r.u).length, th: IRT.practiceEstimate(list).theta }, today, prior);
    raw[key] = res.rec;
    changed = true;
    if (res.moved) {
      const to = COACH.LEVELS[COACH.levelIndex(res.to)].label;
      if (res.moved === "up") celebrate("📈", names[key] + " level up: " + to, "Your recent sets were strong, so Auto sets now include more harder questions.");
      else celebrate("🧭", names[key] + " level: " + to, "Auto sets have more medium questions for now, so you can build back up.");
    }
  }
  if (changed) { try { localStorage.setItem(levelKey, JSON.stringify(raw)); } catch (_) {} }
}

const LEVEL_TREND_TEXT = { rising: "rising", falling: "easing", steady: "steady", top: "top level for now", new: "starting point" };

// The dashboard's level line: "Math level: Medium → rising".
function renderSkillLevel(pack) {
  pack = packOr(pack);
  const el = document.getElementById("skillLevel");
  if (!el) return;
  const lv = skillLevels(pack);
  const names = seriesNames(pack);
  const prior = levelPrior(pack);
  const fromWhat = prior && prior.field === "stage" ? "starting point from your stage" : "starting point from your grade";
  const arrow = { rising: "↗", falling: "↘" };
  const item = (key) => {
    const l = lv[key];
    const why = l.trend === "new" ? (l.from === "grade" ? fromWhat : "starting point") : LEVEL_TREND_TEXT[l.trend];
    return `<span class="skill-item skill-${l.trend}"><span class="skill-name">${escapeHtml(names[key])} level:</span> <b>${escapeHtml(l.label)}</b> ` +
      `<span class="skill-trend">${arrow[l.trend] ? '<span aria-hidden="true">' + arrow[l.trend] + "</span> " : "· "}${escapeHtml(why)}</span></span>`;
  };
  el.innerHTML = seriesKeys(pack).map(item).join("");
  el.title = "Auto sets and the study plan follow these levels. A level moves after about " + COACH.LEVEL_RULES.window +
    " questions of consistently strong (or weak) practice; reviews and full tests don't move it.";
}

// ── Study plan ──

function loadPlanStore() {
  const p = parseStoredObject(PLAN_KEY);
  const log = {};
  if (p.log && typeof p.log === "object") {
    for (const [d, v] of Object.entries(p.log)) if (COACH.isDay(d) && Array.isArray(v) && v.length === 2) log[d] = [count(v[0]), count(v[1])];
  }
  return {
    day: COACH.isDay(p.day) ? p.day : null,
    sig: typeof p.sig === "string" ? p.sig : "",
    kind: typeof p.kind === "string" ? p.kind : "",
    note: typeof p.note === "string" ? p.note : "",
    tasks: Array.isArray(p.tasks) ? p.tasks.filter(t => t && typeof t.id === "string" && typeof t.label === "string") : null,
    done: Array.isArray(p.done) ? p.done.filter(x => typeof x === "string") : [],
    log,
  };
}
function savePlanStore(p) {
  const days = Object.keys(p.log).sort().slice(-PLAN_LOG_CAP);
  const log = {};
  for (const d of days) log[d] = p.log[d];
  try { localStorage.setItem(PLAN_KEY, JSON.stringify({ ...p, log })); } catch (_) {}
}

// Estimated section scores on the chosen test's scale: the last 10 practice
// sets of the past 2 weeks, averaged with the latest full test of the past 30
// days when there is one. Per series of the pack ({ rw, math, total } for SAT),
// rounded to the scale's step (10 on SAT's scales); total when every series in
// the total has one.
function levelEstimate(pack) {
  pack = packOr(pack);
  const t = dashScale(pack);
  const today = localDateString();
  const scores = loadScores(pack);
  const series = dashSeries(pack);
  const days = Object.keys(scores).filter(d => COACH.isDay(d) && COACH.dayDiff(d, today) <= 14).sort();
  const fr = {};
  // Practice sets scored with IRT (day.irt) when there are any in the window;
  // otherwise the older fraction-correct values.
  const irt = {};
  for (const x of series) { fr[x.key] = []; irt[x.key] = []; }
  for (const d of days) {
    for (const x of series) {
      for (const k of x.oldKeys) fr[x.key].push(...(scores[d][k] || []));
      if (scores[d].irt) irt[x.key].push(...scores[d].irt[x.key]);
    }
  }
  for (const x of series) if (irt[x.key].length) fr[x.key] = irt[x.key];
  const tests = packTests(pack).filter(e => COACH.isDay(e.date) && COACH.dayDiff(e.date, today) <= 30);
  const lastTest = tests.length ? tests[tests.length - 1] : null;
  const step = scaleStep(t);
  const out = {};
  for (const x of series) {
    const k = x.key;
    const last = fr[k].slice(-10);
    const fromSets = last.length ? sectionScore(last.reduce((a, b) => a + b, 0) / last.length, t) : null;
    const fromTest = lastTest ? testSectionScaled(lastTest, k, t) : null;
    const v = fromSets !== null && fromTest !== null ? (fromSets + fromTest) / 2 : fromSets !== null ? fromSets : fromTest;
    out[k] = v === null ? null : Math.round(v / step) * step;
  }
  const counted = series.filter(x => x.inTotal);
  out.total = counted.length && counted.every(x => out[x.key] !== null) ? counted.reduce((a, x) => a + out[x.key], 0) : null;
  return out;
}

// Series names for the plan (SAT: { rw: "Reading and Writing", math: "Math" }).
const PLAN_SECTION_NAMES = seriesNames(activePack());

// Everything coach.js needs to plan today. The gap series is the one furthest
// below its share of the target (target × series weight; SAT: half each), or
// the lowest when there is no target (COACH.seriesGap).
function planState(pack) {
  pack = packOr(pack);
  const today = localDateString();
  const p = packProfile(pack);
  const goal = loadGoal();
  const stats = loadStats();
  let daysLeft = p.testDate ? COACH.dayDiff(today, p.testDate) : null;
  if (daysLeft !== null && daysLeft < 0) daysLeft = null; // a test date in the past: plan as if none
  const dates = packTests(pack).map(e => e.date).filter(COACH.isDay).sort();
  const topics = {};
  for (const [t, v] of Object.entries(stats.topics)) topics[t] = { n: v.r.length, c: v.r.split("").filter(x => x === "1").length };
  const level = levelEstimate(pack);
  const names = pack === activePack() ? PLAN_SECTION_NAMES : seriesNames(pack);
  const all = dashSeries(pack), counted = all.filter(x => x.inTotal); // no total ("none"): every series
  const series = (counted.length ? counted : all).map(x => ({ key: x.key, name: names[x.key], weight: x.weight }));
  const { gapSection, gapWhy } = COACH.seriesGap(level, p.targetScore, series, scaleStep(dashScale(pack)));
  return {
    today, testDate: daysLeft === null ? null : p.testDate, daysLeft, targetScore: p.targetScore,
    schedule: goal.schedule, goal, due: dueItems().length, lastTestDate: dates.length ? dates[dates.length - 1] : null,
    testInProgress: !!(pack.hooks.legacyFullTests && fullTest), setsTotal: stats.sets, topics,
    sectionTopics: ((st, un) => Object.fromEntries(Object.entries(st).map(([k, v]) => [k, v.filter(t => !un.has(t))])))(seriesTopics(pack), unscoredTopics(pack)), sectionNames: names, topicNames: packTopicNames(pack),
    gapSection, gapWhy, level, skill: skillLevels(pack),
  };
}

// What today's plan depends on besides results; changing any of it re-plans the day.
// The skill levels are added only when they differ from the default (medium,
// which plans as before levels existed), so a saved plan from before Phase 4a
// is kept as it is.
function planSig(st) {
  const sig = [loadProfile().test, st.goal.type, st.goal.amount, COACH.studyDaysOn(st.schedule, st.today).join(""), st.testDate || "", st.targetScore || ""];
  const lv = st.skill;
  const keys = lv ? Object.keys(lv) : [];
  if (keys.some(k => lv[k].id !== COACH.DEFAULT_LEVEL)) sig.push("lv:" + keys.map(k => lv[k].id).join(","));
  return sig.join("|");
}

// Today's plan: made once a day (or again when the goal or settings change),
// then kept, so tasks can be checked off. The review task follows the number
// of weak spots due; a full test finished today completes the test task.
function currentPlan() {
  const st = planState();
  let store = loadPlanStore();
  if (store.day !== st.today) {
    if (store.day && store.tasks) store.log[store.day] = [store.tasks.length, store.tasks.filter(t => store.done.includes(t.id)).length];
    store = { day: st.today, sig: "", kind: "", note: "", tasks: null, done: [], log: store.log };
  }
  const sig = planSig(st);
  if (!store.tasks || store.sig !== sig) {
    const plan = COACH.buildPlan(st);
    const kept = (store.tasks || []).filter(t => store.done.includes(t.id));
    store.tasks = kept.concat(plan.tasks.filter(t => !kept.some(k => k.id === t.id)));
    store.kind = plan.kind;
    store.note = plan.note;
    store.sig = sig;
  }
  const testedToday = loadTestHistory().some(e => e.date === st.today);
  // Weak spots are due but all below the difficulty floor (saved before it):
  // a review task not started yet goes (it could never be done), rather than reading "done".
  if (st.due === 0 && dueItems(null, true).length > 0) store.tasks = store.tasks.filter(t => t.kind !== "review" || store.done.includes(t.id));
  // A set planned on topics that are now hidden (nothing servable): the hidden
  // topics leave it, and a set left with none goes (it could never be done).
  store.tasks = store.tasks.filter(t => {
    if (t.kind !== "set" || store.done.includes(t.id) || !Array.isArray(t.topics) || !t.topics.some(x => !shownTopic(x))) return true;
    t.topics = t.topics.filter(shownTopic);
    return t.topics.length > 0;
  });
  for (const t of store.tasks) {
    if (store.done.includes(t.id)) continue;
    // A set planned before the difficulty floor: medium now (its id stays, so it still checks off).
    if (t.kind === "set" && DIFF_FLOOR.floor(t.difficulty) !== t.difficulty) {
      t.difficulty = DIFF_FLOOR.floor(t.difficulty);
      if (typeof t.label === "string") t.label = t.label.replace(/, easy$/, ", " + t.difficulty);
    }
    if ((t.kind === "review" && st.due === 0) || (t.kind === "test" && testedToday)) store.done.push(t.id);
    else if (t.kind === "review" && st.due < t.count) {
      t.count = st.due;
      t.label = "Review " + st.due + " due weak spot" + (st.due === 1 ? "" : "s");
    }
  }
  savePlanStore(store);
  return { store, state: st };
}

function markPlanTaskDone(id) {
  const store = loadPlanStore();
  if (store.day !== localDateString() || !store.tasks || !store.tasks.some(t => t.id === id) || store.done.includes(id)) return;
  store.done.push(id);
  savePlanStore(store);
}

function startPlanTask(id) {
  if (signedOut()) return; // sign up first: nothing starts without an account
  const { store } = currentPlan();
  const t = store.tasks.find(x => x.id === id);
  if (!t) return;
  if (t.kind === "set") {
    const label = "Plan · " + (t.section === "mixed" ? "Mixed" : (t.topics || []).map(x => TOPIC_NAMES[x] || x).join(", ")) + " · " + difficultyLabel(DIFF_FLOOR.floor(t.difficulty));
    startSection(t.section, { allowShort: true, opts: { topics: t.topics || [], difficulty: t.difficulty, length: t.length }, label, planTask: t.id });
  } else if (t.kind === "review") {
    startDueReview(t.id);
  } else if (t.kind === "test") {
    if (fullTest) resumeFullTest(); else startFullTest();
  }
}

// The plan card's level line: "Estimated level 1010/1440 · target 1200 · 30
// days to go", over the pack's series (the total is out of every series' maximum).
function planLevelHtml(state, pack) {
  pack = packOr(pack);
  const lv = state.level;
  const t = dashScale(pack);
  const series = dashSeries(pack);
  const counted = series.filter(x => x.inTotal);
  const first = series.find(x => lv[x.key] !== null);
  const parts = [];
  if (lv.total !== null) parts.push("Estimated level <b>" + lv.total + "</b>/" + t.max * counted.length);
  else if (first) parts.push("Estimated " + escapeHtml(first.label) + " <b>" + lv[first.key] + "</b>/" + t.max);
  if (state.targetScore !== null) parts.push("target <b>" + state.targetScore + "</b>");
  if (state.daysLeft !== null) parts.push(state.daysLeft === 0 ? "test day" : "<b>" + state.daysLeft + "</b> day" + (state.daysLeft === 1 ? "" : "s") + " to go");
  return parts.length ? parts.join(" · ") : "Finish a set or a full test and your estimated level shows here.";
}

// ── Landing: today's card ──

const WEEKDAY_LETTERS = ["S", "M", "T", "W", "T", "F", "S"];
const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const PLANNED_LABELS = { before: "before you started", study: "study day", rest: "rest day", test: "full practice test", taper: "light day before the test", testday: "test day", after: "after your test" };

function renderToday() {
  const today = localDateString();
  refreshGoalMet(); // a minutes goal may have been met while studying
  const goal = loadGoal();
  const daily = loadDaily();
  const prog = COACH.goalProgress(goal, daily[today], todayStudySeconds());
  const unit = goal.type === "minutes" ? "minutes" : "questions";

  // Progress ring
  const ring = document.getElementById("goalRingFill");
  const C = 2 * Math.PI * 26;
  ring.setAttribute("stroke-dasharray", (C * prog.fraction).toFixed(1) + " " + C.toFixed(1));
  ring.style.opacity = prog.fraction > 0 ? "1" : "0"; // a round cap would draw a dot at 0
  document.getElementById("goalRing").classList.toggle("met", prog.met);
  document.getElementById("goalRingText").textContent = prog.met ? "✓" : Math.round(prog.fraction * 100) + "%";
  // One daily goal and streak for every exam (E2.5): the text says so.
  document.getElementById("goalRing").setAttribute("aria-label", "Daily goal across all your exams: " + prog.done + " of " + prog.target + " " + unit + (prog.met ? ", met" : ""));
  document.getElementById("goalText").textContent = "Today across all your exams: " + prog.done + " of " + prog.target + " " + unit;

  const info = streakNow();
  const bits = [info.current > 0 ? "🔥 " + info.current + "-day streak" : "🔥 No streak yet"];
  if (info.freezes > 0) bits.push("❄️ " + plural(info.freezes, "freeze"));
  if (info.restToday) bits.push("☾ Rest day");
  document.getElementById("streakText").textContent = bits.join(" · ");
  document.getElementById("streakText").title = "Streak: days in a row you met your daily goal, counting practice in all your exams (rest days don't break it). Best: " + Math.max(info.best, loadStats().bestStreak) + " days. You earn a streak freeze for every 7 days in a row (2 at most); it covers a missed study day.";
  document.getElementById("badgesCount").textContent = Object.keys(loadBadges()).length;

  // Plan
  const { store, state } = currentPlan();
  const levelEl = document.getElementById("planLevel");
  levelEl.innerHTML = planLevelHtml(state);

  const tasksEl = document.getElementById("planTasks");
  tasksEl.innerHTML = store.tasks.map(task => {
    const done = store.done.includes(task.id);
    const label = task.kind === "test" && fullTest && !done ? "Resume your full practice test" : task.label;
    // Nothing to redo: a finished test, or a review with nothing due any more.
    const noAgain = done && (task.kind === "test" || (task.kind === "review" && state.due === 0));
    const btn = noAgain ? (task.kind === "review" ? `<span class="task-note">Nothing due now</span>` : "") :
      `<button type="button" class="btn ${done ? "btn-secondary" : "btn-primary"} task-start" data-plan-task="${escapeHtmlAttr(task.id)}">${done ? "Again" : task.kind === "test" && fullTest ? "Resume" : "Start"}</button>`;
    return `<li class="plan-task${done ? " done" : ""}">
      <span class="task-check" aria-hidden="true">${done ? "✓" : ""}</span>
      <div class="task-body"><div class="task-label">${escapeHtml(label)}${done ? '<span class="sr-only"> (done)</span>' : ""}</div>
      <div class="task-why"><span class="why-word">Why:</span> ${escapeHtml(task.why || "")}</div></div>${btn}</li>`;
  }).join("");
  const doneCount = store.tasks.filter(x => store.done.includes(x.id)).length;
  const note = document.getElementById("planNote");
  const restReview = store.kind === "rest" && state.due > 0;
  note.innerHTML = (store.tasks.length && doneCount === store.tasks.length ? "<b>All done for today.</b> " : "") + escapeHtml(store.note || "") +
    (restReview ? ` <button type="button" class="link-btn" id="planRestReview">Review ${Math.min(state.due, DUE_REVIEW_MAX)} due</button>` : "");
  note.hidden = !note.innerHTML;
  if (restReview) document.getElementById("planRestReview").addEventListener("click", () => startDueReview());

  // Week: planned vs done
  const planLog = { ...store.log, [today]: [store.tasks.length, doneCount] };
  const week = COACH.weekView(state, daily, planLog);
  const since = loadStats().since;
  document.getElementById("weekView").innerHTML = week.map(d => {
    // Days before the app recorded anything aren't shown as missed.
    if (since && d.past && !d.met && COACH.dayDiff(d.day, since) > 0) d.planned = "before";
    const mark = d.planned === "before" ? "" : d.met ? "✓" : d.planned === "test" ? "📝" : d.planned === "testday" ? "🎯" : d.planned === "rest" ? "☾" : d.past && d.planned !== "after" ? "–" : "·";
    const tasks = d.tasks && d.tasks.planned ? d.tasks.done + "/" + d.tasks.planned : "";
    const desc = WEEKDAY_NAMES[d.weekday] + (d.today ? " (today)" : "") + ": " + PLANNED_LABELS[d.planned] +
      (d.met ? ", goal met" : d.past && (d.planned === "study" || d.planned === "test" || d.planned === "taper") ? ", goal not met" : "") +
      (tasks ? ", " + d.tasks.done + " of " + d.tasks.planned + " tasks done" : "");
    return `<li class="wk-day wk-${d.planned}${d.met ? " met" : ""}${d.today ? " today" : ""}${d.past ? " past" : ""}" title="${escapeHtmlAttr(desc)}">` +
      `<span class="sr-only">${escapeHtml(desc)}</span><span class="wk-letter" aria-hidden="true">${WEEKDAY_LETTERS[d.weekday]}</span>` +
      `<span class="wk-mark" aria-hidden="true">${mark}</span><span class="wk-tasks" aria-hidden="true">${tasks}</span></li>`;
  }).join("");
}

document.getElementById("planTasks").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-plan-task]");
  if (btn) startPlanTask(btn.dataset.planTask);
});

// ── Daily goal and study days (dialog) ──

const goalDialog = document.getElementById("goalDialog");
const goalForm = document.getElementById("goalForm");
const goalAmount = document.getElementById("goalAmount");

function fillGoalAmounts(type, current) {
  const list = GOAL_AMOUNTS[type].slice();
  if (!list.includes(current)) list.push(current);
  list.sort((a, b) => a - b);
  goalAmount.innerHTML = list.map(n => `<option value="${n}"${n === current ? " selected" : ""}>${n} ${type === "minutes" ? "minutes" : "questions"}</option>`).join("");
}

function openGoalDialog() {
  const goal = loadGoal();
  goalForm.elements.goalType.value = goal.type;
  fillGoalAmounts(goal.type, goal.amount);
  const days = COACH.studyDaysOn(goal.schedule, localDateString());
  goalForm.querySelectorAll('input[name="studyDay"]').forEach(i => { i.checked = days.includes(Number(i.value)); });
  document.getElementById("goalError").hidden = true;
  if (typeof goalDialog.showModal === "function") goalDialog.showModal(); else goalDialog.setAttribute("open", "");
}
function closeGoalDialog() {
  if (typeof goalDialog.close === "function") goalDialog.close(); else goalDialog.removeAttribute("open");
}

goalForm.addEventListener("change", (e) => {
  if (e.target.name === "goalType") fillGoalAmounts(e.target.value, GOAL_DEFAULTS[e.target.value]);
});
goalForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const type = goalForm.elements.goalType.value === "minutes" ? "minutes" : "questions";
  const amount = Number(goalAmount.value);
  const days = [...goalForm.querySelectorAll('input[name="studyDay"]:checked')].map(i => Number(i.value)).sort();
  const err = document.getElementById("goalError");
  if (days.length === 0) { err.textContent = "Choose at least one study day."; err.hidden = false; return; }
  const goal = loadGoal();
  const today = localDateString();
  // Study days apply from today on; earlier days keep the schedule they had.
  const before = COACH.studyDaysOn(goal.schedule, today);
  let schedule = goal.schedule;
  if (before.join() !== days.join()) schedule = goal.schedule.filter(s => s.from !== today).concat([{ from: today, days }]);
  saveGoal({ type, amount: GOAL_LIMITS[type][0] <= amount && amount <= GOAL_LIMITS[type][1] ? amount : GOAL_DEFAULTS[type], schedule });
  closeGoalDialog();
  refreshGoalMet();
  renderToday();
});
document.getElementById("goalEditPlan").addEventListener("click", openGoalDialog);
document.getElementById("goalClose").addEventListener("click", closeGoalDialog);
document.getElementById("goalCancel").addEventListener("click", closeGoalDialog);
goalDialog.addEventListener("click", (e) => { if (e.target === goalDialog) closeGoalDialog(); });

// ── Badges (dialog) ──

const badgesDialog = document.getElementById("badgesDialog");

function openBadges() {
  const have = loadBadges();
  const st = loadStats();
  const mastered = Object.keys(have).filter(id => id.startsWith("mastered:"));
  const items = COACH.BADGES.map(b => {
    const got = b.id === "mastered" ? mastered.length > 0 : !!have[b.id];
    const when = b.id === "mastered" ? (mastered.length ? mastered.map(id => have[id]).sort()[0] : null) : have[b.id];
    let extra = "";
    if (b.id === "mastered" && mastered.length) extra = mastered.map(id => TOPIC_NAMES[id.slice(9)] || id.slice(9)).join(", ");
    else if (!got && /^q-\d+$/.test(b.id)) extra = Math.min(st.total, Number(b.id.slice(2))) + " of " + Number(b.id.slice(2)).toLocaleString() + " so far";
    return `<li class="badge${got ? " earned" : ""}">
      <span class="badge-icon" aria-hidden="true">${got ? b.icon : "🔒"}</span>
      <span class="badge-body"><b>${escapeHtml(b.name)}</b><span>${escapeHtml(b.desc)}</span>${extra ? `<span class="badge-extra">${escapeHtml(extra)}</span>` : ""}
      <span class="badge-when">${got ? "Earned " + escapeHtml(when === "earlier" ? "before" : when || "") : "Not earned yet"}</span></span></li>`;
  });
  document.getElementById("badgesList").innerHTML = items.join("");
  document.getElementById("badgesSummary").textContent = plural(COACH.BADGES.filter(b => (b.id === "mastered" ? mastered.length : have[b.id])).length, "badge") +
    " of " + COACH.BADGES.length + " earned · " + st.total.toLocaleString() + " questions answered · best streak " + plural(Math.max(st.bestStreak, streakNow().best), "day");
  if (typeof badgesDialog.showModal === "function") badgesDialog.showModal(); else badgesDialog.setAttribute("open", "");
}
function closeBadges() {
  if (typeof badgesDialog.close === "function") badgesDialog.close(); else badgesDialog.removeAttribute("open");
}
document.getElementById("badgesBtn").addEventListener("click", openBadges);
document.getElementById("badgesClose").addEventListener("click", closeBadges);
badgesDialog.addEventListener("click", (e) => { if (e.target === badgesDialog) closeBadges(); });

// ── One-time setup from progress saved before Phase 3 ──
// Totals, topic records and daily answers come from saved full tests (their
// answers are stored); practice sets were saved as scores only, so they count
// as sets (for the first-set badge and the plan) but not as questions. A past
// day only counts toward the streak when the saved data shows the daily goal
// was met: enough answered full-test questions that day (or, for a goal in
// minutes, enough recorded study time). Days with only practice sets can't
// show that, so they don't count. Badges this earns are awarded quietly.
function migrateProgress() {
  let present = false;
  try { present = localStorage.getItem(STATS_KEY) !== null; } catch (_) { return; }
  if (present) return;
  const st = loadStats();
  const daily = loadDaily();
  const today = localDateString();
  st.since = today;
  for (const rec of Object.values(loadScores())) {
    st.sets += ["rw", "reading", "writing", "math"].reduce((a, k) => a + (Array.isArray(rec[k]) ? rec[k].length : 0), 0);
  }
  for (const e of loadTestHistory()) {
    st.tests++;
    for (const m of e.modules || []) {
      (m.ids || []).forEach((id, i) => {
        const a = Array.isArray(m.answers) ? m.answers[i] : null;
        if (a === null || a === undefined || a === "") return;
        const ok = !!(Array.isArray(m.results) && m.results[i]);
        st.total++;
        if (ok) st.correct++;
        const t = Array.isArray(m.topics) ? m.topics[i] : null;
        if (t && TOPIC_SECTION[t]) {
          const s = st.topics[t] || (st.topics[t] = { n: 0, c: 0, r: "" });
          s.n++;
          if (ok) s.c++;
          s.r = (s.r + (ok ? "1" : "0")).slice(-COACH.MASTERY_WINDOW);
        }
        if (COACH.isDay(e.date)) {
          const d = daily[e.date] || (daily[e.date] = { q: 0, c: 0 });
          d.q++;
          if (ok) d.c++;
        }
      });
    }
  }
  const goal = loadGoal();
  const study = loadStudyData();
  for (const day of new Set(Object.keys(daily).concat(Object.keys(study)))) {
    if (!COACH.isDay(day) || COACH.dayDiff(day, today) <= 0) continue;
    if (!COACH.goalProgress(goal, daily[day], study[day] || 0).met) continue;
    const d = daily[day] || (daily[day] = { q: 0, c: 0 });
    d.met = true;
    d.legacy = true;
  }
  saveDaily(daily);
  saveStats(st);
  const earned = checkBadges(false);
  // The badges are kept either way; the SAT toast only while SAT is offered (paused 2026-12-08:
  // it showed on the scholarship home for a browser with old SAT progress).
  if (earned.length && !(self.EXAM_ROUTER && EXAM_ROUTER.paused("sat"))) celebrate("🏅", plural(earned.length, "badge") + " from your practice so far", "Open Badges to see them.");
}

// ── Offline support and updates (service worker, see sw.js) ──

const updateBanner = document.getElementById("updateBanner");
let swUpdateRequested = false;
let lastUpdateCheck = 0;

function registerServiceWorker() {
  if (!("serviceWorker" in navigator) || location.protocol === "file:") return;
  // From the site root: exam paths (/neet/, ...) serve this page too (E1.8).
  navigator.serviceWorker.register("/sw.js").then(reg => {
    // Only offer a reload when replacing an existing version, not on first install.
    const offer = (worker) => { if (worker && navigator.serviceWorker.controller) showUpdateBanner(worker); };
    if (reg.waiting) offer(reg.waiting);
    reg.addEventListener("updatefound", () => {
      const worker = reg.installing;
      if (!worker) return;
      worker.addEventListener("statechange", () => { if (worker.state === "installed") offer(worker); });
    });
    // An installed app can stay open for days: look for a new deploy when it comes back.
    document.addEventListener("visibilitychange", () => {
      if (document.hidden || Date.now() - lastUpdateCheck < 30 * 60 * 1000) return;
      lastUpdateCheck = Date.now();
      reg.update().catch(() => {});
    });
  }).catch(err => console.warn("Service worker registration failed:", err));

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (swUpdateRequested) window.location.reload();
  });
}

let pendingWorker = null;
let updateDismissed = false;

function showUpdateBanner(worker) {
  pendingWorker = worker;
  document.getElementById("updateReload").onclick = () => {
    swUpdateRequested = true;
    worker.postMessage("skipWaiting");
  };
  syncUpdateBanner();
}

// Reloading would throw away a set in progress, so the banner only appears on
// the menu, results and onboarding screens; the page gets extra bottom padding
// while it shows so nothing ends up hidden behind it.
function syncUpdateBanner() {
  const banner = document.getElementById("updateBanner");
  const safeScreen = !document.getElementById("landing").hidden || !document.getElementById("results").hidden ||
    !document.getElementById("onboarding").hidden || !testReport.hidden ||
    (examPicker && !examPicker.hidden) || (examHome && !examHome.hidden);
  banner.hidden = !(pendingWorker && !updateDismissed && safeScreen);
  document.body.classList.toggle("has-update-banner", !banner.hidden);
}
document.getElementById("updateDismiss").addEventListener("click", () => { updateDismissed = true; syncUpdateBanner(); });

function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;");
}

// ── Progress from other devices (Phase 4c, see sync.js) ──
// A sync wrote newer data into localStorage while the page was open. Most of
// it is read fresh when needed; the parts held in memory are reloaded here and
// the dashboard is redrawn. A set or test on screen is left alone.
window.addEventListener("satprep:progress-updated", (e) => {
  const keys = (e.detail && e.detail.keys) || [];
  if (keys.includes(SEEN_KEY)) {
    const fresh = loadSeen();
    for (const s of SECTIONS) for (const id of fresh[s]) seenIds[s].add(id);
  }
  if (keys.includes(FULLTEST_KEY) && !testMode) fullTest = loadFullTest();
  if (keys.includes(SETTINGS_KEY)) applySettings();
  if (!onboarding.hidden && (loadProfile().onboarded || IS_RETURNING_USER || keys.some(k => k === SCORES_KEY || k === MISTAKES_KEY))) showScreen("landing");
  else if (!landing.hidden) renderLanding();
});

// ── First-time guidance (core/tour.js) ──
// The dashboard tour runs once: right after the onboarding screen, or on a
// demo visitor's first dashboard (demo skips onboarding). Someone who already
// has scores or practice tests counts as having seen the first tour, so only
// steps added in a later TOUR.VERSION would show to them. Settings has "Take
// the tour" and "Where do I find…?". Off under ?notour=1 and in automated
// runs (TOUR.enabled).
const TOUR_ON = typeof TOUR === "object" && TOUR.enabled();

// Today's plan: its first task not done yet (the Today card's Start button),
// else its first task, else a mixed set.
function startTodaysPractice() {
  const { store } = currentPlan();
  const task = store.tasks.find(x => !store.done.includes(x.id)) || store.tasks[0];
  if (task) startPlanTask(task.id); else startSection("mixed");
}

function tourSeenVersion() {
  const seen = loadProfile().tourSeen || 0;
  if (seen) return seen;
  return Object.keys(loadScores()).length > 0 || loadTestHistory().length > 0 ? 1 : 0;
}

function maybeStartTour() {
  if (!TOUR_ON || landing.hidden) return;
  const seen = tourSeenVersion();
  if (seen >= TOUR.VERSION) return;
  // Marked at the start: a reload or a closed tab doesn't bring it back.
  saveProfile({ ...loadProfile(), tourSeen: TOUR.VERSION });
  // After the dashboard has drawn (and showScreen's scroll to the top began).
  requestAnimationFrame(() => { if (!landing.hidden) TOUR.start({ since: seen, fallback: ['#settingsBtn, #appNav [data-nav="settings"]'] }); });
}

if (TOUR_ON) {
  TOUR.configure({
    vars: () => ({ exam: currentTest().name }),
    goTo: (where) => {
      if (where === "settings") { if (!settingsDialog.open) openSettings(); return; }
      if (settingsDialog.open) closeSettings();
      if (landing.hidden) showScreen("landing");
    },
    action: (name) => { if (name === "startPractice") startTodaysPractice(); },
  });
  document.getElementById("settingsHelp").hidden = false;
  document.getElementById("helpTour").addEventListener("click", () => {
    closeSettings();
    if (landing.hidden) showScreen("landing");
    if ((loadProfile().tourSeen || 0) < TOUR.VERSION) saveProfile({ ...loadProfile(), tourSeen: TOUR.VERSION });
    requestAnimationFrame(() => TOUR.start({ fallback: ['#settingsBtn, #appNav [data-nav="settings"]'] }));
  });
  document.getElementById("helpFind").addEventListener("click", () => TOUR.openFind());
}

// Empty dashboard cards (progress chart, weak spots) offer today's practice.
landing.addEventListener("click", (e) => { if (e.target.closest("[data-empty-start]")) startTodaysPractice(); });

// ── Start-up ──
renderChartLegend();
renderEstimateParts();
restoreMistakesFromCopy();
migrateHistory();
migrateProgress();
syncTestFields(onboardForm);
// A grade given at sign-up (account.js) is already in the profile.
if (loadProfile().grade) onboardGrade.value = String(loadProfile().grade);
applySettings();
registerServiceWorker();
// A demo deployment (no real server yet) lands on the dashboard; the goal
// questions stay available in Settings.
const DEMO_LANDING = !!(self.SATPREP_BACKEND && SATPREP_BACKEND.isDemo && SATPREP_BACKEND.isDemo());
// The SAT workspace: the goal screen the first time, else the dashboard (also
// when the student picks SAT on the exam picker, core/workspace.js).
function startSatWorkspace() {
  if (!IS_RETURNING_USER && !loadProfile().onboarded && !DEMO_LANDING) showScreen("onboarding");
  else showScreen("landing");
  if (DEMO_LANDING && !landing.hidden) maybeStartTour();
}
// Someone who used the SAT app before exams had their own workspaces (E1.8):
// SAT progress, a finished goal screen, or practice tests. A bare visit to the
// site's root opens SAT for them; anyone else gets the exam picker.
function isSatUser() {
  if (IS_RETURNING_USER || loadProfile().onboarded) return true;
  try {
    return ["sat-prep-history", "sat-prep-scores", "sat-prep-mistakes", "sat-prep-seen", "sat-prep-tests", "sat-prep-fulltest"]
      .some(k => localStorage.getItem(k) !== null);
  } catch (_) { return false; }
}
// Which exam opens (core/exam-router.js): the path (/neet/, /jee-main/, ...), the
// stored active exam, SAT for an existing SAT user (while SAT is offered), else the
// picker. Without the workspace script, SAT opens only if it isn't paused (owner,
// 2026-12-08: nothing SAT opens as a live exam while it is).
if (typeof WORKSPACE === "object" ? WORKSPACE.start({ satUser: isSatUser() }) === "sat"
  : !(self.EXAM_ROUTER && EXAM_ROUTER.paused("sat"))) startSatWorkspace();
// Convert saved weak spots from old index-based IDs, if any (fetches only the
// small legacy ID maps, and only for users who have old data).
// Nothing saved yet: mark the schema current right away, so a set started in
// the next 1.5 s doesn't look like old data and fetch the rename map.
if (loadSchemaVersion() < SCHEMA_VERSION && !hasStoredQuestionIds(loadMistakes())) saveSchemaVersion(SCHEMA_VERSION);
setTimeout(() => { ensureMigrated().catch(err => console.warn("Migration postponed:", err)); }, 1500);
