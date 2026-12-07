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
        "en": "Maharashtra Upper Primary Scholarship Examination, Std. 7 (UPS), conducted by the Maharashtra State Council of Examination, Pune",
        "mr": "महाराष्ट्र उच्च प्राथमिक शिष्यवृत्ती परीक्षा, इ. ७ वी (UPS); आयोजक: महाराष्ट्र राज्य परीक्षा परिषद, पुणे"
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
      "conductingBodyLabel": {
        "en": "Maharashtra State Council of Examination (MSCE), Pune (महाराष्ट्र राज्य परीक्षा परिषद, पुणे)",
        "mr": "महाराष्ट्र राज्य परीक्षा परिषद, पुणे"
      },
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
          "label": {
            "en": "Government Resolution (शासन निर्णय) क्र. प्राउशि/प्र.क्र.23/2025(ई-1142170)/एसडी-5, School Education and Sports Department, 17.10.2025 (code 202510171921230821): exams moved from Class 5/8 to Class 4/7 and renamed; conditions, pattern, marking, 40% rule, rates, sets",
            "mr": "शासन निर्णय क्र. प्राउशि/प्र.क्र.23/2025(ई-1142170)/एसडी-5, शालेय शिक्षण व क्रीडा विभाग, १७.१०.२०२५: परीक्षा इ. ५ वी/८ वी ऐवजी इ. ४ थी/७ वी साठी, नवी नावे; अटी, स्वरूप, गुणदान, ४०% नियम, शिष्यवृत्ती दर, संच"
          },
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
          {
            "exam": "MSCE UPS Class 7",
            "year": 2026
          }
        ],
        "floor": true,
        "reserveNote": "The April 2026 papers (the only new-format year) are served only as full timed papers (owner plan 2026-12-06); reservedYears pins the April 2026 UPS paper (not the same year's old-format papers), so a newer paper does not release it into practice. floor: questions rated easy, or that play easy (toughness 1), stay out of topic, daily and past-paper practice (owner rule 2026-11-20); full papers show the paper as printed. linkReserved \"landing\": a question link (?q=) shows a reserved-year question only when the landing list names it (the ad showcase exception, coordinator 2026-12-06); it still counts in the full papers.",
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
          "en": "Every MSCE scholarship paper since 2017 has 75 questions per paper, 2 marks each, no negative marking.",
          "mr": "२०१७ पासून परीक्षा परिषदेच्या प्रत्येक शिष्यवृत्ती प्रश्नपत्रिकेत प्रत्येक पेपरला ७५ प्रश्न, प्रत्येकी २ गुण, वजा गुण नाहीत."
        },
        {
          "en": "Old Class 8 papers (2017-2026) include up to 20% questions with two correct options; both must be marked to earn the marks.",
          "mr": "इ. ८ वी च्या जुन्या प्रश्नपत्रिकांमध्ये (२०१७-२०२६) सुमारे २०% पर्यंत प्रश्नांना दोन बरोबर पर्याय आहेत; गुण मिळवण्यासाठी दोन्ही पर्याय नोंदवावे लागतात."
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
            "mr": "पेपर १"
          }
        },
        {
          "key": "p2",
          "color": "s2",
          "label": {
            "en": "Paper 2",
            "mr": "पेपर २"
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
      "stage": {
        "en": "scholarship exam",
        "mr": "शिष्यवृत्ती परीक्षेची"
      },
      "nextStage": {
        "en": "the merit list",
        "mr": "गुणवत्ता यादी"
      }
    },
    "landing": {
      "_about": "The signed-out exam page (core/landing.js), written by tools/landing-five.js from landingFrom: five real past-paper questions from the paper, hardest first (landingFrom.include first), then spares. paper: the pyq.papers id whose minutes and marking score them. cutoffs: none (MSCE publishes cut-offs per scholarship type and district or taluka, not one figure).",
      "body": "MSCE",
      "hook": {
        "en": "Scholarship Exam Class 7: how many of these 5 can your child get?",
        "mr": "शिष्यवृत्ती परीक्षा इ. ७: यातील किती प्रश्न तुमचे मूल सोडवू शकेल?"
      },
      "stage": {
        "en": "scholarship exam",
        "mr": "शिष्यवृत्ती परीक्षेची"
      },
      "nextStage": {
        "en": "the merit list",
        "mr": "गुणवत्ता यादी"
      },
      "paper": "Paper 1",
      "five": [
        "msse-math:2y89vyt63y",
        "msse-math:5tw3rhkqh2",
        "msse-math:6b8iw9y22q",
        "msse-math:bqnsh3ft88",
        "msse-math:fvc4wzzu3c"
      ],
      "spare": [
        "msse-math:li13sk36d5",
        "msse-math:pd9fxqtwh0",
        "msse-math:yi43iuiw64",
        "msse-math:07a9hgy34h",
        "msse-math:0hpwoyj0oh",
        "msse-math:1tc7o47n4h",
        "msse-math:1x3fgbzibw",
        "msse-math:6cupnkixk2",
        "msse-math:8jjonhn124",
        "msse-math:9628kptr47"
      ],
      "cutoffs": []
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
  const MANIFEST = {
    "format": 1,
    "pack": "msse-7",
    "dataFormat": 4,
    "release": 1,
    "dir": "content-dist/",
    "version": "097676151cd7",
    "generator": "tools/build-content.js",
    "asOf": "2026-12-07",
    "banks": {
      "msse-en": {
        "idPrefix": "msse-en:",
        "ids": {
          "file": "msse-en/ids.75c6efd5c335.json",
          "bytes": 1974,
          "sha256": "75c6efd5c335eece51efbb749d47175d7b59e32fe7cf694d8047b474d6ebc0ed"
        }
      },
      "msse-intel": {
        "idPrefix": "msse-intel:",
        "ids": {
          "file": "msse-intel/ids.4ee6137df762.json",
          "bytes": 1991,
          "sha256": "4ee6137df76276a1a62457b765ccb725dbb232e7663888d4c41a4e21ebaddbd6"
        }
      },
      "msse-math": {
        "idPrefix": "msse-math:",
        "ids": {
          "file": "msse-math/ids.c2ddd79e57e3.json",
          "bytes": 1769,
          "sha256": "c2ddd79e57e3d98019a78dde2289c3abed32b415e6578833bf4ee4aa92e23c02"
        }
      },
      "msse-mr": {
        "idPrefix": "msse-mr:",
        "ids": {
          "file": "msse-mr/ids.4c8be8a0dd43.json",
          "bytes": 1607,
          "sha256": "4c8be8a0dd43e433ecc99ca25d24b6f0679ac204e94da12379fd6988a55cb7a4"
        }
      }
    },
    "chunks": [
      {
        "id": "msse-en.fl-vocabulary",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/fl-vocabulary.3239c0685b84.en.json",
        "topics": [
          "msse-en.fl-vocabulary.word-formation",
          "msse-en.fl-vocabulary.homophones",
          "msse-en.fl-vocabulary.antonyms-synonyms",
          "msse-en.fl-vocabulary.compound-words",
          "msse-en.fl-vocabulary.one-word",
          "msse-en.fl-vocabulary.young-ones",
          "msse-en.fl-vocabulary.professions",
          "msse-en.fl-vocabulary.jumbled-spellings",
          "msse-en.fl-vocabulary.word-puzzles",
          "msse-en.fl-vocabulary.alphabetical-order",
          "msse-en.fl-vocabulary.sound-words",
          "msse-en.fl-vocabulary.singular-plural",
          "msse-en.fl-vocabulary.short-from-long",
          "msse-en.fl-vocabulary.spelling",
          "msse-en.fl-vocabulary.synonyms-antonyms",
          "msse-en.fl-vocabulary.homonyms",
          "msse-en.fl-vocabulary.word-building",
          "msse-en.fl-vocabulary.phrasal-verbs",
          "msse-en.fl-vocabulary.contextual-meaning",
          "msse-en.fl-vocabulary.clue-words",
          "msse-en.fl-vocabulary.abbreviations"
        ],
        "count": 10,
        "bytes": 6223,
        "sha256": "3239c0685b84aa74bde64ead6e9423d24f9decc2a0c48ae7b78d6a8c0f8b3c84"
      },
      {
        "id": "msse-en.fl-grammar",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/fl-grammar.390577095cef.en.json",
        "topics": [
          "msse-en.fl-grammar.nouns",
          "msse-en.fl-grammar.pronouns",
          "msse-en.fl-grammar.adjectives",
          "msse-en.fl-grammar.verbs",
          "msse-en.fl-grammar.adverbs",
          "msse-en.fl-grammar.prepositions",
          "msse-en.fl-grammar.conjunctions",
          "msse-en.fl-grammar.articles",
          "msse-en.fl-grammar.subject-predicate",
          "msse-en.fl-grammar.voice",
          "msse-en.fl-grammar.speech",
          "msse-en.fl-grammar.degrees",
          "msse-en.fl-grammar.transformation",
          "msse-en.fl-grammar.correlative-conjunctions",
          "msse-en.fl-grammar.compound-conjunctions",
          "msse-en.fl-grammar.wh-questions"
        ],
        "count": 9,
        "bytes": 5801,
        "sha256": "390577095cefd35e600801d3305ba45bb77fc70195ce119d879cb97f949817f9"
      },
      {
        "id": "msse-en.fl-language-study",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/fl-language-study.293162f5c385.en.json",
        "topics": [
          "msse-en.fl-language-study.punctuation",
          "msse-en.fl-language-study.contractions",
          "msse-en.fl-language-study.idioms-phrases",
          "msse-en.fl-language-study.proverbs",
          "msse-en.fl-language-study.instructions-signs",
          "msse-en.fl-language-study.story-elements",
          "msse-en.fl-language-study.tenses",
          "msse-en.fl-language-study.sentence-making",
          "msse-en.fl-language-study.parts-of-speech-tenses",
          "msse-en.fl-language-study.modals",
          "msse-en.fl-language-study.clauses",
          "msse-en.fl-language-study.sentence-types",
          "msse-en.fl-language-study.sentence-kinds",
          "msse-en.fl-language-study.figures-of-speech"
        ],
        "count": 7,
        "bytes": 4978,
        "sha256": "293162f5c38574e8fe39b4f2735720a0e3b08ec0c75e9c951cb415dc785cc235"
      },
      {
        "id": "msse-en.fl-creative-writing",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/fl-creative-writing.b3e1189dff21.en.json",
        "topics": [
          "msse-en.fl-creative-writing.titles-captions",
          "msse-en.fl-creative-writing.paragraph-story",
          "msse-en.fl-creative-writing.autobiography",
          "msse-en.fl-creative-writing.letters",
          "msse-en.fl-creative-writing.responding",
          "msse-en.fl-creative-writing.news-ads",
          "msse-en.fl-creative-writing.digital",
          "msse-en.fl-creative-writing.slogans",
          "msse-en.fl-creative-writing.dialogue",
          "msse-en.fl-creative-writing.letter",
          "msse-en.fl-creative-writing.diary-play-story",
          "msse-en.fl-creative-writing.report",
          "msse-en.fl-creative-writing.write-up"
        ],
        "count": 3,
        "bytes": 2676,
        "sha256": "b3e1189dff218f76ba0dc8e369054b16ac7c1194d933f85670ad3591d0e3a217"
      },
      {
        "id": "msse-en.fl-reading",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/fl-reading.9e5363702b46.en.json",
        "topics": [
          "msse-en.fl-reading.passages",
          "msse-en.fl-reading.leaflet",
          "msse-en.fl-reading.skit-conversation",
          "msse-en.fl-reading.poem",
          "msse-en.fl-reading.quotations-extracts",
          "msse-en.fl-reading.prose",
          "msse-en.fl-reading.news",
          "msse-en.fl-reading.dialogues",
          "msse-en.fl-reading.notices",
          "msse-en.fl-reading.write-up",
          "msse-en.fl-reading.compering"
        ],
        "count": 14,
        "bytes": 11251,
        "sha256": "9e5363702b4685534acbcb314a3c8c2f390d9dd68c47724ee014729b798a72d4"
      },
      {
        "id": "msse-en.fl-misc",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/fl-misc.f9edeec52b41.en.json",
        "topics": [
          "msse-en.fl-misc.numbers",
          "msse-en.fl-misc.non-english-words",
          "msse-en.fl-misc.maps",
          "msse-en.fl-misc.charts",
          "msse-en.fl-misc.stock-expressions",
          "msse-en.fl-misc.loan-words"
        ],
        "count": 3,
        "bytes": 1873,
        "sha256": "f9edeec52b41611662f90d4d0da79db0f7642fbf9f57808c9e198f025d4dc5b6"
      },
      {
        "id": "msse-en.tl-vocabulary",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/tl-vocabulary.e4eb205a91e7.en.json",
        "topics": [
          "msse-en.tl-vocabulary.picture-words",
          "msse-en.tl-vocabulary.rhyming",
          "msse-en.tl-vocabulary.opposites",
          "msse-en.tl-vocabulary.word-register",
          "msse-en.tl-vocabulary.small-words",
          "msse-en.tl-vocabulary.contractions",
          "msse-en.tl-vocabulary.dictionary-skills",
          "msse-en.tl-vocabulary.body-plants-animals",
          "msse-en.tl-vocabulary.animals-homes-sounds",
          "msse-en.tl-vocabulary.comparisons",
          "msse-en.tl-vocabulary.names",
          "msse-en.tl-vocabulary.clue-words",
          "msse-en.tl-vocabulary.singular-plural-opposites",
          "msse-en.tl-vocabulary.word-formation",
          "msse-en.tl-vocabulary.phrases",
          "msse-en.tl-vocabulary.one-word",
          "msse-en.tl-vocabulary.figures-of-speech",
          "msse-en.tl-vocabulary.homophones"
        ],
        "count": 12,
        "bytes": 8255,
        "sha256": "e4eb205a91e75e4473d5b2d0836e0f73d0c0f4ebad59728c85bc42a401548d0b"
      },
      {
        "id": "msse-en.tl-grammar",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/tl-grammar.820140869b28.en.json",
        "topics": [
          "msse-en.tl-grammar.nouns",
          "msse-en.tl-grammar.pronouns",
          "msse-en.tl-grammar.adverbs",
          "msse-en.tl-grammar.prepositions",
          "msse-en.tl-grammar.articles",
          "msse-en.tl-grammar.simple-tenses",
          "msse-en.tl-grammar.singular-plural",
          "msse-en.tl-grammar.punctuation",
          "msse-en.tl-grammar.speech",
          "msse-en.tl-grammar.degrees"
        ],
        "count": 7,
        "bytes": 4806,
        "sha256": "820140869b28654f16dadc8509021ba2a0402ba01a3bbaf0fa23d160a3b001a7"
      },
      {
        "id": "msse-en.tl-reading",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/tl-reading.d360f374b8b8.en.json",
        "topics": [
          "msse-en.tl-reading.prose"
        ],
        "count": 7,
        "bytes": 5977,
        "sha256": "d360f374b8b858d4479bb0977bc49b745f87a195b5168164bbd8b1d2aee30fc9"
      },
      {
        "id": "msse-en.tl-word-puzzles",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/tl-word-puzzles.4a6c5ad9ed1a.en.json",
        "topics": [
          "msse-en.tl-word-puzzles.crosswords-riddles",
          "msse-en.tl-word-puzzles.grid"
        ],
        "count": 2,
        "bytes": 1546,
        "sha256": "4a6c5ad9ed1a15c6e9e9a99ba9326c052eabff5fddcc59b4a13a3f5cc505ba4c"
      },
      {
        "id": "msse-en.tl-language-study",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/tl-language-study.504e1365cab0.en.json",
        "topics": [
          "msse-en.tl-language-study.sentence-formation",
          "msse-en.tl-language-study.sentence-types",
          "msse-en.tl-language-study.parts-of-speech",
          "msse-en.tl-language-study.modals",
          "msse-en.tl-language-study.tenses"
        ],
        "count": 6,
        "bytes": 4096,
        "sha256": "504e1365cab043f3f78997bcc48d6bf33f545e70fa1f9a7c7f4fe417e6ab1914"
      },
      {
        "id": "msse-en.tl-creative-writing",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/tl-creative-writing.ed02f903acaf.en.json",
        "topics": [
          "msse-en.tl-creative-writing.short-note",
          "msse-en.tl-creative-writing.dialogue",
          "msse-en.tl-creative-writing.slogans",
          "msse-en.tl-creative-writing.advertisements",
          "msse-en.tl-creative-writing.news",
          "msse-en.tl-creative-writing.email",
          "msse-en.tl-creative-writing.websites",
          "msse-en.tl-creative-writing.stock-expressions"
        ],
        "count": 4,
        "bytes": 3101,
        "sha256": "ed02f903acaf5404458471f19b817a98129fa2f3c83996bc8272e0ba6c1085f4"
      },
      {
        "id": "msse-en.tl-misc",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/tl-misc.8803597c1922.en.json",
        "topics": [
          "msse-en.tl-misc.games",
          "msse-en.tl-misc.clock"
        ],
        "count": 1,
        "bytes": 776,
        "sha256": "8803597c1922ddac4b758bc6b96eacdc2fc7e1ff1ab384cfa2c7cc94049003c4"
      },
      {
        "id": "msse-intel.comprehension",
        "bank": "msse-intel",
        "idPrefix": "msse-intel:",
        "file": "msse-intel/comprehension.10ab84a85904.en.json",
        "topics": [
          "msse-intel.comprehension.instructions",
          "msse-intel.comprehension.number-sequence",
          "msse-intel.comprehension.alphabet"
        ],
        "count": 11,
        "bytes": 9909,
        "sha256": "10ab84a8590428f91a30bdafe74f9174808ae45f89cb3c1ff0338e5b921d4036",
        "langs": {
          "mr": {
            "file": "msse-intel/comprehension.cfafaec35948.mr.json",
            "count": 5,
            "bytes": 5540,
            "sha256": "cfafaec359485d520105d6301e52ac9e62db897f541a5b42f53f3c7d0af2666c"
          }
        }
      },
      {
        "id": "msse-intel.classification",
        "bank": "msse-intel",
        "idPrefix": "msse-intel:",
        "file": "msse-intel/classification.46998825c5de.en.json",
        "topics": [
          "msse-intel.classification.words",
          "msse-intel.classification.figures",
          "msse-intel.classification.numbers",
          "msse-intel.classification.alphabet"
        ],
        "count": 11,
        "bytes": 7516,
        "sha256": "46998825c5ded41943e72fde828d7ad79deb69ef4cd3b288f513dca72cea85c0",
        "langs": {
          "mr": {
            "file": "msse-intel/classification.8f8680fd158d.mr.json",
            "count": 9,
            "bytes": 6970,
            "sha256": "8f8680fd158d431296262389ef06cc7c3d45cc43946904a1bd84c507c9e53a55"
          }
        }
      },
      {
        "id": "msse-intel.analogy",
        "bank": "msse-intel",
        "idPrefix": "msse-intel:",
        "file": "msse-intel/analogy.f44a9a8c622f.en.json",
        "topics": [
          "msse-intel.analogy.words",
          "msse-intel.analogy.figures",
          "msse-intel.analogy.numbers",
          "msse-intel.analogy.alphabet"
        ],
        "count": 11,
        "bytes": 10856,
        "sha256": "f44a9a8c622f99df97ac9a8253d39eacb5190e2403c3891abe848b6853b699ca",
        "langs": {
          "mr": {
            "file": "msse-intel/analogy.7fcae6c55e8c.mr.json",
            "count": 9,
            "bytes": 10854,
            "sha256": "7fcae6c55e8c5dc443eef42e1be1a7d1636bac9d5f4a058882796284dad1fca4"
          }
        }
      },
      {
        "id": "msse-intel.series",
        "bank": "msse-intel",
        "idPrefix": "msse-intel:",
        "file": "msse-intel/series.e7c143cb2534.en.json",
        "topics": [
          "msse-intel.series.numbers",
          "msse-intel.series.figures",
          "msse-intel.series.symbols",
          "msse-intel.series.wrong-term",
          "msse-intel.series.alphabet"
        ],
        "count": 10,
        "bytes": 8386,
        "sha256": "e7c143cb25341b907e886f4674e0a4528149d8797b26c40d141823d300cb2c5b",
        "langs": {
          "mr": {
            "file": "msse-intel/series.5ccb97c06821.mr.json",
            "count": 10,
            "bytes": 8959,
            "sha256": "5ccb97c0682128621c831839fbcdb09a96bb2a11b5b630f25e4b81c99efc4948"
          }
        }
      },
      {
        "id": "msse-intel.like-terms",
        "bank": "msse-intel",
        "idPrefix": "msse-intel:",
        "file": "msse-intel/like-terms.5f4a2df7a1fd.en.json",
        "topics": [
          "msse-intel.like-terms.words",
          "msse-intel.like-terms.figures",
          "msse-intel.like-terms.numbers",
          "msse-intel.like-terms.alphabet"
        ],
        "count": 8,
        "bytes": 5905,
        "sha256": "5f4a2df7a1fd6e5d17b199a1ace5a8d5d6a3e937831994a60f02f470f6909ec7",
        "langs": {
          "mr": {
            "file": "msse-intel/like-terms.c72b55ed3ccf.mr.json",
            "count": 6,
            "bytes": 5991,
            "sha256": "c72b55ed3ccffe7f1dfc3ee52a94ad516066fc45dc936becbb4afe5ed42a4ece"
          }
        }
      },
      {
        "id": "msse-intel.water-image",
        "bank": "msse-intel",
        "idPrefix": "msse-intel:",
        "file": "msse-intel/water-image.c35cdf6152e3.en.json",
        "topics": [
          "msse-intel.water-image.figures",
          "msse-intel.water-image.numbers",
          "msse-intel.water-image.letters"
        ],
        "count": 4,
        "bytes": 4015,
        "sha256": "c35cdf6152e3da3103837eb2b62fdb0c985b24b3029f4bc57c6e35a128c558b7",
        "langs": {
          "mr": {
            "file": "msse-intel/water-image.40c53a99fac4.mr.json",
            "count": 4,
            "bytes": 3118,
            "sha256": "40c53a99fac45f93b1bbbfc4eff3111345a7bc35f0b415d5aba79db930a7af81"
          }
        }
      },
      {
        "id": "msse-intel.mirror-image",
        "bank": "msse-intel",
        "idPrefix": "msse-intel:",
        "file": "msse-intel/mirror-image.fc8cbdf94870.en.json",
        "topics": [
          "msse-intel.mirror-image.figures",
          "msse-intel.mirror-image.numbers",
          "msse-intel.mirror-image.letters"
        ],
        "count": 4,
        "bytes": 4403,
        "sha256": "fc8cbdf948705b52dc1fac634423e4b2a01cf8d13a7ba2b62a91e760d4fac614",
        "langs": {
          "mr": {
            "file": "msse-intel/mirror-image.b47698610c81.mr.json",
            "count": 4,
            "bytes": 4145,
            "sha256": "b47698610c81b04433f69060dee7ce198935d9a3dfff53dce879a8363a3284cd"
          }
        }
      },
      {
        "id": "msse-intel.logic",
        "bank": "msse-intel",
        "idPrefix": "msse-intel:",
        "file": "msse-intel/logic.781f0d516e50.en.json",
        "topics": [
          "msse-intel.logic.verbal",
          "msse-intel.logic.counting-figures"
        ],
        "count": 10,
        "bytes": 8137,
        "sha256": "781f0d516e5061d92cfeece4bf234dbecd8856a481f3b5b2ad6a6a23a6aee461",
        "langs": {
          "mr": {
            "file": "msse-intel/logic.55a20945283d.mr.json",
            "count": 8,
            "bytes": 8437,
            "sha256": "55a20945283df4e098c248266c14da78fc17327370d92b34d5b13059cb08e62e"
          }
        }
      },
      {
        "id": "msse-intel.puzzles",
        "bank": "msse-intel",
        "idPrefix": "msse-intel:",
        "file": "msse-intel/puzzles.1a5023eccd2b.en.json",
        "topics": [
          "msse-intel.puzzles.queue-position",
          "msse-intel.puzzles.directions",
          "msse-intel.puzzles.calendar",
          "msse-intel.puzzles.venn",
          "msse-intel.puzzles.numbers-in-figures",
          "msse-intel.puzzles.math-puzzles",
          "msse-intel.puzzles.number-rule"
        ],
        "count": 20,
        "bytes": 17265,
        "sha256": "1a5023eccd2ba13e64370c8c31d9590e2961added3cb7c060c73c73c9ea77bbe",
        "langs": {
          "mr": {
            "file": "msse-intel/puzzles.db9bd1cebf4f.mr.json",
            "count": 18,
            "bytes": 20427,
            "sha256": "db9bd1cebf4f43c5bad239e3ef62d2d31fab6d4129a0bb0583d797fa3628d378"
          }
        }
      },
      {
        "id": "msse-intel.coding",
        "bank": "msse-intel",
        "idPrefix": "msse-intel:",
        "file": "msse-intel/coding.3a41fe22fb4b.en.json",
        "topics": [
          "msse-intel.coding.symbols-numbers-words",
          "msse-intel.coding.figures",
          "msse-intel.coding.numbers",
          "msse-intel.coding.letters"
        ],
        "count": 11,
        "bytes": 11690,
        "sha256": "3a41fe22fb4b270cc800445d21e42bc703bc334549c6e37a142bf676135967d4",
        "langs": {
          "mr": {
            "file": "msse-intel/coding.aa536f68d768.mr.json",
            "count": 3,
            "bytes": 2909,
            "sha256": "aa536f68d768945248cf9f2845bde2e62691f75c2fbb6f56dd471b404f2aa200"
          }
        }
      },
      {
        "id": "msse-intel.rhythm",
        "bank": "msse-intel",
        "idPrefix": "msse-intel:",
        "file": "msse-intel/rhythm.48dfef725396.en.json",
        "topics": [
          "msse-intel.rhythm.numbers",
          "msse-intel.rhythm.letters",
          "msse-intel.rhythm.signs"
        ],
        "count": 2,
        "bytes": 1942,
        "sha256": "48dfef725396784b97998c4c3c2e6408f5ccbdc9c5ba16ce8bc96ab97dee157d",
        "langs": {
          "mr": {
            "file": "msse-intel/rhythm.27c1415558f0.mr.json",
            "count": 2,
            "bytes": 2208,
            "sha256": "27c1415558f0947baa3d5cf7bf96d91599fe1ab2ae9550b4b920d5cc4348d275"
          }
        }
      },
      {
        "id": "msse-intel.pyramids",
        "bank": "msse-intel",
        "idPrefix": "msse-intel:",
        "file": "msse-intel/pyramids.9b84281d71fd.en.json",
        "topics": [
          "msse-intel.pyramids.numbers",
          "msse-intel.pyramids.letters",
          "msse-intel.pyramids.signs"
        ],
        "count": 2,
        "bytes": 2770,
        "sha256": "9b84281d71fd6b642a5044548eecc73cc08da55a0f5f0d84fdd8bf6577736920",
        "langs": {
          "mr": {
            "file": "msse-intel/pyramids.628f28ef3194.mr.json",
            "count": 2,
            "bytes": 2311,
            "sha256": "628f28ef319483ece928070dadf0819d8dd3f931f5fe532035ff82f4ca5404cf"
          }
        }
      },
      {
        "id": "msse-intel.figure-analysis",
        "bank": "msse-intel",
        "idPrefix": "msse-intel:",
        "file": "msse-intel/figure-analysis.69a562071e8a.en.json",
        "topics": [
          "msse-intel.figure-analysis.complete-figure",
          "msse-intel.figure-analysis.identical-figure",
          "msse-intel.figure-analysis.paper-folding",
          "msse-intel.figure-analysis.hidden-figure"
        ],
        "count": 5,
        "bytes": 6049,
        "sha256": "69a562071e8af0c28f9ca2f40221c22e82ff3eb64651e72dc180552fb194b33f",
        "langs": {
          "mr": {
            "file": "msse-intel/figure-analysis.7436d9b1d0cd.mr.json",
            "count": 5,
            "bytes": 6437,
            "sha256": "7436d9b1d0cdcca8af643cb3a794cccbb7b94996e810011949da44c7d052da2a"
          }
        }
      },
      {
        "id": "msse-math.numbers",
        "bank": "msse-math",
        "idPrefix": "msse-math:",
        "file": "msse-math/numbers.a32e0b3f97a4.en.json",
        "topics": [
          "msse-math.numbers.international-numerals",
          "msse-math.numbers.five-digit",
          "msse-math.numbers.place-value",
          "msse-math.numbers.greatest-smallest",
          "msse-math.numbers.ordering",
          "msse-math.numbers.one-to-hundred",
          "msse-math.numbers.even-odd",
          "msse-math.numbers.prime-composite",
          "msse-math.numbers.number-types",
          "msse-math.numbers.number-systems",
          "msse-math.numbers.rational-operations",
          "msse-math.numbers.number-line"
        ],
        "count": 13,
        "bytes": 9638,
        "sha256": "a32e0b3f97a464f60a146663101e80f3d95f1250efea044a103fe5c3a24afdbc",
        "langs": {
          "mr": {
            "file": "msse-math/numbers.9749d6b4e827.mr.json",
            "count": 11,
            "bytes": 8884,
            "sha256": "9749d6b4e82794a7daa214ddd396d4d0ae4d8f4ae2b25ae9ba84e3c942b6fcad"
          }
        }
      },
      {
        "id": "msse-math.operations",
        "bank": "msse-math",
        "idPrefix": "msse-math:",
        "file": "msse-math/operations.d3671126a88f.en.json",
        "topics": [
          "msse-math.operations.addition",
          "msse-math.operations.subtraction",
          "msse-math.operations.multiplication",
          "msse-math.operations.division",
          "msse-math.operations.divisibility",
          "msse-math.operations.squares-cubes",
          "msse-math.operations.hcf-lcm",
          "msse-math.operations.fractions-decimals",
          "msse-math.operations.indices",
          "msse-math.operations.ratio-proportion",
          "msse-math.operations.variation",
          "msse-math.operations.time-work-speed",
          "msse-math.operations.average"
        ],
        "count": 18,
        "bytes": 10515,
        "sha256": "d3671126a88f02c24225a5bd1b0b7c978c733317ef84ea6fc9e30a1bd1a5de86",
        "langs": {
          "mr": {
            "file": "msse-math/operations.d25130f4ff80.mr.json",
            "count": 18,
            "bytes": 12674,
            "sha256": "d25130f4ff8083eba9b69880452228e29fb9042923f47a24c94bf93974a05d7a"
          }
        }
      },
      {
        "id": "msse-math.measurement",
        "bank": "msse-math",
        "idPrefix": "msse-math:",
        "file": "msse-math/measurement.6ebdfc78ccd3.en.json",
        "topics": [
          "msse-math.measurement.metric-units",
          "msse-math.measurement.time",
          "msse-math.measurement.calendar",
          "msse-math.measurement.paper-measure",
          "msse-math.measurement.money",
          "msse-math.measurement.units",
          "msse-math.measurement.perimeter",
          "msse-math.measurement.area",
          "msse-math.measurement.surface-volume"
        ],
        "count": 18,
        "bytes": 11186,
        "sha256": "6ebdfc78ccd3856c8ce7c66186a6a295db3e51bd90d8849c794fd964d272e7d7",
        "langs": {
          "mr": {
            "file": "msse-math/measurement.e11d1afd3bcd.mr.json",
            "count": 18,
            "bytes": 15927,
            "sha256": "e11d1afd3bcd2121eebe1e57f78678fc40cba999c7f375497c237d384d4b0b12"
          }
        }
      },
      {
        "id": "msse-math.geometry",
        "bank": "msse-math",
        "idPrefix": "msse-math:",
        "file": "msse-math/geometry.53c98d50ecfc.en.json",
        "topics": [
          "msse-math.geometry.angles",
          "msse-math.geometry.symmetry",
          "msse-math.geometry.polygons",
          "msse-math.geometry.circle",
          "msse-math.geometry.perimeter",
          "msse-math.geometry.area",
          "msse-math.geometry.solids-nets",
          "msse-math.geometry.cone-cylinder-sphere",
          "msse-math.geometry.cube-cuboid",
          "msse-math.geometry.basic-concepts",
          "msse-math.geometry.parallel-lines",
          "msse-math.geometry.circle-arcs",
          "msse-math.geometry.triangle-properties",
          "msse-math.geometry.pythagoras",
          "msse-math.geometry.quadrilateral-properties"
        ],
        "count": 19,
        "bytes": 13734,
        "sha256": "53c98d50ecfc13f5515e5327072f90e14f415ab8bd2badf4a014ac4d19fabaac",
        "langs": {
          "mr": {
            "file": "msse-math/geometry.f114ec89e581.mr.json",
            "count": 19,
            "bytes": 15528,
            "sha256": "f114ec89e58135244df483e69266bdff4d8f29643525bd444cd59c21ba9873aa"
          }
        }
      },
      {
        "id": "msse-math.statistics",
        "bank": "msse-math",
        "idPrefix": "msse-math:",
        "file": "msse-math/statistics.a48c7deb0ce3.en.json",
        "topics": [
          "msse-math.statistics.mean-frequency",
          "msse-math.statistics.bar-graphs"
        ],
        "count": 4,
        "bytes": 2978,
        "sha256": "a48c7deb0ce349e04aeab230fea0935be0c399fc419ad6c30f98253893c10f5a",
        "langs": {
          "mr": {
            "file": "msse-math/statistics.228e1f7196d6.mr.json",
            "count": 4,
            "bytes": 3638,
            "sha256": "228e1f7196d67244910709465b6d57bb2b2885312e05cff4acfe3d3aba95adfb"
          }
        }
      },
      {
        "id": "msse-math.applied",
        "bank": "msse-math",
        "idPrefix": "msse-math:",
        "file": "msse-math/applied.9f8b912ffd14.en.json",
        "topics": [
          "msse-math.applied.percentage",
          "msse-math.applied.simple-interest",
          "msse-math.applied.profit-loss"
        ],
        "count": 7,
        "bytes": 4696,
        "sha256": "9f8b912ffd14cc039066e79769fbeca842a9aac97c7679c9e685ed75e96abb5c",
        "langs": {
          "mr": {
            "file": "msse-math/applied.1403d2e2c4f2.mr.json",
            "count": 6,
            "bytes": 4096,
            "sha256": "1403d2e2c4f2ca91c8c56228b22354420bf0c1575da448a39e09dba6317a89a2"
          }
        }
      },
      {
        "id": "msse-math.algebra",
        "bank": "msse-math",
        "idPrefix": "msse-math:",
        "file": "msse-math/algebra.8927bf27359b.en.json",
        "topics": [
          "msse-math.algebra.expressions",
          "msse-math.algebra.identities",
          "msse-math.algebra.linear-equations"
        ],
        "count": 8,
        "bytes": 4021,
        "sha256": "8927bf27359b0ea19ccffe2ab4faff8a17241dda07e2963a890a7f1665af4a79",
        "langs": {
          "mr": {
            "file": "msse-math/algebra.5014790da5ad.mr.json",
            "count": 8,
            "bytes": 3579,
            "sha256": "5014790da5ada09773d4750d9a291a7d6ba0cad939318ad89467b82d2a2e0f08"
          }
        }
      },
      {
        "id": "msse-mr.fl-comprehension",
        "bank": "msse-mr",
        "idPrefix": "msse-mr:",
        "file": "msse-mr/fl-comprehension.bdfee9b33157.en.json",
        "topics": [
          "msse-mr.fl-comprehension.passage",
          "msse-mr.fl-comprehension.poem",
          "msse-mr.fl-comprehension.dialogue",
          "msse-mr.fl-comprehension.coherent-paragraph",
          "msse-mr.fl-comprehension.advertisement"
        ],
        "count": 12,
        "bytes": 19025,
        "sha256": "bdfee9b3315723ca0d542ece6a83041f0f5d2de9603261278600fd749a36acf5"
      },
      {
        "id": "msse-mr.fl-vocabulary",
        "bank": "msse-mr",
        "idPrefix": "msse-mr:",
        "file": "msse-mr/fl-vocabulary.0250bce9915b.en.json",
        "topics": [
          "msse-mr.fl-vocabulary.synonyms",
          "msse-mr.fl-vocabulary.antonyms",
          "msse-mr.fl-vocabulary.collective-words",
          "msse-mr.fl-vocabulary.one-word",
          "msse-mr.fl-vocabulary.figurative-words",
          "msse-mr.fl-vocabulary.paired-words",
          "msse-mr.fl-vocabulary.crossword",
          "msse-mr.fl-vocabulary.multiple-meanings",
          "msse-mr.fl-vocabulary.word-building",
          "msse-mr.fl-vocabulary.young-home-sound",
          "msse-mr.fl-vocabulary.proverbs",
          "msse-mr.fl-vocabulary.idioms",
          "msse-mr.fl-vocabulary.correct-spelling",
          "msse-mr.fl-vocabulary.technical-terms"
        ],
        "count": 16,
        "bytes": 20343,
        "sha256": "0250bce9915b2ff6785e18cb855b59dd8ee6611241ae032e23d865ddc142a6d9"
      },
      {
        "id": "msse-mr.fl-grammar",
        "bank": "msse-mr",
        "idPrefix": "msse-mr:",
        "file": "msse-mr/fl-grammar.c8a9fe508b16.en.json",
        "topics": [
          "msse-mr.fl-grammar.alphabet",
          "msse-mr.fl-grammar.dictionary-order",
          "msse-mr.fl-grammar.parts-of-speech",
          "msse-mr.fl-grammar.gender",
          "msse-mr.fl-grammar.number",
          "msse-mr.fl-grammar.tense",
          "msse-mr.fl-grammar.punctuation",
          "msse-mr.fl-grammar.sentence-parts",
          "msse-mr.fl-grammar.correct-spelling",
          "msse-mr.fl-grammar.affixes",
          "msse-mr.fl-grammar.phonology",
          "msse-mr.fl-grammar.sandhi",
          "msse-mr.fl-grammar.cases",
          "msse-mr.fl-grammar.voice",
          "msse-mr.fl-grammar.sentence-types"
        ],
        "count": 20,
        "bytes": 22673,
        "sha256": "c8a9fe508b165833869d9e6f695e8e09f6489ade5f1dbd7f101e4afa8dab5cf6"
      },
      {
        "id": "msse-mr.fl-literature",
        "bank": "msse-mr",
        "idPrefix": "msse-mr:",
        "file": "msse-mr/fl-literature.6beed3ac0477.en.json",
        "topics": [
          "msse-mr.fl-literature.authors-poets",
          "msse-mr.fl-literature.sports",
          "msse-mr.fl-literature.days",
          "msse-mr.fl-literature.awards",
          "msse-mr.fl-literature.literature-awards"
        ],
        "count": 2,
        "bytes": 2299,
        "sha256": "6beed3ac04777290037aca5d4ec27cd0ac79b1c5f6a711cd7206973c0b3bed2d"
      },
      {
        "id": "msse-mr.tl-comprehension",
        "bank": "msse-mr",
        "idPrefix": "msse-mr:",
        "file": "msse-mr/tl-comprehension.bce7e031576d.en.json",
        "topics": [
          "msse-mr.tl-comprehension.passage",
          "msse-mr.tl-comprehension.poem",
          "msse-mr.tl-comprehension.dialogue",
          "msse-mr.tl-comprehension.coherent-paragraph"
        ],
        "count": 10,
        "bytes": 15962,
        "sha256": "bce7e031576d1e2a4defe0526b0823a5dd8ffa7b1b23c91bac88d3bcd7d875ec"
      },
      {
        "id": "msse-mr.tl-vocabulary",
        "bank": "msse-mr",
        "idPrefix": "msse-mr:",
        "file": "msse-mr/tl-vocabulary.6bbc85c46360.en.json",
        "topics": [
          "msse-mr.tl-vocabulary.synonyms",
          "msse-mr.tl-vocabulary.antonyms",
          "msse-mr.tl-vocabulary.one-word",
          "msse-mr.tl-vocabulary.sound-words",
          "msse-mr.tl-vocabulary.collective-words",
          "msse-mr.tl-vocabulary.home-words",
          "msse-mr.tl-vocabulary.idioms",
          "msse-mr.tl-vocabulary.proverbs",
          "msse-mr.tl-vocabulary.multiple-meanings",
          "msse-mr.tl-vocabulary.paired-words",
          "msse-mr.tl-vocabulary.word-building",
          "msse-mr.tl-vocabulary.correct-spelling"
        ],
        "count": 21,
        "bytes": 25340,
        "sha256": "6bbc85c46360c0c9875357d83329f587f7fd1f3431e18acf7c064a32f9810e24"
      },
      {
        "id": "msse-mr.tl-grammar",
        "bank": "msse-mr",
        "idPrefix": "msse-mr:",
        "file": "msse-mr/tl-grammar.65bf1280cc3b.en.json",
        "topics": [
          "msse-mr.tl-grammar.parts-of-speech",
          "msse-mr.tl-grammar.gender",
          "msse-mr.tl-grammar.number",
          "msse-mr.tl-grammar.punctuation",
          "msse-mr.tl-grammar.correct-spelling",
          "msse-mr.tl-grammar.phonology",
          "msse-mr.tl-grammar.tense"
        ],
        "count": 15,
        "bytes": 18915,
        "sha256": "65bf1280cc3b6b110cc6c68bbf21cf2aa885cd11f74008151381d88d6b65d447"
      },
      {
        "id": "msse-mr.tl-literature",
        "bank": "msse-mr",
        "idPrefix": "msse-mr:",
        "file": "msse-mr/tl-literature.b7cf47520440.en.json",
        "topics": [
          "msse-mr.tl-literature.authors-pen-names",
          "msse-mr.tl-literature.literary-gk"
        ],
        "count": 4,
        "bytes": 4578,
        "sha256": "b7cf4752044011e260346fd6151a5717f79572c3e2e67860eae04ca32bcf23c8"
      }
    ],
    "counts": {
      "msse-en.fl-creative-writing.digital": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-grammar.nouns": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-grammar.voice": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-grammar.wh-questions": {
        "medium": {
          "mcq-single": 2
        }
      },
      "msse-en.fl-language-study.clauses": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-language-study.figures-of-speech": {
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-language-study.sentence-kinds": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-misc.charts": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-misc.loan-words": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-reading.dialogues": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-reading.news": {
        "medium": {
          "mcq-single": 4
        }
      },
      "msse-en.fl-reading.notices": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-reading.write-up": {
        "medium": {
          "mcq-single": 3
        }
      },
      "msse-en.fl-vocabulary.abbreviations": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-vocabulary.contextual-meaning": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-vocabulary.synonyms-antonyms": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-vocabulary.word-building": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-creative-writing.advertisements": {
        "medium": {
          "mcq-single": 2
        }
      },
      "msse-en.tl-creative-writing.dialogue": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-creative-writing.slogans": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-grammar.degrees": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-grammar.punctuation": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-grammar.speech": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-language-study.modals": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-language-study.parts-of-speech": {
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-en.tl-language-study.sentence-formation": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-language-study.tenses": {
        "medium": {
          "mcq-single": 2
        }
      },
      "msse-en.tl-misc.clock": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-reading.prose": {
        "medium": {
          "mcq-single": 4
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-vocabulary.figures-of-speech": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-vocabulary.phrases": {
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-vocabulary.singular-plural-opposites": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-word-puzzles.crosswords-riddles": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-word-puzzles.grid": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.analogy.alphabet": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.analogy.figures": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.analogy.numbers": {
        "hard": {
          "mcq-single": 2
        }
      },
      "msse-intel.analogy.words": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.classification.alphabet": {
        "hard": {
          "mcq-single": 2
        }
      },
      "msse-intel.classification.figures": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.classification.numbers": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.classification.words": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-intel.coding.figures": {
        "hard": {
          "mcq-single": 2
        }
      },
      "msse-intel.coding.letters": {
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-intel.coding.numbers": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.comprehension.alphabet": {
        "hard": {
          "mcq-single": 3
        },
        "medium-hard": {
          "mcq-single": 3
        }
      },
      "msse-intel.figure-analysis.complete-figure": {
        "hard": {
          "mcq-single": 2
        }
      },
      "msse-intel.figure-analysis.hidden-figure": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.figure-analysis.identical-figure": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.figure-analysis.paper-folding": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.like-terms.figures": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.like-terms.numbers": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.like-terms.words": {
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.logic.counting-figures": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.logic.verbal": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.mirror-image.figures": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.mirror-image.numbers": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.puzzles.calendar": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.puzzles.directions": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.puzzles.math-puzzles": {
        "hard": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.puzzles.number-rule": {
        "hard": {
          "mcq-single": 2
        }
      },
      "msse-intel.puzzles.queue-position": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.puzzles.venn": {
        "hard": {
          "mcq-single": 2
        }
      },
      "msse-intel.pyramids.signs": {
        "hard": {
          "mcq-single": 2
        }
      },
      "msse-intel.rhythm.numbers": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.rhythm.signs": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.series.alphabet": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.series.figures": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.series.numbers": {
        "hard": {
          "mcq-single": 2
        }
      },
      "msse-intel.series.wrong-term": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.water-image.figures": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.water-image.letters": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.algebra.expressions": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-math.algebra.identities": {
        "medium": {
          "mcq-single": 3
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-math.algebra.linear-equations": {
        "medium": {
          "mcq-single": 2
        }
      },
      "msse-math.applied.percentage": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-math.applied.profit-loss": {
        "hard": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-math.applied.simple-interest": {
        "hard": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.geometry.basic-concepts": {
        "medium": {
          "mcq-single": 2
        }
      },
      "msse-math.geometry.circle-arcs": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-math.geometry.parallel-lines": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-math.geometry.pythagoras": {
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-math.geometry.quadrilateral-properties": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.geometry.solids-nets": {
        "medium": {
          "mcq-single": 2
        }
      },
      "msse-math.geometry.triangle-properties": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-math.measurement.area": {
        "hard": {
          "mcq-single": 2
        },
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-math.measurement.perimeter": {
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.measurement.surface-volume": {
        "hard": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.measurement.units": {
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.numbers.number-line": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.numbers.number-types": {
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-math.numbers.rational-operations": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.operations.divisibility": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.operations.fractions-decimals": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-math.operations.hcf-lcm": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.operations.indices": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.operations.ratio-proportion": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.operations.squares-cubes": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-math.operations.time-work-speed": {
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.statistics.bar-graphs": {
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.statistics.mean-frequency": {
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-mr.fl-comprehension.coherent-paragraph": {
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-mr.fl-comprehension.poem": {
        "hard": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-mr.fl-grammar.cases": {
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-grammar.gender": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-grammar.number": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-grammar.parts-of-speech": {
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-mr.fl-grammar.phonology": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-grammar.punctuation": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-grammar.sandhi": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-grammar.sentence-types": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-grammar.tense": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-grammar.voice": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-literature.authors-poets": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-vocabulary.correct-spelling": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-vocabulary.figurative-words": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-vocabulary.idioms": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-vocabulary.one-word": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-vocabulary.proverbs": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-vocabulary.synonyms": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-comprehension.passage": {
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-comprehension.poem": {
        "medium": {
          "mcq-single": 2
        }
      },
      "msse-mr.tl-grammar.gender": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-grammar.number": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-grammar.parts-of-speech": {
        "hard": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-grammar.phonology": {
        "hard": {
          "mcq-single": 2
        }
      },
      "msse-mr.tl-grammar.punctuation": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-grammar.tense": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-literature.authors-pen-names": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-literature.literary-gk": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-vocabulary.antonyms": {
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-mr.tl-vocabulary.correct-spelling": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-vocabulary.idioms": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-vocabulary.multiple-meanings": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-vocabulary.one-word": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-vocabulary.paired-words": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-vocabulary.proverbs": {
        "hard": {
          "mcq-single": 2
        }
      },
      "msse-mr.tl-vocabulary.synonyms": {
        "medium": {
          "mcq-single": 1
        }
      }
    },
    "total": 205,
    "practice": {
      "msse-en.fl-creative-writing.digital": "medium|MSCE UPS Class 7|2026|0|1",
      "msse-en.fl-grammar.nouns": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-en.fl-grammar.voice": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-en.fl-grammar.wh-questions": "medium|MSCE UPS Class 7|2026|0|2",
      "msse-en.fl-language-study.clauses": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-en.fl-language-study.figures-of-speech": "medium-hard|MSCE UPS Class 7|2026|0|1;medium|MSCE UPS Class 7|2026|1|1",
      "msse-en.fl-language-study.sentence-kinds": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-en.fl-misc.charts": "medium|MSCE UPS Class 7|2026|1|1",
      "msse-en.fl-misc.loan-words": "medium|MSCE UPS Class 7|2026|1|1",
      "msse-en.fl-reading.dialogues": "medium|MSCE UPS Class 7|2026|0|1",
      "msse-en.fl-reading.news": "medium|MSCE UPS Class 7|2026|1|4",
      "msse-en.fl-reading.notices": "medium|MSCE UPS Class 7|2026|0|1",
      "msse-en.fl-reading.write-up": "medium|MSCE UPS Class 7|2026|1|3",
      "msse-en.fl-vocabulary.abbreviations": "medium|MSCE UPS Class 7|2026|0|1",
      "msse-en.fl-vocabulary.contextual-meaning": "hard|MSCE UPS Class 7|2026|0|1;medium|MSCE UPS Class 7|2026|0|1",
      "msse-en.fl-vocabulary.synonyms-antonyms": "medium|MSCE UPS Class 7|2026|1|1",
      "msse-en.fl-vocabulary.word-building": "medium|MSCE UPS Class 7|2026|0|1",
      "msse-en.tl-creative-writing.advertisements": "medium|MSCE UPS Class 7|2026|1|2",
      "msse-en.tl-creative-writing.dialogue": "medium|MSCE UPS Class 7|2026|0|1",
      "msse-en.tl-creative-writing.slogans": "medium|MSCE UPS Class 7|2026|0|1",
      "msse-en.tl-grammar.degrees": "medium|MSCE UPS Class 7|2026|1|1",
      "msse-en.tl-grammar.punctuation": "medium|MSCE UPS Class 7|2026|0|1",
      "msse-en.tl-grammar.speech": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-en.tl-language-study.modals": "medium|MSCE UPS Class 7|2026|0|1",
      "msse-en.tl-language-study.parts-of-speech": "medium-hard|MSCE UPS Class 7|2026|0|2",
      "msse-en.tl-language-study.sentence-formation": "medium|MSCE UPS Class 7|2026|1|1",
      "msse-en.tl-language-study.tenses": "medium|MSCE UPS Class 7|2026|0|2",
      "msse-en.tl-misc.clock": "medium|MSCE UPS Class 7|2026|1|1",
      "msse-en.tl-reading.prose": "medium-hard|MSCE UPS Class 7|2026|0|1;medium|MSCE UPS Class 7|2026|0|1;medium|MSCE UPS Class 7|2026|1|3",
      "msse-en.tl-vocabulary.figures-of-speech": "medium|MSCE UPS Class 7|2026|0|1",
      "msse-en.tl-vocabulary.phrases": "medium-hard|MSCE UPS Class 7|2026|0|1;medium|MSCE UPS Class 7|2026|0|1",
      "msse-en.tl-vocabulary.singular-plural-opposites": "medium|MSCE UPS Class 7|2026|0|1",
      "msse-en.tl-word-puzzles.crosswords-riddles": "medium|MSCE UPS Class 7|2026|1|1",
      "msse-en.tl-word-puzzles.grid": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.analogy.alphabet": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.analogy.figures": "hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.analogy.numbers": "hard|MSCE UPS Class 7|2026|0|2",
      "msse-intel.analogy.words": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.classification.alphabet": "hard|MSCE UPS Class 7|2026|0|2",
      "msse-intel.classification.figures": "hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.classification.numbers": "hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.classification.words": "medium|MSCE UPS Class 7|2026|1|1",
      "msse-intel.coding.figures": "hard|MSCE UPS Class 7|2026|0|2",
      "msse-intel.coding.letters": "medium-hard|MSCE UPS Class 7|2026|0|2",
      "msse-intel.coding.numbers": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.comprehension.alphabet": "hard|MSCE UPS Class 7|2026|0|3;medium-hard|MSCE UPS Class 7|2026|0|3",
      "msse-intel.figure-analysis.complete-figure": "hard|MSCE UPS Class 7|2026|0|2",
      "msse-intel.figure-analysis.hidden-figure": "hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.figure-analysis.identical-figure": "hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.figure-analysis.paper-folding": "hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.like-terms.figures": "hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.like-terms.numbers": "hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.like-terms.words": "medium-hard|MSCE UPS Class 7|2026|0|1;medium|MSCE UPS Class 7|2026|1|1",
      "msse-intel.logic.counting-figures": "hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.logic.verbal": "hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.mirror-image.figures": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.mirror-image.numbers": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.puzzles.calendar": "hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.puzzles.directions": "hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.puzzles.math-puzzles": "hard|MSCE UPS Class 7|2026|0|2;medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.puzzles.number-rule": "hard|MSCE UPS Class 7|2026|0|2",
      "msse-intel.puzzles.queue-position": "hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.puzzles.venn": "hard|MSCE UPS Class 7|2026|0|2",
      "msse-intel.pyramids.signs": "hard|MSCE UPS Class 7|2026|0|2",
      "msse-intel.rhythm.numbers": "hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.rhythm.signs": "hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.series.alphabet": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.series.figures": "hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.series.numbers": "hard|MSCE UPS Class 7|2026|0|2",
      "msse-intel.series.wrong-term": "hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.water-image.figures": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.water-image.letters": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-math.algebra.expressions": "medium|MSCE UPS Class 7|2026|1|1",
      "msse-math.algebra.identities": "medium-hard|MSCE UPS Class 7|2026|0|2;medium|MSCE UPS Class 7|2026|0|2;medium|MSCE UPS Class 7|2026|1|1",
      "msse-math.algebra.linear-equations": "medium|MSCE UPS Class 7|2026|1|2",
      "msse-math.applied.percentage": "hard|MSCE UPS Class 7|2026|0|1;medium|MSCE UPS Class 7|2026|1|1",
      "msse-math.applied.profit-loss": "hard|MSCE UPS Class 7|2026|0|1;medium-hard|MSCE UPS Class 7|2026|0|2",
      "msse-math.applied.simple-interest": "hard|MSCE UPS Class 7|2026|0|1;medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-math.geometry.basic-concepts": "medium|MSCE UPS Class 7|2026|0|2",
      "msse-math.geometry.circle-arcs": "hard|MSCE UPS Class 7|2026|0|1",
      "msse-math.geometry.parallel-lines": "hard|MSCE UPS Class 7|2026|0|1",
      "msse-math.geometry.pythagoras": "medium-hard|MSCE UPS Class 7|2026|0|2",
      "msse-math.geometry.quadrilateral-properties": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-math.geometry.solids-nets": "medium|MSCE UPS Class 7|2026|1|2",
      "msse-math.geometry.triangle-properties": "medium|MSCE UPS Class 7|2026|0|1",
      "msse-math.measurement.area": "hard|MSCE UPS Class 7|2026|0|2;medium|MSCE UPS Class 7|2026|0|1",
      "msse-math.measurement.perimeter": "medium-hard|MSCE UPS Class 7|2026|0|1;medium|MSCE UPS Class 7|2026|0|1",
      "msse-math.measurement.surface-volume": "hard|MSCE UPS Class 7|2026|0|1;medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-math.measurement.units": "medium-hard|MSCE UPS Class 7|2026|0|1;medium|MSCE UPS Class 7|2026|1|1",
      "msse-math.numbers.number-line": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-math.numbers.number-types": "medium-hard|MSCE UPS Class 7|2026|0|2",
      "msse-math.numbers.rational-operations": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-math.operations.divisibility": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-math.operations.fractions-decimals": "medium|MSCE UPS Class 7|2026|0|1",
      "msse-math.operations.hcf-lcm": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-math.operations.indices": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-math.operations.ratio-proportion": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-math.operations.squares-cubes": "hard|MSCE UPS Class 7|2026|0|1",
      "msse-math.operations.time-work-speed": "medium-hard|MSCE UPS Class 7|2026|0|1;medium|MSCE UPS Class 7|2026|0|1",
      "msse-math.statistics.bar-graphs": "medium-hard|MSCE UPS Class 7|2026|0|1;medium|MSCE UPS Class 7|2026|0|1",
      "msse-math.statistics.mean-frequency": "medium-hard|MSCE UPS Class 7|2026|0|2",
      "msse-mr.fl-comprehension.coherent-paragraph": "medium-hard|MSCE UPS Class 7|2026|0|2;medium|MSCE UPS Class 7|2026|1|1",
      "msse-mr.fl-comprehension.poem": "hard|MSCE UPS Class 7|2026|0|1;medium-hard|MSCE UPS Class 7|2026|0|2",
      "msse-mr.fl-grammar.cases": "medium-hard|MSCE UPS Class 7|2026|0|1;medium|MSCE UPS Class 7|2026|0|1",
      "msse-mr.fl-grammar.gender": "medium|MSCE UPS Class 7|2026|0|1",
      "msse-mr.fl-grammar.number": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-mr.fl-grammar.parts-of-speech": "medium-hard|MSCE UPS Class 7|2026|0|2",
      "msse-mr.fl-grammar.phonology": "medium|MSCE UPS Class 7|2026|0|1",
      "msse-mr.fl-grammar.punctuation": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-mr.fl-grammar.sandhi": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-mr.fl-grammar.sentence-types": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-mr.fl-grammar.tense": "medium|MSCE UPS Class 7|2026|0|1",
      "msse-mr.fl-grammar.voice": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-mr.fl-literature.authors-poets": "medium|MSCE UPS Class 7|2026|0|1",
      "msse-mr.fl-vocabulary.correct-spelling": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-mr.fl-vocabulary.figurative-words": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-mr.fl-vocabulary.idioms": "medium|MSCE UPS Class 7|2026|0|1",
      "msse-mr.fl-vocabulary.one-word": "medium|MSCE UPS Class 7|2026|1|1",
      "msse-mr.fl-vocabulary.proverbs": "medium|MSCE UPS Class 7|2026|0|1",
      "msse-mr.fl-vocabulary.synonyms": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-mr.tl-comprehension.passage": "medium-hard|MSCE UPS Class 7|2026|0|1;medium|MSCE UPS Class 7|2026|1|1",
      "msse-mr.tl-comprehension.poem": "medium|MSCE UPS Class 7|2026|1|2",
      "msse-mr.tl-grammar.gender": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-mr.tl-grammar.number": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-mr.tl-grammar.parts-of-speech": "hard|MSCE UPS Class 7|2026|0|2;medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-mr.tl-grammar.phonology": "hard|MSCE UPS Class 7|2026|0|2",
      "msse-mr.tl-grammar.punctuation": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-mr.tl-grammar.tense": "medium|MSCE UPS Class 7|2026|1|1",
      "msse-mr.tl-literature.authors-pen-names": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-mr.tl-literature.literary-gk": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-mr.tl-vocabulary.antonyms": "medium-hard|MSCE UPS Class 7|2026|0|2",
      "msse-mr.tl-vocabulary.correct-spelling": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-mr.tl-vocabulary.idioms": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-mr.tl-vocabulary.multiple-meanings": "hard|MSCE UPS Class 7|2026|0|1",
      "msse-mr.tl-vocabulary.one-word": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-mr.tl-vocabulary.paired-words": "medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-mr.tl-vocabulary.proverbs": "hard|MSCE UPS Class 7|2026|0|2",
      "msse-mr.tl-vocabulary.synonyms": "medium|MSCE UPS Class 7|2026|0|1"
    },
    "pyq": {
      "papers": [
        {
          "exam": "MSCE UPS Class 7",
          "year": 2026,
          "paper": "Paper 1",
          "n": 49,
          "hm": 4
        },
        {
          "exam": "MSCE UPS Class 7",
          "year": 2026,
          "paper": "Paper 1",
          "n": 25,
          "dropped": 1,
          "shift": "english-medium"
        },
        {
          "exam": "MSCE UPS Class 7",
          "year": 2026,
          "paper": "Paper 1",
          "n": 26,
          "shift": "marathi-medium"
        },
        {
          "exam": "MSCE UPS Class 7",
          "year": 2026,
          "paper": "Paper 2",
          "n": 45,
          "hm": 3
        },
        {
          "exam": "MSCE UPS Class 7",
          "year": 2026,
          "paper": "Paper 2",
          "n": 30,
          "shift": "english-medium"
        },
        {
          "exam": "MSCE UPS Class 7",
          "year": 2026,
          "paper": "Paper 2",
          "n": 30,
          "hm": 1,
          "shift": "marathi-medium"
        }
      ],
      "chapters": {
        "msse-en.fl-creative-writing": 1,
        "msse-en.fl-grammar": 4,
        "msse-en.fl-language-study": 4,
        "msse-en.fl-misc": 2,
        "msse-en.fl-reading": 9,
        "msse-en.fl-vocabulary": 5,
        "msse-en.tl-creative-writing": 4,
        "msse-en.tl-grammar": 3,
        "msse-en.tl-language-study": 6,
        "msse-en.tl-misc": 1,
        "msse-en.tl-reading": 5,
        "msse-en.tl-vocabulary": 4,
        "msse-en.tl-word-puzzles": 2,
        "msse-intel.analogy": 5,
        "msse-intel.classification": 5,
        "msse-intel.coding": 5,
        "msse-intel.comprehension": 6,
        "msse-intel.figure-analysis": 5,
        "msse-intel.like-terms": 4,
        "msse-intel.logic": 2,
        "msse-intel.mirror-image": 2,
        "msse-intel.puzzles": 10,
        "msse-intel.pyramids": 2,
        "msse-intel.rhythm": 2,
        "msse-intel.series": 5,
        "msse-intel.water-image": 2,
        "msse-math.algebra": 8,
        "msse-math.applied": 7,
        "msse-math.geometry": 10,
        "msse-math.measurement": 9,
        "msse-math.numbers": 4,
        "msse-math.operations": 8,
        "msse-math.statistics": 4,
        "msse-mr.fl-comprehension": 6,
        "msse-mr.fl-grammar": 12,
        "msse-mr.fl-literature": 1,
        "msse-mr.fl-vocabulary": 6,
        "msse-mr.tl-comprehension": 4,
        "msse-mr.tl-grammar": 9,
        "msse-mr.tl-literature": 2,
        "msse-mr.tl-vocabulary": 10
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
