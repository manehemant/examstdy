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
    return ["sat-prep-history", "sat-prep-mistakes", "sat-prep-seen"]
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

const SCHEMA_KEY = "sat-prep-schema";
const SCHEMA_VERSION = 2;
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
// Only the small legacy maps of sections that actually have old IDs are fetched.
function ensureMigrated() {
  if (loadSchemaVersion() >= SCHEMA_VERSION) return Promise.resolve();
  if (migrationPromise) return migrationPromise;
  const sections = legacySectionsInMistakes(loadMistakes());
  if (sections.length === 0) {
    saveSchemaVersion(SCHEMA_VERSION);
    return Promise.resolve();
  }
  migrationPromise = Promise.all(sections.map(s => fetchJson("data/legacy/" + s + ".json")))
    .then(maps => {
      const legacy = {};
      sections.forEach((s, i) => { legacy[s] = maps[i].ids || []; });
      saveMistakes(migrateMistakeIds(loadMistakes(), legacy));
      saveSchemaVersion(SCHEMA_VERSION);
    })
    .finally(() => { migrationPromise = null; });
  return migrationPromise;
}

// Converts "section-index" IDs through the legacy maps; merges duplicates and
// drops IDs that no longer point at a question.
function migrateMistakeIds(m, legacy) {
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
let selectedIdx = null;
let stats = { correct: 0, wrong: 0 };
let answerHistory = [];

const seenIds = loadSeen();

sectionCards.forEach(card => {
  card.addEventListener("click", () => startSection(card.dataset.section));
});

backBtn.addEventListener("click", leaveQuiz);
menuBtn.addEventListener("click", () => showScreen("landing"));
againBtn.addEventListener("click", () => {
  if (currentSection && currentSection.startsWith("bank:")) startBankReview(currentSection.slice(5));
  else startSection(currentSection);
});
submitBtn.addEventListener("click", handleSubmit);
// Next appears exactly where Submit was, so the second click of a double-click
// on Submit lands on Next (click count 2). Ignore that one click; single clicks
// and keyboard presses always go through.
nextBtn.addEventListener("click", (e) => {
  if (e.detail >= 2 && Date.now() - nextShownAt < NEXT_GUARD_MS) return;
  nextQuestion();
});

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
  }

  if (name === "landing") {
    renderProgressChart();
    renderMistakeBank();
    renderGoal();
    startStudyDisplayLoop();
  } else {
    stopStudyDisplayLoop();
  }
}

function startSection(section) {
  const needed = section === "mixed" ? SECTIONS : [section];
  ensureSections(needed).then(ready => {
    if (!ready) return;
    currentSection = section;
    currentQuestions = pickRandomQuestions(section, QUESTIONS_PER_SET);
    currentIndex = 0;
    selectedIdx = null;
    stats = { correct: 0, wrong: 0 };
    answerHistory = [];
    sectionLabel.textContent = SECTION_LABELS[section] || section;
    qTotalEl.textContent = currentQuestions.length;
    resetSetTimer();
    showScreen("quiz");
    renderQuestion();
    focusQuestion();
  });
}

// Puts keyboard focus on the question so Enter / letter keys act on the quiz.
function focusQuestion() {
  questionCard.focus({ preventScroll: true });
}

function pickRandomQuestions(section, n) {
  const isMixed = section === "mixed";
  const sections = isMixed ? SECTIONS : [section];
  const pool = [];
  for (const s of sections) pool.push(...sectionData[s].questions);

  const isSeen = q => seenIds[q._section].has(q._id);
  let unseen = pool.filter(q => !isSeen(q));

  // If not enough unseen questions left, reset the tracker and use full pool again.
  if (unseen.length < n) {
    sections.forEach(s => seenIds[s].clear());
    unseen = pool;
  }

  const picked = sampleN(unseen, Math.min(n, unseen.length)).map(q => ({ ...q }));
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

function renderQuestion() {
  const q = currentQuestions[currentIndex];
  qNumEl.textContent = currentIndex + 1;

  const donePct = (currentIndex / currentQuestions.length) * 100;
  progressFill.style.width = donePct + "%";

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
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option";
    btn.setAttribute("data-idx", i);
    btn.setAttribute("aria-pressed", "false");
    btn.innerHTML = `<span class="option-letter">${String.fromCharCode(65 + i)}</span><span>${escapeHtml(opt)}</span>`;
    btn.addEventListener("click", () => selectOption(i));
    optionsEl.appendChild(btn);
  });

  selectedIdx = null;
  submitBtn.hidden = false;
  submitBtn.disabled = true;
  nextBtn.hidden = true;
  feedback.hidden = true;
}

function selectOption(idx) {
  selectedIdx = idx;
  const buttons = optionsEl.querySelectorAll(".option");
  buttons.forEach((b, i) => {
    b.classList.toggle("selected", i === idx);
    b.setAttribute("aria-pressed", i === idx ? "true" : "false");
  });
  submitBtn.disabled = false;
}

function handleSubmit() {
  if (selectedIdx === null || submitBtn.hidden) return;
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

  answerHistory.push({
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

  const buttons = optionsEl.querySelectorAll(".option");
  buttons.forEach((b, i) => {
    b.disabled = true;
    b.classList.remove("selected");
    if (i === q.correct)    b.classList.add("correct");
    if (i === selectedIdx && !isCorrect) b.classList.add("wrong");
  });

  const donePct = ((currentIndex + 1) / currentQuestions.length) * 100;
  progressFill.style.width = donePct + "%";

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

  // Keep keyboard focus in the quiz: the focused option/submit button just got disabled or hidden.
  const focusWasInQuiz = quiz.contains(document.activeElement);
  submitBtn.hidden = true;
  nextBtn.hidden = false;
  nextShownAt = Date.now();
  nextBtn.textContent = currentIndex + 1 >= currentQuestions.length ? "See results →" : "Next →";
  if (focusWasInQuiz) nextBtn.focus({ preventScroll: true });
}

function nextQuestion() {
  if (nextBtn.hidden) return;
  const focusWasInQuiz = quiz.contains(document.activeElement);
  currentIndex++;
  if (currentIndex >= currentQuestions.length) {
    showResults();
  } else {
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
  answerHistory.forEach((a) => {
    const li = document.createElement("li");
    li.className = a.isCorrect ? "correct" : "wrong";
    const yourAns = a.options[a.picked];
    const rightAns = a.options[a.correct];
    const qShort = a.question.length > 120 ? a.question.slice(0, 117) + "…" : a.question;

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
    li.innerHTML = `
      <div class="review-q">${escapeHtml(qShort)}${diffHtml}</div>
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

// ── PSAT-style scaled scoring ──
// PSAT 8/9 scales each area to 120–720. We map raw % linearly:  120 + pct × 600.
function scaledFrom(correct, total) {
  if (!total) return 120;
  return Math.round(120 + (correct / total) * 600);
}

// ── History persistence (localStorage) for daily progress ──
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
  currentIndex = 0;
  selectedIdx = null;
  stats = { correct: 0, wrong: 0 };
  answerHistory = [];
  sectionLabel.textContent = "Weak spot · " + (TOPIC_NAMES[topic] || topic) +
    "  (" + missedInSet + " missed + " + freshInSet + " new)";
  qTotalEl.textContent = currentQuestions.length;
  resetSetTimer();
  showScreen("quiz");
  renderQuestion();
  focusQuestion();
}

function loadHistory() {
  return parseStoredObject(HISTORY_KEY);
}

function saveHistory(h) {
  try { localStorage.setItem(HISTORY_KEY, JSON.stringify(h)); } catch (_) {}
}

function recordDailyScores() {
  const history = loadHistory();
  const today = localDateString();
  if (!history[today]) history[today] = { reading: [], writing: [], math: [] };
  for (const s of ["reading", "writing", "math"]) {
    const b = sessionStats.bySection[s];
    if (b.answered > 0) {
      if (!Array.isArray(history[today][s])) history[today][s] = [];
      history[today][s].push(scaledFrom(b.correct, b.answered));
    }
  }
  saveHistory(history);
}

function renderProgressChart() {
  const svg = document.getElementById("progressSvg");
  const chartBlock = document.getElementById("progressChart");
  const emptyMsg = document.getElementById("chartEmpty");
  if (!svg || !chartBlock) return;

  const history = loadHistory();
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

  const yMin = 120, yMax = 720;
  const yFor = (v) => padT + (H - padT - padB) * (1 - (v - yMin) / (yMax - yMin));
  const xStep = shown.length > 1 ? (W - padL - padR) / (shown.length - 1) : 0;
  const xFor = (i) => shown.length === 1 ? (W - padL - padR) / 2 + padL : padL + i * xStep;

  let markup = "";

  // Y-axis grid + labels
  for (let s = 240; s <= 720; s += 120) {
    const y = yFor(s);
    markup += `<line class="chart-grid" x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke-width="1" />`;
    markup += `<text class="chart-axis" x="${padL - 6}" y="${y + 3}" text-anchor="end" font-size="9" font-family="system-ui, sans-serif">${s}</text>`;
  }

  const bestOf = (section, date) => {
    const arr = (history[date] && history[date][section]) || [];
    return Array.isArray(arr) && arr.length ? Math.max(...arr) : null;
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
// A–D or 1–4 pick an option, Enter submits then advances, Esc goes back to the menu.

const OPTION_KEYS = { a: 0, b: 1, c: 2, d: 3, "1": 0, "2": 1, "3": 2, "4": 3 };

function isTypingTarget(el) {
  if (!el || !el.tagName) return false;
  return el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable;
}

document.addEventListener("keydown", (e) => {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
  if (isTypingTarget(e.target) || settingsDialog.open) return;
  const key = e.key;

  if (key === "Escape") {
    if (!quiz.hidden) {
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
  if (quiz.hidden) return;

  const optionIdx = OPTION_KEYS[key.toLowerCase()];
  if (optionIdx !== undefined) {
    const btn = optionsEl.querySelectorAll(".option")[optionIdx];
    if (btn && !btn.disabled) {
      e.preventDefault();
      selectOption(optionIdx);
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

// ── Settings: theme and text size ──

const SETTINGS_KEY = "sat-prep-settings";
const THEMES = ["system", "light", "dark"];
const FONT_SIZES = ["s", "m", "l"];
const darkQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

const settingsDialog = document.getElementById("settingsDialog");
const settingsForm = document.getElementById("settingsForm");
const settingsDate = document.getElementById("settingsDate");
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
  if (e.target.name !== "theme" && e.target.name !== "fontSize") return;
  saveSettings({ theme: settingsForm.elements.theme.value, fontSize: settingsForm.elements.fontSize.value });
  applySettings();
});

settingsForm.addEventListener("submit", (e) => {
  e.preventDefault();
  settingsSaved.hidden = true;
  const goal = readGoalInputs(settingsDate, settingsTarget, settingsError);
  if (!goal) return;
  saveProfile({ ...goal, onboarded: true });
  settingsSaved.hidden = false;
  renderGoal();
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

function isValidTarget(n) {
  return Number.isInteger(n) && n >= 240 && n <= 1440 && n % 10 === 0;
}

function loadProfile() {
  const p = parseStoredObject(PROFILE_KEY);
  return {
    testDate: parseLocalDate(p.testDate) ? p.testDate : null,
    targetScore: isValidTarget(p.targetScore) ? p.targetScore : null,
    onboarded: p.onboarded === true,
  };
}
function saveProfile(p) {
  try { localStorage.setItem(PROFILE_KEY, JSON.stringify(p)); } catch (_) {}
}

// Validates a date + target pair of inputs. Both are optional. Returns null (and
// shows the error) when something is invalid.
function readGoalInputs(dateInput, targetInput, errorEl) {
  const dateVal = dateInput.value.trim();
  const targetVal = targetInput.value.trim();
  let error = "";
  if ((dateVal && !parseLocalDate(dateVal)) || (dateInput.validity && dateInput.validity.badInput)) {
    error = "Enter a valid test date.";
  } else if ((targetInput.validity && targetInput.validity.badInput) ||
             (targetVal !== "" && !isValidTarget(Number(targetVal)))) {
    error = "Target score must be from 240 to 1440, in steps of 10.";
  }
  errorEl.textContent = error;
  errorEl.hidden = !error;
  if (error) return null;
  return { testDate: dateVal || null, targetScore: targetVal === "" ? null : Number(targetVal) };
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
  if (p.targetScore !== null) goalTarget.innerHTML = `🎯 Target <b>${p.targetScore}</b><span class="goal-range">/1440</span>`;
}

document.getElementById("goalEditBtn").addEventListener("click", openSettings);

onboardForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const goal = readGoalInputs(document.getElementById("onboardDate"), document.getElementById("onboardTarget"),
    document.getElementById("onboardError"));
  if (!goal) return;
  saveProfile({ ...goal, onboarded: true });
  showScreen("landing");
});

document.getElementById("onboardSkip").addEventListener("click", () => {
  saveProfile({ ...loadProfile(), onboarded: true });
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
applySettings();
registerServiceWorker();
if (!IS_RETURNING_USER && !loadProfile().onboarded) showScreen("onboarding");
else showScreen("landing");
// Convert saved weak spots from old index-based IDs, if any (fetches only the
// small legacy ID maps, and only for users who have old data).
setTimeout(() => { ensureMigrated().catch(err => console.warn("Migration postponed:", err)); }, 1500);
