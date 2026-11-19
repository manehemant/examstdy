/*
 * The SAT exam pack (PSAT 8/9, PSAT/NMSQT & PSAT 10, SAT): registers
 * packs/sat/pack.json with core/exam-packs.js, plus the hooks for what JSON
 * can't say.
 *
 * pack.json is the source. The block between the BEGIN/END pack.json lines
 * below is a copy of it written by `node tools/build-packs.js` (never edit it
 * by hand): embedding it means no fetch, so the pack is there synchronously
 * before script.js runs and works offline from the service worker's shell
 * cache. `node tools/build-packs.js --check` (and tests/pack-test.js) fail when
 * the copy is stale.
 *
 * The BEGIN/END manifest.json block is packs/sat/manifest.json, the content
 * manifest `node build-bank.js` writes (and copies here) with the data: the
 * three data/v4 files as chunks reading / writing / math, found by the ID's
 * first letter r / w / m. It is registered with core/loader.js (platform E1.3).
 *
 * Every value reproduces what script.js had as constants before the platform
 * refactor (E1.2): topic names, icons, tips and fallback difficulties, the
 * reading/writing/math topic lists, the content domains in test order, set
 * lengths and difficulties, the typed-answer (SPR) share of math sets, the
 * score scales and the grade → test suggestion. tests/pack-test.js compares
 * the views with those constants as they were in git.
 */
(function (root) {
  "use strict";

  // BEGIN pack.json (tools/build-packs.js)
  const PACK = {
    "id": "sat",
    "version": "2026.11",
    "status": "live",
    "names": { "en": "PSAT and SAT practice" },
    "description": { "en": "Reading and Writing, and Math practice for the PSAT™ 8/9, PSAT/NMSQT®, PSAT™ 10 and SAT® tests." },
    "trademark": { "file": "supabase/functions/_shared/brand.js", "marks": "SATPREP_BRAND.MARKS", "notice": "SATPREP_BRAND.trademarkNotice" },
    "languages": {
      "ui": ["en"],
      "content": ["en"],
      "bilingualToggle": false
    },
    "audience": {
      "typicalAge": [13, 18],
      "minorsExpected": true,
      "countries": []
    },
    "facts": { "source": "College Board public descriptions of the Digital SAT Suite (approximations; see irt.js)", "verifiedOn": null },
    "onboarding": {
      "grade": {
        "options": [8, 9, 10, 11, 12],
        "test": { "8": "psat89", "9": "psat89", "10": "psat", "11": "sat", "12": "sat" },
        "levelPrior": { "8": "easy", "9": "medium", "10": "medium-hard", "11": "hard", "12": "hard" }
      },
      "examDate": true,
      "target": { "kind": "scaled" }
    },
    "variants": [
      {
        "id": "psat89",
        "name": "PSAT 8/9",
        "default": true,
        "sectionScale": { "min": 120, "max": 720 }
      },
      {
        "id": "psat",
        "name": "PSAT/NMSQT & PSAT 10",
        "default": false,
        "sectionScale": { "min": 160, "max": 760 }
      },
      {
        "id": "sat",
        "name": "SAT",
        "default": false,
        "sectionScale": { "min": 200, "max": 800 }
      }
    ],
    "syllabus": {
      "subjects": [
        {
          "id": "reading",
          "name": "Reading",
          "topics": ["main-idea", "vocabulary", "detail", "inference", "purpose", "tone", "cross-text", "evidence-text", "evidence-data"]
        },
        {
          "id": "writing",
          "name": "Writing",
          "topics": ["grammar", "punctuation", "word-choice", "structure", "style", "transitions", "synthesis"]
        },
        {
          "id": "math",
          "name": "Math",
          "topics": ["linear-equations", "geometry", "percentages", "functions", "ratios", "algebra", "statistics", "exponents", "arithmetic", "numbers", "systems", "quadratics", "probability", "geo-figures", "line-graphs", "parabola-graphs", "scatterplots", "data-displays", "two-way-tables", "linear-functions"]
        }
      ],
      "sections": [
        {
          "id": "rw",
          "name": "Reading and Writing",
          "subjects": ["reading", "writing"],
          "domains": [
            {
              "id": "craft",
              "name": "Craft and Structure",
              "topics": [
                { "id": "vocabulary", "subject": "reading", "name": "Vocabulary in Context", "icon": "📖", "tip": "📖 Cover the answer choices first. Predict a word that fits the blank yourself, then pick the option closest to your prediction.", "difficulty": "medium" },
                { "id": "word-choice", "subject": "writing", "name": "Word Choice", "icon": "💎", "tip": "💎 Pick the shortest correct option. Concise, precise wording is usually the right answer.", "difficulty": "medium" },
                { "id": "purpose", "subject": "reading", "name": "Author's Purpose", "icon": "🎬", "tip": "🎬 Ask why the author included this part. Look at its job (introduce, contrast, conclude) — not its content.", "difficulty": "hard" },
                { "id": "tone", "subject": "reading", "name": "Tone & Mood", "icon": "🎭", "tip": "🎭 Circle emotionally loaded adjectives and verbs. The author's word choice reveals the mood.", "difficulty": "medium" },
                { "id": "cross-text", "subject": "reading", "name": "Cross-Text Connections", "icon": "🔗", "tip": "🔗 Pin down each author's position in a few words first. Then ask: does Text 2 agree, disagree, or agree only in part?", "difficulty": "hard" }
              ]
            },
            {
              "id": "info",
              "name": "Information and Ideas",
              "topics": [
                { "id": "main-idea", "subject": "reading", "name": "Main Idea", "icon": "🎯", "tip": "🎯 The main idea is usually signaled in the first sentence or the last sentence of a passage. Skim the middle only to confirm.", "difficulty": "medium" },
                { "id": "detail", "subject": "reading", "name": "Supporting Details", "icon": "🔍", "tip": "🔍 Find the exact sentence the question references. If a choice isn't directly stated in that spot, cross it out.", "difficulty": "easy" },
                { "id": "evidence-text", "subject": "reading", "name": "Command of Evidence: Textual", "icon": "🧾", "tip": "🧾 Restate the claim as \"more X goes with more Y\". The supporting finding links the same X and Y in that direction; a weakening one reverses it.", "difficulty": "medium" },
                { "id": "evidence-data", "subject": "reading", "name": "Command of Evidence: Quantitative", "icon": "📉", "tip": "📉 Check every choice against the numbers first, then keep only the true one that speaks to the exact claim in the text.", "difficulty": "medium" },
                { "id": "inference", "subject": "reading", "name": "Inference", "icon": "🧠", "tip": "🧠 Never pick a choice that isn't backed by the passage. \"Could be true\" is not the same as \"the passage suggests.\"", "difficulty": "hard" }
              ]
            },
            {
              "id": "conventions",
              "name": "Standard English Conventions",
              "topics": [
                { "id": "grammar", "subject": "writing", "name": "Grammar & Usage", "icon": "👂", "tip": "👂 Read the sentence in your head. Wrong answers usually sound awkward or have subject–verb mismatches.", "difficulty": "medium" },
                { "id": "punctuation", "subject": "writing", "name": "Punctuation", "icon": "✂️", "tip": "✂️ Test whether each side of a semicolon can stand alone as a sentence. If not, use a comma or restructure.", "difficulty": "medium" },
                { "id": "structure", "subject": "writing", "name": "Sentence Structure", "icon": "🧱", "tip": "🧱 Watch for parallelism — verbs, phrases, and clauses in a list should match form. Check that modifiers attach to the right noun.", "difficulty": "hard" }
              ]
            },
            {
              "id": "expression",
              "name": "Expression of Ideas",
              "topics": [
                { "id": "transitions", "subject": "writing", "name": "Transitions", "icon": "🔀", "tip": "🔀 Name the relationship between the two sentences first (contrast, cause, example, sequence), then pick the transition that signals it.", "difficulty": "medium" },
                { "id": "synthesis", "subject": "writing", "name": "Rhetorical Synthesis", "icon": "🗒️", "tip": "🗒️ Read the goal in the question before the notes. Pick the choice that does exactly that job, even if other choices are also true.", "difficulty": "medium" },
                { "id": "style", "subject": "writing", "name": "Style & Concision", "icon": "🪶", "tip": "✂️ Cut redundancy: \"two twins\", \"return back\", \"end result\" all repeat themselves. Shorter is usually right.", "difficulty": "medium" }
              ]
            }
          ]
        },
        {
          "id": "math",
          "name": "Math",
          "subjects": ["math"],
          "domains": [
            {
              "id": "algebra",
              "name": "Algebra",
              "topics": [
                { "id": "linear-equations", "subject": "math", "name": "Linear Equations", "icon": "⚡", "tip": "⚡ Work backwards through the order of operations. Move constants first (+/−), then coefficients (×/÷). Plug the answer back in to check.", "difficulty": "medium" },
                { "id": "systems", "subject": "math", "name": "Systems of Equations", "icon": "🤝", "tip": "🤝 If one variable has coefficient 1, use substitution. Otherwise, elimination: add or subtract equations to cancel a variable.", "difficulty": "hard" },
                { "id": "line-graphs", "subject": "math", "name": "Graphs of Lines", "icon": "📏", "tip": "📏 Read two points where the line crosses grid corners exactly. Slope = rise ÷ run; the y-intercept is where x = 0.", "difficulty": "medium" },
                { "id": "linear-functions", "subject": "math", "name": "Linear Functions", "icon": "📈", "tip": "📈 A linear function changes by the same amount for every step in x: f(x) = mx + b, where m is the rate and b is the value at x = 0.", "difficulty": "medium" }
              ]
            },
            {
              "id": "advanced",
              "name": "Advanced Math",
              "topics": [
                { "id": "functions", "subject": "math", "name": "Functions", "icon": "🔁", "tip": "🔁 f(g(x)) means: apply g first, then apply f to the result. Always evaluate the innermost function first.", "difficulty": "medium" },
                { "id": "algebra", "subject": "math", "name": "Algebraic Expressions", "icon": "➕", "tip": "➕ Combine like terms only when both the variable and exponent match. When multiplying powers of the same base, ADD exponents.", "difficulty": "medium" },
                { "id": "quadratics", "subject": "math", "name": "Quadratics", "icon": "📈", "tip": "📈 Vertex of ax² + bx + c is at x = −b/(2a). For integer answers, factor first — test questions are usually written to factor nicely.", "difficulty": "hard" },
                { "id": "exponents", "subject": "math", "name": "Exponents & Powers", "icon": "🔢", "tip": "🔢 Memorize small powers: 2⁵=32, 2¹⁰=1024, 3⁴=81, 5³=125. Same base? Multiplying adds exponents, dividing subtracts.", "difficulty": "easy" },
                { "id": "parabola-graphs", "subject": "math", "name": "Graphs of Parabolas", "icon": "🌙", "tip": "🌙 Find the vertex and which way the parabola opens first: y = a(x − h)² + k has its vertex at (h, k) and opens up when a > 0.", "difficulty": "hard" }
              ]
            },
            {
              "id": "psda",
              "name": "Problem-Solving and Data Analysis",
              "topics": [
                { "id": "percentages", "subject": "math", "name": "Percentages & Rates", "icon": "💯", "tip": "💯 Convert percent → decimal (÷100). \"Of\" means multiply. Chained percent changes MULTIPLY, they don't add — 40% up then 20% down ≠ 20% up.", "difficulty": "medium" },
                { "id": "ratios", "subject": "math", "name": "Ratios & Rates", "icon": "⚖️", "tip": "⚖️ Turn a ratio into \"parts.\" 3:5 = 3 parts + 5 parts = 8 total. Each part = total ÷ 8. Then multiply out.", "difficulty": "medium" },
                { "id": "statistics", "subject": "math", "name": "Data & Statistics", "icon": "📊", "tip": "📊 Mean = sum ÷ count. Median = middle value once sorted. Mode = most frequent. Don't mix them up.", "difficulty": "easy" },
                { "id": "probability", "subject": "math", "name": "Probability", "icon": "🎲", "tip": "🎲 Probability = favorable outcomes ÷ total outcomes, when every outcome is equally likely.", "difficulty": "medium" },
                { "id": "scatterplots", "subject": "math", "name": "Scatterplots & Best Fit", "icon": "📍", "tip": "⚬ Predictions come from the line of best fit, not from the nearest dot.", "difficulty": "medium" },
                { "id": "data-displays", "subject": "math", "name": "Bar Graphs & Histograms", "icon": "📶", "tip": "📶 Read each bar's height from the gridlines. For a histogram, the bar heights are counts: add them to get the total.", "difficulty": "easy" },
                { "id": "two-way-tables", "subject": "math", "name": "Two-Way Tables", "icon": "🔲", "tip": "🔲 Find the group the person is chosen from first. Its total is the denominator.", "difficulty": "medium" }
              ]
            },
            {
              "id": "geometry",
              "name": "Geometry and Trigonometry",
              "topics": [
                { "id": "geometry", "subject": "math", "name": "Geometry", "icon": "📐", "tip": "📐 Draw a sketch even if one isn't shown. Label everything you know. Watch for Pythagorean triples (3-4-5, 5-12-13) and special triangles.", "difficulty": "medium" },
                { "id": "geo-figures", "subject": "math", "name": "Geometry Figures", "icon": "🔺", "tip": "🔺 Mark every given value on the figure. Angles on a straight line add to 180°, angles in a triangle add to 180°.", "difficulty": "medium" }
              ]
            },
            {
              "id": "foundations",
              "name": "Foundations (warm-up, not scored)",
              "unscored": true,
              "topics": [
                { "id": "arithmetic", "subject": "math", "name": "Arithmetic", "icon": "🧮", "tip": "🧮 PEMDAS: Parentheses, Exponents, × ÷ (left→right), + − (left→right).", "difficulty": "easy" },
                { "id": "numbers", "subject": "math", "name": "Number Sense", "icon": "🔑", "tip": "🔑 For GCF, prime-factorize both numbers and take the common factors. For LCM, take every prime at its highest power.", "difficulty": "easy" }
              ]
            }
          ]
        }
      ]
    },
    "practice": {
      "setLengths": [5, 10, 20],
      "defaultLength": 10,
      "difficulties": ["auto", "mixed", "easy", "medium", "hard"],
      "qtypeShare": { "numeric": 0.25 },
      "mixed": { "id": "mixed", "name": "Mixed" }
    },
    "levels": {
      "ladder": ["easy", "medium", "medium-hard", "hard"],
      "default": "medium"
    },
    "dashboard": {
      "series": [
        { "key": "rw", "color": "s1", "classKey": "rw", "weight": 0.5, "oldKeys": ["rw", "reading", "writing"] },
        { "key": "math", "color": "s2", "classKey": "math", "weight": 0.5, "oldKeys": ["math"] }
      ],
      "chartScale": "variant",
      "thresholds": [],
      "estimateCard": { "total": "sum", "showBand": false },
      "locale": "en-US"
    },
    "keys": { "prefix": "sat-prep-" }
  };
  // END pack.json

  const HOOKS = {
    // script.js's topic maps were written over several releases, so their key
    // order isn't the syllabus order: names and icons list reading, writing,
    // the three newer reading topics, then math; tips and fallback difficulties
    // list the first 13 math topics before those reading topics. Kept so that
    // anything walking these maps sees them exactly as before.
    topicKeyOrder: (() => {
      const r1 = ["main-idea", "vocabulary", "detail", "inference", "purpose", "tone"];
      const w = ["grammar", "punctuation", "word-choice", "structure", "style", "transitions", "synthesis"];
      const r2 = ["cross-text", "evidence-text", "evidence-data"];
      const m1 = ["linear-equations", "geometry", "percentages", "functions", "ratios", "algebra",
        "statistics", "exponents", "arithmetic", "numbers", "systems", "quadratics", "probability"];
      const m2 = ["geo-figures", "line-graphs", "parabola-graphs", "scatterplots", "data-displays", "two-way-tables", "linear-functions"];
      const names = [...r1, ...w, ...r2, ...m1, ...m2];
      const tips = [...r1, ...w, ...m1, ...r2, ...m2];
      return { name: names, icon: names, tip: tips, difficulty: tips };
    })(),
    // The score series an answer counts towards (platform E1.6): SAT has always
    // put every non-math answer (reading, writing) in Reading and Writing.
    scoreGroupOf: (topic, subject) => (subject === "math" ? "math" : "rw"),
    // The 4-module full practice test (sat-prep-tests, sat-prep-fulltest) is
    // SAT's: the dashboard draws its diamonds and the plan schedules it.
    legacyFullTests: true,
  };

  // BEGIN manifest.json (build-bank.js, tools/build-packs.js)
  const MANIFEST = {
    "format": 1,
    "pack": "sat",
    "dataFormat": 3,
    "release": 4,
    "dir": "data/v4/",
    "version": "ba9a08cd3d9c",
    "chunks": [
      {
        "id": "reading",
        "file": "reading.json",
        "idPrefix": "r",
        "topics": ["main-idea", "vocabulary", "detail", "inference", "purpose", "tone", "cross-text", "evidence-text", "evidence-data"],
        "count": 12071,
        "sha256": "c565dd2387f773cf07172a19bdc18837ba5a8365e9353c07fde9fde8c0d895a0"
      },
      {
        "id": "writing",
        "file": "writing.json",
        "idPrefix": "w",
        "topics": ["grammar", "punctuation", "word-choice", "structure", "style", "transitions", "synthesis"],
        "count": 10756,
        "sha256": "8d3fa043f963c074cd4f081a4348f73d0f51e88907290e55a472f64f91ba7af6"
      },
      {
        "id": "math",
        "file": "math.json",
        "idPrefix": "m",
        "topics": ["linear-equations", "geometry", "percentages", "functions", "ratios", "algebra", "statistics", "exponents", "arithmetic", "numbers", "systems", "quadratics", "probability", "geo-figures", "line-graphs", "parabola-graphs", "scatterplots", "data-displays", "two-way-tables", "linear-functions"],
        "count": 14924,
        "sha256": "4ac17f2732cf4d2afea05a79d56f1007618c067dc4a01a9ef198dc8105ebb5cf"
      }
    ]
  };
  // END manifest.json

  root.EXAM_PACKS.register(PACK, HOOKS);
  root.LOADER.register(MANIFEST);
})(typeof self !== "undefined" ? self : globalThis);
