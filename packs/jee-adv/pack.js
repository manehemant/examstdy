/*
 * The JEE Advanced exam pack (platform E1.8): registers packs/jee-adv/pack.json with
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
    "id": "jee-adv",
    "version": "2026.1",
    "status": "beta",
    "names": {
      "en": "JEE Advanced",
      "long": {
        "en": "JEE (Advanced) Paper 1 and Paper 2"
      }
    },
    "description": { "en": "Physics, Chemistry and Mathematics practice for JEE (Advanced) Papers 1 and 2." },
    "tagline": { "en": "Train for India's toughest engineering paper." },
    "trademark": {
      "mark": null,
      "notice": {
        "en": "This product is not affiliated with, endorsed by or approved by the Indian Institutes of Technology (IITs), the Joint Admission Board or the organising IIT of JEE (Advanced)."
      }
    },
    "languages": {
      "ui": [
        "en",
        "hi"
      ],
      "content": [
        "en",
        "hi"
      ],
      "bilingualToggle": true
    },
    "audience": {
      "typicalAge": [
        17,
        20
      ],
      "minorsExpected": true,
      "countries": [
        "IN"
      ]
    },
    "facts": {
      "file": "packs/jee-adv/facts.md",
      "verifiedOn": "2026-11-13",
      "sources": [
        "ja27-home",
        "ja27-elig",
        "ja26-ib",
        "ja26-p1",
        "ja26-p2",
        "ja25-p1",
        "ja25-p2",
        "ja24-p1",
        "ja24-p2",
        "ja23-p1",
        "ja23-p2"
      ]
    },
    "sources": {
      "ja27-home": {
        "title": "JEE (Advanced) 2027 home page (organising institute IIT Delhi; exam date)",
        "body": "IIT Delhi",
        "date": "2026-11-13",
        "url": "https://jeeadv.ac.in/"
      },
      "ja27-elig": {
        "title": "JEE (Advanced) 2027 Eligibility Criteria",
        "body": "IIT Delhi",
        "date": "2026-11-13",
        "url": "https://jeeadv.ac.in/eligibility.html"
      },
      "ja26-ib": {
        "title": "JEE (Advanced) 2026 Information Brochure",
        "body": "IIT Roorkee (organising institute 2026) for the Joint Admission Board",
        "date": "2026",
        "url": "https://jeeadv.ac.in/documents/IBEnglish_2026.pdf"
      },
      "ja26-p1": {
        "title": "JEE (Advanced) 2026 Paper 1 (English), instructions per section",
        "body": "IIT Roorkee",
        "date": "2026-05-17",
        "url": "https://jeeadv.ac.in/documents/p1_english.pdf"
      },
      "ja26-p2": {
        "title": "JEE (Advanced) 2026 Paper 2 (English), instructions per section",
        "body": "IIT Roorkee",
        "date": "2026-05-17",
        "url": "https://jeeadv.ac.in/documents/p2_english.pdf"
      },
      "ja25-p1": {
        "title": "JEE (Advanced) 2025 Paper 1 (English)",
        "body": "JEE (Advanced) archive",
        "date": "2025",
        "url": "https://jeeadv.ac.in/past_qps/2025_1_English.pdf"
      },
      "ja25-p2": {
        "title": "JEE (Advanced) 2025 Paper 2 (English)",
        "body": "JEE (Advanced) archive",
        "date": "2025",
        "url": "https://jeeadv.ac.in/past_qps/2025_2_English.pdf"
      },
      "ja24-p1": {
        "title": "JEE (Advanced) 2024 Paper 1 (English)",
        "body": "JEE (Advanced) archive",
        "date": "2024",
        "url": "https://jeeadv.ac.in/past_qps/2024_1_English.pdf"
      },
      "ja24-p2": {
        "title": "JEE (Advanced) 2024 Paper 2 (English)",
        "body": "JEE (Advanced) archive",
        "date": "2024",
        "url": "https://jeeadv.ac.in/past_qps/2024_2_English.pdf"
      },
      "ja23-p1": {
        "title": "JEE (Advanced) 2023 Paper 1 (English)",
        "body": "JEE (Advanced) archive",
        "date": "2023",
        "url": "https://jeeadv.ac.in/past_qps/2023_1_English.pdf"
      },
      "ja23-p2": {
        "title": "JEE (Advanced) 2023 Paper 2 (English)",
        "body": "JEE (Advanced) archive",
        "date": "2023",
        "url": "https://jeeadv.ac.in/past_qps/2023_2_English.pdf"
      }
    },
    "exam": {
      "conductingBody": "Joint Admission Board; organising institute IIT Delhi for 2027 (IIT Roorkee for 2026)",
      "mode": "cbt",
      "date": {
        "2027": "2027-05-23",
        "2026": "2026-05-17"
      },
      "schedule2026": {
        "p1": "09:00-12:00 IST",
        "p2": "14:30-17:30 IST",
        "pwdExtraMinutesPerPaper": 60
      },
      "bothPapersCompulsory": true,
      "languages": [
        "en",
        "hi"
      ],
      "languageRule": "Both English and Hindi; switch any time during the exam; English prevails.",
      "eligibility2027": {
        "jeeMainRank": "top 2,50,000 in JEE (Main) 2027 Paper 1",
        "bornOnOrAfter": "2002-10-01 (1997-10-01 for SC, ST, PwD)",
        "maxAttempts": "2 in two consecutive years",
        "classXIIFirstAppearance": [
          2026,
          2027
        ]
      },
      "markingDisclosure": "The brochure does not publish the pattern; details are given in the instructions at the time of examination.",
      "source": [
        "ja27-home",
        "ja27-elig",
        "ja26-ib"
      ],
      "verifiedOn": "2026-11-13"
    },
    "onboarding": {
      "stage": {
        "options": [
          "class12",
          "dropper"
        ],
        "levelPrior": {
          "class12": "medium",
          "dropper": "medium-hard"
        }
      },
      "examDate": true,
      "target": {
        "kind": "marks",
        "min": 0,
        "max": 360
      }
    },
    "variants": [
      {
        "id": "2026",
        "name": "JEE Advanced 2026 pattern",
        "default": true,
        "papers": [
          {
            "id": "p1",
            "minutes": 180,
            "questionsPerSubject": 16,
            "marksPerSubject": 60,
            "sections": [
              {
                "id": "p1-math-s1",
                "name": "Mathematics Section 1",
                "subject": "math",
                "count": 4,
                "qtype": [
                  "mcq-single"
                ],
                "options": 4,
                "marking": "jadv-single-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p1-math-s2",
                "name": "Mathematics Section 2",
                "subject": "math",
                "count": 4,
                "qtype": [
                  "mcq-multi"
                ],
                "options": 4,
                "marking": "jadv-multi-1",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p1-math-s3",
                "name": "Mathematics Section 3",
                "subject": "math",
                "count": 4,
                "qtype": [
                  "numeric"
                ],
                "numeric": {
                  "decimals": 2,
                  "rounding": "truncate-or-round-to-2dp"
                },
                "marking": "jadv-num-4",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p1-math-s4",
                "name": "Mathematics Section 4",
                "subject": "math",
                "count": 4,
                "qtype": [
                  "match-list"
                ],
                "options": 4,
                "matchList": {
                  "listI": 4,
                  "listII": 5
                },
                "marking": "jadv-match-4",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p1-phy-s1",
                "name": "Physics Section 1",
                "subject": "phy",
                "count": 4,
                "qtype": [
                  "mcq-single"
                ],
                "options": 4,
                "marking": "jadv-single-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p1-phy-s2",
                "name": "Physics Section 2",
                "subject": "phy",
                "count": 4,
                "qtype": [
                  "mcq-multi"
                ],
                "options": 4,
                "marking": "jadv-multi-1",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p1-phy-s3",
                "name": "Physics Section 3",
                "subject": "phy",
                "count": 4,
                "qtype": [
                  "numeric"
                ],
                "numeric": {
                  "decimals": 2,
                  "rounding": "truncate-or-round-to-2dp"
                },
                "marking": "jadv-num-4",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p1-phy-s4",
                "name": "Physics Section 4",
                "subject": "phy",
                "count": 4,
                "qtype": [
                  "match-list"
                ],
                "options": 4,
                "matchList": {
                  "listI": 4,
                  "listII": 5
                },
                "marking": "jadv-match-4",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p1-chem-s1",
                "name": "Chemistry Section 1",
                "subject": "chem",
                "count": 4,
                "qtype": [
                  "mcq-single"
                ],
                "options": 4,
                "marking": "jadv-single-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p1-chem-s2",
                "name": "Chemistry Section 2",
                "subject": "chem",
                "count": 4,
                "qtype": [
                  "mcq-multi"
                ],
                "options": 4,
                "marking": "jadv-multi-1",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p1-chem-s3",
                "name": "Chemistry Section 3",
                "subject": "chem",
                "count": 4,
                "qtype": [
                  "numeric"
                ],
                "numeric": {
                  "decimals": 2,
                  "rounding": "truncate-or-round-to-2dp"
                },
                "marking": "jadv-num-4",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p1-chem-s4",
                "name": "Chemistry Section 4",
                "subject": "chem",
                "count": 4,
                "qtype": [
                  "match-list"
                ],
                "options": 4,
                "matchList": {
                  "listI": 4,
                  "listII": 5
                },
                "marking": "jadv-match-4",
                "attemptRule": {
                  "compulsory": 4
                }
              }
            ],
            "source": [
              "ja26-p1"
            ],
            "verifiedOn": "2026-11-13"
          },
          {
            "id": "p2",
            "minutes": 180,
            "questionsPerSubject": 18,
            "marksPerSubject": 60,
            "sections": [
              {
                "id": "p2-math-s1",
                "name": "Mathematics Section 1",
                "subject": "math",
                "count": 4,
                "qtype": [
                  "mcq-single"
                ],
                "options": 4,
                "marking": "jadv-single-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p2-math-s2",
                "name": "Mathematics Section 2",
                "subject": "math",
                "count": 5,
                "qtype": [
                  "mcq-multi"
                ],
                "options": 4,
                "marking": "jadv-multi-1",
                "attemptRule": {
                  "compulsory": 5
                }
              },
              {
                "id": "p2-math-s3",
                "name": "Mathematics Section 3",
                "subject": "math",
                "count": 5,
                "qtype": [
                  "numeric"
                ],
                "numeric": {
                  "decimals": 2,
                  "rounding": "truncate-or-round-to-2dp"
                },
                "marking": "jadv-num-4",
                "attemptRule": {
                  "compulsory": 5
                }
              },
              {
                "id": "p2-math-s4",
                "name": "Mathematics Section 4",
                "subject": "math",
                "count": 4,
                "qtype": [
                  "set"
                ],
                "set": {
                  "stems": 2,
                  "perStem": 2,
                  "childQtype": "numeric",
                  "stemWord": "question stem"
                },
                "numeric": {
                  "decimals": 2,
                  "rounding": "truncate-or-round-to-2dp"
                },
                "marking": "jadv-num-2",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p2-phy-s1",
                "name": "Physics Section 1",
                "subject": "phy",
                "count": 4,
                "qtype": [
                  "mcq-single"
                ],
                "options": 4,
                "marking": "jadv-single-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p2-phy-s2",
                "name": "Physics Section 2",
                "subject": "phy",
                "count": 5,
                "qtype": [
                  "mcq-multi"
                ],
                "options": 4,
                "marking": "jadv-multi-1",
                "attemptRule": {
                  "compulsory": 5
                }
              },
              {
                "id": "p2-phy-s3",
                "name": "Physics Section 3",
                "subject": "phy",
                "count": 5,
                "qtype": [
                  "numeric"
                ],
                "numeric": {
                  "decimals": 2,
                  "rounding": "truncate-or-round-to-2dp"
                },
                "marking": "jadv-num-4",
                "attemptRule": {
                  "compulsory": 5
                }
              },
              {
                "id": "p2-phy-s4",
                "name": "Physics Section 4",
                "subject": "phy",
                "count": 4,
                "qtype": [
                  "set"
                ],
                "set": {
                  "stems": 2,
                  "perStem": 2,
                  "childQtype": "numeric",
                  "stemWord": "question stem"
                },
                "numeric": {
                  "decimals": 2,
                  "rounding": "truncate-or-round-to-2dp"
                },
                "marking": "jadv-num-2",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p2-chem-s1",
                "name": "Chemistry Section 1",
                "subject": "chem",
                "count": 4,
                "qtype": [
                  "mcq-single"
                ],
                "options": 4,
                "marking": "jadv-single-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p2-chem-s2",
                "name": "Chemistry Section 2",
                "subject": "chem",
                "count": 5,
                "qtype": [
                  "mcq-multi"
                ],
                "options": 4,
                "marking": "jadv-multi-1",
                "attemptRule": {
                  "compulsory": 5
                }
              },
              {
                "id": "p2-chem-s3",
                "name": "Chemistry Section 3",
                "subject": "chem",
                "count": 5,
                "qtype": [
                  "numeric"
                ],
                "numeric": {
                  "decimals": 2,
                  "rounding": "truncate-or-round-to-2dp"
                },
                "marking": "jadv-num-4",
                "attemptRule": {
                  "compulsory": 5
                }
              },
              {
                "id": "p2-chem-s4",
                "name": "Chemistry Section 4",
                "subject": "chem",
                "count": 4,
                "qtype": [
                  "set"
                ],
                "set": {
                  "stems": 2,
                  "perStem": 2,
                  "childQtype": "numeric",
                  "stemWord": "question stem"
                },
                "numeric": {
                  "decimals": 2,
                  "rounding": "truncate-or-round-to-2dp"
                },
                "marking": "jadv-num-2",
                "attemptRule": {
                  "compulsory": 4
                }
              }
            ],
            "source": [
              "ja26-p2"
            ],
            "verifiedOn": "2026-11-13"
          }
        ],
        "totalQuestions": 102,
        "totalMarks": 360,
        "source": [
          "ja26-p1",
          "ja26-p2"
        ],
        "verifiedOn": "2026-11-13",
        "sectionScale": {
          "min": -21,
          "max": 120,
          "unit": "marks per subject (Paper 1 + Paper 2)",
          "derived": true
        },
        "totalScale": {
          "min": -63,
          "max": 360,
          "derived": true
        },
        "note": "Multi-correct negative mark changed to -1 (was -2 in 2023-2025); Paper 2 has 18 questions per subject with a +2 numeric set section."
      },
      {
        "id": "2025",
        "name": "JEE Advanced 2025 pattern",
        "default": false,
        "papers": [
          {
            "id": "p1",
            "minutes": 180,
            "questionsPerSubject": 16,
            "marksPerSubject": 60,
            "sections": [
              {
                "id": "p1-math-s1",
                "name": "Mathematics Section 1",
                "subject": "math",
                "count": 4,
                "qtype": [
                  "mcq-single"
                ],
                "options": 4,
                "marking": "jadv-single-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p1-math-s2",
                "name": "Mathematics Section 2",
                "subject": "math",
                "count": 3,
                "qtype": [
                  "mcq-multi"
                ],
                "options": 4,
                "marking": "jadv-multi-2",
                "attemptRule": {
                  "compulsory": 3
                }
              },
              {
                "id": "p1-math-s3",
                "name": "Mathematics Section 3",
                "subject": "math",
                "count": 6,
                "qtype": [
                  "numeric"
                ],
                "numeric": {
                  "decimals": 2,
                  "rounding": "truncate-or-round-to-2dp"
                },
                "marking": "jadv-num-4",
                "attemptRule": {
                  "compulsory": 6
                }
              },
              {
                "id": "p1-math-s4",
                "name": "Mathematics Section 4",
                "subject": "math",
                "count": 3,
                "qtype": [
                  "match-list"
                ],
                "options": 4,
                "matchList": {
                  "listI": 4,
                  "listII": 5
                },
                "marking": "jadv-match-4",
                "attemptRule": {
                  "compulsory": 3
                }
              },
              {
                "id": "p1-phy-s1",
                "name": "Physics Section 1",
                "subject": "phy",
                "count": 4,
                "qtype": [
                  "mcq-single"
                ],
                "options": 4,
                "marking": "jadv-single-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p1-phy-s2",
                "name": "Physics Section 2",
                "subject": "phy",
                "count": 3,
                "qtype": [
                  "mcq-multi"
                ],
                "options": 4,
                "marking": "jadv-multi-2",
                "attemptRule": {
                  "compulsory": 3
                }
              },
              {
                "id": "p1-phy-s3",
                "name": "Physics Section 3",
                "subject": "phy",
                "count": 6,
                "qtype": [
                  "numeric"
                ],
                "numeric": {
                  "decimals": 2,
                  "rounding": "truncate-or-round-to-2dp"
                },
                "marking": "jadv-num-4",
                "attemptRule": {
                  "compulsory": 6
                }
              },
              {
                "id": "p1-phy-s4",
                "name": "Physics Section 4",
                "subject": "phy",
                "count": 3,
                "qtype": [
                  "match-list"
                ],
                "options": 4,
                "matchList": {
                  "listI": 4,
                  "listII": 5
                },
                "marking": "jadv-match-4",
                "attemptRule": {
                  "compulsory": 3
                }
              },
              {
                "id": "p1-chem-s1",
                "name": "Chemistry Section 1",
                "subject": "chem",
                "count": 4,
                "qtype": [
                  "mcq-single"
                ],
                "options": 4,
                "marking": "jadv-single-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p1-chem-s2",
                "name": "Chemistry Section 2",
                "subject": "chem",
                "count": 3,
                "qtype": [
                  "mcq-multi"
                ],
                "options": 4,
                "marking": "jadv-multi-2",
                "attemptRule": {
                  "compulsory": 3
                }
              },
              {
                "id": "p1-chem-s3",
                "name": "Chemistry Section 3",
                "subject": "chem",
                "count": 6,
                "qtype": [
                  "numeric"
                ],
                "numeric": {
                  "decimals": 2,
                  "rounding": "truncate-or-round-to-2dp"
                },
                "marking": "jadv-num-4",
                "attemptRule": {
                  "compulsory": 6
                }
              },
              {
                "id": "p1-chem-s4",
                "name": "Chemistry Section 4",
                "subject": "chem",
                "count": 3,
                "qtype": [
                  "match-list"
                ],
                "options": 4,
                "matchList": {
                  "listI": 4,
                  "listII": 5
                },
                "marking": "jadv-match-4",
                "attemptRule": {
                  "compulsory": 3
                }
              }
            ],
            "source": [
              "ja25-p1"
            ],
            "verifiedOn": "2026-11-13"
          },
          {
            "id": "p2",
            "minutes": 180,
            "questionsPerSubject": 16,
            "marksPerSubject": 60,
            "sections": [
              {
                "id": "p2-math-s1",
                "name": "Mathematics Section 1",
                "subject": "math",
                "count": 4,
                "qtype": [
                  "mcq-single"
                ],
                "options": 4,
                "marking": "jadv-single-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p2-math-s2",
                "name": "Mathematics Section 2",
                "subject": "math",
                "count": 4,
                "qtype": [
                  "mcq-multi"
                ],
                "options": 4,
                "marking": "jadv-multi-2",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p2-math-s3",
                "name": "Mathematics Section 3",
                "subject": "math",
                "count": 8,
                "qtype": [
                  "numeric"
                ],
                "numeric": {
                  "decimals": 2,
                  "rounding": "truncate-or-round-to-2dp"
                },
                "marking": "jadv-num-4",
                "attemptRule": {
                  "compulsory": 8
                }
              },
              {
                "id": "p2-phy-s1",
                "name": "Physics Section 1",
                "subject": "phy",
                "count": 4,
                "qtype": [
                  "mcq-single"
                ],
                "options": 4,
                "marking": "jadv-single-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p2-phy-s2",
                "name": "Physics Section 2",
                "subject": "phy",
                "count": 4,
                "qtype": [
                  "mcq-multi"
                ],
                "options": 4,
                "marking": "jadv-multi-2",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p2-phy-s3",
                "name": "Physics Section 3",
                "subject": "phy",
                "count": 8,
                "qtype": [
                  "numeric"
                ],
                "numeric": {
                  "decimals": 2,
                  "rounding": "truncate-or-round-to-2dp"
                },
                "marking": "jadv-num-4",
                "attemptRule": {
                  "compulsory": 8
                }
              },
              {
                "id": "p2-chem-s1",
                "name": "Chemistry Section 1",
                "subject": "chem",
                "count": 4,
                "qtype": [
                  "mcq-single"
                ],
                "options": 4,
                "marking": "jadv-single-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p2-chem-s2",
                "name": "Chemistry Section 2",
                "subject": "chem",
                "count": 4,
                "qtype": [
                  "mcq-multi"
                ],
                "options": 4,
                "marking": "jadv-multi-2",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p2-chem-s3",
                "name": "Chemistry Section 3",
                "subject": "chem",
                "count": 8,
                "qtype": [
                  "numeric"
                ],
                "numeric": {
                  "decimals": 2,
                  "rounding": "truncate-or-round-to-2dp"
                },
                "marking": "jadv-num-4",
                "attemptRule": {
                  "compulsory": 8
                }
              }
            ],
            "source": [
              "ja25-p2"
            ],
            "verifiedOn": "2026-11-13"
          }
        ],
        "totalQuestions": 96,
        "totalMarks": 360,
        "source": [
          "ja25-p1",
          "ja25-p2"
        ],
        "verifiedOn": "2026-11-13",
        "sectionScale": {
          "min": -25,
          "max": 120,
          "unit": "marks per subject (Paper 1 + Paper 2)",
          "derived": true
        },
        "totalScale": {
          "min": -75,
          "max": 360,
          "derived": true
        }
      },
      {
        "id": "2024",
        "name": "JEE Advanced 2024 pattern",
        "default": false,
        "papers": [
          {
            "id": "p1",
            "minutes": 180,
            "questionsPerSubject": 17,
            "marksPerSubject": 60,
            "sections": [
              {
                "id": "p1-math-s1",
                "name": "Mathematics Section 1",
                "subject": "math",
                "count": 4,
                "qtype": [
                  "mcq-single"
                ],
                "options": 4,
                "marking": "jadv-single-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p1-math-s2",
                "name": "Mathematics Section 2",
                "subject": "math",
                "count": 3,
                "qtype": [
                  "mcq-multi"
                ],
                "options": 4,
                "marking": "jadv-multi-2",
                "attemptRule": {
                  "compulsory": 3
                }
              },
              {
                "id": "p1-math-s3",
                "name": "Mathematics Section 3",
                "subject": "math",
                "count": 6,
                "qtype": [
                  "numeric"
                ],
                "numeric": {
                  "integer": true,
                  "nonNegative": true
                },
                "marking": "jadv-int-4",
                "attemptRule": {
                  "compulsory": 6
                }
              },
              {
                "id": "p1-math-s4",
                "name": "Mathematics Section 4",
                "subject": "math",
                "count": 4,
                "qtype": [
                  "match-list"
                ],
                "options": 4,
                "matchList": {
                  "listI": 4,
                  "listII": 5
                },
                "marking": "jadv-match-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p1-phy-s1",
                "name": "Physics Section 1",
                "subject": "phy",
                "count": 4,
                "qtype": [
                  "mcq-single"
                ],
                "options": 4,
                "marking": "jadv-single-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p1-phy-s2",
                "name": "Physics Section 2",
                "subject": "phy",
                "count": 3,
                "qtype": [
                  "mcq-multi"
                ],
                "options": 4,
                "marking": "jadv-multi-2",
                "attemptRule": {
                  "compulsory": 3
                }
              },
              {
                "id": "p1-phy-s3",
                "name": "Physics Section 3",
                "subject": "phy",
                "count": 6,
                "qtype": [
                  "numeric"
                ],
                "numeric": {
                  "integer": true,
                  "nonNegative": true
                },
                "marking": "jadv-int-4",
                "attemptRule": {
                  "compulsory": 6
                }
              },
              {
                "id": "p1-phy-s4",
                "name": "Physics Section 4",
                "subject": "phy",
                "count": 4,
                "qtype": [
                  "match-list"
                ],
                "options": 4,
                "matchList": {
                  "listI": 4,
                  "listII": 5
                },
                "marking": "jadv-match-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p1-chem-s1",
                "name": "Chemistry Section 1",
                "subject": "chem",
                "count": 4,
                "qtype": [
                  "mcq-single"
                ],
                "options": 4,
                "marking": "jadv-single-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p1-chem-s2",
                "name": "Chemistry Section 2",
                "subject": "chem",
                "count": 3,
                "qtype": [
                  "mcq-multi"
                ],
                "options": 4,
                "marking": "jadv-multi-2",
                "attemptRule": {
                  "compulsory": 3
                }
              },
              {
                "id": "p1-chem-s3",
                "name": "Chemistry Section 3",
                "subject": "chem",
                "count": 6,
                "qtype": [
                  "numeric"
                ],
                "numeric": {
                  "integer": true,
                  "nonNegative": true
                },
                "marking": "jadv-int-4",
                "attemptRule": {
                  "compulsory": 6
                }
              },
              {
                "id": "p1-chem-s4",
                "name": "Chemistry Section 4",
                "subject": "chem",
                "count": 4,
                "qtype": [
                  "match-list"
                ],
                "options": 4,
                "matchList": {
                  "listI": 4,
                  "listII": 5
                },
                "marking": "jadv-match-3",
                "attemptRule": {
                  "compulsory": 4
                }
              }
            ],
            "source": [
              "ja24-p1"
            ],
            "verifiedOn": "2026-11-13"
          },
          {
            "id": "p2",
            "minutes": 180,
            "questionsPerSubject": 17,
            "marksPerSubject": 60,
            "sections": [
              {
                "id": "p2-math-s1",
                "name": "Mathematics Section 1",
                "subject": "math",
                "count": 4,
                "qtype": [
                  "mcq-single"
                ],
                "options": 4,
                "marking": "jadv-single-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p2-math-s2",
                "name": "Mathematics Section 2",
                "subject": "math",
                "count": 3,
                "qtype": [
                  "mcq-multi"
                ],
                "options": 4,
                "marking": "jadv-multi-2",
                "attemptRule": {
                  "compulsory": 3
                }
              },
              {
                "id": "p2-math-s3",
                "name": "Mathematics Section 3",
                "subject": "math",
                "count": 6,
                "qtype": [
                  "numeric"
                ],
                "numeric": {
                  "integer": true,
                  "nonNegative": true
                },
                "marking": "jadv-int-4",
                "attemptRule": {
                  "compulsory": 6
                }
              },
              {
                "id": "p2-math-s4",
                "name": "Mathematics Section 4",
                "subject": "math",
                "count": 4,
                "qtype": [
                  "set"
                ],
                "set": {
                  "stems": 2,
                  "perStem": 2,
                  "childQtype": "numeric",
                  "stemWord": "paragraph"
                },
                "numeric": {
                  "decimals": 2,
                  "rounding": "truncate-or-round-to-2dp"
                },
                "marking": "jadv-num-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p2-phy-s1",
                "name": "Physics Section 1",
                "subject": "phy",
                "count": 4,
                "qtype": [
                  "mcq-single"
                ],
                "options": 4,
                "marking": "jadv-single-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p2-phy-s2",
                "name": "Physics Section 2",
                "subject": "phy",
                "count": 3,
                "qtype": [
                  "mcq-multi"
                ],
                "options": 4,
                "marking": "jadv-multi-2",
                "attemptRule": {
                  "compulsory": 3
                }
              },
              {
                "id": "p2-phy-s3",
                "name": "Physics Section 3",
                "subject": "phy",
                "count": 6,
                "qtype": [
                  "numeric"
                ],
                "numeric": {
                  "integer": true,
                  "nonNegative": true
                },
                "marking": "jadv-int-4",
                "attemptRule": {
                  "compulsory": 6
                }
              },
              {
                "id": "p2-phy-s4",
                "name": "Physics Section 4",
                "subject": "phy",
                "count": 4,
                "qtype": [
                  "set"
                ],
                "set": {
                  "stems": 2,
                  "perStem": 2,
                  "childQtype": "numeric",
                  "stemWord": "paragraph"
                },
                "numeric": {
                  "decimals": 2,
                  "rounding": "truncate-or-round-to-2dp"
                },
                "marking": "jadv-num-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p2-chem-s1",
                "name": "Chemistry Section 1",
                "subject": "chem",
                "count": 4,
                "qtype": [
                  "mcq-single"
                ],
                "options": 4,
                "marking": "jadv-single-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p2-chem-s2",
                "name": "Chemistry Section 2",
                "subject": "chem",
                "count": 3,
                "qtype": [
                  "mcq-multi"
                ],
                "options": 4,
                "marking": "jadv-multi-2",
                "attemptRule": {
                  "compulsory": 3
                }
              },
              {
                "id": "p2-chem-s3",
                "name": "Chemistry Section 3",
                "subject": "chem",
                "count": 6,
                "qtype": [
                  "numeric"
                ],
                "numeric": {
                  "integer": true,
                  "nonNegative": true
                },
                "marking": "jadv-int-4",
                "attemptRule": {
                  "compulsory": 6
                }
              },
              {
                "id": "p2-chem-s4",
                "name": "Chemistry Section 4",
                "subject": "chem",
                "count": 4,
                "qtype": [
                  "set"
                ],
                "set": {
                  "stems": 2,
                  "perStem": 2,
                  "childQtype": "numeric",
                  "stemWord": "paragraph"
                },
                "numeric": {
                  "decimals": 2,
                  "rounding": "truncate-or-round-to-2dp"
                },
                "marking": "jadv-num-3",
                "attemptRule": {
                  "compulsory": 4
                }
              }
            ],
            "source": [
              "ja24-p2"
            ],
            "verifiedOn": "2026-11-13"
          }
        ],
        "totalQuestions": 102,
        "totalMarks": 360,
        "source": [
          "ja24-p1",
          "ja24-p2"
        ],
        "verifiedOn": "2026-11-13",
        "sectionScale": {
          "min": -24,
          "max": 120,
          "unit": "marks per subject (Paper 1 + Paper 2)",
          "derived": true
        },
        "totalScale": {
          "min": -72,
          "max": 360,
          "derived": true
        }
      },
      {
        "id": "2023",
        "name": "JEE Advanced 2023 pattern",
        "default": false,
        "papers": [
          {
            "id": "p1",
            "minutes": 180,
            "questionsPerSubject": 17,
            "marksPerSubject": 60,
            "sections": [
              {
                "id": "p1-math-s1",
                "name": "Mathematics Section 1",
                "subject": "math",
                "count": 3,
                "qtype": [
                  "mcq-multi"
                ],
                "options": 4,
                "marking": "jadv-multi-2",
                "attemptRule": {
                  "compulsory": 3
                }
              },
              {
                "id": "p1-math-s2",
                "name": "Mathematics Section 2",
                "subject": "math",
                "count": 4,
                "qtype": [
                  "mcq-single"
                ],
                "options": 4,
                "marking": "jadv-single-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p1-math-s3",
                "name": "Mathematics Section 3",
                "subject": "math",
                "count": 6,
                "qtype": [
                  "numeric"
                ],
                "numeric": {
                  "integer": true,
                  "nonNegative": true
                },
                "marking": "jadv-int-4",
                "attemptRule": {
                  "compulsory": 6
                }
              },
              {
                "id": "p1-math-s4",
                "name": "Mathematics Section 4",
                "subject": "math",
                "count": 4,
                "qtype": [
                  "match-list"
                ],
                "options": 4,
                "matchList": {
                  "listI": 4,
                  "listII": 5
                },
                "marking": "jadv-match-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p1-phy-s1",
                "name": "Physics Section 1",
                "subject": "phy",
                "count": 3,
                "qtype": [
                  "mcq-multi"
                ],
                "options": 4,
                "marking": "jadv-multi-2",
                "attemptRule": {
                  "compulsory": 3
                }
              },
              {
                "id": "p1-phy-s2",
                "name": "Physics Section 2",
                "subject": "phy",
                "count": 4,
                "qtype": [
                  "mcq-single"
                ],
                "options": 4,
                "marking": "jadv-single-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p1-phy-s3",
                "name": "Physics Section 3",
                "subject": "phy",
                "count": 6,
                "qtype": [
                  "numeric"
                ],
                "numeric": {
                  "integer": true,
                  "nonNegative": true
                },
                "marking": "jadv-int-4",
                "attemptRule": {
                  "compulsory": 6
                }
              },
              {
                "id": "p1-phy-s4",
                "name": "Physics Section 4",
                "subject": "phy",
                "count": 4,
                "qtype": [
                  "match-list"
                ],
                "options": 4,
                "matchList": {
                  "listI": 4,
                  "listII": 5
                },
                "marking": "jadv-match-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p1-chem-s1",
                "name": "Chemistry Section 1",
                "subject": "chem",
                "count": 3,
                "qtype": [
                  "mcq-multi"
                ],
                "options": 4,
                "marking": "jadv-multi-2",
                "attemptRule": {
                  "compulsory": 3
                }
              },
              {
                "id": "p1-chem-s2",
                "name": "Chemistry Section 2",
                "subject": "chem",
                "count": 4,
                "qtype": [
                  "mcq-single"
                ],
                "options": 4,
                "marking": "jadv-single-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p1-chem-s3",
                "name": "Chemistry Section 3",
                "subject": "chem",
                "count": 6,
                "qtype": [
                  "numeric"
                ],
                "numeric": {
                  "integer": true,
                  "nonNegative": true
                },
                "marking": "jadv-int-4",
                "attemptRule": {
                  "compulsory": 6
                }
              },
              {
                "id": "p1-chem-s4",
                "name": "Chemistry Section 4",
                "subject": "chem",
                "count": 4,
                "qtype": [
                  "match-list"
                ],
                "options": 4,
                "matchList": {
                  "listI": 4,
                  "listII": 5
                },
                "marking": "jadv-match-3",
                "attemptRule": {
                  "compulsory": 4
                }
              }
            ],
            "source": [
              "ja23-p1"
            ],
            "verifiedOn": "2026-11-13"
          },
          {
            "id": "p2",
            "minutes": 180,
            "questionsPerSubject": 17,
            "marksPerSubject": 60,
            "sections": [
              {
                "id": "p2-math-s1",
                "name": "Mathematics Section 1",
                "subject": "math",
                "count": 4,
                "qtype": [
                  "mcq-single"
                ],
                "options": 4,
                "marking": "jadv-single-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p2-math-s2",
                "name": "Mathematics Section 2",
                "subject": "math",
                "count": 3,
                "qtype": [
                  "mcq-multi"
                ],
                "options": 4,
                "marking": "jadv-multi-2",
                "attemptRule": {
                  "compulsory": 3
                }
              },
              {
                "id": "p2-math-s3",
                "name": "Mathematics Section 3",
                "subject": "math",
                "count": 6,
                "qtype": [
                  "numeric"
                ],
                "numeric": {
                  "integer": true,
                  "nonNegative": true
                },
                "marking": "jadv-int-4",
                "attemptRule": {
                  "compulsory": 6
                }
              },
              {
                "id": "p2-math-s4",
                "name": "Mathematics Section 4",
                "subject": "math",
                "count": 4,
                "qtype": [
                  "set"
                ],
                "set": {
                  "stems": 2,
                  "perStem": 2,
                  "childQtype": "numeric",
                  "stemWord": "paragraph"
                },
                "numeric": {
                  "decimals": 2,
                  "rounding": "truncate-or-round-to-2dp"
                },
                "marking": "jadv-num-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p2-phy-s1",
                "name": "Physics Section 1",
                "subject": "phy",
                "count": 4,
                "qtype": [
                  "mcq-single"
                ],
                "options": 4,
                "marking": "jadv-single-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p2-phy-s2",
                "name": "Physics Section 2",
                "subject": "phy",
                "count": 3,
                "qtype": [
                  "mcq-multi"
                ],
                "options": 4,
                "marking": "jadv-multi-2",
                "attemptRule": {
                  "compulsory": 3
                }
              },
              {
                "id": "p2-phy-s3",
                "name": "Physics Section 3",
                "subject": "phy",
                "count": 6,
                "qtype": [
                  "numeric"
                ],
                "numeric": {
                  "integer": true,
                  "nonNegative": true
                },
                "marking": "jadv-int-4",
                "attemptRule": {
                  "compulsory": 6
                }
              },
              {
                "id": "p2-phy-s4",
                "name": "Physics Section 4",
                "subject": "phy",
                "count": 4,
                "qtype": [
                  "set"
                ],
                "set": {
                  "stems": 2,
                  "perStem": 2,
                  "childQtype": "numeric",
                  "stemWord": "paragraph"
                },
                "numeric": {
                  "decimals": 2,
                  "rounding": "truncate-or-round-to-2dp"
                },
                "marking": "jadv-num-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p2-chem-s1",
                "name": "Chemistry Section 1",
                "subject": "chem",
                "count": 4,
                "qtype": [
                  "mcq-single"
                ],
                "options": 4,
                "marking": "jadv-single-3",
                "attemptRule": {
                  "compulsory": 4
                }
              },
              {
                "id": "p2-chem-s2",
                "name": "Chemistry Section 2",
                "subject": "chem",
                "count": 3,
                "qtype": [
                  "mcq-multi"
                ],
                "options": 4,
                "marking": "jadv-multi-2",
                "attemptRule": {
                  "compulsory": 3
                }
              },
              {
                "id": "p2-chem-s3",
                "name": "Chemistry Section 3",
                "subject": "chem",
                "count": 6,
                "qtype": [
                  "numeric"
                ],
                "numeric": {
                  "integer": true,
                  "nonNegative": true
                },
                "marking": "jadv-int-4",
                "attemptRule": {
                  "compulsory": 6
                }
              },
              {
                "id": "p2-chem-s4",
                "name": "Chemistry Section 4",
                "subject": "chem",
                "count": 4,
                "qtype": [
                  "set"
                ],
                "set": {
                  "stems": 2,
                  "perStem": 2,
                  "childQtype": "numeric",
                  "stemWord": "paragraph"
                },
                "numeric": {
                  "decimals": 2,
                  "rounding": "truncate-or-round-to-2dp"
                },
                "marking": "jadv-num-3",
                "attemptRule": {
                  "compulsory": 4
                }
              }
            ],
            "source": [
              "ja23-p2"
            ],
            "verifiedOn": "2026-11-13"
          }
        ],
        "totalQuestions": 102,
        "totalMarks": 360,
        "source": [
          "ja23-p1",
          "ja23-p2"
        ],
        "verifiedOn": "2026-11-13",
        "sectionScale": {
          "min": -24,
          "max": 120,
          "unit": "marks per subject (Paper 1 + Paper 2)",
          "derived": true
        },
        "totalScale": {
          "min": -72,
          "max": 360,
          "derived": true
        }
      }
    ],
    "syllabus": {
      "banks": [
        "math-in",
        "phy",
        "chem"
      ],
      "bankFiles": {
        "math-in": "content/math-in/syllabus.json",
        "phy": "content/phy/syllabus.json",
        "chem": "content/chem/syllabus.json"
      },
      "weighting": {
        "estimated": true,
        "official": false,
        "method": "Not published by the conducting body. Estimated as the chapter's share of this pack's in-syllabus topics within its subject (topics = clauses of the official syllabus, see content/<bank>/syllabus.json); to be replaced by question-count shares once official papers are tagged.",
        "verifiedOn": "2026-11-13"
      },
      "bands": {
        "meaning": "band = [min, max] item toughness (question schema difficulty.toughness, 1-5) drawn for this pack's chapter; a platform choice, not an exam fact",
        "default": [
          3,
          5
        ]
      },
      "subjects": [
        {
          "id": "math",
          "bank": "math-in",
          "name": "Mathematics",
          "topics": [
            "math-in.sets-relations-functions",
            "math-in.complex-numbers",
            "math-in.quadratic-equations",
            "math-in.logarithms",
            "math-in.matrices-determinants",
            "math-in.permutations-combinations",
            "math-in.binomial-theorem",
            "math-in.sequences-series",
            "math-in.limits-continuity",
            "math-in.differentiation",
            "math-in.applications-of-derivatives",
            "math-in.indefinite-integrals",
            "math-in.definite-integrals",
            "math-in.differential-equations",
            "math-in.straight-lines",
            "math-in.circles",
            "math-in.conic-sections",
            "math-in.vectors",
            "math-in.3d-geometry",
            "math-in.trigonometry",
            "math-in.inverse-trigonometry",
            "math-in.statistics",
            "math-in.probability"
          ]
        },
        {
          "id": "phy",
          "bank": "phy",
          "name": "Physics",
          "topics": [
            "phy.units-measurements",
            "phy.kinematics",
            "phy.laws-of-motion",
            "phy.work-energy-power",
            "phy.rotational-motion",
            "phy.gravitation",
            "phy.solids-fluids",
            "phy.thermal-properties",
            "phy.thermodynamics",
            "phy.kinetic-theory",
            "phy.oscillations",
            "phy.waves",
            "phy.electrostatics",
            "phy.current-electricity",
            "phy.magnetic-effects",
            "phy.emi-ac",
            "phy.em-waves",
            "phy.ray-optics",
            "phy.wave-optics",
            "phy.dual-nature",
            "phy.atoms-nuclei",
            "phy.experimental-skills"
          ]
        },
        {
          "id": "chem",
          "bank": "chem",
          "name": "Chemistry",
          "topics": [
            "chem.basic-concepts",
            "chem.states-of-matter",
            "chem.atomic-structure",
            "chem.chemical-bonding",
            "chem.thermodynamics",
            "chem.solutions",
            "chem.equilibrium",
            "chem.redox-electrochemistry",
            "chem.kinetics",
            "chem.solid-state",
            "chem.surface-chemistry",
            "chem.periodicity",
            "chem.hydrogen",
            "chem.s-block",
            "chem.p-block",
            "chem.d-f-block",
            "chem.coordination",
            "chem.metallurgy",
            "chem.environmental",
            "chem.purification-characterisation",
            "chem.goc",
            "chem.hydrocarbons",
            "chem.haloalkanes",
            "chem.oxygen-compounds",
            "chem.nitrogen-compounds",
            "chem.biomolecules",
            "chem.polymers",
            "chem.everyday-life",
            "chem.practical"
          ]
        }
      ],
      "sections": [
        {
          "id": "math",
          "name": "Mathematics",
          "subjects": [
            "math"
          ],
          "domains": [
            {
              "id": "math-algebra",
              "name": "Algebra",
              "topics": [
                {
                  "id": "math-in.sets-relations-functions",
                  "subject": "math",
                  "name": "Sets, Relations and Functions",
                  "class": 11,
                  "weight": 0.065,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 4
                },
                {
                  "id": "math-in.complex-numbers",
                  "subject": "math",
                  "name": "Complex Numbers",
                  "class": 11,
                  "weight": 0.048,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 3
                },
                {
                  "id": "math-in.quadratic-equations",
                  "subject": "math",
                  "name": "Quadratic Equations",
                  "class": 11,
                  "weight": 0.048,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 3
                },
                {
                  "id": "math-in.logarithms",
                  "subject": "math",
                  "name": "Logarithms",
                  "class": 11,
                  "weight": 0.016,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 1
                },
                {
                  "id": "math-in.matrices-determinants",
                  "subject": "math",
                  "name": "Matrices and Determinants",
                  "class": 12,
                  "weight": 0.065,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 4
                },
                {
                  "id": "math-in.permutations-combinations",
                  "subject": "math",
                  "name": "Permutations and Combinations",
                  "class": 11,
                  "weight": 0.032,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 2
                },
                {
                  "id": "math-in.binomial-theorem",
                  "subject": "math",
                  "name": "Binomial Theorem",
                  "class": 11,
                  "weight": 0.032,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 2
                },
                {
                  "id": "math-in.sequences-series",
                  "subject": "math",
                  "name": "Sequences and Series",
                  "class": 11,
                  "weight": 0.032,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 2
                }
              ]
            },
            {
              "id": "math-calculus",
              "name": "Calculus",
              "topics": [
                {
                  "id": "math-in.limits-continuity",
                  "subject": "math",
                  "name": "Limits and Continuity",
                  "class": 12,
                  "weight": 0.048,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 3
                },
                {
                  "id": "math-in.differentiation",
                  "subject": "math",
                  "name": "Differentiation",
                  "class": 12,
                  "weight": 0.016,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 1
                },
                {
                  "id": "math-in.applications-of-derivatives",
                  "subject": "math",
                  "name": "Applications of Derivatives",
                  "class": 12,
                  "weight": 0.083,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 5
                },
                {
                  "id": "math-in.indefinite-integrals",
                  "subject": "math",
                  "name": "Indefinite Integrals",
                  "class": 12,
                  "weight": 0.032,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 2
                },
                {
                  "id": "math-in.definite-integrals",
                  "subject": "math",
                  "name": "Definite Integrals and Areas",
                  "class": 12,
                  "weight": 0.048,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 3
                },
                {
                  "id": "math-in.differential-equations",
                  "subject": "math",
                  "name": "Differential Equations",
                  "class": 12,
                  "weight": 0.065,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 4
                }
              ]
            },
            {
              "id": "math-coordinate",
              "name": "Coordinate Geometry",
              "topics": [
                {
                  "id": "math-in.straight-lines",
                  "subject": "math",
                  "name": "Straight Lines",
                  "class": 11,
                  "weight": 0.065,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 4
                },
                {
                  "id": "math-in.circles",
                  "subject": "math",
                  "name": "Circles",
                  "class": 11,
                  "weight": 0.048,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 3
                },
                {
                  "id": "math-in.conic-sections",
                  "subject": "math",
                  "name": "Conic Sections",
                  "class": 11,
                  "weight": 0.065,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 4
                }
              ]
            },
            {
              "id": "math-vectors-3d",
              "name": "Vectors and 3D Geometry",
              "topics": [
                {
                  "id": "math-in.vectors",
                  "subject": "math",
                  "name": "Vector Algebra",
                  "class": 12,
                  "weight": 0.032,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 2
                },
                {
                  "id": "math-in.3d-geometry",
                  "subject": "math",
                  "name": "Three Dimensional Geometry",
                  "class": 12,
                  "weight": 0.048,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 3
                }
              ]
            },
            {
              "id": "math-trigonometry",
              "name": "Trigonometry",
              "topics": [
                {
                  "id": "math-in.trigonometry",
                  "subject": "math",
                  "name": "Trigonometry",
                  "class": 11,
                  "weight": 0.032,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 2
                },
                {
                  "id": "math-in.inverse-trigonometry",
                  "subject": "math",
                  "name": "Inverse Trigonometric Functions",
                  "class": 12,
                  "weight": 0.016,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 1
                }
              ]
            },
            {
              "id": "math-stats-prob",
              "name": "Statistics and Probability",
              "topics": [
                {
                  "id": "math-in.statistics",
                  "subject": "math",
                  "name": "Statistics",
                  "class": 11,
                  "weight": 0.016,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 1
                },
                {
                  "id": "math-in.probability",
                  "subject": "math",
                  "name": "Probability",
                  "class": 12,
                  "weight": 0.048,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 3
                }
              ]
            }
          ]
        },
        {
          "id": "phy",
          "name": "Physics",
          "subjects": [
            "phy"
          ],
          "domains": [
            {
              "id": "phy-mechanics",
              "name": "Mechanics",
              "topics": [
                {
                  "id": "phy.units-measurements",
                  "subject": "phy",
                  "name": "Units and Measurements",
                  "class": 11,
                  "weight": 0.032,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 3
                },
                {
                  "id": "phy.kinematics",
                  "subject": "phy",
                  "name": "Kinematics",
                  "class": 11,
                  "weight": 0.043,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 4,
                  "partial": true
                },
                {
                  "id": "phy.laws-of-motion",
                  "subject": "phy",
                  "name": "Laws of Motion",
                  "class": 11,
                  "weight": 0.053,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 5
                },
                {
                  "id": "phy.work-energy-power",
                  "subject": "phy",
                  "name": "Work, Energy and Power",
                  "class": 11,
                  "weight": 0.053,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 5
                },
                {
                  "id": "phy.rotational-motion",
                  "subject": "phy",
                  "name": "System of Particles and Rotational Motion",
                  "class": 11,
                  "weight": 0.062,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 6
                },
                {
                  "id": "phy.gravitation",
                  "subject": "phy",
                  "name": "Gravitation",
                  "class": 11,
                  "weight": 0.043,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 4
                }
              ]
            },
            {
              "id": "phy-matter-thermal",
              "name": "Properties of Matter and Thermal Physics",
              "topics": [
                {
                  "id": "phy.solids-fluids",
                  "subject": "phy",
                  "name": "Properties of Solids and Liquids",
                  "class": 11,
                  "weight": 0.053,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 5
                },
                {
                  "id": "phy.thermal-properties",
                  "subject": "phy",
                  "name": "Thermal Properties of Matter",
                  "class": 11,
                  "weight": 0.053,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 5
                },
                {
                  "id": "phy.thermodynamics",
                  "subject": "phy",
                  "name": "Thermodynamics",
                  "class": 11,
                  "weight": 0.043,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 4
                },
                {
                  "id": "phy.kinetic-theory",
                  "subject": "phy",
                  "name": "Kinetic Theory of Gases",
                  "class": 11,
                  "weight": 0.021,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 2,
                  "partial": true
                }
              ]
            },
            {
              "id": "phy-oscillations-waves",
              "name": "Oscillations and Waves",
              "topics": [
                {
                  "id": "phy.oscillations",
                  "subject": "phy",
                  "name": "Oscillations",
                  "class": 11,
                  "weight": 0.043,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 4
                },
                {
                  "id": "phy.waves",
                  "subject": "phy",
                  "name": "Waves",
                  "class": 11,
                  "weight": 0.064,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 6
                }
              ]
            },
            {
              "id": "phy-electromagnetism",
              "name": "Electricity and Magnetism",
              "topics": [
                {
                  "id": "phy.electrostatics",
                  "subject": "phy",
                  "name": "Electrostatics",
                  "class": 12,
                  "weight": 0.053,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 5,
                  "partial": true
                },
                {
                  "id": "phy.current-electricity",
                  "subject": "phy",
                  "name": "Current Electricity",
                  "class": 12,
                  "weight": 0.064,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 6
                },
                {
                  "id": "phy.magnetic-effects",
                  "subject": "phy",
                  "name": "Magnetic Effects of Current and Magnetism",
                  "class": 12,
                  "weight": 0.043,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 4,
                  "partial": true
                },
                {
                  "id": "phy.emi-ac",
                  "subject": "phy",
                  "name": "Electromagnetic Induction and Alternating Currents",
                  "class": 12,
                  "weight": 0.043,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 4,
                  "partial": true
                },
                {
                  "id": "phy.em-waves",
                  "subject": "phy",
                  "name": "Electromagnetic Waves",
                  "class": 12,
                  "weight": 0.021,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 2,
                  "partial": true
                }
              ]
            },
            {
              "id": "phy-optics",
              "name": "Optics",
              "topics": [
                {
                  "id": "phy.ray-optics",
                  "subject": "phy",
                  "name": "Ray Optics",
                  "class": 12,
                  "weight": 0.043,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 4,
                  "partial": true
                },
                {
                  "id": "phy.wave-optics",
                  "subject": "phy",
                  "name": "Wave Optics",
                  "class": 12,
                  "weight": 0.043,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 4
                }
              ]
            },
            {
              "id": "phy-modern",
              "name": "Modern Physics and Electronics",
              "topics": [
                {
                  "id": "phy.dual-nature",
                  "subject": "phy",
                  "name": "Dual Nature of Radiation and Matter",
                  "class": 12,
                  "weight": 0.021,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 2
                },
                {
                  "id": "phy.atoms-nuclei",
                  "subject": "phy",
                  "name": "Atoms and Nuclei",
                  "class": 12,
                  "weight": 0.053,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 5
                }
              ]
            },
            {
              "id": "phy-experimental",
              "name": "Experimental Skills",
              "topics": [
                {
                  "id": "phy.experimental-skills",
                  "subject": "phy",
                  "name": "Experimental Skills",
                  "class": null,
                  "weight": 0.053,
                  "estimated": true,
                  "band": [
                    2,
                    4
                  ],
                  "topicCount": 5,
                  "partial": true
                }
              ]
            }
          ]
        },
        {
          "id": "chem",
          "name": "Chemistry",
          "subjects": [
            "chem"
          ],
          "domains": [
            {
              "id": "chem-physical",
              "name": "Physical Chemistry",
              "topics": [
                {
                  "id": "chem.basic-concepts",
                  "subject": "chem",
                  "name": "Some Basic Concepts of Chemistry",
                  "class": 11,
                  "weight": 0.038,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 4
                },
                {
                  "id": "chem.states-of-matter",
                  "subject": "chem",
                  "name": "States of Matter: Gases and Liquids",
                  "class": 11,
                  "weight": 0.047,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 5
                },
                {
                  "id": "chem.atomic-structure",
                  "subject": "chem",
                  "name": "Atomic Structure",
                  "class": 11,
                  "weight": 0.038,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 4,
                  "partial": true
                },
                {
                  "id": "chem.chemical-bonding",
                  "subject": "chem",
                  "name": "Chemical Bonding and Molecular Structure",
                  "class": 11,
                  "weight": 0.047,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 5,
                  "partial": true
                },
                {
                  "id": "chem.thermodynamics",
                  "subject": "chem",
                  "name": "Chemical Thermodynamics",
                  "class": 11,
                  "weight": 0.047,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 5
                },
                {
                  "id": "chem.solutions",
                  "subject": "chem",
                  "name": "Solutions",
                  "class": 12,
                  "weight": 0.047,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 5
                },
                {
                  "id": "chem.equilibrium",
                  "subject": "chem",
                  "name": "Equilibrium",
                  "class": 11,
                  "weight": 0.057,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 6,
                  "partial": true
                },
                {
                  "id": "chem.redox-electrochemistry",
                  "subject": "chem",
                  "name": "Redox Reactions and Electrochemistry",
                  "class": 12,
                  "weight": 0.065,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 7
                },
                {
                  "id": "chem.kinetics",
                  "subject": "chem",
                  "name": "Chemical Kinetics",
                  "class": 12,
                  "weight": 0.047,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 5,
                  "partial": true
                },
                {
                  "id": "chem.solid-state",
                  "subject": "chem",
                  "name": "Solid State",
                  "class": 12,
                  "weight": 0.038,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 4
                },
                {
                  "id": "chem.surface-chemistry",
                  "subject": "chem",
                  "name": "Surface Chemistry",
                  "class": 12,
                  "weight": 0.028,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 3
                }
              ]
            },
            {
              "id": "chem-inorganic",
              "name": "Inorganic Chemistry",
              "topics": [
                {
                  "id": "chem.periodicity",
                  "subject": "chem",
                  "name": "Classification of Elements and Periodicity",
                  "class": 11,
                  "weight": 0.019,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 2
                },
                {
                  "id": "chem.hydrogen",
                  "subject": "chem",
                  "name": "Hydrogen",
                  "class": 11,
                  "weight": 0.019,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 2
                },
                {
                  "id": "chem.s-block",
                  "subject": "chem",
                  "name": "s-Block Elements",
                  "class": 11,
                  "weight": 0.019,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 2
                },
                {
                  "id": "chem.p-block",
                  "subject": "chem",
                  "name": "p-Block Elements",
                  "class": 12,
                  "weight": 0.038,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 4
                },
                {
                  "id": "chem.d-f-block",
                  "subject": "chem",
                  "name": "d- and f-Block Elements",
                  "class": 12,
                  "weight": 0.028,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 3
                },
                {
                  "id": "chem.coordination",
                  "subject": "chem",
                  "name": "Coordination Compounds",
                  "class": 12,
                  "weight": 0.038,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 4
                },
                {
                  "id": "chem.metallurgy",
                  "subject": "chem",
                  "name": "Isolation of Metals",
                  "class": 12,
                  "weight": 0.028,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 3
                },
                {
                  "id": "chem.environmental",
                  "subject": "chem",
                  "name": "Environmental Chemistry",
                  "class": 11,
                  "weight": 0.019,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 2
                }
              ]
            },
            {
              "id": "chem-organic",
              "name": "Organic Chemistry",
              "topics": [
                {
                  "id": "chem.purification-characterisation",
                  "subject": "chem",
                  "name": "Purification and Characterisation of Organic Compounds",
                  "class": 11,
                  "weight": 0.019,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 2,
                  "partial": true
                },
                {
                  "id": "chem.goc",
                  "subject": "chem",
                  "name": "Basic Principles of Organic Chemistry",
                  "class": 11,
                  "weight": 0.057,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 6,
                  "partial": true
                },
                {
                  "id": "chem.hydrocarbons",
                  "subject": "chem",
                  "name": "Hydrocarbons",
                  "class": 11,
                  "weight": 0.038,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 4
                },
                {
                  "id": "chem.haloalkanes",
                  "subject": "chem",
                  "name": "Organic Compounds Containing Halogens",
                  "class": 12,
                  "weight": 0.019,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 2,
                  "partial": true
                },
                {
                  "id": "chem.oxygen-compounds",
                  "subject": "chem",
                  "name": "Organic Compounds Containing Oxygen",
                  "class": 12,
                  "weight": 0.047,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 5
                },
                {
                  "id": "chem.nitrogen-compounds",
                  "subject": "chem",
                  "name": "Organic Compounds Containing Nitrogen",
                  "class": 12,
                  "weight": 0.028,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 3
                },
                {
                  "id": "chem.biomolecules",
                  "subject": "chem",
                  "name": "Biomolecules",
                  "class": 12,
                  "weight": 0.028,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 3,
                  "partial": true
                },
                {
                  "id": "chem.polymers",
                  "subject": "chem",
                  "name": "Polymers",
                  "class": 12,
                  "weight": 0.019,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 2
                },
                {
                  "id": "chem.everyday-life",
                  "subject": "chem",
                  "name": "Chemistry in Everyday Life",
                  "class": 12,
                  "weight": 0.019,
                  "estimated": true,
                  "band": [
                    3,
                    5
                  ],
                  "topicCount": 2
                },
                {
                  "id": "chem.practical",
                  "subject": "chem",
                  "name": "Principles of Practical Chemistry",
                  "class": null,
                  "weight": 0.019,
                  "estimated": true,
                  "band": [
                    2,
                    4
                  ],
                  "topicCount": 2,
                  "partial": true
                }
              ]
            }
          ]
        }
      ],
      "source": [
        "ja26-ib"
      ],
      "verifiedOn": "2026-11-13",
      "note": "JEE (Advanced) 2026 syllabus; the 2027 brochure (IIT Delhi) is not published yet."
    },
    "paper": {
      "mode": "cbt",
      "papers": 2,
      "minutesPerPaper": 180,
      "pwdMinutesPerPaper": 240,
      "subjectOrder": [
        "math",
        "phy",
        "chem"
      ],
      "sectionsFrom": "variants[].papers",
      "adaptivity": {
        "kind": "none"
      },
      "tools": {
        "calculator": "none",
        "referenceSheet": false,
        "periodicTable": false,
        "numericKeypad": "on-screen virtual"
      },
      "source": [
        "ja26-p1",
        "ja26-p2",
        "ja26-ib"
      ],
      "verifiedOn": "2026-11-13",
      "patternNote": { "en": "The pattern changes every year and is announced only in the instructions of the papers themselves; these are the 2026 papers." }
    },
    "marking": {
      "jadv-single-3": {
        "correct": 3,
        "wrong": -1,
        "blank": 0,
        "source": [
          "ja26-p1",
          "ja25-p1",
          "ja24-p1",
          "ja23-p1"
        ],
        "verifiedOn": "2026-11-13"
      },
      "jadv-multi-2": {
        "full": 4,
        "partial": [
          {
            "chosen": 3,
            "minCorrect": 4,
            "marks": 3
          },
          {
            "chosen": 2,
            "minCorrect": 3,
            "marks": 2
          },
          {
            "chosen": 1,
            "minCorrect": 2,
            "marks": 1
          }
        ],
        "partialNeedsAllChosenCorrect": true,
        "fullIf": "exactly the set of correct options is chosen",
        "blank": 0,
        "otherwise": -2,
        "text": "+4 only if all correct options chosen; +3 if all four options are correct but only three chosen; +2 if three or more options are correct but only two chosen, both correct; +1 if two or more options are correct but only one chosen and it is correct; 0 if unanswered; -2 in all other cases",
        "source": [
          "ja25-p1",
          "ja25-p2",
          "ja24-p1",
          "ja23-p1"
        ],
        "verifiedOn": "2026-11-13"
      },
      "jadv-multi-1": {
        "full": 4,
        "partial": [
          {
            "chosen": 3,
            "minCorrect": 4,
            "marks": 3
          },
          {
            "chosen": 2,
            "minCorrect": 3,
            "marks": 2
          },
          {
            "chosen": 1,
            "minCorrect": 2,
            "marks": 1
          }
        ],
        "partialNeedsAllChosenCorrect": true,
        "fullIf": "exactly the set of correct options is chosen",
        "blank": 0,
        "otherwise": -1,
        "text": "+4 only if all correct options chosen; +3 if all four options are correct but only three chosen; +2 if three or more options are correct but only two chosen, both correct; +1 if two or more options are correct but only one chosen and it is correct; 0 if unanswered; -1 in all other cases",
        "source": [
          "ja26-p1",
          "ja26-p2"
        ],
        "verifiedOn": "2026-11-13"
      },
      "jadv-int-4": {
        "correct": 4,
        "otherwise": 0,
        "answer": {
          "integer": true,
          "nonNegative": true
        },
        "source": [
          "ja24-p1",
          "ja23-p1"
        ],
        "verifiedOn": "2026-11-13"
      },
      "jadv-num-4": {
        "correct": 4,
        "otherwise": 0,
        "answer": {
          "decimals": 2,
          "rounding": "truncate/round-off to two decimal places"
        },
        "source": [
          "ja26-p1",
          "ja25-p1"
        ],
        "verifiedOn": "2026-11-13"
      },
      "jadv-num-3": {
        "correct": 3,
        "otherwise": 0,
        "answer": {
          "decimals": 2,
          "rounding": "truncate/round-off to two decimal places"
        },
        "source": [
          "ja24-p2",
          "ja23-p2"
        ],
        "verifiedOn": "2026-11-13"
      },
      "jadv-num-2": {
        "correct": 2,
        "otherwise": 0,
        "answer": {
          "decimals": 2,
          "rounding": "truncate/round-off to two decimal places"
        },
        "source": [
          "ja26-p2"
        ],
        "verifiedOn": "2026-11-13"
      },
      "jadv-match-4": {
        "correct": 4,
        "wrong": -1,
        "blank": 0,
        "source": [
          "ja26-p1",
          "ja25-p1"
        ],
        "verifiedOn": "2026-11-13"
      },
      "jadv-match-3": {
        "correct": 3,
        "wrong": -1,
        "blank": 0,
        "source": [
          "ja24-p1",
          "ja23-p1"
        ],
        "verifiedOn": "2026-11-13"
      },
      "dropped": {
        "rule": "full marks to ALL candidates, irrespective of negative marking",
        "source": [
          "ja26-ib"
        ],
        "verifiedOn": "2026-11-13"
      }
    },
    "scoring": {
      "model": "raw-marks",
      "scales": [
        {
          "id": "total",
          "min": -63,
          "max": 360,
          "variant": "2026"
        },
        {
          "id": "math",
          "min": -21,
          "max": 120
        },
        {
          "id": "phy",
          "min": -21,
          "max": 120
        },
        {
          "id": "chem",
          "min": -21,
          "max": 120
        }
      ],
      "aggregate": "subject marks = Paper 1 part + Paper 2 part; aggregate = sum of the three subjects; only candidates who sit both papers are ranked",
      "tieBreak": [
        "higher positive marks",
        "higher Mathematics marks",
        "higher Physics marks",
        "same rank"
      ],
      "qualifying": {
        "year": 2026,
        "rankLists": [
          {
            "list": "CRL",
            "subjectMinPct": 10.0,
            "aggregateMinPct": 35.0
          },
          {
            "list": "GEN-EWS",
            "subjectMinPct": 9.0,
            "aggregateMinPct": 31.5
          },
          {
            "list": "OBC-NCL",
            "subjectMinPct": 9.0,
            "aggregateMinPct": 31.5
          },
          {
            "list": "SC",
            "subjectMinPct": 5.0,
            "aggregateMinPct": 17.5
          },
          {
            "list": "ST",
            "subjectMinPct": 5.0,
            "aggregateMinPct": 17.5
          },
          {
            "list": "PwD (all categories)",
            "subjectMinPct": 5.0,
            "aggregateMinPct": 17.5
          },
          {
            "list": "Preparatory course",
            "subjectMinPct": 2.5,
            "aggregateMinPct": 8.75
          }
        ],
        "note": "aggregate minimum may be lowered by MHRD directive"
      },
      "bands": {
        "kind": "rank",
        "table": null,
        "label": "estimate"
      },
      "source": [
        "ja26-ib"
      ],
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
      "mixed": {
        "id": "mixed",
        "name": "Mixed"
      },
      "qtypeShare": {
        "mcq-single": 0.235,
        "mcq-multi": 0.265,
        "numeric": 0.382,
        "match-list": 0.118
      },
      "qtypeShareBasis": "derived from the 2026 papers (34 questions per subject: 8 single, 9 multi, 13 numeric incl. 4 in sets, 4 match-list)"
    },
    "levels": {
      "ladder": [
        "easy",
        "medium",
        "medium-hard",
        "hard"
      ],
      "default": "medium-hard"
    },
    "dashboard": {
      "series": [
        {
          "key": "phy",
          "color": "s1"
        },
        {
          "key": "chem",
          "color": "s2"
        },
        {
          "key": "math",
          "color": "s3"
        }
      ],
      "chartScale": {
        "min": 0,
        "max": 120,
        "unit": "marks"
      },
      "thresholds": [],
      "estimateCard": {
        "total": "sum",
        "showBand": false
      }
    },
    "keys": {
      "prefix": "xp.jee-adv."
    }
  };
  // END pack.json

  // BEGIN names (tools/build-packs.js)
  const NAMES = {
    "chapters": {
      "math-in.sets-relations-functions": {"name":"Sets, Relations and Functions","topics":[["math-in.sets-relations-functions.sets","Sets, operations, power set"],["math-in.sets-relations-functions.relations","Relations, equivalence relations"],["math-in.sets-relations-functions.functions","Functions: one-one, onto, composition, inverse; domain and range"],["math-in.sets-relations-functions.real-functions","Real-valued and special functions and their graphs"]]},
      "math-in.complex-numbers": {"name":"Complex Numbers","topics":[["math-in.complex-numbers.algebra","Complex numbers as ordered pairs, a + ib, Argand plane, algebra"],["math-in.complex-numbers.modulus-argument","Modulus and argument"],["math-in.complex-numbers.roots-of-unity-geometry","Polar form, cube roots of unity, triangle inequality, geometric interpretation"]]},
      "math-in.quadratic-equations": {"name":"Quadratic Equations","topics":[["math-in.quadratic-equations.roots","Quadratic equations in real and complex systems; nature of roots"],["math-in.quadratic-equations.roots-coefficients","Relations between roots and coefficients; forming equations"],["math-in.quadratic-equations.symmetric-functions","Symmetric functions of roots"]]},
      "math-in.logarithms": {"name":"Logarithms","topics":[["math-in.logarithms.properties","Logarithms and their properties"]]},
      "math-in.matrices-determinants": {"name":"Matrices and Determinants","topics":[["math-in.matrices-determinants.matrix-algebra","Types and algebra of matrices"],["math-in.matrices-determinants.determinants","Determinants of order two and three; area of a triangle"],["math-in.matrices-determinants.adjoint-inverse","Adjoint and inverse"],["math-in.matrices-determinants.linear-systems","Consistency and solution of linear systems"]]},
      "math-in.permutations-combinations": {"name":"Permutations and Combinations","topics":[["math-in.permutations-combinations.counting","Fundamental principle of counting"],["math-in.permutations-combinations.p-and-c","Permutations and combinations, P(n, r), C(n, r)"]]},
      "math-in.binomial-theorem": {"name":"Binomial Theorem","topics":[["math-in.binomial-theorem.expansion","Binomial theorem for a positive integral index; general and middle terms"],["math-in.binomial-theorem.coefficients","Properties of binomial coefficients"]]},
      "math-in.sequences-series": {"name":"Sequences and Series","topics":[["math-in.sequences-series.ap-gp","Arithmetic and geometric progressions; means; AM-GM"],["math-in.sequences-series.special-sums","Infinite GP; sums of n, n squared and n cubed"]]},
      "math-in.limits-continuity": {"name":"Limits and Continuity","topics":[["math-in.limits-continuity.limits","Limits"],["math-in.limits-continuity.continuity-differentiability","Continuity and differentiability"],["math-in.limits-continuity.lhospital-ivp","L'Hospital's rule; intermediate value property"]]},
      "math-in.differentiation": {"name":"Differentiation","topics":[["math-in.differentiation.rules","Derivatives of sums, products, quotients, composite and implicit functions; second order"]]},
      "math-in.applications-of-derivatives": {"name":"Applications of Derivatives","topics":[["math-in.applications-of-derivatives.rate-of-change","Rate of change"],["math-in.applications-of-derivatives.monotonicity","Increasing and decreasing functions"],["math-in.applications-of-derivatives.maxima-minima","Maxima and minima"],["math-in.applications-of-derivatives.tangents-normals","Tangents and normals"],["math-in.applications-of-derivatives.mean-value-theorems","Rolle's and Lagrange's mean value theorems"]]},
      "math-in.indefinite-integrals": {"name":"Indefinite Integrals","topics":[["math-in.indefinite-integrals.standard-integrals","Integration as anti-derivative; standard integrals"],["math-in.indefinite-integrals.methods","Substitution, parts, partial fractions, trigonometric identities"]]},
      "math-in.definite-integrals": {"name":"Definite Integrals and Areas","topics":[["math-in.definite-integrals.properties","Fundamental theorem and properties of definite integrals"],["math-in.definite-integrals.areas","Areas bounded by simple curves"],["math-in.definite-integrals.limit-of-sum","Definite integral as the limit of a sum"]]},
      "math-in.differential-equations": {"name":"Differential Equations","topics":[["math-in.differential-equations.order-degree","Order and degree"],["math-in.differential-equations.separable","Separation of variables"],["math-in.differential-equations.homogeneous-linear","Homogeneous and linear first-order equations"],["math-in.differential-equations.formation","Formation of differential equations"]]},
      "math-in.straight-lines": {"name":"Straight Lines","topics":[["math-in.straight-lines.coordinates-locus","Distance and section formulae; locus"],["math-in.straight-lines.line-forms","Slope and forms of a line; angle between lines"],["math-in.straight-lines.distance-concurrency","Distance from a point; concurrency; centroid, orthocentre, circumcentre"],["math-in.straight-lines.bisectors-families","Angle bisectors, lines through an intersection, incentre, shift of origin"]]},
      "math-in.circles": {"name":"Circles","topics":[["math-in.circles.equations","Standard and general equations of a circle"],["math-in.circles.line-circle","Intersection of a line and a circle"],["math-in.circles.tangents-families","Tangents, normals, chords, parametric form, families of circles"]]},
      "math-in.conic-sections": {"name":"Conic Sections","topics":[["math-in.conic-sections.parabola","Parabola in standard form"],["math-in.conic-sections.ellipse","Ellipse in standard form"],["math-in.conic-sections.hyperbola","Hyperbola in standard form"],["math-in.conic-sections.tangents-normals","Foci, directrices, eccentricity, parametric equations, tangents and normals"]]},
      "math-in.vectors": {"name":"Vector Algebra","topics":[["math-in.vectors.basics-products","Vectors, components, scalar and vector products"],["math-in.vectors.triple-products","Scalar and vector triple products"]]},
      "math-in.3d-geometry": {"name":"Three Dimensional Geometry","topics":[["math-in.3d-geometry.direction-cosines","Coordinates, distance, section formula, direction cosines and ratios"],["math-in.3d-geometry.lines","Equation of a line; skew lines and shortest distance"],["math-in.3d-geometry.planes","Planes: equation, distance, angles, coplanarity"]]},
      "math-in.trigonometry": {"name":"Trigonometry","topics":[["math-in.trigonometry.identities-functions","Trigonometric functions and identities"],["math-in.trigonometry.equations","General solution of trigonometric equations"]]},
      "math-in.inverse-trigonometry": {"name":"Inverse Trigonometric Functions","topics":[["math-in.inverse-trigonometry.properties","Inverse trigonometric functions and their properties"]]},
      "math-in.statistics": {"name":"Statistics","topics":[["math-in.statistics.central-tendency-dispersion","Mean, median, mode; variance, standard deviation, mean deviation"]]},
      "math-in.probability": {"name":"Probability","topics":[["math-in.probability.basic","Probability of events; addition and multiplication theorems"],["math-in.probability.conditional-bayes","Conditional probability, total probability, Bayes' theorem"],["math-in.probability.random-variables","Random variables and probability distributions"]]},
      "phy.units-measurements": {"name":"Units and Measurements","topics":[["phy.units-measurements.si-units","SI units, fundamental and derived units"],["phy.units-measurements.errors","Least count, significant figures and errors in measurement"],["phy.units-measurements.dimensions","Dimensions and dimensional analysis"]]},
      "phy.kinematics": {"name":"Kinematics","topics":[["phy.kinematics.motion-1d","Motion in a straight line, graphs and uniformly accelerated motion"],["phy.kinematics.relative-velocity","Relative velocity"],["phy.kinematics.projectile","Projectile motion"],["phy.kinematics.circular-motion","Uniform circular motion"]]},
      "phy.laws-of-motion": {"name":"Laws of Motion","topics":[["phy.laws-of-motion.newton-laws","Newton's laws, momentum and impulse"],["phy.laws-of-motion.momentum-conservation","Conservation of linear momentum; equilibrium of concurrent forces"],["phy.laws-of-motion.friction","Static, kinetic and rolling friction"],["phy.laws-of-motion.circular-dynamics","Dynamics of circular motion: level and banked roads"],["phy.laws-of-motion.non-inertial-frames","Inertial and uniformly accelerated frames of reference"]]},
      "phy.work-energy-power": {"name":"Work, Energy and Power","topics":[["phy.work-energy-power.work","Work by constant and variable forces; work-energy theorem"],["phy.work-energy-power.power","Power"],["phy.work-energy-power.potential-energy","Potential energy, spring energy, conservative forces, conservation of energy"],["phy.work-energy-power.vertical-circle","Motion in a vertical circle"],["phy.work-energy-power.collisions","Elastic and inelastic collisions in one and two dimensions"]]},
      "phy.rotational-motion": {"name":"System of Particles and Rotational Motion","topics":[["phy.rotational-motion.centre-of-mass","Centre of mass of particle systems and rigid bodies"],["phy.rotational-motion.torque-angular-momentum","Torque, angular momentum and its conservation"],["phy.rotational-motion.moment-of-inertia","Moment of inertia, radius of gyration, parallel and perpendicular axes"],["phy.rotational-motion.rigid-body-dynamics","Rigid body rotation about a fixed axis; equilibrium of rigid bodies"],["phy.rotational-motion.rolling","Rolling without slipping of rings, cylinders and spheres"],["phy.rotational-motion.rigid-body-collisions","Collision of point masses with rigid bodies"]]},
      "phy.gravitation": {"name":"Gravitation","topics":[["phy.gravitation.law-of-gravitation","Universal law of gravitation; acceleration due to gravity and its variation"],["phy.gravitation.kepler-laws","Kepler's laws"],["phy.gravitation.gravitational-potential","Gravitational field, potential and potential energy"],["phy.gravitation.satellites","Escape velocity, orbital velocity, satellites and geostationary orbits"]]},
      "phy.solids-fluids": {"name":"Properties of Solids and Liquids","topics":[["phy.solids-fluids.elasticity","Stress, strain, Hooke's law, Young's, bulk and rigidity moduli"],["phy.solids-fluids.fluid-pressure","Fluid pressure, Pascal's law, buoyancy"],["phy.solids-fluids.viscosity","Viscosity, Stokes' law, terminal velocity"],["phy.solids-fluids.bernoulli","Streamline flow, equation of continuity, Bernoulli's principle"],["phy.solids-fluids.surface-tension","Surface energy and tension, angle of contact, drops, bubbles, capillary rise"]]},
      "phy.thermal-properties": {"name":"Thermal Properties of Matter","topics":[["phy.thermal-properties.thermal-expansion","Temperature and thermal expansion"],["phy.thermal-properties.calorimetry","Specific heat, calorimetry, change of state, latent heat"],["phy.thermal-properties.heat-transfer","Conduction, convection and radiation"],["phy.thermal-properties.newtons-cooling","Newton's law of cooling"],["phy.thermal-properties.blackbody-radiation","Blackbody radiation: Kirchhoff's, Wien's and Stefan's laws"]]},
      "phy.thermodynamics": {"name":"Thermodynamics","topics":[["phy.thermodynamics.zeroth-first-law","Thermal equilibrium, zeroth law; heat, work, internal energy, first law"],["phy.thermodynamics.processes","Isothermal and adiabatic processes"],["phy.thermodynamics.second-law","Second law; reversible and irreversible processes"],["phy.thermodynamics.carnot-engine","Carnot engine and its efficiency"]]},
      "phy.kinetic-theory": {"name":"Kinetic Theory of Gases","topics":[["phy.kinetic-theory.ideal-gas","Equation of state of an ideal gas; work on compressing a gas"],["phy.kinetic-theory.specific-heats","Degrees of freedom, equipartition, specific heats Cv and Cp"]]},
      "phy.oscillations": {"name":"Oscillations","topics":[["phy.oscillations.periodic-motion","Periodic motion: period, frequency, displacement as a function of time"],["phy.oscillations.shm","Simple harmonic motion: equation, phase, energy (linear and angular)"],["phy.oscillations.spring-pendulum","Spring oscillations and the simple pendulum"],["phy.oscillations.damped-forced","Damped and forced oscillations, resonance"]]},
      "phy.waves": {"name":"Waves","topics":[["phy.waves.wave-motion","Longitudinal and transverse waves; progressive wave equation and speed"],["phy.waves.superposition","Superposition and reflection of waves"],["phy.waves.standing-waves","Standing waves in strings and organ pipes; harmonics"],["phy.waves.beats","Beats"],["phy.waves.doppler","Doppler effect in sound"],["phy.waves.speed-of-sound","Speed of sound in gases"]]},
      "phy.electrostatics": {"name":"Electrostatics","topics":[["phy.electrostatics.coulomb","Electric charge, Coulomb's law, superposition, continuous distributions"],["phy.electrostatics.electric-field","Electric field and field lines; electric dipole and torque on a dipole"],["phy.electrostatics.gauss-law","Electric flux and Gauss's law with applications"],["phy.electrostatics.potential","Electric potential, equipotentials, potential energy of charges and dipoles"],["phy.electrostatics.capacitors","Capacitance, combinations, parallel plate with dielectric, stored energy"]]},
      "phy.current-electricity": {"name":"Current Electricity","topics":[["phy.current-electricity.ohms-law","Drift velocity, mobility, Ohm's law, resistivity and its temperature dependence"],["phy.current-electricity.resistor-networks","Series and parallel resistors"],["phy.current-electricity.cells","EMF, internal resistance, combinations of cells"],["phy.current-electricity.kirchhoff","Kirchhoff's laws and applications"],["phy.current-electricity.bridges","Wheatstone bridge and metre bridge"],["phy.current-electricity.power-heating","Electrical energy, power and heating effect of current"]]},
      "phy.magnetic-effects": {"name":"Magnetic Effects of Current and Magnetism","topics":[["phy.magnetic-effects.biot-savart","Biot-Savart law: field of a circular loop"],["phy.magnetic-effects.ampere-law","Ampere's law: long straight wire and solenoid"],["phy.magnetic-effects.magnetic-force","Force on moving charges and currents; force between parallel currents"],["phy.magnetic-effects.galvanometer","Torque on a current loop; moving coil galvanometer, ammeter and voltmeter"]]},
      "phy.emi-ac": {"name":"Electromagnetic Induction and Alternating Currents","topics":[["phy.emi-ac.faraday-lenz","Faraday's law, induced emf, Lenz's law"],["phy.emi-ac.inductance","Self and mutual inductance"],["phy.emi-ac.ac-circuits","Peak and rms values, reactance, impedance, LCR series circuit, resonance"],["phy.emi-ac.transients","RC, LR and LC circuits with d.c. sources"]]},
      "phy.em-waves": {"name":"Electromagnetic Waves","topics":[["phy.em-waves.em-wave-properties","Electromagnetic waves and their characteristics"],["phy.em-waves.em-spectrum","Electromagnetic spectrum and uses"]]},
      "phy.ray-optics": {"name":"Ray Optics","topics":[["phy.ray-optics.mirrors","Reflection; spherical mirrors and the mirror formula"],["phy.ray-optics.refraction-tir","Refraction at plane and spherical surfaces; total internal reflection"],["phy.ray-optics.lenses","Thin lens and lens maker's formulae, power, combinations, magnification"],["phy.ray-optics.prism","Refraction, deviation and dispersion by a prism"]]},
      "phy.wave-optics": {"name":"Wave Optics","topics":[["phy.wave-optics.huygens","Wavefronts and Huygens' principle"],["phy.wave-optics.interference","Interference and Young's double-slit experiment"],["phy.wave-optics.diffraction","Single-slit diffraction"],["phy.wave-optics.polarisation","Polarisation, Brewster's law, Polaroids"]]},
      "phy.dual-nature": {"name":"Dual Nature of Radiation and Matter","topics":[["phy.dual-nature.photoelectric","Photoelectric effect and Einstein's equation"],["phy.dual-nature.de-broglie","Matter waves and the de Broglie relation"]]},
      "phy.atoms-nuclei": {"name":"Atoms and Nuclei","topics":[["phy.atoms-nuclei.bohr-model","Rutherford scattering, Bohr model, hydrogen spectrum"],["phy.atoms-nuclei.nucleus","Nuclear composition and size, mass defect, binding energy per nucleon"],["phy.atoms-nuclei.fission-fusion","Nuclear fission and fusion"],["phy.atoms-nuclei.radioactivity","Radioactivity: alpha, beta, gamma; decay law, half-life and mean life"],["phy.atoms-nuclei.x-rays","Characteristic and continuous X-rays, Moseley's law"]]},
      "phy.experimental-skills": {"name":"Experimental Skills","topics":[["phy.experimental-skills.measuring-instruments","Vernier callipers and screw gauge"],["phy.experimental-skills.mechanics-experiments","Pendulum, metre scale moments, Young's modulus, surface tension, viscosity"],["phy.experimental-skills.thermal-sound-experiments","Resonance tube speed of sound; specific heat by mixtures"],["phy.experimental-skills.electrical-experiments","Metre bridge, Ohm's law, galvanometer figure of merit"],["phy.experimental-skills.optics-experiments","Focal lengths of mirrors and lenses; prism deviation; refractive index"]]},
      "chem.basic-concepts": {"name":"Some Basic Concepts of Chemistry","topics":[["chem.basic-concepts.atomic-theory","Matter, Dalton's atomic theory, laws of chemical combination"],["chem.basic-concepts.mole-concept","Atomic and molecular masses, mole concept, molar mass"],["chem.basic-concepts.formulae","Percentage composition, empirical and molecular formulae"],["chem.basic-concepts.stoichiometry","Chemical equations and stoichiometry"]]},
      "chem.states-of-matter": {"name":"States of Matter: Gases and Liquids","topics":[["chem.states-of-matter.gas-laws","Gas laws, ideal gas equation, absolute temperature"],["chem.states-of-matter.real-gases","Deviation from ideality, van der Waals equation"],["chem.states-of-matter.kinetic-theory","Kinetic theory; average, rms and most probable speeds"],["chem.states-of-matter.partial-pressure-diffusion","Dalton's law of partial pressures; diffusion"],["chem.states-of-matter.liquids","Intermolecular interactions; vapour pressure, surface tension, viscosity of liquids"]]},
      "chem.atomic-structure": {"name":"Atomic Structure","topics":[["chem.atomic-structure.bohr-model","Hydrogen spectrum and the Bohr model"],["chem.atomic-structure.dual-nature-uncertainty","de Broglie relation and the uncertainty principle"],["chem.atomic-structure.quantum-model","Quantum mechanical model, quantum numbers, shapes of orbitals"],["chem.atomic-structure.electronic-configuration","Aufbau, Pauli and Hund's rules; electronic configuration"]]},
      "chem.chemical-bonding": {"name":"Chemical Bonding and Molecular Structure","topics":[["chem.chemical-bonding.polarity","Electronegativity, Fajan's rule, dipole moment"],["chem.chemical-bonding.vsepr","VSEPR theory and shapes of molecules"],["chem.chemical-bonding.vbt-hybridisation","Valence bond theory, hybridisation (s, p, d), resonance"],["chem.chemical-bonding.mot","Molecular orbital theory, bond order, homonuclear diatomics"],["chem.chemical-bonding.hydrogen-metallic-bonding","Hydrogen bonding and metallic bonding"]]},
      "chem.thermodynamics": {"name":"Chemical Thermodynamics","topics":[["chem.thermodynamics.system-state-functions","System, surroundings, intensive and extensive properties, state functions"],["chem.thermodynamics.first-law-enthalpy","First law: work, heat, internal energy, enthalpy, heat capacity"],["chem.thermodynamics.thermochemistry","Hess's law; enthalpies of formation, combustion, bond dissociation, lattice"],["chem.thermodynamics.entropy-gibbs","Second law, entropy, Gibbs energy and spontaneity"],["chem.thermodynamics.gibbs-equilibrium","Standard Gibbs energy change and the equilibrium constant"]]},
      "chem.solutions": {"name":"Solutions","topics":[["chem.solutions.concentration","Concentration terms: molality, molarity, mole fraction, percentage, normality"],["chem.solutions.henrys-law","Henry's law"],["chem.solutions.raoults-law","Vapour pressure, Raoult's law, ideal and non-ideal solutions"],["chem.solutions.colligative","Colligative properties and molar mass determination"],["chem.solutions.vant-hoff","Abnormal molar mass, van't Hoff factor"]]},
      "chem.equilibrium": {"name":"Equilibrium","topics":[["chem.equilibrium.equilibrium-constants","Law of mass action, Kp and Kc, reaction quotient"],["chem.equilibrium.le-chatelier","Le Chatelier's principle; factors affecting equilibrium"],["chem.equilibrium.acids-bases","Arrhenius, Bronsted-Lowry and Lewis acids and bases; ionisation constants"],["chem.equilibrium.ph","Ionisation of water, pH, multistage ionisation"],["chem.equilibrium.buffers-hydrolysis","Common ion effect, salt hydrolysis, buffer solutions"],["chem.equilibrium.solubility-product","Solubility product of sparingly soluble salts"]]},
      "chem.redox-electrochemistry": {"name":"Redox Reactions and Electrochemistry","topics":[["chem.redox-electrochemistry.redox","Oxidation number, redox reactions and balancing"],["chem.redox-electrochemistry.conductance","Electrolytic conductance, molar conductivity, Kohlrausch's law"],["chem.redox-electrochemistry.galvanic-cells","Galvanic and electrolytic cells, electrode potentials, emf"],["chem.redox-electrochemistry.nernst","Nernst equation; cell potential and Gibbs energy"],["chem.redox-electrochemistry.batteries","Dry cell, lead accumulator, fuel cells"],["chem.redox-electrochemistry.faraday-laws","Faraday's laws of electrolysis"],["chem.redox-electrochemistry.corrosion","Corrosion"]]},
      "chem.kinetics": {"name":"Chemical Kinetics","topics":[["chem.kinetics.rate-factors","Rate of reaction and factors affecting it"],["chem.kinetics.rate-law","Order, molecularity, rate law and rate constant"],["chem.kinetics.integrated-rate","Zero and first order reactions, half-life"],["chem.kinetics.arrhenius","Temperature dependence, Arrhenius equation, activation energy"],["chem.kinetics.catalysis","Homogeneous, heterogeneous and enzyme catalysis"]]},
      "chem.solid-state": {"name":"Solid State","topics":[["chem.solid-state.crystal-systems","Classification of solids, seven crystal systems"],["chem.solid-state.close-packing","Close packing; fcc, bcc and hcp; nearest neighbours"],["chem.solid-state.radius-ratio","Ionic radii and radius ratio"],["chem.solid-state.point-defects","Point defects"]]},
      "chem.surface-chemistry": {"name":"Surface Chemistry","topics":[["chem.surface-chemistry.adsorption","Physisorption, chemisorption, Freundlich isotherm"],["chem.surface-chemistry.colloids","Colloids: types, preparation, properties"],["chem.surface-chemistry.emulsions-micelles","Emulsions, surfactants and micelles"]]},
      "chem.periodicity": {"name":"Classification of Elements and Periodicity","topics":[["chem.periodicity.periodic-table","Modern periodic law and the periodic table; s, p, d, f blocks"],["chem.periodicity.periodic-trends","Trends in radii, ionisation enthalpy, electron gain enthalpy, valence, electronegativity"]]},
      "chem.hydrogen": {"name":"Hydrogen","topics":[["chem.hydrogen.hydrogen-hydrides","Position, isotopes, preparation and uses of hydrogen; hydrides"],["chem.hydrogen.water-peroxide","Water, heavy water, hydrogen peroxide; hydrogen as a fuel"]]},
      "chem.s-block": {"name":"s-Block Elements","topics":[["chem.s-block.alkali-alkaline-earth","Reactivity and properties of alkali and alkaline earth metals; anomalous Li and Be"],["chem.s-block.s-block-compounds","Compounds of sodium and calcium"]]},
      "chem.p-block": {"name":"p-Block Elements","topics":[["chem.p-block.group-trends","Groups 13 to 18: trends in properties; anomalous first elements"],["chem.p-block.group-13-14","Group 13 and 14 compounds: borax, boric acid, diborane, carbon oxides, silicones, silicates"],["chem.p-block.group-15-16","Group 15 and 16 compounds: ammonia, nitric acid, phosphorus halides, ozone, sulphuric acid, oxoacids"],["chem.p-block.group-17-18","Group 17 and 18 compounds: chlorine, HCl, interhalogens, oxoacids, xenon compounds"]]},
      "chem.d-f-block": {"name":"d- and f-Block Elements","topics":[["chem.d-f-block.transition-trends","Transition elements: configuration, oxidation states, colour, magnetism, catalysis, alloys"],["chem.d-f-block.dichromate-permanganate","Potassium dichromate and permanganate; oxoanions of Cr and Mn"],["chem.d-f-block.lanthanoids-actinoids","Lanthanoids and actinoids; lanthanoid contraction"]]},
      "chem.coordination": {"name":"Coordination Compounds","topics":[["chem.coordination.werner-nomenclature","Werner's theory, ligands, denticity, IUPAC nomenclature"],["chem.coordination.isomerism","Isomerism in coordination compounds"],["chem.coordination.bonding-vbt-cft","Valence bond and crystal field theory; colour and magnetism"],["chem.coordination.applications-carbonyls","Stability, importance and applications; metal carbonyls"]]},
      "chem.metallurgy": {"name":"Isolation of Metals","topics":[["chem.metallurgy.ores-concentration","Ores and their concentration"],["chem.metallurgy.extraction","Thermodynamic and electrochemical principles of extraction (Fe, Cu, Zn, Al)"],["chem.metallurgy.cyanide-refining","Cyanide process (Ag, Au) and refining"]]},
      "chem.environmental": {"name":"Environmental Chemistry","topics":[["chem.environmental.pollution","Air, water and soil pollution; industrial waste"],["chem.environmental.green-chemistry","Pollution control strategies and green chemistry"]]},
      "chem.purification-characterisation": {"name":"Purification and Characterisation of Organic Compounds","topics":[["chem.purification-characterisation.qualitative-elements","Detection of nitrogen, sulphur, phosphorus and halogens"],["chem.purification-characterisation.quantitative-analysis","Estimation of elements; empirical and molecular formulae"]]},
      "chem.goc": {"name":"Basic Principles of Organic Chemistry","topics":[["chem.goc.hybridisation-shapes","Tetravalency, hybridisation and shapes of organic molecules"],["chem.goc.nomenclature","Classification, functional groups, homologous series, IUPAC nomenclature"],["chem.goc.isomerism","Structural and stereoisomerism"],["chem.goc.reactive-intermediates","Bond fission; carbocations, carbanions, free radicals; electrophiles and nucleophiles"],["chem.goc.electronic-effects","Inductive, electromeric, resonance and hyperconjugation effects"],["chem.goc.acidity-basicity","Acidity and basicity of organic compounds; hydrogen bonding effects"]]},
      "chem.hydrocarbons": {"name":"Hydrocarbons","topics":[["chem.hydrocarbons.alkanes","Alkanes: conformations, halogenation"],["chem.hydrocarbons.alkenes","Alkenes: geometrical isomerism, electrophilic addition, peroxide effect, ozonolysis"],["chem.hydrocarbons.alkynes","Alkynes: acidity, additions, polymerisation"],["chem.hydrocarbons.aromatic","Benzene: aromaticity, electrophilic substitution, Friedel-Crafts, directing groups"]]},
      "chem.haloalkanes": {"name":"Organic Compounds Containing Halogens","topics":[["chem.haloalkanes.substitution","Preparation, C-X bond, nucleophilic substitution mechanisms"],["chem.haloalkanes.haloarenes","Haloarenes: Fittig, Wurtz-Fittig, nucleophilic aromatic substitution"]]},
      "chem.oxygen-compounds": {"name":"Organic Compounds Containing Oxygen","topics":[["chem.oxygen-compounds.alcohols","Alcohols: identification, dehydration and other reactions"],["chem.oxygen-compounds.phenols","Phenols: acidity, electrophilic substitution, Reimer-Tiemann"],["chem.oxygen-compounds.ethers","Ethers: structure, Williamson synthesis, C-O cleavage"],["chem.oxygen-compounds.carbonyls","Aldehydes and ketones: nucleophilic addition, Grignard, aldol, Cannizzaro, haloform"],["chem.oxygen-compounds.carboxylic-acids","Carboxylic acids: acidity, preparation and reactions"]]},
      "chem.nitrogen-compounds": {"name":"Organic Compounds Containing Nitrogen","topics":[["chem.nitrogen-compounds.amines","Amines: classification, structure, basicity, identification"],["chem.nitrogen-compounds.diazonium","Diazonium salts: Sandmeyer and azo coupling"],["chem.nitrogen-compounds.amine-reactions","Hoffmann bromamide, Gabriel, carbylamine, Hinsberg"]]},
      "chem.biomolecules": {"name":"Biomolecules","topics":[["chem.biomolecules.carbohydrates","Carbohydrates: classification, glucose, fructose, disaccharides"],["chem.biomolecules.proteins","Amino acids, peptides, protein structure, denaturation, enzymes"],["chem.biomolecules.nucleic-acids","DNA and RNA"]]},
      "chem.polymers": {"name":"Polymers","topics":[["chem.polymers.polymerisation","Addition and condensation polymerisation; homo- and copolymers"],["chem.polymers.common-polymers","Natural rubber, cellulose, nylon, Teflon, Bakelite, PVC, biodegradable polymers"]]},
      "chem.everyday-life": {"name":"Chemistry in Everyday Life","topics":[["chem.everyday-life.drugs","Drug-target interaction; classes of drugs"],["chem.everyday-life.sweeteners-soaps","Artificial sweeteners, soaps, detergents"]]},
      "chem.practical": {"name":"Principles of Practical Chemistry","topics":[["chem.practical.functional-group-tests","Detection of extra elements and functional groups"],["chem.practical.salt-analysis","Qualitative salt analysis: cations and anions"]]}
    }
  };
  // END names

  // BEGIN manifest.json (tools/build-content.js, tools/build-packs.js)
  const MANIFEST = {
    "format": 1,
    "pack": "jee-adv",
    "dataFormat": 4,
    "release": 1,
    "dir": "content-dist/",
    "version": "5d421e05c257",
    "generator": "tools/build-content.js",
    "asOf": "2026-11-15",
    "banks": {
      "chem": {
        "idPrefix": "chem:",
        "ids": {
          "file": "chem/ids.80f19f480a91.json",
          "bytes": 945,
          "sha256": "80f19f480a911fa34dc8b887f8d2ecd6a74d07295919ec2b08135e8c62845176"
        }
      },
      "math-in": {
        "idPrefix": "math-in:",
        "ids": {
          "file": "math-in/ids.720c166e9a01.json",
          "bytes": 1136,
          "sha256": "720c166e9a011d0f44e84f0d147598a28b992ca2ac0305f409bf76819cd6054d"
        }
      },
      "phy": {
        "idPrefix": "phy:",
        "ids": {
          "file": "phy/ids.59c5eea5b978.json",
          "bytes": 1067,
          "sha256": "59c5eea5b978927941d9c6394ffe5baf839cc73390fddccd68614e2e657a81d0"
        }
      }
    },
    "chunks": [
      {
        "id": "chem.basic-concepts",
        "bank": "chem",
        "idPrefix": "chem:",
        "file": "chem/basic-concepts.c8d1168cbeb7.en.json",
        "topics": [
          "chem.basic-concepts.atomic-theory",
          "chem.basic-concepts.mole-concept",
          "chem.basic-concepts.formulae",
          "chem.basic-concepts.stoichiometry"
        ],
        "count": 32,
        "bytes": 34553,
        "sha256": "c8d1168cbeb7e410293b9633077174c7b2bb72de314a28bd0ad347b99f43162b"
      },
      {
        "id": "chem.chemical-bonding",
        "bank": "chem",
        "idPrefix": "chem:",
        "file": "chem/chemical-bonding.8886b922232e.en.json",
        "topics": [
          "chem.chemical-bonding.ionic-bonding",
          "chem.chemical-bonding.polarity",
          "chem.chemical-bonding.vsepr",
          "chem.chemical-bonding.vbt-hybridisation",
          "chem.chemical-bonding.mot",
          "chem.chemical-bonding.hydrogen-metallic-bonding"
        ],
        "count": 31,
        "bytes": 33137,
        "sha256": "8886b922232eda8d987980fcc98eca5c21c9d5bd059d54859f8dc5ae62be38cb"
      },
      {
        "id": "math-in.quadratic-equations",
        "bank": "math-in",
        "idPrefix": "math-in:",
        "file": "math-in/quadratic-equations.33dbf47ada35.en.json",
        "topics": [
          "math-in.quadratic-equations.roots",
          "math-in.quadratic-equations.roots-coefficients",
          "math-in.quadratic-equations.symmetric-functions"
        ],
        "count": 38,
        "bytes": 34528,
        "sha256": "33dbf47ada35b858ca9fa9fa09ca7d2bf6a102dbd60bc37eac60d2b279687ebf"
      },
      {
        "id": "math-in.limits-continuity",
        "bank": "math-in",
        "idPrefix": "math-in:",
        "file": "math-in/limits-continuity.5a2ed8fed766.en.json",
        "topics": [
          "math-in.limits-continuity.limits",
          "math-in.limits-continuity.continuity-differentiability",
          "math-in.limits-continuity.lhospital-ivp"
        ],
        "count": 37,
        "bytes": 36710,
        "sha256": "5a2ed8fed7664700473a654190b0ca0d434b341f64904f84b99325ea85c32deb"
      },
      {
        "id": "phy.kinematics",
        "bank": "phy",
        "idPrefix": "phy:",
        "file": "phy/kinematics.2c7424fd4890.en.json",
        "topics": [
          "phy.kinematics.motion-1d",
          "phy.kinematics.vectors",
          "phy.kinematics.relative-velocity",
          "phy.kinematics.projectile",
          "phy.kinematics.circular-motion"
        ],
        "count": 39,
        "bytes": 42633,
        "sha256": "2c7424fd48905260dd1bfc418e2767a26e146e69daecb076a2ed6a466843273d"
      },
      {
        "id": "phy.laws-of-motion",
        "bank": "phy",
        "idPrefix": "phy:",
        "file": "phy/laws-of-motion.932865c019f5.en.json",
        "topics": [
          "phy.laws-of-motion.newton-laws",
          "phy.laws-of-motion.momentum-conservation",
          "phy.laws-of-motion.friction",
          "phy.laws-of-motion.circular-dynamics",
          "phy.laws-of-motion.non-inertial-frames"
        ],
        "count": 31,
        "bytes": 37544,
        "sha256": "932865c019f5b8c44560e27fece52571c86cea3af91d83186a250a66d118b300"
      }
    ],
    "counts": {
      "chem.basic-concepts.formulae": {
        "medium": {
          "numeric": 1
        }
      },
      "chem.basic-concepts.mole-concept": {
        "medium": {
          "mcq-multi": 1
        }
      },
      "chem.basic-concepts.stoichiometry": {
        "medium": {
          "numeric": 1
        },
        "medium-hard": {
          "numeric": 1
        }
      },
      "chem.chemical-bonding.mot": {
        "medium": {
          "mcq-multi": 1
        },
        "medium-hard": {
          "numeric": 1
        }
      },
      "chem.chemical-bonding.vbt-hybridisation": {
        "medium": {
          "match-list": 1
        }
      },
      "chem.chemical-bonding.vsepr": {
        "medium": {
          "mcq-multi": 1,
          "numeric": 1
        }
      },
      "math-in.limits-continuity.continuity-differentiability": {
        "hard": {
          "mcq-multi": 1
        },
        "medium-hard": {
          "mcq-single": 1,
          "numeric": 2
        }
      },
      "math-in.limits-continuity.lhospital-ivp": {
        "medium-hard": {
          "mcq-multi": 1,
          "numeric": 1
        }
      },
      "math-in.limits-continuity.limits": {
        "hard": {
          "numeric": 1
        },
        "medium-hard": {
          "match-list": 1,
          "mcq-single": 1
        }
      },
      "math-in.quadratic-equations.roots": {
        "hard": {
          "match-list": 1
        },
        "medium": {
          "mcq-multi": 1
        },
        "medium-hard": {
          "numeric": 1
        }
      },
      "math-in.quadratic-equations.roots-coefficients": {
        "medium-hard": {
          "numeric": 1
        }
      },
      "math-in.quadratic-equations.symmetric-functions": {
        "hard": {
          "mcq-multi": 1
        },
        "medium-hard": {
          "numeric": 1
        }
      },
      "phy.kinematics.motion-1d": {
        "medium": {
          "numeric": 1
        }
      },
      "phy.kinematics.projectile": {
        "medium": {
          "mcq-multi": 1
        }
      },
      "phy.kinematics.relative-velocity": {
        "medium": {
          "numeric": 1
        },
        "medium-hard": {
          "mcq-multi": 1,
          "numeric": 1
        }
      },
      "phy.laws-of-motion.circular-dynamics": {
        "medium-hard": {
          "numeric": 1
        }
      },
      "phy.laws-of-motion.friction": {
        "medium": {
          "mcq-multi": 1
        },
        "medium-hard": {
          "mcq-multi": 1,
          "numeric": 1
        }
      },
      "phy.laws-of-motion.newton-laws": {
        "medium-hard": {
          "match-list": 1,
          "numeric": 1
        }
      },
      "phy.laws-of-motion.non-inertial-frames": {
        "medium-hard": {
          "mcq-multi": 1
        }
      }
    },
    "total": 36,
    "units": {
      "phy.kinematics": "phy:fyueemz5u6=medium||0|0,medium-hard||0|0"
    }
  };
  // END manifest.json

  const HOOKS = { names: NAMES };

  root.EXAM_PACKS.register(PACK, HOOKS);
  // The content manifest of the pack's approved questions (null until a bank
  // ships): core/loader.js then finds and loads its chunks.
  if (MANIFEST) root.LOADER.register(MANIFEST);
})(typeof self !== "undefined" ? self : globalThis);
