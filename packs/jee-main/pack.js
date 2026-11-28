/*
 * The JEE Main exam pack (platform E1.8): registers packs/jee-main/pack.json with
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
    "id": "jee-main",
    "version": "2027.1",
    "status": "beta",
    "names": {
      "en": "JEE Main",
      "long": {
        "en": "JEE (Main) Paper 1 (B.E./B.Tech.)"
      }
    },
    "description": { "en": "Physics, Chemistry and Mathematics practice for JEE (Main) Paper 1 (B.E./B.Tech.)." },
    "tagline": { "en": "Crack JEE Main with practice that pushes your limits." },
    "trademark": {
      "mark": null,
      "notice": {
        "en": "This product is not affiliated with, endorsed by or approved by the National Testing Agency (NTA) or the Ministry of Education, Government of India."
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
        16,
        19
      ],
      "minorsExpected": true,
      "countries": [
        "IN"
      ]
    },
    "facts": {
      "file": "packs/jee-main/facts.md",
      "verifiedOn": "2026-11-13",
      "sources": [
        "jm27-ib",
        "jm27-syl",
        "jm27-notice",
        "jm25-ib"
      ]
    },
    "sources": {
      "jm27-ib": {
        "title": "Information Bulletin, JEE (Main) 2027",
        "body": "NTA",
        "date": "2026-10-24",
        "url": "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/202610241890224107.pdf"
      },
      "jm27-syl": {
        "title": "Syllabus for JEE (Main) 2027",
        "body": "NTA",
        "date": "2026-10-24",
        "url": "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/20261024683680768.pdf"
      },
      "jm27-notice": {
        "title": "Public Notice: Inviting Online Application Form for JEE (Main) 2027 (Session 1)",
        "body": "NTA",
        "date": "2026-10-24",
        "url": "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/20261024390682350.pdf"
      },
      "jm25-ib": {
        "title": "Information Bulletin, JEE (Main) 2025 (dates the 20 + 5 pattern)",
        "body": "NTA",
        "date": "2024-10",
        "url": "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2024/10/2024102824.pdf"
      }
    },
    "exam": {
      "conductingBody": "National Testing Agency (NTA)",
      "paper": "Paper 1 (B.E./B.Tech.)",
      "mode": "cbt",
      "sessions": [
        {
          "id": "2027-s1",
          "dates": [
            "2027-01-20",
            "2027-01-21",
            "2027-01-22",
            "2027-01-23",
            "2027-01-24",
            "2027-01-28"
          ],
          "shifts": [
            "09:00-12:00 IST",
            "15:00-18:00 IST"
          ]
        },
        {
          "id": "2027-s2",
          "dates": [
            "2027-04-02",
            "2027-04-03",
            "2027-04-04",
            "2027-04-05",
            "2027-04-06",
            "2027-04-07"
          ],
          "tentative": true
        }
      ],
      "bestOf": "best of the two sessions' Total NTA scores (total, not per subject)",
      "languages": [
        "en",
        "hi",
        "as",
        "bn",
        "gu",
        "kn",
        "ml",
        "mr",
        "or",
        "pa",
        "ta",
        "te",
        "ur"
      ],
      "languageRule": "Question paper in English plus the medium opted at registration (regional media only at centres in the listed states/UTs; English and Urdu everywhere in India); English prevails on any difference.",
      "eligibility": {
        "ageLimit": null,
        "classXIIYears": [
          2025,
          2026,
          2027
        ]
      },
      "jeeAdvancedGate": "top 2,50,000 successful candidates (all categories) in Paper 1",
      "source": [
        "jm27-ib",
        "jm27-notice"
      ],
      "verifiedOn": "2026-11-13"
    },
    "onboarding": {
      "stage": {
        "options": [
          "class11",
          "class12",
          "dropper"
        ],
        "levelPrior": {
          "class11": "easy",
          "class12": "medium",
          "dropper": "medium-hard"
        }
      },
      "examDate": true,
      "target": {
        "kind": "percentile",
        "min": 0,
        "max": 100
      }
    },
    "variants": [
      {
        "id": "2027",
        "name": "JEE Main 2027 pattern",
        "default": true,
        "sectionScale": {
          "min": -25,
          "max": 100,
          "unit": "marks per subject",
          "derived": true
        },
        "source": [
          "jm27-ib"
        ],
        "verifiedOn": "2026-11-13"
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
          1,
          4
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
            "phy.semiconductors",
            "phy.experimental-skills"
          ]
        },
        {
          "id": "chem",
          "bank": "chem",
          "name": "Chemistry",
          "topics": [
            "chem.basic-concepts",
            "chem.atomic-structure",
            "chem.chemical-bonding",
            "chem.thermodynamics",
            "chem.solutions",
            "chem.equilibrium",
            "chem.redox-electrochemistry",
            "chem.kinetics",
            "chem.periodicity",
            "chem.p-block",
            "chem.d-f-block",
            "chem.coordination",
            "chem.purification-characterisation",
            "chem.goc",
            "chem.hydrocarbons",
            "chem.haloalkanes",
            "chem.oxygen-compounds",
            "chem.nitrogen-compounds",
            "chem.biomolecules",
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
                  "weight": 0.09,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 4
                },
                {
                  "id": "math-in.complex-numbers",
                  "subject": "math",
                  "name": "Complex Numbers",
                  "class": 11,
                  "weight": 0.043,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 2,
                  "partial": true
                },
                {
                  "id": "math-in.quadratic-equations",
                  "subject": "math",
                  "name": "Quadratic Equations",
                  "class": 11,
                  "weight": 0.043,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 2,
                  "partial": true
                },
                {
                  "id": "math-in.matrices-determinants",
                  "subject": "math",
                  "name": "Matrices and Determinants",
                  "class": 12,
                  "weight": 0.087,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 4
                },
                {
                  "id": "math-in.permutations-combinations",
                  "subject": "math",
                  "name": "Permutations and Combinations",
                  "class": 11,
                  "weight": 0.043,
                  "estimated": true,
                  "band": [
                    1,
                    3
                  ],
                  "topicCount": 2
                },
                {
                  "id": "math-in.binomial-theorem",
                  "subject": "math",
                  "name": "Binomial Theorem",
                  "class": 11,
                  "weight": 0.022,
                  "estimated": true,
                  "band": [
                    1,
                    3
                  ],
                  "topicCount": 1,
                  "partial": true
                },
                {
                  "id": "math-in.sequences-series",
                  "subject": "math",
                  "name": "Sequences and Series",
                  "class": 11,
                  "weight": 0.022,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 1,
                  "partial": true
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
                  "weight": 0.043,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 2,
                  "partial": true
                },
                {
                  "id": "math-in.differentiation",
                  "subject": "math",
                  "name": "Differentiation",
                  "class": 12,
                  "weight": 0.022,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 1
                },
                {
                  "id": "math-in.applications-of-derivatives",
                  "subject": "math",
                  "name": "Applications of Derivatives",
                  "class": 12,
                  "weight": 0.065,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 3,
                  "partial": true
                },
                {
                  "id": "math-in.indefinite-integrals",
                  "subject": "math",
                  "name": "Indefinite Integrals",
                  "class": 12,
                  "weight": 0.043,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 2
                },
                {
                  "id": "math-in.definite-integrals",
                  "subject": "math",
                  "name": "Definite Integrals and Areas",
                  "class": 12,
                  "weight": 0.043,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 2,
                  "partial": true
                },
                {
                  "id": "math-in.differential-equations",
                  "subject": "math",
                  "name": "Differential Equations",
                  "class": 12,
                  "weight": 0.065,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 3,
                  "partial": true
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
                    1,
                    4
                  ],
                  "topicCount": 3,
                  "partial": true
                },
                {
                  "id": "math-in.circles",
                  "subject": "math",
                  "name": "Circles",
                  "class": 11,
                  "weight": 0.043,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 2,
                  "partial": true
                },
                {
                  "id": "math-in.conic-sections",
                  "subject": "math",
                  "name": "Conic Sections",
                  "class": 11,
                  "weight": 0.065,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 3,
                  "partial": true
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
                  "weight": 0.022,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 1,
                  "partial": true
                },
                {
                  "id": "math-in.3d-geometry",
                  "subject": "math",
                  "name": "Three Dimensional Geometry",
                  "class": 12,
                  "weight": 0.043,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 2,
                  "partial": true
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
                  "weight": 0.022,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 1,
                  "partial": true
                },
                {
                  "id": "math-in.inverse-trigonometry",
                  "subject": "math",
                  "name": "Inverse Trigonometric Functions",
                  "class": 12,
                  "weight": 0.022,
                  "estimated": true,
                  "band": [
                    1,
                    4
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
                  "weight": 0.022,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 1
                },
                {
                  "id": "math-in.probability",
                  "subject": "math",
                  "name": "Probability",
                  "class": 12,
                  "weight": 0.065,
                  "estimated": true,
                  "band": [
                    1,
                    4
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
                  "weight": 0.031,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 3
                },
                {
                  "id": "phy.kinematics",
                  "subject": "phy",
                  "name": "Kinematics",
                  "class": 11,
                  "weight": 0.042,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 4,
                  "partial": true
                },
                {
                  "id": "phy.laws-of-motion",
                  "subject": "phy",
                  "name": "Laws of Motion",
                  "class": 11,
                  "weight": 0.042,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 4,
                  "partial": true
                },
                {
                  "id": "phy.work-energy-power",
                  "subject": "phy",
                  "name": "Work, Energy and Power",
                  "class": 11,
                  "weight": 0.052,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 5
                },
                {
                  "id": "phy.rotational-motion",
                  "subject": "phy",
                  "name": "System of Particles and Rotational Motion",
                  "class": 11,
                  "weight": 0.042,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 4,
                  "partial": true
                },
                {
                  "id": "phy.gravitation",
                  "subject": "phy",
                  "name": "Gravitation",
                  "class": 11,
                  "weight": 0.042,
                  "estimated": true,
                  "band": [
                    1,
                    4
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
                  "weight": 0.052,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 5
                },
                {
                  "id": "phy.thermal-properties",
                  "subject": "phy",
                  "name": "Thermal Properties of Matter",
                  "class": 11,
                  "weight": 0.031,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 3,
                  "partial": true
                },
                {
                  "id": "phy.thermodynamics",
                  "subject": "phy",
                  "name": "Thermodynamics",
                  "class": 11,
                  "weight": 0.031,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 3,
                  "partial": true
                },
                {
                  "id": "phy.kinetic-theory",
                  "subject": "phy",
                  "name": "Kinetic Theory of Gases",
                  "class": 11,
                  "weight": 0.042,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 4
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
                  "weight": 0.031,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 3,
                  "partial": true
                },
                {
                  "id": "phy.waves",
                  "subject": "phy",
                  "name": "Waves",
                  "class": 11,
                  "weight": 0.042,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 4,
                  "partial": true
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
                  "weight": 0.064,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 6
                },
                {
                  "id": "phy.current-electricity",
                  "subject": "phy",
                  "name": "Current Electricity",
                  "class": 12,
                  "weight": 0.062,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 6
                },
                {
                  "id": "phy.magnetic-effects",
                  "subject": "phy",
                  "name": "Magnetic Effects of Current and Magnetism",
                  "class": 12,
                  "weight": 0.062,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 6
                },
                {
                  "id": "phy.emi-ac",
                  "subject": "phy",
                  "name": "Electromagnetic Induction and Alternating Currents",
                  "class": 12,
                  "weight": 0.062,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 6,
                  "partial": true
                },
                {
                  "id": "phy.em-waves",
                  "subject": "phy",
                  "name": "Electromagnetic Waves",
                  "class": 12,
                  "weight": 0.031,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 3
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
                  "weight": 0.052,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 5
                },
                {
                  "id": "phy.wave-optics",
                  "subject": "phy",
                  "name": "Wave Optics",
                  "class": 12,
                  "weight": 0.042,
                  "estimated": true,
                  "band": [
                    1,
                    4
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
                    1,
                    4
                  ],
                  "topicCount": 2
                },
                {
                  "id": "phy.atoms-nuclei",
                  "subject": "phy",
                  "name": "Atoms and Nuclei",
                  "class": 12,
                  "weight": 0.031,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 3,
                  "partial": true
                },
                {
                  "id": "phy.semiconductors",
                  "subject": "phy",
                  "name": "Semiconductor Electronics",
                  "class": 12,
                  "weight": 0.031,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 3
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
                  "weight": 0.062,
                  "estimated": true,
                  "band": [
                    1,
                    3
                  ],
                  "topicCount": 6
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
                  "weight": 0.048,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 4
                },
                {
                  "id": "chem.atomic-structure",
                  "subject": "chem",
                  "name": "Atomic Structure",
                  "class": 11,
                  "weight": 0.06,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 5
                },
                {
                  "id": "chem.chemical-bonding",
                  "subject": "chem",
                  "name": "Chemical Bonding and Molecular Structure",
                  "class": 11,
                  "weight": 0.072,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 6
                },
                {
                  "id": "chem.thermodynamics",
                  "subject": "chem",
                  "name": "Chemical Thermodynamics",
                  "class": 11,
                  "weight": 0.06,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 5
                },
                {
                  "id": "chem.solutions",
                  "subject": "chem",
                  "name": "Solutions",
                  "class": 12,
                  "weight": 0.06,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 5
                },
                {
                  "id": "chem.equilibrium",
                  "subject": "chem",
                  "name": "Equilibrium",
                  "class": 11,
                  "weight": 0.088,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 7
                },
                {
                  "id": "chem.redox-electrochemistry",
                  "subject": "chem",
                  "name": "Redox Reactions and Electrochemistry",
                  "class": 12,
                  "weight": 0.06,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 5,
                  "partial": true
                },
                {
                  "id": "chem.kinetics",
                  "subject": "chem",
                  "name": "Chemical Kinetics",
                  "class": 12,
                  "weight": 0.06,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 5,
                  "partial": true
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
                  "weight": 0.024,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 2
                },
                {
                  "id": "chem.p-block",
                  "subject": "chem",
                  "name": "p-Block Elements",
                  "class": 12,
                  "weight": 0.012,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 1,
                  "partial": true
                },
                {
                  "id": "chem.d-f-block",
                  "subject": "chem",
                  "name": "d- and f-Block Elements",
                  "class": 12,
                  "weight": 0.036,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 3
                },
                {
                  "id": "chem.coordination",
                  "subject": "chem",
                  "name": "Coordination Compounds",
                  "class": 12,
                  "weight": 0.048,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 4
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
                  "weight": 0.036,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 3
                },
                {
                  "id": "chem.goc",
                  "subject": "chem",
                  "name": "Basic Principles of Organic Chemistry",
                  "class": 11,
                  "weight": 0.072,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 6,
                  "partial": true
                },
                {
                  "id": "chem.hydrocarbons",
                  "subject": "chem",
                  "name": "Hydrocarbons",
                  "class": 11,
                  "weight": 0.048,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 4
                },
                {
                  "id": "chem.haloalkanes",
                  "subject": "chem",
                  "name": "Organic Compounds Containing Halogens",
                  "class": 12,
                  "weight": 0.024,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 2,
                  "partial": true
                },
                {
                  "id": "chem.oxygen-compounds",
                  "subject": "chem",
                  "name": "Organic Compounds Containing Oxygen",
                  "class": 12,
                  "weight": 0.06,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 5
                },
                {
                  "id": "chem.nitrogen-compounds",
                  "subject": "chem",
                  "name": "Organic Compounds Containing Nitrogen",
                  "class": 12,
                  "weight": 0.024,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 2,
                  "partial": true
                },
                {
                  "id": "chem.biomolecules",
                  "subject": "chem",
                  "name": "Biomolecules",
                  "class": 12,
                  "weight": 0.048,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 4
                },
                {
                  "id": "chem.practical",
                  "subject": "chem",
                  "name": "Principles of Practical Chemistry",
                  "class": null,
                  "weight": 0.06,
                  "estimated": true,
                  "band": [
                    1,
                    3
                  ],
                  "topicCount": 5
                }
              ]
            }
          ]
        }
      ],
      "source": [
        "jm27-syl"
      ],
      "verifiedOn": "2026-11-13"
    },
    "paper": {
      "mode": "cbt",
      "totalMinutes": 180,
      "pwdMinutes": 240,
      "breaks": [],
      "subjectOrder": [
        "math",
        "phy",
        "chem"
      ],
      "totalQuestions": 75,
      "totalMarks": 300,
      "sections": [
        {
          "id": "math-a",
          "name": "Mathematics Section A",
          "subject": "math",
          "count": 20,
          "qtype": [
            "mcq-single"
          ],
          "options": 4,
          "attemptRule": {
            "compulsory": 20
          },
          "marking": "jee-main-mcq",
          "blueprint": {
            "byChapterWeight": true,
            "difficultyMix": null
          }
        },
        {
          "id": "math-b",
          "name": "Mathematics Section B",
          "subject": "math",
          "count": 5,
          "qtype": [
            "numeric"
          ],
          "numeric": {
            "integer": true,
            "rounding": "nearest-integer",
            "entry": "on-screen virtual numeric keypad"
          },
          "attemptRule": {
            "compulsory": 5
          },
          "marking": "jee-main-num",
          "blueprint": {
            "byChapterWeight": true,
            "difficultyMix": null
          }
        },
        {
          "id": "phy-a",
          "name": "Physics Section A",
          "subject": "phy",
          "count": 20,
          "qtype": [
            "mcq-single"
          ],
          "options": 4,
          "attemptRule": {
            "compulsory": 20
          },
          "marking": "jee-main-mcq",
          "blueprint": {
            "byChapterWeight": true,
            "difficultyMix": null
          }
        },
        {
          "id": "phy-b",
          "name": "Physics Section B",
          "subject": "phy",
          "count": 5,
          "qtype": [
            "numeric"
          ],
          "numeric": {
            "integer": true,
            "rounding": "nearest-integer",
            "entry": "on-screen virtual numeric keypad"
          },
          "attemptRule": {
            "compulsory": 5
          },
          "marking": "jee-main-num",
          "blueprint": {
            "byChapterWeight": true,
            "difficultyMix": null
          }
        },
        {
          "id": "chem-a",
          "name": "Chemistry Section A",
          "subject": "chem",
          "count": 20,
          "qtype": [
            "mcq-single"
          ],
          "options": 4,
          "attemptRule": {
            "compulsory": 20
          },
          "marking": "jee-main-mcq",
          "blueprint": {
            "byChapterWeight": true,
            "difficultyMix": null
          }
        },
        {
          "id": "chem-b",
          "name": "Chemistry Section B",
          "subject": "chem",
          "count": 5,
          "qtype": [
            "numeric"
          ],
          "numeric": {
            "integer": true,
            "rounding": "nearest-integer",
            "entry": "on-screen virtual numeric keypad"
          },
          "attemptRule": {
            "compulsory": 5
          },
          "marking": "jee-main-num",
          "blueprint": {
            "byChapterWeight": true,
            "difficultyMix": null
          }
        }
      ],
      "adaptivity": {
        "kind": "none"
      },
      "tools": {
        "calculator": "none",
        "referenceSheet": false,
        "periodicTable": false,
        "roughSheets": true,
        "numericKeypad": "on-screen virtual"
      },
      "source": [
        "jm27-ib"
      ],
      "verifiedOn": "2026-11-13"
    },
    "marking": {
      "jee-main-mcq": {
        "correct": 4,
        "wrong": -1,
        "blank": 0,
        "markedForReviewUnanswered": 0,
        "anomalies": {
          "multipleCorrect": "+4 to those who marked any correct option",
          "allCorrect": "+4 to all who attempted",
          "dropped": "+4 to all candidates of that shift"
        },
        "source": [
          "jm27-ib"
        ],
        "verifiedOn": "2026-11-13"
      },
      "jee-main-num": {
        "correct": 4,
        "wrong": -1,
        "blank": 0,
        "answer": {
          "integer": true,
          "rounding": "nearest-integer"
        },
        "anomalies": {
          "dropped": "+4 to all candidates of that shift"
        },
        "source": [
          "jm27-ib"
        ],
        "verifiedOn": "2026-11-13"
      }
    },
    "scoring": {
      "model": "raw-marks",
      "scales": [
        {
          "id": "total",
          "min": -75,
          "max": 300
        },
        {
          "id": "math",
          "min": -25,
          "max": 100
        },
        {
          "id": "phy",
          "min": -25,
          "max": 100
        },
        {
          "id": "chem",
          "min": -25,
          "max": 100
        }
      ],
      "reported": {
        "kind": "nta-score",
        "definition": "shift-wise percentile: 100 x (candidates in the shift with raw score <= candidate) / (candidates in the shift)",
        "decimals": 7,
        "perSubject": true,
        "totalIsNotAverageOfSubjects": true
      },
      "tieBreak": [
        "NTA score Mathematics",
        "NTA score Physics",
        "NTA score Chemistry",
        "lower incorrect:correct ratio overall",
        "lower incorrect:correct ratio Mathematics",
        "lower incorrect:correct ratio Physics",
        "lower incorrect:correct ratio Chemistry",
        "same rank"
      ],
      "bands": {
        "kind": "percentile",
        "table": null,
        "label": "estimate",
        "note": "no official marks-to-percentile table; any band shown must be labelled an estimate"
      },
      "qualifying": {
        "jee-adv": "top 2,50,000 in Paper 1 (category-wise split in packs/jee-adv)"
      },
      "source": [
        "jm27-ib"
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
        "numeric": 0.2
      },
      "qtypeShareBasis": "official counts: 5 of 25 questions per subject are numeric"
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
        "max": 100,
        "unit": "marks"
      },
      "thresholds": [],
      "estimateCard": {
        "total": "sum",
        "showBand": true
      }
    },
    "keys": {
      "prefix": "xp.jee-main."
    }
  };
  // END pack.json

  // BEGIN names (tools/build-packs.js)
  const NAMES = {
    "chapters": {
      "math-in.sets-relations-functions": {"name":"Sets, Relations and Functions","topics":[["math-in.sets-relations-functions.sets","Sets, operations, power set"],["math-in.sets-relations-functions.relations","Relations, equivalence relations"],["math-in.sets-relations-functions.functions","Functions: one-one, onto, composition, inverse; domain and range"],["math-in.sets-relations-functions.real-functions","Real-valued and special functions and their graphs"]]},
      "math-in.complex-numbers": {"name":"Complex Numbers","topics":[["math-in.complex-numbers.algebra","Complex numbers as ordered pairs, a + ib, Argand plane, algebra"],["math-in.complex-numbers.modulus-argument","Modulus and argument"]]},
      "math-in.quadratic-equations": {"name":"Quadratic Equations","topics":[["math-in.quadratic-equations.roots","Quadratic equations in real and complex systems; nature of roots"],["math-in.quadratic-equations.roots-coefficients","Relations between roots and coefficients; forming equations"]]},
      "math-in.matrices-determinants": {"name":"Matrices and Determinants","topics":[["math-in.matrices-determinants.matrix-algebra","Types and algebra of matrices"],["math-in.matrices-determinants.determinants","Determinants of order two and three; area of a triangle"],["math-in.matrices-determinants.adjoint-inverse","Adjoint and inverse"],["math-in.matrices-determinants.linear-systems","Consistency and solution of linear systems"]]},
      "math-in.permutations-combinations": {"name":"Permutations and Combinations","topics":[["math-in.permutations-combinations.counting","Fundamental principle of counting"],["math-in.permutations-combinations.p-and-c","Permutations and combinations, P(n, r), C(n, r)"]]},
      "math-in.binomial-theorem": {"name":"Binomial Theorem","topics":[["math-in.binomial-theorem.expansion","Binomial theorem for a positive integral index; general and middle terms"]]},
      "math-in.sequences-series": {"name":"Sequences and Series","topics":[["math-in.sequences-series.ap-gp","Arithmetic and geometric progressions; means; AM-GM"]]},
      "math-in.limits-continuity": {"name":"Limits and Continuity","topics":[["math-in.limits-continuity.limits","Limits"],["math-in.limits-continuity.continuity-differentiability","Continuity and differentiability"]]},
      "math-in.differentiation": {"name":"Differentiation","topics":[["math-in.differentiation.rules","Derivatives of sums, products, quotients, composite and implicit functions; second order"]]},
      "math-in.applications-of-derivatives": {"name":"Applications of Derivatives","topics":[["math-in.applications-of-derivatives.rate-of-change","Rate of change"],["math-in.applications-of-derivatives.monotonicity","Increasing and decreasing functions"],["math-in.applications-of-derivatives.maxima-minima","Maxima and minima"]]},
      "math-in.indefinite-integrals": {"name":"Indefinite Integrals","topics":[["math-in.indefinite-integrals.standard-integrals","Integration as anti-derivative; standard integrals"],["math-in.indefinite-integrals.methods","Substitution, parts, partial fractions, trigonometric identities"]]},
      "math-in.definite-integrals": {"name":"Definite Integrals and Areas","topics":[["math-in.definite-integrals.properties","Fundamental theorem and properties of definite integrals"],["math-in.definite-integrals.areas","Areas bounded by simple curves"]]},
      "math-in.differential-equations": {"name":"Differential Equations","topics":[["math-in.differential-equations.order-degree","Order and degree"],["math-in.differential-equations.separable","Separation of variables"],["math-in.differential-equations.homogeneous-linear","Homogeneous and linear first-order equations"]]},
      "math-in.straight-lines": {"name":"Straight Lines","topics":[["math-in.straight-lines.coordinates-locus","Distance and section formulae; locus"],["math-in.straight-lines.line-forms","Slope and forms of a line; angle between lines"],["math-in.straight-lines.distance-concurrency","Distance from a point; concurrency; centroid, orthocentre, circumcentre"]]},
      "math-in.circles": {"name":"Circles","topics":[["math-in.circles.equations","Standard and general equations of a circle"],["math-in.circles.line-circle","Intersection of a line and a circle"]]},
      "math-in.conic-sections": {"name":"Conic Sections","topics":[["math-in.conic-sections.parabola","Parabola in standard form"],["math-in.conic-sections.ellipse","Ellipse in standard form"],["math-in.conic-sections.hyperbola","Hyperbola in standard form"]]},
      "math-in.vectors": {"name":"Vector Algebra","topics":[["math-in.vectors.basics-products","Vectors, components, scalar and vector products"]]},
      "math-in.3d-geometry": {"name":"Three Dimensional Geometry","topics":[["math-in.3d-geometry.direction-cosines","Coordinates, distance, section formula, direction cosines and ratios"],["math-in.3d-geometry.lines","Equation of a line; skew lines and shortest distance"]]},
      "math-in.trigonometry": {"name":"Trigonometry","topics":[["math-in.trigonometry.identities-functions","Trigonometric functions and identities"]]},
      "math-in.inverse-trigonometry": {"name":"Inverse Trigonometric Functions","topics":[["math-in.inverse-trigonometry.properties","Inverse trigonometric functions and their properties"]]},
      "math-in.statistics": {"name":"Statistics","topics":[["math-in.statistics.central-tendency-dispersion","Mean, median, mode; variance, standard deviation, mean deviation"]]},
      "math-in.probability": {"name":"Probability","topics":[["math-in.probability.basic","Probability of events; addition and multiplication theorems"],["math-in.probability.conditional-bayes","Conditional probability, total probability, Bayes' theorem"],["math-in.probability.random-variables","Random variables and probability distributions"]]},
      "phy.units-measurements": {"name":"Units and Measurements","topics":[["phy.units-measurements.si-units","SI units, fundamental and derived units"],["phy.units-measurements.errors","Least count, significant figures and errors in measurement"],["phy.units-measurements.dimensions","Dimensions and dimensional analysis"]]},
      "phy.kinematics": {"name":"Kinematics","topics":[["phy.kinematics.motion-1d","Motion in a straight line, graphs and uniformly accelerated motion"],["phy.kinematics.relative-velocity","Relative velocity"],["phy.kinematics.projectile","Projectile motion"],["phy.kinematics.circular-motion","Uniform circular motion"]]},
      "phy.laws-of-motion": {"name":"Laws of Motion","topics":[["phy.laws-of-motion.newton-laws","Newton's laws, momentum and impulse"],["phy.laws-of-motion.momentum-conservation","Conservation of linear momentum; equilibrium of concurrent forces"],["phy.laws-of-motion.friction","Static, kinetic and rolling friction"],["phy.laws-of-motion.circular-dynamics","Dynamics of circular motion: level and banked roads"]]},
      "phy.work-energy-power": {"name":"Work, Energy and Power","topics":[["phy.work-energy-power.work","Work by constant and variable forces; work-energy theorem"],["phy.work-energy-power.power","Power"],["phy.work-energy-power.potential-energy","Potential energy, spring energy, conservative forces, conservation of energy"],["phy.work-energy-power.vertical-circle","Motion in a vertical circle"],["phy.work-energy-power.collisions","Elastic and inelastic collisions in one and two dimensions"]]},
      "phy.rotational-motion": {"name":"System of Particles and Rotational Motion","topics":[["phy.rotational-motion.centre-of-mass","Centre of mass of particle systems and rigid bodies"],["phy.rotational-motion.torque-angular-momentum","Torque, angular momentum and its conservation"],["phy.rotational-motion.moment-of-inertia","Moment of inertia, radius of gyration, parallel and perpendicular axes"],["phy.rotational-motion.rigid-body-dynamics","Rigid body rotation about a fixed axis; equilibrium of rigid bodies"]]},
      "phy.gravitation": {"name":"Gravitation","topics":[["phy.gravitation.law-of-gravitation","Universal law of gravitation; acceleration due to gravity and its variation"],["phy.gravitation.kepler-laws","Kepler's laws"],["phy.gravitation.gravitational-potential","Gravitational field, potential and potential energy"],["phy.gravitation.satellites","Escape velocity, orbital velocity, satellites and geostationary orbits"]]},
      "phy.solids-fluids": {"name":"Properties of Solids and Liquids","topics":[["phy.solids-fluids.elasticity","Stress, strain, Hooke's law, Young's, bulk and rigidity moduli"],["phy.solids-fluids.fluid-pressure","Fluid pressure, Pascal's law, buoyancy"],["phy.solids-fluids.viscosity","Viscosity, Stokes' law, terminal velocity"],["phy.solids-fluids.bernoulli","Streamline flow, equation of continuity, Bernoulli's principle"],["phy.solids-fluids.surface-tension","Surface energy and tension, angle of contact, drops, bubbles, capillary rise"]]},
      "phy.thermal-properties": {"name":"Thermal Properties of Matter","topics":[["phy.thermal-properties.thermal-expansion","Temperature and thermal expansion"],["phy.thermal-properties.calorimetry","Specific heat, calorimetry, change of state, latent heat"],["phy.thermal-properties.heat-transfer","Conduction, convection and radiation"]]},
      "phy.thermodynamics": {"name":"Thermodynamics","topics":[["phy.thermodynamics.zeroth-first-law","Thermal equilibrium, zeroth law; heat, work, internal energy, first law"],["phy.thermodynamics.processes","Isothermal and adiabatic processes"],["phy.thermodynamics.second-law","Second law; reversible and irreversible processes"]]},
      "phy.kinetic-theory": {"name":"Kinetic Theory of Gases","topics":[["phy.kinetic-theory.ideal-gas","Equation of state of an ideal gas; work on compressing a gas"],["phy.kinetic-theory.kinetic-interpretation","Kinetic theory: pressure, kinetic interpretation of temperature, rms speed"],["phy.kinetic-theory.specific-heats","Degrees of freedom, equipartition, specific heats Cv and Cp"],["phy.kinetic-theory.mean-free-path","Mean free path, Avogadro's number"]]},
      "phy.oscillations": {"name":"Oscillations","topics":[["phy.oscillations.periodic-motion","Periodic motion: period, frequency, displacement as a function of time"],["phy.oscillations.shm","Simple harmonic motion: equation, phase, energy (linear and angular)"],["phy.oscillations.spring-pendulum","Spring oscillations and the simple pendulum"]]},
      "phy.waves": {"name":"Waves","topics":[["phy.waves.wave-motion","Longitudinal and transverse waves; progressive wave equation and speed"],["phy.waves.superposition","Superposition and reflection of waves"],["phy.waves.standing-waves","Standing waves in strings and organ pipes; harmonics"],["phy.waves.beats","Beats"]]},
      "phy.electrostatics": {"name":"Electrostatics","topics":[["phy.electrostatics.coulomb","Electric charge, Coulomb's law, superposition, continuous distributions"],["phy.electrostatics.electric-field","Electric field and field lines; electric dipole and torque on a dipole"],["phy.electrostatics.gauss-law","Electric flux and Gauss's law with applications"],["phy.electrostatics.potential","Electric potential, equipotentials, potential energy of charges and dipoles"],["phy.electrostatics.conductors-dielectrics","Conductors, insulators, dielectrics and polarisation"],["phy.electrostatics.capacitors","Capacitance, combinations, parallel plate with dielectric, stored energy"]]},
      "phy.current-electricity": {"name":"Current Electricity","topics":[["phy.current-electricity.ohms-law","Drift velocity, mobility, Ohm's law, resistivity and its temperature dependence"],["phy.current-electricity.resistor-networks","Series and parallel resistors"],["phy.current-electricity.cells","EMF, internal resistance, combinations of cells"],["phy.current-electricity.kirchhoff","Kirchhoff's laws and applications"],["phy.current-electricity.bridges","Wheatstone bridge and metre bridge"],["phy.current-electricity.power-heating","Electrical energy, power and heating effect of current"]]},
      "phy.magnetic-effects": {"name":"Magnetic Effects of Current and Magnetism","topics":[["phy.magnetic-effects.biot-savart","Biot-Savart law: field of a circular loop"],["phy.magnetic-effects.ampere-law","Ampere's law: long straight wire and solenoid"],["phy.magnetic-effects.magnetic-force","Force on moving charges and currents; force between parallel currents"],["phy.magnetic-effects.galvanometer","Torque on a current loop; moving coil galvanometer, ammeter and voltmeter"],["phy.magnetic-effects.magnetic-dipole","Current loop and bar magnet as magnetic dipoles; field lines"],["phy.magnetic-effects.magnetic-materials","Para-, dia- and ferromagnetism; effect of temperature"]]},
      "phy.emi-ac": {"name":"Electromagnetic Induction and Alternating Currents","topics":[["phy.emi-ac.faraday-lenz","Faraday's law, induced emf, Lenz's law"],["phy.emi-ac.eddy-currents","Eddy currents"],["phy.emi-ac.inductance","Self and mutual inductance"],["phy.emi-ac.ac-circuits","Peak and rms values, reactance, impedance, LCR series circuit, resonance"],["phy.emi-ac.ac-power","Power in AC circuits, wattless current"],["phy.emi-ac.generator-transformer","AC generator and transformer"]]},
      "phy.em-waves": {"name":"Electromagnetic Waves","topics":[["phy.em-waves.displacement-current","Displacement current"],["phy.em-waves.em-wave-properties","Electromagnetic waves and their characteristics"],["phy.em-waves.em-spectrum","Electromagnetic spectrum and uses"]]},
      "phy.ray-optics": {"name":"Ray Optics","topics":[["phy.ray-optics.mirrors","Reflection; spherical mirrors and the mirror formula"],["phy.ray-optics.refraction-tir","Refraction at plane and spherical surfaces; total internal reflection"],["phy.ray-optics.lenses","Thin lens and lens maker's formulae, power, combinations, magnification"],["phy.ray-optics.prism","Refraction, deviation and dispersion by a prism"],["phy.ray-optics.optical-instruments","Microscope and astronomical telescope"]]},
      "phy.wave-optics": {"name":"Wave Optics","topics":[["phy.wave-optics.huygens","Wavefronts and Huygens' principle"],["phy.wave-optics.interference","Interference and Young's double-slit experiment"],["phy.wave-optics.diffraction","Single-slit diffraction"],["phy.wave-optics.polarisation","Polarisation, Brewster's law, Polaroids"]]},
      "phy.dual-nature": {"name":"Dual Nature of Radiation and Matter","topics":[["phy.dual-nature.photoelectric","Photoelectric effect and Einstein's equation"],["phy.dual-nature.de-broglie","Matter waves and the de Broglie relation"]]},
      "phy.atoms-nuclei": {"name":"Atoms and Nuclei","topics":[["phy.atoms-nuclei.bohr-model","Rutherford scattering, Bohr model, hydrogen spectrum"],["phy.atoms-nuclei.nucleus","Nuclear composition and size, mass defect, binding energy per nucleon"],["phy.atoms-nuclei.fission-fusion","Nuclear fission and fusion"]]},
      "phy.semiconductors": {"name":"Semiconductor Electronics","topics":[["phy.semiconductors.diodes","Semiconductors; p-n junction diode characteristics; rectifier"],["phy.semiconductors.special-diodes","LED, photodiode, solar cell, Zener diode as regulator"],["phy.semiconductors.logic-gates","Logic gates (OR, AND, NOT, NAND, NOR)"]]},
      "phy.experimental-skills": {"name":"Experimental Skills","topics":[["phy.experimental-skills.measuring-instruments","Vernier callipers and screw gauge"],["phy.experimental-skills.mechanics-experiments","Pendulum, metre scale moments, Young's modulus, surface tension, viscosity"],["phy.experimental-skills.thermal-sound-experiments","Resonance tube speed of sound; specific heat by mixtures"],["phy.experimental-skills.electrical-experiments","Metre bridge, Ohm's law, galvanometer figure of merit"],["phy.experimental-skills.optics-experiments","Focal lengths of mirrors and lenses; prism deviation; refractive index"],["phy.experimental-skills.device-experiments","Diode and Zener characteristics; identifying components"]]},
      "chem.basic-concepts": {"name":"Some Basic Concepts of Chemistry","topics":[["chem.basic-concepts.atomic-theory","Matter, Dalton's atomic theory, laws of chemical combination"],["chem.basic-concepts.mole-concept","Atomic and molecular masses, mole concept, molar mass"],["chem.basic-concepts.formulae","Percentage composition, empirical and molecular formulae"],["chem.basic-concepts.stoichiometry","Chemical equations and stoichiometry"]]},
      "chem.atomic-structure": {"name":"Atomic Structure","topics":[["chem.atomic-structure.em-radiation","Electromagnetic radiation, photoelectric effect"],["chem.atomic-structure.bohr-model","Hydrogen spectrum and the Bohr model"],["chem.atomic-structure.dual-nature-uncertainty","de Broglie relation and the uncertainty principle"],["chem.atomic-structure.quantum-model","Quantum mechanical model, quantum numbers, shapes of orbitals"],["chem.atomic-structure.electronic-configuration","Aufbau, Pauli and Hund's rules; electronic configuration"]]},
      "chem.chemical-bonding": {"name":"Chemical Bonding and Molecular Structure","topics":[["chem.chemical-bonding.ionic-bonding","Kossel-Lewis approach, ionic bonding, lattice enthalpy"],["chem.chemical-bonding.polarity","Electronegativity, Fajan's rule, dipole moment"],["chem.chemical-bonding.vsepr","VSEPR theory and shapes of molecules"],["chem.chemical-bonding.vbt-hybridisation","Valence bond theory, hybridisation (s, p, d), resonance"],["chem.chemical-bonding.mot","Molecular orbital theory, bond order, homonuclear diatomics"],["chem.chemical-bonding.hydrogen-metallic-bonding","Hydrogen bonding and metallic bonding"]]},
      "chem.thermodynamics": {"name":"Chemical Thermodynamics","topics":[["chem.thermodynamics.system-state-functions","System, surroundings, intensive and extensive properties, state functions"],["chem.thermodynamics.first-law-enthalpy","First law: work, heat, internal energy, enthalpy, heat capacity"],["chem.thermodynamics.thermochemistry","Hess's law; enthalpies of formation, combustion, bond dissociation, lattice"],["chem.thermodynamics.entropy-gibbs","Second law, entropy, Gibbs energy and spontaneity"],["chem.thermodynamics.gibbs-equilibrium","Standard Gibbs energy change and the equilibrium constant"]]},
      "chem.solutions": {"name":"Solutions","topics":[["chem.solutions.concentration","Concentration terms: molality, molarity, mole fraction, percentage, normality"],["chem.solutions.henrys-law","Henry's law"],["chem.solutions.raoults-law","Vapour pressure, Raoult's law, ideal and non-ideal solutions"],["chem.solutions.colligative","Colligative properties and molar mass determination"],["chem.solutions.vant-hoff","Abnormal molar mass, van't Hoff factor"]]},
      "chem.equilibrium": {"name":"Equilibrium","topics":[["chem.equilibrium.physical-equilibria","Equilibria in physical processes"],["chem.equilibrium.equilibrium-constants","Law of mass action, Kp and Kc, reaction quotient"],["chem.equilibrium.le-chatelier","Le Chatelier's principle; factors affecting equilibrium"],["chem.equilibrium.acids-bases","Arrhenius, Bronsted-Lowry and Lewis acids and bases; ionisation constants"],["chem.equilibrium.ph","Ionisation of water, pH, multistage ionisation"],["chem.equilibrium.buffers-hydrolysis","Common ion effect, salt hydrolysis, buffer solutions"],["chem.equilibrium.solubility-product","Solubility product of sparingly soluble salts"]]},
      "chem.redox-electrochemistry": {"name":"Redox Reactions and Electrochemistry","topics":[["chem.redox-electrochemistry.redox","Oxidation number, redox reactions and balancing"],["chem.redox-electrochemistry.conductance","Electrolytic conductance, molar conductivity, Kohlrausch's law"],["chem.redox-electrochemistry.galvanic-cells","Galvanic and electrolytic cells, electrode potentials, emf"],["chem.redox-electrochemistry.nernst","Nernst equation; cell potential and Gibbs energy"],["chem.redox-electrochemistry.batteries","Dry cell, lead accumulator, fuel cells"]]},
      "chem.kinetics": {"name":"Chemical Kinetics","topics":[["chem.kinetics.rate-factors","Rate of reaction and factors affecting it"],["chem.kinetics.rate-law","Order, molecularity, rate law and rate constant"],["chem.kinetics.integrated-rate","Zero and first order reactions, half-life"],["chem.kinetics.arrhenius","Temperature dependence, Arrhenius equation, activation energy"],["chem.kinetics.collision-theory","Collision theory of bimolecular gaseous reactions"]]},
      "chem.periodicity": {"name":"Classification of Elements and Periodicity","topics":[["chem.periodicity.periodic-table","Modern periodic law and the periodic table; s, p, d, f blocks"],["chem.periodicity.periodic-trends","Trends in radii, ionisation enthalpy, electron gain enthalpy, valence, electronegativity"]]},
      "chem.p-block": {"name":"p-Block Elements","topics":[["chem.p-block.group-trends","Groups 13 to 18: trends in properties; anomalous first elements"]]},
      "chem.d-f-block": {"name":"d- and f-Block Elements","topics":[["chem.d-f-block.transition-trends","Transition elements: configuration, oxidation states, colour, magnetism, catalysis, alloys"],["chem.d-f-block.dichromate-permanganate","Potassium dichromate and permanganate; oxoanions of Cr and Mn"],["chem.d-f-block.lanthanoids-actinoids","Lanthanoids and actinoids; lanthanoid contraction"]]},
      "chem.coordination": {"name":"Coordination Compounds","topics":[["chem.coordination.werner-nomenclature","Werner's theory, ligands, denticity, IUPAC nomenclature"],["chem.coordination.isomerism","Isomerism in coordination compounds"],["chem.coordination.bonding-vbt-cft","Valence bond and crystal field theory; colour and magnetism"],["chem.coordination.applications-carbonyls","Stability, importance and applications; metal carbonyls"]]},
      "chem.purification-characterisation": {"name":"Purification and Characterisation of Organic Compounds","topics":[["chem.purification-characterisation.purification","Crystallisation, sublimation, distillation, extraction, chromatography"],["chem.purification-characterisation.qualitative-elements","Detection of nitrogen, sulphur, phosphorus and halogens"],["chem.purification-characterisation.quantitative-analysis","Estimation of elements; empirical and molecular formulae"]]},
      "chem.goc": {"name":"Basic Principles of Organic Chemistry","topics":[["chem.goc.hybridisation-shapes","Tetravalency, hybridisation and shapes of organic molecules"],["chem.goc.nomenclature","Classification, functional groups, homologous series, IUPAC nomenclature"],["chem.goc.isomerism","Structural and stereoisomerism"],["chem.goc.reactive-intermediates","Bond fission; carbocations, carbanions, free radicals; electrophiles and nucleophiles"],["chem.goc.electronic-effects","Inductive, electromeric, resonance and hyperconjugation effects"],["chem.goc.reaction-types","Substitution, addition, elimination and rearrangement"]]},
      "chem.hydrocarbons": {"name":"Hydrocarbons","topics":[["chem.hydrocarbons.alkanes","Alkanes: conformations, halogenation"],["chem.hydrocarbons.alkenes","Alkenes: geometrical isomerism, electrophilic addition, peroxide effect, ozonolysis"],["chem.hydrocarbons.alkynes","Alkynes: acidity, additions, polymerisation"],["chem.hydrocarbons.aromatic","Benzene: aromaticity, electrophilic substitution, Friedel-Crafts, directing groups"]]},
      "chem.haloalkanes": {"name":"Organic Compounds Containing Halogens","topics":[["chem.haloalkanes.substitution","Preparation, C-X bond, nucleophilic substitution mechanisms"],["chem.haloalkanes.uses-environment","Chloroform, iodoform, freons, DDT: uses and effects"]]},
      "chem.oxygen-compounds": {"name":"Organic Compounds Containing Oxygen","topics":[["chem.oxygen-compounds.alcohols","Alcohols: identification, dehydration and other reactions"],["chem.oxygen-compounds.phenols","Phenols: acidity, electrophilic substitution, Reimer-Tiemann"],["chem.oxygen-compounds.ethers","Ethers: structure, Williamson synthesis, C-O cleavage"],["chem.oxygen-compounds.carbonyls","Aldehydes and ketones: nucleophilic addition, Grignard, aldol, Cannizzaro, haloform"],["chem.oxygen-compounds.carboxylic-acids","Carboxylic acids: acidity, preparation and reactions"]]},
      "chem.nitrogen-compounds": {"name":"Organic Compounds Containing Nitrogen","topics":[["chem.nitrogen-compounds.amines","Amines: classification, structure, basicity, identification"],["chem.nitrogen-compounds.diazonium","Diazonium salts: Sandmeyer and azo coupling"]]},
      "chem.biomolecules": {"name":"Biomolecules","topics":[["chem.biomolecules.carbohydrates","Carbohydrates: classification, glucose, fructose, disaccharides"],["chem.biomolecules.proteins","Amino acids, peptides, protein structure, denaturation, enzymes"],["chem.biomolecules.vitamins-hormones","Vitamins and hormones"],["chem.biomolecules.nucleic-acids","DNA and RNA"]]},
      "chem.practical": {"name":"Principles of Practical Chemistry","topics":[["chem.practical.functional-group-tests","Detection of extra elements and functional groups"],["chem.practical.preparations","Preparation of Mohr's salt, potash alum, acetanilide, p-nitroacetanilide, aniline yellow, iodoform"],["chem.practical.titrimetry","Acid-base and KMnO4 titrations"],["chem.practical.salt-analysis","Qualitative salt analysis: cations and anions"],["chem.practical.physical-experiments","Enthalpy of solution and neutralisation; sols; iodide-peroxide kinetics"]]}
    }
  };
  // END names

  // BEGIN manifest.json (tools/build-content.js, tools/build-packs.js)
  const MANIFEST = {
    "format": 1,
    "pack": "jee-main",
    "dataFormat": 4,
    "release": 1,
    "dir": "content-dist/",
    "version": "31359fad70e1",
    "generator": "tools/build-content.js",
    "asOf": "2026-11-16",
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
        "id": "phy.units-measurements",
        "bank": "phy",
        "idPrefix": "phy:",
        "file": "phy/units-measurements.fc9e3864ebac.en.json",
        "topics": [
          "phy.units-measurements.si-units",
          "phy.units-measurements.errors",
          "phy.units-measurements.dimensions"
        ],
        "count": 1,
        "bytes": 1979,
        "sha256": "fc9e3864ebac6c969dcc6f85c485d081a622a1e9e0842b27039bceb9579d9a18"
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
      "chem.basic-concepts.atomic-theory": {
        "easy": {
          "assertion-reason": 1,
          "mcq-single": 1,
          "statement-count": 1
        },
        "medium": {
          "numeric": 1
        }
      },
      "chem.basic-concepts.formulae": {
        "easy": {
          "mcq-single": 1,
          "numeric": 1
        },
        "medium": {
          "numeric": 2
        }
      },
      "chem.basic-concepts.mole-concept": {
        "easy": {
          "mcq-single": 5,
          "numeric": 2
        },
        "medium": {
          "match-list": 1
        }
      },
      "chem.basic-concepts.stoichiometry": {
        "easy": {
          "assertion-reason": 1,
          "match-list": 1,
          "mcq-single": 3,
          "numeric": 5
        },
        "medium": {
          "numeric": 2
        }
      },
      "chem.chemical-bonding.hydrogen-metallic-bonding": {
        "easy": {
          "mcq-single": 1
        },
        "medium": {
          "assertion-reason": 1,
          "mcq-single": 1
        }
      },
      "chem.chemical-bonding.ionic-bonding": {
        "easy": {
          "mcq-single": 4
        }
      },
      "chem.chemical-bonding.mot": {
        "easy": {
          "mcq-single": 2
        },
        "medium": {
          "assertion-reason": 1,
          "mcq-single": 1,
          "statement-count": 1
        }
      },
      "chem.chemical-bonding.polarity": {
        "easy": {
          "mcq-single": 2
        },
        "medium": {
          "assertion-reason": 1,
          "mcq-single": 1
        }
      },
      "chem.chemical-bonding.vbt-hybridisation": {
        "easy": {
          "mcq-single": 3
        },
        "medium": {
          "mcq-single": 1,
          "numeric": 1
        }
      },
      "chem.chemical-bonding.vsepr": {
        "easy": {
          "assertion-reason": 1,
          "mcq-single": 4
        }
      },
      "math-in.limits-continuity.continuity-differentiability": {
        "easy": {
          "numeric": 1
        },
        "hard": {
          "mcq-single": 1,
          "numeric": 1
        },
        "medium": {
          "mcq-single": 2,
          "numeric": 2
        },
        "medium-hard": {
          "numeric": 1
        }
      },
      "math-in.limits-continuity.limits": {
        "easy": {
          "mcq-single": 10
        },
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 4,
          "numeric": 3
        },
        "medium-hard": {
          "mcq-single": 3,
          "numeric": 1
        }
      },
      "math-in.quadratic-equations.roots": {
        "easy": {
          "mcq-single": 4,
          "numeric": 3
        },
        "medium": {
          "mcq-single": 5,
          "numeric": 1
        },
        "medium-hard": {
          "mcq-single": 1,
          "numeric": 1
        }
      },
      "math-in.quadratic-equations.roots-coefficients": {
        "easy": {
          "mcq-single": 5
        },
        "medium": {
          "mcq-single": 7,
          "numeric": 4
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "phy.kinematics.circular-motion": {
        "easy": {
          "assertion-reason": 1,
          "mcq-single": 3
        }
      },
      "phy.kinematics.motion-1d": {
        "easy": {
          "mcq-single": 5,
          "numeric": 2
        },
        "medium": {
          "mcq-single": 1,
          "numeric": 1
        }
      },
      "phy.kinematics.projectile": {
        "easy": {
          "mcq-single": 5,
          "numeric": 1
        },
        "medium": {
          "mcq-single": 2,
          "numeric": 1
        },
        "medium-hard": {
          "numeric": 1
        }
      },
      "phy.kinematics.relative-velocity": {
        "easy": {
          "mcq-single": 2,
          "numeric": 2
        },
        "medium": {
          "mcq-single": 1,
          "numeric": 2
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "phy.laws-of-motion.circular-dynamics": {
        "easy": {
          "mcq-single": 1,
          "numeric": 2
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "phy.laws-of-motion.friction": {
        "easy": {
          "mcq-single": 2,
          "numeric": 1
        },
        "medium": {
          "mcq-single": 1,
          "numeric": 3
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "phy.laws-of-motion.momentum-conservation": {
        "easy": {
          "mcq-single": 2
        },
        "medium": {
          "mcq-single": 1,
          "numeric": 1
        }
      },
      "phy.laws-of-motion.newton-laws": {
        "easy": {
          "mcq-single": 5,
          "numeric": 1
        },
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "phy.units-measurements.dimensions": {
        "medium": {
          "match-list": 1
        }
      }
    },
    "total": 172
  };
  // END manifest.json

  const HOOKS = { names: NAMES };

  root.EXAM_PACKS.register(PACK, HOOKS);
  // The content manifest of the pack's approved questions (null until a bank
  // ships): core/loader.js then finds and loads its chunks.
  if (MANIFEST) root.LOADER.register(MANIFEST);
})(typeof self !== "undefined" ? self : globalThis);
