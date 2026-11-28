/*
 * The NEET-UG exam pack (platform E1.8): registers packs/neet/pack.json with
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
    "id": "neet",
    "version": "2026.1",
    "status": "beta",
    "names": {
      "en": "NEET-UG",
      "long": {
        "en": "NEET (UG)"
      }
    },
    "description": { "en": "Physics, Chemistry and Biology practice for NEET (UG)." },
    "tagline": { "en": "Your white coat starts with today's set." },
    "trademark": {
      "mark": null,
      "notice": {
        "en": "This product is not affiliated with, endorsed by or approved by the National Testing Agency (NTA) or the National Medical Commission (NMC)."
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
        20
      ],
      "minorsExpected": true,
      "countries": [
        "IN"
      ]
    },
    "facts": {
      "file": "packs/neet/facts.md",
      "verifiedOn": "2026-11-13",
      "sources": [
        "neet26-ib",
        "neet26-syl",
        "neet26-reexam",
        "neet26-measures",
        "neet26-result",
        "neet25-ib",
        "ncert-bio11",
        "ncert-bio12",
        "sec-cbt2027"
      ]
    },
    "sources": {
      "neet26-ib": {
        "title": "Information Bulletin, NEET (UG) 2026",
        "body": "NTA",
        "date": "2026-02-08",
        "url": "https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/202602231394640855.pdf"
      },
      "neet26-syl": {
        "title": "Syllabus for NEET (UG) 2026 (NMC UGMEB public notice dated 22.12.2025)",
        "body": "NMC, published by NTA",
        "date": "2025-12-22",
        "url": "https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/01/202601081066816297.pdf"
      },
      "neet26-reexam": {
        "title": "Public Notice: Conduct of Re-examination for NEET (UG) 2026",
        "body": "NTA",
        "date": "2026-05-15",
        "url": "https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/05/20260515960654684.pdf"
      },
      "neet26-measures": {
        "title": "Public Notice: Student-Friendly Measures Introduced for NEET (UG) 2026",
        "body": "NTA",
        "date": "2026-06-12",
        "url": "https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/06/202606121235115637.pdf"
      },
      "neet26-result": {
        "title": "Press Release: NTA Declares Result of NEET (UG) 2026",
        "body": "NTA",
        "date": "2026-07-16",
        "url": "https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/07/20260716477215762.pdf"
      },
      "neet25-ib": {
        "title": "Information Bulletin, NEET (UG) 2025 (dates the 180-compulsory pattern)",
        "body": "NTA",
        "date": "2025-02",
        "url": "https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2025/02/2025020754.pdf"
      },
      "ncert-bio11": {
        "title": "NCERT Biology Textbook for Class XI, contents (Reprint 2026-27)",
        "body": "NCERT",
        "date": "2026",
        "url": "https://ncert.nic.in/textbook/pdf/kebo1ps.pdf"
      },
      "ncert-bio12": {
        "title": "NCERT Biology Textbook for Class XII, contents (Reprint 2026-27)",
        "body": "NCERT",
        "date": "2026",
        "url": "https://ncert.nic.in/textbook/pdf/lebo1ps.pdf"
      },
      "sec-cbt2027": {
        "title": "News reports: NEET-UG to move to CBT from 2027 (Union Education Minister, 15 May 2026; NTA to Supreme Court)",
        "body": "India Today NE; Medical Dialogues",
        "date": "2026-05",
        "secondary": true,
        "url": "https://www.indiatodayne.in/national/story/neet-ug-to-go-fully-computer-based-from-2027-after-paper-leak-row-union-education-minister-dharmendra-pradhan-1392240-2026-05-15"
      }
    },
    "exam": {
      "conductingBody": "National Testing Agency (NTA); syllabus by National Medical Commission (NMC, UGMEB)",
      "mode": "omr",
      "modeText": "single day, single shift, pen and paper (OMR answer sheet)",
      "mode2027": {
        "value": "cbt",
        "status": "announced by the Union Education Minister (15 May 2026) and reported as stated by NTA to the Supreme Court; no NTA notice or 2027 bulletin yet",
        "secondary": true,
        "source": [
          "sec-cbt2027"
        ],
        "verifiedOn": "2026-11-13"
      },
      "date2026": "2026-05-03 (cancelled; re-examination held 2026-06-21)",
      "timing2026": "14:00-17:00 IST in the bulletin; 14:00-17:15 IST for the 21 June 2026 re-examination (195-minute window incl. formalities)",
      "languages": [
        "as",
        "bn",
        "en",
        "gu",
        "hi",
        "kn",
        "ml",
        "mr",
        "or",
        "pa",
        "ta",
        "te",
        "ur"
      ],
      "languageRule": "English booklet, or bilingual English + Hindi, or English + chosen regional language (regional media only at centres in the listed states/UTs); medium cannot be changed; English version final.",
      "eligibility": {
        "minAge": "17 years on or before 31 December of the year of the NEET-UG examination",
        "upperAge": null
      },
      "source": [
        "neet26-ib",
        "neet26-reexam",
        "neet26-measures"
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
        "kind": "marks",
        "min": 0,
        "max": 720
      }
    },
    "variants": [
      {
        "id": "2026",
        "name": "NEET (UG) 2026 pattern",
        "default": true,
        "sectionScale": null,
        "subjectScales": {
          "phy": [
            -45,
            180
          ],
          "chem": [
            -45,
            180
          ],
          "bio": [
            -90,
            360
          ]
        },
        "source": [
          "neet26-ib"
        ],
        "verifiedOn": "2026-11-13"
      }
    ],
    "syllabus": {
      "banks": [
        "phy",
        "chem",
        "bio"
      ],
      "bankFiles": {
        "phy": "content/phy/syllabus.json",
        "chem": "content/chem/syllabus.json",
        "bio": "content/bio/syllabus.json"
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
        },
        {
          "id": "bio",
          "bank": "bio",
          "name": "Biology (Botany & Zoology)",
          "topics": [
            "bio.living-world",
            "bio.biological-classification",
            "bio.plant-kingdom",
            "bio.animal-kingdom",
            "bio.morphology-plants",
            "bio.anatomy-plants",
            "bio.animal-organisation",
            "bio.cell",
            "bio.biomolecules",
            "bio.cell-cycle",
            "bio.photosynthesis",
            "bio.respiration-plants",
            "bio.plant-growth",
            "bio.breathing",
            "bio.circulation",
            "bio.excretion",
            "bio.locomotion",
            "bio.neural-control",
            "bio.chemical-coordination",
            "bio.plant-reproduction",
            "bio.human-reproduction",
            "bio.reproductive-health",
            "bio.inheritance",
            "bio.molecular-inheritance",
            "bio.evolution",
            "bio.health-disease",
            "bio.microbes-welfare",
            "bio.biotech-principles",
            "bio.biotech-applications",
            "bio.organisms-populations",
            "bio.ecosystem",
            "bio.biodiversity"
          ]
        }
      ],
      "sections": [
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
                  "weight": 0.052,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 5
                },
                {
                  "id": "phy.laws-of-motion",
                  "subject": "phy",
                  "name": "Laws of Motion",
                  "class": 11,
                  "weight": 0.041,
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
                  "weight": 0.041,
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
                  "weight": 0.041,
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
                  "weight": 0.041,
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
                  "weight": 0.041,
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
                  "weight": 0.06,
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
                  "weight": 0.041,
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
        },
        {
          "id": "bio",
          "name": "Biology (Botany & Zoology)",
          "subjects": [
            "bio"
          ],
          "domains": [
            {
              "id": "bio-diversity",
              "name": "Diversity in Living World",
              "topics": [
                {
                  "id": "bio.living-world",
                  "subject": "bio",
                  "name": "The Living World",
                  "class": 11,
                  "weight": 0.021,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 2,
                  "strand": "general"
                },
                {
                  "id": "bio.biological-classification",
                  "subject": "bio",
                  "name": "Biological Classification",
                  "class": 11,
                  "weight": 0.032,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 3,
                  "strand": "botany"
                },
                {
                  "id": "bio.plant-kingdom",
                  "subject": "bio",
                  "name": "Plant Kingdom",
                  "class": 11,
                  "weight": 0.042,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 4,
                  "strand": "botany"
                },
                {
                  "id": "bio.animal-kingdom",
                  "subject": "bio",
                  "name": "Animal Kingdom",
                  "class": 11,
                  "weight": 0.021,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 2,
                  "strand": "zoology"
                }
              ]
            },
            {
              "id": "bio-structural",
              "name": "Structural Organisation in Animals and Plants",
              "topics": [
                {
                  "id": "bio.morphology-plants",
                  "subject": "bio",
                  "name": "Morphology of Flowering Plants",
                  "class": 11,
                  "weight": 0.042,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 4,
                  "strand": "botany"
                },
                {
                  "id": "bio.anatomy-plants",
                  "subject": "bio",
                  "name": "Anatomy of Flowering Plants",
                  "class": 11,
                  "weight": 0.021,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 2,
                  "strand": "botany"
                },
                {
                  "id": "bio.animal-organisation",
                  "subject": "bio",
                  "name": "Structural Organisation in Animals",
                  "class": 11,
                  "weight": 0.021,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 2,
                  "strand": "zoology"
                }
              ]
            },
            {
              "id": "bio-cell",
              "name": "Cell Structure and Function",
              "topics": [
                {
                  "id": "bio.cell",
                  "subject": "bio",
                  "name": "Cell: The Unit of Life",
                  "class": 11,
                  "weight": 0.042,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 4,
                  "strand": "botany"
                },
                {
                  "id": "bio.biomolecules",
                  "subject": "bio",
                  "name": "Biomolecules",
                  "class": 11,
                  "weight": 0.021,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 2,
                  "strand": "zoology"
                },
                {
                  "id": "bio.cell-cycle",
                  "subject": "bio",
                  "name": "Cell Cycle and Cell Division",
                  "class": 11,
                  "weight": 0.032,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 3,
                  "strand": "botany"
                }
              ]
            },
            {
              "id": "bio-plant-physiology",
              "name": "Plant Physiology",
              "topics": [
                {
                  "id": "bio.photosynthesis",
                  "subject": "bio",
                  "name": "Photosynthesis in Higher Plants",
                  "class": 11,
                  "weight": 0.042,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 4,
                  "strand": "botany"
                },
                {
                  "id": "bio.respiration-plants",
                  "subject": "bio",
                  "name": "Respiration in Plants",
                  "class": 11,
                  "weight": 0.032,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 3,
                  "strand": "botany"
                },
                {
                  "id": "bio.plant-growth",
                  "subject": "bio",
                  "name": "Plant Growth and Development",
                  "class": 11,
                  "weight": 0.032,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 3,
                  "strand": "botany"
                }
              ]
            },
            {
              "id": "bio-human-physiology",
              "name": "Human Physiology",
              "topics": [
                {
                  "id": "bio.breathing",
                  "subject": "bio",
                  "name": "Breathing and Exchange of Gases",
                  "class": 11,
                  "weight": 0.032,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 3,
                  "strand": "zoology"
                },
                {
                  "id": "bio.circulation",
                  "subject": "bio",
                  "name": "Body Fluids and Circulation",
                  "class": 11,
                  "weight": 0.032,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 3,
                  "strand": "zoology"
                },
                {
                  "id": "bio.excretion",
                  "subject": "bio",
                  "name": "Excretory Products and their Elimination",
                  "class": 11,
                  "weight": 0.032,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 3,
                  "strand": "zoology"
                },
                {
                  "id": "bio.locomotion",
                  "subject": "bio",
                  "name": "Locomotion and Movement",
                  "class": 11,
                  "weight": 0.032,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 3,
                  "strand": "zoology"
                },
                {
                  "id": "bio.neural-control",
                  "subject": "bio",
                  "name": "Neural Control and Coordination",
                  "class": 11,
                  "weight": 0.021,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 2,
                  "strand": "zoology"
                },
                {
                  "id": "bio.chemical-coordination",
                  "subject": "bio",
                  "name": "Chemical Coordination and Integration",
                  "class": 11,
                  "weight": 0.032,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 3,
                  "strand": "zoology"
                }
              ]
            },
            {
              "id": "bio-reproduction",
              "name": "Reproduction",
              "topics": [
                {
                  "id": "bio.plant-reproduction",
                  "subject": "bio",
                  "name": "Sexual Reproduction in Flowering Plants",
                  "class": 12,
                  "weight": 0.042,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 4,
                  "strand": "botany"
                },
                {
                  "id": "bio.human-reproduction",
                  "subject": "bio",
                  "name": "Human Reproduction",
                  "class": 12,
                  "weight": 0.042,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 4,
                  "strand": "zoology"
                },
                {
                  "id": "bio.reproductive-health",
                  "subject": "bio",
                  "name": "Reproductive Health",
                  "class": 12,
                  "weight": 0.032,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 3,
                  "strand": "zoology"
                }
              ]
            },
            {
              "id": "bio-genetics-evolution",
              "name": "Genetics and Evolution",
              "topics": [
                {
                  "id": "bio.inheritance",
                  "subject": "bio",
                  "name": "Principles of Inheritance and Variation",
                  "class": 12,
                  "weight": 0.048,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 5,
                  "strand": "botany"
                },
                {
                  "id": "bio.molecular-inheritance",
                  "subject": "bio",
                  "name": "Molecular Basis of Inheritance",
                  "class": 12,
                  "weight": 0.053,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 5,
                  "strand": "botany"
                },
                {
                  "id": "bio.evolution",
                  "subject": "bio",
                  "name": "Evolution",
                  "class": 12,
                  "weight": 0.032,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 3,
                  "strand": "zoology"
                }
              ]
            },
            {
              "id": "bio-human-welfare",
              "name": "Biology and Human Welfare",
              "topics": [
                {
                  "id": "bio.health-disease",
                  "subject": "bio",
                  "name": "Human Health and Disease",
                  "class": 12,
                  "weight": 0.042,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 4,
                  "strand": "zoology"
                },
                {
                  "id": "bio.microbes-welfare",
                  "subject": "bio",
                  "name": "Microbes in Human Welfare",
                  "class": 12,
                  "weight": 0.021,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 2,
                  "strand": "botany"
                }
              ]
            },
            {
              "id": "bio-biotechnology",
              "name": "Biotechnology and Its Applications",
              "topics": [
                {
                  "id": "bio.biotech-principles",
                  "subject": "bio",
                  "name": "Biotechnology: Principles and Processes",
                  "class": 12,
                  "weight": 0.011,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 1,
                  "strand": "zoology"
                },
                {
                  "id": "bio.biotech-applications",
                  "subject": "bio",
                  "name": "Biotechnology and its Applications",
                  "class": 12,
                  "weight": 0.032,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 3,
                  "strand": "zoology"
                }
              ]
            },
            {
              "id": "bio-ecology",
              "name": "Ecology and Environment",
              "topics": [
                {
                  "id": "bio.organisms-populations",
                  "subject": "bio",
                  "name": "Organisms and Populations",
                  "class": 12,
                  "weight": 0.021,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 2,
                  "strand": "botany"
                },
                {
                  "id": "bio.ecosystem",
                  "subject": "bio",
                  "name": "Ecosystem",
                  "class": 12,
                  "weight": 0.021,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 2,
                  "strand": "botany"
                },
                {
                  "id": "bio.biodiversity",
                  "subject": "bio",
                  "name": "Biodiversity and Conservation",
                  "class": 12,
                  "weight": 0.021,
                  "estimated": true,
                  "band": [
                    1,
                    4
                  ],
                  "topicCount": 2,
                  "strand": "botany"
                }
              ]
            }
          ]
        }
      ],
      "source": [
        "neet26-syl",
        "ncert-bio11",
        "ncert-bio12"
      ],
      "verifiedOn": "2026-11-13"
    },
    "paper": {
      "mode": "omr",
      "totalMinutes": 180,
      "pwdExtraMinutes": 60,
      "breaks": [],
      "subjectOrder": [
        "phy",
        "chem",
        "bio"
      ],
      "totalQuestions": 180,
      "totalMarks": 720,
      "sections": [
        {
          "id": "phy",
          "name": "Physics",
          "subject": "phy",
          "count": 45,
          "qtype": [
            "mcq-single"
          ],
          "options": 4,
          "attemptRule": {
            "compulsory": 45
          },
          "marking": "neet-mcq",
          "blueprint": {
            "byChapterWeight": true,
            "difficultyMix": null
          }
        },
        {
          "id": "chem",
          "name": "Chemistry",
          "subject": "chem",
          "count": 45,
          "qtype": [
            "mcq-single"
          ],
          "options": 4,
          "attemptRule": {
            "compulsory": 45
          },
          "marking": "neet-mcq",
          "blueprint": {
            "byChapterWeight": true,
            "difficultyMix": null
          }
        },
        {
          "id": "bio",
          "name": "Biology (Botany & Zoology)",
          "subject": "bio",
          "count": 90,
          "qtype": [
            "mcq-single"
          ],
          "options": 4,
          "attemptRule": {
            "compulsory": 90
          },
          "marking": "neet-mcq",
          "blueprint": {
            "byChapterWeight": true,
            "difficultyMix": null
          },
          "strandSplit": {
            "botany": null,
            "zoology": null,
            "note": "not stated in the bulletin"
          }
        }
      ],
      "attemptRules": "180 compulsory questions in 180 minutes (no optional section since 2025)",
      "attemptRulesSource": [
        "neet26-ib",
        "neet25-ib"
      ],
      "adaptivity": {
        "kind": "none"
      },
      "tools": {
        "calculator": "none",
        "referenceSheet": false,
        "periodicTable": false,
        "omrSheet": true,
        "roughWorkPages": 4
      },
      "source": [
        "neet26-ib",
        "neet26-measures"
      ],
      "verifiedOn": "2026-11-13"
    },
    "marking": {
      "neet-mcq": {
        "correct": 4,
        "wrong": -1,
        "blank": 0,
        "anomalies": {
          "multipleCorrect": "+4 to those who marked any correct option",
          "allCorrect": "+4 to all who attempted",
          "noneCorrectOrDropped": "+4 to all candidates who appeared, attempted or not"
        },
        "source": [
          "neet26-ib"
        ],
        "verifiedOn": "2026-11-13"
      }
    },
    "scoring": {
      "model": "raw-marks",
      "scales": [
        {
          "id": "total",
          "min": -180,
          "max": 720
        },
        {
          "id": "phy",
          "min": -45,
          "max": 180
        },
        {
          "id": "chem",
          "min": -45,
          "max": 180
        },
        {
          "id": "bio",
          "min": -90,
          "max": 360
        }
      ],
      "qualifying": {
        "kind": "percentile",
        "basis": "highest marks in the All India common merit list",
        "minPercentile": {
          "GEN": 50,
          "GEN-EWS": 50,
          "OBC-NCL": 40,
          "SC": 40,
          "ST": 40,
          "PwBD-UR/EWS": 45,
          "PwBD-SC/ST/OBC": 40
        },
        "note": "Central Government may lower the minimum for a year"
      },
      "tieBreak": [
        "Biology marks/percentile",
        "Chemistry",
        "Physics",
        "lower incorrect:correct ratio overall",
        "same ratio in Biology",
        "in Chemistry",
        "in Physics",
        "random process under an expert committee"
      ],
      "bands": {
        "kind": "rank",
        "table": null,
        "label": "estimate"
      },
      "source": [
        "neet26-ib"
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
      "qtypeShare": {}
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
          "key": "bio",
          "color": "s3"
        }
      ],
      "chartScale": {
        "min": 0,
        "max": 100,
        "unit": "percent"
      },
      "thresholds": [],
      "estimateCard": {
        "total": "sum",
        "showBand": false
      }
    },
    "keys": {
      "prefix": "xp.neet."
    }
  };
  // END pack.json

  // BEGIN names (tools/build-packs.js)
  const NAMES = {
    "chapters": {
      "phy.units-measurements": {"name":"Units and Measurements","topics":[["phy.units-measurements.si-units","SI units, fundamental and derived units"],["phy.units-measurements.errors","Least count, significant figures and errors in measurement"],["phy.units-measurements.dimensions","Dimensions and dimensional analysis"]]},
      "phy.kinematics": {"name":"Kinematics","topics":[["phy.kinematics.motion-1d","Motion in a straight line, graphs and uniformly accelerated motion"],["phy.kinematics.vectors","Scalars and vectors: addition, resolution, scalar and vector products"],["phy.kinematics.relative-velocity","Relative velocity"],["phy.kinematics.projectile","Projectile motion"],["phy.kinematics.circular-motion","Uniform circular motion"]]},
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
      "chem.practical": {"name":"Principles of Practical Chemistry","topics":[["chem.practical.functional-group-tests","Detection of extra elements and functional groups"],["chem.practical.preparations","Preparation of Mohr's salt, potash alum, acetanilide, p-nitroacetanilide, aniline yellow, iodoform"],["chem.practical.titrimetry","Acid-base and KMnO4 titrations"],["chem.practical.salt-analysis","Qualitative salt analysis: cations and anions"],["chem.practical.physical-experiments","Enthalpy of solution and neutralisation; sols; iodide-peroxide kinetics"]]},
      "bio.living-world": {"name":"The Living World","topics":[["bio.living-world.what-is-living","What is living; biodiversity; need for classification"],["bio.living-world.taxonomy","Taxonomy and systematics; species, taxonomic hierarchy, binomial nomenclature"]]},
      "bio.biological-classification": {"name":"Biological Classification","topics":[["bio.biological-classification.five-kingdoms","Five kingdom classification"],["bio.biological-classification.monera-protista-fungi","Monera, Protista and Fungi"],["bio.biological-classification.lichens-viruses","Lichens, viruses and viroids"]]},
      "bio.plant-kingdom": {"name":"Plant Kingdom","topics":[["bio.plant-kingdom.algae","Algae"],["bio.plant-kingdom.bryophytes","Bryophytes"],["bio.plant-kingdom.pteridophytes","Pteridophytes"],["bio.plant-kingdom.gymnosperms","Gymnosperms"]]},
      "bio.animal-kingdom": {"name":"Animal Kingdom","topics":[["bio.animal-kingdom.non-chordates","Non-chordates up to phyla"],["bio.animal-kingdom.chordates","Chordates up to classes"]]},
      "bio.morphology-plants": {"name":"Morphology of Flowering Plants","topics":[["bio.morphology-plants.root-stem-leaf","Root, stem and leaf: morphology and modifications"],["bio.morphology-plants.inflorescence-flower","Inflorescence and flower"],["bio.morphology-plants.fruit-seed","Fruit and seed"],["bio.morphology-plants.families","Plant families"]]},
      "bio.anatomy-plants": {"name":"Anatomy of Flowering Plants","topics":[["bio.anatomy-plants.tissues","Plant tissues"],["bio.anatomy-plants.anatomy","Anatomy of root, stem and leaf"]]},
      "bio.animal-organisation": {"name":"Structural Organisation in Animals","topics":[["bio.animal-organisation.animal-tissues","Animal tissues"],["bio.animal-organisation.frog","Frog: morphology, anatomy and organ systems (brief)"]]},
      "bio.cell": {"name":"Cell: The Unit of Life","topics":[["bio.cell.cell-theory","Cell theory; prokaryotic and eukaryotic cells"],["bio.cell.membrane-wall","Cell envelope, membrane and wall"],["bio.cell.organelles","Cell organelles and the endomembrane system"],["bio.cell.cytoskeleton-nucleus","Cytoskeleton, cilia, flagella, centrioles; nucleus"]]},
      "bio.biomolecules": {"name":"Biomolecules","topics":[["bio.biomolecules.biomolecules","Proteins, carbohydrates, lipids, nucleic acids"],["bio.biomolecules.enzymes","Enzymes: types, properties, action, classification"]]},
      "bio.cell-cycle": {"name":"Cell Cycle and Cell Division","topics":[["bio.cell-cycle.cell-cycle","Cell cycle"],["bio.cell-cycle.mitosis","Mitosis"],["bio.cell-cycle.meiosis","Meiosis"]]},
      "bio.photosynthesis": {"name":"Photosynthesis in Higher Plants","topics":[["bio.photosynthesis.pigments-site","Site and pigments of photosynthesis"],["bio.photosynthesis.light-reactions","Photochemical phase; cyclic and non-cyclic photophosphorylation; chemiosmosis"],["bio.photosynthesis.c3-c4","Biosynthetic phase; C3 and C4 pathways; photorespiration"],["bio.photosynthesis.factors","Factors affecting photosynthesis"]]},
      "bio.respiration-plants": {"name":"Respiration in Plants","topics":[["bio.respiration-plants.glycolysis-fermentation","Glycolysis and fermentation"],["bio.respiration-plants.tca-ets","TCA cycle and electron transport"],["bio.respiration-plants.energy-rq","ATP yield, amphibolic pathway, respiratory quotient"]]},
      "bio.plant-growth": {"name":"Plant Growth and Development","topics":[["bio.plant-growth.growth","Seed germination; phases, rate and conditions of growth"],["bio.plant-growth.differentiation","Differentiation, dedifferentiation, redifferentiation"],["bio.plant-growth.regulators","Plant growth regulators"]]},
      "bio.breathing": {"name":"Breathing and Exchange of Gases","topics":[["bio.breathing.respiratory-system","Human respiratory system; mechanism of breathing"],["bio.breathing.gas-exchange-transport","Exchange and transport of gases; regulation; volumes"],["bio.breathing.disorders","Respiratory disorders"]]},
      "bio.circulation": {"name":"Body Fluids and Circulation","topics":[["bio.circulation.blood-lymph","Blood, blood groups, coagulation; lymph"],["bio.circulation.heart","Heart, cardiac cycle, cardiac output, ECG, double circulation, regulation"],["bio.circulation.disorders","Circulatory disorders"]]},
      "bio.excretion": {"name":"Excretory Products and their Elimination","topics":[["bio.excretion.modes","Ammonotelism, ureotelism, uricotelism"],["bio.excretion.urine-formation","Human excretory system; urine formation; osmoregulation"],["bio.excretion.regulation-disorders","Regulation of kidney function; other organs; disorders and dialysis"]]},
      "bio.locomotion": {"name":"Locomotion and Movement","topics":[["bio.locomotion.muscle","Types of movement; skeletal muscle and contraction"],["bio.locomotion.skeleton-joints","Skeletal system and joints"],["bio.locomotion.disorders","Muscular and skeletal disorders"]]},
      "bio.neural-control": {"name":"Neural Control and Coordination","topics":[["bio.neural-control.neuron-impulse","Neurons; generation and conduction of the nerve impulse"],["bio.neural-control.nervous-system","Central, peripheral and visceral nervous systems"]]},
      "bio.chemical-coordination": {"name":"Chemical Coordination and Integration","topics":[["bio.chemical-coordination.endocrine-glands","Endocrine glands and hormones"],["bio.chemical-coordination.hormone-action","Mechanism of hormone action"],["bio.chemical-coordination.disorders","Hypo- and hyperactivity disorders"]]},
      "bio.plant-reproduction": {"name":"Sexual Reproduction in Flowering Plants","topics":[["bio.plant-reproduction.gametophytes","Flower structure; male and female gametophytes"],["bio.plant-reproduction.pollination","Pollination; outbreeding devices; pollen-pistil interaction"],["bio.plant-reproduction.fertilisation","Double fertilisation; endosperm, embryo, seed and fruit"],["bio.plant-reproduction.special-modes","Apomixis, parthenocarpy, polyembryony"]]},
      "bio.human-reproduction": {"name":"Human Reproduction","topics":[["bio.human-reproduction.systems","Male and female reproductive systems; testis and ovary"],["bio.human-reproduction.gametogenesis","Spermatogenesis and oogenesis"],["bio.human-reproduction.menstrual-cycle","Menstrual cycle"],["bio.human-reproduction.fertilisation-pregnancy","Fertilisation, implantation, pregnancy, parturition, lactation"]]},
      "bio.reproductive-health": {"name":"Reproductive Health","topics":[["bio.reproductive-health.std","Reproductive health and prevention of STDs"],["bio.reproductive-health.contraception","Birth control, contraception, MTP, amniocentesis"],["bio.reproductive-health.infertility","Infertility and assisted reproductive technologies"]]},
      "bio.inheritance": {"name":"Principles of Inheritance and Variation","topics":[["bio.inheritance.mendel","Mendelian inheritance"],["bio.inheritance.deviations","Incomplete dominance, co-dominance, multiple alleles, pleiotropy, polygenic inheritance"],["bio.inheritance.chromosome-theory","Chromosome theory, linkage and crossing over"],["bio.inheritance.sex-determination","Sex determination and sex-linked inheritance"],["bio.inheritance.disorders","Mendelian and chromosomal disorders"]]},
      "bio.molecular-inheritance": {"name":"Molecular Basis of Inheritance","topics":[["bio.molecular-inheritance.dna","Genetic material; structure of DNA and RNA; packaging"],["bio.molecular-inheritance.replication","DNA replication"],["bio.molecular-inheritance.expression","Central dogma: transcription, genetic code, translation"],["bio.molecular-inheritance.regulation","Gene regulation: lac operon"],["bio.molecular-inheritance.genomics","Human genome project; DNA fingerprinting"]]},
      "bio.evolution": {"name":"Evolution","topics":[["bio.evolution.origin-evidence","Origin of life; evidences for evolution"],["bio.evolution.mechanisms","Darwin, modern synthetic theory, natural selection, gene flow, drift, Hardy-Weinberg"],["bio.evolution.human-evolution","Adaptive radiation; human evolution"]]},
      "bio.health-disease": {"name":"Human Health and Disease","topics":[["bio.health-disease.pathogens","Pathogens and parasites causing human diseases"],["bio.health-disease.immunity","Basic immunology; vaccines"],["bio.health-disease.cancer-aids","Cancer, HIV and AIDS"],["bio.health-disease.drug-abuse","Adolescence; drug, alcohol and tobacco abuse"]]},
      "bio.microbes-welfare": {"name":"Microbes in Human Welfare","topics":[["bio.microbes-welfare.food-industry","Microbes in household food processing and industry"],["bio.microbes-welfare.sewage-energy-biocontrol","Sewage treatment, energy, biocontrol agents, biofertilisers"]]},
      "bio.biotech-principles": {"name":"Biotechnology: Principles and Processes","topics":[["bio.biotech-principles.rdna","Genetic engineering: recombinant DNA technology"]]},
      "bio.biotech-applications": {"name":"Biotechnology and its Applications","topics":[["bio.biotech-applications.health","Human insulin, vaccines, gene therapy"],["bio.biotech-applications.agriculture","GM organisms and Bt crops; transgenic animals"],["bio.biotech-applications.biosafety","Biosafety, biopiracy and patents"]]},
      "bio.organisms-populations": {"name":"Organisms and Populations","topics":[["bio.organisms-populations.interactions","Population interactions"],["bio.organisms-populations.attributes","Population attributes: growth, birth and death rates, age distribution"]]},
      "bio.ecosystem": {"name":"Ecosystem","topics":[["bio.ecosystem.structure-productivity","Ecosystem patterns and components; productivity and decomposition"],["bio.ecosystem.energy-pyramids","Energy flow; pyramids of number, biomass and energy"]]},
      "bio.biodiversity": {"name":"Biodiversity and Conservation","topics":[["bio.biodiversity.patterns-importance","Concept, patterns and importance of biodiversity"],["bio.biodiversity.loss-conservation","Loss and conservation: hotspots, Red Data Book, reserves, sacred groves"]]}
    }
  };
  // END names

  // BEGIN manifest.json (tools/build-content.js, tools/build-packs.js)
  const MANIFEST = {
    "format": 1,
    "pack": "neet",
    "dataFormat": 4,
    "release": 1,
    "dir": "content-dist/",
    "version": "f19d0cb86b75",
    "generator": "tools/build-content.js",
    "asOf": "2026-11-16",
    "banks": {
      "bio": {
        "idPrefix": "bio:",
        "ids": {
          "file": "bio/ids.545191d8d753.json",
          "bytes": 886,
          "sha256": "545191d8d7538a0d14bb4fe415b42195907f40f6891c3e7f389c76a402df674f"
        }
      },
      "chem": {
        "idPrefix": "chem:",
        "ids": {
          "file": "chem/ids.80f19f480a91.json",
          "bytes": 945,
          "sha256": "80f19f480a911fa34dc8b887f8d2ecd6a74d07295919ec2b08135e8c62845176"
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
        "id": "bio.cell",
        "bank": "bio",
        "idPrefix": "bio:",
        "file": "bio/cell.3e022c8fa7d1.en.json",
        "topics": [
          "bio.cell.cell-theory",
          "bio.cell.membrane-wall",
          "bio.cell.organelles",
          "bio.cell.cytoskeleton-nucleus"
        ],
        "count": 30,
        "bytes": 36344,
        "sha256": "3e022c8fa7d1d5e22efeecfb4a3ac91450ed668e50b0db874b58e910d0371269"
      },
      {
        "id": "bio.breathing",
        "bank": "bio",
        "idPrefix": "bio:",
        "file": "bio/breathing.01053ff075e3.en.json",
        "topics": [
          "bio.breathing.respiratory-system",
          "bio.breathing.gas-exchange-transport",
          "bio.breathing.disorders"
        ],
        "count": 30,
        "bytes": 37547,
        "sha256": "01053ff075e31e76478faf411fe2acd3555cf03633add726a873dc1cd6483535"
      },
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
      "bio.breathing.disorders": {
        "easy": {
          "mcq-single": 2,
          "statement-count": 1
        }
      },
      "bio.breathing.gas-exchange-transport": {
        "easy": {
          "mcq-single": 4
        },
        "medium": {
          "assertion-reason": 2,
          "match-list": 2,
          "mcq-single": 7,
          "statement-count": 2
        },
        "medium-hard": {
          "statement-count": 1
        }
      },
      "bio.breathing.respiratory-system": {
        "easy": {
          "assertion-reason": 1,
          "match-list": 2,
          "mcq-single": 2
        },
        "medium": {
          "assertion-reason": 2,
          "mcq-single": 1,
          "statement-count": 1
        }
      },
      "bio.cell.cell-theory": {
        "easy": {
          "assertion-reason": 1,
          "mcq-single": 3
        },
        "medium": {
          "match-list": 2,
          "mcq-single": 2
        },
        "medium-hard": {
          "statement-count": 1
        }
      },
      "bio.cell.cytoskeleton-nucleus": {
        "easy": {
          "match-list": 1,
          "mcq-single": 1
        },
        "medium": {
          "assertion-reason": 1,
          "mcq-single": 1,
          "statement-count": 2
        }
      },
      "bio.cell.membrane-wall": {
        "medium": {
          "assertion-reason": 1,
          "match-list": 1,
          "statement-count": 1
        }
      },
      "bio.cell.organelles": {
        "easy": {
          "match-list": 1,
          "mcq-single": 3
        },
        "medium": {
          "assertion-reason": 2,
          "mcq-single": 3,
          "statement-count": 2
        },
        "medium-hard": {
          "assertion-reason": 1
        }
      },
      "chem.basic-concepts.atomic-theory": {
        "easy": {
          "assertion-reason": 1,
          "mcq-single": 1,
          "statement-count": 1
        }
      },
      "chem.basic-concepts.formulae": {
        "easy": {
          "mcq-single": 1
        }
      },
      "chem.basic-concepts.mole-concept": {
        "easy": {
          "mcq-single": 4
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 1
        }
      },
      "chem.basic-concepts.stoichiometry": {
        "easy": {
          "match-list": 1
        },
        "medium": {
          "assertion-reason": 1,
          "mcq-single": 3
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
          "mcq-single": 3
        },
        "medium": {
          "mcq-single": 1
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
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 3
        }
      },
      "chem.chemical-bonding.vsepr": {
        "easy": {
          "mcq-single": 4
        },
        "medium": {
          "assertion-reason": 1
        }
      },
      "phy.kinematics.circular-motion": {
        "easy": {
          "assertion-reason": 1,
          "mcq-single": 2
        }
      },
      "phy.kinematics.motion-1d": {
        "easy": {
          "mcq-single": 2
        },
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 3
        }
      },
      "phy.kinematics.projectile": {
        "easy": {
          "mcq-single": 5
        },
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "phy.kinematics.relative-velocity": {
        "easy": {
          "mcq-single": 1
        },
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 2
        }
      },
      "phy.kinematics.vectors": {
        "easy": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "phy.laws-of-motion.circular-dynamics": {
        "easy": {
          "mcq-single": 1
        },
        "hard": {
          "mcq-single": 1
        }
      },
      "phy.laws-of-motion.friction": {
        "easy": {
          "mcq-single": 2
        },
        "hard": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "phy.laws-of-motion.momentum-conservation": {
        "easy": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 2
        }
      },
      "phy.laws-of-motion.newton-laws": {
        "easy": {
          "mcq-single": 4
        },
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 2
        }
      },
      "phy.units-measurements.dimensions": {
        "medium": {
          "match-list": 1
        }
      }
    },
    "total": 140
  };
  // END manifest.json

  const HOOKS = { names: NAMES };

  root.EXAM_PACKS.register(PACK, HOOKS);
  // The content manifest of the pack's approved questions (null until a bank
  // ships): core/loader.js then finds and loads its chunks.
  if (MANIFEST) root.LOADER.register(MANIFEST);
})(typeof self !== "undefined" ? self : globalThis);
