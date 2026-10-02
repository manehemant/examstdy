const landing = document.getElementById("landing");
const quiz = document.getElementById("quiz");
const results = document.getElementById("results");
const sectionCards = document.querySelectorAll(".section-card");
const sectionLabel = document.getElementById("sectionLabel");
const qNumEl = document.getElementById("qNum");
const qTotalEl = document.getElementById("qTotal");
const progressFill = document.getElementById("progressFill");
const passageBox = document.getElementById("passageBox");
const questionText = document.getElementById("questionText");
const optionsEl = document.getElementById("options");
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
const questionCard = document.getElementById("questionCard");

const SECTION_LABELS = {
  reading: "Reading",
  writing: "Writing & Language",
  math: "Math",
  mixed: "Mixed",
};
const QUESTIONS_PER_SET = 10;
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


const TOPIC_NAMES = {
  "main-idea":         "Main Idea",
  "vocabulary":        "Vocabulary in Context",
  "detail":            "Supporting Details",
  "inference":         "Inference",
  "purpose":           "Author's Purpose",
  "tone":              "Tone & Mood",
  "grammar":           "Grammar & Usage",
  "punctuation":       "Punctuation",
  "word-choice":       "Word Choice",
  "structure":         "Sentence Structure",
  "style":             "Style & Concision",
  "linear-equations":  "Linear Equations",
  "geometry":          "Geometry",
  "percentages":       "Percentages & Rates",
  "functions":         "Functions",
  "ratios":            "Ratios & Rates",
  "algebra":           "Algebraic Expressions",
  "statistics":        "Data & Statistics",
  "exponents":         "Exponents & Powers",
  "arithmetic":        "Arithmetic",
  "numbers":           "Number Sense",
  "systems":           "Systems of Equations",
  "quadratics":        "Quadratics",
  "probability":       "Probability",
};

const TOPIC_ICONS = {
  "main-idea":        "🎯",
  "vocabulary":       "📖",
  "detail":           "🔍",
  "inference":        "🧠",
  "purpose":          "🎬",
  "tone":             "🎭",
  "grammar":          "👂",
  "punctuation":      "✂️",
  "word-choice":      "💎",
  "structure":        "🧱",
  "style":            "🪶",
  "linear-equations": "⚡",
  "geometry":         "📐",
  "percentages":      "💯",
  "functions":        "🔁",
  "ratios":           "⚖️",
  "algebra":          "➕",
  "statistics":       "📊",
  "exponents":        "🔢",
  "arithmetic":       "🧮",
  "numbers":          "🔑",
  "systems":          "🤝",
  "quadratics":       "📈",
  "probability":      "🎲",
};

// Speed-solving tips per topic — shown in feedback after every question.
const TOPIC_TIPS = {
  "main-idea":        "🎯 The main idea is usually signaled in the first sentence or the last sentence of a passage. Skim the middle only to confirm.",
  "vocabulary":       "📖 Cover the answer choices first. Predict a word that fits the blank yourself, then pick the option closest to your prediction.",
  "detail":           "🔍 Find the exact sentence the question references. If a choice isn't directly stated in that spot, cross it out.",
  "inference":        "🧠 Never pick a choice that isn't backed by the passage. \"Could be true\" is not the same as \"the passage suggests.\"",
  "purpose":          "🎬 Ask why the author included this part. Look at its job (introduce, contrast, conclude) — not its content.",
  "tone":             "🎭 Circle emotionally loaded adjectives and verbs. The author's word choice reveals the mood.",
  "grammar":          "👂 Read the sentence in your head. Wrong answers usually sound awkward or have subject–verb mismatches.",
  "punctuation":      "✂️ Test whether each side of a semicolon can stand alone as a sentence. If not, use a comma or restructure.",
  "word-choice":      "💎 Pick the shortest correct option. The SAT rewards concise, precise wording.",
  "structure":        "🧱 Watch for parallelism — verbs, phrases, and clauses in a list should match form. Check that modifiers attach to the right noun.",
  "style":            "✂️ Cut redundancy: \"two twins\", \"return back\", \"end result\" all repeat themselves. Shorter is usually right.",
  "linear-equations": "⚡ Work backwards through the order of operations. Move constants first (+/−), then coefficients (×/÷). Plug the answer back in to check.",
  "geometry":         "📐 Draw a sketch even if one isn't shown. Label everything you know. Watch for Pythagorean triples (3-4-5, 5-12-13) and special triangles.",
  "percentages":      "💯 Convert percent → decimal (÷100). \"Of\" means multiply. Chained percent changes MULTIPLY, they don't add — 40% up then 20% down ≠ 20% up.",
  "functions":        "🔁 f(g(x)) means: apply g first, then apply f to the result. Always evaluate the innermost function first.",
  "ratios":           "⚖️ Turn a ratio into \"parts.\" 3:5 = 3 parts + 5 parts = 8 total. Each part = total ÷ 8. Then multiply out.",
  "algebra":          "➕ Combine like terms only when both the variable and exponent match. When multiplying powers of the same base, ADD exponents.",
  "statistics":       "📊 Mean = sum ÷ count. Median = middle value once sorted. Mode = most frequent. Don't mix them up.",
  "exponents":        "🔢 Memorize small powers: 2⁵=32, 2¹⁰=1024, 3⁴=81, 5³=125. Same base? Multiplying adds exponents, dividing subtracts.",
  "arithmetic":       "🧮 PEMDAS: Parentheses, Exponents, × ÷ (left→right), + − (left→right).",
  "numbers":          "🔑 For GCF, prime-factorize both numbers and take the common factors. For LCM, take every prime at its highest power.",
  "systems":          "🤝 If one variable has coefficient 1, use substitution. Otherwise, elimination: add or subtract equations to cancel a variable.",
  "quadratics":       "📈 Vertex of ax² + bx + c is at x = −b/(2a). For integer answers, factor first — the SAT usually chooses nice factorings.",
  "probability":      "🎲 Probability = favorable outcomes ÷ total outcomes, when every outcome is equally likely.",
};

// Fallback topic-based difficulty for hand-written questions (questions.js) that don't have _difficulty.
const TOPIC_DIFFICULTY = {
  "main-idea": "medium", "vocabulary": "medium", "detail": "easy",
  "inference": "hard", "purpose": "hard", "tone": "medium",
  "grammar": "medium", "punctuation": "medium", "word-choice": "medium",
  "structure": "hard", "style": "medium",
  "linear-equations": "medium", "geometry": "medium", "percentages": "medium",
  "functions": "medium", "ratios": "medium", "algebra": "medium",
  "statistics": "easy", "exponents": "easy", "arithmetic": "easy",
  "numbers": "easy", "systems": "hard", "quadratics": "hard",
  "probability": "medium",
};

// Which section each topic belongs to (topics never span sections).
const SECTION_TOPICS = {
  reading: ["main-idea", "vocabulary", "detail", "inference", "purpose", "tone"],
  writing: ["grammar", "punctuation", "word-choice", "structure", "style"],
  math: ["linear-equations", "geometry", "percentages", "functions", "ratios", "algebra",
         "statistics", "exponents", "arithmetic", "numbers", "systems", "quadratics", "probability"],
};
const TOPIC_SECTION = {};
for (const [section, topics] of Object.entries(SECTION_TOPICS)) {
  for (const t of topics) TOPIC_SECTION[t] = section;
}

function difficultyFor(q) {
  if (!q) return "medium";
  if (q._difficulty) return q._difficulty;
  const topic = topicFor(q);
  return TOPIC_DIFFICULTY[topic] || "medium";
}

function difficultyLabel(d) {
  return d === "easy" ? "Easy" : d === "hard" ? "Hard" : "Medium";
}

function topicFor(q) {
  return (q && q._topic) || null;
}

// ── Question data (lazy-loaded per section) ──
// `node build-bank.js` writes data/<section>.json. Nothing is downloaded until a
// section is started; the service worker then keeps a copy for offline use.
// Every question carries a stable content-hash ID ("m3fa9c01b2d"): the first
// letter is the section, so an ID alone tells us which file to load.

const SECTIONS = ["reading", "writing", "math"];
const DATA_FORMAT = 1;
const ID_SECTION = { r: "reading", w: "writing", m: "math" };

const sectionData = {};   // section -> { questions: [...], byId: Map, byTopic: { topic: [...] } }
const sectionLoads = {};  // section -> in-flight Promise

function sectionOfId(id) {
  return (typeof id === "string" && ID_SECTION[id.charAt(0)]) || null;
}

function fetchJson(url) {
  return fetch(url).then(res => {
    if (!res.ok) throw new Error("HTTP " + res.status + " for " + url);
    return res.json();
  });
}

function loadSection(section) {
  if (sectionData[section]) return Promise.resolve(sectionData[section]);
  if (!sectionLoads[section]) {
    sectionLoads[section] = fetchJson("data/" + section + ".json")
      .then(raw => {
        if (!raw || raw.format !== DATA_FORMAT || !Array.isArray(raw.questions)) {
          throw new Error("Unexpected data format in " + section + ".json");
        }
        sectionData[section] = expandSection(section, raw);
        return sectionData[section];
      })
      .finally(() => { delete sectionLoads[section]; });
  }
  return sectionLoads[section];
}

function loadSections(sections) {
  return Promise.all(sections.map(loadSection));
}

// Turns the compact build format back into the question objects the UI uses.
function expandSection(section, raw) {
  const S = raw.strings;
  const questions = raw.questions.map(r => {
    const q = {
      question: S[r.q],
      options: r.o.map(i => S[i]),
      correct: r.c,
      explanation: S[r.e],
      _topic: r.t || null,
      _section: section,
      _id: r.id,
    };
    if (r.p !== undefined) q.passage = raw.passages[r.p];
    if (r.d) q._difficulty = r.d;
    if (r.tip) q.tip = r.tip;
    return q;
  });
  const byId = new Map();
  const byTopic = {};
  for (const q of questions) {
    byId.set(q._id, q);
    if (q._topic) (byTopic[q._topic] = byTopic[q._topic] || []).push(q);
  }
  return { questions, byId, byTopic };
}

// Shows the loading screen until every section is in memory. Resolves true when
// ready, false if the user went back to the menu meanwhile. Failures show an
// error with a retry button instead of resolving.
let loadToken = 0;

function ensureSections(sections) {
  const missing = sections.filter(s => !sectionData[s]);
  if (missing.length === 0) return Promise.resolve(true);
  const token = ++loadToken;
  return new Promise(resolve => {
    const attempt = () => {
      if (token !== loadToken) return resolve(false);
      const names = missing.map(s => SECTION_LABELS[s]).join(", ");
      showLoading("Loading " + names + " questions…");
      loadSections(missing)
        .then(() => resolve(token === loadToken))
        .catch(err => {
          if (token !== loadToken) return resolve(false);
          console.warn("Question data failed to load:", err);
          showLoadingError(navigator.onLine === false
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

function showLoadingError(message, retry) {
  if (loading.hidden) showScreen("loading");
  loadingSpinner.hidden = true;
  loadingText.textContent = "";
  loadingError.textContent = message;
  loadingError.hidden = false;
  loadingRetry.hidden = false;
  loadingRetry.onclick = retry;
  loadingRetry.focus();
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

const SCHEMA_KEY = "sat-prep-schema";
const SCHEMA_VERSION = 3;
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
// each section with old index IDs, and renames.json if any IDs are saved at all.
function ensureMigrated() {
  const from = loadSchemaVersion();
  if (from >= SCHEMA_VERSION) return Promise.resolve();
  if (migrationPromise) return migrationPromise;
  const mistakes = loadMistakes();
  const sections = legacySectionsInMistakes(mistakes);
  const hasSavedIds = Object.keys(mistakes).length > 0 || SECTIONS.some(s => seenIds[s].size > 0);
  if (!hasSavedIds) {
    saveSchemaVersion(SCHEMA_VERSION);
    return Promise.resolve();
  }
  migrationPromise = Promise.all([fetchJson("data/legacy/renames.json"),
    ...sections.map(s => fetchJson("data/legacy/" + s + ".json"))])
    .then(([renamed, ...maps]) => {
      const renames = (renamed && renamed.ids && typeof renamed.ids === "object") ? renamed.ids : {};
      const legacy = {};
      sections.forEach((s, i) => { legacy[s] = maps[i].ids || []; });
      saveMistakes(migrateMistakeIds(loadMistakes(), legacy, renames));
      renameSeenIds(renames);
      saveSchemaVersion(SCHEMA_VERSION);
    })
    .finally(() => { migrationPromise = null; });
  return migrationPromise;
}

// Converts "section-index" IDs through the legacy maps and renamed IDs through
// renames.json; merges duplicates and drops IDs that no longer point at a question.
function migrateMistakeIds(m, legacy, renames) {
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
      if (renames && Object.prototype.hasOwnProperty.call(renames, id)) id = renames[id];
      const prev = byId.get(id);
      if (prev) {
        prev.timesMissed = (prev.timesMissed || 0) + (item.timesMissed || 0);
        prev.timesFixed = Math.min(prev.timesFixed || 0, item.timesFixed || 0);
      } else {
        byId.set(id, { ...item, id });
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

// Swaps renamed IDs in place, keeping the order (oldest first) of the seen lists.
function renameSeenIds(renames) {
  let changed = false;
  for (const s of SECTIONS) {
    const next = new Set();
    for (const id of seenIds[s]) {
      const to = Object.prototype.hasOwnProperty.call(renames, id) ? renames[id] : id;
      if (to !== id) changed = true;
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
navToggle.addEventListener("click", () => setNavOpen(navPanel.hidden));

// "← Menu" and Esc: ask first if any question in the set has been answered.
function leaveQuiz() {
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
  landing.hidden = name !== "landing";
  quiz.hidden = name !== "quiz";
  results.hidden = name !== "results";
  loading.hidden = name !== "loading";
  onboarding.hidden = name !== "onboarding";
  window.scrollTo({ top: 0, behavior: "smooth" });
  // A focused button on a screen that just got hidden would still receive Enter
  // (e.g. a section card re-starting the set), so let focus go back to the page.
  const active = document.activeElement;
  if (active && active !== document.body && active.closest(".screen[hidden]")) active.blur();
  syncUpdateBanner();

  if (name === "quiz") {
    beginStudying();
    startSetTimerLoop();
  } else {
    endStudying();
    stopSetTimerLoop();
    closePanels();
  }

  if (name === "landing") {
    renderProgressChart();
    renderMistakeBank();
    renderGoal();
    renderTestLabels();
    renderSetupSummaries();
    startStudyDisplayLoop();
  } else {
    stopStudyDisplayLoop();
  }
}

// ── Practice options (topics, difficulty, set length) ──
// Saved per section; tapping a section card starts straight away with them
// (the one-tap path), the Options button opens the dialog to change them.
// Mixed sets only have difficulty and length.

const PRACTICE_KEY = "sat-prep-practice";
const SET_LENGTHS = [5, 10, 20];
const DIFFICULTIES = ["mixed", "easy", "medium", "hard"];

function loadPractice(section) {
  const all = parseStoredObject(PRACTICE_KEY);
  const o = all[section] && typeof all[section] === "object" ? all[section] : {};
  const allowed = SECTION_TOPICS[section] || [];
  return {
    topics: Array.isArray(o.topics) ? [...new Set(o.topics.filter(t => allowed.includes(t)))] : [],
    difficulty: DIFFICULTIES.includes(o.difficulty) ? o.difficulty : "mixed",
    length: SET_LENGTHS.includes(o.length) ? o.length : QUESTIONS_PER_SET,
  };
}
function savePractice(section, opts) {
  const all = parseStoredObject(PRACTICE_KEY);
  all[section] = opts;
  try { localStorage.setItem(PRACTICE_KEY, JSON.stringify(all)); } catch (_) {}
}

function sectionsFor(section) {
  return section === "mixed" ? SECTIONS : [section];
}

// Every loaded question matching the options (sections must be loaded).
function practicePool(section, opts) {
  const pool = [];
  for (const s of sectionsFor(section)) {
    const data = sectionData[s];
    const source = opts.topics.length ? opts.topics.flatMap(t => data.byTopic[t] || []) : data.questions;
    for (const q of source) {
      if (opts.difficulty === "mixed" || difficultyFor(q) === opts.difficulty) pool.push(q);
    }
  }
  return pool;
}

function isDefaultPractice(opts) {
  return opts.topics.length === 0 && opts.difficulty === "mixed";
}

function topicsSummary(opts) {
  if (opts.topics.length === 0) return "All topics";
  if (opts.topics.length === 1) return TOPIC_NAMES[opts.topics[0]] || opts.topics[0];
  return opts.topics.length + " topics";
}

function setupSummary(section, opts) {
  const parts = [opts.length + " questions"];
  if (section !== "mixed") parts.push(topicsSummary(opts));
  parts.push(opts.difficulty === "mixed" ? "Mixed difficulty" : difficultyLabel(opts.difficulty));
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
function startSection(section, { allowShort = false } = {}) {
  const opts = loadPractice(section);
  ensureSections(sectionsFor(section)).then(ready => {
    if (!ready) return;
    const pool = practicePool(section, opts);
    if (pool.length === 0 || (pool.length < opts.length && !allowShort)) {
      if (landing.hidden) showScreen("landing");
      openPractice(section);
      return;
    }
    currentSection = section;
    currentQuestions = pickRandomQuestions(pool, opts.length);
    let label = SECTION_LABELS[section] || section;
    if (!isDefaultPractice(opts)) {
      const bits = [];
      if (section !== "mixed" && opts.topics.length) bits.push(topicsSummary(opts));
      if (opts.difficulty !== "mixed") bits.push(difficultyLabel(opts.difficulty));
      label += " · " + bits.join(" · ");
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
  topicList.innerHTML = topics.length === 0 ? "" :
    `<label class="topic-chip topic-all"><input type="checkbox" name="topic" value="all"${opts.topics.length ? "" : " checked"} /><span>All topics</span></label>` +
    topics.map(t => `<label class="topic-chip"><input type="checkbox" name="topic" value="${t}"${opts.topics.includes(t) ? " checked" : ""} /><span>${escapeHtml(TOPIC_NAMES[t] || t)}</span></label>`).join("");
  practiceForm.elements.difficulty.value = opts.difficulty;
  practiceForm.elements.setLength.value = String(opts.length);
  updatePracticeAvail();
  if (!practiceDialog.open) {
    if (typeof practiceDialog.showModal === "function") practiceDialog.showModal();
    else practiceDialog.setAttribute("open", "");
  }
  // Count matching questions once the data is in (fetched quietly, no loading screen).
  const needed = sectionsFor(section);
  if (needed.some(s => !sectionData[s])) {
    loadSections(needed)
      .then(() => { if (practiceDialog.open && practiceSection === section) updatePracticeAvail(); })
      .catch(() => { if (practiceDialog.open && practiceSection === section) updatePracticeAvail(true); });
  }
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
    difficulty: DIFFICULTIES.includes(practiceForm.elements.difficulty.value) ? practiceForm.elements.difficulty.value : "mixed",
    length: SET_LENGTHS.includes(Number(practiceForm.elements.setLength.value)) ? Number(practiceForm.elements.setLength.value) : QUESTIONS_PER_SET,
  };
}

function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }

function updatePracticeAvail(loadFailed) {
  const opts = readPracticeForm();
  practiceAvail.classList.remove("warn");
  practiceStart.disabled = false;
  practiceStart.textContent = "Start " + plural(opts.length, "question");
  if (sectionsFor(practiceSection).some(s => !sectionData[s])) {
    practiceAvail.textContent = loadFailed
      ? "Couldn't count matching questions right now. You can still start."
      : "Counting matching questions…";
    return;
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
function beginSet(label) {
  currentIndex = 0;
  selectedIdx = null;
  stats = { correct: 0, wrong: 0 };
  answerHistory = [];
  qStates = currentQuestions.map(q => ({ selected: null, struck: q.options.map(() => false), flagged: false, answer: null }));
  sectionLabel.textContent = label;
  qTotalEl.textContent = currentQuestions.length;
  setNavOpen(false);
  resetCalculator();
  resetSetTimer();
  showScreen("quiz");
  renderQuestion();
  focusQuestion();
}

// Puts keyboard focus on the question so Enter / letter keys act on the quiz.
function focusQuestion() {
  questionCard.focus({ preventScroll: true });
}

// n questions from the pool, preferring ones not seen recently. When the pool
// runs out of unseen questions, only this pool's questions are forgotten, so a
// filtered set (one topic, one difficulty) doesn't reset the rest of the section.
function pickRandomQuestions(pool, n) {
  const isSeen = q => seenIds[q._section].has(q._id);
  const unseen = pool.filter(q => !isSeen(q));
  let picked;
  if (unseen.length >= n) {
    picked = sampleN(unseen, n);
  } else {
    const rest = pool.filter(isSeen);
    for (const q of pool) seenIds[q._section].delete(q._id);
    picked = shuffle(unseen.concat(sampleN(rest, Math.min(n - unseen.length, rest.length))));
  }
  picked = picked.map(q => ({ ...q }));
  picked.forEach(q => { seenIds[q._section].add(q._id); });
  saveSeen();
  return picked;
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

function answeredCount() {
  return qStates.filter(s => s.answer).length;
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

// Draws the current question in its saved state: unanswered (selection and
// cross-outs restored) or answered (the reviewed state with feedback).
function renderQuestion() {
  const q = currentQuestions[currentIndex];
  const st = qStates[currentIndex];
  qNumEl.textContent = currentIndex + 1;
  updateProgress();

  if (q.passage) {
    passageBox.textContent = q.passage;
    passageBox.hidden = false;
  } else {
    passageBox.hidden = true;
    passageBox.textContent = "";
  }

  questionText.textContent = q.question;

  optionsEl.innerHTML = "";
  q.options.forEach((opt, i) => {
    const letter = String.fromCharCode(65 + i);
    const row = document.createElement("div");
    row.className = "option-row";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option";
    btn.setAttribute("data-idx", i);
    btn.setAttribute("aria-pressed", "false");
    btn.innerHTML = `<span class="option-letter">${letter}</span><span class="option-text">${escapeHtml(opt)}</span><span class="sr-only struck-note"> (crossed out)</span>`;
    btn.addEventListener("click", () => selectOption(i));
    const strike = document.createElement("button");
    strike.type = "button";
    strike.className = "strike-btn";
    strike.setAttribute("data-idx", i);
    strike.addEventListener("click", () => toggleStrike(i));
    row.append(btn, strike);
    optionsEl.appendChild(row);
  });

  selectedIdx = st.answer ? null : st.selected;
  feedback.hidden = true;
  if (st.answer) {
    showAnswered(q, st);
  } else {
    submitBtn.hidden = false;
    nextBtn.hidden = true;
  }
  syncOptions();
  syncTools();
  renderNavigator();
}

// Reflects selection and cross-outs of the current question on its option buttons.
function syncOptions() {
  const st = qStates[currentIndex];
  const answered = !!st.answer;
  optionsEl.querySelectorAll(".option-row").forEach((row, i) => {
    const btn = row.querySelector(".option");
    const strike = row.querySelector(".strike-btn");
    const letter = String.fromCharCode(65 + i);
    const struck = st.struck[i];
    const selected = !answered && i === selectedIdx;
    btn.classList.toggle("selected", selected);
    btn.setAttribute("aria-pressed", selected ? "true" : "false");
    btn.classList.toggle("struck", struck && !btn.classList.contains("correct"));
    strike.hidden = answered;
    strike.setAttribute("aria-pressed", struck ? "true" : "false");
    strike.setAttribute("aria-label", struck ? "Undo cross out of choice " + letter : "Cross out choice " + letter);
    strike.innerHTML = struck ? "Undo" : `<span class="strike-letter" aria-hidden="true">${letter}</span>`;
  });
  submitBtn.disabled = answered || selectedIdx === null;
}

function selectOption(idx) {
  const st = qStates[currentIndex];
  if (!st || st.answer) return;
  // Like Bluebook: choosing a crossed-out answer restores it.
  if (st.struck[idx]) st.struck[idx] = false;
  st.selected = idx;
  selectedIdx = idx;
  syncOptions();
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
}

function toggleFlag() {
  const st = qStates[currentIndex];
  if (!st) return;
  st.flagged = !st.flagged;
  syncTools();
  renderNavigator();
}

// Toolbar state: mark-for-review, eliminator mode, and the math-only tools.
function syncTools() {
  const st = qStates[currentIndex];
  const flagged = !!(st && st.flagged);
  flagBtn.setAttribute("aria-pressed", flagged ? "true" : "false");
  flagLabel.textContent = flagged ? "Marked for review" : "Mark for review";
  flagShort.textContent = flagged ? "Marked" : "Mark";
  strikeModeBtn.setAttribute("aria-pressed", strikeMode ? "true" : "false");
  optionsEl.classList.toggle("strike-mode", strikeMode);
  const q = currentQuestions[currentIndex];
  const isMath = !!q && q._section === "math";
  calcBtn.hidden = !isMath;
  refBtn.hidden = !isMath;
  if (!isMath) closePanels();
}

// ── Question navigator ──

function setNavOpen(open) {
  navPanel.hidden = !open;
  navToggle.setAttribute("aria-expanded", open ? "true" : "false");
}

function renderNavigator() {
  navGrid.innerHTML = qStates.map((st, i) => {
    const cls = (st.answer ? " answered" : " open") + (i === currentIndex ? " current" : "") + (st.flagged ? " flagged" : "");
    const words = [st.answer ? "answered" : "unanswered"];
    if (st.flagged) words.push("marked for review");
    if (i === currentIndex) words.push("current");
    return `<button type="button" class="nav-q${cls}" data-nav="${i}"` +
      `${i === currentIndex ? ' aria-current="step"' : ""} aria-label="Question ${i + 1}, ${words.join(", ")}">` +
      `${i + 1}${st.flagged ? '<span class="nav-flag" aria-hidden="true">🔖</span>' : ""}</button>`;
  }).join("");
}

navGrid.addEventListener("click", (e) => {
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
  }
  focusQuestion();
}

function handleSubmit() {
  if (selectedIdx === null || submitBtn.hidden) return;
  const st = qStates[currentIndex];
  if (!st || st.answer || st.struck[selectedIdx]) return;
  const q = currentQuestions[currentIndex];
  const isCorrect = selectedIdx === q.correct;

  if (isCorrect) stats.correct++;
  else stats.wrong++;

  const topic = topicFor(q);
  const difficulty = difficultyFor(q);

  // Update mistake bank
  if (q._fromBank) {
    if (isCorrect) markFixed(q._id, topic);
    else           resetFix(q._id, topic);
  } else if (!isCorrect) {
    addMistake(q._id, topic);
  }

  st.answer = { picked: selectedIdx, isCorrect };
  answerHistory.push({
    index: currentIndex,
    question: q.question,
    passage: q.passage || null,
    options: q.options,
    correct: q.correct,
    picked: selectedIdx,
    isCorrect,
    section: q._section,
    explanation: q.explanation,
    tip: q.tip || (topic && TOPIC_TIPS[topic]) || null,
    topic,
    difficulty,
  });

  // Update session stats immediately
  sessionStats.totalAnswered++;
  if (isCorrect) sessionStats.totalCorrect++;
  const secBucket = sessionStats.bySection[q._section];
  if (secBucket) {
    secBucket.answered++;
    if (isCorrect) secBucket.correct++;
  }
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
  updateProgress();
  renderNavigator();
  nextShownAt = Date.now();
  if (focusWasInQuiz) nextBtn.focus({ preventScroll: true });
}

// The reviewed state of an answered question: marked options, feedback, Next.
function showAnswered(q, st) {
  const { picked, isCorrect } = st.answer;
  const topic = topicFor(q);
  optionsEl.querySelectorAll(".option").forEach((b, i) => {
    b.disabled = true;
    b.classList.remove("selected");
    b.classList.toggle("correct", i === q.correct);
    b.classList.toggle("wrong", i === picked && !isCorrect);
  });

  feedback.hidden = false;
  feedback.classList.remove("correct", "wrong");
  feedback.classList.add(isCorrect ? "correct" : "wrong");
  feedbackIcon.textContent = isCorrect ? "🎉" : "❌";
  const diff = difficultyFor(q);
  feedbackTitle.innerHTML = (isCorrect ? "Correct!" : "Not quite.") +
    `<span class="difficulty-badge diff-${diff}" title="Question difficulty">${difficultyLabel(diff)}</span>`;
  const tipText = q.tip || (topic && TOPIC_TIPS[topic]) || "";
  feedbackExpl.innerHTML = `<div class="feedback-explanation">${escapeHtml(q.explanation)}</div>` +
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
    if (focusWasInQuiz) questionCard.focus({ preventScroll: true });
  }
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
  renderPsatScores();
  renderSessionProgress();
  renderInsights();

  reviewList.innerHTML = "";
  // In question order, whatever order they were answered in.
  answerHistory.slice().sort((a, b) => a.index - b.index).forEach((a) => {
    const li = document.createElement("li");
    li.className = a.isCorrect ? "correct" : "wrong";
    const yourAns = a.options[a.picked];
    const rightAns = a.options[a.correct];
    const qShort = a.question.length > 120 ? a.question.slice(0, 117) + "…" : a.question;
    const flagged = qStates[a.index] && qStates[a.index].flagged;

    const optionsHtml = a.options.map((opt, i) => {
      let cls = "detail-option";
      let tag = "";
      if (i === a.correct) { cls += " correct"; tag = " · correct answer"; }
      if (i === a.picked && !a.isCorrect) { cls += " wrong"; tag = " · your answer"; }
      else if (i === a.picked && a.isCorrect) { tag = " · your answer"; }
      const letter = String.fromCharCode(65 + i);
      return `<div class="${cls}"><span class="detail-letter">${letter}</span><span>${escapeHtml(opt)}${tag ? '<span class="detail-tag">' + tag + '</span>' : ''}</span></div>`;
    }).join("");

    const passageHtml = a.passage
      ? `<div class="detail-passage">${escapeHtml(a.passage)}</div>`
      : "";

    const tipHtml = a.tip ? `<div class="detail-tip"><b>💡 Speed tip.</b> ${escapeHtml(a.tip)}</div>` : "";
    const diffHtml = a.difficulty ? `<span class="difficulty-badge diff-${a.difficulty}" style="margin-left:0.5rem;">${difficultyLabel(a.difficulty)}</span>` : "";
    const flagHtml = flagged ? `<span class="review-flag">🔖 Marked for review</span>` : "";
    li.innerHTML = `
      <div class="review-q">${escapeHtml(qShort)}${diffHtml}${flagHtml}</div>
      <div class="review-a">
        ${a.isCorrect
          ? `Your answer: <b>${escapeHtml(yourAns)}</b> ✓`
          : `Your answer: <i>${escapeHtml(yourAns)}</i> · Correct: <b>${escapeHtml(rightAns)}</b>`}
      </div>
      <details class="review-inline-details">
        <summary>Show detailed explanation</summary>
        <div class="detail-body">
          ${passageHtml}
          <div class="detail-question">${escapeHtml(a.question)}</div>
          <div class="detail-options">${optionsHtml}</div>
          <div class="detail-explanation"><b>Explanation.</b> ${escapeHtml(a.explanation || "")}</div>
          ${tipHtml}
        </div>
      </details>
    `;
    reviewList.appendChild(li);
  });

  showScreen("results");
}

// ── Tests and score scales ──
// The questions are PSAT 8/9 level whichever test is chosen; the test only sets
// the score scale and labels. Scores are linear estimates per section
// (EBRW, Math): min + fraction correct × (max − min); the total is their sum.
const TESTS = {
  psat89: { name: "PSAT 8/9", min: 120, max: 720 },
  psat:   { name: "PSAT/NMSQT & PSAT 10", min: 160, max: 760 },
  sat:    { name: "SAT", min: 200, max: 800 },
};
const DEFAULT_TEST = "psat89";

function testInfo(key) {
  return TESTS[key] || TESTS[DEFAULT_TEST];
}
function currentTest() {
  return testInfo(loadProfile().test);
}
function sectionScore(fraction, t) {
  return Math.round(t.min + Math.min(1, Math.max(0, fraction)) * (t.max - t.min));
}
function scaledFrom(correct, total, t) {
  return sectionScore(total ? correct / total : 0, t || currentTest());
}

// ── Score history (localStorage) for daily progress ──
// Day -> { reading: [f, …], writing: […], math: […] }: the fraction correct of
// each finished set, so the chart can be drawn on whichever scale is chosen.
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
function saveMistakes(m) {
  try { localStorage.setItem(MISTAKES_KEY, JSON.stringify(m)); } catch (_) {}
}

// Only finds questions whose section has been loaded (see loadSection).
function questionById(id) {
  const data = sectionData[sectionOfId(id)];
  return (data && data.byId.get(id)) || null;
}

function addMistake(id, topic) {
  if (!id || !topic) return;
  const m = loadMistakes();
  if (!m[topic]) m[topic] = [];
  const existing = m[topic].find(x => x.id === id);
  if (existing) {
    existing.timesMissed = (existing.timesMissed || 0) + 1;
    existing.timesFixed = 0;
  } else {
    m[topic].push({ id, timesMissed: 1, timesFixed: 0 });
  }
  saveMistakes(m);
}

function markFixed(id, topic) {
  if (!id || !topic) return;
  const m = loadMistakes();
  if (!m[topic]) return;
  const item = m[topic].find(x => x.id === id);
  if (!item) return;
  item.timesFixed = (item.timesFixed || 0) + 1;
  if (item.timesFixed >= 2) {
    m[topic] = m[topic].filter(x => x.id !== id);
    if (m[topic].length === 0) delete m[topic];
  }
  saveMistakes(m);
}

function resetFix(id, topic) {
  if (!id || !topic) return;
  const m = loadMistakes();
  if (!m[topic]) return;
  const item = m[topic].find(x => x.id === id);
  if (!item) return;
  item.timesFixed = 0;
  item.timesMissed = (item.timesMissed || 0) + 1;
  saveMistakes(m);
}

function renderMistakeBank() {
  const listEl = document.getElementById("mbTopicList");
  const wrap = document.getElementById("mistakeBank");
  const note = document.getElementById("mbNote");
  if (!listEl || !wrap) return;

  const m = loadMistakes();
  const entries = Object.entries(m).filter(([, arr]) => Array.isArray(arr) && arr.length > 0);

  if (entries.length === 0) {
    wrap.hidden = false;
    listEl.innerHTML = `<div class="mb-empty">No weak spots yet. Miss a question and it'll show up here for targeted review.</div>`;
    if (note) note.textContent = "";
    return;
  }
  wrap.hidden = false;
  if (note) note.textContent = "Get one right twice in a row to remove it from the bank.";

  entries.sort((a, b) => b[1].length - a[1].length);

  listEl.innerHTML = entries.map(([topic, arr]) => {
    const name = TOPIC_NAMES[topic] || topic;
    const icon = TOPIC_ICONS[topic] || "📌";
    const n = arr.length;
    return `
      <button class="mb-topic" data-bank-topic="${topic}">
        <span class="mb-topic-icon">${icon}</span>
        <span class="mb-topic-body">
          <span class="mb-topic-name">${escapeHtmlAttr(name)}</span>
          <span class="mb-topic-count">${n} question${n === 1 ? "" : "s"} to review</span>
        </span>
        <span class="mb-topic-arrow">→</span>
      </button>
    `;
  }).join("");

  listEl.querySelectorAll("[data-bank-topic]").forEach(btn => {
    btn.addEventListener("click", () => startBankReview(btn.dataset.bankTopic));
  });
}

function escapeHtmlAttr(s) {
  return String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\"", "&quot;");
}

function startBankReview(topic) {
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
        if (ready) runBankReview(topic, items);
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
  // Forget saved IDs that no longer match any question (e.g. removed in a rebuild).
  const missing = items.filter(x => !questionById(x.id));
  if (missing.length > 0) {
    const m = loadMistakes();
    const gone = new Set(missing.map(x => x.id));
    m[topic] = (m[topic] || []).filter(x => !gone.has(x.id));
    if (m[topic].length === 0) delete m[topic];
    saveMistakes(m);
    items = items.filter(x => !gone.has(x.id));
  }
  if (items.length === 0) { showScreen("landing"); return; }
  const missedIds = new Set(items.map(x => x.id));

  // Layer 1: the exact questions you missed, tagged as bank items (mistake tracker will update on answer)
  const missedQuestions = items.map(item => {
    const q = questionById(item.id);
    if (!q) return null;
    return { ...q, _fromBank: true };
  }).filter(Boolean);

  // Layer 2: additional questions in the same topic you have NOT missed yet.
  // Topics live in a single section, so only that section's data is needed.
  const sameTopic = (sectionData[TOPIC_SECTION[topic]] || { byTopic: {} }).byTopic[topic] || [];
  const additionalQuestions = sameTopic.filter(q => !missedIds.has(q._id));

  // Mix: keep all missed ones (so they can be graduated), then fill up to 10 with fresh same-topic questions
  const target = 10;
  const shuffledMissed = shuffle(missedQuestions);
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
    "  (" + missedInSet + " missed + " + freshInSet + " new)");
}

const roundFraction = (f) => Math.round(f * 10000) / 10000;

// Keeps only well-formed days: arrays of fractions in 0–1 per section.
function loadScores() {
  const raw = parseStoredObject(SCORES_KEY);
  const out = {};
  for (const [day, rec] of Object.entries(raw)) {
    if (!rec || typeof rec !== "object" || Array.isArray(rec)) continue;
    const clean = {};
    for (const s of SECTIONS) {
      clean[s] = Array.isArray(rec[s]) ? rec[s].filter(f => typeof f === "number" && f >= 0 && f <= 1) : [];
    }
    out[day] = clean;
  }
  return out;
}

function saveScores(h) {
  try { localStorage.setItem(SCORES_KEY, JSON.stringify(h)); return true; } catch (_) { return false; }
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

// Records this set's own score per section (not the running session total).
function recordDailyScores() {
  const bySection = {};
  for (const a of answerHistory) {
    const b = bySection[a.section] || (bySection[a.section] = { answered: 0, correct: 0 });
    b.answered++;
    if (a.isCorrect) b.correct++;
  }
  const scores = loadScores();
  const today = localDateString();
  if (!scores[today]) scores[today] = { reading: [], writing: [], math: [] };
  for (const s of SECTIONS) {
    const b = bySection[s];
    if (b && b.answered > 0) scores[today][s].push(roundFraction(b.correct / b.answered));
  }
  saveScores(scores);
}

function renderProgressChart() {
  const svg = document.getElementById("progressSvg");
  const chartBlock = document.getElementById("progressChart");
  const emptyMsg = document.getElementById("chartEmpty");
  if (!svg || !chartBlock) return;

  const history = loadScores();
  const dates = Object.keys(history).sort();
  if (dates.length === 0) {
    chartBlock.hidden = false;
    if (emptyMsg) emptyMsg.hidden = false;
    svg.innerHTML = "";
    return;
  }

  const shown = dates.slice(-14);
  chartBlock.hidden = false;
  if (emptyMsg) emptyMsg.hidden = true;

  const W = 500, H = 200, padL = 42, padR = 12, padT = 12, padB = 28;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

  const test = currentTest();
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

  const bestOf = (section, date) => {
    const arr = (history[date] && history[date][section]) || [];
    return Array.isArray(arr) && arr.length ? sectionScore(Math.max(...arr), test) : null;
  };

  const sections = [
    { key: "reading", color: "#ec4899" },
    { key: "writing", color: "#06b6d4" },
    { key: "math",    color: "#10b981" },
  ];

  for (const sec of sections) {
    const points = [];
    shown.forEach((date, i) => {
      const score = bestOf(sec.key, date);
      if (score !== null) points.push([xFor(i), yFor(score), score]);
    });
    if (points.length === 0) continue;
    if (points.length > 1) {
      const path = points.map((p, i) => (i === 0 ? "M" : "L") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
      markup += `<path d="${path}" fill="none" stroke="${sec.color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />`;
    }
    for (const p of points) {
      markup += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.5" fill="${sec.color}" class="chart-dot" stroke-width="1.5" />`;
    }
  }

  // X labels
  shown.forEach((date, i) => {
    const label = date.slice(5).replace("-", "/");
    markup += `<text class="chart-axis" x="${xFor(i).toFixed(1)}" y="${H - 9}" text-anchor="middle" font-size="9" font-family="system-ui, sans-serif">${label}</text>`;
  });

  svg.innerHTML = markup;
}

function renderPsatScores() {
  const block = document.getElementById("psatBlock");
  if (!block) return;

  // Only show if we have a section breakdown
  const secs = ["reading", "writing", "math"];
  const anyAnswered = secs.some(s => sessionStats.bySection[s].answered > 0);
  if (!anyAnswered) { block.hidden = true; return; }
  block.hidden = false;

  const readingRaw = sessionStats.bySection.reading;
  const writingRaw = sessionStats.bySection.writing;
  const mathRaw    = sessionStats.bySection.math;

  // Reading + Writing combine into EBRW on the real PSAT
  let ebrwScore = null;
  const rwAnswered = readingRaw.answered + writingRaw.answered;
  const rwCorrect  = readingRaw.correct  + writingRaw.correct;
  if (rwAnswered > 0) ebrwScore = scaledFrom(rwCorrect, rwAnswered);

  let mathScore = null;
  if (mathRaw.answered > 0) mathScore = scaledFrom(mathRaw.correct, mathRaw.answered);

  const total = (ebrwScore || 0) + (mathScore || 0);
  const totalDisplay = (ebrwScore !== null && mathScore !== null) ? total : (ebrwScore || mathScore || 0);

  const test = currentTest();
  document.getElementById("psatTitle").textContent = "📋 " + test.name + " score estimate";
  document.getElementById("psatTotalRange").textContent = "/" + test.max * 2;
  block.querySelectorAll("[data-section-range]").forEach(el => { el.textContent = "/" + test.max; });
  document.getElementById("psatNote").textContent = test === TESTS.psat89
    ? "A rough estimate from this session's answers, not an official score."
    : "A rough estimate from PSAT 8/9-level practice questions, not an official " + test.name + " score.";
  document.getElementById("psatTotal").textContent = totalDisplay;
  document.getElementById("psatEbrw").textContent = ebrwScore !== null ? ebrwScore : "—";
  document.getElementById("psatMath").textContent = mathScore !== null ? mathScore : "—";
}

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

  const sections = ["reading", "writing", "math"];
  const parts = [];
  for (const s of sections) {
    const b = sessionStats.bySection[s];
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

// ── Keyboard shortcuts (quiz) ──
// A–D or 1–4 pick an option, Shift+A–D crosses one out, F marks for review,
// Enter submits then advances, Esc closes an open tool panel or goes back to the menu.

const OPTION_KEYS = { a: 0, b: 1, c: 2, d: 3, "1": 0, "2": 1, "3": 2, "4": 3 };

function isTypingTarget(el) {
  if (!el || !el.tagName) return false;
  return el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable;
}

document.addEventListener("keydown", (e) => {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
  if (isTypingTarget(e.target) || settingsDialog.open || practiceDialog.open) return;
  const key = e.key;
  // Keys pressed inside the calculator or reference sheet belong to them.
  const inPanel = !!(e.target && e.target.closest && e.target.closest(".tool-panel"));

  if (key === "Escape") {
    if (openPanelName) {
      e.preventDefault();
      closePanels(true);
    } else if (!quiz.hidden) {
      e.preventDefault();
      leaveQuiz();
    } else if (!results.hidden) {
      e.preventDefault();
      showScreen("landing");
    } else if (!loading.hidden) {
      e.preventDefault();
      cancelLoading();
    }
    return;
  }
  if (quiz.hidden || inPanel) return;

  const lower = key.length === 1 ? key.toLowerCase() : key;
  if (lower === "f") {
    e.preventDefault();
    if (!e.repeat) toggleFlag();
    return;
  }

  const optionIdx = OPTION_KEYS[lower];
  if (optionIdx !== undefined) {
    const btn = optionsEl.querySelectorAll(".option")[optionIdx];
    if (btn && !btn.disabled) {
      e.preventDefault();
      // Shift+letter crosses out (Shift+digit types a symbol, so it never gets here).
      if (e.shiftKey && /^[a-d]$/.test(lower)) toggleStrike(optionIdx);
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
    if (!submitBtn.hidden) handleSubmit();
    else nextQuestion();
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

function openPanel(name) {
  for (const [key, p] of Object.entries(PANELS)) {
    p.panel.hidden = key !== name;
    p.button.setAttribute("aria-expanded", key === name ? "true" : "false");
  }
  openPanelName = name;
  document.body.classList.add("panel-open");
  PANELS[name].panel.querySelector(".tool-panel-head .icon-btn").focus({ preventScroll: true });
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
  if (returnFocus && !button.hidden) button.focus({ preventScroll: true });
}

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

// ── Settings: theme and text size ──

const SETTINGS_KEY = "sat-prep-settings";
const THEMES = ["system", "light", "dark"];
const FONT_SIZES = ["s", "m", "l"];
const darkQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

const settingsDialog = document.getElementById("settingsDialog");
const settingsForm = document.getElementById("settingsForm");
const settingsDate = document.getElementById("settingsDate");
const settingsTest = document.getElementById("settingsTest");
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
  settingsTest.value = p.test;
  syncTestFields(settingsForm);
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
  if (e.target === settingsTest) { syncTestFields(settingsForm); settingsSaved.hidden = true; return; }
  if (e.target.name !== "theme" && e.target.name !== "fontSize") return;
  saveSettings({ theme: settingsForm.elements.theme.value, fontSize: settingsForm.elements.fontSize.value });
  applySettings();
});

settingsForm.addEventListener("submit", (e) => {
  e.preventDefault();
  settingsSaved.hidden = true;
  const goal = readGoalInputs(settingsDate, settingsTarget, settingsError, settingsTest.value);
  if (!goal) return;
  saveProfile({ ...goal, onboarded: true });
  settingsSaved.hidden = false;
  renderGoal();
  // The chart and labels follow the chosen test's scale.
  renderTestLabels();
  if (!landing.hidden) renderProgressChart();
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

// Users from before the test choice existed stay on PSAT 8/9.
function loadProfile() {
  const p = parseStoredObject(PROFILE_KEY);
  const test = TESTS[p.test] ? p.test : DEFAULT_TEST;
  return {
    test,
    testDate: parseLocalDate(p.testDate) ? p.testDate : null,
    targetScore: isValidTarget(p.targetScore, test) ? p.targetScore : null,
    onboarded: p.onboarded === true,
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

const LEVEL_NOTE = "Questions are PSAT 8/9-level practice, so scores on this scale are estimates.";

// Target hint, min/max and the practice-level note follow the test picked in a form.
function syncTestFields(form) {
  const select = form.querySelector("[data-test-select]");
  const key = TESTS[select.value] ? select.value : DEFAULT_TEST;
  const t = testInfo(key);
  form.querySelectorAll("[data-target-hint]").forEach(el => { el.textContent = "(" + t.min * 2 + "–" + t.max * 2 + ")"; });
  form.querySelectorAll('input[type="number"]').forEach(el => { el.min = t.min * 2; el.max = t.max * 2; });
  form.querySelectorAll("[data-level-note]").forEach(el => {
    el.textContent = LEVEL_NOTE;
    el.hidden = key === DEFAULT_TEST;
  });
}

// Landing labels that name the chosen test.
function renderTestLabels() {
  const t = currentTest();
  const psat89 = t === TESTS.psat89;
  document.getElementById("heroBadge").textContent = psat89
    ? "🎯 PSAT 8/9 · Practice"
    : "🎯 " + t.name + " · PSAT 8/9-level practice";
  const note = document.getElementById("levelNote");
  note.hidden = psat89;
  note.textContent = psat89 ? "" : "You're practicing with PSAT 8/9-level questions. Scores on the " + t.name + " scale are estimates.";
  document.getElementById("chartTitle").textContent = "📈 Daily progress · " + t.name + " score estimate";
}

function daysUntil(dateStr) {
  const target = parseLocalDate(dateStr);
  const today = parseLocalDate(localDateString());
  // Round: a DST change makes some days 23 or 25 hours long.
  return Math.round((target - today) / 86400000);
}

function renderGoal() {
  const p = loadProfile();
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

onboardForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const goal = readGoalInputs(document.getElementById("onboardDate"), document.getElementById("onboardTarget"),
    document.getElementById("onboardError"), document.getElementById("onboardTest").value);
  if (!goal) return;
  saveProfile({ ...goal, onboarded: true });
  showScreen("landing");
});

document.getElementById("onboardTest").addEventListener("change", () => syncTestFields(onboardForm));

// Skipping keeps the test picked here (everything else stays unset).
document.getElementById("onboardSkip").addEventListener("click", () => {
  const test = document.getElementById("onboardTest").value;
  saveProfile({ ...loadProfile(), test: TESTS[test] ? test : DEFAULT_TEST, onboarded: true });
  showScreen("landing");
});

// ── Offline support and updates (service worker, see sw.js) ──

const updateBanner = document.getElementById("updateBanner");
let swUpdateRequested = false;
let lastUpdateCheck = 0;

function registerServiceWorker() {
  if (!("serviceWorker" in navigator) || location.protocol === "file:") return;
  navigator.serviceWorker.register("sw.js").then(reg => {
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
    !document.getElementById("onboarding").hidden;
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

// ── Start-up ──
migrateHistory();
syncTestFields(onboardForm);
applySettings();
registerServiceWorker();
if (!IS_RETURNING_USER && !loadProfile().onboarded) showScreen("onboarding");
else showScreen("landing");
// Convert saved weak spots from old index-based IDs, if any (fetches only the
// small legacy ID maps, and only for users who have old data).
setTimeout(() => { ensureMigrated().catch(err => console.warn("Migration postponed:", err)); }, 1500);
