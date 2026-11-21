/*
 * The UPSC Civil Services (Preliminary) Examination exam pack (platform E1.8): registers packs/upsc-pre/pack.json with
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
    "id": "upsc-pre",
    "version": "2026.11",
    "status": "beta",
    "names": {
      "en": "UPSC Civil Services (Preliminary) Examination",
      "hi": "सिविल सेवा (प्रारंभिक) परीक्षा"
    },
    "description": {
      "en": "General Studies and CSAT practice for the UPSC Civil Services Preliminary Examination."
    },
    "exam": {
      "conductingBody": "Union Public Service Commission (UPSC)"
    },
    "trademark": {
      "mark": null,
      "notice": {
        "en": "This product is not affiliated with, endorsed by or connected to the Union Public Service Commission (UPSC)."
      }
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
          "hi",
          "en"
        ],
        "source": "upsc-notice-2026",
        "verifiedOn": "2026-11-13",
        "note": "'The question papers will be set both in Hindi and English.' Plan: Hindi content next."
      },
      "planned": {
        "content": [
          "hi"
        ]
      }
    },
    "audience": {
      "typicalAge": [
        21,
        32
      ],
      "minorsExpected": false,
      "countries": [
        "IN"
      ]
    },
    "facts": {
      "file": "packs/upsc-pre/facts.md",
      "verifiedOn": "2026-11-13",
      "sources": {
        "upsc-notice-2026": {
          "url": "https://www.upsc.gov.in/sites/default/files/Notif-CSP-2026-Engl-060226Rev.pdf",
          "title": "UPSC Examination Notice No. 05/2026-CSE dated 04.02.2026, Civil Services Examination 2026 (F.No. 1/2/2025-E.I(B)), revised file",
          "date": "2026-02-04 (rev. file 2026-02-06)"
        },
        "upsc-qp1-2026": {
          "url": "https://www.upsc.gov.in/sites/default/files/QP_CSP_2026_GENERAL_STUDIES_PAPER-I_25052026.pdf",
          "title": "CS(P) 2026 General Studies Paper-I question booklet (series A), cover instructions",
          "date": "2026-05-24 (exam), posted 2026-05-25"
        },
        "upsc-qp2-2026": {
          "url": "https://www.upsc.gov.in/sites/default/files/QP_CSP_2026_GENERAL_STUDIES_PAPER-II_25052026.pdf",
          "title": "CS(P) 2026 General Studies Paper-II question booklet (series A), cover instructions",
          "date": "2026-05-24 (exam), posted 2026-05-25"
        },
        "upsc-exam-page": {
          "url": "https://www.upsc.gov.in/examinations/Civil%20Services%20%28Preliminary%29%20Examination%2C%202026",
          "title": "UPSC page: Civil Services (Preliminary) Examination, 2026",
          "date": "notification 2026-02-04; exam 2026-05-24"
        },
        "upsc-calendar-2027": {
          "url": "https://www.upsc.gov.in/sites/default/files/Calendar-Year-2027-Engl-200526.pdf",
          "title": "UPSC Programme of Examinations/RTs 2027",
          "date": "2026-05-20"
        }
      }
    },
    "onboarding": {
      "stage": {
        "options": [
          "first-attempt",
          "repeat-attempt",
          "working"
        ],
        "levelPrior": {
          "first-attempt": "easy",
          "repeat-attempt": "medium",
          "working": "easy"
        }
      },
      "examDate": true,
      "target": {
        "kind": "marks",
        "min": 0,
        "max": 200,
        "paper": "gs1"
      }
    },
    "syllabus": [
      {
        "subject": "gs1",
        "bank": "gs",
        "paper": "gs1",
        "name": {
          "en": "General Studies Paper I"
        },
        "chapters": [
          {
            "id": "gs.history",
            "weight": 0.1633,
            "estimated": false,
            "method": "upsc-gs1-pyq-count-2016-2025",
            "topics": [
              {
                "id": "gs.history.prehistory-harappan"
              },
              {
                "id": "gs.history.vedic"
              },
              {
                "id": "gs.history.mahajanapadas-mauryas"
              },
              {
                "id": "gs.history.post-maurya-gupta"
              },
              {
                "id": "gs.history.early-medieval"
              },
              {
                "id": "gs.history.delhi-sultanate"
              },
              {
                "id": "gs.history.mughals"
              },
              {
                "id": "gs.history.bhakti-sufi"
              },
              {
                "id": "gs.history.art-culture"
              },
              {
                "id": "gs.history.european-advent"
              },
              {
                "id": "gs.history.british-administration-economy"
              },
              {
                "id": "gs.history.revolt-1857"
              },
              {
                "id": "gs.history.socio-religious-reform"
              },
              {
                "id": "gs.history.early-nationalism"
              },
              {
                "id": "gs.history.gandhian-era"
              },
              {
                "id": "gs.history.revolutionary-left"
              },
              {
                "id": "gs.history.constitutional-developments"
              },
              {
                "id": "gs.history.independence-partition"
              }
            ]
          },
          {
            "id": "gs.geography",
            "weight": 0.1502,
            "estimated": false,
            "method": "upsc-gs1-pyq-count-2016-2025",
            "topics": [
              {
                "id": "gs.geography.earth-geomorphology"
              },
              {
                "id": "gs.geography.climatology"
              },
              {
                "id": "gs.geography.oceanography"
              },
              {
                "id": "gs.geography.world-physical"
              },
              {
                "id": "gs.geography.india-physiography"
              },
              {
                "id": "gs.geography.india-climate"
              },
              {
                "id": "gs.geography.india-soils-vegetation"
              },
              {
                "id": "gs.geography.agriculture"
              },
              {
                "id": "gs.geography.resources-energy"
              },
              {
                "id": "gs.geography.industries-transport"
              },
              {
                "id": "gs.geography.population-settlement"
              },
              {
                "id": "gs.geography.world-economic"
              }
            ]
          },
          {
            "id": "gs.polity",
            "weight": 0.1573,
            "estimated": false,
            "method": "upsc-gs1-pyq-count-2016-2025",
            "topics": [
              {
                "id": "gs.polity.constitution-making"
              },
              {
                "id": "gs.polity.fundamental-rights"
              },
              {
                "id": "gs.polity.dpsp-duties"
              },
              {
                "id": "gs.polity.amendment-basic-structure"
              },
              {
                "id": "gs.polity.union-executive"
              },
              {
                "id": "gs.polity.parliament"
              },
              {
                "id": "gs.polity.judiciary"
              },
              {
                "id": "gs.polity.state-government"
              },
              {
                "id": "gs.polity.federalism"
              },
              {
                "id": "gs.polity.panchayati-raj"
              },
              {
                "id": "gs.polity.urban-local-bodies"
              },
              {
                "id": "gs.polity.constitutional-bodies"
              },
              {
                "id": "gs.polity.statutory-bodies"
              },
              {
                "id": "gs.polity.elections"
              },
              {
                "id": "gs.polity.public-policy"
              },
              {
                "id": "gs.polity.rights-issues"
              }
            ]
          },
          {
            "id": "gs.economy",
            "weight": 0.251,
            "estimated": false,
            "method": "upsc-gs1-pyq-count-2016-2025",
            "topics": [
              {
                "id": "gs.economy.growth-development"
              },
              {
                "id": "gs.economy.money-banking"
              },
              {
                "id": "gs.economy.inflation"
              },
              {
                "id": "gs.economy.fiscal-budget"
              },
              {
                "id": "gs.economy.external-sector"
              },
              {
                "id": "gs.economy.agriculture-economy"
              },
              {
                "id": "gs.economy.industry-infrastructure"
              },
              {
                "id": "gs.economy.sustainable-development"
              },
              {
                "id": "gs.economy.poverty-inclusion"
              },
              {
                "id": "gs.economy.demographics"
              },
              {
                "id": "gs.economy.social-sector"
              }
            ]
          },
          {
            "id": "gs.environment",
            "weight": 0.1472,
            "estimated": false,
            "method": "upsc-gs1-pyq-count-2016-2025",
            "topics": [
              {
                "id": "gs.environment.ecology-ecosystems"
              },
              {
                "id": "gs.environment.biodiversity"
              },
              {
                "id": "gs.environment.protected-areas"
              },
              {
                "id": "gs.environment.climate-change"
              },
              {
                "id": "gs.environment.conventions-institutions"
              },
              {
                "id": "gs.environment.pollution-waste"
              }
            ]
          },
          {
            "id": "gs.science",
            "weight": 0.131,
            "estimated": false,
            "method": "upsc-gs1-pyq-count-2016-2025",
            "topics": [
              {
                "id": "gs.science.physics"
              },
              {
                "id": "gs.science.chemistry"
              },
              {
                "id": "gs.science.biology-health"
              },
              {
                "id": "gs.science.space-defence"
              },
              {
                "id": "gs.science.it-electronics"
              },
              {
                "id": "gs.science.biotech"
              }
            ]
          }
        ]
      },
      {
        "subject": "ca",
        "bank": "ca",
        "paper": "gs1",
        "name": {
          "en": "Current events (Paper I)"
        },
        "chapters": [
          {
            "id": "ca.national",
            "weight": 0,
            "estimated": false,
            "method": "upsc-gs1-pyq-count-2016-2025",
            "topics": [
              {
                "id": "ca.national.polity-governance"
              },
              {
                "id": "ca.national.schemes-reports"
              },
              {
                "id": "ca.national.persons-places-events"
              }
            ]
          },
          {
            "id": "ca.international",
            "weight": 0,
            "estimated": false,
            "method": "upsc-gs1-pyq-count-2016-2025",
            "topics": [
              {
                "id": "ca.international.bilateral"
              },
              {
                "id": "ca.international.organisations-summits"
              },
              {
                "id": "ca.international.world-events"
              }
            ]
          },
          {
            "id": "ca.economy",
            "weight": 0,
            "estimated": false,
            "method": "upsc-gs1-pyq-count-2016-2025",
            "topics": [
              {
                "id": "ca.economy.budget-survey"
              },
              {
                "id": "ca.economy.banking-markets"
              },
              {
                "id": "ca.economy.trade-indicators"
              }
            ]
          },
          {
            "id": "ca.science-environment",
            "weight": 0,
            "estimated": false,
            "method": "upsc-gs1-pyq-count-2016-2025",
            "topics": [
              {
                "id": "ca.science-environment.space-tech"
              },
              {
                "id": "ca.science-environment.health-biotech"
              },
              {
                "id": "ca.science-environment.environment-climate"
              }
            ]
          }
        ]
      },
      {
        "subject": "csat",
        "bank": "csat",
        "paper": "csat",
        "name": {
          "en": "General Studies Paper II (CSAT)"
        },
        "chapters": [
          {
            "id": "csat.comprehension",
            "weight": 0.3454,
            "estimated": false,
            "method": "upsc-csat-pyq-count-2016-2025",
            "topics": [
              {
                "id": "csat.comprehension.main-idea"
              },
              {
                "id": "csat.comprehension.inference"
              },
              {
                "id": "csat.comprehension.assumption"
              },
              {
                "id": "csat.comprehension.author-view"
              },
              {
                "id": "csat.comprehension.word-meaning"
              }
            ]
          },
          {
            "id": "csat.interpersonal",
            "weight": 0,
            "estimated": false,
            "method": "upsc-csat-pyq-count-2016-2025",
            "topics": [
              {
                "id": "csat.interpersonal.communication"
              },
              {
                "id": "csat.interpersonal.workplace"
              }
            ]
          },
          {
            "id": "csat.reasoning",
            "weight": 0.1014,
            "estimated": false,
            "method": "upsc-csat-pyq-count-2016-2025",
            "topics": [
              {
                "id": "csat.reasoning.statements-conclusions"
              },
              {
                "id": "csat.reasoning.syllogism"
              },
              {
                "id": "csat.reasoning.arrangements"
              },
              {
                "id": "csat.reasoning.blood-relations"
              },
              {
                "id": "csat.reasoning.directions"
              },
              {
                "id": "csat.reasoning.truth-statements"
              }
            ]
          },
          {
            "id": "csat.decision-making",
            "weight": 0,
            "estimated": false,
            "method": "upsc-csat-pyq-count-2016-2025",
            "topics": [
              {
                "id": "csat.decision-making.administrative-situations"
              },
              {
                "id": "csat.decision-making.problem-solving"
              }
            ]
          },
          {
            "id": "csat.mental-ability",
            "weight": 0.1302,
            "estimated": false,
            "method": "upsc-csat-pyq-count-2016-2025",
            "topics": [
              {
                "id": "csat.mental-ability.series-patterns"
              },
              {
                "id": "csat.mental-ability.coding-decoding"
              },
              {
                "id": "csat.mental-ability.cubes-dice-figures"
              },
              {
                "id": "csat.mental-ability.clocks-calendars"
              },
              {
                "id": "csat.mental-ability.puzzles"
              }
            ]
          },
          {
            "id": "csat.numeracy",
            "weight": 0.3579,
            "estimated": false,
            "method": "upsc-csat-pyq-count-2016-2025",
            "topics": [
              {
                "id": "csat.numeracy.number-system"
              },
              {
                "id": "csat.numeracy.percent-ratio"
              },
              {
                "id": "csat.numeracy.averages-mixtures"
              },
              {
                "id": "csat.numeracy.profit-interest"
              },
              {
                "id": "csat.numeracy.time-work-speed"
              },
              {
                "id": "csat.numeracy.counting-probability"
              },
              {
                "id": "csat.numeracy.algebra-basics"
              },
              {
                "id": "csat.numeracy.mensuration"
              }
            ]
          },
          {
            "id": "csat.data-interpretation",
            "weight": 0.0651,
            "estimated": false,
            "method": "upsc-csat-pyq-count-2016-2025",
            "topics": [
              {
                "id": "csat.data-interpretation.tables-charts"
              },
              {
                "id": "csat.data-interpretation.data-sufficiency"
              }
            ]
          }
        ]
      }
    ],
    "variants": [
      {
        "id": "2027",
        "name": "2026 pattern (the 2027 notice is due 13 January 2027)",
        "default": true,
        "dates": {
          "value": {
            "notification": "2027-01-13",
            "applicationsClose": "2027-02-02",
            "exam": "2027-05-23"
          },
          "source": "upsc-calendar-2027",
          "verifiedOn": "2026-11-13",
          "note": "Calendar 'as on 20.05.2026'; the 2027 notice itself is not yet published, so the pattern is carried over from the 2026 notice."
        }
      },
      {
        "id": "2026",
        "name": "CS(P) 2026 (held 24 May 2026)",
        "default": false,
        "dates": {
          "value": {
            "notification": "2026-02-04",
            "applicationsClose": "2026-02-27",
            "exam": "2026-05-24"
          },
          "source": "upsc-exam-page",
          "verifiedOn": "2026-11-13",
          "note": "The notice itself gives 24.02.2026 as the last date; the exam page shows 27/02/2026 6 pm."
        }
      }
    ],
    "paper": {
      "mode": "omr",
      "marksTile": {
        "en": "200 counted + 200 qualifying"
      },
      "source": "upsc-qp1-2026",
      "verifiedOn": "2026-11-13",
      "totalMinutes": {
        "value": 240,
        "source": "upsc-notice-2026",
        "verifiedOn": "2026-11-13",
        "note": "Two papers of two hours each, held on one day; sessions are separate."
      },
      "breaks": {
        "value": [
          "between Paper I (forenoon) and Paper II (afternoon) sessions"
        ],
        "source": "upsc-qp1-2026",
        "verifiedOn": "2026-11-13",
        "estimated": true,
        "note": "Session timings are on the e-admit card, not in the notice."
      },
      "sections": [
        {
          "id": "gs1",
          "subject": "gs1",
          "name": "General Studies Paper I",
          "count": 100,
          "minutes": 120,
          "maxMarks": 200,
          "options": 4,
          "qtype": [
            "mcq-single",
            "statement-count",
            "match-list",
            "assertion-reason"
          ],
          "attemptRule": {
            "compulsory": 0,
            "optional": 100,
            "note": "attempt any; blank = 0"
          },
          "blueprint": {
            "byChapterWeight": true
          },
          "marking": "upsc-gs1",
          "source": "upsc-qp1-2026",
          "verifiedOn": "2026-11-13"
        },
        {
          "id": "csat",
          "subject": "csat",
          "name": "General Studies Paper II (CSAT, qualifying)",
          "count": 80,
          "minutes": 120,
          "maxMarks": 200,
          "options": 4,
          "qtype": [
            "mcq-single",
            "set",
            "statement-count",
            "match-list"
          ],
          "attemptRule": {
            "compulsory": 0,
            "optional": 80
          },
          "blueprint": {
            "byChapterWeight": true
          },
          "marking": "upsc-csat",
          "source": "upsc-qp2-2026",
          "verifiedOn": "2026-11-13"
        }
      ],
      "mustAppearInBoth": {
        "value": true,
        "source": "upsc-notice-2026",
        "verifiedOn": "2026-11-13",
        "note": "Candidate is disqualified if he/she does not appear in both papers."
      },
      "adaptivity": {
        "kind": "none"
      },
      "tools": {
        "calculator": "none",
        "calculatorSource": {
          "value": "Calculators not permitted for objective type papers",
          "source": "upsc-notice-2026",
          "verifiedOn": "2026-11-13"
        },
        "referenceSheet": false,
        "periodicTable": false
      },
      "pwbdCompensatoryMinutesPerHour": {
        "value": 20,
        "source": "upsc-notice-2026",
        "verifiedOn": "2026-11-13",
        "note": "For eligible PwBD candidates per the notice; scribe rules apply."
      }
    },
    "marking": {
      "upsc-gs1": {
        "correct": 2,
        "wrong": -0.6667,
        "blank": 0,
        "multipleMarked": "wrong",
        "note": "200 marks / 100 questions, 'All items carry equal marks' => 2 each (derived); penalty 'one-third (0.33) of the marks assigned to that question'.",
        "source": "upsc-notice-2026",
        "verifiedOn": "2026-11-13"
      },
      "upsc-csat": {
        "correct": 2.5,
        "wrong": -0.8333,
        "blank": 0,
        "multipleMarked": "wrong",
        "note": "200 marks / 80 questions, equal marks => 2.5 each (derived); same one-third penalty.",
        "source": "upsc-notice-2026",
        "verifiedOn": "2026-11-13"
      }
    },
    "scoring": {
      "model": "qualifying",
      "scales": [
        {
          "id": "gs1",
          "min": -66.67,
          "max": 200,
          "displayMin": 0
        },
        {
          "id": "csat",
          "min": -66.67,
          "max": 200,
          "displayMin": 0
        }
      ],
      "qualifying": {
        "csat": {
          "minPercent": 33,
          "minMarks": 66,
          "source": "upsc-notice-2026",
          "verifiedOn": "2026-11-13"
        },
        "gs1": {
          "cutoff": "determined by the Commission each year (category-wise)",
          "merit": "Mains list drawn on GS Paper I marks among those with at least 33% in Paper II",
          "source": "upsc-notice-2026",
          "verifiedOn": "2026-11-13"
        },
        "mainsShortlist": {
          "value": "about twelve to thirteen times the number of vacancies",
          "source": "upsc-notice-2026",
          "verifiedOn": "2026-11-13"
        },
        "countsForFinalMerit": {
          "value": false,
          "source": "upsc-notice-2026",
          "verifiedOn": "2026-11-13"
        }
      },
      "bands": {
        "kind": "cutoff",
        "table": null,
        "label": "estimate",
        "note": "UPSC publishes category cut-offs after the final result; to be captured per year with source."
      },
      "marksSheet": {
        "value": "none supplied for the Preliminary Examination at result time",
        "source": "upsc-notice-2026",
        "verifiedOn": "2026-11-13"
      }
    },
    "practice": {
      "coverageNote": {
        "en": "Practice so far covers modern Indian history and polity for General Studies Paper I, and CSAT for Paper II. Geography, economy, environment, science and current affairs aren't covered yet."
      },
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
      "qtypeShare": {},
      "pyq": {
        "reserveRecentYears": 3
      }
    },
    "pyq": {
      "title": {
        "en": "Previous year papers"
      },
      "intro": {
        "en": "The real UPSC Civil Services (Preliminary) papers, 2016 to 2026, keyed from UPSC's answer keys. Take a paper timed, as in the exam, with UPSC's marking (+2 and −0.66 in GS Paper I, +2.5 and −0.83 in CSAT), or practise past questions by topic. Each question shows its source: year, paper and question number."
      },
      "label": "{exam} {year}, {paper}, Q{n}",
      "exams": [
        {
          "exam": "UPSC CSE Prelims",
          "short": "UPSC Prelims"
        }
      ],
      "papers": [
        {
          "id": "gs1",
          "name": {
            "en": "GS Paper I"
          },
          "fullName": {
            "en": "General Studies Paper I"
          },
          "subject": "gs1",
          "count": 100,
          "minutes": 120,
          "marking": "upsc-gs1"
        },
        {
          "id": "csat",
          "name": {
            "en": "CSAT (Paper II)"
          },
          "fullName": {
            "en": "General Studies Paper II (CSAT)"
          },
          "labelName": {
            "en": "CSAT Paper II"
          },
          "subject": "csat",
          "count": 80,
          "minutes": 120,
          "marking": "upsc-csat"
        }
      ],
      "overrides": [],
      "yearNotes": {
        "2016": {
          "en": "Keys are our own solutions: UPSC's 2016 answer key is no longer published."
        },
        "2026": {
          "en": "Keyed from UPSC's provisional answer key."
        }
      },
      "notes": [
        {
          "en": "Questions UPSC dropped in its answer key are left out, so a paper may have fewer than its full count; the paper's time stays the same."
        },
        {
          "en": "Facts in older papers are as of the exam year; an explanation says where something has changed since."
        }
      ]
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
        "mcq-single": 0.25
      },
      "note": "Four options; negative marking changes the attempt policy, not the IRT floor."
    },
    "dashboard": {
      "series": [
        {
          "key": "gs1",
          "color": "s1"
        },
        {
          "key": "csat",
          "color": "s2"
        }
      ],
      "chartScale": {
        "min": 0,
        "max": 200,
        "unit": "marks"
      },
      "thresholds": [
        {
          "series": "csat",
          "value": 66,
          "label": "CSAT qualifying (33%)"
        }
      ],
      "estimateCard": {
        "total": "gs1",
        "showBand": true,
        "passChip": "csat"
      }
    },
    "keys": {
      "prefix": "xp.upsc-pre."
    }
  };
  // END pack.json

  // BEGIN names (tools/build-packs.js)
  const NAMES = {
    "chapters": {
      "gs.history": {"name":"History of India and the Indian National Movement","topics":[["gs.history.prehistory-harappan","Prehistory and the Harappan civilisation"],["gs.history.vedic","Vedic age"],["gs.history.mahajanapadas-mauryas","Mahajanapadas, Buddhism, Jainism and the Mauryas"],["gs.history.post-maurya-gupta","Post-Mauryan kingdoms and the Guptas"],["gs.history.early-medieval","Early medieval kingdoms, north and south"],["gs.history.delhi-sultanate","Delhi Sultanate and regional kingdoms"],["gs.history.mughals","Mughal empire"],["gs.history.bhakti-sufi","Bhakti and Sufi movements"],["gs.history.art-culture","Art, architecture, literature and culture"],["gs.history.european-advent","Advent of Europeans and British expansion"],["gs.history.british-administration-economy","British administration and economic impact"],["gs.history.revolt-1857","Revolt of 1857"],["gs.history.socio-religious-reform","Socio-religious reform movements"],["gs.history.early-nationalism","Rise of nationalism, INC and the moderate/extremist phase"],["gs.history.gandhian-era","Gandhian era and mass movements"],["gs.history.revolutionary-left","Revolutionary, peasant, worker and tribal movements"],["gs.history.constitutional-developments","Constitutional developments 1858-1947"],["gs.history.independence-partition","Independence, partition and integration of states"]]},
      "gs.geography": {"name":"Indian and World Geography","topics":[["gs.geography.earth-geomorphology","Earth, interior, landforms and geomorphology"],["gs.geography.climatology","Atmosphere, climate and weather"],["gs.geography.oceanography","Oceans and currents"],["gs.geography.world-physical","World physical and regional geography; places and maps"],["gs.geography.india-physiography","India: physiography and drainage"],["gs.geography.india-climate","India: climate and monsoon"],["gs.geography.india-soils-vegetation","India: soils and natural vegetation"],["gs.geography.agriculture","Agriculture and irrigation"],["gs.geography.resources-energy","Minerals and energy resources"],["gs.geography.industries-transport","Industries and transport"],["gs.geography.population-settlement","Population, migration and urbanisation"],["gs.geography.world-economic","World economic geography"]]},
      "gs.polity": {"name":"Indian Polity and Governance","topics":[["gs.polity.constitution-making","Making of the Constitution, sources and Preamble"],["gs.polity.fundamental-rights","Fundamental Rights"],["gs.polity.dpsp-duties","Directive Principles and Fundamental Duties"],["gs.polity.amendment-basic-structure","Amendment procedure and basic structure"],["gs.polity.union-executive","President, Vice-President, Prime Minister and Council of Ministers"],["gs.polity.parliament","Parliament"],["gs.polity.judiciary","Supreme Court, High Courts and judicial review"],["gs.polity.state-government","Governor, state executive and legislature"],["gs.polity.federalism","Centre-state relations and emergency provisions"],["gs.polity.panchayati-raj","Panchayati Raj (73rd Amendment)"],["gs.polity.urban-local-bodies","Urban local bodies (74th Amendment)"],["gs.polity.constitutional-bodies","Constitutional bodies (ECI, CAG, UPSC, Finance Commission, ...)"],["gs.polity.statutory-bodies","Statutory and regulatory bodies"],["gs.polity.elections","Elections and representation of the people"],["gs.polity.public-policy","Public policy and governance"],["gs.polity.rights-issues","Rights issues"]]},
      "gs.economy": {"name":"Economic and Social Development","topics":[["gs.economy.growth-development","Growth, development and national income"],["gs.economy.money-banking","Money, banking and monetary policy"],["gs.economy.inflation","Inflation"],["gs.economy.fiscal-budget","Fiscal policy, budget and taxation"],["gs.economy.external-sector","External sector, trade and international economic bodies"],["gs.economy.agriculture-economy","Agricultural economy"],["gs.economy.industry-infrastructure","Industry, services and infrastructure"],["gs.economy.sustainable-development","Sustainable development"],["gs.economy.poverty-inclusion","Poverty, employment and inclusion"],["gs.economy.demographics","Demographics"],["gs.economy.social-sector","Social sector initiatives: health, education, welfare"]]},
      "gs.environment": {"name":"Environmental Ecology, Biodiversity and Climate Change","topics":[["gs.environment.ecology-ecosystems","Ecology and ecosystems"],["gs.environment.biodiversity","Biodiversity and its conservation"],["gs.environment.protected-areas","Protected areas and species"],["gs.environment.climate-change","Climate change"],["gs.environment.conventions-institutions","Environmental conventions, laws and institutions"],["gs.environment.pollution-waste","Pollution and waste"]]},
      "gs.science": {"name":"General Science","topics":[["gs.science.physics","Everyday physics"],["gs.science.chemistry","Everyday chemistry"],["gs.science.biology-health","Biology, human body and health"],["gs.science.space-defence","Space and defence technology"],["gs.science.it-electronics","IT, computers and electronics"],["gs.science.biotech","Biotechnology"]]},
      "ca.national": {"name":"National affairs","topics":[["ca.national.polity-governance","Government, Parliament, judgments and governance in the news"],["ca.national.schemes-reports","Schemes, reports and indices"],["ca.national.persons-places-events","Persons, places, awards and events"]]},
      "ca.international": {"name":"International relations and events","topics":[["ca.international.bilateral","India's bilateral relations"],["ca.international.organisations-summits","International organisations, groupings and summits"],["ca.international.world-events","World events and places in the news"]]},
      "ca.economy": {"name":"Economy in the news","topics":[["ca.economy.budget-survey","Budget and Economic Survey"],["ca.economy.banking-markets","RBI, banking and markets"],["ca.economy.trade-indicators","Trade and economic indicators"]]},
      "ca.science-environment": {"name":"Science, technology and environment in the news","topics":[["ca.science-environment.space-tech","Space, defence and technology"],["ca.science-environment.health-biotech","Health and biotechnology"],["ca.science-environment.environment-climate","Environment and climate events"]]},
      "csat.comprehension": {"name":"Comprehension","topics":[["csat.comprehension.main-idea","Central idea and crux of a passage"],["csat.comprehension.inference","Inferences and conclusions"],["csat.comprehension.assumption","Assumptions"],["csat.comprehension.author-view","Author's view and intent"],["csat.comprehension.word-meaning","Meaning in context"]]},
      "csat.interpersonal": {"name":"Interpersonal and Communication Skills","topics":[["csat.interpersonal.communication","Communication: letters, reports, circulars, presentations"],["csat.interpersonal.workplace","Workplace relations and conflict"]]},
      "csat.reasoning": {"name":"Logical Reasoning and Analytical Ability","topics":[["csat.reasoning.statements-conclusions","Statements, conclusions and assumptions"],["csat.reasoning.syllogism","Syllogisms and logical deduction"],["csat.reasoning.arrangements","Seating, ordering and grouping arrangements"],["csat.reasoning.blood-relations","Blood relations"],["csat.reasoning.directions","Direction sense"],["csat.reasoning.truth-statements","Truth-tellers and consistency of statements"]]},
      "csat.decision-making": {"name":"Decision Making and Problem Solving","topics":[["csat.decision-making.administrative-situations","Administrative and ethical situations"],["csat.decision-making.problem-solving","Practical problem solving"]]},
      "csat.mental-ability": {"name":"General Mental Ability","topics":[["csat.mental-ability.series-patterns","Number and letter series, patterns"],["csat.mental-ability.coding-decoding","Coding and decoding"],["csat.mental-ability.cubes-dice-figures","Cubes, dice, figures and spatial reasoning"],["csat.mental-ability.clocks-calendars","Clocks and calendars"],["csat.mental-ability.puzzles","Puzzles"]]},
      "csat.numeracy": {"name":"Basic Numeracy","topics":[["csat.numeracy.number-system","Number system, divisibility, HCF and LCM, unit digits"],["csat.numeracy.percent-ratio","Percentages, ratio and proportion"],["csat.numeracy.averages-mixtures","Averages, mixtures and alligation"],["csat.numeracy.profit-interest","Profit and loss, simple and compound interest"],["csat.numeracy.time-work-speed","Time and work, speed, time and distance"],["csat.numeracy.counting-probability","Counting, permutations and probability"],["csat.numeracy.algebra-basics","Basic algebra, equations and inequalities"],["csat.numeracy.mensuration","Basic geometry and mensuration"]]},
      "csat.data-interpretation": {"name":"Data Interpretation and Data Sufficiency","topics":[["csat.data-interpretation.tables-charts","Tables, charts and graphs"],["csat.data-interpretation.data-sufficiency","Data sufficiency"]]}
    }
  };
  // END names

  // BEGIN manifest.json (tools/build-content.js, tools/build-packs.js)
  const MANIFEST = {
    "format": 1,
    "pack": "upsc-pre",
    "dataFormat": 4,
    "release": 1,
    "dir": "content-dist/",
    "version": "c1b60bb87b71",
    "generator": "tools/build-content.js",
    "asOf": "2026-11-16",
    "banks": {
      "csat": {
        "idPrefix": "csat:",
        "ids": {
          "file": "csat/ids.b587fbe36cd9.json",
          "bytes": 917,
          "sha256": "b587fbe36cd9de46cd5f716f208e73ee51aff486a4ae8f070948bcb0cc9e84c7"
        }
      },
      "gs": {
        "idPrefix": "gs:",
        "ids": {
          "file": "gs/ids.e1f44589dd6e.json",
          "bytes": 1220,
          "sha256": "e1f44589dd6e9c3868cae72bf06654c5c7b4fde47efcdcdaf107116c294fa603"
        }
      }
    },
    "chunks": [
      {
        "id": "csat.comprehension",
        "bank": "csat",
        "idPrefix": "csat:",
        "file": "csat/comprehension.97f87360b4d2.en.json",
        "topics": [
          "csat.comprehension.main-idea",
          "csat.comprehension.inference",
          "csat.comprehension.assumption",
          "csat.comprehension.author-view",
          "csat.comprehension.word-meaning"
        ],
        "count": 7,
        "bytes": 11603,
        "sha256": "97f87360b4d26c8c94f8f65e32d6c259bbc1059879fd15d8243c3ba9d4bf209d"
      },
      {
        "id": "csat.reasoning",
        "bank": "csat",
        "idPrefix": "csat:",
        "file": "csat/reasoning.961dacd113b8.en.json",
        "topics": [
          "csat.reasoning.statements-conclusions",
          "csat.reasoning.syllogism",
          "csat.reasoning.arrangements",
          "csat.reasoning.blood-relations",
          "csat.reasoning.directions",
          "csat.reasoning.truth-statements"
        ],
        "count": 13,
        "bytes": 13394,
        "sha256": "961dacd113b8460d74b648850131ed8fa8d86ffddf212bd22ba45adea91b6cab"
      },
      {
        "id": "csat.mental-ability",
        "bank": "csat",
        "idPrefix": "csat:",
        "file": "csat/mental-ability.c33e3deacd32.en.json",
        "topics": [
          "csat.mental-ability.series-patterns",
          "csat.mental-ability.coding-decoding",
          "csat.mental-ability.cubes-dice-figures",
          "csat.mental-ability.clocks-calendars",
          "csat.mental-ability.puzzles"
        ],
        "count": 6,
        "bytes": 4587,
        "sha256": "c33e3deacd32f26bbe365747c7ea9285651249bbc0cc8a7ec64994eaeb9e5bb2"
      },
      {
        "id": "csat.numeracy",
        "bank": "csat",
        "idPrefix": "csat:",
        "file": "csat/numeracy.3bc1150fd874.en.json",
        "topics": [
          "csat.numeracy.number-system",
          "csat.numeracy.percent-ratio",
          "csat.numeracy.averages-mixtures",
          "csat.numeracy.profit-interest",
          "csat.numeracy.time-work-speed",
          "csat.numeracy.counting-probability",
          "csat.numeracy.algebra-basics",
          "csat.numeracy.mensuration"
        ],
        "count": 6,
        "bytes": 5352,
        "sha256": "3bc1150fd874f5a823fc20bc2aa18f7e6a1ac47fa8a5aeb16744c883b6a362df"
      },
      {
        "id": "csat.data-interpretation",
        "bank": "csat",
        "idPrefix": "csat:",
        "file": "csat/data-interpretation.58bc672cc34d.en.json",
        "topics": [
          "csat.data-interpretation.tables-charts",
          "csat.data-interpretation.data-sufficiency"
        ],
        "count": 13,
        "bytes": 12117,
        "sha256": "58bc672cc34daec823530e7c437730acc9f0075eec297dee84ce387aef8870b2"
      },
      {
        "id": "gs.history",
        "bank": "gs",
        "idPrefix": "gs:",
        "file": "gs/history.aeb318ee1061.en.json",
        "topics": [
          "gs.history.prehistory-harappan",
          "gs.history.vedic",
          "gs.history.mahajanapadas-mauryas",
          "gs.history.post-maurya-gupta",
          "gs.history.early-medieval",
          "gs.history.delhi-sultanate",
          "gs.history.mughals",
          "gs.history.bhakti-sufi",
          "gs.history.art-culture",
          "gs.history.european-advent",
          "gs.history.british-administration-economy",
          "gs.history.revolt-1857",
          "gs.history.socio-religious-reform",
          "gs.history.early-nationalism",
          "gs.history.gandhian-era",
          "gs.history.revolutionary-left",
          "gs.history.constitutional-developments",
          "gs.history.independence-partition"
        ],
        "count": 23,
        "bytes": 36013,
        "sha256": "aeb318ee106118f63adaab9ff94776f05ec5bd48f41fd5db8a1e4a48e51b6b27"
      },
      {
        "id": "gs.polity",
        "bank": "gs",
        "idPrefix": "gs:",
        "file": "gs/polity.238b1be4f9c1.en.json",
        "topics": [
          "gs.polity.constitution-making",
          "gs.polity.fundamental-rights",
          "gs.polity.dpsp-duties",
          "gs.polity.amendment-basic-structure",
          "gs.polity.union-executive",
          "gs.polity.parliament",
          "gs.polity.judiciary",
          "gs.polity.state-government",
          "gs.polity.federalism",
          "gs.polity.panchayati-raj",
          "gs.polity.urban-local-bodies",
          "gs.polity.constitutional-bodies",
          "gs.polity.statutory-bodies",
          "gs.polity.elections",
          "gs.polity.public-policy",
          "gs.polity.rights-issues"
        ],
        "count": 31,
        "bytes": 50245,
        "sha256": "238b1be4f9c1d0178d70eb78bf842849f5de76c9f2b2c10f37121dd6bb024660"
      }
    ],
    "counts": {
      "csat.comprehension.assumption": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "csat.comprehension.author-view": {
        "medium": {
          "mcq-single": 1
        }
      },
      "csat.comprehension.inference": {
        "medium": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "csat.comprehension.main-idea": {
        "easy": {
          "mcq-single": 1
        }
      },
      "csat.comprehension.word-meaning": {
        "easy": {
          "mcq-single": 1
        }
      },
      "csat.data-interpretation.data-sufficiency": {
        "easy": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 3
        }
      },
      "csat.data-interpretation.tables-charts": {
        "easy": {
          "mcq-single": 3
        },
        "medium": {
          "mcq-single": 4
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "csat.mental-ability.clocks-calendars": {
        "easy": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 1
        }
      },
      "csat.mental-ability.coding-decoding": {
        "easy": {
          "mcq-single": 1
        }
      },
      "csat.mental-ability.puzzles": {
        "medium": {
          "mcq-single": 1
        }
      },
      "csat.mental-ability.series-patterns": {
        "medium": {
          "mcq-single": 2
        }
      },
      "csat.numeracy.algebra-basics": {
        "easy": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 1
        }
      },
      "csat.numeracy.counting-probability": {
        "easy": {
          "mcq-single": 1
        }
      },
      "csat.numeracy.mensuration": {
        "medium": {
          "mcq-single": 1
        }
      },
      "csat.numeracy.number-system": {
        "medium": {
          "mcq-single": 1
        }
      },
      "csat.numeracy.time-work-speed": {
        "hard": {
          "mcq-single": 1
        }
      },
      "csat.reasoning.arrangements": {
        "hard": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "csat.reasoning.blood-relations": {
        "easy": {
          "mcq-single": 2
        }
      },
      "csat.reasoning.directions": {
        "easy": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 1
        }
      },
      "csat.reasoning.statements-conclusions": {
        "medium": {
          "mcq-single": 2
        }
      },
      "csat.reasoning.syllogism": {
        "easy": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "csat.reasoning.truth-statements": {
        "easy": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 1
        }
      },
      "gs.history.constitutional-developments": {
        "medium": {
          "mcq-single": 1
        }
      },
      "gs.history.early-nationalism": {
        "easy": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 2,
          "statement-count": 1
        }
      },
      "gs.history.gandhian-era": {
        "medium": {
          "match-list": 1,
          "mcq-single": 3,
          "statement-count": 2
        },
        "medium-hard": {
          "match-list": 1
        }
      },
      "gs.history.independence-partition": {
        "medium": {
          "mcq-single": 2
        }
      },
      "gs.history.revolt-1857": {
        "easy": {
          "mcq-single": 1
        },
        "medium": {
          "match-list": 1,
          "statement-count": 1
        }
      },
      "gs.history.revolutionary-left": {
        "medium": {
          "statement-count": 1
        }
      },
      "gs.history.socio-religious-reform": {
        "easy": {
          "match-list": 1
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 2,
          "statement-count": 1
        }
      },
      "gs.polity.amendment-basic-structure": {
        "hard": {
          "statement-count": 1
        },
        "medium": {
          "mcq-single": 1
        }
      },
      "gs.polity.constitution-making": {
        "easy": {
          "match-list": 1,
          "mcq-single": 1
        },
        "medium": {
          "statement-count": 1
        }
      },
      "gs.polity.dpsp-duties": {
        "easy": {
          "mcq-single": 3
        },
        "hard": {
          "mcq-single": 1,
          "statement-count": 1
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 2,
          "statement-count": 1
        }
      },
      "gs.polity.fundamental-rights": {
        "easy": {
          "mcq-single": 1
        },
        "hard": {
          "mcq-single": 6,
          "statement-count": 1
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 4,
          "statement-count": 4
        }
      }
    },
    "total": 99
  };
  // END manifest.json

  const HOOKS = { names: NAMES };

  root.EXAM_PACKS.register(PACK, HOOKS);
  // The content manifest of the pack's approved questions (null until a bank
  // ships): core/loader.js then finds and loads its chunks.
  if (MANIFEST) root.LOADER.register(MANIFEST);
})(typeof self !== "undefined" ? self : globalThis);
