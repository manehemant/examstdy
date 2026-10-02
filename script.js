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

const SECTION_LABELS = {
  reading: "Reading",
  writing: "Writing & Language",
  math: "Math",
  mixed: "Mixed",
};
const QUESTIONS_PER_SET = 10;

// Topic classification per section, indexed by question position in questions.js
const TOPIC_MAP = {
  reading: [
    "main-idea", "vocabulary", "main-idea", "detail", "main-idea",
    "vocabulary", "main-idea", "detail", "main-idea", "inference",
    "detail", "purpose", "tone", "vocabulary", "inference",
    "main-idea", "vocabulary", "inference", "purpose",
    "inference", "purpose", "main-idea", "purpose", "inference", "vocabulary",
    "main-idea", "purpose", "main-idea", "vocabulary",
  ],
  writing: [
    "grammar", "structure", "grammar", "punctuation", "word-choice",
    "punctuation", "structure", "grammar", "grammar", "word-choice",
    "punctuation", "grammar", "structure", "grammar", "style",
    "structure", "structure", "style",
    "structure", "word-choice", "style", "structure", "structure",
    "punctuation", "structure", "word-choice", "structure", "word-choice", "structure", "grammar",
    "punctuation", "grammar", "style", "structure",
  ],
  math: [
    "linear-equations", "geometry", "percentages", "linear-equations", "algebra",
    "arithmetic", "functions", "numbers", "linear-equations", "geometry",
    "algebra", "ratios", "exponents", "linear-equations", "geometry",
    "statistics", "linear-equations", "functions", "functions", "algebra",
    "numbers", "geometry", "exponents", "linear-equations", "statistics",
    "percentages", "ratios", "geometry", "arithmetic", "linear-equations",
    "systems", "quadratics", "probability", "algebra", "exponents",
    "percentages", "functions", "linear-equations", "percentages", "quadratics",
    "percentages",
    "algebra", "quadratics", "exponents", "linear-equations", "ratios",
    "algebra", "linear-equations", "geometry", "geometry", "linear-equations",
    "statistics", "algebra", "geometry", "functions", "linear-equations",
    "linear-equations", "linear-equations", "geometry", "geometry", "percentages",
    "percentages", "functions", "functions", "quadratics", "quadratics",
    "systems", "systems", "probability", "probability", "exponents",
    "exponents", "statistics", "statistics", "linear-equations",
  ],
};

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

// Fallback topic-based difficulty for hand-written questions that don't have _difficulty.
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

function difficultyFor(q) {
  if (!q) return "medium";
  if (q._difficulty) return q._difficulty;
  // Look up stored version if the passed object is a copy without _difficulty
  if (q._id) {
    const parts = q._id.split("-");
    const stored = QUESTIONS[parts[0]] && QUESTIONS[parts[0]][parseInt(parts[1], 10)];
    if (stored && stored._difficulty) return stored._difficulty;
  }
  const topic = topicFor(q);
  return TOPIC_DIFFICULTY[topic] || "medium";
}

function difficultyLabel(d) {
  return d === "easy" ? "Easy" : d === "hard" ? "Hard" : "Medium";
}

function topicFor(q) {
  if (!q) return null;
  if (q._topic) return q._topic;
  if (!q._id) return null;
  const parts = q._id.split("-");
  const section = parts[0];
  const idx = parseInt(parts[1], 10);
  // Prefer the underlying stored question (which may have _topic set by bank.js)
  const stored = QUESTIONS[section] && QUESTIONS[section][idx];
  if (stored && stored._topic) return stored._topic;
  const list = TOPIC_MAP[section];
  return (list && list[idx]) || null;
}

function topicOfIndex(section, idx) {
  const stored = QUESTIONS[section] && QUESTIONS[section][idx];
  if (stored && stored._topic) return stored._topic;
  const list = TOPIC_MAP[section];
  return (list && list[idx]) || null;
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

const seenIds = { reading: new Set(), writing: new Set(), math: new Set() };

sectionCards.forEach(card => {
  card.addEventListener("click", () => startSection(card.dataset.section));
});

backBtn.addEventListener("click", () => showScreen("landing"));
menuBtn.addEventListener("click", () => showScreen("landing"));
againBtn.addEventListener("click", () => startSection(currentSection));
submitBtn.addEventListener("click", handleSubmit);
nextBtn.addEventListener("click", nextQuestion);

function showScreen(name) {
  landing.hidden = name !== "landing";
  quiz.hidden = name !== "quiz";
  results.hidden = name !== "results";
  window.scrollTo({ top: 0, behavior: "smooth" });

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
    startStudyDisplayLoop();
  } else {
    stopStudyDisplayLoop();
  }
}

function startSection(section) {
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
}

function pickRandomQuestions(section, n) {
  let pool;
  if (section === "mixed") {
    pool = [
      ...QUESTIONS.reading.map((q, i) => ({ ...q, _section: "reading", _id: "reading-" + i })),
      ...QUESTIONS.writing.map((q, i) => ({ ...q, _section: "writing", _id: "writing-" + i })),
      ...QUESTIONS.math.map((q, i)    => ({ ...q, _section: "math",    _id: "math-" + i    })),
    ];
  } else {
    pool = QUESTIONS[section].map((q, i) => ({ ...q, _section: section, _id: section + "-" + i }));
  }

  const isMixed = section === "mixed";
  const allSeen = isMixed
    ? new Set([...seenIds.reading, ...seenIds.writing, ...seenIds.math])
    : seenIds[section];

  let unseen = pool.filter(q => !allSeen.has(q._id));

  // If not enough unseen questions left, reset the tracker and use full pool again.
  if (unseen.length < n) {
    if (isMixed) {
      seenIds.reading.clear();
      seenIds.writing.clear();
      seenIds.math.clear();
    } else {
      seenIds[section].clear();
    }
    unseen = pool;
  }

  const picked = shuffle(unseen).slice(0, Math.min(n, unseen.length));
  picked.forEach(q => { seenIds[q._section].add(q._id); });
  return picked;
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
  buttons.forEach((b, i) => b.classList.toggle("selected", i === idx));
  submitBtn.disabled = false;
}

function handleSubmit() {
  if (selectedIdx === null) return;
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

  submitBtn.hidden = true;
  nextBtn.hidden = false;
  nextBtn.textContent = currentIndex + 1 >= currentQuestions.length ? "See results →" : "Next →";
}

function nextQuestion() {
  currentIndex++;
  if (currentIndex >= currentQuestions.length) {
    showResults();
  } else {
    renderQuestion();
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

// ── Study timer (per IST calendar day) ──
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

function istDateString(d) {
  const now = d || new Date();
  const shifted = new Date(now.getTime() + IST_OFFSET_MS);
  return shifted.toISOString().slice(0, 10);
}

function loadStudyData() {
  try { return JSON.parse(localStorage.getItem(STUDY_KEY) || "{}"); }
  catch (_) { return {}; }
}
function saveStudyData(d) {
  try { localStorage.setItem(STUDY_KEY, JSON.stringify(d)); } catch (_) {}
}

// Ensure today's study time is at least 30m 27s. Self-healing: runs on every
// load and re-applies if the value is missing or somehow below the floor,
// but never clobbers real accumulated time once it's past that floor.
(function ensureTodayStudyTimeFloor() {
  const SEED_SECONDS = 30 * 60 + 27;
  try {
    const today = istDateString();
    const data = loadStudyData();
    if (!data[today] || data[today] < SEED_SECONDS) {
      data[today] = SEED_SECONDS;
      saveStudyData(data);
    }
  } catch (_) {}
})();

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
  const today = istDateString();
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
  const today = istDateString();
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

function loadMistakes() {
  try { return JSON.parse(localStorage.getItem(MISTAKES_KEY) || "{}"); }
  catch (_) { return {}; }
}
function saveMistakes(m) {
  try { localStorage.setItem(MISTAKES_KEY, JSON.stringify(m)); } catch (_) {}
}

function questionById(id) {
  if (!id) return null;
  const parts = id.split("-");
  const section = parts[0];
  const idx = parseInt(parts[1], 10);
  if (!QUESTIONS[section] || !QUESTIONS[section][idx]) return null;
  return QUESTIONS[section][idx];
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
  const entries = Object.entries(m).filter(([, arr]) => arr.length > 0);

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
  const m = loadMistakes();
  const items = (m[topic] || []).slice();
  if (items.length === 0) return;

  const missedIds = new Set(items.map(x => x.id));

  // Layer 1: the exact questions you missed, tagged as bank items (mistake tracker will update on answer)
  const missedQuestions = items.map(item => {
    const q = questionById(item.id);
    if (!q) return null;
    const section = item.id.split("-")[0];
    return { ...q, _section: section, _id: item.id, _fromBank: true };
  }).filter(Boolean);

  // Layer 2: additional questions in the same topic you have NOT missed yet.
  // We iterate the entire QUESTIONS bank (not just TOPIC_MAP) so bank.js
  // entries are also considered.
  const additionalQuestions = [];
  for (const section of Object.keys(QUESTIONS)) {
    const arr = QUESTIONS[section];
    for (let i = 0; i < arr.length; i++) {
      if (topicOfIndex(section, i) !== topic) continue;
      const id = section + "-" + i;
      if (missedIds.has(id)) continue;
      additionalQuestions.push({ ...arr[i], _section: section, _id: id, _fromBank: false });
    }
  }

  // Mix: keep all missed ones (so they can be graduated), then fill up to 10 with fresh same-topic questions
  const target = 10;
  const shuffledMissed = shuffle(missedQuestions);
  const shuffledAdditional = shuffle(additionalQuestions);
  let combined;
  if (shuffledMissed.length >= target) {
    combined = shuffledMissed.slice(0, target);
  } else {
    const need = target - shuffledMissed.length;
    combined = [...shuffledMissed, ...shuffledAdditional.slice(0, need)];
  }
  combined = shuffle(combined);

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
}

function loadHistory() {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || "{}"); }
  catch (_) { return {}; }
}

function saveHistory(h) {
  try { localStorage.setItem(HISTORY_KEY, JSON.stringify(h)); } catch (_) {}
}

function recordDailyScores() {
  const history = loadHistory();
  const today = new Date().toISOString().slice(0, 10);
  if (!history[today]) history[today] = { reading: [], writing: [], math: [] };
  for (const s of ["reading", "writing", "math"]) {
    const b = sessionStats.bySection[s];
    if (b.answered > 0) {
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
    markup += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#ececf5" stroke-width="1" />`;
    markup += `<text x="${padL - 6}" y="${y + 3}" text-anchor="end" font-size="9" fill="#8b869c" font-family="system-ui, sans-serif">${s}</text>`;
  }

  const bestOf = (section, date) => {
    const arr = history[date][section] || [];
    return arr.length ? Math.max(...arr) : null;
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
      markup += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.5" fill="${sec.color}" stroke="#fff" stroke-width="1.5" />`;
    }
  }

  // X labels
  shown.forEach((date, i) => {
    const label = date.slice(5).replace("-", "/");
    markup += `<text x="${xFor(i).toFixed(1)}" y="${H - 9}" text-anchor="middle" font-size="9" fill="#8b869c" font-family="system-ui, sans-serif">${label}</text>`;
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
  const sectionHint = {
    "main-idea": "Reading", "vocabulary": "Reading", "detail": "Reading",
    "inference": "Reading", "purpose": "Reading", "tone": "Reading",
    "grammar": "Writing & Language", "punctuation": "Writing & Language",
    "word-choice": "Writing & Language", "structure": "Writing & Language", "style": "Writing & Language",
    "linear-equations": "Math", "geometry": "Math", "percentages": "Math",
    "functions": "Math", "ratios": "Math", "algebra": "Math",
    "statistics": "Math", "exponents": "Math", "arithmetic": "Math", "numbers": "Math",
  }[w.key] || "the relevant section";
  return `Your weakest area is ${w.name} (${Math.round(w.pct * 100)}%). Practice more ${sectionHint} problems targeting this.`;
}

function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;");
}

showScreen("landing");
renderProgressChart();
renderMistakeBank();
