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
    "tagline": {
      "en": "Think like an officer. Practise like a topper."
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
        "en": "The real UPSC Civil Services (Preliminary) papers, 2016 to 2026, keyed from UPSC's answer keys where published (2016 uses our own solutions; 2026, UPSC's provisional key). Take a paper timed, as in the exam, with UPSC's marking (+2 and −0.66 in GS Paper I, +2.5 and −0.83 in CSAT), or practise past questions by topic. Each question shows its source: year, paper and question number."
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
    "landing": {
      "_about": "The signed-out exam page (core/landing.js; landing release 2026-11-29, one screen 2026-12-02): five real past-paper questions answered with one tap and scored with the paper's marking, then the score card, each state on one screen with no page scroll. hook: Q1's one line (the others have none). five: item IDs in order (a ?q= link's question goes first). spare: questions of the same toughest grade shown instead of one of the five on a screen where that one doesn't fit (core/landing.js pick(); never instead of a ?q= question). paper: the pyq.papers id whose minutes and count give the seconds per question and whose marking scores them. cutoffs: published General cut-offs; only entries with verified: true are shown (none: the score line only). pattern, intro, benefits, final: the marketing section's copy, not drawn since the one-screen release (kept for a later page).",
      "body": "UPSC",
      "hook": {
        "en": "The UPSC Prelims 5: how many can you get?"
      },
      "stage": "Prelims",
      "nextStage": "Mains",
      "lock": {
        "en": "Why {answer} is right, and why the others are traps"
      },
      "paper": "gs1",
      "five": [
        "gs:hs8k43xuyy",
        "gs:lenw2y9qap",
        "gs:q3i6t2e4ed",
        "gs:ep2k77949a",
        "gs:qkowxhupfd"
      ],
      "spare": [
        "gs:he13q31amk",
        "gs:7nwidbb6wu",
        "gs:w27trq5z1x",
        "gs:52t9sa9b7g"
      ],
      "cutoffs": [
        {
          "year": 2025,
          "category": "General",
          "marks": 92.66,
          "outOf": 200,
          "qualified": 14161,
          "source": "UPSC, Civil Services Examination, 2025 – minimum qualifying marks (CS (Prelim), GS Paper I); Mains qualifiers per packs/upsc-pre/facts.md",
          "url": "https://www.upsc.gov.in/uploads/2026/07/civil-services-examination-2025-1.pdf",
          "verified": true
        },
        {
          "year": 2024,
          "category": "General",
          "marks": 87.98,
          "outOf": 200,
          "qualified": 14627,
          "source": "UPSC, Civil Services Examination, 2024 – minimum qualifying marks (CS (Prelim), GS Paper I); Mains qualifiers per packs/upsc-pre/facts.md",
          "url": "https://www.upsc.gov.in/uploads/2026/05/civil-services-examination-2024.pdf",
          "verified": true
        },
        {
          "year": 2023,
          "category": "General",
          "marks": 75.41,
          "outOf": 200,
          "qualified": 14624,
          "source": "UPSC, Civil Services Examination, 2023 – minimum qualifying marks (CS (Prelim), GS Paper I); Mains qualifiers per packs/upsc-pre/facts.md",
          "url": "https://www.upsc.gov.in/uploads/2026/07/civil-services-examination-2023-1.pdf",
          "verified": true
        },
        {
          "year": 2022,
          "category": "General",
          "marks": 88.22,
          "outOf": 200,
          "qualified": 13090,
          "source": "UPSC, Civil Services Examination, 2022 – minimum qualifying marks (CS (Prelim), GS Paper I); Mains qualifiers per packs/upsc-pre/facts.md",
          "url": "https://www.upsc.gov.in/uploads/2026/07/civil-services-examination-2022-1.pdf",
          "verified": true
        }
      ],
      "pattern": {
        "exam": "UPSC CSE Prelims",
        "paper": "gs1",
        "headline": {
          "en": "UPSC changed the paper in {year}. Are you practising for questions like these?"
        },
        "lede": {
          "en": "“How many of the above are correct?” leaves no option to rule out. You have to be sure of every single statement. Here's how often UPSC asked it in General Studies Paper I:"
        },
        "caption": {
          "en": "Questions per 100 in GS Paper I that ask “How many of the above…?”, counted from the actual papers on {brand}."
        }
      },
      "benefits": [
        {
          "title": {
            "en": "Every Prelims paper since 2016, against the clock"
          },
          "text": {
            "en": "Sit each year's full paper in 2 hours with the real negative marking, and see your score the moment you finish."
          }
        },
        {
          "title": {
            "en": "The trap behind every wrong option"
          },
          "text": {
            "en": "Each answer explained, and each wrong option taken apart, so you spot the same trap next time UPSC sets it."
          }
        },
        {
          "title": {
            "en": "Practice that rises with you"
          },
          "text": {
            "en": "Your daily set gets harder as you get better, and brings back the questions you got wrong."
          }
        },
        {
          "title": {
            "en": "Your weak chapters, found early"
          },
          "text": {
            "en": "See exactly which chapters cost you marks, so the next week of revision goes where it counts."
          }
        }
      ],
      "final": {
        "title": {
          "en": "Your first full Prelims paper is waiting."
        },
        "text": {
          "en": "Free account. Pick up on any device."
        }
      },
      "cutoffNote": {
        "en": "Cut-offs: UPSC's published General cut-off, on GS Paper I marks (CSAT must also reach 33%)."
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
    "version": "6ab453800c7c",
    "generator": "tools/build-content.js",
    "asOf": "2026-11-22",
    "banks": {
      "csat": {
        "idPrefix": "csat:",
        "ids": {
          "file": "csat/ids.7a97e7046851.json",
          "bytes": 22628,
          "sha256": "7a97e704685172a60fb71f733631ad344924f05fd6295bf9bd5f192cd20c0385"
        }
      },
      "gs": {
        "idPrefix": "gs:",
        "ids": {
          "file": "gs/ids.f8d71116ae4a.json",
          "bytes": 25505,
          "sha256": "f8d71116ae4a6420bef1a0c8ffe16b182630ca4d9be76b272c18250a32999be9"
        }
      }
    },
    "chunks": [
      {
        "id": "csat.comprehension",
        "bank": "csat",
        "idPrefix": "csat:",
        "file": "csat/comprehension.516131ad0710.en.json",
        "topics": [
          "csat.comprehension.main-idea",
          "csat.comprehension.inference",
          "csat.comprehension.assumption",
          "csat.comprehension.author-view",
          "csat.comprehension.word-meaning"
        ],
        "count": 747,
        "bytes": 1241526,
        "sha256": "516131ad071062bd02430879f59dbd9718f81c2e7f8db53083a939d42e37aaaa"
      },
      {
        "id": "csat.interpersonal",
        "bank": "csat",
        "idPrefix": "csat:",
        "file": "csat/interpersonal.ae4e3e70adf5.en.json",
        "topics": [
          "csat.interpersonal.communication",
          "csat.interpersonal.workplace"
        ],
        "count": 11,
        "bytes": 15502,
        "sha256": "ae4e3e70adf580e71c8a852558766ffb29e729681b1e63fb8e20a88bf3f5cff3"
      },
      {
        "id": "csat.reasoning",
        "bank": "csat",
        "idPrefix": "csat:",
        "file": "csat/reasoning.a97b4520452a.en.json",
        "topics": [
          "csat.reasoning.statements-conclusions",
          "csat.reasoning.syllogism",
          "csat.reasoning.arrangements",
          "csat.reasoning.blood-relations",
          "csat.reasoning.directions",
          "csat.reasoning.truth-statements"
        ],
        "count": 181,
        "bytes": 230551,
        "sha256": "a97b4520452a8f5cfc920f26e3baffe0f1570627ccfd43f56b4cc0e6947bc0db"
      },
      {
        "id": "csat.mental-ability",
        "bank": "csat",
        "idPrefix": "csat:",
        "file": "csat/mental-ability.438834f8e121.en.json",
        "topics": [
          "csat.mental-ability.series-patterns",
          "csat.mental-ability.coding-decoding",
          "csat.mental-ability.cubes-dice-figures",
          "csat.mental-ability.clocks-calendars",
          "csat.mental-ability.puzzles"
        ],
        "count": 163,
        "bytes": 177294,
        "sha256": "438834f8e121dfee9553aff7de6835502ee10e8d0fd609be748a0cd543fbcb95"
      },
      {
        "id": "csat.numeracy",
        "bank": "csat",
        "idPrefix": "csat:",
        "file": "csat/numeracy.f90d2d90c0f8.en.json",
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
        "count": 400,
        "bytes": 390948,
        "sha256": "f90d2d90c0f820cc00a7205f5f64c007f1515589c226882bd39403a28f7dcae5"
      },
      {
        "id": "csat.data-interpretation",
        "bank": "csat",
        "idPrefix": "csat:",
        "file": "csat/data-interpretation.bb21a672b657.en.json",
        "topics": [
          "csat.data-interpretation.tables-charts",
          "csat.data-interpretation.data-sufficiency"
        ],
        "count": 77,
        "bytes": 105057,
        "sha256": "bb21a672b6579b988404b2f8d70e9cf78aeadf3f7963b0c7a6e3ddb834ea1ac1"
      },
      {
        "id": "gs.history",
        "bank": "gs",
        "idPrefix": "gs:",
        "file": "gs/history.7afcd4833756.en.json",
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
        "count": 318,
        "bytes": 369936,
        "sha256": "7afcd4833756f0ba52f62dfaed2c789161421cca19177f6d2e2ccb64c2ace966"
      },
      {
        "id": "gs.geography",
        "bank": "gs",
        "idPrefix": "gs:",
        "file": "gs/geography.09168ad2d153.en.json",
        "topics": [
          "gs.geography.earth-geomorphology",
          "gs.geography.climatology",
          "gs.geography.oceanography",
          "gs.geography.world-physical",
          "gs.geography.india-physiography",
          "gs.geography.india-climate",
          "gs.geography.india-soils-vegetation",
          "gs.geography.agriculture",
          "gs.geography.resources-energy",
          "gs.geography.industries-transport",
          "gs.geography.population-settlement",
          "gs.geography.world-economic"
        ],
        "count": 290,
        "bytes": 329216,
        "sha256": "09168ad2d15390a18b8c19508c3fa574324f5582e6f27f16855754d43b07df97"
      },
      {
        "id": "gs.polity",
        "bank": "gs",
        "idPrefix": "gs:",
        "file": "gs/polity.c2bb6f8b83d2.en.json",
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
        "count": 346,
        "bytes": 456625,
        "sha256": "c2bb6f8b83d273f80071fd35a3d7914feb6457ab2dda6273923f372d71cd9212"
      },
      {
        "id": "gs.economy",
        "bank": "gs",
        "idPrefix": "gs:",
        "file": "gs/economy.707ddeea48de.en.json",
        "topics": [
          "gs.economy.growth-development",
          "gs.economy.money-banking",
          "gs.economy.inflation",
          "gs.economy.fiscal-budget",
          "gs.economy.external-sector",
          "gs.economy.agriculture-economy",
          "gs.economy.industry-infrastructure",
          "gs.economy.sustainable-development",
          "gs.economy.poverty-inclusion",
          "gs.economy.demographics",
          "gs.economy.social-sector"
        ],
        "count": 407,
        "bytes": 499668,
        "sha256": "707ddeea48def55e6cc9afda03a918ac3b16ea8d9c56213d2d65694d2bef909e"
      },
      {
        "id": "gs.environment",
        "bank": "gs",
        "idPrefix": "gs:",
        "file": "gs/environment.aa67a1bc2417.en.json",
        "topics": [
          "gs.environment.ecology-ecosystems",
          "gs.environment.biodiversity",
          "gs.environment.protected-areas",
          "gs.environment.climate-change",
          "gs.environment.conventions-institutions",
          "gs.environment.pollution-waste"
        ],
        "count": 218,
        "bytes": 264281,
        "sha256": "aa67a1bc2417d5756c209b34d2db035ef4e9c4393903d6f0ed5f0ca0d204c3bc"
      },
      {
        "id": "gs.science",
        "bank": "gs",
        "idPrefix": "gs:",
        "file": "gs/science.2a2f7b8f858d.en.json",
        "topics": [
          "gs.science.physics",
          "gs.science.chemistry",
          "gs.science.biology-health",
          "gs.science.space-defence",
          "gs.science.it-electronics",
          "gs.science.biotech"
        ],
        "count": 338,
        "bytes": 357003,
        "sha256": "2a2f7b8f858d38c43905a9d5999479916df747a83277692431466036a6ee283a"
      }
    ],
    "counts": {
      "csat.comprehension.assumption": {
        "hard": {
          "mcq-single": 1,
          "statement-count": 6
        },
        "medium": {
          "mcq-single": 10,
          "statement-count": 34
        },
        "medium-hard": {
          "mcq-single": 8,
          "statement-count": 27
        }
      },
      "csat.comprehension.author-view": {
        "medium": {
          "mcq-single": 11
        },
        "medium-hard": {
          "mcq-single": 1,
          "statement-count": 2
        }
      },
      "csat.comprehension.inference": {
        "hard": {
          "mcq-single": 3,
          "statement-count": 4
        },
        "medium": {
          "mcq-single": 58,
          "statement-count": 23
        },
        "medium-hard": {
          "mcq-single": 19,
          "statement-count": 22
        }
      },
      "csat.comprehension.main-idea": {
        "easy": {
          "mcq-single": 1
        },
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 60,
          "statement-count": 1
        },
        "medium-hard": {
          "mcq-single": 12
        }
      },
      "csat.comprehension.word-meaning": {
        "easy": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 1
        }
      },
      "csat.data-interpretation.data-sufficiency": {
        "easy": {
          "mcq-single": 1
        },
        "hard": {
          "mcq-single": 7
        },
        "medium": {
          "mcq-single": 21
        },
        "medium-hard": {
          "mcq-single": 15
        }
      },
      "csat.data-interpretation.tables-charts": {
        "easy": {
          "mcq-single": 3
        },
        "hard": {
          "statement-count": 1
        },
        "medium": {
          "mcq-single": 15,
          "statement-count": 2
        },
        "medium-hard": {
          "mcq-single": 4,
          "statement-count": 2
        }
      },
      "csat.interpersonal.communication": {
        "medium": {
          "match-list": 2,
          "statement-count": 2
        },
        "medium-hard": {
          "match-list": 1
        }
      },
      "csat.interpersonal.workplace": {
        "medium": {
          "statement-count": 1
        }
      },
      "csat.mental-ability.clocks-calendars": {
        "easy": {
          "mcq-single": 1
        },
        "hard": {
          "mcq-single": 2
        },
        "medium": {
          "mcq-single": 10
        },
        "medium-hard": {
          "mcq-single": 5,
          "statement-count": 1
        }
      },
      "csat.mental-ability.coding-decoding": {
        "easy": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 19
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "csat.mental-ability.cubes-dice-figures": {
        "hard": {
          "mcq-single": 2
        },
        "medium": {
          "mcq-single": 7
        },
        "medium-hard": {
          "mcq-single": 5,
          "statement-count": 1
        }
      },
      "csat.mental-ability.puzzles": {
        "hard": {
          "mcq-single": 6
        },
        "medium": {
          "mcq-single": 16
        },
        "medium-hard": {
          "mcq-single": 4
        }
      },
      "csat.mental-ability.series-patterns": {
        "hard": {
          "mcq-single": 2
        },
        "medium": {
          "mcq-single": 30
        },
        "medium-hard": {
          "mcq-single": 3
        }
      },
      "csat.numeracy.algebra-basics": {
        "easy": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 32,
          "statement-count": 3
        },
        "medium-hard": {
          "mcq-single": 7,
          "statement-count": 2
        }
      },
      "csat.numeracy.averages-mixtures": {
        "medium": {
          "mcq-single": 20
        },
        "medium-hard": {
          "mcq-single": 3,
          "statement-count": 1
        }
      },
      "csat.numeracy.counting-probability": {
        "easy": {
          "mcq-single": 1
        },
        "hard": {
          "mcq-single": 2
        },
        "medium": {
          "mcq-single": 39,
          "statement-count": 1
        },
        "medium-hard": {
          "mcq-single": 9,
          "statement-count": 1
        }
      },
      "csat.numeracy.mensuration": {
        "hard": {
          "mcq-single": 2
        },
        "medium": {
          "mcq-single": 10,
          "statement-count": 1
        },
        "medium-hard": {
          "mcq-single": 1,
          "statement-count": 2
        }
      },
      "csat.numeracy.number-system": {
        "hard": {
          "mcq-single": 5,
          "statement-count": 2
        },
        "medium": {
          "mcq-single": 66,
          "statement-count": 5
        },
        "medium-hard": {
          "mcq-single": 19,
          "statement-count": 3
        }
      },
      "csat.numeracy.percent-ratio": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 32,
          "statement-count": 3
        },
        "medium-hard": {
          "mcq-single": 4
        }
      },
      "csat.numeracy.profit-interest": {
        "medium": {
          "mcq-single": 8
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "csat.numeracy.time-work-speed": {
        "hard": {
          "mcq-single": 2
        },
        "medium": {
          "mcq-single": 21
        },
        "medium-hard": {
          "mcq-single": 9,
          "statement-count": 2
        }
      },
      "csat.reasoning.arrangements": {
        "hard": {
          "mcq-single": 5
        },
        "medium": {
          "mcq-single": 15
        },
        "medium-hard": {
          "mcq-single": 13,
          "statement-count": 1
        }
      },
      "csat.reasoning.blood-relations": {
        "easy": {
          "mcq-single": 2
        },
        "medium": {
          "mcq-single": 10,
          "statement-count": 1
        },
        "medium-hard": {
          "mcq-single": 1,
          "statement-count": 1
        }
      },
      "csat.reasoning.directions": {
        "easy": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 13
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "csat.reasoning.statements-conclusions": {
        "hard": {
          "statement-count": 1
        },
        "medium": {
          "mcq-single": 8,
          "statement-count": 2
        },
        "medium-hard": {
          "mcq-single": 2,
          "statement-count": 2
        }
      },
      "csat.reasoning.syllogism": {
        "easy": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 13
        },
        "medium-hard": {
          "mcq-single": 2,
          "statement-count": 1
        }
      },
      "csat.reasoning.truth-statements": {
        "easy": {
          "mcq-single": 1
        },
        "hard": {
          "statement-count": 1
        },
        "medium": {
          "mcq-single": 2,
          "statement-count": 1
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "gs.economy.agriculture-economy": {
        "hard": {
          "statement-count": 1
        },
        "medium": {
          "mcq-single": 3,
          "statement-count": 9
        },
        "medium-hard": {
          "mcq-single": 3,
          "statement-count": 7
        }
      },
      "gs.economy.demographics": {
        "medium": {
          "mcq-single": 1,
          "statement-count": 1
        }
      },
      "gs.economy.external-sector": {
        "hard": {
          "match-list": 2,
          "mcq-single": 1,
          "statement-count": 7
        },
        "medium": {
          "mcq-single": 25,
          "statement-count": 19
        },
        "medium-hard": {
          "match-list": 3,
          "mcq-single": 5,
          "statement-count": 7
        }
      },
      "gs.economy.fiscal-budget": {
        "hard": {
          "statement-count": 2
        },
        "medium": {
          "mcq-single": 9,
          "statement-count": 5
        },
        "medium-hard": {
          "mcq-single": 3,
          "statement-count": 4
        }
      },
      "gs.economy.growth-development": {
        "hard": {
          "statement-count": 2
        },
        "medium": {
          "match-list": 2,
          "mcq-single": 4,
          "statement-count": 6
        },
        "medium-hard": {
          "statement-count": 1
        }
      },
      "gs.economy.industry-infrastructure": {
        "hard": {
          "mcq-single": 1,
          "statement-count": 1
        },
        "medium": {
          "mcq-single": 9,
          "statement-count": 6
        },
        "medium-hard": {
          "match-list": 1,
          "mcq-single": 2,
          "statement-count": 8
        }
      },
      "gs.economy.inflation": {
        "medium": {
          "mcq-single": 3,
          "statement-count": 2
        }
      },
      "gs.economy.money-banking": {
        "hard": {
          "mcq-single": 2,
          "statement-count": 4
        },
        "medium": {
          "mcq-single": 21,
          "statement-count": 31
        },
        "medium-hard": {
          "mcq-single": 3,
          "statement-count": 7
        }
      },
      "gs.economy.poverty-inclusion": {
        "hard": {
          "statement-count": 2
        },
        "medium": {
          "mcq-single": 2,
          "statement-count": 4
        },
        "medium-hard": {
          "statement-count": 3
        }
      },
      "gs.economy.social-sector": {
        "hard": {
          "statement-count": 5
        },
        "medium": {
          "mcq-single": 8,
          "statement-count": 4
        },
        "medium-hard": {
          "mcq-single": 3,
          "statement-count": 8
        }
      },
      "gs.economy.sustainable-development": {
        "medium": {
          "mcq-single": 1,
          "statement-count": 2
        }
      },
      "gs.environment.biodiversity": {
        "hard": {
          "statement-count": 2
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 12,
          "statement-count": 13
        },
        "medium-hard": {
          "match-list": 1,
          "mcq-single": 4,
          "statement-count": 5
        }
      },
      "gs.environment.climate-change": {
        "hard": {
          "mcq-single": 2,
          "statement-count": 2
        },
        "medium": {
          "mcq-single": 7,
          "statement-count": 5
        },
        "medium-hard": {
          "mcq-single": 5,
          "statement-count": 2
        }
      },
      "gs.environment.conventions-institutions": {
        "hard": {
          "match-list": 1,
          "mcq-single": 2,
          "statement-count": 5
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 7,
          "statement-count": 5
        },
        "medium-hard": {
          "match-list": 1,
          "mcq-single": 3,
          "statement-count": 7
        }
      },
      "gs.environment.ecology-ecosystems": {
        "medium": {
          "mcq-single": 7,
          "statement-count": 7
        },
        "medium-hard": {
          "mcq-single": 1,
          "statement-count": 2
        }
      },
      "gs.environment.pollution-waste": {
        "hard": {
          "mcq-single": 1,
          "statement-count": 3
        },
        "medium": {
          "mcq-single": 9,
          "statement-count": 12
        },
        "medium-hard": {
          "mcq-single": 2,
          "statement-count": 3
        }
      },
      "gs.environment.protected-areas": {
        "hard": {
          "statement-count": 1
        },
        "medium": {
          "mcq-single": 8,
          "statement-count": 3
        },
        "medium-hard": {
          "match-list": 1,
          "mcq-single": 2,
          "statement-count": 1
        }
      },
      "gs.geography.agriculture": {
        "hard": {
          "statement-count": 4
        },
        "medium": {
          "mcq-single": 7,
          "statement-count": 2
        },
        "medium-hard": {
          "statement-count": 10
        }
      },
      "gs.geography.climatology": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 7,
          "statement-count": 4
        },
        "medium-hard": {
          "mcq-single": 1,
          "statement-count": 1
        }
      },
      "gs.geography.earth-geomorphology": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 4,
          "statement-count": 4
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "gs.geography.india-climate": {
        "medium": {
          "statement-count": 3
        }
      },
      "gs.geography.india-physiography": {
        "hard": {
          "match-list": 1,
          "mcq-single": 1
        },
        "medium": {
          "match-list": 2,
          "mcq-single": 4,
          "statement-count": 2
        },
        "medium-hard": {
          "match-list": 2,
          "mcq-single": 6,
          "statement-count": 7
        }
      },
      "gs.geography.india-soils-vegetation": {
        "hard": {
          "statement-count": 1
        },
        "medium": {
          "mcq-single": 1,
          "statement-count": 2
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "gs.geography.industries-transport": {
        "medium": {
          "statement-count": 2
        },
        "medium-hard": {
          "match-list": 1,
          "mcq-single": 1,
          "statement-count": 2
        }
      },
      "gs.geography.oceanography": {
        "hard": {
          "statement-count": 1
        },
        "medium": {
          "mcq-single": 1,
          "statement-count": 3
        },
        "medium-hard": {
          "statement-count": 2
        }
      },
      "gs.geography.population-settlement": {
        "hard": {
          "statement-count": 1
        },
        "medium": {
          "match-list": 1
        },
        "medium-hard": {
          "statement-count": 1
        }
      },
      "gs.geography.resources-energy": {
        "hard": {
          "statement-count": 3
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 8,
          "statement-count": 6
        },
        "medium-hard": {
          "mcq-single": 4,
          "statement-count": 8
        }
      },
      "gs.geography.world-economic": {
        "medium": {
          "match-list": 2,
          "mcq-single": 6,
          "statement-count": 1
        }
      },
      "gs.geography.world-physical": {
        "hard": {
          "statement-count": 1
        },
        "medium": {
          "match-list": 7,
          "mcq-single": 8,
          "statement-count": 7
        },
        "medium-hard": {
          "mcq-single": 2,
          "statement-count": 1
        }
      },
      "gs.history.art-culture": {
        "hard": {
          "match-list": 2,
          "mcq-single": 5,
          "statement-count": 6
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 10,
          "statement-count": 7
        },
        "medium-hard": {
          "match-list": 3,
          "mcq-single": 6,
          "statement-count": 3
        }
      },
      "gs.history.bhakti-sufi": {
        "medium": {
          "mcq-single": 1,
          "statement-count": 1
        },
        "medium-hard": {
          "statement-count": 1
        }
      },
      "gs.history.british-administration-economy": {
        "hard": {
          "match-list": 1,
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 4,
          "statement-count": 3
        },
        "medium-hard": {
          "match-list": 1,
          "mcq-single": 2,
          "statement-count": 1
        }
      },
      "gs.history.constitutional-developments": {
        "medium": {
          "mcq-single": 5,
          "statement-count": 3
        },
        "medium-hard": {
          "mcq-single": 1,
          "statement-count": 3
        }
      },
      "gs.history.delhi-sultanate": {
        "hard": {
          "mcq-single": 2,
          "statement-count": 2
        },
        "medium": {
          "statement-count": 1
        },
        "medium-hard": {
          "statement-count": 2
        }
      },
      "gs.history.early-medieval": {
        "hard": {
          "match-list": 2,
          "statement-count": 1
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 4,
          "statement-count": 1
        },
        "medium-hard": {
          "mcq-single": 4
        }
      },
      "gs.history.early-nationalism": {
        "easy": {
          "mcq-single": 1
        },
        "hard": {
          "statement-count": 1
        },
        "medium": {
          "mcq-single": 6,
          "statement-count": 2
        },
        "medium-hard": {
          "match-list": 1
        }
      },
      "gs.history.european-advent": {
        "hard": {
          "statement-count": 2
        },
        "medium": {
          "mcq-single": 1,
          "statement-count": 2
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "gs.history.gandhian-era": {
        "hard": {
          "mcq-single": 2,
          "statement-count": 1
        },
        "medium": {
          "match-list": 2,
          "mcq-single": 9,
          "statement-count": 3
        },
        "medium-hard": {
          "match-list": 1,
          "mcq-single": 3,
          "statement-count": 1
        }
      },
      "gs.history.independence-partition": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 4
        },
        "medium-hard": {
          "match-list": 1,
          "mcq-single": 1
        }
      },
      "gs.history.mahajanapadas-mauryas": {
        "hard": {
          "mcq-single": 1,
          "statement-count": 2
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 3,
          "statement-count": 3
        },
        "medium-hard": {
          "match-list": 2,
          "mcq-single": 2
        }
      },
      "gs.history.mughals": {
        "hard": {
          "statement-count": 1
        },
        "medium": {
          "mcq-single": 4
        },
        "medium-hard": {
          "mcq-single": 1,
          "statement-count": 1
        }
      },
      "gs.history.post-maurya-gupta": {
        "hard": {
          "mcq-single": 2,
          "statement-count": 2
        },
        "medium": {
          "mcq-single": 4,
          "statement-count": 1
        },
        "medium-hard": {
          "mcq-single": 4,
          "statement-count": 2
        }
      },
      "gs.history.prehistory-harappan": {
        "hard": {
          "statement-count": 1
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 4
        },
        "medium-hard": {
          "statement-count": 1
        }
      },
      "gs.history.revolt-1857": {
        "easy": {
          "mcq-single": 1
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 1,
          "statement-count": 2
        },
        "medium-hard": {
          "statement-count": 1
        }
      },
      "gs.history.revolutionary-left": {
        "medium": {
          "statement-count": 1
        },
        "medium-hard": {
          "statement-count": 1
        }
      },
      "gs.history.socio-religious-reform": {
        "easy": {
          "match-list": 1
        },
        "hard": {
          "mcq-single": 1,
          "statement-count": 1
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 6,
          "statement-count": 1
        },
        "medium-hard": {
          "mcq-single": 1,
          "statement-count": 1
        }
      },
      "gs.history.vedic": {
        "hard": {
          "mcq-single": 1,
          "statement-count": 1
        },
        "medium": {
          "statement-count": 2
        },
        "medium-hard": {
          "statement-count": 1
        }
      },
      "gs.polity.amendment-basic-structure": {
        "hard": {
          "mcq-single": 1,
          "statement-count": 2
        },
        "medium": {
          "mcq-single": 3,
          "statement-count": 5
        },
        "medium-hard": {
          "statement-count": 1
        }
      },
      "gs.polity.constitution-making": {
        "easy": {
          "match-list": 1,
          "mcq-single": 1
        },
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 8,
          "statement-count": 2
        },
        "medium-hard": {
          "mcq-single": 2,
          "statement-count": 2
        }
      },
      "gs.polity.constitutional-bodies": {
        "medium": {
          "statement-count": 2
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
          "match-list": 2,
          "mcq-single": 7,
          "statement-count": 2
        },
        "medium-hard": {
          "statement-count": 3
        }
      },
      "gs.polity.elections": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 1,
          "statement-count": 1
        },
        "medium-hard": {
          "mcq-single": 1,
          "statement-count": 1
        }
      },
      "gs.polity.federalism": {
        "hard": {
          "match-list": 1,
          "statement-count": 2
        },
        "medium": {
          "mcq-single": 4,
          "statement-count": 1
        },
        "medium-hard": {
          "mcq-single": 4,
          "statement-count": 1
        }
      },
      "gs.polity.fundamental-rights": {
        "easy": {
          "mcq-single": 1
        },
        "hard": {
          "mcq-single": 6,
          "statement-count": 2
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 12,
          "statement-count": 5
        },
        "medium-hard": {
          "mcq-single": 1,
          "statement-count": 1
        }
      },
      "gs.polity.judiciary": {
        "hard": {
          "statement-count": 2
        },
        "medium": {
          "mcq-single": 3,
          "statement-count": 2
        },
        "medium-hard": {
          "statement-count": 3
        }
      },
      "gs.polity.panchayati-raj": {
        "medium": {
          "mcq-single": 2,
          "statement-count": 1
        },
        "medium-hard": {
          "statement-count": 1
        }
      },
      "gs.polity.parliament": {
        "hard": {
          "mcq-single": 1,
          "statement-count": 4
        },
        "medium": {
          "mcq-single": 4,
          "statement-count": 9
        },
        "medium-hard": {
          "statement-count": 6
        }
      },
      "gs.polity.public-policy": {
        "hard": {
          "match-list": 1,
          "statement-count": 2
        },
        "medium": {
          "mcq-single": 4,
          "statement-count": 2
        },
        "medium-hard": {
          "match-list": 1,
          "mcq-single": 1,
          "statement-count": 4
        }
      },
      "gs.polity.rights-issues": {
        "hard": {
          "statement-count": 4
        },
        "medium": {
          "mcq-single": 7,
          "statement-count": 5
        },
        "medium-hard": {
          "mcq-single": 2,
          "statement-count": 4
        }
      },
      "gs.polity.state-government": {
        "medium": {
          "mcq-single": 3,
          "statement-count": 3
        },
        "medium-hard": {
          "statement-count": 1
        }
      },
      "gs.polity.statutory-bodies": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 1,
          "statement-count": 1
        },
        "medium-hard": {
          "mcq-single": 2,
          "statement-count": 3
        }
      },
      "gs.polity.union-executive": {
        "hard": {
          "statement-count": 2
        },
        "medium": {
          "mcq-single": 5,
          "statement-count": 2
        },
        "medium-hard": {
          "statement-count": 2
        }
      },
      "gs.science.biology-health": {
        "hard": {
          "match-list": 1
        },
        "medium": {
          "mcq-single": 7,
          "statement-count": 13
        },
        "medium-hard": {
          "statement-count": 2
        }
      },
      "gs.science.biotech": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 6,
          "statement-count": 7
        },
        "medium-hard": {
          "mcq-single": 2,
          "statement-count": 5
        }
      },
      "gs.science.chemistry": {
        "hard": {
          "statement-count": 2
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 6,
          "statement-count": 3
        },
        "medium-hard": {
          "statement-count": 3
        }
      },
      "gs.science.it-electronics": {
        "hard": {
          "statement-count": 4
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 9,
          "statement-count": 16
        },
        "medium-hard": {
          "statement-count": 6
        }
      },
      "gs.science.physics": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 7,
          "statement-count": 2
        },
        "medium-hard": {
          "statement-count": 4
        }
      },
      "gs.science.space-defence": {
        "hard": {
          "statement-count": 1
        },
        "medium": {
          "match-list": 2,
          "mcq-single": 9,
          "statement-count": 16
        },
        "medium-hard": {
          "mcq-single": 4,
          "statement-count": 6
        }
      }
    },
    "total": 2069,
    "units": {
      "csat.comprehension": "csat:p0og0czhhj=easy||0|0,medium||0|0,medium-hard||0|0,easy||0|0;csat:5yomyz3t85=medium||0|0,medium-hard||0|0,medium||0|0;csat:uw0mkvdx33=medium-hard|UPSC CSE Prelims|2016|0,medium-hard|UPSC CSE Prelims|2016|0,medium|UPSC CSE Prelims|2016|0,medium-hard|UPSC CSE Prelims|2016|0;csat:o1qduycuzr=medium-hard|UPSC CSE Prelims|2016|0,medium|UPSC CSE Prelims|2016|0;csat:mkuz2dar5c=medium-hard|UPSC CSE Prelims|2016|0,medium|UPSC CSE Prelims|2016|0,hard|UPSC CSE Prelims|2016|0,medium|UPSC CSE Prelims|2016|0;csat:v51jukuf3h=medium-hard|UPSC CSE Prelims|2016|0,medium|UPSC CSE Prelims|2016|0,medium-hard|UPSC CSE Prelims|2016|0,medium|UPSC CSE Prelims|2016|0;csat:lins25p59q=medium|UPSC CSE Prelims|2018|0,medium-hard|UPSC CSE Prelims|2018|0,medium|UPSC CSE Prelims|2018|0,medium|UPSC CSE Prelims|2018|0;csat:ddglvy30dl=medium|UPSC CSE Prelims|2018|0,medium-hard|UPSC CSE Prelims|2018|0,medium-hard|UPSC CSE Prelims|2018|0;csat:zjcn01a0cr=medium|UPSC CSE Prelims|2018|0,hard|UPSC CSE Prelims|2018|0;csat:v2komwybm4=medium|UPSC CSE Prelims|2019|0,medium-hard|UPSC CSE Prelims|2019|0;csat:cn3ralexef=medium|UPSC CSE Prelims|2019|0,medium-hard|UPSC CSE Prelims|2019|0;csat:11ltnshl3y=medium-hard|UPSC CSE Prelims|2019|0,medium|UPSC CSE Prelims|2019|0;csat:qoadxhdyzf=medium-hard|UPSC CSE Prelims|2020|0,medium|UPSC CSE Prelims|2020|0;csat:pinuun33x4=hard|UPSC CSE Prelims|2020|0,medium|UPSC CSE Prelims|2020|0;csat:fl3wepr5u9=medium-hard|UPSC CSE Prelims|2020|0,medium|UPSC CSE Prelims|2020|0;csat:7piwa8caxu=medium|UPSC CSE Prelims|2020|0,hard|UPSC CSE Prelims|2020|0;csat:j7ej8ijyu1=medium|UPSC CSE Prelims|2022|0,medium-hard|UPSC CSE Prelims|2022|0;csat:qr9sy50gwh=medium-hard|UPSC CSE Prelims|2022|0,medium|UPSC CSE Prelims|2022|0,medium|UPSC CSE Prelims|2022|0;csat:2k565ikki2=medium|UPSC CSE Prelims|2022|0,hard|UPSC CSE Prelims|2022|0,medium-hard|UPSC CSE Prelims|2022|0;csat:nz2c3bvkwz=medium|UPSC CSE Prelims|2022|0,medium-hard|UPSC CSE Prelims|2022|0;csat:h3rgb5efik=medium|UPSC CSE Prelims|2022|0,medium-hard|UPSC CSE Prelims|2022|0;csat:8ylq7f7a3q=medium|UPSC CSE Prelims|2024|0,medium-hard|UPSC CSE Prelims|2024|0;csat:mchcglvh6n=medium-hard|UPSC CSE Prelims|2024|0,medium|UPSC CSE Prelims|2024|0;csat:hu48w7brmn=medium-hard|UPSC CSE Prelims|2024|0,medium|UPSC CSE Prelims|2024|0;csat:j4cyoi8ttb=medium|UPSC CSE Prelims|2025|0,medium-hard|UPSC CSE Prelims|2025|0;csat:27oed1ovap=medium-hard|UPSC CSE Prelims|2025|0,medium|UPSC CSE Prelims|2025|0;csat:l2p7cy9bsr=medium-hard|UPSC CSE Prelims|2025|0,medium|UPSC CSE Prelims|2025|0;csat:pxza1rys6p=medium|UPSC CSE Prelims|2025|0,medium-hard|UPSC CSE Prelims|2025|0;csat:j5zsfbbqag=medium|UPSC CSE Prelims|2025|0,medium-hard|UPSC CSE Prelims|2025|0;csat:d9pkly59g4=medium|UPSC CSE Prelims|2025|0,medium-hard|UPSC CSE Prelims|2025|0;csat:xpsai07n0d=medium-hard|UPSC CSE Prelims|2026|0,medium|UPSC CSE Prelims|2026|0;csat:49jlfsfo0w=medium|UPSC CSE Prelims|2026|0,medium-hard|UPSC CSE Prelims|2026|0,medium|UPSC CSE Prelims|2026|0;csat:7qiu8sedm0=medium|UPSC CSE Prelims|2026|0,medium-hard|UPSC CSE Prelims|2026|0",
      "csat.data-interpretation": "csat:t0qujpuswo=medium||0|0,medium||0|0,easy||0|1,medium||0|0,medium-hard||0|0;csat:1c1g9m7asi=easy||0|0,easy||0|0,medium-hard||0|0,medium||0|0;csat:2ae09ktdnj=medium-hard|UPSC CSE Prelims|2026|0,medium-hard|UPSC CSE Prelims|2026|0,medium|UPSC CSE Prelims|2026|0,medium-hard|UPSC CSE Prelims|2026|0,medium|UPSC CSE Prelims|2026|0",
      "csat.mental-ability": "csat:42a80ywbok=medium-hard|UPSC CSE Prelims|2017|2,medium-hard|UPSC CSE Prelims|2017|0,medium|UPSC CSE Prelims|2017|0;csat:nev6e0n87g=medium-hard|UPSC CSE Prelims|2018|0,medium-hard|UPSC CSE Prelims|2018|0,medium|UPSC CSE Prelims|2018|0",
      "csat.reasoning": "csat:2n5vtotkev=medium|UPSC CSE Prelims|2019|0,medium-hard|UPSC CSE Prelims|2019|0,medium-hard|UPSC CSE Prelims|2019|0"
    },
    "linkIds": {
      "file": "links/upsc-pre.3300ce1e570c.json",
      "count": 1432,
      "bytes": 18681,
      "sha256": "3300ce1e570c6180153bcd909b70c7ea7f015b2197f5e67f04b076579b595c13"
    },
    "pyq": {
      "papers": [
        {
          "exam": "UPSC CSE Prelims",
          "year": 2016,
          "paper": "csat",
          "n": 80,
          "hm": 7
        },
        {
          "exam": "UPSC CSE Prelims",
          "year": 2016,
          "paper": "gs1",
          "n": 100
        },
        {
          "exam": "UPSC CSE Prelims",
          "year": 2017,
          "paper": "csat",
          "n": 80,
          "hm": 8
        },
        {
          "exam": "UPSC CSE Prelims",
          "year": 2017,
          "paper": "gs1",
          "n": 100
        },
        {
          "exam": "UPSC CSE Prelims",
          "year": 2018,
          "paper": "csat",
          "n": 80,
          "hm": 7
        },
        {
          "exam": "UPSC CSE Prelims",
          "year": 2018,
          "paper": "gs1",
          "n": 100
        },
        {
          "exam": "UPSC CSE Prelims",
          "year": 2019,
          "paper": "csat",
          "n": 80,
          "hm": 10
        },
        {
          "exam": "UPSC CSE Prelims",
          "year": 2019,
          "paper": "gs1",
          "n": 100
        },
        {
          "exam": "UPSC CSE Prelims",
          "year": 2020,
          "paper": "csat",
          "n": 80,
          "hm": 10
        },
        {
          "exam": "UPSC CSE Prelims",
          "year": 2020,
          "paper": "gs1",
          "n": 98,
          "dropped": 2
        },
        {
          "exam": "UPSC CSE Prelims",
          "year": 2021,
          "paper": "csat",
          "n": 80,
          "hm": 7
        },
        {
          "exam": "UPSC CSE Prelims",
          "year": 2021,
          "paper": "gs1",
          "n": 99,
          "dropped": 1
        },
        {
          "exam": "UPSC CSE Prelims",
          "year": 2022,
          "paper": "csat",
          "n": 79,
          "dropped": 1,
          "hm": 14
        },
        {
          "exam": "UPSC CSE Prelims",
          "year": 2022,
          "paper": "gs1",
          "n": 99,
          "dropped": 1,
          "hm": 8
        },
        {
          "exam": "UPSC CSE Prelims",
          "year": 2023,
          "paper": "csat",
          "n": 80,
          "hm": 11
        },
        {
          "exam": "UPSC CSE Prelims",
          "year": 2023,
          "paper": "gs1",
          "n": 99,
          "dropped": 1,
          "hm": 47
        },
        {
          "exam": "UPSC CSE Prelims",
          "year": 2024,
          "paper": "csat",
          "n": 80,
          "hm": 5
        },
        {
          "exam": "UPSC CSE Prelims",
          "year": 2024,
          "paper": "gs1",
          "n": 97,
          "dropped": 3,
          "hm": 18
        },
        {
          "exam": "UPSC CSE Prelims",
          "year": 2025,
          "paper": "csat",
          "n": 80,
          "hm": 10
        },
        {
          "exam": "UPSC CSE Prelims",
          "year": 2025,
          "paper": "gs1",
          "n": 100,
          "hm": 27
        },
        {
          "exam": "UPSC CSE Prelims",
          "year": 2026,
          "paper": "csat",
          "n": 80,
          "hm": 10
        },
        {
          "exam": "UPSC CSE Prelims",
          "year": 2026,
          "paper": "gs1",
          "n": 99,
          "dropped": 1,
          "hm": 2
        }
      ],
      "chapters": {
        "csat.comprehension": 299,
        "csat.data-interpretation": 58,
        "csat.interpersonal": 6,
        "csat.mental-ability": 110,
        "csat.numeracy": 316,
        "csat.reasoning": 90,
        "gs.economy": 275,
        "gs.environment": 156,
        "gs.geography": 161,
        "gs.history": 184,
        "gs.polity": 168,
        "gs.science": 147
      }
    }
  };
  // END manifest.json

  const HOOKS = { names: NAMES };

  root.EXAM_PACKS.register(PACK, HOOKS);
  // The content manifest of the pack's approved questions (null until a bank
  // ships): core/loader.js then finds and loads its chunks.
  if (MANIFEST) root.LOADER.register(MANIFEST);
})(typeof self !== "undefined" ? self : globalThis);
