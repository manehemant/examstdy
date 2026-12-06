/*
 * An exam pack (platform E1.8): registers its pack.json with
 * core/exam-packs.js. Written by tools/build-packs.js from its template; the
 * blocks between the BEGIN/END lines are copies it rewrites (never edit them by
 * hand): pack.json, and NAMES, the chapter and topic names of the content
 * banks the syllabus uses (content/<bank>/syllabus.json). Hooks for anything
 * pack.json can't say go in HOOKS. The page loads this file only when this
 * exam's workspace opens (core/exam-router.js).
 */
(function (root) {
  "use strict";

  // BEGIN pack.json (tools/build-packs.js)
  const PACK = {
    "id": "msse-7",
    "version": "2026.12",
    "status": "beta",
    "picker": {
      "featured": true,
      "title": {
        "mr": "शिष्यवृत्ती परीक्षा – इयत्ता ७",
        "en": "Scholarship Exam – Class 7"
      }
    },
    "names": {
      "en": "Upper Primary Scholarship Examination (Class 7)",
      "long": {
        "en": "Maharashtra Upper Primary Scholarship Examination, Std. 7 (UPS), conducted by the Maharashtra State Council of Examination, Pune"
      },
      "mr": "उच्च प्राथमिक शिष्यवृत्ती परीक्षा (इ. ७ वी)"
    },
    "examContext": {
      "value": "UPS: the state scholarship exam for Class 7 students in Maharashtra, run by MSCE Pune under the GR of 17 Oct 2025, which moved the exams from Class 5/8 to Class 4/7. First held 26 April 2026 (transition year); from 2026-27 held every year, usually on the second or third Sunday of February. Next exam: Sunday 21 February 2027.",
      "source": "msce-gr-2025-10-17",
      "verifiedOn": "2026-12-06",
      "note": "Date of the 2027 exam: msce-notif-2027. 2025-26 was a one-time transition year with both the old Class 5/8 exams (22 Feb 2026) and the new Class 4/7 exams (26 Apr 2026)."
    },
    "description": {
      "en": "Marathi, English, Mathematics and Intelligence Test practice for the Maharashtra Upper Primary Scholarship Examination (Class 7), in Marathi and English medium.",
      "mr": "उच्च प्राथमिक शिष्यवृत्ती परीक्षा (इ. ७ वी) साठी मराठी, इंग्रजी, गणित व बुद्धिमत्ता चाचणीचा सराव (मराठी व इंग्रजी माध्यम)."
    },
    "exam": {
      "conductingBody": "Maharashtra State Council of Examination (MSCE), Pune (महाराष्ट्र राज्य परीक्षा परिषद, पुणे)",
      "officialName": {
        "en": "Maharashtra Upper Primary Scholarship Examination",
        "mr": "उच्च प्राथमिक शिष्यवृत्ती परीक्षा (इ. ७ वी)"
      },
      "abbrev": "UPS"
    },
    "trademark": {
      "mark": null,
      "notice": {
        "en": "This product is not affiliated with, endorsed by or connected to the Maharashtra State Council of Examination (MSCE), Pune, or the Government of Maharashtra.",
        "mr": "हे उत्पादन महाराष्ट्र राज्य परीक्षा परिषद, पुणे किंवा महाराष्ट्र शासन यांच्याशी संलग्न नाही आणि त्यांनी त्यास मान्यता दिलेली नाही."
      }
    },
    "languages": {
      "ui": [
        "mr",
        "en"
      ],
      "content": [
        "mr",
        "en"
      ],
      "default": "mr",
      "bilingualToggle": true,
      "examLanguages": {
        "value": [
          "mr",
          "ur",
          "hi",
          "gu",
          "en",
          "te",
          "kn"
        ],
        "source": "msce-notif-2027",
        "verifiedOn": "2026-12-06",
        "note": "Seven media (§4.1) plus six semi-English options (medium + English, §4.2). Semi-English candidates get Paper 1 Mathematics and Paper 2 Intelligence Test in their medium and in English (§4.3). The April 2026 Marathi-medium booklets also print Mathematics and the Intelligence Test in English on facing pages (instruction 15: use the English text where the Marathi is unclear); language sections are printed only in their own language. This pack covers Marathi medium (also semi-English) and English medium."
      },
      "bilingual": {
        "variants": [
          "mr"
        ],
        "subjects": [
          "math",
          "intel"
        ],
        "order": [
          "mr",
          "en"
        ],
        "note": "Marathi medium (and semi-English) sees Mathematics and the Intelligence test in Marathi and English together, as MSCE prints them (content.mr then content.en); language sections show only their own language (msce-qp-2026-04, booklet instruction 15)."
      }
    },
    "audience": {
      "typicalAge": [
        12,
        13
      ],
      "minorsExpected": true,
      "countries": [
        "IN"
      ],
      "ageLimit": {
        "value": {
          "all": 13,
          "disabled": 17,
          "asOn": "06-01"
        },
        "source": "msce-gr-2025-10-17",
        "verifiedOn": "2026-12-06",
        "note": "Maximum age on 1 June of the academic year (1 June 2026 for the 2027 exam, msce-notif-2027 §5.1). Over-age students may sit the exam but get no scholarship and no merit-list place (§5.5)."
      },
      "signUpBy": "parent"
    },
    "facts": {
      "file": "packs/msse/facts.md",
      "verifiedOn": "2026-12-06",
      "officialSourceGap": false,
      "sources": {
        "msce-gr-2025-10-17": {
          "url": "https://mscepuppss.s3.ap-south-1.amazonaws.com/Information/sasa-27.pdf",
          "title": "Government Resolution (शासन निर्णय) क्र. प्राउशि/प्र.क्र.23/2025(ई-1142170)/एसडी-5, School Education and Sports Department, 17.10.2025 (code 202510171921230821): exams moved from Class 5/8 to Class 4/7 and renamed; conditions, pattern, marking, 40% rule, rates, sets",
          "date": "2025-10-17",
          "retrieved": "2026-12-06",
          "sha256": "9c2b23a5c0bd3a9c",
          "listing": "https://2027.puppssmsce.in/gov-rules",
          "listTitle": "row 10 (दि. १७ ऑक्टोबर २०२५)"
        },
        "msce-gr-corr-2026-04-10": {
          "url": "https://mscepuppss.s3.ap-south-1.amazonaws.com/ShasanNirnay/202604101326130521.pdf",
          "title": "शासन शुद्धीपत्रक, same file number, 10.04.2026 (code 202604101326130521): deletes para 17 (Vidyaniketan admission) of the 17.10.2025 GR; nothing else changed",
          "date": "2026-04-10",
          "retrieved": "2026-12-06",
          "sha256": "369efa09b5d79bc6",
          "listing": "https://2027.puppssmsce.in/gov-rules",
          "listTitle": "row 11 (दि. १० एप्रिल, २०२६)"
        },
        "msce-gr-2016-11-15": {
          "url": "https://mscepuppss.s3.ap-south-1.amazonaws.com/ShasanNirnay/GR_15.11.16.pdf",
          "title": "GR of 15.11.2016: conditions for the old Class 5 (पूर्व उच्च प्राथमिक) and Class 8 (पूर्व माध्यमिक) exams, incl. the Class 8 two-correct-option rule",
          "date": "2016-11-15",
          "retrieved": "2026-12-06",
          "sha256": "c108043b836fcb46",
          "listing": "https://2027.puppssmsce.in/gov-rules",
          "listTitle": "row 6 (दि.१५ नोव्हेंबर २०१६)"
        },
        "msce-notif-2027": {
          "url": "https://mscepuppss.s3.ap-south-1.amazonaws.com/Information/2027/adhisuchana-2027-pse-ups-final-cover.pdf",
          "title": "अधिसूचना जा.क्र. मरापप/शिष्यवृत्ती/२०२६-२७/४८५७, 27/10/2026: PSE (Class 4) and UPS (Class 7), Sunday 21 February 2027 (16 pages, scanned; read from page images)",
          "date": "2026-10-27",
          "retrieved": "2026-12-06",
          "sha256": "f2f17ec5cd9f2336",
          "listing": "https://2027.puppssmsce.in/",
          "listTitle": "परीक्षेची माहिती → अधिसूचना"
        },
        "msce-ext-2026-11-30": {
          "url": "https://mscepuppss.s3.ap-south-1.amazonaws.com/news/2027/puppss/60c8db607fa57dd63bea46fc4745d761.pdf",
          "title": "प्रसिद्धीपत्रक 30/11/2026: regular-fee application window extended to 07/12/2026",
          "date": "2026-11-30",
          "retrieved": "2026-12-06",
          "sha256": "0f7719a531367d31",
          "listing": "https://2027.puppssmsce.in/",
          "listTitle": "महत्वाच्या सूचना, first item"
        },
        "msce-pattern-4-7": {
          "url": "https://mscepuppss.s3.ap-south-1.amazonaws.com/Exam_Information/Exam_Pattern/SCHOLARSHIP_EXAM_PATTERN_4TH_7TH.pdf",
          "title": "परीक्षेचे स्वरूप (PSE Class 4 / UPS Class 7), one page citing the 17/10/2025 GR: papers, counts, marks, 1 h 30 min each, difficulty 30/40/30, one correct option of four",
          "date": "undated (cites GR of 2025-10-17)",
          "retrieved": "2026-12-06",
          "sha256": "1c64cacee21f6e74",
          "listing": "https://2027.puppssmsce.in/",
          "listTitle": "परीक्षेची माहिती → स्वरूप"
        },
        "msce-sets-4": {
          "url": "https://mscepuppss.s3.ap-south-1.amazonaws.com/Information/2027/Scholarship_Pradan_Nikash_4th_2026.jpeg",
          "title": "PSE Class 4: scholarship types E-K, Rs 500/month, 16,693 sanctioned sets (image)",
          "date": "2026",
          "retrieved": "2026-12-06",
          "sha256": "d766dae1605c1f26",
          "listing": "https://2027.puppssmsce.in/",
          "listTitle": "शिष्यवृत्ती अर्हता प्रकार … → PSE (इ. ४ थी)"
        },
        "msce-sets-7": {
          "url": "https://mscepuppss.s3.ap-south-1.amazonaws.com/Information/2027/Scholarship_Pradan_Nikash_7th_2026.jpeg",
          "title": "UPS Class 7: scholarship types A-K, Rs 750/month, 16,588 sanctioned sets (image)",
          "date": "2026",
          "retrieved": "2026-12-06",
          "sha256": "e01845525171c188",
          "listing": "https://2027.puppssmsce.in/",
          "listTitle": "शिष्यवृत्ती अर्हता प्रकार … → UPS (इ. ७ वी)"
        },
        "msce-tiebreak": {
          "url": "https://mscepuppss.s3.ap-south-1.amazonaws.com/Information/2027/SCHOLARSHIP_PRACHALIT_NIKASH_4TH_7TH.pdf",
          "title": "Tie-break order when more students reach the cut-off than sets: Paper 2 %, then older age, then first-name initial A-Z (signed Commissioner, MSCE)",
          "date": "undated",
          "retrieved": "2026-12-06",
          "sha256": "e8b01594e7b6ef7b",
          "listing": "https://2027.puppssmsce.in/",
          "listTitle": "शिष्यवृत्तीधारक विद्यार्थी निश्चित करावयाचे प्रचलित निकष"
        },
        "msce-syllabus-2025-11": {
          "url": "https://2027.puppssmsce.in/scholarship-syllabus",
          "title": "अभ्यासक्रम (syllabus) page: one PDF per class x medium x subject, each headed 'शासन पत्र क्र. संकीर्ण-2025/प्र.क्र.23/एसडी-5 (E-1142170), 04/11/2025 अन्वये'; per-file URLs and hashes in packs/msse/facts.md",
          "date": "2025-11-04",
          "retrieved": "2026-12-06"
        },
        "msce-qp-2026-04": {
          "url": "https://2027.puppssmsce.in/question-paper/april-26",
          "title": "April 2026 PSE/UPS question papers (set A, 7 media); cover instructions read from the Marathi- and English-medium booklets; URLs and hashes in packs/msse/pyq-sources.md",
          "date": "2026-04-26",
          "retrieved": "2026-12-06"
        },
        "msce-key-2026-04": {
          "url": "https://2027.puppssmsce.in/ans-key/feb-26",
          "title": "April 2026 PSE/UPS final answer keys (listing labelled 'एप्रिल २०२६ परीक्षा उत्तरसूची'; files under Final_Answer_Key/FEB_2026/); press note of 29/05/2026",
          "date": "2026-05-29",
          "retrieved": "2026-12-06"
        },
        "msce-result-2026": {
          "url": "https://mscepuppss.s3.ap-south-1.amazonaws.com/news/2026/puppss/6c415bde438468f9cbb26874d3cf6848.pdf",
          "title": "प्रसिद्धीपत्रक: final result and merit lists of the 26 April 2026 PSE/UPS exam, declared 10/08/2026 (registered, appeared, eligible, scholarship holders)",
          "date": "2026-08-10",
          "retrieved": "2026-12-06",
          "sha256": "7463505821698ba3",
          "listing": "https://2026-2.puppssmsce.in/",
          "listTitle": "शिष्यवृत्ती परीक्षा इ. ४ थी व इ. ७ वी एप्रिल २०२६ च्या अंतिम निकालाबाबतचे प्रसिद्धीपत्रक"
        },
        "msce-qp-old-2025": {
          "url": "https://2026.puppssmsce.in/question-paper/feb-25",
          "title": "Old-format Class 5 (PUP) and Class 8 (PSS) papers of 9 Feb 2025; cover instructions (Class 8: up to 20% two-correct items)",
          "date": "2025-02-09",
          "retrieved": "2026-12-06"
        },
        "msce-cutoff-7-2026": {
          "url": "https://s3.ap-south-1.amazonaws.com/uat-puppss/home_page_pdf_links/2026/9150bfb7c8a9f1e972931638ff127d3a.pdf",
          "title": "संचनिहाय कटऑफ इ. ७ वी (तालुकानिहाय), April 2026",
          "date": "2026",
          "retrieved": "2026-12-06",
          "sha256": "e68d406b2dc8710d",
          "listing": "2026-2.puppssmsce.in home"
        }
      }
    },
    "onboarding": {
      "stage": {
        "options": [
          "class-7",
          "class-6"
        ],
        "levelPrior": {
          "class-7": "medium",
          "class-6": "medium"
        },
        "note": "class-7: sitting the coming February exam; class-6: preparing a year early. Both start at medium (owner rule 2026-11-20)."
      },
      "medium": {
        "options": [
          "mr",
          "en"
        ],
        "variant": {
          "mr": "mr",
          "en": "en"
        },
        "note": "The school medium decides the variant (core/workspace.js asks it after the exam is picked; saved in xp.pf.enrol variants with the account's exam choice). Semi-English is the Marathi variant."
      },
      "examDate": true,
      "target": {
        "kind": "marks",
        "min": 0,
        "max": 300
      }
    },
    "syllabus": [
      {
        "subject": "mr-fl",
        "bank": "msse-mr",
        "paper": "p1",
        "name": {
          "en": "Marathi (first language)",
          "mr": "मराठी (प्रथम भाषा)"
        },
        "chapters": [
          {
            "id": "msse-mr.fl-comprehension",
            "name": {
              "en": "Comprehension",
              "mr": "आकलन"
            },
            "weight": 0.24,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-mr.fl-comprehension.passage",
                "name": {
                  "en": "Passage-based questions",
                  "mr": "उतारा व त्यावर आधारित प्रश्न"
                }
              },
              {
                "id": "msse-mr.fl-comprehension.poem",
                "name": {
                  "en": "Poem-based questions",
                  "mr": "कविता व त्यावर आधारित प्रश्न"
                }
              },
              {
                "id": "msse-mr.fl-comprehension.coherent-paragraph",
                "name": {
                  "en": "Paragraph of coherent sentences",
                  "mr": "सुसंगत वाक्यांचा परिच्छेद"
                }
              },
              {
                "id": "msse-mr.fl-comprehension.dialogue",
                "name": {
                  "en": "Dialogue-based questions",
                  "mr": "संवाद व त्यावर आधारित प्रश्न"
                }
              }
            ]
          },
          {
            "id": "msse-mr.fl-vocabulary",
            "name": {
              "en": "Vocabulary",
              "mr": "शब्दसंपत्ती"
            },
            "weight": 0.24,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-mr.fl-vocabulary.synonyms",
                "name": {
                  "en": "Synonyms",
                  "mr": "समानार्थी शब्द"
                }
              },
              {
                "id": "msse-mr.fl-vocabulary.antonyms",
                "name": {
                  "en": "Antonyms",
                  "mr": "विरुद्धार्थी शब्द"
                }
              },
              {
                "id": "msse-mr.fl-vocabulary.correct-spelling",
                "name": {
                  "en": "Correct and incorrect words",
                  "mr": "शुद्ध-अशुद्ध शब्द"
                }
              },
              {
                "id": "msse-mr.fl-vocabulary.figurative-words",
                "name": {
                  "en": "Figurative words",
                  "mr": "आलंकारिक शब्द"
                }
              },
              {
                "id": "msse-mr.fl-vocabulary.one-word",
                "name": {
                  "en": "One word for a group of words",
                  "mr": "शब्दसमूहाबद्दल एक शब्द"
                }
              },
              {
                "id": "msse-mr.fl-vocabulary.idioms",
                "name": {
                  "en": "Idioms",
                  "mr": "वाक्प्रचार"
                }
              },
              {
                "id": "msse-mr.fl-vocabulary.proverbs",
                "name": {
                  "en": "Proverbs",
                  "mr": "म्हणी"
                }
              },
              {
                "id": "msse-mr.fl-vocabulary.technical-terms",
                "name": {
                  "en": "Technical terms",
                  "mr": "पारिभाषिक शब्द"
                }
              }
            ]
          },
          {
            "id": "msse-mr.fl-grammar",
            "name": {
              "en": "Functional grammar",
              "mr": "कार्यात्मक व्याकरण"
            },
            "weight": 0.48,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-mr.fl-grammar.phonology",
                "name": {
                  "en": "Letters and sounds",
                  "mr": "वर्णविचार"
                }
              },
              {
                "id": "msse-mr.fl-grammar.sandhi",
                "name": {
                  "en": "Sandhi: vowel, consonant, visarga, purvarupa, pararupa",
                  "mr": "संधी: स्वरसंधी, व्यंजनसंधी, विसर्ग संधी, पूर्वरूप संधी, पररूप संधी"
                }
              },
              {
                "id": "msse-mr.fl-grammar.parts-of-speech",
                "name": {
                  "en": "Parts of speech: declinable and indeclinable",
                  "mr": "शब्दांच्या जाती: विकारी व अविकारी"
                }
              },
              {
                "id": "msse-mr.fl-grammar.gender",
                "name": {
                  "en": "Gender",
                  "mr": "लिंग"
                }
              },
              {
                "id": "msse-mr.fl-grammar.number",
                "name": {
                  "en": "Number",
                  "mr": "वचन"
                }
              },
              {
                "id": "msse-mr.fl-grammar.cases",
                "name": {
                  "en": "Cases, case meanings and oblique forms",
                  "mr": "विभक्ती, कारकार्थ व शब्दाचे सामान्यरूप"
                }
              },
              {
                "id": "msse-mr.fl-grammar.voice",
                "name": {
                  "en": "Prayog: kartari, karmani, bhave (transitive and intransitive)",
                  "mr": "प्रयोग: कर्तरी, कर्मणी, भावे"
                }
              },
              {
                "id": "msse-mr.fl-grammar.sentence-types",
                "name": {
                  "en": "Sentence types: simple, complex, compound; affirmative and negative without change of meaning",
                  "mr": "वाक्यांचे प्रकार: केवल, मिश्र, संयुक्त व होकारार्थी-नकारार्थी"
                }
              },
              {
                "id": "msse-mr.fl-grammar.punctuation",
                "name": {
                  "en": "Punctuation",
                  "mr": "विरामचिन्हे"
                }
              },
              {
                "id": "msse-mr.fl-grammar.tense",
                "name": {
                  "en": "Tenses, their kinds and verb moods",
                  "mr": "काळ, काळांचे प्रकार व क्रियापदाचे अर्थ"
                }
              }
            ]
          },
          {
            "id": "msse-mr.fl-literature",
            "name": {
              "en": "Marathi general knowledge (Classes 1-7)",
              "mr": "इ. 1 ली ते इ. 7 वी मराठी विषयाशी संबंधित सामान्य ज्ञान"
            },
            "weight": 0.04,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-mr.fl-literature.authors-poets",
                "name": {
                  "en": "Authors and poets: pen names and titles",
                  "mr": "लेखक-कवी यांची टोपण नावे, उपाधी"
                }
              },
              {
                "id": "msse-mr.fl-literature.literature-awards",
                "name": {
                  "en": "Literature, writers and literary awards",
                  "mr": "साहित्य व साहित्यिक, साहित्य क्षेत्रातील पुरस्कार"
                }
              }
            ]
          }
        ]
      },
      {
        "subject": "en-fl",
        "bank": "msse-en",
        "paper": "p1",
        "name": {
          "en": "English (first language)",
          "mr": "इंग्रजी (प्रथम भाषा)"
        },
        "chapters": [
          {
            "id": "msse-en.fl-vocabulary",
            "name": {
              "en": "Vocabulary",
              "mr": "शब्दसंग्रह"
            },
            "weight": 0.12,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-en.fl-vocabulary.synonyms-antonyms",
                "name": {
                  "en": "Similar and opposite words"
                }
              },
              {
                "id": "msse-en.fl-vocabulary.homonyms",
                "name": {
                  "en": "Homonyms"
                }
              },
              {
                "id": "msse-en.fl-vocabulary.word-building",
                "name": {
                  "en": "Word building (adjectives, adverbs, nouns), prefixes and suffixes"
                }
              },
              {
                "id": "msse-en.fl-vocabulary.phrasal-verbs",
                "name": {
                  "en": "Phrasal verbs and noun phrases"
                }
              },
              {
                "id": "msse-en.fl-vocabulary.contextual-meaning",
                "name": {
                  "en": "Contextual meaning of words"
                }
              },
              {
                "id": "msse-en.fl-vocabulary.clue-words",
                "name": {
                  "en": "Writing words from clues"
                }
              },
              {
                "id": "msse-en.fl-vocabulary.abbreviations",
                "name": {
                  "en": "Abbreviations"
                }
              }
            ]
          },
          {
            "id": "msse-en.fl-word-games",
            "name": {
              "en": "Word puzzles and riddles",
              "mr": "शब्दकोडी"
            },
            "weight": 0.04,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-en.fl-word-games.crosswords",
                "name": {
                  "en": "Crossword puzzles"
                }
              },
              {
                "id": "msse-en.fl-word-games.riddles",
                "name": {
                  "en": "Riddles"
                }
              },
              {
                "id": "msse-en.fl-word-games.word-ladders",
                "name": {
                  "en": "Word ladders"
                }
              },
              {
                "id": "msse-en.fl-word-games.word-web",
                "name": {
                  "en": "Word web"
                }
              },
              {
                "id": "msse-en.fl-word-games.word-register",
                "name": {
                  "en": "Word register"
                }
              },
              {
                "id": "msse-en.fl-word-games.grid",
                "name": {
                  "en": "Grid"
                }
              }
            ]
          },
          {
            "id": "msse-en.fl-language-study",
            "name": {
              "en": "Language study",
              "mr": "भाषाभ्यास"
            },
            "weight": 0.16,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-en.fl-language-study.parts-of-speech-tenses",
                "name": {
                  "en": "Parts of speech and tenses"
                }
              },
              {
                "id": "msse-en.fl-language-study.modals",
                "name": {
                  "en": "Modal auxiliaries"
                }
              },
              {
                "id": "msse-en.fl-language-study.clauses",
                "name": {
                  "en": "Main and subordinate clauses"
                }
              },
              {
                "id": "msse-en.fl-language-study.sentence-types",
                "name": {
                  "en": "Simple, compound and complex sentences"
                }
              },
              {
                "id": "msse-en.fl-language-study.sentence-kinds",
                "name": {
                  "en": "Assertive, interrogative, exclamatory, imperative sentences"
                }
              },
              {
                "id": "msse-en.fl-language-study.figures-of-speech",
                "name": {
                  "en": "Figures of speech"
                }
              }
            ]
          },
          {
            "id": "msse-en.fl-grammar",
            "name": {
              "en": "Grammar",
              "mr": "व्याकरण"
            },
            "weight": 0.16,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-en.fl-grammar.voice",
                "name": {
                  "en": "Active and passive voice"
                }
              },
              {
                "id": "msse-en.fl-grammar.speech",
                "name": {
                  "en": "Direct and indirect speech"
                }
              },
              {
                "id": "msse-en.fl-grammar.degrees",
                "name": {
                  "en": "Degrees of comparison"
                }
              },
              {
                "id": "msse-en.fl-grammar.transformation",
                "name": {
                  "en": "Transformation (negative, question tag, exclamatory/assertive/interrogative)"
                }
              },
              {
                "id": "msse-en.fl-grammar.correlative-conjunctions",
                "name": {
                  "en": "Correlative conjunctions"
                }
              },
              {
                "id": "msse-en.fl-grammar.compound-conjunctions",
                "name": {
                  "en": "Compound conjunctions"
                }
              },
              {
                "id": "msse-en.fl-grammar.wh-questions",
                "name": {
                  "en": "Wh- questions"
                }
              }
            ]
          },
          {
            "id": "msse-en.fl-creative-writing",
            "name": {
              "en": "Creative writing",
              "mr": "सर्जनशील लेखन"
            },
            "weight": 0.24,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-en.fl-creative-writing.responding",
                "name": {
                  "en": "Responding"
                }
              },
              {
                "id": "msse-en.fl-creative-writing.news-ads",
                "name": {
                  "en": "News and advertisements"
                }
              },
              {
                "id": "msse-en.fl-creative-writing.digital",
                "name": {
                  "en": "Emails, websites and SMS"
                }
              },
              {
                "id": "msse-en.fl-creative-writing.slogans",
                "name": {
                  "en": "Completing slogans"
                }
              },
              {
                "id": "msse-en.fl-creative-writing.dialogue",
                "name": {
                  "en": "Dialogue writing and conversation"
                }
              },
              {
                "id": "msse-en.fl-creative-writing.letter",
                "name": {
                  "en": "Letter writing"
                }
              },
              {
                "id": "msse-en.fl-creative-writing.diary-play-story",
                "name": {
                  "en": "Diary, play, debate and short story writing"
                }
              },
              {
                "id": "msse-en.fl-creative-writing.report",
                "name": {
                  "en": "Report writing"
                }
              },
              {
                "id": "msse-en.fl-creative-writing.write-up",
                "name": {
                  "en": "Write-ups"
                }
              }
            ]
          },
          {
            "id": "msse-en.fl-reading",
            "name": {
              "en": "Reading skills (comprehension)",
              "mr": "वाचन कौशल्य (आकलन)"
            },
            "weight": 0.24,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-en.fl-reading.quotations-extracts",
                "name": {
                  "en": "Quotations and extracts"
                }
              },
              {
                "id": "msse-en.fl-reading.poem",
                "name": {
                  "en": "Poems (two to three stanzas)"
                }
              },
              {
                "id": "msse-en.fl-reading.prose",
                "name": {
                  "en": "Prose (70 to 80 words)"
                }
              },
              {
                "id": "msse-en.fl-reading.news",
                "name": {
                  "en": "News"
                }
              },
              {
                "id": "msse-en.fl-reading.dialogues",
                "name": {
                  "en": "Dialogues"
                }
              },
              {
                "id": "msse-en.fl-reading.notices",
                "name": {
                  "en": "Invitations, leaflets and notices"
                }
              },
              {
                "id": "msse-en.fl-reading.write-up",
                "name": {
                  "en": "Write-ups"
                }
              },
              {
                "id": "msse-en.fl-reading.compering",
                "name": {
                  "en": "Compering"
                }
              }
            ]
          },
          {
            "id": "msse-en.fl-misc",
            "name": {
              "en": "Miscellaneous (loan words)",
              "mr": "संकीर्ण"
            },
            "weight": 0.04,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-en.fl-misc.loan-words",
                "name": {
                  "en": "Loan words and Indian words used in textbooks (code mixing)"
                }
              }
            ]
          }
        ]
      },
      {
        "subject": "math",
        "bank": "msse-math",
        "paper": "p1",
        "name": {
          "en": "Mathematics",
          "mr": "गणित"
        },
        "chapters": [
          {
            "id": "msse-math.numbers",
            "name": {
              "en": "Number work",
              "mr": "संख्याज्ञान"
            },
            "weight": 0.08,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-math.numbers.number-types",
                "name": {
                  "en": "Even, odd, prime, twin prime, co-prime, composite and triangular numbers; Roman numerals",
                  "mr": "सम, विषम, मूळ, संयुक्त, सहमूळ, जोडमूळ, त्रिकोणी संख्या; रोमन संख्याचिन्हे"
                }
              },
              {
                "id": "msse-math.numbers.number-systems",
                "name": {
                  "en": "Natural and whole numbers, integers, rational numbers",
                  "mr": "नैसर्गिक, पूर्ण, पूर्णांक, परिमेय संख्या"
                }
              },
              {
                "id": "msse-math.numbers.rational-operations",
                "name": {
                  "en": "Operations on rational numbers",
                  "mr": "परिमेय संख्या व त्यावरील क्रिया"
                }
              },
              {
                "id": "msse-math.numbers.number-line",
                "name": {
                  "en": "The number line",
                  "mr": "संख्या रेषा"
                }
              }
            ]
          },
          {
            "id": "msse-math.operations",
            "name": {
              "en": "Operations on numbers",
              "mr": "संख्यांवरील क्रिया"
            },
            "weight": 0.18,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-math.operations.divisibility",
                "name": {
                  "en": "Dividend, divisor, tests of divisibility",
                  "mr": "विभाज्य, विभाजक, विभाज्यतेच्या कसोट्या"
                }
              },
              {
                "id": "msse-math.operations.squares-cubes",
                "name": {
                  "en": "Squares and square roots, cubes and cube roots",
                  "mr": "वर्ग आणि वर्गमूळ, घन आणि घनमूळ"
                }
              },
              {
                "id": "msse-math.operations.hcf-lcm",
                "name": {
                  "en": "HCF and LCM",
                  "mr": "लसावि, मसावि"
                }
              },
              {
                "id": "msse-math.operations.fractions-decimals",
                "name": {
                  "en": "Vulgar and decimal fractions",
                  "mr": "अपूर्णांक: दशांश अपूर्णांक, व्यवहारिक अपूर्णांक"
                }
              },
              {
                "id": "msse-math.operations.indices",
                "name": {
                  "en": "Indices",
                  "mr": "घातांक"
                }
              },
              {
                "id": "msse-math.operations.ratio-proportion",
                "name": {
                  "en": "Ratio, proportion and partnership",
                  "mr": "गुणोत्तर व प्रमाण, भागिदारी"
                }
              },
              {
                "id": "msse-math.operations.variation",
                "name": {
                  "en": "Variation",
                  "mr": "चलन"
                }
              },
              {
                "id": "msse-math.operations.time-work-speed",
                "name": {
                  "en": "Time, speed and work",
                  "mr": "काळ, काम, वेळ"
                }
              },
              {
                "id": "msse-math.operations.average",
                "name": {
                  "en": "Average",
                  "mr": "सरासरी"
                }
              }
            ]
          },
          {
            "id": "msse-math.geometry",
            "name": {
              "en": "Geometry",
              "mr": "भूमिती"
            },
            "weight": 0.22,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-math.geometry.basic-concepts",
                "name": {
                  "en": "Point, segment, line, ray, kinds and pairs of angles, bisectors, concurrent lines, interior angles of polygons",
                  "mr": "भूमितीतील मूलभूत संबोध: बिंदू, रेषा, किरण, कोनांचे प्रकार व जोड्या, दुभाजक, एकसंपाती रेषा, बहुभुजाकृतीचे आंतरकोन"
                }
              },
              {
                "id": "msse-math.geometry.parallel-lines",
                "name": {
                  "en": "Properties of parallel lines: corresponding, interior and alternate angles",
                  "mr": "समांतर रेषा गुणधर्म, संगतकोन, आंतरकोन, व्युत्क्रमकोन"
                }
              },
              {
                "id": "msse-math.geometry.circle-arcs",
                "name": {
                  "en": "Circle: arc, central angle, measure of an arc",
                  "mr": "वर्तुळ: वर्तुळकंस, केंद्रियकोन, कंसाचे माप"
                }
              },
              {
                "id": "msse-math.geometry.triangle-properties",
                "name": {
                  "en": "Properties of triangles",
                  "mr": "त्रिकोण गुणधर्म"
                }
              },
              {
                "id": "msse-math.geometry.pythagoras",
                "name": {
                  "en": "Pythagoras theorem",
                  "mr": "पायथागोरस प्रमेय"
                }
              },
              {
                "id": "msse-math.geometry.quadrilateral-properties",
                "name": {
                  "en": "Properties of quadrilaterals",
                  "mr": "चौकोन गुणधर्म"
                }
              },
              {
                "id": "msse-math.geometry.solids-nets",
                "name": {
                  "en": "Three-dimensional shapes (prisms, sphere) and their nets",
                  "mr": "त्रिमितीय आकार व घडणी: पृष्ठे, शिरोबिंदू, कडा"
                }
              }
            ]
          },
          {
            "id": "msse-math.measurement",
            "name": {
              "en": "Mensuration",
              "mr": "महत्त्वमापन"
            },
            "weight": 0.16,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-math.measurement.units",
                "name": {
                  "en": "Length, mass, capacity, time, coins and notes",
                  "mr": "परिमाणे: लांबी, वस्तुमान, धारकता, कालमापन, नाणी व नोटा"
                }
              },
              {
                "id": "msse-math.measurement.perimeter",
                "name": {
                  "en": "Perimeter of triangle, quadrilateral, polygon, circle",
                  "mr": "परिमिती: त्रिकोण, चौकोन, बहुभुजाकृती, वर्तुळ"
                }
              },
              {
                "id": "msse-math.measurement.area",
                "name": {
                  "en": "Area of triangle, square, rectangle (Marathi syllabus adds circle)",
                  "mr": "क्षेत्रफळ: त्रिकोण, चौरस, आयत, वर्तुळ"
                }
              },
              {
                "id": "msse-math.measurement.surface-volume",
                "name": {
                  "en": "Surface area of cube and cuboid (Marathi syllabus adds volume)",
                  "mr": "घनफळ व पृष्ठफळ: इष्टिकाचिती व घन"
                }
              }
            ]
          },
          {
            "id": "msse-math.statistics",
            "name": {
              "en": "Statistics",
              "mr": "सांख्यिकी"
            },
            "weight": 0.06,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-math.statistics.mean-frequency",
                "name": {
                  "en": "Mean, frequency distribution table",
                  "mr": "मध्यमान, वारंवारता सारणी"
                }
              },
              {
                "id": "msse-math.statistics.bar-graphs",
                "name": {
                  "en": "Bar graphs and joint bar graphs",
                  "mr": "स्तंभालेख, जोडस्तंभालेख"
                }
              }
            ]
          },
          {
            "id": "msse-math.applied",
            "name": {
              "en": "Applied mathematics",
              "mr": "व्यावहारिक गणित"
            },
            "weight": 0.14,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-math.applied.percentage",
                "name": {
                  "en": "Percentage",
                  "mr": "शेकडेवारी"
                }
              },
              {
                "id": "msse-math.applied.simple-interest",
                "name": {
                  "en": "Simple interest and banking",
                  "mr": "बँक व सरळव्याज"
                }
              },
              {
                "id": "msse-math.applied.profit-loss",
                "name": {
                  "en": "Profit and loss (Marathi syllabus adds rebate and commission)",
                  "mr": "नफा-तोटा, सूट (रिबेट), कमिशन (दलाली)"
                }
              }
            ]
          },
          {
            "id": "msse-math.algebra",
            "name": {
              "en": "Algebra",
              "mr": "बीजगणित"
            },
            "weight": 0.16,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-math.algebra.expressions",
                "name": {
                  "en": "Letters for numbers, algebraic expressions, their values, operations and factors",
                  "mr": "संख्येसाठी अक्षर, बैजिक राशी व त्यावरील क्रिया, किंमत, अवयव"
                }
              },
              {
                "id": "msse-math.algebra.identities",
                "name": {
                  "en": "Identities and expansion of squares",
                  "mr": "नित्यसमानता: बैजिक सूत्रे, वर्गविस्तार"
                }
              },
              {
                "id": "msse-math.algebra.linear-equations",
                "name": {
                  "en": "Equations in one variable and word problems",
                  "mr": "एकचल समीकरणे व शाब्दिक उदाहरणे"
                }
              }
            ]
          }
        ]
      },
      {
        "subject": "en-tl",
        "bank": "msse-en",
        "paper": "p2",
        "name": {
          "en": "English (third language)",
          "mr": "इंग्रजी (तृतीय भाषा)"
        },
        "chapters": [
          {
            "id": "msse-en.tl-vocabulary",
            "name": {
              "en": "Vocabulary",
              "mr": "शब्दसंग्रह"
            },
            "weight": 0.16,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-en.tl-vocabulary.clue-words",
                "name": {
                  "en": "Words from clues and contextual meanings"
                }
              },
              {
                "id": "msse-en.tl-vocabulary.singular-plural-opposites",
                "name": {
                  "en": "Singular and plural; opposite and similar words"
                }
              },
              {
                "id": "msse-en.tl-vocabulary.word-formation",
                "name": {
                  "en": "Word formation"
                }
              },
              {
                "id": "msse-en.tl-vocabulary.phrases",
                "name": {
                  "en": "Phrases"
                }
              },
              {
                "id": "msse-en.tl-vocabulary.one-word",
                "name": {
                  "en": "One-word substitutes"
                }
              },
              {
                "id": "msse-en.tl-vocabulary.figures-of-speech",
                "name": {
                  "en": "Figures of speech (simile, metaphor, personification, hyperbole)"
                }
              },
              {
                "id": "msse-en.tl-vocabulary.homophones",
                "name": {
                  "en": "Homophones"
                }
              }
            ]
          },
          {
            "id": "msse-en.tl-word-puzzles",
            "name": {
              "en": "Word puzzles",
              "mr": "शब्दकोडी"
            },
            "weight": 0.08,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-en.tl-word-puzzles.crosswords-riddles",
                "name": {
                  "en": "Crossword puzzles and riddles"
                }
              },
              {
                "id": "msse-en.tl-word-puzzles.grid",
                "name": {
                  "en": "Grid"
                }
              }
            ]
          },
          {
            "id": "msse-en.tl-language-study",
            "name": {
              "en": "Language study",
              "mr": "भाषाभ्यास"
            },
            "weight": 0.24,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-en.tl-language-study.sentence-formation",
                "name": {
                  "en": "Sentence formation"
                }
              },
              {
                "id": "msse-en.tl-language-study.sentence-types",
                "name": {
                  "en": "Types of sentences"
                }
              },
              {
                "id": "msse-en.tl-language-study.parts-of-speech",
                "name": {
                  "en": "Parts of speech"
                }
              },
              {
                "id": "msse-en.tl-language-study.modals",
                "name": {
                  "en": "Modal auxiliaries"
                }
              },
              {
                "id": "msse-en.tl-language-study.tenses",
                "name": {
                  "en": "Tenses: simple, progressive, perfect"
                }
              }
            ]
          },
          {
            "id": "msse-en.tl-grammar",
            "name": {
              "en": "Grammar (transformation of sentences)",
              "mr": "व्याकरण"
            },
            "weight": 0.12,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-en.tl-grammar.punctuation",
                "name": {
                  "en": "Punctuation"
                }
              },
              {
                "id": "msse-en.tl-grammar.speech",
                "name": {
                  "en": "Direct and indirect speech (statements)"
                }
              },
              {
                "id": "msse-en.tl-grammar.degrees",
                "name": {
                  "en": "Degrees (statements)"
                }
              }
            ]
          },
          {
            "id": "msse-en.tl-creative-writing",
            "name": {
              "en": "Creative writing",
              "mr": "सर्जनशील लेखन"
            },
            "weight": 0.16,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-en.tl-creative-writing.short-note",
                "name": {
                  "en": "Short notes"
                }
              },
              {
                "id": "msse-en.tl-creative-writing.dialogue",
                "name": {
                  "en": "Dialogues"
                }
              },
              {
                "id": "msse-en.tl-creative-writing.slogans",
                "name": {
                  "en": "Slogans"
                }
              },
              {
                "id": "msse-en.tl-creative-writing.advertisements",
                "name": {
                  "en": "Advertisements"
                }
              },
              {
                "id": "msse-en.tl-creative-writing.news",
                "name": {
                  "en": "News"
                }
              },
              {
                "id": "msse-en.tl-creative-writing.email",
                "name": {
                  "en": "E-mail"
                }
              },
              {
                "id": "msse-en.tl-creative-writing.websites",
                "name": {
                  "en": "Websites"
                }
              },
              {
                "id": "msse-en.tl-creative-writing.stock-expressions",
                "name": {
                  "en": "Stock expressions"
                }
              }
            ]
          },
          {
            "id": "msse-en.tl-reading",
            "name": {
              "en": "Reading skills",
              "mr": "वाचन कौशल्य"
            },
            "weight": 0.2,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-en.tl-reading.prose",
                "name": {
                  "en": "Prose (60 to 70 words)"
                }
              }
            ]
          },
          {
            "id": "msse-en.tl-misc",
            "name": {
              "en": "Miscellaneous",
              "mr": "संकीर्ण"
            },
            "weight": 0.04,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-en.tl-misc.games",
                "name": {
                  "en": "Games"
                }
              },
              {
                "id": "msse-en.tl-misc.clock",
                "name": {
                  "en": "Clock"
                }
              }
            ]
          }
        ]
      },
      {
        "subject": "mr-tl",
        "bank": "msse-mr",
        "paper": "p2",
        "name": {
          "en": "Marathi (third language)",
          "mr": "मराठी (तृतीय भाषा)"
        },
        "chapters": [
          {
            "id": "msse-mr.tl-comprehension",
            "name": {
              "en": "Comprehension",
              "mr": "आकलन"
            },
            "weight": 0.24,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-mr.tl-comprehension.passage",
                "name": {
                  "en": "Passage-based questions",
                  "mr": "उतारा व त्यावर आधारित प्रश्न"
                }
              },
              {
                "id": "msse-mr.tl-comprehension.poem",
                "name": {
                  "en": "Poem-based questions",
                  "mr": "कविता व त्यावर आधारित प्रश्न"
                }
              },
              {
                "id": "msse-mr.tl-comprehension.coherent-paragraph",
                "name": {
                  "en": "Paragraph of coherent sentences",
                  "mr": "सुसंगत वाक्यांचा परिच्छेद"
                }
              },
              {
                "id": "msse-mr.tl-comprehension.dialogue",
                "name": {
                  "en": "Dialogue-based questions",
                  "mr": "संवाद व त्यावर आधारित प्रश्न"
                }
              }
            ]
          },
          {
            "id": "msse-mr.tl-vocabulary",
            "name": {
              "en": "Vocabulary",
              "mr": "शब्दसंपत्ती"
            },
            "weight": 0.36,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-mr.tl-vocabulary.synonyms",
                "name": {
                  "en": "Synonyms",
                  "mr": "समानार्थी शब्द"
                }
              },
              {
                "id": "msse-mr.tl-vocabulary.antonyms",
                "name": {
                  "en": "Antonyms",
                  "mr": "विरुद्धार्थी शब्द"
                }
              },
              {
                "id": "msse-mr.tl-vocabulary.correct-spelling",
                "name": {
                  "en": "Correct and incorrect words",
                  "mr": "शुद्ध व अशुद्ध शब्द"
                }
              },
              {
                "id": "msse-mr.tl-vocabulary.one-word",
                "name": {
                  "en": "One word for a group of words",
                  "mr": "शब्दसमूहाबद्दल एक शब्द"
                }
              },
              {
                "id": "msse-mr.tl-vocabulary.idioms",
                "name": {
                  "en": "Idioms",
                  "mr": "वाक्प्रचार"
                }
              },
              {
                "id": "msse-mr.tl-vocabulary.proverbs",
                "name": {
                  "en": "Proverbs",
                  "mr": "म्हणी"
                }
              },
              {
                "id": "msse-mr.tl-vocabulary.paired-words",
                "name": {
                  "en": "Paired words",
                  "mr": "जोडशब्द"
                }
              },
              {
                "id": "msse-mr.tl-vocabulary.multiple-meanings",
                "name": {
                  "en": "Words with different meanings",
                  "mr": "एकाच शब्दाचे भिन्न अर्थ असणारे शब्द"
                }
              }
            ]
          },
          {
            "id": "msse-mr.tl-grammar",
            "name": {
              "en": "Functional grammar",
              "mr": "कार्यात्मक व्याकरण"
            },
            "weight": 0.32,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-mr.tl-grammar.phonology",
                "name": {
                  "en": "Letters and sounds (vowels, consonants)",
                  "mr": "वर्ण विचार (स्वर, व्यंजने, स्वरादी)"
                }
              },
              {
                "id": "msse-mr.tl-grammar.parts-of-speech",
                "name": {
                  "en": "Parts of speech: declinable and indeclinable",
                  "mr": "शब्दांच्या जाती (विकारी व अविकारी)"
                }
              },
              {
                "id": "msse-mr.tl-grammar.gender",
                "name": {
                  "en": "Gender",
                  "mr": "लिंग"
                }
              },
              {
                "id": "msse-mr.tl-grammar.number",
                "name": {
                  "en": "Number",
                  "mr": "वचन"
                }
              },
              {
                "id": "msse-mr.tl-grammar.punctuation",
                "name": {
                  "en": "Punctuation",
                  "mr": "विरामचिन्हे"
                }
              },
              {
                "id": "msse-mr.tl-grammar.tense",
                "name": {
                  "en": "Tense",
                  "mr": "काळ"
                }
              }
            ]
          },
          {
            "id": "msse-mr.tl-literature",
            "name": {
              "en": "Marathi general knowledge (Classes 1-7)",
              "mr": "इ. 1 ली ते 7 वी मराठी विषयाशी संबंधित सामान्यज्ञान"
            },
            "weight": 0.08,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-mr.tl-literature.authors-pen-names",
                "name": {
                  "en": "Writers' works and pen names",
                  "mr": "साहित्यिकांचे साहित्य व टोपणनावे"
                }
              },
              {
                "id": "msse-mr.tl-literature.literary-gk",
                "name": {
                  "en": "Literary general knowledge",
                  "mr": "साहित्यविषयक सामान्यज्ञान"
                }
              }
            ]
          }
        ]
      },
      {
        "subject": "intel",
        "bank": "msse-intel",
        "paper": "p2",
        "name": {
          "en": "Intelligence test",
          "mr": "बुद्धिमत्ता चाचणी"
        },
        "chapters": [
          {
            "id": "msse-intel.comprehension",
            "name": {
              "en": "Comprehension",
              "mr": "आकलन"
            },
            "weight": 0.08,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-intel.comprehension.instructions",
                "name": {
                  "en": "Following instructions (description and text, numbers)",
                  "mr": "सूचनापालन (वर्णन व मजकूर, संख्या)"
                }
              },
              {
                "id": "msse-intel.comprehension.alphabet",
                "name": {
                  "en": "English alphabet",
                  "mr": "इंग्रजी अक्षरमाला"
                }
              }
            ]
          },
          {
            "id": "msse-intel.classification",
            "name": {
              "en": "Classification",
              "mr": "वर्गीकरण"
            },
            "weight": 0.1,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-intel.classification.words",
                "name": {
                  "en": "Words",
                  "mr": "शब्दसंग्रह"
                }
              },
              {
                "id": "msse-intel.classification.figures",
                "name": {
                  "en": "Figures",
                  "mr": "आकृत्या"
                }
              },
              {
                "id": "msse-intel.classification.numbers",
                "name": {
                  "en": "Numbers",
                  "mr": "संख्या"
                }
              },
              {
                "id": "msse-intel.classification.alphabet",
                "name": {
                  "en": "English alphabet",
                  "mr": "इंग्रजी अक्षरमाला"
                }
              }
            ]
          },
          {
            "id": "msse-intel.analogy",
            "name": {
              "en": "Analogy (co-relation)",
              "mr": "समसंबंध"
            },
            "weight": 0.1,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-intel.analogy.words",
                "name": {
                  "en": "Words",
                  "mr": "शब्दसंग्रह"
                }
              },
              {
                "id": "msse-intel.analogy.figures",
                "name": {
                  "en": "Figures",
                  "mr": "आकृत्या"
                }
              },
              {
                "id": "msse-intel.analogy.numbers",
                "name": {
                  "en": "Numbers",
                  "mr": "संख्या"
                }
              },
              {
                "id": "msse-intel.analogy.alphabet",
                "name": {
                  "en": "English alphabet",
                  "mr": "इंग्रजी अक्षरमाला"
                }
              }
            ]
          },
          {
            "id": "msse-intel.series",
            "name": {
              "en": "Series",
              "mr": "क्रम"
            },
            "weight": 0.1,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-intel.series.numbers",
                "name": {
                  "en": "Number series",
                  "mr": "संख्या"
                }
              },
              {
                "id": "msse-intel.series.figures",
                "name": {
                  "en": "Figure series",
                  "mr": "आकृत्या"
                }
              },
              {
                "id": "msse-intel.series.wrong-term",
                "name": {
                  "en": "Find the wrong term (numbers)",
                  "mr": "चुकीचे पद ओळखणे (संख्या)"
                }
              },
              {
                "id": "msse-intel.series.alphabet",
                "name": {
                  "en": "Alphabet series",
                  "mr": "अक्षरमाला (इंग्रजी)"
                }
              }
            ]
          },
          {
            "id": "msse-intel.like-terms",
            "name": {
              "en": "Like terms (fits the group)",
              "mr": "गटाशी जुळणारे पद"
            },
            "weight": 0.06,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-intel.like-terms.numbers",
                "name": {
                  "en": "Numbers",
                  "mr": "संख्या"
                }
              },
              {
                "id": "msse-intel.like-terms.words",
                "name": {
                  "en": "Words",
                  "mr": "शब्द"
                }
              },
              {
                "id": "msse-intel.like-terms.figures",
                "name": {
                  "en": "Figures",
                  "mr": "आकृती"
                }
              }
            ]
          },
          {
            "id": "msse-intel.rhythm",
            "name": {
              "en": "Rhythm and sequence",
              "mr": "लयबद्ध मांडणी"
            },
            "weight": 0.04,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-intel.rhythm.numbers",
                "name": {
                  "en": "Digits",
                  "mr": "अंक"
                }
              },
              {
                "id": "msse-intel.rhythm.letters",
                "name": {
                  "en": "Letters",
                  "mr": "अक्षरे"
                }
              },
              {
                "id": "msse-intel.rhythm.signs",
                "name": {
                  "en": "Signs",
                  "mr": "चिन्हे"
                }
              }
            ]
          },
          {
            "id": "msse-intel.water-image",
            "name": {
              "en": "Water images",
              "mr": "जलप्रतिबिंब"
            },
            "weight": 0.04,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-intel.water-image.figures",
                "name": {
                  "en": "Figures",
                  "mr": "आकृती"
                }
              },
              {
                "id": "msse-intel.water-image.numbers",
                "name": {
                  "en": "Digits",
                  "mr": "अंक"
                }
              },
              {
                "id": "msse-intel.water-image.letters",
                "name": {
                  "en": "Letters",
                  "mr": "अक्षरे"
                }
              }
            ]
          },
          {
            "id": "msse-intel.mirror-image",
            "name": {
              "en": "Mirror images",
              "mr": "आरशातील प्रतिमा"
            },
            "weight": 0.04,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-intel.mirror-image.figures",
                "name": {
                  "en": "Figures",
                  "mr": "आकृती"
                }
              },
              {
                "id": "msse-intel.mirror-image.numbers",
                "name": {
                  "en": "Digits",
                  "mr": "अंक"
                }
              },
              {
                "id": "msse-intel.mirror-image.letters",
                "name": {
                  "en": "Letters",
                  "mr": "अक्षरे"
                }
              }
            ]
          },
          {
            "id": "msse-intel.logic",
            "name": {
              "en": "Logic and inference",
              "mr": "तर्क व अनुमान"
            },
            "weight": 0.12,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-intel.logic.verbal",
                "name": {
                  "en": "Verbal: age, time and clocks, relations, drawing conclusions",
                  "mr": "भाषिक: वय, वेळ व घड्याळ, नाते, माहितीवरून अनुमान"
                }
              },
              {
                "id": "msse-intel.logic.counting-figures",
                "name": {
                  "en": "Non-verbal: counting cubes, triangles, quadrilaterals",
                  "mr": "अभाषिक: घनाकृती ठोकळे, त्रिकोण व चौकोन मोजणे"
                }
              }
            ]
          },
          {
            "id": "msse-intel.puzzles",
            "name": {
              "en": "Puzzles and brain teasers",
              "mr": "कूटप्रश्न"
            },
            "weight": 0.14,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-intel.puzzles.queue-position",
                "name": {
                  "en": "Position in a queue",
                  "mr": "रांगेतील स्थान"
                }
              },
              {
                "id": "msse-intel.puzzles.directions",
                "name": {
                  "en": "Directions",
                  "mr": "दिशांवरील प्रश्न"
                }
              },
              {
                "id": "msse-intel.puzzles.calendar",
                "name": {
                  "en": "Calendar",
                  "mr": "दिनदर्शिका"
                }
              },
              {
                "id": "msse-intel.puzzles.venn",
                "name": {
                  "en": "Venn diagrams",
                  "mr": "वेन आकृती"
                }
              },
              {
                "id": "msse-intel.puzzles.math-puzzles",
                "name": {
                  "en": "Mathematical puzzles",
                  "mr": "गणिती कोडे"
                }
              },
              {
                "id": "msse-intel.puzzles.number-rule",
                "name": {
                  "en": "Find the rule in a number arrangement",
                  "mr": "संख्यांच्या मांडणीतील सूत्र ओळखणे"
                }
              }
            ]
          },
          {
            "id": "msse-intel.coding",
            "name": {
              "en": "Code language",
              "mr": "सांकेतिक भाषा"
            },
            "weight": 0.06,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-intel.coding.figures",
                "name": {
                  "en": "Figures",
                  "mr": "आकृत्या"
                }
              },
              {
                "id": "msse-intel.coding.numbers",
                "name": {
                  "en": "Digits",
                  "mr": "अंक"
                }
              },
              {
                "id": "msse-intel.coding.letters",
                "name": {
                  "en": "Letters",
                  "mr": "अक्षरे"
                }
              }
            ]
          },
          {
            "id": "msse-intel.pyramids",
            "name": {
              "en": "Pyramids and structures",
              "mr": "मनोरे / रचना"
            },
            "weight": 0.04,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-intel.pyramids.numbers",
                "name": {
                  "en": "Digits",
                  "mr": "अंक"
                }
              },
              {
                "id": "msse-intel.pyramids.letters",
                "name": {
                  "en": "Letters",
                  "mr": "अक्षरे"
                }
              },
              {
                "id": "msse-intel.pyramids.signs",
                "name": {
                  "en": "Symbols",
                  "mr": "चिन्हे"
                }
              }
            ]
          },
          {
            "id": "msse-intel.figure-analysis",
            "name": {
              "en": "Analysis of figures",
              "mr": "आकृतीचे पृथक्करण"
            },
            "weight": 0.08,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-intel.figure-analysis.complete-figure",
                "name": {
                  "en": "Completing a figure",
                  "mr": "अपूर्ण आकृती पूर्ण करणे"
                }
              },
              {
                "id": "msse-intel.figure-analysis.identical-figure",
                "name": {
                  "en": "Identical figures",
                  "mr": "तंतोतंत आकृती ओळखणे"
                }
              },
              {
                "id": "msse-intel.figure-analysis.paper-folding",
                "name": {
                  "en": "Folding and unfolding paper",
                  "mr": "घडीच्या आकृत्या"
                }
              },
              {
                "id": "msse-intel.figure-analysis.hidden-figure",
                "name": {
                  "en": "Hidden figures",
                  "mr": "लपलेली आकृती शोधणे"
                }
              }
            ]
          }
        ]
      }
    ],
    "variants": [
      {
        "id": "mr",
        "name": {
          "en": "Marathi medium (and semi-English)",
          "mr": "मराठी माध्यम (व सेमी इंग्रजी)"
        },
        "default": true,
        "subjects": [
          "mr-fl",
          "math",
          "en-tl",
          "intel"
        ],
        "papers": [
          {
            "id": "p1",
            "name": {
              "en": "Paper 1: First language and Mathematics",
              "mr": "पेपर 1: प्रथम भाषा व गणित"
            },
            "minutes": 90,
            "maxMarks": 150,
            "time": "11:00-12:30",
            "sections": [
              {
                "id": "fl",
                "subject": "mr-fl",
                "count": {
                  "value": 25,
                  "source": "msce-gr-2025-10-17",
                  "verifiedOn": "2026-12-06"
                },
                "maxMarks": 50,
                "options": 4,
                "qtype": [
                  "mcq-single",
                  "set"
                ],
                "attemptRule": {
                  "compulsory": 25,
                  "optional": 0,
                  "note": "All questions compulsory (booklet instruction 1); no internal choice. A blank earns 0, as does a wrong answer."
                },
                "blueprint": {
                  "byChapterWeight": true,
                  "difficultyMix": {
                    "easy": 0.3,
                    "medium": 0.4,
                    "hard": 0.3
                  },
                  "difficultyMixSource": "msce-gr-2025-10-17",
                  "note": "Difficulty mix is MSCE's (GR §11; pattern sheet). Owner rule 2026-11-20 (never serve easy) applies to practice; whether full mocks follow MSCE's 30% easy share is an open question in facts.md."
                },
                "marking": "msse-single",
                "source": "msce-pattern-4-7",
                "verifiedOn": "2026-12-06"
              },
              {
                "id": "math",
                "subject": "math",
                "count": {
                  "value": 50,
                  "source": "msce-gr-2025-10-17",
                  "verifiedOn": "2026-12-06"
                },
                "maxMarks": 100,
                "options": 4,
                "qtype": [
                  "mcq-single"
                ],
                "attemptRule": {
                  "compulsory": 50,
                  "optional": 0,
                  "note": "All questions compulsory (booklet instruction 1); no internal choice. A blank earns 0, as does a wrong answer."
                },
                "blueprint": {
                  "byChapterWeight": true,
                  "difficultyMix": {
                    "easy": 0.3,
                    "medium": 0.4,
                    "hard": 0.3
                  },
                  "difficultyMixSource": "msce-gr-2025-10-17",
                  "note": "Difficulty mix is MSCE's (GR §11; pattern sheet). Owner rule 2026-11-20 (never serve easy) applies to practice; whether full mocks follow MSCE's 30% easy share is an open question in facts.md."
                },
                "marking": "msse-single",
                "source": "msce-pattern-4-7",
                "verifiedOn": "2026-12-06"
              }
            ]
          },
          {
            "id": "p2",
            "name": {
              "en": "Paper 2: Third language and Intelligence test",
              "mr": "पेपर 2: तृतीय भाषा व बुद्धिमत्ता चाचणी"
            },
            "minutes": 90,
            "maxMarks": 150,
            "time": "14:00-15:30",
            "sections": [
              {
                "id": "tl",
                "subject": "en-tl",
                "count": {
                  "value": 25,
                  "source": "msce-gr-2025-10-17",
                  "verifiedOn": "2026-12-06"
                },
                "maxMarks": 50,
                "options": 4,
                "qtype": [
                  "mcq-single",
                  "set"
                ],
                "attemptRule": {
                  "compulsory": 25,
                  "optional": 0,
                  "note": "All questions compulsory (booklet instruction 1); no internal choice. A blank earns 0, as does a wrong answer."
                },
                "blueprint": {
                  "byChapterWeight": true,
                  "difficultyMix": {
                    "easy": 0.3,
                    "medium": 0.4,
                    "hard": 0.3
                  },
                  "difficultyMixSource": "msce-gr-2025-10-17",
                  "note": "Difficulty mix is MSCE's (GR §11; pattern sheet). Owner rule 2026-11-20 (never serve easy) applies to practice; whether full mocks follow MSCE's 30% easy share is an open question in facts.md."
                },
                "marking": "msse-single",
                "source": "msce-pattern-4-7",
                "verifiedOn": "2026-12-06"
              },
              {
                "id": "intel",
                "subject": "intel",
                "count": {
                  "value": 50,
                  "source": "msce-gr-2025-10-17",
                  "verifiedOn": "2026-12-06"
                },
                "maxMarks": 100,
                "options": 4,
                "qtype": [
                  "mcq-single"
                ],
                "attemptRule": {
                  "compulsory": 50,
                  "optional": 0,
                  "note": "All questions compulsory (booklet instruction 1); no internal choice. A blank earns 0, as does a wrong answer."
                },
                "blueprint": {
                  "byChapterWeight": true,
                  "difficultyMix": {
                    "easy": 0.3,
                    "medium": 0.4,
                    "hard": 0.3
                  },
                  "difficultyMixSource": "msce-gr-2025-10-17",
                  "note": "Difficulty mix is MSCE's (GR §11; pattern sheet). Owner rule 2026-11-20 (never serve easy) applies to practice; whether full mocks follow MSCE's 30% easy share is an open question in facts.md."
                },
                "marking": "msse-single",
                "source": "msce-pattern-4-7",
                "verifiedOn": "2026-12-06"
              }
            ]
          }
        ],
        "note": "First language Marathi, third language English (Marathi-medium syllabus PDFs; booklets 0101/0102, 0111/0122). subjects: the syllabus subjects this medium takes (core/exam-packs.js variantSubjects)."
      },
      {
        "id": "en",
        "name": {
          "en": "English medium",
          "mr": "इंग्रजी माध्यम"
        },
        "default": false,
        "subjects": [
          "en-fl",
          "math",
          "mr-tl",
          "intel"
        ],
        "papers": [
          {
            "id": "p1",
            "name": {
              "en": "Paper 1: First language and Mathematics",
              "mr": "पेपर 1: प्रथम भाषा व गणित"
            },
            "minutes": 90,
            "maxMarks": 150,
            "time": "11:00-12:30",
            "sections": [
              {
                "id": "fl",
                "subject": "en-fl",
                "count": {
                  "value": 25,
                  "source": "msce-gr-2025-10-17",
                  "verifiedOn": "2026-12-06"
                },
                "maxMarks": 50,
                "options": 4,
                "qtype": [
                  "mcq-single",
                  "set"
                ],
                "attemptRule": {
                  "compulsory": 25,
                  "optional": 0,
                  "note": "All questions compulsory (booklet instruction 1); no internal choice. A blank earns 0, as does a wrong answer."
                },
                "blueprint": {
                  "byChapterWeight": true,
                  "difficultyMix": {
                    "easy": 0.3,
                    "medium": 0.4,
                    "hard": 0.3
                  },
                  "difficultyMixSource": "msce-gr-2025-10-17",
                  "note": "Difficulty mix is MSCE's (GR §11; pattern sheet). Owner rule 2026-11-20 (never serve easy) applies to practice; whether full mocks follow MSCE's 30% easy share is an open question in facts.md."
                },
                "marking": "msse-single",
                "source": "msce-pattern-4-7",
                "verifiedOn": "2026-12-06"
              },
              {
                "id": "math",
                "subject": "math",
                "count": {
                  "value": 50,
                  "source": "msce-gr-2025-10-17",
                  "verifiedOn": "2026-12-06"
                },
                "maxMarks": 100,
                "options": 4,
                "qtype": [
                  "mcq-single"
                ],
                "attemptRule": {
                  "compulsory": 50,
                  "optional": 0,
                  "note": "All questions compulsory (booklet instruction 1); no internal choice. A blank earns 0, as does a wrong answer."
                },
                "blueprint": {
                  "byChapterWeight": true,
                  "difficultyMix": {
                    "easy": 0.3,
                    "medium": 0.4,
                    "hard": 0.3
                  },
                  "difficultyMixSource": "msce-gr-2025-10-17",
                  "note": "Difficulty mix is MSCE's (GR §11; pattern sheet). Owner rule 2026-11-20 (never serve easy) applies to practice; whether full mocks follow MSCE's 30% easy share is an open question in facts.md."
                },
                "marking": "msse-single",
                "source": "msce-pattern-4-7",
                "verifiedOn": "2026-12-06"
              }
            ]
          },
          {
            "id": "p2",
            "name": {
              "en": "Paper 2: Third language and Intelligence test",
              "mr": "पेपर 2: तृतीय भाषा व बुद्धिमत्ता चाचणी"
            },
            "minutes": 90,
            "maxMarks": 150,
            "time": "14:00-15:30",
            "sections": [
              {
                "id": "tl",
                "subject": "mr-tl",
                "count": {
                  "value": 25,
                  "source": "msce-gr-2025-10-17",
                  "verifiedOn": "2026-12-06"
                },
                "maxMarks": 50,
                "options": 4,
                "qtype": [
                  "mcq-single",
                  "set"
                ],
                "attemptRule": {
                  "compulsory": 25,
                  "optional": 0,
                  "note": "All questions compulsory (booklet instruction 1); no internal choice. A blank earns 0, as does a wrong answer."
                },
                "blueprint": {
                  "byChapterWeight": true,
                  "difficultyMix": {
                    "easy": 0.3,
                    "medium": 0.4,
                    "hard": 0.3
                  },
                  "difficultyMixSource": "msce-gr-2025-10-17",
                  "note": "Difficulty mix is MSCE's (GR §11; pattern sheet). Owner rule 2026-11-20 (never serve easy) applies to practice; whether full mocks follow MSCE's 30% easy share is an open question in facts.md."
                },
                "marking": "msse-single",
                "source": "msce-pattern-4-7",
                "verifiedOn": "2026-12-06"
              },
              {
                "id": "intel",
                "subject": "intel",
                "count": {
                  "value": 50,
                  "source": "msce-gr-2025-10-17",
                  "verifiedOn": "2026-12-06"
                },
                "maxMarks": 100,
                "options": 4,
                "qtype": [
                  "mcq-single"
                ],
                "attemptRule": {
                  "compulsory": 50,
                  "optional": 0,
                  "note": "All questions compulsory (booklet instruction 1); no internal choice. A blank earns 0, as does a wrong answer."
                },
                "blueprint": {
                  "byChapterWeight": true,
                  "difficultyMix": {
                    "easy": 0.3,
                    "medium": 0.4,
                    "hard": 0.3
                  },
                  "difficultyMixSource": "msce-gr-2025-10-17",
                  "note": "Difficulty mix is MSCE's (GR §11; pattern sheet). Owner rule 2026-11-20 (never serve easy) applies to practice; whether full mocks follow MSCE's 30% easy share is an open question in facts.md."
                },
                "marking": "msse-single",
                "source": "msce-pattern-4-7",
                "verifiedOn": "2026-12-06"
              }
            ]
          }
        ],
        "note": "First language English, third language Marathi (English-medium syllabus PDFs; booklets 0501/0502, 0511/0522)."
      }
    ],
    "paper": {
      "sectionsFrom": "variants[].papers",
      "source": [
        "msce-gr-2025-10-17",
        "msce-pattern-4-7"
      ],
      "marksTile": {
        "en": "2 papers × 150 marks",
        "mr": "2 पेपर × 150 गुण"
      },
      "mode": {
        "value": "omr",
        "source": "msce-notif-2027",
        "verifiedOn": "2026-12-06",
        "note": "Printed booklet, separate carbonless OMR answer sheet marked in blue or black ball pen (§13.2-13.5; booklet instructions 4-8). Four booklet sets A, B, C, D per paper (§2)."
      },
      "totalMinutes": {
        "value": 180,
        "source": "msce-gr-2025-10-17",
        "verifiedOn": "2026-12-06",
        "note": "Two papers of 1 h 30 min: Paper 1 11:00-12:30, Paper 2 14:00-15:30 (msce-notif-2027 §1.1)."
      },
      "mustAppearInBoth": {
        "value": true,
        "source": "msce-gr-2025-10-17",
        "verifiedOn": "2026-12-06",
        "note": "At least 40% in each paper is needed to be eligible (GR §9(5)); a missed paper scores 0."
      },
      "tools": {
        "calculator": "none",
        "verified": false,
        "note": "No MSCE document read says anything about calculators; the booklet gives rough-work space only. Not an official rule: open question."
      }
    },
    "marking": {
      "msse-single": {
        "correct": 2,
        "wrong": 0,
        "blank": 0,
        "source": "msce-qp-2026-04",
        "verifiedOn": "2026-12-06",
        "note": "'All questions carry 2 marks each' (booklet instruction 2); no negative marking is printed in the booklets, the GR or the notification. More than one circle, overwriting or pencil = not accepted, 0 (instructions 5-7). Exactly one correct option of four (GR §11; notification §2). Where MSCE's final key accepts two options ('1 OR 2'), either earns the marks: content/PYQ.md optionMarks, e.g. [2, 2, 0, 0]."
      },
      "msse-pss-two-correct": {
        "full": 2,
        "partial": null,
        "anyWrong": 0,
        "blank": 0,
        "source": "msce-gr-2016-11-15",
        "verifiedOn": "2026-12-06",
        "note": "Old Class 8 (PSS, 2017-2026) only: up to 20% of each paper's questions had two correct options, printed 'Select two correct alternatives'; both circles must be darkened (GR 2016; booklet instruction 5, msce-qp-old-2025). Keys print them as '3&4'. Credit for only one of the two isn't stated anywhere: modelled as 0 (open question). Used only for old Class 8 past-paper items (qtype mcq-multi)."
      }
    },
    "scoring": {
      "model": "qualifying",
      "scales": [
        {
          "id": "p1",
          "min": 0,
          "max": 150
        },
        {
          "id": "p2",
          "min": 0,
          "max": 150
        },
        {
          "id": "total",
          "min": 0,
          "max": 300
        }
      ],
      "qualifying": {
        "p1": {
          "minPercent": 40,
          "minMarks": 60,
          "source": "msce-gr-2025-10-17",
          "verifiedOn": "2026-12-06",
          "kind": "eligibility"
        },
        "p2": {
          "minPercent": 40,
          "minMarks": 60,
          "source": "msce-gr-2025-10-17",
          "verifiedOn": "2026-12-06",
          "officialNote": "GR §9(5): no pass/fail; students are declared eligible or not eligible for a scholarship. At least 40% in each paper is required; eligible students then get scholarships by merit within the sanctioned sets of each type, district-wise (taluka-wise for Class 7 types A-D).",
          "kind": "eligibility"
        },
        "total": {
          "cutoff": "Per scholarship type and district (or taluka), published as a percentage of total marks after the result; ties broken by Paper 2 percentage, then older age, then first-name initial (msce-tiebreak).",
          "source": "msce-gr-2025-10-17",
          "verifiedOn": "2026-12-06"
        }
      },
      "bands": {
        "kind": "cutoff",
        "table": null,
        "label": "estimate"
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
        "medium",
        "hard"
      ],
      "qtypeShare": {},
      "pyq": {
        "reserveRecentYears": 1,
        "reservedYears": [
          2026
        ],
        "floor": true,
        "reserveNote": "The April 2026 papers (the only new-format year) are served only as full timed papers (owner plan 2026-12-06); reservedYears pins 2026, so a newer paper does not release it into practice. floor: questions rated easy, or that play easy (toughness 1), stay out of topic, daily and past-paper practice (owner rule 2026-11-20); full papers show the paper as printed. linkReserved \"landing\": a question link (?q=) shows a reserved-year question only when the landing list names it (the ad showcase exception, coordinator 2026-12-06); it still counts in the full papers.",
        "linkReserved": "landing"
      }
    },
    "pyq": {
      "title": {
        "en": "Previous year papers",
        "mr": "मागील वर्षांच्या प्रश्नपत्रिका"
      },
      "label": "{exam} {year}, {paper}, Q{n}",
      "exams": [
        {
          "exam": "MSCE UPS Class 7",
          "short": "UPS 7",
          "optionLabels": "numeric"
        },
        {
          "exam": "MSCE PSS Class 8",
          "short": "PSS Class 8",
          "optionLabels": "numeric",
          "proposed": true,
          "note": "Old-format Pre-Secondary Scholarship Examination (Class 8) papers 2017-2026 (same two-paper 75+75 structure, one class higher). Whether they are listed in this pack is an owner decision (facts.md).",
          "reserveRecentYears": 0
        }
      ],
      "papers": [
        {
          "id": "Paper 1",
          "name": {
            "en": "Paper 1 (First language and Mathematics)",
            "mr": "पेपर 1 (प्रथम भाषा व गणित)"
          },
          "subject": "math",
          "count": 75,
          "minutes": 90,
          "marking": "msse-single",
          "sections": [
            {
              "id": "fl",
              "marking": "msse-single"
            },
            {
              "id": "math",
              "marking": "msse-single"
            }
          ],
          "variantPaper": "p1"
        },
        {
          "id": "Paper 2",
          "name": {
            "en": "Paper 2 (Third language and Intelligence test)",
            "mr": "पेपर 2 (तृतीय भाषा व बुद्धिमत्ता चाचणी)"
          },
          "subject": "intel",
          "count": 75,
          "minutes": 90,
          "marking": "msse-single",
          "sections": [
            {
              "id": "tl",
              "marking": "msse-single"
            },
            {
              "id": "intel",
              "marking": "msse-single"
            }
          ],
          "variantPaper": "p2"
        }
      ],
      "notes": [
        {
          "en": "Every MSCE scholarship paper since 2017 has 75 questions per paper, 2 marks each, no negative marking."
        },
        {
          "en": "Old Class 8 papers (2017-2026) include up to 20% questions with two correct options that must both be marked; those items use the msse-pss-two-correct scheme."
        }
      ],
      "media": {
        "mr": "marathi-medium",
        "en": "english-medium"
      },
      "mediaNote": "Language sections are printed per medium (provenance.pyq.shift); Mathematics and the Intelligence test are shared (no shift). A medium's paper is its own shift plus the shared questions (core/pyq.js)."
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
      }
    },
    "dashboard": {
      "series": [
        {
          "key": "p1",
          "color": "s1",
          "label": {
            "en": "Paper 1",
            "mr": "पेपर 1"
          }
        },
        {
          "key": "p2",
          "color": "s2",
          "label": {
            "en": "Paper 2",
            "mr": "पेपर 2"
          }
        }
      ],
      "chartScale": {
        "min": 0,
        "max": 150,
        "unit": "marks"
      },
      "thresholds": [
        {
          "series": "p1",
          "value": 60,
          "label": "40% to be eligible"
        },
        {
          "series": "p2",
          "value": 60,
          "label": "40% to be eligible"
        }
      ],
      "estimateCard": {
        "total": "sum",
        "showBand": false
      },
      "locale": "mr-IN"
    },
    "keys": {
      "prefix": "xp.msse-7."
    },
    "results": {
      "published": [
        {
          "year": 2026,
          "exam": "26 April 2026",
          "registered": 462141,
          "appeared": 433870,
          "eligible": 118960,
          "eligiblePercent": 27.42,
          "scholarships": 16588,
          "source": "msce-result-2026",
          "verifiedOn": "2026-12-06"
        }
      ],
      "note": "MSCE's own result figures only (facts.md); cut-offs are published per scholarship type and district or taluka, so no single figure is shown. No predictions.",
      "cutoffs": {
        "year": 2026,
        "source": "msce-cutoff-7-2026",
        "label": {
          "en": "MSCE's April 2026 cut-offs for Class 7, by scholarship type and taluka (PDF)",
          "mr": "इ. ७ वी संचनिहाय कटऑफ, एप्रिल २०२६ (MSCE, PDF)"
        }
      }
    },
    "landingFrom": {
      "exam": "MSCE UPS Class 7",
      "year": 2026,
      "paper": "Paper 1",
      "body": "MSCE",
      "hook": {
        "en": "Scholarship Exam Class 7: how many of these 5 can your child get?",
        "mr": "शिष्यवृत्ती परीक्षा इ. ७: यातील किती प्रश्न तुमचे मूल सोडवू शकेल?"
      },
      "stage": "the scholarship exam",
      "nextStage": "the merit list"
    }
  };
  // END pack.json

  // BEGIN names (tools/build-packs.js)
  const NAMES = {
    "chapters": {
      "msse-mr.fl-comprehension": {"name":"Comprehension","topics":[["msse-mr.fl-comprehension.passage","Passage-based questions"],["msse-mr.fl-comprehension.poem","Poem-based questions"],["msse-mr.fl-comprehension.coherent-paragraph","Paragraph of coherent sentences"],["msse-mr.fl-comprehension.dialogue","Dialogue-based questions"]]},
      "msse-mr.fl-vocabulary": {"name":"Command of vocabulary","topics":[["msse-mr.fl-vocabulary.synonyms","Synonyms"],["msse-mr.fl-vocabulary.antonyms","Antonyms"],["msse-mr.fl-vocabulary.correct-spelling","Correct and incorrect words"],["msse-mr.fl-vocabulary.figurative-words","Figurative words"],["msse-mr.fl-vocabulary.one-word","One word for a group of words"],["msse-mr.fl-vocabulary.idioms","Idioms"],["msse-mr.fl-vocabulary.proverbs","Proverbs"],["msse-mr.fl-vocabulary.technical-terms","Technical terms"]]},
      "msse-mr.fl-grammar": {"name":"Functional grammar","topics":[["msse-mr.fl-grammar.phonology","Letters and sounds"],["msse-mr.fl-grammar.sandhi","Sandhi: vowel, consonant, visarga, purvarupa, pararupa"],["msse-mr.fl-grammar.parts-of-speech","Parts of speech: noun, pronoun, adjective, verb"],["msse-mr.fl-grammar.gender","Gender"],["msse-mr.fl-grammar.number","Number"],["msse-mr.fl-grammar.cases","Cases, case meanings and oblique forms"],["msse-mr.fl-grammar.voice","Prayog: kartari, karmani, bhave (transitive and intransitive)"],["msse-mr.fl-grammar.sentence-types","Sentence types: simple, complex, compound; affirmative and negative without change of meaning"],["msse-mr.fl-grammar.punctuation","Punctuation"],["msse-mr.fl-grammar.tense","Tense"]]},
      "msse-mr.fl-literature": {"name":"Language-related general knowledge","topics":[["msse-mr.fl-literature.authors-poets","Authors and poets: works and pen names"],["msse-mr.fl-literature.literature-awards","Literature, writers and literary awards"]]},
      "msse-en.fl-vocabulary": {"name":"Vocabulary","topics":[["msse-en.fl-vocabulary.synonyms-antonyms","Similar and opposite words"],["msse-en.fl-vocabulary.homonyms","Homonyms"],["msse-en.fl-vocabulary.word-building","Word building (adjectives, adverbs, nouns), prefixes and suffixes"],["msse-en.fl-vocabulary.phrasal-verbs","Phrasal verbs and noun phrases"],["msse-en.fl-vocabulary.contextual-meaning","Contextual meaning of words"],["msse-en.fl-vocabulary.clue-words","Writing words from clues"],["msse-en.fl-vocabulary.abbreviations","Abbreviations"]]},
      "msse-en.fl-word-games": {"name":"Word games","topics":[["msse-en.fl-word-games.crosswords","Crossword puzzles"],["msse-en.fl-word-games.riddles","Riddles"],["msse-en.fl-word-games.word-ladders","Word ladders"],["msse-en.fl-word-games.word-web","Word web"],["msse-en.fl-word-games.word-register","Word register"],["msse-en.fl-word-games.grid","Grid"]]},
      "msse-en.fl-language-study": {"name":"Language study","topics":[["msse-en.fl-language-study.parts-of-speech-tenses","Parts of speech and tenses"],["msse-en.fl-language-study.modals","Modal auxiliaries"],["msse-en.fl-language-study.clauses","Main and subordinate clauses"],["msse-en.fl-language-study.sentence-types","Simple, compound and complex sentences"],["msse-en.fl-language-study.sentence-kinds","Assertive, interrogative, exclamatory, imperative sentences"],["msse-en.fl-language-study.figures-of-speech","Figures of speech"]]},
      "msse-en.fl-grammar": {"name":"Grammar","topics":[["msse-en.fl-grammar.voice","Active and passive voice"],["msse-en.fl-grammar.speech","Direct and indirect speech"],["msse-en.fl-grammar.degrees","Degrees of comparison"],["msse-en.fl-grammar.transformation","Transformation (negative, question tag, exclamatory/assertive/interrogative)"],["msse-en.fl-grammar.correlative-conjunctions","Correlative conjunctions"],["msse-en.fl-grammar.compound-conjunctions","Compound conjunctions"],["msse-en.fl-grammar.wh-questions","Wh- questions"]]},
      "msse-en.fl-creative-writing": {"name":"Creative writing","topics":[["msse-en.fl-creative-writing.responding","Responding"],["msse-en.fl-creative-writing.news-ads","News and advertisements"],["msse-en.fl-creative-writing.digital","Emails, websites and SMS"],["msse-en.fl-creative-writing.slogans","Completing slogans"],["msse-en.fl-creative-writing.dialogue","Dialogue writing and conversation"],["msse-en.fl-creative-writing.letter","Letter writing"],["msse-en.fl-creative-writing.diary-play-story","Diary, play, debate and short story writing"],["msse-en.fl-creative-writing.report","Report writing"],["msse-en.fl-creative-writing.write-up","Write-ups"]]},
      "msse-en.fl-reading": {"name":"Reading skills (comprehension)","topics":[["msse-en.fl-reading.quotations-extracts","Quotations and extracts"],["msse-en.fl-reading.poem","Poems"],["msse-en.fl-reading.prose","Prose (70 to 80 words)"],["msse-en.fl-reading.news","News"],["msse-en.fl-reading.dialogues","Dialogues"],["msse-en.fl-reading.notices","Invitations, leaflets and notices"],["msse-en.fl-reading.write-up","Write-ups"],["msse-en.fl-reading.compering","Compering"]]},
      "msse-en.fl-misc": {"name":"Miscellaneous","topics":[["msse-en.fl-misc.loan-words","Loan words and Indian words used in textbooks (code mixing)"]]},
      "msse-math.numbers": {"name":"Knowledge of numbers","topics":[["msse-math.numbers.number-types","Even, odd, prime, twin prime, co-prime, composite and triangular numbers; Roman numerals"],["msse-math.numbers.number-systems","Natural and whole numbers, integers, rational numbers"],["msse-math.numbers.rational-operations","Operations on rational numbers"],["msse-math.numbers.number-line","The number line"]]},
      "msse-math.operations": {"name":"Operations on numbers","topics":[["msse-math.operations.divisibility","Dividend, divisor, tests of divisibility"],["msse-math.operations.squares-cubes","Squares and square roots, cubes and cube roots"],["msse-math.operations.hcf-lcm","HCF and LCM"],["msse-math.operations.fractions-decimals","Vulgar and decimal fractions"],["msse-math.operations.indices","Indices"],["msse-math.operations.ratio-proportion","Ratio, proportion and partnership"],["msse-math.operations.variation","Variation"],["msse-math.operations.time-work-speed","Time, speed and work"],["msse-math.operations.average","Average"]]},
      "msse-math.geometry": {"name":"Geometry","topics":[["msse-math.geometry.basic-concepts","Point, segment, line, ray, kinds and pairs of angles, bisectors, concurrent lines, interior angles of polygons"],["msse-math.geometry.parallel-lines","Properties of parallel lines: corresponding, interior and alternate angles"],["msse-math.geometry.circle-arcs","Circle: arc, central angle, measure of an arc"],["msse-math.geometry.triangle-properties","Properties of triangles"],["msse-math.geometry.pythagoras","Pythagoras theorem"],["msse-math.geometry.quadrilateral-properties","Properties of quadrilaterals"],["msse-math.geometry.solids-nets","Three-dimensional objects and nets"]]},
      "msse-math.measurement": {"name":"Measurement","topics":[["msse-math.measurement.units","Length, mass, capacity, time, coins and notes"],["msse-math.measurement.perimeter","Perimeter of triangle, quadrilateral, polygon, circle"],["msse-math.measurement.area","Area of triangle, square, rectangle (Marathi syllabus adds circle)"],["msse-math.measurement.surface-volume","Surface area of cube and cuboid (Marathi syllabus adds volume)"]]},
      "msse-math.statistics": {"name":"Statistics","topics":[["msse-math.statistics.mean-frequency","Mean, frequency distribution table"],["msse-math.statistics.bar-graphs","Bar graphs and joint bar graphs"]]},
      "msse-math.applied": {"name":"Applied mathematics","topics":[["msse-math.applied.percentage","Percentage"],["msse-math.applied.simple-interest","Simple interest and banking"],["msse-math.applied.profit-loss","Profit and loss (Marathi syllabus adds rebate and commission)"]]},
      "msse-math.algebra": {"name":"Algebra","topics":[["msse-math.algebra.expressions","Letters for numbers, algebraic expressions, their values, operations and factors"],["msse-math.algebra.identities","Identities and expansion of squares"],["msse-math.algebra.linear-equations","Equations in one variable and word problems"]]},
      "msse-en.tl-vocabulary": {"name":"Vocabulary","topics":[["msse-en.tl-vocabulary.clue-words","Words from clues and contextual meanings"],["msse-en.tl-vocabulary.singular-plural-opposites","Singular and plural; opposite and similar words"],["msse-en.tl-vocabulary.word-formation","Word formation"],["msse-en.tl-vocabulary.phrases","Phrases"],["msse-en.tl-vocabulary.one-word","One-word substitutes"],["msse-en.tl-vocabulary.figures-of-speech","Figures of speech (simile, metaphor, personification, hyperbole)"],["msse-en.tl-vocabulary.homophones","Homophones"]]},
      "msse-en.tl-word-puzzles": {"name":"Word puzzles","topics":[["msse-en.tl-word-puzzles.crosswords-riddles","Crossword puzzles and riddles"],["msse-en.tl-word-puzzles.grid","Grid"]]},
      "msse-en.tl-language-study": {"name":"Language study","topics":[["msse-en.tl-language-study.sentence-formation","Sentence formation"],["msse-en.tl-language-study.sentence-types","Types of sentences"],["msse-en.tl-language-study.parts-of-speech","Parts of speech"],["msse-en.tl-language-study.modals","Modal auxiliaries"],["msse-en.tl-language-study.tenses","Tenses: simple, progressive, perfect"]]},
      "msse-en.tl-grammar": {"name":"Grammar","topics":[["msse-en.tl-grammar.punctuation","Punctuation"],["msse-en.tl-grammar.speech","Direct and indirect speech (statements)"],["msse-en.tl-grammar.degrees","Degrees (statements)"]]},
      "msse-en.tl-creative-writing": {"name":"Creative writing","topics":[["msse-en.tl-creative-writing.short-note","Short notes"],["msse-en.tl-creative-writing.dialogue","Dialogues"],["msse-en.tl-creative-writing.slogans","Slogans"],["msse-en.tl-creative-writing.advertisements","Advertisements"],["msse-en.tl-creative-writing.news","News"],["msse-en.tl-creative-writing.email","E-mail"],["msse-en.tl-creative-writing.websites","Websites"],["msse-en.tl-creative-writing.stock-expressions","Stock expressions"]]},
      "msse-en.tl-reading": {"name":"Comprehension","topics":[["msse-en.tl-reading.prose","Prose (up to 20 words)"]]},
      "msse-en.tl-misc": {"name":"Miscellaneous","topics":[["msse-en.tl-misc.games","Games"],["msse-en.tl-misc.clock","Clock"]]},
      "msse-mr.tl-comprehension": {"name":"Comprehension","topics":[["msse-mr.tl-comprehension.passage","Passage-based questions"],["msse-mr.tl-comprehension.poem","Poem-based questions"],["msse-mr.tl-comprehension.coherent-paragraph","Paragraph of coherent sentences"],["msse-mr.tl-comprehension.dialogue","Dialogue-based questions"]]},
      "msse-mr.tl-vocabulary": {"name":"Vocabulary","topics":[["msse-mr.tl-vocabulary.synonyms","Synonyms"],["msse-mr.tl-vocabulary.antonyms","Antonyms"],["msse-mr.tl-vocabulary.correct-spelling","Correct and incorrect words"],["msse-mr.tl-vocabulary.one-word","One word for a group of words"],["msse-mr.tl-vocabulary.idioms","Idioms and their meanings"],["msse-mr.tl-vocabulary.proverbs","Proverbs and their meanings"],["msse-mr.tl-vocabulary.paired-words","Paired words"],["msse-mr.tl-vocabulary.multiple-meanings","Different meanings of one word"]]},
      "msse-mr.tl-grammar": {"name":"Functional grammar","topics":[["msse-mr.tl-grammar.phonology","Letters and sounds (vowels, consonants)"],["msse-mr.tl-grammar.parts-of-speech","Parts of speech: noun and verb"],["msse-mr.tl-grammar.gender","Gender"],["msse-mr.tl-grammar.number","Number"],["msse-mr.tl-grammar.punctuation","Punctuation: full stop, comma, question mark"],["msse-mr.tl-grammar.tense","Tense"]]},
      "msse-mr.tl-literature": {"name":"General knowledge of Marathi (Sulabhbharati, Classes 1-4)","topics":[["msse-mr.tl-literature.authors-pen-names","Writers' works and pen names"],["msse-mr.tl-literature.literary-gk","Literary general knowledge"]]},
      "msse-intel.comprehension": {"name":"Comprehension","topics":[["msse-intel.comprehension.instructions","Following instructions: compound letters, words, letters"],["msse-intel.comprehension.alphabet","English alphabet"]]},
      "msse-intel.classification": {"name":"Classification","topics":[["msse-intel.classification.words","Words"],["msse-intel.classification.figures","Figures"],["msse-intel.classification.numbers","Numbers"],["msse-intel.classification.alphabet","English alphabet"]]},
      "msse-intel.analogy": {"name":"Analogy (co-relation)","topics":[["msse-intel.analogy.words","Words"],["msse-intel.analogy.figures","Figures"],["msse-intel.analogy.numbers","Numbers"],["msse-intel.analogy.alphabet","English alphabet"]]},
      "msse-intel.series": {"name":"Series","topics":[["msse-intel.series.numbers","Number series"],["msse-intel.series.figures","Figure series"],["msse-intel.series.wrong-term","Find the wrong term (numbers)"],["msse-intel.series.alphabet","Alphabet series"]]},
      "msse-intel.like-terms": {"name":"Like terms (fits the group)","topics":[["msse-intel.like-terms.numbers","Numbers"],["msse-intel.like-terms.words","Words"],["msse-intel.like-terms.figures","Figures"]]},
      "msse-intel.rhythm": {"name":"Rhythm and sequence","topics":[["msse-intel.rhythm.numbers","Digits"],["msse-intel.rhythm.letters","Letters"],["msse-intel.rhythm.signs","Signs"]]},
      "msse-intel.water-image": {"name":"Water images","topics":[["msse-intel.water-image.figures","Figures"],["msse-intel.water-image.numbers","Digits"],["msse-intel.water-image.letters","Letters"]]},
      "msse-intel.mirror-image": {"name":"Mirror images","topics":[["msse-intel.mirror-image.figures","Figures"],["msse-intel.mirror-image.numbers","Digits"],["msse-intel.mirror-image.letters","Letters"]]},
      "msse-intel.logic": {"name":"Logic and inference","topics":[["msse-intel.logic.verbal","Verbal: age, comparison, change in name, relations"],["msse-intel.logic.counting-figures","Non-verbal: counting triangles, quadrilaterals, squares, rectangles, segments, angles, cubes"]]},
      "msse-intel.puzzles": {"name":"Puzzles","topics":[["msse-intel.puzzles.queue-position","Position in a queue"],["msse-intel.puzzles.directions","Directions"],["msse-intel.puzzles.calendar","Calendar"],["msse-intel.puzzles.venn","Venn diagrams"],["msse-intel.puzzles.math-puzzles","Mathematical puzzles"],["msse-intel.puzzles.number-rule","Find the rule in a number arrangement"]]},
      "msse-intel.coding": {"name":"Symbolic language (coding)","topics":[["msse-intel.coding.figures","Figures"],["msse-intel.coding.numbers","Digits"],["msse-intel.coding.letters","Letters"]]},
      "msse-intel.pyramids": {"name":"Pyramids and structures","topics":[["msse-intel.pyramids.numbers","Digits"],["msse-intel.pyramids.letters","Letters"],["msse-intel.pyramids.signs","Symbols"]]},
      "msse-intel.figure-analysis": {"name":"Analysis of figures","topics":[["msse-intel.figure-analysis.complete-figure","Completing a figure"],["msse-intel.figure-analysis.identical-figure","Identical figures"],["msse-intel.figure-analysis.paper-folding","Folding and unfolding paper"],["msse-intel.figure-analysis.hidden-figure","Hidden figures"]]}
    }
  };
  // END names

  // BEGIN manifest.json (tools/build-content.js, tools/build-packs.js)
  const MANIFEST = null;
  // END manifest.json

  const HOOKS = { names: NAMES };

  root.EXAM_PACKS.register(PACK, HOOKS);
  // The content manifest of the pack's approved questions (null until a bank
  // ships): core/loader.js then finds and loads its chunks.
  if (MANIFEST) root.LOADER.register(MANIFEST);
})(typeof self !== "undefined" ? self : globalThis);
