/*
 * The GRE® General Test exam pack (platform E1.8): registers packs/gre/pack.json with
 * core/exam-packs.js. Written by tools/build-packs.js from its template; the
 * blocks between the BEGIN/END lines are copies it rewrites (never edit them by
 * hand): pack.json, the content manifest (MANIFEST), and NAMES, the chapter and topic names of the content
 * banks the syllabus uses (content/<bank>/syllabus.json). Hooks for anything
 * pack.json can't say go in HOOKS. The page loads this file only when this
 * exam's workspace opens (core/exam-router.js).
 */
(function (root) {
  "use strict";

  // BEGIN pack.json (tools/build-packs.js)
  const PACK = {
    "id": "gre",
    "version": "2026.11",
    "status": "hidden",
    "names": {
      "en": "GRE® General Test"
    },
    "description": { "en": "Verbal Reasoning and Quantitative Reasoning practice for the GRE® General Test." },
    "trademark": {
      "mark": "GRE®",
      "owner": "ETS",
      "notice": {
        "en": "GRE is a registered trademark of ETS. This product is not endorsed or approved by ETS."
      },
      "rules": "Use 'GRE®' on first prominent use; never reuse ETS questions, POWERPREP material or the ETS logo.",
      "source": "ops/platform-plan.md section 6; .claude/agents/xp-exam-pattern-analyst.md; ETS trademark line in ets-interpreting ('ETS, the ETS logo, GRE and E-RATER are registered trademarks of ETS')"
    },
    "languages": {
      "ui": [
        "en"
      ],
      "content": [
        "en"
      ],
      "bilingualToggle": false,
      "examLanguages": {
        "value": [
          "en"
        ],
        "source": "ets-bulletin",
        "verifiedOn": "2026-11-13"
      }
    },
    "audience": {
      "typicalAge": [
        20,
        35
      ],
      "minorsExpected": false,
      "countries": []
    },
    "facts": {
      "file": "packs/gre/facts.md",
      "verifiedOn": "2026-11-13",
      "sources": {
        "ets-structure": {
          "url": "https://www.ets.org/gre/test-takers/general-test/prepare/test-structure.html",
          "title": "GRE General Test Structure (ETS)",
          "date": "page current on 2026-11-13; format in effect from 2023-09-22"
        },
        "ets-bulletin": {
          "url": "https://www.ets.org/content/dam/ets-org/pdfs/gre/gre-info-bulletin.pdf",
          "title": "GRE Information Bulletin 2026-27 (policies 2026-07-01 to 2027-06-30)",
          "date": "2026-07-01"
        },
        "ets-verbal": {
          "url": "https://www.ets.org/gre/test-takers/general-test/prepare/content/verbal-reasoning.html",
          "title": "GRE General Test Verbal Reasoning Overview (ETS)",
          "date": "page current on 2026-11-13"
        },
        "ets-quant": {
          "url": "https://www.ets.org/gre/test-takers/general-test/prepare/content/quantitative-reasoning.html",
          "title": "GRE General Test Quantitative Reasoning Overview (ETS)",
          "date": "page current on 2026-11-13"
        },
        "ets-calc": {
          "url": "https://www.ets.org/content/dam/ets-org/pdfs/gre/on-screen-calculator-guidelines.pdf",
          "title": "GRE Guidelines to Using the On-screen Calculator (ETS)",
          "date": "undated PDF, fetched 2026-11-13"
        },
        "ets-scoring": {
          "url": "https://www.ets.org/gre/score-users/about/general-test/scoring.html",
          "title": "GRE General Test Scoring & Reporting (ETS)",
          "date": "page current on 2026-11-13"
        },
        "ets-understand": {
          "url": "https://www.ets.org/gre/test-takers/general-test/scores/understand-scores.html",
          "title": "Understanding GRE General Test Scores (ETS)",
          "date": "page current on 2026-11-13"
        },
        "ets-interpreting": {
          "url": "https://www.ets.org/content/dam/ets-india/pdfs/gre/interpreting-gre-scores.pdf",
          "title": "Interpreting Your GRE Scores: 2026-27 (ETS)",
          "date": "2026"
        },
        "ets-scores-page": {
          "url": "https://www.ets.org/gre/test-takers/general-test/scores.html",
          "title": "GRE General Test Scores (ETS): scores available 8-10 days after the test",
          "date": "page current on 2026-11-13"
        }
      }
    },
    "onboarding": {
      "stage": {
        "options": [
          "undergrad",
          "graduate",
          "working"
        ],
        "levelPrior": {
          "undergrad": "medium",
          "graduate": "medium",
          "working": "medium"
        }
      },
      "examDate": true,
      "target": {
        "kind": "scaled",
        "perSection": true,
        "min": 130,
        "max": 170,
        "step": 1
      }
    },
    "syllabus": [
      {
        "subject": "verbal",
        "bank": "gre-v",
        "paper": "verbal",
        "name": {
          "en": "Verbal Reasoning"
        },
        "chapters": [
          {
            "id": "gre-v.rc",
            "weight": 0.5,
            "estimated": false,
            "method": "gre-v-ets-half",
            "topics": [
              {
                "id": "gre-v.rc.main-idea"
              },
              {
                "id": "gre-v.rc.detail"
              },
              {
                "id": "gre-v.rc.inference"
              },
              {
                "id": "gre-v.rc.word-meaning"
              },
              {
                "id": "gre-v.rc.structure"
              },
              {
                "id": "gre-v.rc.author-perspective"
              },
              {
                "id": "gre-v.rc.argument-evaluation"
              },
              {
                "id": "gre-v.rc.alternative-explanations"
              },
              {
                "id": "gre-v.rc.application"
              }
            ]
          },
          {
            "id": "gre-v.tc",
            "weight": 0.25,
            "estimated": true,
            "method": "gre-v-ets-half",
            "topics": [
              {
                "id": "gre-v.tc.one-blank"
              },
              {
                "id": "gre-v.tc.two-blank"
              },
              {
                "id": "gre-v.tc.three-blank"
              },
              {
                "id": "gre-v.tc.multi-sentence"
              }
            ]
          },
          {
            "id": "gre-v.se",
            "weight": 0.25,
            "estimated": true,
            "method": "gre-v-ets-half",
            "topics": [
              {
                "id": "gre-v.se.sentence-logic"
              },
              {
                "id": "gre-v.se.equivalent-meaning"
              }
            ]
          }
        ]
      },
      {
        "subject": "quant",
        "bank": "gre-q",
        "paper": "quant",
        "name": {
          "en": "Quantitative Reasoning"
        },
        "chapters": [
          {
            "id": "gre-q.arithmetic",
            "weight": 0.25,
            "estimated": true,
            "method": "gre-q-even",
            "topics": [
              {
                "id": "gre-q.arithmetic.integers"
              },
              {
                "id": "gre-q.arithmetic.operations"
              },
              {
                "id": "gre-q.arithmetic.estimation"
              },
              {
                "id": "gre-q.arithmetic.percent"
              },
              {
                "id": "gre-q.arithmetic.ratio-rate"
              },
              {
                "id": "gre-q.arithmetic.absolute-value"
              },
              {
                "id": "gre-q.arithmetic.decimals"
              },
              {
                "id": "gre-q.arithmetic.sequences"
              }
            ]
          },
          {
            "id": "gre-q.algebra",
            "weight": 0.25,
            "estimated": true,
            "method": "gre-q-even",
            "topics": [
              {
                "id": "gre-q.algebra.exponents"
              },
              {
                "id": "gre-q.algebra.expressions"
              },
              {
                "id": "gre-q.algebra.functions"
              },
              {
                "id": "gre-q.algebra.linear-quadratic"
              },
              {
                "id": "gre-q.algebra.simultaneous"
              },
              {
                "id": "gre-q.algebra.word-problems"
              },
              {
                "id": "gre-q.algebra.coordinate-geometry"
              }
            ]
          },
          {
            "id": "gre-q.geometry",
            "weight": 0.25,
            "estimated": true,
            "method": "gre-q-even",
            "topics": [
              {
                "id": "gre-q.geometry.lines-angles"
              },
              {
                "id": "gre-q.geometry.circles"
              },
              {
                "id": "gre-q.geometry.triangles"
              },
              {
                "id": "gre-q.geometry.quadrilaterals-polygons"
              },
              {
                "id": "gre-q.geometry.congruence-similarity"
              },
              {
                "id": "gre-q.geometry.solids"
              },
              {
                "id": "gre-q.geometry.area-perimeter-volume"
              }
            ]
          },
          {
            "id": "gre-q.data-analysis",
            "weight": 0.25,
            "estimated": true,
            "method": "gre-q-even",
            "topics": [
              {
                "id": "gre-q.data-analysis.descriptive-stats"
              },
              {
                "id": "gre-q.data-analysis.data-displays"
              },
              {
                "id": "gre-q.data-analysis.probability"
              },
              {
                "id": "gre-q.data-analysis.distributions"
              },
              {
                "id": "gre-q.data-analysis.counting"
              }
            ]
          }
        ]
      }
    ],
    "variants": [
      {
        "id": "2023-shorter",
        "name": "GRE General Test (from 22 Sep 2023)",
        "default": true,
        "effectiveFrom": {
          "value": "2023-09-22",
          "source": "ets-structure",
          "verifiedOn": "2026-11-13"
        }
      }
    ],
    "paper": {
      "mode": "cbt",
      "delivery": {
        "value": [
          "test-center",
          "at-home"
        ],
        "source": "ets-bulletin",
        "verifiedOn": "2026-11-13"
      },
      "totalMinutes": {
        "value": 118,
        "source": "ets-structure",
        "verifiedOn": "2026-11-13",
        "note": "'about 1 hour and 58 minutes'; bulletin: 'Total testing time is 1 hour and 58 minutes'"
      },
      "breaks": {
        "value": [],
        "source": "ets-structure",
        "verifiedOn": "2026-11-13",
        "note": "No break is listed for the current format (the pre-2023 format had a 10-minute break after section 3)."
      },
      "order": {
        "value": {
          "first": "awa",
          "then": "verbal and quant sections in any order"
        },
        "source": "ets-structure",
        "verifiedOn": "2026-11-13",
        "note": "'The Analytical Writing section will always be first. The Verbal Reasoning and Quantitative Reasoning sections may appear in any order after the Analytical Writing section.'"
      },
      "navigation": {
        "value": {
          "withinSection": "free: skip, mark, review, change answers",
          "acrossSections": "none"
        },
        "source": "ets-structure",
        "verifiedOn": "2026-11-13"
      },
      "sections": [
        {
          "id": "awa",
          "subject": "awa",
          "name": "Analytical Writing",
          "count": 1,
          "minutes": 30,
          "qtype": [
            "written"
          ],
          "task": "Analyze an Issue",
          "marking": "gre-awa",
          "source": "ets-structure",
          "verifiedOn": "2026-11-13"
        },
        {
          "id": "v1",
          "subject": "verbal",
          "name": "Verbal Reasoning, section 1",
          "count": 12,
          "minutes": 18,
          "qtype": [
            "mcq-single",
            "mcq-multi",
            "select-sentence",
            "multi-blank",
            "select-two",
            "set"
          ],
          "difficulty": "average",
          "attemptRule": {
            "compulsory": 12
          },
          "marking": "gre-raw",
          "source": "ets-structure",
          "verifiedOn": "2026-11-13"
        },
        {
          "id": "v2",
          "subject": "verbal",
          "name": "Verbal Reasoning, section 2",
          "count": 15,
          "minutes": 23,
          "qtype": [
            "mcq-single",
            "mcq-multi",
            "select-sentence",
            "multi-blank",
            "select-two",
            "set"
          ],
          "difficulty": "routed",
          "routedFrom": "v1",
          "attemptRule": {
            "compulsory": 15
          },
          "marking": "gre-raw",
          "source": "ets-structure",
          "verifiedOn": "2026-11-13"
        },
        {
          "id": "q1",
          "subject": "quant",
          "name": "Quantitative Reasoning, section 1",
          "count": 12,
          "minutes": 21,
          "qtype": [
            "quant-comparison",
            "mcq-single",
            "mcq-multi",
            "numeric",
            "set"
          ],
          "difficulty": "average",
          "attemptRule": {
            "compulsory": 12
          },
          "marking": "gre-raw",
          "source": "ets-structure",
          "verifiedOn": "2026-11-13"
        },
        {
          "id": "q2",
          "subject": "quant",
          "name": "Quantitative Reasoning, section 2",
          "count": 15,
          "minutes": 26,
          "qtype": [
            "quant-comparison",
            "mcq-single",
            "mcq-multi",
            "numeric",
            "set"
          ],
          "difficulty": "routed",
          "routedFrom": "q1",
          "attemptRule": {
            "compulsory": 15
          },
          "marking": "gre-raw",
          "source": "ets-structure",
          "verifiedOn": "2026-11-13"
        }
      ],
      "adaptivity": {
        "kind": "section",
        "rule": "The first section of each measure is of average difficulty; the second section's difficulty depends on overall performance on the first. Scoring counts correct answers across both sections and the sections' difficulty.",
        "routes": {
          "v2": "v1",
          "q2": "q1"
        },
        "source": "ets-structure",
        "verifiedOn": "2026-11-13"
      },
      "tools": {
        "calculator": "basic",
        "calculatorRules": {
          "value": {
            "sections": [
              "q1",
              "q2"
            ],
            "orderOfOperations": true,
            "memory": [
              "MR",
              "MC",
              "M+"
            ],
            "transferDisplay": "numeric entry with a single answer box",
            "maxDigits": 8,
            "personalCalculator": false
          },
          "source": "ets-calc",
          "verifiedOn": "2026-11-13",
          "note": "Bulletin: on-screen calculator for the General Test; personal calculators not permitted."
        },
        "referenceSheet": false,
        "periodicTable": false,
        "scratch": {
          "value": "test centre: scratch paper; at home: whiteboard with erasable marker or one sheet of paper in a transparent sheet protector",
          "source": "ets-bulletin",
          "verifiedOn": "2026-11-13"
        }
      },
      "qtypeRules": {
        "mcq-single": {
          "value": {
            "options": 5,
            "credit": "1 correct"
          },
          "source": "ets-verbal",
          "verifiedOn": "2026-11-13",
          "note": "Verbal RC and Quant 'select one answer choice' both use five choices (ets-quant)."
        },
        "mcq-multi": {
          "value": {
            "verbal": {
              "options": 3,
              "correct": [
                1,
                3
              ]
            },
            "quant": {
              "options": "list; may or may not specify how many to select"
            },
            "partialCredit": false
          },
          "source": "ets-verbal",
          "verifiedOn": "2026-11-13",
          "note": "Quant rule from ets-quant. ETS states 'no credit for partially correct answers' for verbal select-one-or-more; for quant the page says select all and only the correct choices."
        },
        "select-sentence": {
          "value": {
            "select": "one sentence in the passage (or specified paragraphs)",
            "paperEquivalent": "multiple choice"
          },
          "source": "ets-verbal",
          "verifiedOn": "2026-11-13",
          "note": "Not in core/qtypes or tools/content-schema.js; see facts.md schema proposal."
        },
        "multi-blank": {
          "value": {
            "sentences": [
              1,
              5
            ],
            "blanks": [
              1,
              3
            ],
            "optionsPerBlank": {
              "1": 5,
              "2": 3,
              "3": 3
            },
            "partialCredit": false
          },
          "source": "ets-verbal",
          "verifiedOn": "2026-11-13"
        },
        "select-two": {
          "value": {
            "options": 6,
            "select": 2,
            "partialCredit": false
          },
          "source": "ets-verbal",
          "verifiedOn": "2026-11-13"
        },
        "quant-comparison": {
          "value": {
            "options": [
              "Quantity A is greater.",
              "Quantity B is greater.",
              "The two quantities are equal.",
              "The relationship cannot be determined from the information given."
            ]
          },
          "source": "ets-quant",
          "verifiedOn": "2026-11-13"
        },
        "numeric": {
          "value": {
            "forms": [
              "integer or decimal in one box",
              "fraction in two boxes (numerator, denominator)"
            ],
            "rounding": "round as the question instructs"
          },
          "source": "ets-quant",
          "verifiedOn": "2026-11-13",
          "note": "Whether equivalent unreduced fractions are accepted is not stated on the pages read; see facts.md open questions."
        },
        "set": {
          "value": {
            "verbal": "reading passage with 1-6 questions",
            "quant": "Data Interpretation set: questions share one table/graph/data display"
          },
          "source": "ets-verbal",
          "verifiedOn": "2026-11-13"
        }
      }
    },
    "marking": {
      "gre-raw": {
        "correct": 1,
        "wrong": 0,
        "blank": 0,
        "partial": null,
        "note": "Raw score = number answered correctly; all questions within a section contribute equally (ets-understand). No penalty for wrong answers follows from 'raw score is the number of questions you answered correctly'.",
        "source": "ets-understand",
        "verifiedOn": "2026-11-13"
      },
      "gre-awa": {
        "rubric": "6-point holistic, human reader plus e-rater",
        "source": "ets-understand",
        "verifiedOn": "2026-11-13"
      }
    },
    "scoring": {
      "model": "irt-scaled",
      "scales": [
        {
          "id": "verbal",
          "min": 130,
          "max": 170,
          "step": 1
        },
        {
          "id": "quant",
          "min": 130,
          "max": 170,
          "step": 1
        },
        {
          "id": "awa",
          "min": 0,
          "max": 6,
          "step": 0.5
        }
      ],
      "noScore": "NS if no question answered in a measure",
      "equating": "raw score converted to scaled score by equating, accounting for edition and second-section difficulty",
      "bands": {
        "kind": "percentile",
        "table": null,
        "label": "estimate",
        "note": "ETS publishes percentile ranks in 'GRE General Test Interpretive Data' (not yet captured). Test-taker means 2022-07-01..2025-06-30: V 151.39 (SD 8.43), Q 157.62 (SD 9.90), AWA 3.46 (SD 0.85) (ets-interpreting)."
      },
      "qualifying": null,
      "source": "ets-scoring",
      "verifiedOn": "2026-11-13"
    },
    "practice": {
      "setLengths": [
        5,
        10,
        20
      ],
      "defaultLength": 10,
      "difficulties": [
        "auto",
        "mixed",
        "easy",
        "medium",
        "hard"
      ],
      "qtypeShare": {
        "numeric": 0.15
      },
      "qtypeShareEstimated": true
    },
    "levels": {
      "ladder": [
        "easy",
        "medium",
        "medium-hard",
        "hard"
      ],
      "default": "medium"
    },
    "irt": {
      "cByQtype": {
        "mcq-single": 0.2,
        "quant-comparison": 0.25,
        "mcq-multi": "auto",
        "multi-blank": "auto",
        "select-two": 0.067,
        "numeric": 0,
        "select-sentence": "auto"
      },
      "note": "Guessing floors are 1/options for single-answer types and 1/15 for select-two (C(6,2)); 'auto' for types whose floor depends on the item. To be set by the psychometrician."
    },
    "dashboard": {
      "series": [
        {
          "key": "verbal",
          "color": "s1"
        },
        {
          "key": "quant",
          "color": "s2"
        }
      ],
      "chartScale": {
        "min": 130,
        "max": 170,
        "unit": "scaled"
      },
      "estimateCard": {
        "total": "none",
        "showBand": true
      }
    },
    "keys": {
      "prefix": "xp.gre."
    },
    "retake": {
      "value": {
        "minDaysBetween": 21,
        "maxPerRolling12Months": 5
      },
      "source": "ets-bulletin",
      "verifiedOn": "2026-11-13"
    },
    "scoreValidityYears": {
      "value": 5,
      "source": "ets-bulletin",
      "verifiedOn": "2026-11-13"
    },
    "scoreReleaseDays": {
      "value": [
        8,
        10
      ],
      "source": "ets-scores-page",
      "verifiedOn": "2026-11-13"
    }
  };
  // END pack.json

  // BEGIN names (tools/build-packs.js)
  const NAMES = {
    "chapters": {
      "gre-v.rc": {"name":"Reading Comprehension","topics":[["gre-v.rc.main-idea","Main idea and summary"],["gre-v.rc.detail","Explicit detail; major vs minor points"],["gre-v.rc.inference","Inference and conclusions from the text"],["gre-v.rc.word-meaning","Meaning of words and sentences in context"],["gre-v.rc.structure","Structure: how the parts of a text relate"],["gre-v.rc.author-perspective","Author's assumptions, perspective and tone"],["gre-v.rc.argument-evaluation","Strengths and weaknesses of a position; evidence that supports or weakens"],["gre-v.rc.alternative-explanations","Developing and considering alternative explanations"],["gre-v.rc.application","Reasoning from incomplete data; applying the passage"]]},
      "gre-v.tc": {"name":"Text Completion","topics":[["gre-v.tc.one-blank","One blank (five choices)"],["gre-v.tc.two-blank","Two blanks (three choices each)"],["gre-v.tc.three-blank","Three blanks (three choices each)"],["gre-v.tc.multi-sentence","Passages of two to five sentences"]]},
      "gre-v.se": {"name":"Sentence Equivalence","topics":[["gre-v.se.sentence-logic","Completing the sentence's logic"],["gre-v.se.equivalent-meaning","Two choices giving sentences alike in meaning"]]},
      "gre-q.arithmetic": {"name":"Arithmetic","topics":[["gre-q.arithmetic.integers","Integer properties: divisibility, factorisation, primes, remainders, odd and even"],["gre-q.arithmetic.operations","Arithmetic operations, exponents and roots"],["gre-q.arithmetic.estimation","Estimation"],["gre-q.arithmetic.percent","Percent"],["gre-q.arithmetic.ratio-rate","Ratio and rate"],["gre-q.arithmetic.absolute-value","Absolute value and the number line"],["gre-q.arithmetic.decimals","Decimal representation"],["gre-q.arithmetic.sequences","Sequences of numbers"]]},
      "gre-q.algebra": {"name":"Algebra","topics":[["gre-q.algebra.exponents","Operations with exponents"],["gre-q.algebra.expressions","Factoring and simplifying algebraic expressions"],["gre-q.algebra.functions","Relations, functions, equations and inequalities"],["gre-q.algebra.linear-quadratic","Linear and quadratic equations and inequalities"],["gre-q.algebra.simultaneous","Simultaneous equations and inequalities"],["gre-q.algebra.word-problems","Setting up equations for word problems"],["gre-q.algebra.coordinate-geometry","Coordinate geometry: graphs, intercepts, slopes"]]},
      "gre-q.geometry": {"name":"Geometry","topics":[["gre-q.geometry.lines-angles","Parallel and perpendicular lines; angle measure in degrees"],["gre-q.geometry.circles","Circles"],["gre-q.geometry.triangles","Triangles incl. isosceles, equilateral, 30-60-90; Pythagorean theorem"],["gre-q.geometry.quadrilaterals-polygons","Quadrilaterals and other polygons"],["gre-q.geometry.congruence-similarity","Congruent and similar figures"],["gre-q.geometry.solids","Three-dimensional figures"],["gre-q.geometry.area-perimeter-volume","Area, perimeter and volume"]]},
      "gre-q.data-analysis": {"name":"Data Analysis","topics":[["gre-q.data-analysis.descriptive-stats","Mean, median, mode, range, standard deviation, quartiles, IQR, percentiles"],["gre-q.data-analysis.data-displays","Tables and graphs: line, bar, circle, boxplot, scatterplot, frequency distributions"],["gre-q.data-analysis.probability","Elementary, compound, independent and conditional probability"],["gre-q.data-analysis.distributions","Random variables and probability distributions incl. normal"],["gre-q.data-analysis.counting","Counting: combinations, permutations, Venn diagrams"]]}
    }
  };
  // END names

  // BEGIN manifest.json (tools/build-content.js, tools/build-packs.js)
  const MANIFEST = {
    "format": 1,
    "pack": "gre",
    "dataFormat": 4,
    "release": 1,
    "dir": "content-dist/",
    "version": "b53002f83b40",
    "generator": "tools/build-content.js",
    "banks": {
      "gre-q": {
        "idPrefix": "gre-q:",
        "ids": {
          "file": "gre-q/ids.ead2cd884095.json",
          "bytes": 1063,
          "sha256": "ead2cd8840950709e7d7e75e2bbeacf71fa2a28fb2ab11b3b8605bde705e372f"
        }
      },
      "gre-v": {
        "idPrefix": "gre-v:",
        "ids": {
          "file": "gre-v/ids.7d024b3313f8.json",
          "bytes": 818,
          "sha256": "7d024b3313f813e23558d23b6f8f5fc40a4b35e9646ec78d26dbc48fe1b1a6ca"
        }
      }
    },
    "chunks": [
      {
        "id": "gre-q.arithmetic",
        "bank": "gre-q",
        "idPrefix": "gre-q:",
        "file": "gre-q/arithmetic.680b8b03dd47.en.json",
        "topics": [
          "gre-q.arithmetic.integers",
          "gre-q.arithmetic.operations",
          "gre-q.arithmetic.estimation",
          "gre-q.arithmetic.percent",
          "gre-q.arithmetic.ratio-rate",
          "gre-q.arithmetic.absolute-value",
          "gre-q.arithmetic.decimals",
          "gre-q.arithmetic.sequences"
        ],
        "count": 37,
        "bytes": 28079,
        "sha256": "680b8b03dd479f32a2f7c0db547fe59261b55c50983ba156104617e9206665b2"
      },
      {
        "id": "gre-q.algebra",
        "bank": "gre-q",
        "idPrefix": "gre-q:",
        "file": "gre-q/algebra.3597c3bb8d21.en.json",
        "topics": [
          "gre-q.algebra.exponents",
          "gre-q.algebra.expressions",
          "gre-q.algebra.functions",
          "gre-q.algebra.linear-quadratic",
          "gre-q.algebra.simultaneous",
          "gre-q.algebra.word-problems",
          "gre-q.algebra.coordinate-geometry"
        ],
        "count": 30,
        "bytes": 18445,
        "sha256": "3597c3bb8d217342b8a19dee28320d3e10f3bf21d5ef1cb74b69914228e27a70"
      },
      {
        "id": "gre-q.data-analysis",
        "bank": "gre-q",
        "idPrefix": "gre-q:",
        "file": "gre-q/data-analysis.f65c3b947ce1.en.json",
        "topics": [
          "gre-q.data-analysis.descriptive-stats",
          "gre-q.data-analysis.data-displays",
          "gre-q.data-analysis.probability",
          "gre-q.data-analysis.distributions",
          "gre-q.data-analysis.counting"
        ],
        "count": 4,
        "bytes": 3756,
        "sha256": "f65c3b947ce1678555dc0af6847a75156e3a34e99de2e4891fad3566784c7ad9"
      },
      {
        "id": "gre-v.rc",
        "bank": "gre-v",
        "idPrefix": "gre-v:",
        "file": "gre-v/rc.feb2b133985e.en.json",
        "topics": [
          "gre-v.rc.main-idea",
          "gre-v.rc.detail",
          "gre-v.rc.inference",
          "gre-v.rc.word-meaning",
          "gre-v.rc.structure",
          "gre-v.rc.author-perspective",
          "gre-v.rc.argument-evaluation",
          "gre-v.rc.alternative-explanations",
          "gre-v.rc.application"
        ],
        "count": 14,
        "bytes": 20910,
        "sha256": "feb2b133985edac694f7c5d0f2ba14b4297b51e0e5662abd78e3116d9dc2b867"
      },
      {
        "id": "gre-v.tc",
        "bank": "gre-v",
        "idPrefix": "gre-v:",
        "file": "gre-v/tc.628c4993bc62.en.json",
        "topics": [
          "gre-v.tc.one-blank",
          "gre-v.tc.two-blank",
          "gre-v.tc.three-blank",
          "gre-v.tc.multi-sentence"
        ],
        "count": 22,
        "bytes": 23568,
        "sha256": "628c4993bc62ccf9773a89267070a7d5a0acb6f35b8be6672a6bae086e9e20cc"
      },
      {
        "id": "gre-v.se",
        "bank": "gre-v",
        "idPrefix": "gre-v:",
        "file": "gre-v/se.e80e4d384e4a.en.json",
        "topics": [
          "gre-v.se.sentence-logic",
          "gre-v.se.equivalent-meaning"
        ],
        "count": 18,
        "bytes": 20590,
        "sha256": "e80e4d384e4ac6da415b3bd02f354f6a451cbf836122809e93ff84e174a3ab28"
      }
    ],
    "counts": {
      "gre-q.algebra.coordinate-geometry": {
        "easy": {
          "mcq-single": 1
        },
        "medium": {
          "numeric": 1,
          "quant-comparison": 1
        },
        "medium-hard": {
          "mcq-multi": 1
        }
      },
      "gre-q.algebra.exponents": {
        "hard": {
          "numeric": 1
        },
        "medium": {
          "quant-comparison": 2
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "gre-q.algebra.expressions": {
        "easy": {
          "mcq-single": 1
        },
        "medium": {
          "numeric": 1,
          "quant-comparison": 1
        }
      },
      "gre-q.algebra.functions": {
        "hard": {
          "quant-comparison": 1
        },
        "medium": {
          "mcq-multi": 1,
          "numeric": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "gre-q.algebra.linear-quadratic": {
        "easy": {
          "quant-comparison": 1
        },
        "medium": {
          "quant-comparison": 2
        },
        "medium-hard": {
          "mcq-multi": 1,
          "mcq-single": 1,
          "quant-comparison": 2
        }
      },
      "gre-q.algebra.simultaneous": {
        "easy": {
          "numeric": 1
        },
        "medium": {
          "mcq-single": 1,
          "numeric": 2,
          "quant-comparison": 1
        }
      },
      "gre-q.algebra.word-problems": {
        "medium": {
          "mcq-single": 1,
          "quant-comparison": 1
        },
        "medium-hard": {
          "numeric": 1
        }
      },
      "gre-q.arithmetic.absolute-value": {
        "hard": {
          "quant-comparison": 1
        },
        "medium": {
          "mcq-single": 1,
          "quant-comparison": 1
        }
      },
      "gre-q.arithmetic.decimals": {
        "easy": {
          "mcq-single": 1
        },
        "medium": {
          "numeric": 1
        },
        "medium-hard": {
          "quant-comparison": 1
        }
      },
      "gre-q.arithmetic.estimation": {
        "easy": {
          "mcq-single": 1
        },
        "medium-hard": {
          "quant-comparison": 1
        }
      },
      "gre-q.arithmetic.integers": {
        "easy": {
          "quant-comparison": 1
        },
        "medium": {
          "mcq-multi": 1,
          "numeric": 2,
          "quant-comparison": 1
        },
        "medium-hard": {
          "mcq-single": 1,
          "numeric": 1,
          "quant-comparison": 1
        }
      },
      "gre-q.arithmetic.operations": {
        "easy": {
          "mcq-single": 1
        },
        "medium": {
          "quant-comparison": 1
        }
      },
      "gre-q.arithmetic.percent": {
        "easy": {
          "numeric": 1
        },
        "hard": {
          "mcq-multi": 1
        },
        "medium": {
          "mcq-single": 3,
          "numeric": 1,
          "quant-comparison": 1
        },
        "medium-hard": {
          "numeric": 1,
          "quant-comparison": 1
        }
      },
      "gre-q.arithmetic.ratio-rate": {
        "easy": {
          "numeric": 1
        },
        "medium": {
          "numeric": 1,
          "quant-comparison": 1
        },
        "medium-hard": {
          "mcq-single": 1,
          "numeric": 3
        }
      },
      "gre-q.arithmetic.sequences": {
        "medium": {
          "mcq-multi": 1,
          "numeric": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "gre-q.data-analysis.data-displays": {
        "easy": {
          "numeric": 1
        },
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-multi": 1,
          "quant-comparison": 1
        }
      },
      "gre-v.rc.alternative-explanations": {
        "medium-hard": {
          "mcq-multi": 1
        }
      },
      "gre-v.rc.application": {
        "hard": {
          "mcq-multi": 1
        }
      },
      "gre-v.rc.argument-evaluation": {
        "hard": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "gre-v.rc.author-perspective": {
        "medium": {
          "mcq-multi": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "gre-v.rc.detail": {
        "easy": {
          "mcq-single": 1
        }
      },
      "gre-v.rc.inference": {
        "medium": {
          "mcq-single": 2
        }
      },
      "gre-v.rc.main-idea": {
        "medium": {
          "mcq-single": 2
        }
      },
      "gre-v.rc.structure": {
        "medium": {
          "mcq-single": 1
        }
      },
      "gre-v.rc.word-meaning": {
        "easy": {
          "mcq-single": 2
        }
      },
      "gre-v.se.equivalent-meaning": {
        "easy": {
          "select-two": 2
        },
        "hard": {
          "select-two": 1
        },
        "medium": {
          "select-two": 5
        },
        "medium-hard": {
          "select-two": 2
        }
      },
      "gre-v.se.sentence-logic": {
        "easy": {
          "select-two": 4
        },
        "medium": {
          "select-two": 3
        },
        "medium-hard": {
          "select-two": 1
        }
      },
      "gre-v.tc.one-blank": {
        "easy": {
          "multi-blank": 2
        },
        "hard": {
          "multi-blank": 1
        },
        "medium": {
          "multi-blank": 4
        },
        "medium-hard": {
          "multi-blank": 2
        }
      },
      "gre-v.tc.three-blank": {
        "easy": {
          "multi-blank": 1
        },
        "hard": {
          "multi-blank": 3
        },
        "medium": {
          "multi-blank": 1
        }
      },
      "gre-v.tc.two-blank": {
        "easy": {
          "multi-blank": 2
        },
        "hard": {
          "multi-blank": 1
        },
        "medium": {
          "multi-blank": 2
        },
        "medium-hard": {
          "multi-blank": 3
        }
      }
    },
    "total": 125
  };
  // END manifest.json

  const HOOKS = { names: NAMES };

  root.EXAM_PACKS.register(PACK, HOOKS);
  // The content manifest of the pack's approved questions (null until a bank
  // ships): core/loader.js then finds and loads its chunks.
  if (MANIFEST) root.LOADER.register(MANIFEST);
})(typeof self !== "undefined" ? self : globalThis);
