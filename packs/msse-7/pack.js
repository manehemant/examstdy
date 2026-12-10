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
      "category": "scholarship",
      "title": {
        "mr": "उच्च प्राथमिक शिष्यवृत्ती परीक्षा (इयत्ता ७)",
        "en": "Upper Primary Scholarship Examination (Class 7)"
      },
      "grade": {
        "mr": "इयत्ता ७",
        "en": "Class 7"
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
      "label": {
        "en": "{exam} {year}, {paper}, Q{n}",
        "mr": "{exam} {year}, {paper}, प्रश्न {n}"
      },
      "exams": [
        {
          "exam": "MSCE UPS Class 7",
          "short": {
            "en": "UPS 7",
            "mr": "उच्च प्राथमिक इ. ७ वी"
          },
          "optionLabels": "numeric"
        },
        {
          "exam": "MSCE PSS Class 8",
          "short": {
            "en": "PSS Class 8",
            "mr": "पूर्व माध्यमिक इ. ८ वी"
          },
          "optionLabels": "numeric",
          "note": "Old-format Pre-Secondary Scholarship Examination (Class 8) papers (same two-paper 75+75 structure, one class higher), live in this pack: the content manifest lists their papers, served in practice and as full timed papers (tests/msse-practice-test.js). No longer \"proposed\" (msse-polish-1, 2026-12-08); which years are listed is the content manifest's to say.",
          "reserveRecentYears": 0
        }
      ],
      "papers": [
        {
          "id": "Paper 1",
          "name": {
            "en": "Paper 1 (First language and Mathematics)",
            "mr": "पेपर १ (प्रथम भाषा व गणित)"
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
            "mr": "पेपर २ (तृतीय भाषा व बुद्धिमत्ता चाचणी)"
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
        "en": "Upper Primary Scholarship Examination (Class 7): how many of these 5 can your child get?",
        "mr": "उच्च प्राथमिक शिष्यवृत्ती परीक्षा (इयत्ता ७): यातील किती प्रश्न तुमचे मूल सोडवू शकेल?"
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
        "en": "Upper Primary Scholarship Examination (Class 7): how many of these 5 can your child get?",
        "mr": "उच्च प्राथमिक शिष्यवृत्ती परीक्षा (इयत्ता ७): यातील किती प्रश्न तुमचे मूल सोडवू शकेल?"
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
    "version": "3ce60d77d79c",
    "generator": "tools/build-content.js",
    "asOf": "2026-12-10",
    "banks": {
      "msse-en": {
        "idPrefix": "msse-en:",
        "ids": {
          "file": "msse-en/ids.b52938baf4eb.json",
          "bytes": 14198,
          "sha256": "b52938baf4eb21de61351b4ec587264d75b445b597f897951018f251eb08640f"
        }
      },
      "msse-intel": {
        "idPrefix": "msse-intel:",
        "ids": {
          "file": "msse-intel/ids.798b2b85c931.json",
          "bytes": 15503,
          "sha256": "798b2b85c931a63f969e02be8dfd0ced0ec050fdf47607a631c166e89ff0010f"
        }
      },
      "msse-math": {
        "idPrefix": "msse-math:",
        "ids": {
          "file": "msse-math/ids.4281cb46506a.json",
          "bytes": 14379,
          "sha256": "4281cb46506a033692960dbf52e37a6fdcf4b20583e713fccbcbc92119918fc8"
        }
      },
      "msse-mr": {
        "idPrefix": "msse-mr:",
        "ids": {
          "file": "msse-mr/ids.28eef8579299.json",
          "bytes": 13456,
          "sha256": "28eef8579299f20a6cf91f9d5c0fdc1ba40b1d7e863bda2e3eb6061e4c29b0e7"
        }
      }
    },
    "chunks": [
      {
        "id": "msse-en.fl-vocabulary",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/fl-vocabulary.eebca5211ac8.en.json",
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
        "count": 88,
        "bytes": 59064,
        "sha256": "eebca5211ac8bf38843037ca9bae2311511559474a85b5acbd50eaaa420f8d58"
      },
      {
        "id": "msse-en.fl-word-games",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/fl-word-games.6b24b8546021.en.json",
        "topics": [
          "msse-en.fl-word-games.puzzles",
          "msse-en.fl-word-games.word-register",
          "msse-en.fl-word-games.related-words",
          "msse-en.fl-word-games.words-pictures",
          "msse-en.fl-word-games.crosswords",
          "msse-en.fl-word-games.riddles",
          "msse-en.fl-word-games.word-ladders",
          "msse-en.fl-word-games.word-web",
          "msse-en.fl-word-games.grid"
        ],
        "count": 31,
        "bytes": 24020,
        "sha256": "6b24b85460214232a79cb3c576331a3c1f69c9af8d38c831d5282b01a5bb12dd"
      },
      {
        "id": "msse-en.fl-grammar",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/fl-grammar.b8af7288f341.en.json",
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
        "count": 105,
        "bytes": 72687,
        "sha256": "b8af7288f341d6ddaf0eb439a6ddd3bf6cc62d053814c007af5ff95356129438"
      },
      {
        "id": "msse-en.fl-language-study",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/fl-language-study.569efaddf8cf.en.json",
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
        "count": 66,
        "bytes": 48585,
        "sha256": "569efaddf8cfc38a227b7a23a50b7c339bfdb52eb13d4abd9691bf91538ca205"
      },
      {
        "id": "msse-en.fl-creative-writing",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/fl-creative-writing.6ebaa7f8b0ae.en.json",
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
        "count": 51,
        "bytes": 51407,
        "sha256": "6ebaa7f8b0aecd6e844b98fa75359a5be1f1e8bf603274adce47c278fb300107"
      },
      {
        "id": "msse-en.fl-reading",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/fl-reading.af7c46a0a4b2.en.json",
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
        "count": 166,
        "bytes": 155177,
        "sha256": "af7c46a0a4b2171ea74df482d7250a175c1e3f452af7d174bb388810ddf76866"
      },
      {
        "id": "msse-en.fl-misc",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/fl-misc.7d995bbc1ae2.en.json",
        "topics": [
          "msse-en.fl-misc.numbers",
          "msse-en.fl-misc.non-english-words",
          "msse-en.fl-misc.maps",
          "msse-en.fl-misc.charts",
          "msse-en.fl-misc.stock-expressions",
          "msse-en.fl-misc.loan-words"
        ],
        "count": 32,
        "bytes": 23605,
        "sha256": "7d995bbc1ae2aecee913fcba7685ca79242c6bc15fb0b8ce7349a4a01a317eef"
      },
      {
        "id": "msse-en.tl-vocabulary",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/tl-vocabulary.3d257d93ee79.en.json",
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
        "count": 110,
        "bytes": 76300,
        "sha256": "3d257d93ee79ad700ee0d9d74503ac786c99c0de649646d0f7fc94c1a866bc7f"
      },
      {
        "id": "msse-en.tl-grammar",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/tl-grammar.96f48ff3eda0.en.json",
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
        "count": 51,
        "bytes": 34455,
        "sha256": "96f48ff3eda0e050742c6e66d1f1a9e3330a04c9cb33961d436ec2b7afe7d613"
      },
      {
        "id": "msse-en.tl-reading",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/tl-reading.04c0270febc5.en.json",
        "topics": [
          "msse-en.tl-reading.prose"
        ],
        "count": 67,
        "bytes": 57342,
        "sha256": "04c0270febc528dfdbd111ccb33bd8d1cb79c5d761032804f8ab173db2673022"
      },
      {
        "id": "msse-en.tl-word-puzzles",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/tl-word-puzzles.9c4d176b983a.en.json",
        "topics": [
          "msse-en.tl-word-puzzles.crosswords-riddles",
          "msse-en.tl-word-puzzles.grid"
        ],
        "count": 19,
        "bytes": 15998,
        "sha256": "9c4d176b983a1b8bebd13d6117c29775a5e32dbed72fb0a7c76b888bf6dad16e"
      },
      {
        "id": "msse-en.tl-language-study",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/tl-language-study.cc707d553775.en.json",
        "topics": [
          "msse-en.tl-language-study.sentence-formation",
          "msse-en.tl-language-study.sentence-types",
          "msse-en.tl-language-study.parts-of-speech",
          "msse-en.tl-language-study.modals",
          "msse-en.tl-language-study.tenses"
        ],
        "count": 56,
        "bytes": 40063,
        "sha256": "cc707d5537759d86ed3799d04b12cf62637dd3c668625fe0d64d749568898d39"
      },
      {
        "id": "msse-en.tl-creative-writing",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/tl-creative-writing.093038194a32.en.json",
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
        "count": 39,
        "bytes": 33368,
        "sha256": "093038194a3242bffb5ca12fd33199fcff4104309e430b7e5b98ac53beb30d7b"
      },
      {
        "id": "msse-en.tl-misc",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/tl-misc.e308c34c09af.en.json",
        "topics": [
          "msse-en.tl-misc.games",
          "msse-en.tl-misc.clock"
        ],
        "count": 6,
        "bytes": 4414,
        "sha256": "e308c34c09af431415eeff739c194a659054a1877017ae2c7a58db59b838f490"
      },
      {
        "id": "msse-intel.comprehension",
        "bank": "msse-intel",
        "idPrefix": "msse-intel:",
        "file": "msse-intel/comprehension.b7c74d126678.en.json",
        "topics": [
          "msse-intel.comprehension.instructions",
          "msse-intel.comprehension.number-sequence",
          "msse-intel.comprehension.alphabet"
        ],
        "count": 112,
        "bytes": 98657,
        "sha256": "b7c74d1266782ef6bd79e7157afd1df084951a52e2f7bce31e4b115c8f790029",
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
        "file": "msse-intel/classification.1236016f0fe0.en.json",
        "topics": [
          "msse-intel.classification.words",
          "msse-intel.classification.figures",
          "msse-intel.classification.numbers",
          "msse-intel.classification.alphabet"
        ],
        "count": 117,
        "bytes": 93040,
        "sha256": "1236016f0fe0339147d074c3799cb9afdfdc5847332ca60d92fee54de2b20144",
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
        "file": "msse-intel/analogy.3afbf8f97ae0.en.json",
        "topics": [
          "msse-intel.analogy.words",
          "msse-intel.analogy.figures",
          "msse-intel.analogy.numbers",
          "msse-intel.analogy.alphabet"
        ],
        "count": 114,
        "bytes": 132841,
        "sha256": "3afbf8f97ae0beb39f53cd59f1f2d69b5515b854e95791e9146051d6ebf0d4c8",
        "langs": {
          "mr": {
            "file": "msse-intel/analogy.fc90c9bbaa0f.mr.json",
            "count": 9,
            "bytes": 13084,
            "sha256": "fc90c9bbaa0febfb9364ccd289908d84a8456c4fd450ecde889d355429adbc8e"
          }
        }
      },
      {
        "id": "msse-intel.series",
        "bank": "msse-intel",
        "idPrefix": "msse-intel:",
        "file": "msse-intel/series.72ad4648c97a.en.json",
        "topics": [
          "msse-intel.series.numbers",
          "msse-intel.series.figures",
          "msse-intel.series.symbols",
          "msse-intel.series.wrong-term",
          "msse-intel.series.alphabet"
        ],
        "count": 107,
        "bytes": 94954,
        "sha256": "72ad4648c97a08f8346dd251ab474c66d53c9b551d1762d31db057b3a43933d0",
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
        "file": "msse-intel/like-terms.0c294716b1d9.en.json",
        "topics": [
          "msse-intel.like-terms.words",
          "msse-intel.like-terms.figures",
          "msse-intel.like-terms.numbers",
          "msse-intel.like-terms.alphabet"
        ],
        "count": 68,
        "bytes": 68704,
        "sha256": "0c294716b1d97186d1001e3958027880ea55117de460f891939cf063d84325eb",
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
        "file": "msse-intel/water-image.32a965862ba7.en.json",
        "topics": [
          "msse-intel.water-image.figures",
          "msse-intel.water-image.numbers",
          "msse-intel.water-image.letters"
        ],
        "count": 36,
        "bytes": 73262,
        "sha256": "32a965862ba74b4bddb21c3ee9d041244505e96451013a5aa988a7e62a873470",
        "langs": {
          "mr": {
            "file": "msse-intel/water-image.6d43a9177315.mr.json",
            "count": 4,
            "bytes": 5971,
            "sha256": "6d43a9177315cabfb2ce3d41ef260075232cd2b3ed26d701db5d868c82459dda"
          }
        }
      },
      {
        "id": "msse-intel.mirror-image",
        "bank": "msse-intel",
        "idPrefix": "msse-intel:",
        "file": "msse-intel/mirror-image.2b0428a1cfde.en.json",
        "topics": [
          "msse-intel.mirror-image.figures",
          "msse-intel.mirror-image.numbers",
          "msse-intel.mirror-image.letters"
        ],
        "count": 39,
        "bytes": 71178,
        "sha256": "2b0428a1cfde94cf62faceabbb1003a45ea149902ba5cfbfc6097502326ed942",
        "langs": {
          "mr": {
            "file": "msse-intel/mirror-image.d532ddc421d5.mr.json",
            "count": 4,
            "bytes": 5038,
            "sha256": "d532ddc421d5159f70d4daddb422aa3c3f6a2f252e2ae100693992e2b42f0c49"
          }
        }
      },
      {
        "id": "msse-intel.logic",
        "bank": "msse-intel",
        "idPrefix": "msse-intel:",
        "file": "msse-intel/logic.2ee4976555cc.en.json",
        "topics": [
          "msse-intel.logic.verbal",
          "msse-intel.logic.counting-figures"
        ],
        "count": 98,
        "bytes": 85978,
        "sha256": "2ee4976555ccbc01f05366bb9602b66d609ade2c5e2c908b6c691325b5cc8a8e",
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
        "file": "msse-intel/puzzles.ff1cd921cd82.en.json",
        "topics": [
          "msse-intel.puzzles.queue-position",
          "msse-intel.puzzles.directions",
          "msse-intel.puzzles.calendar",
          "msse-intel.puzzles.venn",
          "msse-intel.puzzles.numbers-in-figures",
          "msse-intel.puzzles.math-puzzles",
          "msse-intel.puzzles.number-rule"
        ],
        "count": 175,
        "bytes": 152018,
        "sha256": "ff1cd921cd82c9b90ddc2fe0d34a4704544a9bf2558dbc8e0a27a6e257758437",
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
        "file": "msse-intel/coding.144e64dba742.en.json",
        "topics": [
          "msse-intel.coding.symbols-numbers-words",
          "msse-intel.coding.figures",
          "msse-intel.coding.numbers",
          "msse-intel.coding.letters"
        ],
        "count": 102,
        "bytes": 99099,
        "sha256": "144e64dba742c5528aefc6d0a884bc4f3da25aa06fcb35b59313e5ef1774ce34",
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
        "file": "msse-intel/rhythm.10e39bb6a65b.en.json",
        "topics": [
          "msse-intel.rhythm.numbers",
          "msse-intel.rhythm.letters",
          "msse-intel.rhythm.signs"
        ],
        "count": 30,
        "bytes": 27171,
        "sha256": "10e39bb6a65b7bf84ebc4257a85c4cdac992692d70e686a21b33c28678a4aa64",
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
        "file": "msse-intel/pyramids.0e0ca8c48dad.en.json",
        "topics": [
          "msse-intel.pyramids.numbers",
          "msse-intel.pyramids.letters",
          "msse-intel.pyramids.signs"
        ],
        "count": 27,
        "bytes": 26947,
        "sha256": "0e0ca8c48dad700db5c36adf0c424afe97ca38cdd7f1500192cf4d28735dd290",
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
        "file": "msse-intel/figure-analysis.ea2f03ae6655.en.json",
        "topics": [
          "msse-intel.figure-analysis.complete-figure",
          "msse-intel.figure-analysis.identical-figure",
          "msse-intel.figure-analysis.paper-folding",
          "msse-intel.figure-analysis.hidden-figure"
        ],
        "count": 51,
        "bytes": 84941,
        "sha256": "ea2f03ae6655f62549ce6b0eec42e250737ffe09cc03d3edad782db822a092e8",
        "langs": {
          "mr": {
            "file": "msse-intel/figure-analysis.a83a4cbcbe90.mr.json",
            "count": 5,
            "bytes": 7599,
            "sha256": "a83a4cbcbe90025a7309410a63a434700337524934d87fb1fd5c0292e9748ee1"
          }
        }
      },
      {
        "id": "msse-math.numbers",
        "bank": "msse-math",
        "idPrefix": "msse-math:",
        "file": "msse-math/numbers.672c988c7649.en.json",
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
        "count": 123,
        "bytes": 79787,
        "sha256": "672c988c76498c5ecf59e858adf8d040f17ecebb19a3f3a9bd14da03acfce9cc",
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
        "file": "msse-math/operations.72de8fcd0f42.en.json",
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
        "count": 190,
        "bytes": 116834,
        "sha256": "72de8fcd0f42ef0324637837bfc5156a306581c1e484bdcc56a8cda4d417a37c",
        "langs": {
          "mr": {
            "file": "msse-math/operations.17413915f038.mr.json",
            "count": 18,
            "bytes": 12789,
            "sha256": "17413915f0380a2189be2a42b257ddcc72f74840319ea363030f5497306cb372"
          }
        }
      },
      {
        "id": "msse-math.measurement",
        "bank": "msse-math",
        "idPrefix": "msse-math:",
        "file": "msse-math/measurement.a31975514cd7.en.json",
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
        "count": 257,
        "bytes": 169515,
        "sha256": "a31975514cd72fd7e36345af06fcb6160d0e57f5fb3ef956b304afc20d0ef061",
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
        "file": "msse-math/geometry.483c738e82fa.en.json",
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
        "count": 165,
        "bytes": 123618,
        "sha256": "483c738e82fa47c5b6cb9a953dc1f19a3164380c146a5426c8b069b6fa30c148",
        "langs": {
          "mr": {
            "file": "msse-math/geometry.ec08b718e99b.mr.json",
            "count": 19,
            "bytes": 15528,
            "sha256": "ec08b718e99b18f5d9a532da7c7d4c25a4ebda6864e9c8277bd616cf52f98a91"
          }
        }
      },
      {
        "id": "msse-math.statistics",
        "bank": "msse-math",
        "idPrefix": "msse-math:",
        "file": "msse-math/statistics.ec343bb99df9.en.json",
        "topics": [
          "msse-math.statistics.mean-frequency",
          "msse-math.statistics.bar-graphs"
        ],
        "count": 30,
        "bytes": 23756,
        "sha256": "ec343bb99df9d3b2c8135a60898a986b8def29b35dda7f92de09ea4f4fe7dc4f",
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
        "file": "msse-math/applied.92c9a5400db2.en.json",
        "topics": [
          "msse-math.applied.percentage",
          "msse-math.applied.simple-interest",
          "msse-math.applied.profit-loss"
        ],
        "count": 79,
        "bytes": 51100,
        "sha256": "92c9a5400db2d3b9f815d3742491b83c1d95902b0981d4834df124b7578e5354",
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
        "file": "msse-math/algebra.3608f3e2a16a.en.json",
        "topics": [
          "msse-math.algebra.expressions",
          "msse-math.algebra.identities",
          "msse-math.algebra.linear-equations"
        ],
        "count": 87,
        "bytes": 51022,
        "sha256": "3608f3e2a16ada3c867fef1f4962b8668485fa69accb0682b3533364ddc5d914",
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
        "file": "msse-mr/fl-comprehension.3760962259b4.en.json",
        "topics": [
          "msse-mr.fl-comprehension.passage",
          "msse-mr.fl-comprehension.poem",
          "msse-mr.fl-comprehension.dialogue",
          "msse-mr.fl-comprehension.coherent-paragraph",
          "msse-mr.fl-comprehension.advertisement"
        ],
        "count": 136,
        "bytes": 244607,
        "sha256": "3760962259b41897d09888d57cb0768b3c1145a9f7dc64d5d35382a81e5b1b14"
      },
      {
        "id": "msse-mr.fl-vocabulary",
        "bank": "msse-mr",
        "idPrefix": "msse-mr:",
        "file": "msse-mr/fl-vocabulary.f847854e854f.en.json",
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
        "count": 173,
        "bytes": 238111,
        "sha256": "f847854e854f338e68c0fa68b8b1a0dbce2916927cd5cd0ce1df4686d684cc6c"
      },
      {
        "id": "msse-mr.fl-grammar",
        "bank": "msse-mr",
        "idPrefix": "msse-mr:",
        "file": "msse-mr/fl-grammar.0f790f4dba24.en.json",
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
        "count": 172,
        "bytes": 209446,
        "sha256": "0f790f4dba246de8ded33f7d10c7b365a5b815bde1bf0198bcc0a2b38bc29a2b"
      },
      {
        "id": "msse-mr.fl-literature",
        "bank": "msse-mr",
        "idPrefix": "msse-mr:",
        "file": "msse-mr/fl-literature.e022bc84de7f.en.json",
        "topics": [
          "msse-mr.fl-literature.authors-poets",
          "msse-mr.fl-literature.sports",
          "msse-mr.fl-literature.days",
          "msse-mr.fl-literature.awards",
          "msse-mr.fl-literature.literature-awards"
        ],
        "count": 31,
        "bytes": 41902,
        "sha256": "e022bc84de7faeda7559a16a5bd0059cc5789a6e43fe308a9aaf6b7bdd2b8c6e"
      },
      {
        "id": "msse-mr.tl-comprehension",
        "bank": "msse-mr",
        "idPrefix": "msse-mr:",
        "file": "msse-mr/tl-comprehension.c11492a06c46.en.json",
        "topics": [
          "msse-mr.tl-comprehension.passage",
          "msse-mr.tl-comprehension.poem",
          "msse-mr.tl-comprehension.dialogue",
          "msse-mr.tl-comprehension.coherent-paragraph"
        ],
        "count": 113,
        "bytes": 186190,
        "sha256": "c11492a06c46c04ffb3589296d1eb473147b7c036bb99bc103e9ff79f8776950"
      },
      {
        "id": "msse-mr.tl-vocabulary",
        "bank": "msse-mr",
        "idPrefix": "msse-mr:",
        "file": "msse-mr/tl-vocabulary.8d4b35dd01ac.en.json",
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
        "count": 204,
        "bytes": 237878,
        "sha256": "8d4b35dd01ac9af82ae31e2205c6ca0c21863f2a8e89d55f2ac693a84a0a1bba"
      },
      {
        "id": "msse-mr.tl-grammar",
        "bank": "msse-mr",
        "idPrefix": "msse-mr:",
        "file": "msse-mr/tl-grammar.d083ef725bad.en.json",
        "topics": [
          "msse-mr.tl-grammar.parts-of-speech",
          "msse-mr.tl-grammar.gender",
          "msse-mr.tl-grammar.number",
          "msse-mr.tl-grammar.punctuation",
          "msse-mr.tl-grammar.correct-spelling",
          "msse-mr.tl-grammar.phonology",
          "msse-mr.tl-grammar.tense"
        ],
        "count": 137,
        "bytes": 147828,
        "sha256": "d083ef725baddd4d59e82dbd6ef4e31ab664c74dcf214824657bd85325b23de8"
      },
      {
        "id": "msse-mr.tl-literature",
        "bank": "msse-mr",
        "idPrefix": "msse-mr:",
        "file": "msse-mr/tl-literature.b504b02728bb.en.json",
        "topics": [
          "msse-mr.tl-literature.authors-pen-names",
          "msse-mr.tl-literature.literary-gk"
        ],
        "count": 39,
        "bytes": 45379,
        "sha256": "b504b02728bbdf73d8ca77e4f1b207d37007563ceaee5f8f41ae6b86bd466c16"
      }
    ],
    "counts": {
      "msse-en.fl-creative-writing.dialogue": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-creative-writing.digital": {
        "medium": {
          "mcq-single": 7
        }
      },
      "msse-en.fl-creative-writing.letter": {
        "medium": {
          "mcq-multi": 1,
          "mcq-single": 4
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-creative-writing.news-ads": {
        "medium": {
          "mcq-single": 5
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-creative-writing.report": {
        "medium": {
          "mcq-single": 4
        }
      },
      "msse-en.fl-creative-writing.slogans": {
        "medium": {
          "mcq-single": 4
        }
      },
      "msse-en.fl-grammar.compound-conjunctions": {
        "medium": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-grammar.correlative-conjunctions": {
        "medium": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-grammar.degrees": {
        "medium": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-single": 3
        }
      },
      "msse-en.fl-grammar.nouns": {
        "medium": {
          "mcq-multi": 1,
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-multi": 1,
          "mcq-single": 1
        }
      },
      "msse-en.fl-grammar.speech": {
        "medium": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-single": 5
        }
      },
      "msse-en.fl-grammar.transformation": {
        "medium": {
          "mcq-single": 5
        },
        "medium-hard": {
          "mcq-single": 4
        }
      },
      "msse-en.fl-grammar.voice": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-multi": 3,
          "mcq-single": 2
        }
      },
      "msse-en.fl-grammar.wh-questions": {
        "medium": {
          "mcq-single": 6
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-en.fl-language-study.clauses": {
        "medium": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-multi": 2,
          "mcq-single": 2
        }
      },
      "msse-en.fl-language-study.figures-of-speech": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 4
        },
        "medium-hard": {
          "mcq-single": 3
        }
      },
      "msse-en.fl-language-study.modals": {
        "medium": {
          "mcq-multi": 2,
          "mcq-single": 5
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-language-study.parts-of-speech-tenses": {
        "medium": {
          "mcq-multi": 1,
          "mcq-single": 5
        },
        "medium-hard": {
          "mcq-single": 6
        }
      },
      "msse-en.fl-language-study.sentence-kinds": {
        "medium": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-en.fl-language-study.sentence-types": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 4
        }
      },
      "msse-en.fl-misc.charts": {
        "medium": {
          "mcq-single": 4
        }
      },
      "msse-en.fl-misc.loan-words": {
        "medium": {
          "mcq-single": 7
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-reading.dialogues": {
        "medium": {
          "mcq-multi": 1,
          "mcq-single": 8
        }
      },
      "msse-en.fl-reading.news": {
        "medium": {
          "mcq-multi": 1,
          "mcq-single": 14
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-reading.notices": {
        "medium": {
          "mcq-single": 17
        },
        "medium-hard": {
          "mcq-multi": 2,
          "mcq-single": 1
        }
      },
      "msse-en.fl-reading.poem": {
        "medium": {
          "mcq-single": 8
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-reading.prose": {
        "medium": {
          "mcq-multi": 1,
          "mcq-single": 17
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-reading.quotations-extracts": {
        "medium": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-en.fl-reading.write-up": {
        "medium": {
          "mcq-multi": 1,
          "mcq-single": 7
        },
        "medium-hard": {
          "mcq-multi": 1
        }
      },
      "msse-en.fl-vocabulary.abbreviations": {
        "medium": {
          "mcq-single": 8
        }
      },
      "msse-en.fl-vocabulary.clue-words": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-vocabulary.contextual-meaning": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 9
        },
        "medium-hard": {
          "mcq-multi": 1,
          "mcq-single": 2
        }
      },
      "msse-en.fl-vocabulary.phrasal-verbs": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-vocabulary.synonyms-antonyms": {
        "medium": {
          "mcq-multi": 2,
          "mcq-single": 5
        },
        "medium-hard": {
          "mcq-multi": 1,
          "mcq-single": 1
        }
      },
      "msse-en.fl-vocabulary.word-building": {
        "medium": {
          "mcq-multi": 1,
          "mcq-single": 6
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-word-games.crosswords": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-word-games.grid": {
        "medium-hard": {
          "mcq-multi": 1
        }
      },
      "msse-en.fl-word-games.riddles": {
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-word-games.word-ladders": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-word-games.word-register": {
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-multi": 1
        }
      },
      "msse-en.fl-word-games.word-web": {
        "medium": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-multi": 1,
          "mcq-single": 1
        }
      },
      "msse-en.tl-creative-writing.advertisements": {
        "medium": {
          "mcq-single": 8
        }
      },
      "msse-en.tl-creative-writing.dialogue": {
        "medium": {
          "mcq-single": 4
        }
      },
      "msse-en.tl-creative-writing.email": {
        "medium": {
          "mcq-single": 4
        }
      },
      "msse-en.tl-creative-writing.news": {
        "medium": {
          "mcq-single": 4
        }
      },
      "msse-en.tl-creative-writing.short-note": {
        "medium": {
          "mcq-single": 4
        }
      },
      "msse-en.tl-creative-writing.slogans": {
        "medium": {
          "mcq-multi": 1,
          "mcq-single": 5
        },
        "medium-hard": {
          "mcq-multi": 1
        }
      },
      "msse-en.tl-creative-writing.stock-expressions": {
        "medium": {
          "mcq-single": 3
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-en.tl-creative-writing.websites": {
        "medium": {
          "mcq-multi": 1,
          "mcq-single": 2
        }
      },
      "msse-en.tl-grammar.degrees": {
        "medium": {
          "mcq-multi": 1,
          "mcq-single": 6
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-en.tl-grammar.punctuation": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-grammar.speech": {
        "medium": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-single": 5
        }
      },
      "msse-en.tl-language-study.modals": {
        "medium": {
          "mcq-multi": 1,
          "mcq-single": 6
        }
      },
      "msse-en.tl-language-study.parts-of-speech": {
        "medium": {
          "mcq-multi": 1,
          "mcq-single": 8
        },
        "medium-hard": {
          "mcq-single": 6
        }
      },
      "msse-en.tl-language-study.sentence-formation": {
        "medium": {
          "mcq-single": 8
        },
        "medium-hard": {
          "mcq-multi": 1,
          "mcq-single": 2
        }
      },
      "msse-en.tl-language-study.sentence-types": {
        "medium": {
          "mcq-single": 7
        }
      },
      "msse-en.tl-language-study.tenses": {
        "medium": {
          "mcq-single": 16
        }
      },
      "msse-en.tl-misc.clock": {
        "medium": {
          "mcq-single": 4
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-misc.games": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-reading.prose": {
        "medium": {
          "mcq-multi": 6,
          "mcq-single": 32
        },
        "medium-hard": {
          "mcq-multi": 1,
          "mcq-single": 2
        }
      },
      "msse-en.tl-vocabulary.clue-words": {
        "medium": {
          "mcq-multi": 1,
          "mcq-single": 12
        }
      },
      "msse-en.tl-vocabulary.figures-of-speech": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-vocabulary.homophones": {
        "medium": {
          "mcq-single": 5
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-vocabulary.one-word": {
        "medium": {
          "mcq-multi": 1,
          "mcq-single": 2
        }
      },
      "msse-en.tl-vocabulary.phrases": {
        "medium": {
          "mcq-single": 3
        },
        "medium-hard": {
          "mcq-multi": 1,
          "mcq-single": 2
        }
      },
      "msse-en.tl-vocabulary.singular-plural-opposites": {
        "medium": {
          "mcq-single": 5
        }
      },
      "msse-en.tl-vocabulary.word-formation": {
        "medium": {
          "mcq-multi": 1,
          "mcq-single": 5
        }
      },
      "msse-en.tl-word-puzzles.crosswords-riddles": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 7
        },
        "medium-hard": {
          "mcq-single": 3
        }
      },
      "msse-en.tl-word-puzzles.grid": {
        "medium": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-multi": 3,
          "mcq-single": 3
        }
      },
      "msse-intel.analogy.alphabet": {
        "hard": {
          "mcq-multi": 2,
          "mcq-single": 4
        },
        "medium-hard": {
          "mcq-single": 5
        }
      },
      "msse-intel.analogy.figures": {
        "hard": {
          "mcq-single": 6
        },
        "medium-hard": {
          "mcq-single": 3
        }
      },
      "msse-intel.analogy.numbers": {
        "hard": {
          "mcq-multi": 5,
          "mcq-single": 5
        },
        "medium": {
          "mcq-multi": 1
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-intel.analogy.words": {
        "hard": {
          "mcq-single": 3
        },
        "medium": {
          "mcq-multi": 4,
          "mcq-single": 6
        },
        "medium-hard": {
          "mcq-multi": 2,
          "mcq-single": 8
        }
      },
      "msse-intel.classification.alphabet": {
        "hard": {
          "mcq-single": 7
        },
        "medium-hard": {
          "mcq-single": 4
        }
      },
      "msse-intel.classification.figures": {
        "hard": {
          "mcq-single": 5
        },
        "medium": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-single": 3
        }
      },
      "msse-intel.classification.numbers": {
        "hard": {
          "mcq-multi": 1,
          "mcq-single": 7
        },
        "medium-hard": {
          "mcq-single": 6
        }
      },
      "msse-intel.classification.words": {
        "hard": {
          "mcq-single": 3
        },
        "medium": {
          "mcq-single": 11
        },
        "medium-hard": {
          "mcq-multi": 1,
          "mcq-single": 6
        }
      },
      "msse-intel.coding.figures": {
        "hard": {
          "mcq-multi": 1,
          "mcq-single": 5
        },
        "medium-hard": {
          "mcq-multi": 2,
          "mcq-single": 1
        }
      },
      "msse-intel.coding.letters": {
        "hard": {
          "mcq-multi": 2,
          "mcq-single": 6
        },
        "medium": {
          "mcq-single": 5
        },
        "medium-hard": {
          "mcq-single": 14
        }
      },
      "msse-intel.coding.numbers": {
        "hard": {
          "mcq-single": 5
        },
        "medium-hard": {
          "mcq-multi": 2,
          "mcq-single": 3
        }
      },
      "msse-intel.comprehension.alphabet": {
        "hard": {
          "mcq-multi": 3,
          "mcq-single": 15
        },
        "medium": {
          "mcq-multi": 2,
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-multi": 3,
          "mcq-single": 19
        }
      },
      "msse-intel.comprehension.instructions": {
        "hard": {
          "mcq-single": 4
        },
        "medium": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-multi": 2,
          "mcq-single": 5
        }
      },
      "msse-intel.figure-analysis.complete-figure": {
        "hard": {
          "mcq-single": 7
        },
        "medium-hard": {
          "mcq-single": 7
        }
      },
      "msse-intel.figure-analysis.hidden-figure": {
        "hard": {
          "mcq-multi": 1,
          "mcq-single": 5
        },
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 3
        }
      },
      "msse-intel.figure-analysis.identical-figure": {
        "hard": {
          "mcq-single": 3
        },
        "medium": {
          "mcq-single": 5
        },
        "medium-hard": {
          "mcq-single": 6
        }
      },
      "msse-intel.figure-analysis.paper-folding": {
        "hard": {
          "mcq-single": 11
        },
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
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
        },
        "medium-hard": {
          "mcq-multi": 1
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
          "mcq-single": 12
        },
        "medium": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-single": 3
        }
      },
      "msse-intel.logic.verbal": {
        "hard": {
          "mcq-multi": 2,
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 12
        }
      },
      "msse-intel.mirror-image.figures": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 4
        },
        "medium-hard": {
          "mcq-single": 5
        }
      },
      "msse-intel.mirror-image.letters": {
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-intel.mirror-image.numbers": {
        "medium": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-intel.puzzles.calendar": {
        "hard": {
          "mcq-multi": 4,
          "mcq-single": 6
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.puzzles.directions": {
        "hard": {
          "mcq-multi": 1,
          "mcq-single": 5
        },
        "medium-hard": {
          "mcq-single": 5
        }
      },
      "msse-intel.puzzles.math-puzzles": {
        "hard": {
          "mcq-multi": 1,
          "mcq-single": 2
        },
        "medium": {
          "mcq-single": 3
        },
        "medium-hard": {
          "mcq-multi": 1,
          "mcq-single": 6
        }
      },
      "msse-intel.puzzles.number-rule": {
        "hard": {
          "mcq-multi": 4,
          "mcq-single": 15
        },
        "medium-hard": {
          "mcq-single": 7
        }
      },
      "msse-intel.puzzles.queue-position": {
        "hard": {
          "mcq-multi": 3,
          "mcq-single": 4
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-intel.puzzles.venn": {
        "hard": {
          "mcq-single": 3
        },
        "medium": {
          "mcq-single": 5
        },
        "medium-hard": {
          "mcq-single": 10
        }
      },
      "msse-intel.pyramids.letters": {
        "hard": {
          "mcq-multi": 2,
          "mcq-single": 6
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.pyramids.numbers": {
        "hard": {
          "mcq-multi": 3,
          "mcq-single": 10
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-intel.pyramids.signs": {
        "hard": {
          "mcq-single": 3
        }
      },
      "msse-intel.rhythm.letters": {
        "hard": {
          "mcq-single": 3
        },
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 5
        }
      },
      "msse-intel.rhythm.numbers": {
        "hard": {
          "mcq-single": 3
        },
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 5
        }
      },
      "msse-intel.rhythm.signs": {
        "hard": {
          "mcq-single": 9
        },
        "medium-hard": {
          "mcq-single": 3
        }
      },
      "msse-intel.series.alphabet": {
        "hard": {
          "mcq-single": 3
        },
        "medium": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-single": 4
        }
      },
      "msse-intel.series.figures": {
        "hard": {
          "mcq-single": 14
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-intel.series.numbers": {
        "hard": {
          "mcq-single": 10
        },
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 6
        }
      },
      "msse-intel.series.wrong-term": {
        "hard": {
          "mcq-single": 4
        },
        "medium": {
          "mcq-multi": 1,
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 5
        }
      },
      "msse-intel.water-image.figures": {
        "medium": {
          "mcq-single": 3
        },
        "medium-hard": {
          "mcq-single": 6
        }
      },
      "msse-intel.water-image.letters": {
        "medium": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-intel.water-image.numbers": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.algebra.expressions": {
        "hard": {
          "mcq-single": 2
        },
        "medium": {
          "mcq-single": 19
        },
        "medium-hard": {
          "mcq-multi": 1,
          "mcq-single": 6
        }
      },
      "msse-math.algebra.identities": {
        "hard": {
          "mcq-multi": 3,
          "mcq-single": 7
        },
        "medium": {
          "mcq-single": 12
        },
        "medium-hard": {
          "mcq-multi": 6,
          "mcq-single": 13
        }
      },
      "msse-math.algebra.linear-equations": {
        "hard": {
          "mcq-multi": 1,
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 11
        },
        "medium-hard": {
          "mcq-single": 5
        }
      },
      "msse-math.applied.percentage": {
        "hard": {
          "mcq-single": 2
        },
        "medium": {
          "mcq-multi": 1,
          "mcq-single": 8
        },
        "medium-hard": {
          "mcq-multi": 3,
          "mcq-single": 20
        }
      },
      "msse-math.applied.profit-loss": {
        "hard": {
          "mcq-single": 2
        },
        "medium": {
          "mcq-single": 14
        },
        "medium-hard": {
          "mcq-single": 12
        }
      },
      "msse-math.applied.simple-interest": {
        "hard": {
          "mcq-multi": 1,
          "mcq-single": 5
        },
        "medium": {
          "mcq-single": 3
        },
        "medium-hard": {
          "mcq-single": 8
        }
      },
      "msse-math.geometry.basic-concepts": {
        "hard": {
          "mcq-multi": 2,
          "mcq-single": 1
        },
        "medium": {
          "mcq-multi": 1,
          "mcq-single": 5
        },
        "medium-hard": {
          "mcq-single": 9
        }
      },
      "msse-math.geometry.circle-arcs": {
        "hard": {
          "mcq-multi": 1,
          "mcq-single": 5
        },
        "medium": {
          "mcq-single": 6
        },
        "medium-hard": {
          "mcq-single": 4
        }
      },
      "msse-math.geometry.parallel-lines": {
        "hard": {
          "mcq-single": 6
        },
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 5
        }
      },
      "msse-math.geometry.pythagoras": {
        "hard": {
          "mcq-single": 5
        },
        "medium": {
          "mcq-single": 8
        },
        "medium-hard": {
          "mcq-single": 7
        }
      },
      "msse-math.geometry.quadrilateral-properties": {
        "hard": {
          "mcq-single": 2
        },
        "medium": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-multi": 3,
          "mcq-single": 8
        }
      },
      "msse-math.geometry.solids-nets": {
        "medium": {
          "mcq-single": 2
        }
      },
      "msse-math.geometry.triangle-properties": {
        "hard": {
          "mcq-multi": 1
        },
        "medium": {
          "mcq-single": 5
        },
        "medium-hard": {
          "mcq-single": 6
        }
      },
      "msse-math.measurement.area": {
        "hard": {
          "mcq-single": 7
        },
        "medium": {
          "mcq-single": 10
        },
        "medium-hard": {
          "mcq-multi": 1,
          "mcq-single": 12
        }
      },
      "msse-math.measurement.perimeter": {
        "hard": {
          "mcq-single": 7
        },
        "medium": {
          "mcq-multi": 1,
          "mcq-single": 5
        },
        "medium-hard": {
          "mcq-multi": 1,
          "mcq-single": 4
        }
      },
      "msse-math.measurement.surface-volume": {
        "hard": {
          "mcq-multi": 1,
          "mcq-single": 3
        },
        "medium": {
          "mcq-multi": 3,
          "mcq-single": 5
        },
        "medium-hard": {
          "mcq-multi": 2,
          "mcq-single": 22
        }
      },
      "msse-math.measurement.units": {
        "medium": {
          "mcq-single": 4
        },
        "medium-hard": {
          "mcq-multi": 3,
          "mcq-single": 6
        }
      },
      "msse-math.numbers.number-line": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-multi": 1
        },
        "medium-hard": {
          "mcq-multi": 2,
          "mcq-single": 4
        }
      },
      "msse-math.numbers.number-systems": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.numbers.number-types": {
        "hard": {
          "mcq-single": 3
        },
        "medium": {
          "mcq-single": 5
        },
        "medium-hard": {
          "mcq-multi": 1,
          "mcq-single": 5
        }
      },
      "msse-math.numbers.rational-operations": {
        "medium": {
          "mcq-single": 3
        },
        "medium-hard": {
          "mcq-single": 8
        }
      },
      "msse-math.operations.average": {
        "hard": {
          "mcq-multi": 1
        },
        "medium": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-single": 6
        }
      },
      "msse-math.operations.divisibility": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 3
        },
        "medium-hard": {
          "mcq-multi": 2,
          "mcq-single": 3
        }
      },
      "msse-math.operations.fractions-decimals": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 3
        },
        "medium-hard": {
          "mcq-single": 3
        }
      },
      "msse-math.operations.hcf-lcm": {
        "hard": {
          "mcq-single": 3
        },
        "medium": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-single": 7
        }
      },
      "msse-math.operations.indices": {
        "hard": {
          "mcq-multi": 2,
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-multi": 2,
          "mcq-single": 6
        }
      },
      "msse-math.operations.ratio-proportion": {
        "hard": {
          "mcq-multi": 1,
          "mcq-single": 2
        },
        "medium": {
          "mcq-single": 3
        },
        "medium-hard": {
          "mcq-single": 3
        }
      },
      "msse-math.operations.squares-cubes": {
        "hard": {
          "mcq-single": 3
        },
        "medium": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-multi": 1,
          "mcq-single": 5
        }
      },
      "msse-math.operations.time-work-speed": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 3
        },
        "medium-hard": {
          "mcq-multi": 1,
          "mcq-single": 2
        }
      },
      "msse-math.operations.variation": {
        "medium": {
          "mcq-single": 4
        }
      },
      "msse-math.statistics.bar-graphs": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 10
        },
        "medium-hard": {
          "mcq-single": 10
        }
      },
      "msse-math.statistics.mean-frequency": {
        "medium": {
          "mcq-multi": 2,
          "mcq-single": 4
        },
        "medium-hard": {
          "mcq-single": 3
        }
      },
      "msse-mr.fl-comprehension.coherent-paragraph": {
        "medium": {
          "mcq-single": 6
        },
        "medium-hard": {
          "mcq-single": 5
        }
      },
      "msse-mr.fl-comprehension.dialogue": {
        "hard": {
          "mcq-single": 2
        },
        "medium": {
          "mcq-single": 4
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-mr.fl-comprehension.passage": {
        "medium": {
          "mcq-single": 7
        },
        "medium-hard": {
          "mcq-single": 3
        }
      },
      "msse-mr.fl-comprehension.poem": {
        "hard": {
          "mcq-single": 4
        },
        "medium": {
          "mcq-single": 12
        },
        "medium-hard": {
          "mcq-single": 9
        }
      },
      "msse-mr.fl-grammar.cases": {
        "hard": {
          "mcq-multi": 1,
          "mcq-single": 3
        },
        "medium": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-single": 4
        }
      },
      "msse-mr.fl-grammar.gender": {
        "hard": {
          "mcq-multi": 1,
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 4
        },
        "medium-hard": {
          "mcq-multi": 2,
          "mcq-single": 1
        }
      },
      "msse-mr.fl-grammar.number": {
        "hard": {
          "mcq-multi": 1,
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-single": 3
        }
      },
      "msse-mr.fl-grammar.parts-of-speech": {
        "hard": {
          "mcq-multi": 3,
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 6
        },
        "medium-hard": {
          "mcq-single": 8
        }
      },
      "msse-mr.fl-grammar.phonology": {
        "hard": {
          "mcq-single": 8
        },
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-multi": 1,
          "mcq-single": 4
        }
      },
      "msse-mr.fl-grammar.punctuation": {
        "hard": {
          "mcq-single": 2
        },
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 3
        }
      },
      "msse-mr.fl-grammar.sandhi": {
        "hard": {
          "mcq-multi": 2,
          "mcq-single": 3
        },
        "medium-hard": {
          "mcq-multi": 1,
          "mcq-single": 10
        }
      },
      "msse-mr.fl-grammar.sentence-types": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 7
        }
      },
      "msse-mr.fl-grammar.tense": {
        "medium": {
          "mcq-single": 3
        },
        "medium-hard": {
          "mcq-single": 5
        }
      },
      "msse-mr.fl-grammar.voice": {
        "hard": {
          "mcq-multi": 4,
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 5
        }
      },
      "msse-mr.fl-literature.authors-poets": {
        "hard": {
          "mcq-single": 9
        },
        "medium": {
          "mcq-single": 6
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-mr.fl-literature.literature-awards": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-vocabulary.antonyms": {
        "hard": {
          "mcq-multi": 1
        },
        "medium": {
          "mcq-multi": 1,
          "mcq-single": 6
        }
      },
      "msse-mr.fl-vocabulary.correct-spelling": {
        "hard": {
          "mcq-single": 3
        },
        "medium-hard": {
          "mcq-multi": 1,
          "mcq-single": 5
        }
      },
      "msse-mr.fl-vocabulary.figurative-words": {
        "hard": {
          "mcq-multi": 2,
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-multi": 1,
          "mcq-single": 6
        }
      },
      "msse-mr.fl-vocabulary.idioms": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 4
        },
        "medium-hard": {
          "mcq-multi": 2,
          "mcq-single": 4
        }
      },
      "msse-mr.fl-vocabulary.one-word": {
        "medium": {
          "mcq-single": 3
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-mr.fl-vocabulary.proverbs": {
        "hard": {
          "mcq-single": 3
        },
        "medium": {
          "mcq-single": 3
        },
        "medium-hard": {
          "mcq-multi": 1,
          "mcq-single": 3
        }
      },
      "msse-mr.fl-vocabulary.synonyms": {
        "medium": {
          "mcq-multi": 1,
          "mcq-single": 4
        },
        "medium-hard": {
          "mcq-single": 5
        }
      },
      "msse-mr.fl-vocabulary.technical-terms": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-comprehension.coherent-paragraph": {
        "medium": {
          "mcq-single": 7
        },
        "medium-hard": {
          "mcq-multi": 2
        }
      },
      "msse-mr.tl-comprehension.dialogue": {
        "medium": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-single": 4
        }
      },
      "msse-mr.tl-comprehension.passage": {
        "medium": {
          "mcq-single": 12
        },
        "medium-hard": {
          "mcq-single": 3
        }
      },
      "msse-mr.tl-comprehension.poem": {
        "hard": {
          "mcq-multi": 2
        },
        "medium": {
          "mcq-single": 14
        },
        "medium-hard": {
          "mcq-single": 3
        }
      },
      "msse-mr.tl-grammar.gender": {
        "medium": {
          "mcq-single": 3
        },
        "medium-hard": {
          "mcq-single": 6
        }
      },
      "msse-mr.tl-grammar.number": {
        "hard": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-single": 7
        }
      },
      "msse-mr.tl-grammar.parts-of-speech": {
        "hard": {
          "mcq-multi": 2,
          "mcq-single": 6
        },
        "medium": {
          "mcq-multi": 1,
          "mcq-single": 6
        },
        "medium-hard": {
          "mcq-single": 12
        }
      },
      "msse-mr.tl-grammar.phonology": {
        "hard": {
          "mcq-single": 9
        },
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-grammar.punctuation": {
        "hard": {
          "mcq-single": 2
        },
        "medium": {
          "mcq-single": 4
        },
        "medium-hard": {
          "mcq-single": 3
        }
      },
      "msse-mr.tl-grammar.tense": {
        "medium": {
          "mcq-multi": 1,
          "mcq-single": 3
        },
        "medium-hard": {
          "mcq-multi": 1,
          "mcq-single": 4
        }
      },
      "msse-mr.tl-literature.authors-pen-names": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 4
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-mr.tl-literature.literary-gk": {
        "hard": {
          "mcq-multi": 1,
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 3
        },
        "medium-hard": {
          "mcq-multi": 1,
          "mcq-single": 4
        }
      },
      "msse-mr.tl-vocabulary.antonyms": {
        "medium": {
          "mcq-multi": 1,
          "mcq-single": 6
        },
        "medium-hard": {
          "mcq-multi": 1,
          "mcq-single": 4
        }
      },
      "msse-mr.tl-vocabulary.correct-spelling": {
        "hard": {
          "mcq-single": 4
        },
        "medium": {
          "mcq-multi": 1,
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-multi": 4,
          "mcq-single": 4
        }
      },
      "msse-mr.tl-vocabulary.idioms": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 4
        },
        "medium-hard": {
          "mcq-single": 5
        }
      },
      "msse-mr.tl-vocabulary.multiple-meanings": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 4
        },
        "medium-hard": {
          "mcq-multi": 1,
          "mcq-single": 3
        }
      },
      "msse-mr.tl-vocabulary.one-word": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 7
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-vocabulary.paired-words": {
        "medium": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-multi": 2,
          "mcq-single": 4
        }
      },
      "msse-mr.tl-vocabulary.proverbs": {
        "hard": {
          "mcq-single": 3
        },
        "medium": {
          "mcq-single": 4
        },
        "medium-hard": {
          "mcq-single": 3
        }
      },
      "msse-mr.tl-vocabulary.synonyms": {
        "medium": {
          "mcq-single": 4
        },
        "medium-hard": {
          "mcq-multi": 3,
          "mcq-single": 3
        }
      }
    },
    "total": 1985,
    "practice": {
      "msse-en.fl-creative-writing.dialogue": "medium|MSCE PSS Class 8|2026|0|1|marathi-medium",
      "msse-en.fl-creative-writing.digital": "medium|MSCE PSS Class 8|2018|1|4|english-medium;medium|MSCE PSS Class 8|2025|1|1|english-medium;medium|MSCE PSS Class 8|2026|0|1|english-medium;medium|MSCE UPS Class 7|2026|0|1|english-medium",
      "msse-en.fl-creative-writing.letter": "medium-hard|MSCE PSS Class 8|2024|0|1|english-medium;medium|MSCE PSS Class 8|2022|0|1|english-medium;medium|MSCE PSS Class 8|2022|2|1|english-medium;medium|MSCE PSS Class 8|2023|1|1|english-medium;medium|MSCE PSS Class 8|2023|2|1|english-medium;medium|MSCE PSS Class 8|2024|1|1|english-medium",
      "msse-en.fl-creative-writing.news-ads": "medium-hard|MSCE PSS Class 8|2019|0|1|english-medium;medium|MSCE PSS Class 8|2019|0|1|english-medium;medium|MSCE PSS Class 8|2021|1|2|english-medium;medium|MSCE PSS Class 8|2024|1|2|english-medium",
      "msse-en.fl-creative-writing.report": "medium|MSCE PSS Class 8|2021|0|1|english-medium;medium|MSCE PSS Class 8|2021|1|1|english-medium;medium|MSCE PSS Class 8|2022|1|2|english-medium",
      "msse-en.fl-creative-writing.slogans": "medium|MSCE PSS Class 8|2019|1|1|english-medium;medium|MSCE PSS Class 8|2023|0|1|english-medium;medium|MSCE PSS Class 8|2025|1|1|english-medium;medium|MSCE PSS Class 8|2026|1|1|marathi-medium",
      "msse-en.fl-grammar.compound-conjunctions": "medium-hard|MSCE PSS Class 8|2026|0|1|english-medium;medium|MSCE PSS Class 8|2019|0|1|english-medium;medium|MSCE PSS Class 8|2025|1|1|english-medium",
      "msse-en.fl-grammar.correlative-conjunctions": "medium-hard|MSCE PSS Class 8|2024|0|1|english-medium;medium|MSCE PSS Class 8|2019|1|1|english-medium;medium|MSCE PSS Class 8|2026|1|1|english-medium",
      "msse-en.fl-grammar.degrees": "medium-hard|MSCE PSS Class 8|2018|0|1|english-medium;medium-hard|MSCE PSS Class 8|2022|0|1|english-medium;medium-hard|MSCE PSS Class 8|2026|0|1|marathi-medium;medium|MSCE PSS Class 8|2021|0|1|english-medium;medium|MSCE PSS Class 8|2023|1|1|english-medium",
      "msse-en.fl-grammar.nouns": "medium-hard|MSCE PSS Class 8|2026|0|1|marathi-medium;medium-hard|MSCE UPS Class 7|2026|0|1|english-medium;medium|MSCE PSS Class 8|2026|0|1|english-medium;medium|MSCE PSS Class 8|2026|0|1|marathi-medium",
      "msse-en.fl-grammar.speech": "medium-hard|MSCE PSS Class 8|2021|0|1|english-medium;medium-hard|MSCE PSS Class 8|2022|0|1|english-medium;medium-hard|MSCE PSS Class 8|2025|0|1|english-medium;medium-hard|MSCE PSS Class 8|2026|0|1|english-medium;medium-hard|MSCE PSS Class 8|2026|0|1|marathi-medium;medium|MSCE PSS Class 8|2017|0|1|english-medium;medium|MSCE PSS Class 8|2018|0|1|english-medium",
      "msse-en.fl-grammar.transformation": "medium-hard|MSCE PSS Class 8|2018|0|1|english-medium;medium-hard|MSCE PSS Class 8|2024|0|1|english-medium;medium-hard|MSCE PSS Class 8|2025|0|1|english-medium;medium-hard|MSCE PSS Class 8|2026|0|1|english-medium;medium|MSCE PSS Class 8|2017|0|2|english-medium;medium|MSCE PSS Class 8|2019|1|1|english-medium;medium|MSCE PSS Class 8|2021|1|1|english-medium;medium|MSCE PSS Class 8|2022|0|1|english-medium",
      "msse-en.fl-grammar.voice": "hard|MSCE PSS Class 8|2018|0|1|english-medium;medium-hard|MSCE PSS Class 8|2021|0|1|english-medium;medium-hard|MSCE PSS Class 8|2022|0|1|english-medium;medium-hard|MSCE PSS Class 8|2024|0|1|english-medium;medium-hard|MSCE PSS Class 8|2026|0|1|marathi-medium;medium-hard|MSCE UPS Class 7|2026|0|1|english-medium;medium|MSCE PSS Class 8|2017|0|1|english-medium",
      "msse-en.fl-grammar.wh-questions": "medium-hard|MSCE PSS Class 8|2017|0|1|english-medium;medium-hard|MSCE PSS Class 8|2026|0|1|english-medium;medium|MSCE PSS Class 8|2019|0|1|english-medium;medium|MSCE PSS Class 8|2024|1|1|english-medium;medium|MSCE PSS Class 8|2025|1|1|english-medium;medium|MSCE PSS Class 8|2026|1|1|marathi-medium;medium|MSCE UPS Class 7|2026|0|2|english-medium",
      "msse-en.fl-language-study.clauses": "medium-hard|MSCE PSS Class 8|2017|0|1|english-medium;medium-hard|MSCE PSS Class 8|2021|0|1|english-medium;medium-hard|MSCE PSS Class 8|2024|0|1|english-medium;medium-hard|MSCE UPS Class 7|2026|0|1|english-medium;medium|MSCE PSS Class 8|2022|0|1|english-medium;medium|MSCE PSS Class 8|2023|0|1|english-medium",
      "msse-en.fl-language-study.figures-of-speech": "hard|MSCE PSS Class 8|2026|0|1|english-medium;medium-hard|MSCE PSS Class 8|2022|0|1|english-medium;medium-hard|MSCE PSS Class 8|2024|0|1|english-medium;medium-hard|MSCE UPS Class 7|2026|0|1|english-medium;medium|MSCE PSS Class 8|2017|1|1|english-medium;medium|MSCE PSS Class 8|2018|0|1|english-medium;medium|MSCE PSS Class 8|2019|0|1|english-medium;medium|MSCE UPS Class 7|2026|1|1|english-medium",
      "msse-en.fl-language-study.modals": "medium-hard|MSCE PSS Class 8|2019|0|1|english-medium;medium|MSCE PSS Class 8|2018|0|1|english-medium;medium|MSCE PSS Class 8|2023|1|1|english-medium;medium|MSCE PSS Class 8|2024|1|1|english-medium;medium|MSCE PSS Class 8|2025|1|1|english-medium;medium|MSCE PSS Class 8|2026|1|2|english-medium;medium|MSCE PSS Class 8|2026|1|1|marathi-medium",
      "msse-en.fl-language-study.parts-of-speech-tenses": "medium-hard|MSCE PSS Class 8|2018|0|1|english-medium;medium-hard|MSCE PSS Class 8|2021|0|2|english-medium;medium-hard|MSCE PSS Class 8|2022|0|1|english-medium;medium-hard|MSCE PSS Class 8|2024|2|1|english-medium;medium-hard|MSCE PSS Class 8|2026|0|1|marathi-medium;medium|MSCE PSS Class 8|2017|0|2|english-medium;medium|MSCE PSS Class 8|2019|0|1|english-medium;medium|MSCE PSS Class 8|2021|1|1|english-medium;medium|MSCE PSS Class 8|2023|1|1|english-medium;medium|MSCE PSS Class 8|2025|1|1|english-medium",
      "msse-en.fl-language-study.sentence-kinds": "medium-hard|MSCE PSS Class 8|2024|0|1|english-medium;medium-hard|MSCE UPS Class 7|2026|0|1|english-medium;medium|MSCE PSS Class 8|2023|1|1|english-medium;medium|MSCE PSS Class 8|2026|1|1|marathi-medium",
      "msse-en.fl-language-study.sentence-types": "hard|MSCE PSS Class 8|2019|2|1|english-medium;medium-hard|MSCE PSS Class 8|2018|0|1|english-medium;medium-hard|MSCE PSS Class 8|2021|0|1|english-medium;medium-hard|MSCE PSS Class 8|2022|0|1|english-medium;medium-hard|MSCE PSS Class 8|2025|0|1|english-medium;medium|MSCE PSS Class 8|2023|0|1|english-medium",
      "msse-en.fl-misc.charts": "medium|MSCE PSS Class 8|2022|1|1|english-medium;medium|MSCE PSS Class 8|2023|1|1|english-medium;medium|MSCE PSS Class 8|2026|1|1|marathi-medium;medium|MSCE UPS Class 7|2026|1|1|english-medium",
      "msse-en.fl-misc.loan-words": "medium-hard|MSCE PSS Class 8|2025|0|1|english-medium;medium|MSCE PSS Class 8|2017|1|1|english-medium;medium|MSCE PSS Class 8|2018|0|1|english-medium;medium|MSCE PSS Class 8|2021|1|1|english-medium;medium|MSCE PSS Class 8|2023|0|1|english-medium;medium|MSCE PSS Class 8|2024|1|1|english-medium;medium|MSCE PSS Class 8|2026|0|1|english-medium;medium|MSCE UPS Class 7|2026|1|1|english-medium",
      "msse-en.fl-reading.dialogues": "medium|MSCE PSS Class 8|2021|1|2|english-medium;medium|MSCE PSS Class 8|2022|0|1|english-medium;medium|MSCE PSS Class 8|2023|1|1|english-medium;medium|MSCE PSS Class 8|2024|1|2|english-medium;medium|MSCE PSS Class 8|2026|1|2|english-medium;medium|MSCE UPS Class 7|2026|0|1|english-medium",
      "msse-en.fl-reading.news": "medium-hard|MSCE PSS Class 8|2017|0|1|english-medium;medium|MSCE PSS Class 8|2017|0|1|english-medium;medium|MSCE PSS Class 8|2017|1|3|english-medium;medium|MSCE PSS Class 8|2018|0|2|english-medium;medium|MSCE PSS Class 8|2023|1|2|english-medium;medium|MSCE PSS Class 8|2025|1|1|english-medium;medium|MSCE PSS Class 8|2026|0|1|marathi-medium;medium|MSCE PSS Class 8|2026|1|1|marathi-medium;medium|MSCE UPS Class 7|2026|1|4|english-medium",
      "msse-en.fl-reading.notices": "medium-hard|MSCE PSS Class 8|2019|0|1|english-medium;medium-hard|MSCE PSS Class 8|2024|0|1|english-medium;medium-hard|MSCE PSS Class 8|2026|0|1|english-medium;medium|MSCE PSS Class 8|2017|1|3|english-medium;medium|MSCE PSS Class 8|2019|0|1|english-medium;medium|MSCE PSS Class 8|2019|1|5|english-medium;medium|MSCE PSS Class 8|2023|1|2|english-medium;medium|MSCE PSS Class 8|2024|1|2|english-medium;medium|MSCE PSS Class 8|2026|0|1|english-medium;medium|MSCE PSS Class 8|2026|1|2|english-medium;medium|MSCE UPS Class 7|2026|0|1|english-medium",
      "msse-en.fl-reading.poem": "medium-hard|MSCE PSS Class 8|2023|0|1|english-medium;medium|MSCE PSS Class 8|2018|1|1|english-medium;medium|MSCE PSS Class 8|2021|1|1|english-medium;medium|MSCE PSS Class 8|2022|0|1|english-medium;medium|MSCE PSS Class 8|2022|1|1|english-medium;medium|MSCE PSS Class 8|2023|1|1|english-medium;medium|MSCE PSS Class 8|2025|1|3|english-medium",
      "msse-en.fl-reading.prose": "medium-hard|MSCE PSS Class 8|2021|0|1|english-medium;medium|MSCE PSS Class 8|2017|1|3|english-medium;medium|MSCE PSS Class 8|2018|1|2|english-medium;medium|MSCE PSS Class 8|2021|0|1|english-medium;medium|MSCE PSS Class 8|2021|1|1|english-medium;medium|MSCE PSS Class 8|2022|1|1|english-medium;medium|MSCE PSS Class 8|2023|1|2|english-medium;medium|MSCE PSS Class 8|2024|1|3|english-medium;medium|MSCE PSS Class 8|2026|1|5|marathi-medium",
      "msse-en.fl-reading.quotations-extracts": "medium-hard|MSCE PSS Class 8|2018|0|1|english-medium;medium-hard|MSCE PSS Class 8|2026|0|1|english-medium;medium|MSCE PSS Class 8|2025|1|2|english-medium",
      "msse-en.fl-reading.write-up": "medium-hard|MSCE PSS Class 8|2026|0|1|english-medium;medium|MSCE PSS Class 8|2019|0|1|english-medium;medium|MSCE PSS Class 8|2019|1|1|english-medium;medium|MSCE PSS Class 8|2025|1|2|english-medium;medium|MSCE PSS Class 8|2026|1|1|english-medium;medium|MSCE UPS Class 7|2026|1|3|english-medium",
      "msse-en.fl-vocabulary.abbreviations": "medium|MSCE PSS Class 8|2018|0|1|english-medium;medium|MSCE PSS Class 8|2018|1|1|english-medium;medium|MSCE PSS Class 8|2021|0|1|english-medium;medium|MSCE PSS Class 8|2022|1|1|english-medium;medium|MSCE PSS Class 8|2023|1|1|english-medium;medium|MSCE PSS Class 8|2024|1|1|english-medium;medium|MSCE PSS Class 8|2026|1|1|english-medium;medium|MSCE UPS Class 7|2026|0|1|english-medium",
      "msse-en.fl-vocabulary.clue-words": "medium|MSCE PSS Class 8|2026|0|1|english-medium",
      "msse-en.fl-vocabulary.contextual-meaning": "hard|MSCE UPS Class 7|2026|0|1|english-medium;medium-hard|MSCE PSS Class 8|2023|0|1|english-medium;medium-hard|MSCE PSS Class 8|2025|0|1|english-medium;medium-hard|MSCE PSS Class 8|2026|0|1|english-medium;medium|MSCE PSS Class 8|2017|0|1|english-medium;medium|MSCE PSS Class 8|2018|0|1|english-medium;medium|MSCE PSS Class 8|2019|0|1|english-medium;medium|MSCE PSS Class 8|2021|0|2|english-medium;medium|MSCE PSS Class 8|2022|0|2|english-medium;medium|MSCE PSS Class 8|2026|1|1|marathi-medium;medium|MSCE UPS Class 7|2026|0|1|english-medium",
      "msse-en.fl-vocabulary.phrasal-verbs": "medium|MSCE PSS Class 8|2026|0|1|marathi-medium",
      "msse-en.fl-vocabulary.synonyms-antonyms": "medium-hard|MSCE PSS Class 8|2019|0|1|english-medium;medium-hard|MSCE PSS Class 8|2021|0|1|english-medium;medium|MSCE PSS Class 8|2017|1|1|english-medium;medium|MSCE PSS Class 8|2022|0|1|english-medium;medium|MSCE PSS Class 8|2022|1|1|english-medium;medium|MSCE PSS Class 8|2023|1|1|english-medium;medium|MSCE PSS Class 8|2024|0|1|english-medium;medium|MSCE PSS Class 8|2025|1|1|english-medium;medium|MSCE UPS Class 7|2026|1|1|english-medium",
      "msse-en.fl-vocabulary.word-building": "medium-hard|MSCE PSS Class 8|2019|0|1|english-medium;medium|MSCE PSS Class 8|2017|0|1|english-medium;medium|MSCE PSS Class 8|2023|0|1|english-medium;medium|MSCE PSS Class 8|2025|1|1|english-medium;medium|MSCE PSS Class 8|2026|1|1|english-medium;medium|MSCE PSS Class 8|2026|1|2|marathi-medium;medium|MSCE UPS Class 7|2026|0|1|english-medium",
      "msse-en.fl-word-games.crosswords": "medium-hard|MSCE PSS Class 8|2026|0|1|marathi-medium",
      "msse-en.fl-word-games.grid": "medium-hard|MSCE PSS Class 8|2022|0|1|english-medium",
      "msse-en.fl-word-games.riddles": "medium-hard|MSCE PSS Class 8|2026|0|1|english-medium;medium|MSCE PSS Class 8|2018|1|1|english-medium",
      "msse-en.fl-word-games.word-ladders": "hard|MSCE PSS Class 8|2025|0|1|english-medium",
      "msse-en.fl-word-games.word-register": "medium-hard|MSCE PSS Class 8|2019|0|1|english-medium;medium|MSCE PSS Class 8|2021|0|1|english-medium",
      "msse-en.fl-word-games.word-web": "medium-hard|MSCE PSS Class 8|2024|2|1|english-medium;medium-hard|MSCE PSS Class 8|2026|0|1|marathi-medium;medium|MSCE PSS Class 8|2022|1|1|english-medium;medium|MSCE PSS Class 8|2025|1|1|english-medium",
      "msse-en.tl-creative-writing.advertisements": "medium|MSCE PSS Class 8|2017|1|1|marathi-medium;medium|MSCE PSS Class 8|2018|1|1|marathi-medium;medium|MSCE PSS Class 8|2021|1|2|marathi-medium;medium|MSCE PSS Class 8|2024|1|2|marathi-medium;medium|MSCE UPS Class 7|2026|1|2|marathi-medium",
      "msse-en.tl-creative-writing.dialogue": "medium|MSCE PSS Class 8|2019|0|1|marathi-medium;medium|MSCE PSS Class 8|2019|1|1|marathi-medium;medium|MSCE PSS Class 8|2025|1|1|marathi-medium;medium|MSCE UPS Class 7|2026|0|1|marathi-medium",
      "msse-en.tl-creative-writing.email": "medium|MSCE PSS Class 8|2018|1|1|marathi-medium;medium|MSCE PSS Class 8|2021|1|1|marathi-medium;medium|MSCE PSS Class 8|2022|1|1|marathi-medium;medium|MSCE PSS Class 8|2025|1|1|marathi-medium",
      "msse-en.tl-creative-writing.news": "medium|MSCE PSS Class 8|2022|1|1|marathi-medium;medium|MSCE PSS Class 8|2023|1|2|marathi-medium;medium|MSCE PSS Class 8|2024|1|1|marathi-medium",
      "msse-en.tl-creative-writing.short-note": "medium|MSCE PSS Class 8|2017|0|1|marathi-medium;medium|MSCE PSS Class 8|2018|1|2|marathi-medium;medium|MSCE PSS Class 8|2025|1|1|marathi-medium",
      "msse-en.tl-creative-writing.slogans": "medium-hard|MSCE PSS Class 8|2019|0|1|marathi-medium;medium|MSCE PSS Class 8|2017|1|1|marathi-medium;medium|MSCE PSS Class 8|2021|1|1|marathi-medium;medium|MSCE PSS Class 8|2023|1|1|marathi-medium;medium|MSCE PSS Class 8|2024|1|1|marathi-medium;medium|MSCE PSS Class 8|2025|1|1|marathi-medium;medium|MSCE UPS Class 7|2026|0|1|marathi-medium",
      "msse-en.tl-creative-writing.stock-expressions": "medium-hard|MSCE PSS Class 8|2017|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2024|0|1|marathi-medium;medium|MSCE PSS Class 8|2017|1|1|marathi-medium;medium|MSCE PSS Class 8|2019|1|1|marathi-medium;medium|MSCE PSS Class 8|2021|1|1|marathi-medium",
      "msse-en.tl-creative-writing.websites": "medium|MSCE PSS Class 8|2018|1|1|marathi-medium;medium|MSCE PSS Class 8|2022|1|1|marathi-medium;medium|MSCE PSS Class 8|2023|1|1|marathi-medium",
      "msse-en.tl-grammar.degrees": "medium-hard|MSCE PSS Class 8|2021|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2024|0|1|marathi-medium;medium|MSCE PSS Class 8|2017|0|1|marathi-medium;medium|MSCE PSS Class 8|2018|0|1|marathi-medium;medium|MSCE PSS Class 8|2019|0|1|marathi-medium;medium|MSCE PSS Class 8|2022|0|1|marathi-medium;medium|MSCE PSS Class 8|2023|1|1|marathi-medium;medium|MSCE PSS Class 8|2025|1|1|marathi-medium;medium|MSCE UPS Class 7|2026|1|1|marathi-medium",
      "msse-en.tl-grammar.punctuation": "medium|MSCE UPS Class 7|2026|0|1|marathi-medium",
      "msse-en.tl-grammar.speech": "medium-hard|MSCE PSS Class 8|2019|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2021|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2022|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2025|0|1|marathi-medium;medium-hard|MSCE UPS Class 7|2026|0|1|marathi-medium;medium|MSCE PSS Class 8|2023|0|1|marathi-medium;medium|MSCE PSS Class 8|2024|3|1|marathi-medium",
      "msse-en.tl-language-study.modals": "medium|MSCE PSS Class 8|2018|0|1|marathi-medium;medium|MSCE PSS Class 8|2019|0|1|marathi-medium;medium|MSCE PSS Class 8|2022|0|1|marathi-medium;medium|MSCE PSS Class 8|2022|1|1|marathi-medium;medium|MSCE PSS Class 8|2023|0|1|marathi-medium;medium|MSCE PSS Class 8|2025|1|1|marathi-medium;medium|MSCE UPS Class 7|2026|0|1|marathi-medium",
      "msse-en.tl-language-study.parts-of-speech": "medium-hard|MSCE PSS Class 8|2022|0|2|marathi-medium;medium-hard|MSCE PSS Class 8|2024|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2025|0|1|marathi-medium;medium-hard|MSCE UPS Class 7|2026|0|2|marathi-medium;medium|MSCE PSS Class 8|2017|0|1|marathi-medium;medium|MSCE PSS Class 8|2017|1|2|marathi-medium;medium|MSCE PSS Class 8|2018|1|1|marathi-medium;medium|MSCE PSS Class 8|2019|0|1|marathi-medium;medium|MSCE PSS Class 8|2019|1|1|marathi-medium;medium|MSCE PSS Class 8|2021|1|1|marathi-medium;medium|MSCE PSS Class 8|2023|1|2|marathi-medium",
      "msse-en.tl-language-study.sentence-formation": "medium-hard|MSCE PSS Class 8|2018|0|2|marathi-medium;medium-hard|MSCE PSS Class 8|2025|0|1|marathi-medium;medium|MSCE PSS Class 8|2017|1|1|marathi-medium;medium|MSCE PSS Class 8|2018|0|1|marathi-medium;medium|MSCE PSS Class 8|2021|1|1|marathi-medium;medium|MSCE PSS Class 8|2022|0|1|marathi-medium;medium|MSCE PSS Class 8|2023|0|1|marathi-medium;medium|MSCE PSS Class 8|2024|1|2|marathi-medium;medium|MSCE UPS Class 7|2026|1|1|marathi-medium",
      "msse-en.tl-language-study.sentence-types": "medium|MSCE PSS Class 8|2018|1|1|marathi-medium;medium|MSCE PSS Class 8|2019|1|1|marathi-medium;medium|MSCE PSS Class 8|2021|1|1|marathi-medium;medium|MSCE PSS Class 8|2022|1|1|marathi-medium;medium|MSCE PSS Class 8|2023|1|1|marathi-medium;medium|MSCE PSS Class 8|2024|1|1|marathi-medium;medium|MSCE PSS Class 8|2025|1|1|marathi-medium",
      "msse-en.tl-language-study.tenses": "medium|MSCE PSS Class 8|2017|1|2|marathi-medium;medium|MSCE PSS Class 8|2018|0|1|marathi-medium;medium|MSCE PSS Class 8|2018|1|1|marathi-medium;medium|MSCE PSS Class 8|2019|0|3|marathi-medium;medium|MSCE PSS Class 8|2021|1|1|marathi-medium;medium|MSCE PSS Class 8|2022|1|1|marathi-medium;medium|MSCE PSS Class 8|2023|0|1|marathi-medium;medium|MSCE PSS Class 8|2024|1|1|marathi-medium;medium|MSCE PSS Class 8|2025|1|2|marathi-medium;medium|MSCE PSS Class 8|2025|3|1|marathi-medium;medium|MSCE UPS Class 7|2026|0|2|marathi-medium",
      "msse-en.tl-misc.clock": "medium-hard|MSCE PSS Class 8|2022|0|1|marathi-medium;medium|MSCE PSS Class 8|2021|1|1|marathi-medium;medium|MSCE PSS Class 8|2024|1|1|marathi-medium;medium|MSCE PSS Class 8|2025|1|1|marathi-medium;medium|MSCE UPS Class 7|2026|1|1|marathi-medium",
      "msse-en.tl-misc.games": "medium|MSCE PSS Class 8|2019|1|1|marathi-medium",
      "msse-en.tl-reading.prose": "medium-hard|MSCE PSS Class 8|2023|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2024|0|1|marathi-medium;medium-hard|MSCE UPS Class 7|2026|0|1|marathi-medium;medium|MSCE PSS Class 8|2017|1|3|marathi-medium;medium|MSCE PSS Class 8|2018|0|2|marathi-medium;medium|MSCE PSS Class 8|2018|1|3|marathi-medium;medium|MSCE PSS Class 8|2019|0|1|marathi-medium;medium|MSCE PSS Class 8|2019|1|3|marathi-medium;medium|MSCE PSS Class 8|2021|0|1|marathi-medium;medium|MSCE PSS Class 8|2021|1|3|marathi-medium;medium|MSCE PSS Class 8|2021|2|1|marathi-medium;medium|MSCE PSS Class 8|2022|0|1|marathi-medium;medium|MSCE PSS Class 8|2022|1|3|marathi-medium;medium|MSCE PSS Class 8|2023|1|4|marathi-medium;medium|MSCE PSS Class 8|2024|0|1|marathi-medium;medium|MSCE PSS Class 8|2024|1|3|marathi-medium;medium|MSCE PSS Class 8|2025|1|5|marathi-medium;medium|MSCE UPS Class 7|2026|0|1|marathi-medium;medium|MSCE UPS Class 7|2026|1|3|marathi-medium",
      "msse-en.tl-vocabulary.clue-words": "medium|MSCE PSS Class 8|2017|1|2|marathi-medium;medium|MSCE PSS Class 8|2017|2|1|marathi-medium;medium|MSCE PSS Class 8|2019|0|1|marathi-medium;medium|MSCE PSS Class 8|2021|0|1|marathi-medium;medium|MSCE PSS Class 8|2021|1|1|marathi-medium;medium|MSCE PSS Class 8|2022|1|4|marathi-medium;medium|MSCE PSS Class 8|2023|1|1|marathi-medium;medium|MSCE PSS Class 8|2024|1|1|marathi-medium;medium|MSCE PSS Class 8|2025|1|1|marathi-medium",
      "msse-en.tl-vocabulary.figures-of-speech": "medium|MSCE UPS Class 7|2026|0|1|marathi-medium",
      "msse-en.tl-vocabulary.homophones": "medium-hard|MSCE PSS Class 8|2023|2|1|marathi-medium;medium|MSCE PSS Class 8|2017|1|1|marathi-medium;medium|MSCE PSS Class 8|2018|1|1|marathi-medium;medium|MSCE PSS Class 8|2019|1|1|marathi-medium;medium|MSCE PSS Class 8|2024|1|1|marathi-medium;medium|MSCE PSS Class 8|2025|1|1|marathi-medium",
      "msse-en.tl-vocabulary.one-word": "medium|MSCE PSS Class 8|2021|1|1|marathi-medium;medium|MSCE PSS Class 8|2023|1|1|marathi-medium;medium|MSCE PSS Class 8|2024|1|1|marathi-medium",
      "msse-en.tl-vocabulary.phrases": "medium-hard|MSCE PSS Class 8|2024|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2025|0|1|marathi-medium;medium-hard|MSCE UPS Class 7|2026|0|1|marathi-medium;medium|MSCE PSS Class 8|2022|1|1|marathi-medium;medium|MSCE PSS Class 8|2023|1|1|marathi-medium;medium|MSCE UPS Class 7|2026|0|1|marathi-medium",
      "msse-en.tl-vocabulary.singular-plural-opposites": "medium|MSCE PSS Class 8|2017|1|1|marathi-medium;medium|MSCE PSS Class 8|2018|1|1|marathi-medium;medium|MSCE PSS Class 8|2019|1|1|marathi-medium;medium|MSCE PSS Class 8|2023|1|1|marathi-medium;medium|MSCE UPS Class 7|2026|0|1|marathi-medium",
      "msse-en.tl-vocabulary.word-formation": "medium|MSCE PSS Class 8|2018|0|1|marathi-medium;medium|MSCE PSS Class 8|2019|0|1|marathi-medium;medium|MSCE PSS Class 8|2022|0|1|marathi-medium;medium|MSCE PSS Class 8|2023|1|1|marathi-medium;medium|MSCE PSS Class 8|2024|1|1|marathi-medium;medium|MSCE PSS Class 8|2025|1|1|marathi-medium",
      "msse-en.tl-word-puzzles.crosswords-riddles": "hard|MSCE PSS Class 8|2023|2|1|marathi-medium;medium-hard|MSCE PSS Class 8|2018|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2024|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2025|0|1|marathi-medium;medium|MSCE PSS Class 8|2017|1|2|marathi-medium;medium|MSCE PSS Class 8|2019|1|1|marathi-medium;medium|MSCE PSS Class 8|2021|1|1|marathi-medium;medium|MSCE PSS Class 8|2022|0|1|marathi-medium;medium|MSCE PSS Class 8|2024|1|1|marathi-medium;medium|MSCE UPS Class 7|2026|1|1|marathi-medium",
      "msse-en.tl-word-puzzles.grid": "medium-hard|MSCE PSS Class 8|2019|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2021|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2022|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2023|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2025|0|1|marathi-medium;medium-hard|MSCE UPS Class 7|2026|0|1|marathi-medium;medium|MSCE PSS Class 8|2017|0|1|marathi-medium;medium|MSCE PSS Class 8|2018|0|1|marathi-medium",
      "msse-intel.analogy.alphabet": "hard|MSCE PSS Class 8|2019|0|1;hard|MSCE PSS Class 8|2023|2|1;hard|MSCE PSS Class 8|2024|0|1;hard|MSCE PSS Class 8|2025|0|1;hard|MSCE PSS Class 8|2026|0|2;medium-hard|MSCE PSS Class 8|2017|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2018|0|1;medium-hard|MSCE PSS Class 8|2021|0|1;medium-hard|MSCE PSS Class 8|2022|0|1;medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.analogy.figures": "hard|MSCE PSS Class 8|2017|0|1|marathi-medium;hard|MSCE PSS Class 8|2018|0|1;hard|MSCE PSS Class 8|2019|0|1;hard|MSCE PSS Class 8|2023|0|1;hard|MSCE PSS Class 8|2026|0|1;hard|MSCE UPS Class 7|2026|2|1;medium-hard|MSCE PSS Class 8|2022|0|1;medium-hard|MSCE PSS Class 8|2024|0|1;medium-hard|MSCE PSS Class 8|2025|0|1",
      "msse-intel.analogy.numbers": "hard|MSCE PSS Class 8|2018|0|1|english-medium;hard|MSCE PSS Class 8|2018|0|1|marathi-medium;hard|MSCE PSS Class 8|2019|0|1;hard|MSCE PSS Class 8|2022|2|1;hard|MSCE PSS Class 8|2023|0|1;hard|MSCE PSS Class 8|2024|2|1;hard|MSCE PSS Class 8|2025|0|1;hard|MSCE PSS Class 8|2026|0|1;hard|MSCE UPS Class 7|2026|0|2;medium-hard|MSCE PSS Class 8|2017|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2021|0|1;medium|MSCE PSS Class 8|2021|2|1",
      "msse-intel.analogy.words": "hard|MSCE PSS Class 8|2019|0|1|marathi-medium;hard|MSCE PSS Class 8|2019|2|1|english-medium;hard|MSCE PSS Class 8|2025|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2017|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2018|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2021|2|1|marathi-medium;medium-hard|MSCE PSS Class 8|2023|0|1|english-medium;medium-hard|MSCE PSS Class 8|2023|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2024|0|1|english-medium;medium-hard|MSCE PSS Class 8|2024|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2025|0|1|english-medium;medium-hard|MSCE PSS Class 8|2026|2|1;medium-hard|MSCE UPS Class 7|2026|0|1;medium|MSCE PSS Class 8|2017|0|1|marathi-medium;medium|MSCE PSS Class 8|2021|1|1|english-medium;medium|MSCE PSS Class 8|2022|0|1;medium|MSCE PSS Class 8|2022|0|2|english-medium;medium|MSCE PSS Class 8|2022|0|2|marathi-medium;medium|MSCE PSS Class 8|2023|1|1;medium|MSCE PSS Class 8|2024|1|1;medium|MSCE PSS Class 8|2025|1|1",
      "msse-intel.classification.alphabet": "hard|MSCE PSS Class 8|2018|0|1;hard|MSCE PSS Class 8|2019|0|1;hard|MSCE PSS Class 8|2023|0|1;hard|MSCE PSS Class 8|2024|0|1;hard|MSCE PSS Class 8|2026|0|1;hard|MSCE UPS Class 7|2026|0|2;medium-hard|MSCE PSS Class 8|2017|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2021|0|1;medium-hard|MSCE PSS Class 8|2022|0|1;medium-hard|MSCE PSS Class 8|2025|0|1",
      "msse-intel.classification.figures": "hard|MSCE PSS Class 8|2019|0|1;hard|MSCE PSS Class 8|2021|0|1;hard|MSCE PSS Class 8|2024|2|1;hard|MSCE PSS Class 8|2025|0|1;hard|MSCE UPS Class 7|2026|0|1;medium-hard|MSCE PSS Class 8|2017|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2023|0|1;medium-hard|MSCE PSS Class 8|2026|0|1;medium|MSCE PSS Class 8|2019|0|1;medium|MSCE PSS Class 8|2022|0|1",
      "msse-intel.classification.numbers": "hard|MSCE PSS Class 8|2019|0|2;hard|MSCE PSS Class 8|2022|0|1;hard|MSCE PSS Class 8|2024|0|2;hard|MSCE PSS Class 8|2025|0|1;hard|MSCE PSS Class 8|2026|0|1;hard|MSCE UPS Class 7|2026|0|1;medium-hard|MSCE PSS Class 8|2017|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2018|0|2;medium-hard|MSCE PSS Class 8|2021|0|1;medium-hard|MSCE PSS Class 8|2022|0|1;medium-hard|MSCE PSS Class 8|2023|2|1",
      "msse-intel.classification.words": "hard|MSCE PSS Class 8|2023|0|1|english-medium;hard|MSCE PSS Class 8|2023|0|1|marathi-medium;hard|MSCE PSS Class 8|2025|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2018|0|1;medium-hard|MSCE PSS Class 8|2021|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2025|0|1|english-medium;medium-hard|MSCE PSS Class 8|2026|0|1;medium-hard|MSCE PSS Class 8|2026|0|2|english-medium;medium-hard|MSCE PSS Class 8|2026|0|1|marathi-medium;medium|MSCE PSS Class 8|2017|0|1|marathi-medium;medium|MSCE PSS Class 8|2019|1|1;medium|MSCE PSS Class 8|2021|1|1;medium|MSCE PSS Class 8|2021|1|1|english-medium;medium|MSCE PSS Class 8|2022|0|1|english-medium;medium|MSCE PSS Class 8|2022|0|1|marathi-medium;medium|MSCE PSS Class 8|2023|1|1|english-medium;medium|MSCE PSS Class 8|2023|1|1|marathi-medium;medium|MSCE PSS Class 8|2024|1|1;medium|MSCE PSS Class 8|2025|1|1;medium|MSCE UPS Class 7|2026|1|1",
      "msse-intel.coding.figures": "hard|MSCE PSS Class 8|2018|0|1;hard|MSCE PSS Class 8|2018|0|1|marathi-medium;hard|MSCE PSS Class 8|2019|0|1;hard|MSCE PSS Class 8|2024|0|1;hard|MSCE UPS Class 7|2026|0|1|english-medium;hard|MSCE UPS Class 7|2026|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2022|0|1;medium-hard|MSCE PSS Class 8|2024|0|2|english-medium",
      "msse-intel.coding.letters": "hard|MSCE PSS Class 8|2018|0|1;hard|MSCE PSS Class 8|2019|0|1;hard|MSCE PSS Class 8|2023|0|1|english-medium;hard|MSCE PSS Class 8|2023|0|1|marathi-medium;hard|MSCE PSS Class 8|2025|0|2|english-medium;hard|MSCE PSS Class 8|2025|0|2|marathi-medium;medium-hard|MSCE PSS Class 8|2018|0|1;medium-hard|MSCE PSS Class 8|2021|0|1|english-medium;medium-hard|MSCE PSS Class 8|2021|0|3|marathi-medium;medium-hard|MSCE PSS Class 8|2022|0|1|english-medium;medium-hard|MSCE PSS Class 8|2022|0|2|marathi-medium;medium-hard|MSCE PSS Class 8|2023|0|1;medium-hard|MSCE PSS Class 8|2023|0|1|english-medium;medium-hard|MSCE PSS Class 8|2023|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2026|0|1;medium-hard|MSCE UPS Class 7|2026|0|1|english-medium;medium-hard|MSCE UPS Class 7|2026|0|1|marathi-medium;medium|MSCE PSS Class 8|2017|1|1|marathi-medium;medium|MSCE PSS Class 8|2018|1|1;medium|MSCE PSS Class 8|2021|0|1|english-medium;medium|MSCE PSS Class 8|2022|0|1;medium|MSCE PSS Class 8|2022|1|1|english-medium",
      "msse-intel.coding.numbers": "hard|MSCE PSS Class 8|2025|0|1;hard|MSCE PSS Class 8|2026|0|2|english-medium;hard|MSCE PSS Class 8|2026|0|2|marathi-medium;medium-hard|MSCE PSS Class 8|2017|0|2|marathi-medium;medium-hard|MSCE PSS Class 8|2024|0|2|marathi-medium;medium-hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.comprehension.alphabet": "hard|MSCE PSS Class 8|2017|0|2|marathi-medium;hard|MSCE PSS Class 8|2019|0|1;hard|MSCE PSS Class 8|2023|0|2;hard|MSCE PSS Class 8|2023|0|1|marathi-medium;hard|MSCE PSS Class 8|2024|0|2;hard|MSCE PSS Class 8|2024|0|1|english-medium;hard|MSCE PSS Class 8|2024|0|1|marathi-medium;hard|MSCE PSS Class 8|2025|0|1;hard|MSCE PSS Class 8|2026|0|3;hard|MSCE PSS Class 8|2026|0|1|marathi-medium;hard|MSCE UPS Class 7|2026|0|2;hard|MSCE UPS Class 7|2026|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2017|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2017|2|1|marathi-medium;medium-hard|MSCE PSS Class 8|2018|0|1;medium-hard|MSCE PSS Class 8|2018|0|1|english-medium;medium-hard|MSCE PSS Class 8|2018|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2019|0|1;medium-hard|MSCE PSS Class 8|2019|0|1|english-medium;medium-hard|MSCE PSS Class 8|2019|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2021|0|2;medium-hard|MSCE PSS Class 8|2021|0|1|english-medium;medium-hard|MSCE PSS Class 8|2021|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2023|0|1|english-medium;medium-hard|MSCE PSS Class 8|2024|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2025|0|1;medium-hard|MSCE PSS Class 8|2025|0|1|english-medium;medium-hard|MSCE PSS Class 8|2025|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2026|0|1|english-medium;medium-hard|MSCE PSS Class 8|2026|0|1|marathi-medium;medium-hard|MSCE UPS Class 7|2026|0|2|english-medium;medium-hard|MSCE UPS Class 7|2026|0|1|marathi-medium;medium|MSCE PSS Class 8|2022|0|1|marathi-medium;medium|MSCE PSS Class 8|2022|1|1|english-medium;medium|MSCE PSS Class 8|2024|1|1|english-medium",
      "msse-intel.comprehension.instructions": "hard|MSCE PSS Class 8|2023|0|1;hard|MSCE PSS Class 8|2025|0|1|english-medium;hard|MSCE PSS Class 8|2025|0|2|marathi-medium;medium-hard|MSCE PSS Class 8|2018|0|1;medium-hard|MSCE PSS Class 8|2019|0|1;medium-hard|MSCE PSS Class 8|2021|0|1;medium-hard|MSCE PSS Class 8|2023|0|1|english-medium;medium-hard|MSCE PSS Class 8|2023|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2024|0|1;medium-hard|MSCE PSS Class 8|2025|0|1|english-medium;medium|MSCE PSS Class 8|2021|1|1;medium|MSCE PSS Class 8|2022|1|1",
      "msse-intel.figure-analysis.complete-figure": "hard|MSCE PSS Class 8|2018|0|1;hard|MSCE PSS Class 8|2019|0|1;hard|MSCE PSS Class 8|2023|0|1;hard|MSCE PSS Class 8|2024|0|1;hard|MSCE PSS Class 8|2024|2|1;hard|MSCE UPS Class 7|2026|0|2;medium-hard|MSCE PSS Class 8|2017|0|2|marathi-medium;medium-hard|MSCE PSS Class 8|2018|0|1;medium-hard|MSCE PSS Class 8|2021|0|1;medium-hard|MSCE PSS Class 8|2022|0|1;medium-hard|MSCE PSS Class 8|2025|0|1;medium-hard|MSCE PSS Class 8|2026|0|1",
      "msse-intel.figure-analysis.hidden-figure": "hard|MSCE PSS Class 8|2019|2|1|english-medium;hard|MSCE PSS Class 8|2023|0|1;hard|MSCE PSS Class 8|2024|0|1;hard|MSCE PSS Class 8|2025|0|1;hard|MSCE PSS Class 8|2026|0|1;hard|MSCE UPS Class 7|2026|0|1;medium-hard|MSCE PSS Class 8|2017|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2021|0|1;medium-hard|MSCE PSS Class 8|2022|0|1;medium|MSCE PSS Class 8|2018|0|1",
      "msse-intel.figure-analysis.identical-figure": "hard|MSCE PSS Class 8|2019|0|1;hard|MSCE PSS Class 8|2023|0|2;medium-hard|MSCE PSS Class 8|2017|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2019|0|1;medium-hard|MSCE PSS Class 8|2024|0|2;medium-hard|MSCE PSS Class 8|2025|0|1;medium-hard|MSCE PSS Class 8|2026|0|1;medium|MSCE PSS Class 8|2018|1|1;medium|MSCE PSS Class 8|2021|0|1;medium|MSCE PSS Class 8|2022|0|2;medium|MSCE UPS Class 7|2026|0|1",
      "msse-intel.figure-analysis.paper-folding": "hard|MSCE PSS Class 8|2017|0|1|marathi-medium;hard|MSCE PSS Class 8|2019|0|1;hard|MSCE PSS Class 8|2021|0|2;hard|MSCE PSS Class 8|2023|0|1;hard|MSCE PSS Class 8|2024|0|1;hard|MSCE PSS Class 8|2025|0|2;hard|MSCE PSS Class 8|2026|0|2;hard|MSCE UPS Class 7|2026|0|1;medium-hard|MSCE PSS Class 8|2022|0|1;medium|MSCE PSS Class 8|2018|1|1",
      "msse-intel.like-terms.figures": "hard|MSCE UPS Class 7|2026|0|1",
      "msse-intel.like-terms.numbers": "hard|MSCE UPS Class 7|2026|0|1;medium-hard|MSCE PSS Class 8|2017|0|1|marathi-medium",
      "msse-intel.like-terms.words": "medium-hard|MSCE UPS Class 7|2026|0|1|marathi-medium;medium|MSCE UPS Class 7|2026|1|1|english-medium",
      "msse-intel.logic.counting-figures": "hard|MSCE PSS Class 8|2017|0|1|marathi-medium;hard|MSCE PSS Class 8|2019|0|1;hard|MSCE PSS Class 8|2019|2|1;hard|MSCE PSS Class 8|2021|0|1;hard|MSCE PSS Class 8|2022|0|2;hard|MSCE PSS Class 8|2023|0|1;hard|MSCE PSS Class 8|2024|0|1;hard|MSCE PSS Class 8|2025|2|1;hard|MSCE PSS Class 8|2026|0|2;hard|MSCE UPS Class 7|2026|0|1;medium-hard|MSCE PSS Class 8|2021|0|1;medium-hard|MSCE PSS Class 8|2023|0|1;medium-hard|MSCE PSS Class 8|2025|0|1;medium|MSCE PSS Class 8|2018|0|2",
      "msse-intel.logic.verbal": "hard|MSCE PSS Class 8|2024|2|1;hard|MSCE PSS Class 8|2026|0|1;hard|MSCE UPS Class 7|2026|0|1;medium-hard|MSCE PSS Class 8|2019|0|2;medium-hard|MSCE PSS Class 8|2019|0|1|english-medium;medium-hard|MSCE PSS Class 8|2019|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2021|0|1;medium-hard|MSCE PSS Class 8|2022|0|1;medium-hard|MSCE PSS Class 8|2022|0|2|marathi-medium;medium-hard|MSCE PSS Class 8|2023|0|1;medium-hard|MSCE PSS Class 8|2025|0|1;medium-hard|MSCE PSS Class 8|2026|0|2;medium|MSCE PSS Class 8|2022|1|1|english-medium",
      "msse-intel.mirror-image.figures": "hard|MSCE PSS Class 8|2019|0|1;medium-hard|MSCE PSS Class 8|2023|0|1;medium-hard|MSCE PSS Class 8|2024|0|1;medium-hard|MSCE PSS Class 8|2025|0|1;medium-hard|MSCE PSS Class 8|2026|0|1;medium-hard|MSCE UPS Class 7|2026|0|1;medium|MSCE PSS Class 8|2018|0|1;medium|MSCE PSS Class 8|2021|0|1;medium|MSCE PSS Class 8|2022|0|2",
      "msse-intel.mirror-image.letters": "medium-hard|MSCE PSS Class 8|2017|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2019|0|1;medium|MSCE PSS Class 8|2026|0|1",
      "msse-intel.mirror-image.numbers": "medium-hard|MSCE PSS Class 8|2017|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2018|0|1;medium|MSCE PSS Class 8|2025|1|1;medium|MSCE UPS Class 7|2026|0|1",
      "msse-intel.puzzles.calendar": "hard|MSCE PSS Class 8|2018|0|1;hard|MSCE PSS Class 8|2019|0|1|english-medium;hard|MSCE PSS Class 8|2021|0|1;hard|MSCE PSS Class 8|2022|0|1;hard|MSCE PSS Class 8|2023|0|1;hard|MSCE PSS Class 8|2024|0|1;hard|MSCE PSS Class 8|2025|0|2;hard|MSCE PSS Class 8|2026|0|1;hard|MSCE UPS Class 7|2026|0|1;medium-hard|MSCE PSS Class 8|2017|0|1|marathi-medium",
      "msse-intel.puzzles.directions": "hard|MSCE PSS Class 8|2019|0|1;hard|MSCE PSS Class 8|2022|0|1;hard|MSCE PSS Class 8|2024|0|1;hard|MSCE PSS Class 8|2026|0|2;hard|MSCE UPS Class 7|2026|0|1;medium-hard|MSCE PSS Class 8|2017|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2018|0|1;medium-hard|MSCE PSS Class 8|2021|0|1;medium-hard|MSCE PSS Class 8|2023|0|1;medium-hard|MSCE PSS Class 8|2025|0|1",
      "msse-intel.puzzles.math-puzzles": "hard|MSCE PSS Class 8|2017|0|1|marathi-medium;hard|MSCE UPS Class 7|2026|0|2;medium-hard|MSCE PSS Class 8|2017|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2018|0|1;medium-hard|MSCE PSS Class 8|2019|0|1;medium-hard|MSCE PSS Class 8|2021|0|1;medium-hard|MSCE PSS Class 8|2023|0|2;medium-hard|MSCE UPS Class 7|2026|0|1;medium|MSCE PSS Class 8|2018|0|1;medium|MSCE PSS Class 8|2022|1|1;medium|MSCE PSS Class 8|2024|0|1",
      "msse-intel.puzzles.number-rule": "hard|MSCE PSS Class 8|2017|0|1|marathi-medium;hard|MSCE PSS Class 8|2018|0|2;hard|MSCE PSS Class 8|2019|0|1;hard|MSCE PSS Class 8|2019|2|1;hard|MSCE PSS Class 8|2021|2|1;hard|MSCE PSS Class 8|2022|0|1;hard|MSCE PSS Class 8|2023|0|2;hard|MSCE PSS Class 8|2024|0|2;hard|MSCE PSS Class 8|2024|2|1;hard|MSCE PSS Class 8|2025|0|3;hard|MSCE PSS Class 8|2026|0|2;hard|MSCE UPS Class 7|2026|0|2;medium-hard|MSCE PSS Class 8|2017|0|2|marathi-medium;medium-hard|MSCE PSS Class 8|2018|0|1;medium-hard|MSCE PSS Class 8|2018|2|1;medium-hard|MSCE PSS Class 8|2021|0|2;medium-hard|MSCE PSS Class 8|2022|0|1",
      "msse-intel.puzzles.queue-position": "hard|MSCE PSS Class 8|2018|0|1|marathi-medium;hard|MSCE PSS Class 8|2019|0|1|marathi-medium;hard|MSCE PSS Class 8|2023|0|1;hard|MSCE PSS Class 8|2024|0|1;hard|MSCE PSS Class 8|2025|0|1;hard|MSCE PSS Class 8|2026|0|1;hard|MSCE UPS Class 7|2026|0|1;medium-hard|MSCE PSS Class 8|2017|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2021|0|1",
      "msse-intel.puzzles.venn": "hard|MSCE PSS Class 8|2025|2|1;hard|MSCE UPS Class 7|2026|0|2;medium-hard|MSCE PSS Class 8|2017|0|2|marathi-medium;medium-hard|MSCE PSS Class 8|2018|0|1;medium-hard|MSCE PSS Class 8|2019|0|2;medium-hard|MSCE PSS Class 8|2021|0|1;medium-hard|MSCE PSS Class 8|2022|0|2;medium-hard|MSCE PSS Class 8|2023|0|1;medium-hard|MSCE PSS Class 8|2026|0|1;medium|MSCE PSS Class 8|2021|1|1;medium|MSCE PSS Class 8|2023|1|1;medium|MSCE PSS Class 8|2024|1|2;medium|MSCE PSS Class 8|2025|0|1",
      "msse-intel.pyramids.letters": "hard|MSCE PSS Class 8|2019|0|3;hard|MSCE PSS Class 8|2025|0|2;hard|MSCE PSS Class 8|2026|0|3;medium-hard|MSCE PSS Class 8|2025|0|1",
      "msse-intel.pyramids.numbers": "hard|MSCE PSS Class 8|2017|0|2|marathi-medium;hard|MSCE PSS Class 8|2018|0|1;hard|MSCE PSS Class 8|2018|2|2;hard|MSCE PSS Class 8|2021|0|2;hard|MSCE PSS Class 8|2023|0|3;hard|MSCE PSS Class 8|2024|0|2;hard|MSCE PSS Class 8|2024|2|1;medium-hard|MSCE PSS Class 8|2017|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2021|0|1",
      "msse-intel.pyramids.signs": "hard|MSCE PSS Class 8|2022|0|1;hard|MSCE UPS Class 7|2026|0|2",
      "msse-intel.rhythm.letters": "hard|MSCE PSS Class 8|2018|0|1;hard|MSCE PSS Class 8|2019|0|1;hard|MSCE PSS Class 8|2025|2|1;medium-hard|MSCE PSS Class 8|2017|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2021|0|1;medium-hard|MSCE PSS Class 8|2022|0|1;medium-hard|MSCE PSS Class 8|2023|0|1;medium-hard|MSCE PSS Class 8|2024|0|1;medium|MSCE PSS Class 8|2026|1|1",
      "msse-intel.rhythm.numbers": "hard|MSCE PSS Class 8|2024|0|1;hard|MSCE PSS Class 8|2026|0|1;hard|MSCE UPS Class 7|2026|0|1;medium-hard|MSCE PSS Class 8|2017|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2018|0|1;medium-hard|MSCE PSS Class 8|2019|0|1;medium-hard|MSCE PSS Class 8|2023|0|1;medium-hard|MSCE PSS Class 8|2025|0|1;medium|MSCE PSS Class 8|2021|1|1",
      "msse-intel.rhythm.signs": "hard|MSCE PSS Class 8|2017|0|1|marathi-medium;hard|MSCE PSS Class 8|2018|0|1;hard|MSCE PSS Class 8|2019|0|1;hard|MSCE PSS Class 8|2021|0|1;hard|MSCE PSS Class 8|2023|0|1;hard|MSCE PSS Class 8|2024|0|1;hard|MSCE PSS Class 8|2025|0|1;hard|MSCE PSS Class 8|2026|0|1;hard|MSCE UPS Class 7|2026|0|1;medium-hard|MSCE PSS Class 8|2022|0|1;medium-hard|MSCE PSS Class 8|2023|0|1;medium-hard|MSCE PSS Class 8|2025|0|1",
      "msse-intel.series.alphabet": "hard|MSCE PSS Class 8|2021|0|1;hard|MSCE PSS Class 8|2023|0|1;hard|MSCE PSS Class 8|2026|0|1;medium-hard|MSCE PSS Class 8|2021|0|1;medium-hard|MSCE PSS Class 8|2022|0|1;medium-hard|MSCE PSS Class 8|2024|0|1;medium-hard|MSCE UPS Class 7|2026|0|1;medium|MSCE PSS Class 8|2025|0|2",
      "msse-intel.series.figures": "hard|MSCE PSS Class 8|2017|0|2|marathi-medium;hard|MSCE PSS Class 8|2018|0|1;hard|MSCE PSS Class 8|2019|0|1;hard|MSCE PSS Class 8|2021|0|2;hard|MSCE PSS Class 8|2022|0|2;hard|MSCE PSS Class 8|2023|0|1;hard|MSCE PSS Class 8|2024|0|2;hard|MSCE PSS Class 8|2025|0|1;hard|MSCE PSS Class 8|2026|0|1;hard|MSCE UPS Class 7|2026|0|1;medium-hard|MSCE PSS Class 8|2018|0|1;medium-hard|MSCE PSS Class 8|2026|0|1",
      "msse-intel.series.numbers": "hard|MSCE PSS Class 8|2019|0|1;hard|MSCE PSS Class 8|2022|0|1;hard|MSCE PSS Class 8|2023|0|1;hard|MSCE PSS Class 8|2024|0|2;hard|MSCE PSS Class 8|2025|0|1;hard|MSCE PSS Class 8|2026|0|2;hard|MSCE UPS Class 7|2026|0|2;medium-hard|MSCE PSS Class 8|2017|0|2|marathi-medium;medium-hard|MSCE PSS Class 8|2018|0|1;medium-hard|MSCE PSS Class 8|2019|0|1;medium-hard|MSCE PSS Class 8|2021|0|1;medium-hard|MSCE PSS Class 8|2023|0|1;medium|MSCE PSS Class 8|2018|0|1",
      "msse-intel.series.wrong-term": "hard|MSCE PSS Class 8|2021|0|1;hard|MSCE PSS Class 8|2024|0|1;hard|MSCE PSS Class 8|2026|0|1;hard|MSCE UPS Class 7|2026|0|1;medium-hard|MSCE PSS Class 8|2017|0|2|marathi-medium;medium-hard|MSCE PSS Class 8|2018|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2022|0|1;medium-hard|MSCE PSS Class 8|2023|0|1;medium|MSCE PSS Class 8|2018|0|1;medium|MSCE PSS Class 8|2025|0|1",
      "msse-intel.water-image.figures": "medium-hard|MSCE PSS Class 8|2017|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2022|0|1;medium-hard|MSCE PSS Class 8|2023|0|1;medium-hard|MSCE PSS Class 8|2024|0|2;medium-hard|MSCE PSS Class 8|2026|0|1;medium|MSCE PSS Class 8|2021|0|1;medium|MSCE PSS Class 8|2025|0|1;medium|MSCE UPS Class 7|2026|0|1",
      "msse-intel.water-image.letters": "medium-hard|MSCE PSS Class 8|2018|0|1;medium-hard|MSCE UPS Class 7|2026|0|1;medium|MSCE PSS Class 8|2021|0|1;medium|MSCE PSS Class 8|2023|0|1",
      "msse-intel.water-image.numbers": "medium-hard|MSCE PSS Class 8|2019|0|1",
      "msse-math.algebra.expressions": "hard|MSCE PSS Class 8|2023|0|1;hard|MSCE PSS Class 8|2025|0|1;medium-hard|MSCE PSS Class 8|2019|0|1;medium-hard|MSCE PSS Class 8|2022|0|1;medium-hard|MSCE PSS Class 8|2023|0|1;medium-hard|MSCE PSS Class 8|2024|0|1;medium-hard|MSCE PSS Class 8|2025|0|1;medium-hard|MSCE PSS Class 8|2026|0|2;medium|MSCE PSS Class 8|2017|0|2;medium|MSCE PSS Class 8|2017|1|1;medium|MSCE PSS Class 8|2018|0|1;medium|MSCE PSS Class 8|2018|1|2;medium|MSCE PSS Class 8|2019|1|1;medium|MSCE PSS Class 8|2021|1|3;medium|MSCE PSS Class 8|2022|0|1;medium|MSCE PSS Class 8|2022|1|1;medium|MSCE PSS Class 8|2023|0|1;medium|MSCE PSS Class 8|2024|1|1;medium|MSCE PSS Class 8|2025|1|2;medium|MSCE PSS Class 8|2026|1|2;medium|MSCE UPS Class 7|2026|1|1",
      "msse-math.algebra.identities": "hard|MSCE PSS Class 8|2017|0|1;hard|MSCE PSS Class 8|2018|0|1;hard|MSCE PSS Class 8|2019|0|1|english-medium;hard|MSCE PSS Class 8|2019|0|1|marathi-medium;hard|MSCE PSS Class 8|2023|0|3;hard|MSCE PSS Class 8|2024|0|2;hard|MSCE PSS Class 8|2026|0|1;medium-hard|MSCE PSS Class 8|2017|0|2;medium-hard|MSCE PSS Class 8|2018|0|1;medium-hard|MSCE PSS Class 8|2019|0|3;medium-hard|MSCE PSS Class 8|2021|0|4;medium-hard|MSCE PSS Class 8|2022|0|3;medium-hard|MSCE PSS Class 8|2024|0|1;medium-hard|MSCE PSS Class 8|2025|0|2;medium-hard|MSCE PSS Class 8|2026|0|1;medium-hard|MSCE UPS Class 7|2026|0|2;medium|MSCE PSS Class 8|2018|0|1;medium|MSCE PSS Class 8|2019|0|2;medium|MSCE PSS Class 8|2023|0|1;medium|MSCE PSS Class 8|2024|0|1;medium|MSCE PSS Class 8|2024|1|2;medium|MSCE PSS Class 8|2025|0|1;medium|MSCE PSS Class 8|2026|1|1;medium|MSCE UPS Class 7|2026|0|2;medium|MSCE UPS Class 7|2026|1|1",
      "msse-math.algebra.linear-equations": "hard|MSCE PSS Class 8|2023|0|1;hard|MSCE PSS Class 8|2024|0|1;medium-hard|MSCE PSS Class 8|2018|0|1;medium-hard|MSCE PSS Class 8|2019|2|1;medium-hard|MSCE PSS Class 8|2023|0|1;medium-hard|MSCE PSS Class 8|2026|0|2;medium|MSCE PSS Class 8|2017|0|2;medium|MSCE PSS Class 8|2018|0|2;medium|MSCE PSS Class 8|2019|0|1;medium|MSCE PSS Class 8|2021|0|1;medium|MSCE PSS Class 8|2022|1|2;medium|MSCE PSS Class 8|2026|0|1;medium|MSCE UPS Class 7|2026|1|2",
      "msse-math.applied.percentage": "hard|MSCE PSS Class 8|2017|0|1;hard|MSCE UPS Class 7|2026|0|1;medium-hard|MSCE PSS Class 8|2017|0|2;medium-hard|MSCE PSS Class 8|2018|0|2;medium-hard|MSCE PSS Class 8|2019|0|4;medium-hard|MSCE PSS Class 8|2021|0|2;medium-hard|MSCE PSS Class 8|2022|0|3;medium-hard|MSCE PSS Class 8|2023|0|4;medium-hard|MSCE PSS Class 8|2024|0|1;medium-hard|MSCE PSS Class 8|2025|0|2;medium-hard|MSCE PSS Class 8|2026|0|3;medium|MSCE PSS Class 8|2017|0|1;medium|MSCE PSS Class 8|2018|0|1;medium|MSCE PSS Class 8|2019|0|1;medium|MSCE PSS Class 8|2021|0|1;medium|MSCE PSS Class 8|2022|0|1;medium|MSCE PSS Class 8|2024|0|1;medium|MSCE PSS Class 8|2024|1|1;medium|MSCE PSS Class 8|2026|0|1;medium|MSCE UPS Class 7|2026|1|1",
      "msse-math.applied.profit-loss": "hard|MSCE PSS Class 8|2025|0|1;hard|MSCE UPS Class 7|2026|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2018|0|2;medium-hard|MSCE PSS Class 8|2023|0|2;medium-hard|MSCE PSS Class 8|2024|0|2;medium-hard|MSCE PSS Class 8|2025|0|2;medium-hard|MSCE PSS Class 8|2026|0|2;medium-hard|MSCE UPS Class 7|2026|0|2;medium|MSCE PSS Class 8|2017|0|1;medium|MSCE PSS Class 8|2017|1|2;medium|MSCE PSS Class 8|2018|0|1;medium|MSCE PSS Class 8|2019|0|1;medium|MSCE PSS Class 8|2021|0|3;medium|MSCE PSS Class 8|2022|0|2;medium|MSCE PSS Class 8|2022|1|1;medium|MSCE PSS Class 8|2025|0|1;medium|MSCE PSS Class 8|2025|1|1;medium|MSCE PSS Class 8|2026|0|1",
      "msse-math.applied.simple-interest": "hard|MSCE PSS Class 8|2019|0|1;hard|MSCE PSS Class 8|2021|0|1;hard|MSCE PSS Class 8|2023|0|1;hard|MSCE PSS Class 8|2024|0|1;hard|MSCE PSS Class 8|2025|0|1;hard|MSCE UPS Class 7|2026|0|1;medium-hard|MSCE PSS Class 8|2018|0|1;medium-hard|MSCE PSS Class 8|2023|0|1;medium-hard|MSCE PSS Class 8|2024|0|2;medium-hard|MSCE PSS Class 8|2025|0|2;medium-hard|MSCE PSS Class 8|2026|0|1;medium-hard|MSCE UPS Class 7|2026|0|1;medium|MSCE PSS Class 8|2017|1|1;medium|MSCE PSS Class 8|2019|0|1;medium|MSCE PSS Class 8|2022|0|1",
      "msse-math.geometry.basic-concepts": "hard|MSCE PSS Class 8|2024|0|2;hard|MSCE PSS Class 8|2026|0|1;medium-hard|MSCE PSS Class 8|2017|0|2;medium-hard|MSCE PSS Class 8|2019|0|2;medium-hard|MSCE PSS Class 8|2022|0|1;medium-hard|MSCE PSS Class 8|2023|0|2;medium-hard|MSCE PSS Class 8|2025|0|1;medium-hard|MSCE PSS Class 8|2026|0|1;medium|MSCE PSS Class 8|2021|0|2;medium|MSCE PSS Class 8|2021|1|1;medium|MSCE PSS Class 8|2022|0|1;medium|MSCE UPS Class 7|2026|0|2",
      "msse-math.geometry.circle-arcs": "hard|MSCE PSS Class 8|2019|0|1;hard|MSCE PSS Class 8|2023|0|1;hard|MSCE PSS Class 8|2024|0|2;hard|MSCE PSS Class 8|2026|0|1;hard|MSCE UPS Class 7|2026|0|1;medium-hard|MSCE PSS Class 8|2017|0|2;medium-hard|MSCE PSS Class 8|2018|0|2;medium|MSCE PSS Class 8|2017|1|1;medium|MSCE PSS Class 8|2021|0|1;medium|MSCE PSS Class 8|2022|0|1;medium|MSCE PSS Class 8|2022|1|1;medium|MSCE PSS Class 8|2023|0|1;medium|MSCE PSS Class 8|2026|0|1",
      "msse-math.geometry.parallel-lines": "hard|MSCE PSS Class 8|2018|0|2;hard|MSCE PSS Class 8|2019|0|1;hard|MSCE PSS Class 8|2024|0|1;hard|MSCE PSS Class 8|2026|0|1;hard|MSCE UPS Class 7|2026|0|1;medium-hard|MSCE PSS Class 8|2017|0|1;medium-hard|MSCE PSS Class 8|2021|0|1;medium-hard|MSCE PSS Class 8|2023|0|1;medium-hard|MSCE PSS Class 8|2025|0|1;medium-hard|MSCE PSS Class 8|2026|0|1;medium|MSCE PSS Class 8|2022|0|1",
      "msse-math.geometry.pythagoras": "hard|MSCE PSS Class 8|2018|0|1;hard|MSCE PSS Class 8|2021|0|1;hard|MSCE PSS Class 8|2025|0|2;hard|MSCE PSS Class 8|2026|2|1;medium-hard|MSCE PSS Class 8|2018|0|1;medium-hard|MSCE PSS Class 8|2019|0|1;medium-hard|MSCE PSS Class 8|2022|0|1;medium-hard|MSCE PSS Class 8|2023|0|1;medium-hard|MSCE PSS Class 8|2024|0|1;medium-hard|MSCE UPS Class 7|2026|0|2;medium|MSCE PSS Class 8|2017|0|2;medium|MSCE PSS Class 8|2018|0|1;medium|MSCE PSS Class 8|2019|0|1;medium|MSCE PSS Class 8|2021|1|2;medium|MSCE PSS Class 8|2022|0|1;medium|MSCE PSS Class 8|2026|0|1",
      "msse-math.geometry.quadrilateral-properties": "hard|MSCE PSS Class 8|2023|0|1;hard|MSCE PSS Class 8|2026|0|1;medium-hard|MSCE PSS Class 8|2017|0|1;medium-hard|MSCE PSS Class 8|2018|0|1;medium-hard|MSCE PSS Class 8|2021|0|1;medium-hard|MSCE PSS Class 8|2021|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2022|0|2;medium-hard|MSCE PSS Class 8|2024|0|2;medium-hard|MSCE PSS Class 8|2025|0|1;medium-hard|MSCE PSS Class 8|2026|0|1;medium-hard|MSCE UPS Class 7|2026|0|1;medium|MSCE PSS Class 8|2018|0|1;medium|MSCE PSS Class 8|2019|0|1",
      "msse-math.geometry.solids-nets": "medium|MSCE UPS Class 7|2026|1|2",
      "msse-math.geometry.triangle-properties": "hard|MSCE PSS Class 8|2026|0|1;medium-hard|MSCE PSS Class 8|2021|0|1;medium-hard|MSCE PSS Class 8|2022|0|1;medium-hard|MSCE PSS Class 8|2023|0|1;medium-hard|MSCE PSS Class 8|2024|0|2;medium-hard|MSCE PSS Class 8|2025|0|1;medium|MSCE PSS Class 8|2017|0|1;medium|MSCE PSS Class 8|2018|0|1;medium|MSCE PSS Class 8|2021|0|1;medium|MSCE PSS Class 8|2023|0|1;medium|MSCE UPS Class 7|2026|0|1",
      "msse-math.measurement.area": "hard|MSCE PSS Class 8|2023|0|2;hard|MSCE PSS Class 8|2024|0|1;hard|MSCE PSS Class 8|2025|0|1;hard|MSCE PSS Class 8|2026|0|1;hard|MSCE UPS Class 7|2026|0|2;medium-hard|MSCE PSS Class 8|2018|0|2;medium-hard|MSCE PSS Class 8|2019|0|3;medium-hard|MSCE PSS Class 8|2021|0|1;medium-hard|MSCE PSS Class 8|2024|0|2;medium-hard|MSCE PSS Class 8|2025|0|4;medium-hard|MSCE PSS Class 8|2026|0|1;medium|MSCE PSS Class 8|2017|0|1;medium|MSCE PSS Class 8|2017|1|1;medium|MSCE PSS Class 8|2018|0|1;medium|MSCE PSS Class 8|2019|1|1;medium|MSCE PSS Class 8|2022|0|1;medium|MSCE PSS Class 8|2022|1|2;medium|MSCE PSS Class 8|2025|1|1;medium|MSCE PSS Class 8|2026|1|1;medium|MSCE UPS Class 7|2026|0|1",
      "msse-math.measurement.perimeter": "hard|MSCE PSS Class 8|2018|0|2;hard|MSCE PSS Class 8|2023|0|1;hard|MSCE PSS Class 8|2024|0|2;hard|MSCE PSS Class 8|2025|0|1;hard|MSCE PSS Class 8|2026|0|1;medium-hard|MSCE PSS Class 8|2017|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2019|0|1;medium-hard|MSCE PSS Class 8|2021|0|1;medium-hard|MSCE PSS Class 8|2023|0|1;medium-hard|MSCE UPS Class 7|2026|0|1;medium|MSCE PSS Class 8|2017|0|2;medium|MSCE PSS Class 8|2018|0|1;medium|MSCE PSS Class 8|2022|0|1;medium|MSCE PSS Class 8|2022|1|1;medium|MSCE UPS Class 7|2026|0|1",
      "msse-math.measurement.surface-volume": "hard|MSCE PSS Class 8|2021|0|2;hard|MSCE PSS Class 8|2023|0|1;hard|MSCE UPS Class 7|2026|0|1;medium-hard|MSCE PSS Class 8|2017|0|3;medium-hard|MSCE PSS Class 8|2018|0|2;medium-hard|MSCE PSS Class 8|2019|0|2;medium-hard|MSCE PSS Class 8|2019|0|1|english-medium;medium-hard|MSCE PSS Class 8|2019|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2019|2|1;medium-hard|MSCE PSS Class 8|2021|0|1;medium-hard|MSCE PSS Class 8|2022|0|4;medium-hard|MSCE PSS Class 8|2023|0|2;medium-hard|MSCE PSS Class 8|2024|0|2;medium-hard|MSCE PSS Class 8|2025|0|1;medium-hard|MSCE PSS Class 8|2026|0|3;medium-hard|MSCE UPS Class 7|2026|0|1;medium|MSCE PSS Class 8|2017|0|1;medium|MSCE PSS Class 8|2018|0|1;medium|MSCE PSS Class 8|2019|0|1;medium|MSCE PSS Class 8|2021|0|1;medium|MSCE PSS Class 8|2023|0|1;medium|MSCE PSS Class 8|2024|0|1;medium|MSCE PSS Class 8|2025|0|2",
      "msse-math.measurement.units": "medium-hard|MSCE PSS Class 8|2017|0|1;medium-hard|MSCE PSS Class 8|2018|0|1|english-medium;medium-hard|MSCE PSS Class 8|2018|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2019|0|1;medium-hard|MSCE PSS Class 8|2022|0|1;medium-hard|MSCE PSS Class 8|2023|0|1;medium-hard|MSCE PSS Class 8|2024|0|1;medium-hard|MSCE PSS Class 8|2026|0|1;medium-hard|MSCE UPS Class 7|2026|0|1;medium|MSCE PSS Class 8|2021|1|1;medium|MSCE PSS Class 8|2025|1|2;medium|MSCE UPS Class 7|2026|1|1",
      "msse-math.numbers.number-line": "hard|MSCE PSS Class 8|2026|0|1;medium-hard|MSCE PSS Class 8|2018|0|1|english-medium;medium-hard|MSCE PSS Class 8|2018|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2022|0|2;medium-hard|MSCE PSS Class 8|2024|0|1;medium-hard|MSCE UPS Class 7|2026|0|1;medium|MSCE PSS Class 8|2017|0|1",
      "msse-math.numbers.number-systems": "medium-hard|MSCE PSS Class 8|2021|0|1",
      "msse-math.numbers.number-types": "hard|MSCE PSS Class 8|2018|0|1;hard|MSCE PSS Class 8|2022|0|1;hard|MSCE PSS Class 8|2023|0|1;medium-hard|MSCE PSS Class 8|2017|0|1;medium-hard|MSCE PSS Class 8|2023|0|1;medium-hard|MSCE PSS Class 8|2024|0|1;medium-hard|MSCE PSS Class 8|2025|0|1;medium-hard|MSCE UPS Class 7|2026|0|2;medium|MSCE PSS Class 8|2019|0|1;medium|MSCE PSS Class 8|2021|0|2;medium|MSCE PSS Class 8|2023|1|1;medium|MSCE PSS Class 8|2026|0|1",
      "msse-math.numbers.rational-operations": "medium-hard|MSCE PSS Class 8|2018|0|1;medium-hard|MSCE PSS Class 8|2019|0|2;medium-hard|MSCE PSS Class 8|2021|0|1;medium-hard|MSCE PSS Class 8|2024|0|2;medium-hard|MSCE PSS Class 8|2025|0|1;medium-hard|MSCE UPS Class 7|2026|0|1;medium|MSCE PSS Class 8|2017|0|1;medium|MSCE PSS Class 8|2019|0|1;medium|MSCE PSS Class 8|2026|0|1",
      "msse-math.operations.average": "hard|MSCE PSS Class 8|2018|0|1;medium-hard|MSCE PSS Class 8|2019|0|1;medium-hard|MSCE PSS Class 8|2022|0|1;medium-hard|MSCE PSS Class 8|2023|0|1;medium-hard|MSCE PSS Class 8|2024|0|1;medium-hard|MSCE PSS Class 8|2025|0|1;medium-hard|MSCE PSS Class 8|2026|0|1;medium|MSCE PSS Class 8|2017|0|1;medium|MSCE PSS Class 8|2021|0|1",
      "msse-math.operations.divisibility": "hard|MSCE PSS Class 8|2019|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2021|0|2;medium-hard|MSCE PSS Class 8|2025|0|1;medium-hard|MSCE PSS Class 8|2026|0|1;medium-hard|MSCE UPS Class 7|2026|0|1;medium|MSCE PSS Class 8|2017|1|1;medium|MSCE PSS Class 8|2018|0|1;medium|MSCE PSS Class 8|2022|0|1",
      "msse-math.operations.fractions-decimals": "hard|MSCE PSS Class 8|2018|0|1;medium-hard|MSCE PSS Class 8|2022|0|1;medium-hard|MSCE PSS Class 8|2023|0|1;medium-hard|MSCE PSS Class 8|2025|0|1;medium|MSCE PSS Class 8|2021|0|1;medium|MSCE PSS Class 8|2025|1|1;medium|MSCE UPS Class 7|2026|0|1",
      "msse-math.operations.hcf-lcm": "hard|MSCE PSS Class 8|2023|0|1;hard|MSCE PSS Class 8|2025|0|1;hard|MSCE PSS Class 8|2026|0|1;medium-hard|MSCE PSS Class 8|2019|0|1;medium-hard|MSCE PSS Class 8|2021|0|1;medium-hard|MSCE PSS Class 8|2022|0|1;medium-hard|MSCE PSS Class 8|2023|0|2;medium-hard|MSCE PSS Class 8|2024|0|1;medium-hard|MSCE UPS Class 7|2026|0|1;medium|MSCE PSS Class 8|2017|0|1;medium|MSCE PSS Class 8|2018|1|1",
      "msse-math.operations.indices": "hard|MSCE PSS Class 8|2018|0|1;hard|MSCE PSS Class 8|2023|0|1;hard|MSCE PSS Class 8|2026|0|1;medium-hard|MSCE PSS Class 8|2017|0|2;medium-hard|MSCE PSS Class 8|2021|0|1;medium-hard|MSCE PSS Class 8|2022|0|2;medium-hard|MSCE PSS Class 8|2024|0|1;medium-hard|MSCE PSS Class 8|2025|0|1;medium-hard|MSCE UPS Class 7|2026|0|1;medium|MSCE PSS Class 8|2019|0|1;medium|MSCE PSS Class 8|2026|1|1",
      "msse-math.operations.ratio-proportion": "hard|MSCE PSS Class 8|2023|0|1;hard|MSCE PSS Class 8|2025|0|1;hard|MSCE PSS Class 8|2026|0|1;medium-hard|MSCE PSS Class 8|2024|0|1;medium-hard|MSCE PSS Class 8|2026|0|1;medium-hard|MSCE UPS Class 7|2026|0|1;medium|MSCE PSS Class 8|2018|0|1;medium|MSCE PSS Class 8|2021|0|1|marathi-medium;medium|MSCE PSS Class 8|2021|2|1|english-medium",
      "msse-math.operations.squares-cubes": "hard|MSCE PSS Class 8|2024|0|1;hard|MSCE PSS Class 8|2025|0|1;hard|MSCE UPS Class 7|2026|0|1;medium-hard|MSCE PSS Class 8|2017|0|1;medium-hard|MSCE PSS Class 8|2018|0|2;medium-hard|MSCE PSS Class 8|2021|0|1;medium-hard|MSCE PSS Class 8|2022|0|1;medium-hard|MSCE PSS Class 8|2023|0|1;medium|MSCE PSS Class 8|2019|0|1;medium|MSCE PSS Class 8|2024|0|1",
      "msse-math.operations.time-work-speed": "hard|MSCE PSS Class 8|2024|2|1;medium-hard|MSCE PSS Class 8|2023|0|1;medium-hard|MSCE PSS Class 8|2025|0|1;medium-hard|MSCE UPS Class 7|2026|0|1;medium|MSCE PSS Class 8|2017|1|1;medium|MSCE PSS Class 8|2022|1|1;medium|MSCE UPS Class 7|2026|0|1",
      "msse-math.operations.variation": "medium|MSCE PSS Class 8|2019|0|1;medium|MSCE PSS Class 8|2021|1|1;medium|MSCE PSS Class 8|2023|1|1;medium|MSCE PSS Class 8|2025|0|1",
      "msse-math.statistics.bar-graphs": "hard|MSCE PSS Class 8|2025|0|1;medium-hard|MSCE PSS Class 8|2018|0|1;medium-hard|MSCE PSS Class 8|2019|0|1;medium-hard|MSCE PSS Class 8|2021|0|1;medium-hard|MSCE PSS Class 8|2023|0|2;medium-hard|MSCE PSS Class 8|2024|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2025|0|1;medium-hard|MSCE PSS Class 8|2026|0|2;medium-hard|MSCE UPS Class 7|2026|0|1;medium|MSCE PSS Class 8|2017|0|2;medium|MSCE PSS Class 8|2018|0|1;medium|MSCE PSS Class 8|2019|0|1;medium|MSCE PSS Class 8|2019|1|1;medium|MSCE PSS Class 8|2021|1|1;medium|MSCE PSS Class 8|2022|1|2;medium|MSCE PSS Class 8|2024|1|1;medium|MSCE UPS Class 7|2026|0|1",
      "msse-math.statistics.mean-frequency": "medium-hard|MSCE PSS Class 8|2026|0|1;medium-hard|MSCE UPS Class 7|2026|0|2;medium|MSCE PSS Class 8|2017|0|1;medium|MSCE PSS Class 8|2018|0|1;medium|MSCE PSS Class 8|2021|0|1;medium|MSCE PSS Class 8|2022|1|1;medium|MSCE PSS Class 8|2024|1|1;medium|MSCE PSS Class 8|2025|1|1",
      "msse-mr.fl-comprehension.coherent-paragraph": "medium-hard|MSCE PSS Class 8|2023|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2025|0|2|marathi-medium;medium-hard|MSCE UPS Class 7|2026|0|2|marathi-medium;medium|MSCE PSS Class 8|2019|0|1|marathi-medium;medium|MSCE PSS Class 8|2019|1|1|marathi-medium;medium|MSCE PSS Class 8|2023|0|2|marathi-medium;medium|MSCE PSS Class 8|2025|0|1|marathi-medium;medium|MSCE UPS Class 7|2026|1|1|marathi-medium",
      "msse-mr.fl-comprehension.dialogue": "hard|MSCE PSS Class 8|2018|2|1|marathi-medium;hard|MSCE PSS Class 8|2026|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2018|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2021|0|1|marathi-medium;medium|MSCE PSS Class 8|2018|1|1|marathi-medium;medium|MSCE PSS Class 8|2021|1|1|marathi-medium;medium|MSCE PSS Class 8|2026|0|1|marathi-medium;medium|MSCE PSS Class 8|2026|1|1|marathi-medium",
      "msse-mr.fl-comprehension.passage": "medium-hard|MSCE PSS Class 8|2018|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2024|0|2|marathi-medium;medium|MSCE PSS Class 8|2017|0|2|marathi-medium;medium|MSCE PSS Class 8|2017|1|1|marathi-medium;medium|MSCE PSS Class 8|2018|0|1|marathi-medium;medium|MSCE PSS Class 8|2022|0|2|marathi-medium;medium|MSCE PSS Class 8|2024|1|1|marathi-medium",
      "msse-mr.fl-comprehension.poem": "hard|MSCE PSS Class 8|2017|0|1|marathi-medium;hard|MSCE PSS Class 8|2023|0|1|marathi-medium;hard|MSCE PSS Class 8|2025|0|1|marathi-medium;hard|MSCE UPS Class 7|2026|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2017|0|2|marathi-medium;medium-hard|MSCE PSS Class 8|2021|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2024|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2025|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2026|0|2|marathi-medium;medium-hard|MSCE UPS Class 7|2026|0|2|marathi-medium;medium|MSCE PSS Class 8|2019|0|1|marathi-medium;medium|MSCE PSS Class 8|2019|1|1|marathi-medium;medium|MSCE PSS Class 8|2021|0|2|marathi-medium;medium|MSCE PSS Class 8|2022|0|1|marathi-medium;medium|MSCE PSS Class 8|2022|1|1|marathi-medium;medium|MSCE PSS Class 8|2023|0|1|marathi-medium;medium|MSCE PSS Class 8|2023|1|1|marathi-medium;medium|MSCE PSS Class 8|2024|0|1|marathi-medium;medium|MSCE PSS Class 8|2024|1|1|marathi-medium;medium|MSCE PSS Class 8|2025|1|1|marathi-medium;medium|MSCE PSS Class 8|2026|0|1|marathi-medium",
      "msse-mr.fl-grammar.cases": "hard|MSCE PSS Class 8|2018|0|1|marathi-medium;hard|MSCE PSS Class 8|2023|2|1|marathi-medium;hard|MSCE PSS Class 8|2024|0|1|marathi-medium;hard|MSCE PSS Class 8|2026|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2019|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2021|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2022|0|1|marathi-medium;medium-hard|MSCE UPS Class 7|2026|0|1|marathi-medium;medium|MSCE PSS Class 8|2025|0|1|marathi-medium;medium|MSCE UPS Class 7|2026|0|1|marathi-medium",
      "msse-mr.fl-grammar.gender": "hard|MSCE PSS Class 8|2019|0|1|marathi-medium;hard|MSCE PSS Class 8|2024|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2017|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2023|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2025|0|1|marathi-medium;medium|MSCE PSS Class 8|2018|0|1|marathi-medium;medium|MSCE PSS Class 8|2021|1|1|marathi-medium;medium|MSCE PSS Class 8|2026|0|1|marathi-medium;medium|MSCE UPS Class 7|2026|0|1|marathi-medium",
      "msse-mr.fl-grammar.number": "hard|MSCE PSS Class 8|2022|0|1|marathi-medium;hard|MSCE PSS Class 8|2024|0|1|marathi-medium;hard|MSCE PSS Class 8|2025|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2021|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2023|0|1|marathi-medium;medium-hard|MSCE UPS Class 7|2026|0|1|marathi-medium",
      "msse-mr.fl-grammar.parts-of-speech": "hard|MSCE PSS Class 8|2019|0|1|marathi-medium;hard|MSCE PSS Class 8|2022|0|1|marathi-medium;hard|MSCE PSS Class 8|2025|0|2|marathi-medium;medium-hard|MSCE PSS Class 8|2017|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2018|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2021|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2022|0|2|marathi-medium;medium-hard|MSCE PSS Class 8|2024|0|1|marathi-medium;medium-hard|MSCE UPS Class 7|2026|0|2|marathi-medium;medium|MSCE PSS Class 8|2018|0|1|marathi-medium;medium|MSCE PSS Class 8|2019|0|1|marathi-medium;medium|MSCE PSS Class 8|2022|0|1|marathi-medium;medium|MSCE PSS Class 8|2023|0|1|marathi-medium;medium|MSCE PSS Class 8|2025|1|1|marathi-medium;medium|MSCE PSS Class 8|2026|0|1|marathi-medium",
      "msse-mr.fl-grammar.phonology": "hard|MSCE PSS Class 8|2017|0|1|marathi-medium;hard|MSCE PSS Class 8|2019|0|2|marathi-medium;hard|MSCE PSS Class 8|2021|0|1|marathi-medium;hard|MSCE PSS Class 8|2024|0|1|marathi-medium;hard|MSCE PSS Class 8|2025|0|1|marathi-medium;hard|MSCE PSS Class 8|2026|0|2|marathi-medium;medium-hard|MSCE PSS Class 8|2018|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2021|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2022|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2023|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2024|0|1|marathi-medium;medium|MSCE UPS Class 7|2026|0|1|marathi-medium",
      "msse-mr.fl-grammar.punctuation": "hard|MSCE PSS Class 8|2025|2|1|marathi-medium;hard|MSCE PSS Class 8|2026|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2018|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2021|0|1|marathi-medium;medium-hard|MSCE UPS Class 7|2026|0|1|marathi-medium;medium|MSCE PSS Class 8|2017|1|1|marathi-medium",
      "msse-mr.fl-grammar.sandhi": "hard|MSCE PSS Class 8|2017|0|1|marathi-medium;hard|MSCE PSS Class 8|2019|0|1|marathi-medium;hard|MSCE PSS Class 8|2023|2|1|marathi-medium;hard|MSCE PSS Class 8|2024|0|1|marathi-medium;hard|MSCE PSS Class 8|2026|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2018|0|2|marathi-medium;medium-hard|MSCE PSS Class 8|2019|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2021|0|2|marathi-medium;medium-hard|MSCE PSS Class 8|2022|0|2|marathi-medium;medium-hard|MSCE PSS Class 8|2023|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2024|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2025|0|1|marathi-medium;medium-hard|MSCE UPS Class 7|2026|0|1|marathi-medium",
      "msse-mr.fl-grammar.sentence-types": "hard|MSCE PSS Class 8|2021|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2017|0|2|marathi-medium;medium-hard|MSCE PSS Class 8|2019|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2022|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2023|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2026|0|1|marathi-medium;medium-hard|MSCE UPS Class 7|2026|0|1|marathi-medium;medium|MSCE PSS Class 8|2024|0|1|marathi-medium",
      "msse-mr.fl-grammar.tense": "medium-hard|MSCE PSS Class 8|2017|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2022|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2023|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2025|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2026|0|1|marathi-medium;medium|MSCE PSS Class 8|2019|0|1|marathi-medium;medium|MSCE PSS Class 8|2024|0|1|marathi-medium;medium|MSCE UPS Class 7|2026|0|1|marathi-medium",
      "msse-mr.fl-grammar.voice": "hard|MSCE PSS Class 8|2019|0|1|marathi-medium;hard|MSCE PSS Class 8|2021|0|1|marathi-medium;hard|MSCE PSS Class 8|2022|0|1|marathi-medium;hard|MSCE PSS Class 8|2023|0|1|marathi-medium;hard|MSCE PSS Class 8|2026|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2017|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2018|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2024|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2025|0|1|marathi-medium;medium-hard|MSCE UPS Class 7|2026|0|1|marathi-medium",
      "msse-mr.fl-literature.authors-poets": "hard|MSCE PSS Class 8|2019|0|1|marathi-medium;hard|MSCE PSS Class 8|2023|0|2|marathi-medium;hard|MSCE PSS Class 8|2024|0|2|marathi-medium;hard|MSCE PSS Class 8|2025|0|2|marathi-medium;hard|MSCE PSS Class 8|2026|0|2|marathi-medium;medium-hard|MSCE PSS Class 8|2017|0|2|marathi-medium;medium|MSCE PSS Class 8|2018|0|1|marathi-medium;medium|MSCE PSS Class 8|2019|1|1|marathi-medium;medium|MSCE PSS Class 8|2021|0|2|marathi-medium;medium|MSCE PSS Class 8|2022|0|1|marathi-medium;medium|MSCE UPS Class 7|2026|0|1|marathi-medium",
      "msse-mr.fl-literature.literature-awards": "hard|MSCE PSS Class 8|2018|2|1|marathi-medium",
      "msse-mr.fl-vocabulary.antonyms": "hard|MSCE PSS Class 8|2023|0|1|marathi-medium;medium|MSCE PSS Class 8|2017|0|1|marathi-medium;medium|MSCE PSS Class 8|2018|0|1|marathi-medium;medium|MSCE PSS Class 8|2019|0|1|marathi-medium;medium|MSCE PSS Class 8|2021|0|1|marathi-medium;medium|MSCE PSS Class 8|2022|1|1|marathi-medium;medium|MSCE PSS Class 8|2024|1|1|marathi-medium;medium|MSCE PSS Class 8|2026|0|1|marathi-medium",
      "msse-mr.fl-vocabulary.correct-spelling": "hard|MSCE PSS Class 8|2022|0|1|marathi-medium;hard|MSCE PSS Class 8|2023|0|1|marathi-medium;hard|MSCE PSS Class 8|2024|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2017|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2018|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2019|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2021|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2025|0|1|marathi-medium;medium-hard|MSCE UPS Class 7|2026|0|1|marathi-medium",
      "msse-mr.fl-vocabulary.figurative-words": "hard|MSCE PSS Class 8|2017|0|1|marathi-medium;hard|MSCE PSS Class 8|2024|0|1|marathi-medium;hard|MSCE PSS Class 8|2025|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2017|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2018|2|1|marathi-medium;medium-hard|MSCE PSS Class 8|2022|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2023|0|2|marathi-medium;medium-hard|MSCE PSS Class 8|2025|0|1|marathi-medium;medium-hard|MSCE UPS Class 7|2026|0|1|marathi-medium;medium|MSCE PSS Class 8|2022|0|1|marathi-medium;medium|MSCE PSS Class 8|2026|1|1|marathi-medium",
      "msse-mr.fl-vocabulary.idioms": "hard|MSCE PSS Class 8|2024|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2018|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2019|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2021|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2022|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2023|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2026|0|1|marathi-medium;medium|MSCE PSS Class 8|2017|0|1|marathi-medium;medium|MSCE PSS Class 8|2018|0|1|marathi-medium;medium|MSCE PSS Class 8|2021|0|1|marathi-medium;medium|MSCE UPS Class 7|2026|0|1|marathi-medium",
      "msse-mr.fl-vocabulary.one-word": "medium-hard|MSCE PSS Class 8|2021|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2026|0|1|marathi-medium;medium|MSCE PSS Class 8|2019|0|1|marathi-medium;medium|MSCE PSS Class 8|2025|1|1|marathi-medium;medium|MSCE UPS Class 7|2026|1|1|marathi-medium",
      "msse-mr.fl-vocabulary.proverbs": "hard|MSCE PSS Class 8|2018|0|1|marathi-medium;hard|MSCE PSS Class 8|2019|0|1|marathi-medium;hard|MSCE PSS Class 8|2023|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2021|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2022|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2025|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2026|0|1|marathi-medium;medium|MSCE PSS Class 8|2017|0|1|marathi-medium;medium|MSCE PSS Class 8|2024|0|1|marathi-medium;medium|MSCE UPS Class 7|2026|0|1|marathi-medium",
      "msse-mr.fl-vocabulary.synonyms": "medium-hard|MSCE PSS Class 8|2019|0|2|marathi-medium;medium-hard|MSCE PSS Class 8|2023|0|1|marathi-medium;medium-hard|MSCE PSS Class 8|2026|0|1|marathi-medium;medium-hard|MSCE UPS Class 7|2026|0|1|marathi-medium;medium|MSCE PSS Class 8|2017|0|1|marathi-medium;medium|MSCE PSS Class 8|2018|0|1|marathi-medium;medium|MSCE PSS Class 8|2022|0|1|marathi-medium;medium|MSCE PSS Class 8|2024|1|1|marathi-medium;medium|MSCE PSS Class 8|2025|1|1|marathi-medium",
      "msse-mr.fl-vocabulary.technical-terms": "hard|MSCE PSS Class 8|2026|0|1|marathi-medium",
      "msse-mr.tl-comprehension.coherent-paragraph": "medium-hard|MSCE PSS Class 8|2022|0|1|english-medium;medium-hard|MSCE PSS Class 8|2023|0|1|english-medium;medium|MSCE PSS Class 8|2018|0|3|english-medium;medium|MSCE PSS Class 8|2022|0|1|english-medium;medium|MSCE PSS Class 8|2022|1|1|english-medium;medium|MSCE PSS Class 8|2023|0|2|english-medium",
      "msse-mr.tl-comprehension.dialogue": "medium-hard|MSCE PSS Class 8|2019|0|2|english-medium;medium-hard|MSCE PSS Class 8|2026|0|2|english-medium;medium|MSCE PSS Class 8|2019|1|1|english-medium;medium|MSCE PSS Class 8|2026|0|1|english-medium",
      "msse-mr.tl-comprehension.passage": "medium-hard|MSCE PSS Class 8|2018|0|1|english-medium;medium-hard|MSCE PSS Class 8|2025|0|1|english-medium;medium-hard|MSCE UPS Class 7|2026|0|1|english-medium;medium|MSCE PSS Class 8|2018|0|1|english-medium;medium|MSCE PSS Class 8|2018|1|1|english-medium;medium|MSCE PSS Class 8|2021|0|1|english-medium;medium|MSCE PSS Class 8|2021|1|1|english-medium;medium|MSCE PSS Class 8|2022|1|1|english-medium;medium|MSCE PSS Class 8|2022|2|1|english-medium;medium|MSCE PSS Class 8|2024|1|3|english-medium;medium|MSCE PSS Class 8|2025|1|2|english-medium;medium|MSCE UPS Class 7|2026|1|1|english-medium",
      "msse-mr.tl-comprehension.poem": "hard|MSCE PSS Class 8|2025|0|1|english-medium;hard|MSCE PSS Class 8|2026|0|1|english-medium;medium-hard|MSCE PSS Class 8|2023|0|1|english-medium;medium-hard|MSCE PSS Class 8|2024|0|1|english-medium;medium-hard|MSCE PSS Class 8|2025|0|1|english-medium;medium|MSCE PSS Class 8|2019|0|1|english-medium;medium|MSCE PSS Class 8|2019|1|2|english-medium;medium|MSCE PSS Class 8|2021|0|1|english-medium;medium|MSCE PSS Class 8|2021|1|1|english-medium;medium|MSCE PSS Class 8|2023|1|2|english-medium;medium|MSCE PSS Class 8|2024|1|2|english-medium;medium|MSCE PSS Class 8|2025|1|1|english-medium;medium|MSCE PSS Class 8|2026|0|1|english-medium;medium|MSCE PSS Class 8|2026|1|1|english-medium;medium|MSCE UPS Class 7|2026|1|2|english-medium",
      "msse-mr.tl-grammar.gender": "medium-hard|MSCE PSS Class 8|2018|0|1|english-medium;medium-hard|MSCE PSS Class 8|2021|0|1|english-medium;medium-hard|MSCE PSS Class 8|2022|0|1|english-medium;medium-hard|MSCE PSS Class 8|2023|0|1|english-medium;medium-hard|MSCE PSS Class 8|2025|0|1|english-medium;medium-hard|MSCE UPS Class 7|2026|0|1|english-medium;medium|MSCE PSS Class 8|2019|0|1|english-medium;medium|MSCE PSS Class 8|2024|1|1|english-medium;medium|MSCE PSS Class 8|2026|1|1|english-medium",
      "msse-mr.tl-grammar.number": "hard|MSCE PSS Class 8|2019|2|1|english-medium;hard|MSCE PSS Class 8|2026|0|1|english-medium;medium-hard|MSCE PSS Class 8|2018|0|1|english-medium;medium-hard|MSCE PSS Class 8|2021|0|1|english-medium;medium-hard|MSCE PSS Class 8|2022|0|1|english-medium;medium-hard|MSCE PSS Class 8|2023|0|1|english-medium;medium-hard|MSCE PSS Class 8|2024|0|1|english-medium;medium-hard|MSCE PSS Class 8|2025|0|1|english-medium;medium-hard|MSCE UPS Class 7|2026|0|1|english-medium",
      "msse-mr.tl-grammar.parts-of-speech": "hard|MSCE PSS Class 8|2018|0|1|english-medium;hard|MSCE PSS Class 8|2019|0|1|english-medium;hard|MSCE PSS Class 8|2019|2|1|english-medium;hard|MSCE PSS Class 8|2023|0|2|english-medium;hard|MSCE PSS Class 8|2024|0|1|english-medium;hard|MSCE UPS Class 7|2026|0|2|english-medium;medium-hard|MSCE PSS Class 8|2018|0|1|english-medium;medium-hard|MSCE PSS Class 8|2019|0|1|english-medium;medium-hard|MSCE PSS Class 8|2021|0|3|english-medium;medium-hard|MSCE PSS Class 8|2022|0|2|english-medium;medium-hard|MSCE PSS Class 8|2023|0|1|english-medium;medium-hard|MSCE PSS Class 8|2024|0|1|english-medium;medium-hard|MSCE PSS Class 8|2025|0|2|english-medium;medium-hard|MSCE UPS Class 7|2026|0|1|english-medium;medium|MSCE PSS Class 8|2018|0|1|english-medium;medium|MSCE PSS Class 8|2021|1|1|english-medium;medium|MSCE PSS Class 8|2022|0|1|english-medium;medium|MSCE PSS Class 8|2025|1|1|english-medium;medium|MSCE PSS Class 8|2026|0|2|english-medium;medium|MSCE PSS Class 8|2026|1|1|english-medium",
      "msse-mr.tl-grammar.phonology": "hard|MSCE PSS Class 8|2018|0|1|english-medium;hard|MSCE PSS Class 8|2022|0|1|english-medium;hard|MSCE PSS Class 8|2023|0|1|english-medium;hard|MSCE PSS Class 8|2024|0|2|english-medium;hard|MSCE PSS Class 8|2025|0|1|english-medium;hard|MSCE PSS Class 8|2026|0|1|english-medium;hard|MSCE UPS Class 7|2026|0|2|english-medium;medium|MSCE PSS Class 8|2019|1|1|english-medium",
      "msse-mr.tl-grammar.punctuation": "hard|MSCE PSS Class 8|2019|2|1|english-medium;hard|MSCE PSS Class 8|2021|0|1|english-medium;medium-hard|MSCE PSS Class 8|2018|0|1|english-medium;medium-hard|MSCE PSS Class 8|2023|0|1|english-medium;medium-hard|MSCE UPS Class 7|2026|0|1|english-medium;medium|MSCE PSS Class 8|2022|1|1|english-medium;medium|MSCE PSS Class 8|2024|1|1|english-medium;medium|MSCE PSS Class 8|2025|1|1|english-medium;medium|MSCE PSS Class 8|2026|0|1|english-medium",
      "msse-mr.tl-grammar.tense": "medium-hard|MSCE PSS Class 8|2019|0|1|english-medium;medium-hard|MSCE PSS Class 8|2021|0|1|english-medium;medium-hard|MSCE PSS Class 8|2024|0|1|english-medium;medium-hard|MSCE PSS Class 8|2025|0|1|english-medium;medium-hard|MSCE PSS Class 8|2026|0|1|english-medium;medium|MSCE PSS Class 8|2018|0|1|english-medium;medium|MSCE PSS Class 8|2022|0|1|english-medium;medium|MSCE PSS Class 8|2023|0|1|english-medium;medium|MSCE UPS Class 7|2026|1|1|english-medium",
      "msse-mr.tl-literature.authors-pen-names": "hard|MSCE PSS Class 8|2024|0|1|english-medium;medium-hard|MSCE PSS Class 8|2023|0|1|english-medium;medium-hard|MSCE UPS Class 7|2026|0|1|english-medium;medium|MSCE PSS Class 8|2019|0|1|english-medium;medium|MSCE PSS Class 8|2021|0|1|english-medium;medium|MSCE PSS Class 8|2022|0|1|english-medium;medium|MSCE PSS Class 8|2023|0|1|english-medium",
      "msse-mr.tl-literature.literary-gk": "hard|MSCE PSS Class 8|2018|0|1|english-medium;hard|MSCE PSS Class 8|2025|0|1|english-medium;medium-hard|MSCE PSS Class 8|2018|0|1|english-medium;medium-hard|MSCE PSS Class 8|2019|0|1|english-medium;medium-hard|MSCE PSS Class 8|2021|0|1|english-medium;medium-hard|MSCE PSS Class 8|2024|0|1|english-medium;medium-hard|MSCE UPS Class 7|2026|0|1|english-medium;medium|MSCE PSS Class 8|2022|0|1|english-medium;medium|MSCE PSS Class 8|2025|1|1|english-medium;medium|MSCE PSS Class 8|2026|1|1|english-medium",
      "msse-mr.tl-vocabulary.antonyms": "medium-hard|MSCE PSS Class 8|2019|0|1|english-medium;medium-hard|MSCE PSS Class 8|2021|0|1|english-medium;medium-hard|MSCE PSS Class 8|2026|0|1|english-medium;medium-hard|MSCE UPS Class 7|2026|0|2|english-medium;medium|MSCE PSS Class 8|2018|0|1|english-medium;medium|MSCE PSS Class 8|2021|1|1|english-medium;medium|MSCE PSS Class 8|2022|0|2|english-medium;medium|MSCE PSS Class 8|2023|1|1|english-medium;medium|MSCE PSS Class 8|2024|1|1|english-medium;medium|MSCE PSS Class 8|2025|1|1|english-medium",
      "msse-mr.tl-vocabulary.correct-spelling": "hard|MSCE PSS Class 8|2019|0|1|english-medium;hard|MSCE PSS Class 8|2023|2|1|english-medium;hard|MSCE PSS Class 8|2026|0|2|english-medium;medium-hard|MSCE PSS Class 8|2018|0|1|english-medium;medium-hard|MSCE PSS Class 8|2019|0|1|english-medium;medium-hard|MSCE PSS Class 8|2021|0|1|english-medium;medium-hard|MSCE PSS Class 8|2022|0|1|english-medium;medium-hard|MSCE PSS Class 8|2024|0|1|english-medium;medium-hard|MSCE PSS Class 8|2025|0|2|english-medium;medium-hard|MSCE UPS Class 7|2026|0|1|english-medium;medium|MSCE PSS Class 8|2018|0|1|english-medium;medium|MSCE PSS Class 8|2022|0|1|english-medium",
      "msse-mr.tl-vocabulary.idioms": "hard|MSCE PSS Class 8|2024|0|1|english-medium;medium-hard|MSCE PSS Class 8|2018|0|1|english-medium;medium-hard|MSCE PSS Class 8|2023|0|2|english-medium;medium-hard|MSCE PSS Class 8|2026|0|1|english-medium;medium-hard|MSCE UPS Class 7|2026|0|1|english-medium;medium|MSCE PSS Class 8|2019|0|1|english-medium;medium|MSCE PSS Class 8|2021|0|1|english-medium;medium|MSCE PSS Class 8|2022|1|1|english-medium;medium|MSCE PSS Class 8|2025|0|1|english-medium",
      "msse-mr.tl-vocabulary.multiple-meanings": "hard|MSCE UPS Class 7|2026|0|1|english-medium;medium-hard|MSCE PSS Class 8|2019|0|1|english-medium;medium-hard|MSCE PSS Class 8|2021|0|1|english-medium;medium-hard|MSCE PSS Class 8|2023|0|1|english-medium;medium-hard|MSCE PSS Class 8|2024|0|1|english-medium;medium|MSCE PSS Class 8|2018|0|1|english-medium;medium|MSCE PSS Class 8|2022|0|1|english-medium;medium|MSCE PSS Class 8|2025|1|1|english-medium;medium|MSCE PSS Class 8|2026|1|1|english-medium",
      "msse-mr.tl-vocabulary.one-word": "hard|MSCE PSS Class 8|2023|0|1|english-medium;medium-hard|MSCE UPS Class 7|2026|0|1|english-medium;medium|MSCE PSS Class 8|2018|0|1|english-medium;medium|MSCE PSS Class 8|2019|0|1|english-medium;medium|MSCE PSS Class 8|2021|1|1|english-medium;medium|MSCE PSS Class 8|2022|1|1|english-medium;medium|MSCE PSS Class 8|2024|1|1|english-medium;medium|MSCE PSS Class 8|2025|1|1|english-medium;medium|MSCE PSS Class 8|2026|1|1|english-medium",
      "msse-mr.tl-vocabulary.paired-words": "medium-hard|MSCE PSS Class 8|2021|0|1|english-medium;medium-hard|MSCE PSS Class 8|2023|0|1|english-medium;medium-hard|MSCE PSS Class 8|2024|0|1|english-medium;medium-hard|MSCE PSS Class 8|2025|0|1|english-medium;medium-hard|MSCE PSS Class 8|2026|0|1|english-medium;medium-hard|MSCE UPS Class 7|2026|0|1|english-medium;medium|MSCE PSS Class 8|2018|0|1|english-medium;medium|MSCE PSS Class 8|2019|0|1|english-medium",
      "msse-mr.tl-vocabulary.proverbs": "hard|MSCE PSS Class 8|2018|0|1|english-medium;hard|MSCE UPS Class 7|2026|0|2|english-medium;medium-hard|MSCE PSS Class 8|2023|0|1|english-medium;medium-hard|MSCE PSS Class 8|2024|0|1|english-medium;medium-hard|MSCE PSS Class 8|2026|0|1|english-medium;medium|MSCE PSS Class 8|2019|0|1|english-medium;medium|MSCE PSS Class 8|2021|0|1|english-medium;medium|MSCE PSS Class 8|2022|0|1|english-medium;medium|MSCE PSS Class 8|2025|0|1|english-medium",
      "msse-mr.tl-vocabulary.synonyms": "medium-hard|MSCE PSS Class 8|2018|0|1|english-medium;medium-hard|MSCE PSS Class 8|2019|0|1|english-medium;medium-hard|MSCE PSS Class 8|2023|0|1|english-medium;medium-hard|MSCE PSS Class 8|2024|0|2|english-medium;medium-hard|MSCE PSS Class 8|2025|0|1|english-medium;medium|MSCE PSS Class 8|2021|1|1|english-medium;medium|MSCE PSS Class 8|2022|1|1|english-medium;medium|MSCE PSS Class 8|2026|0|1|english-medium;medium|MSCE UPS Class 7|2026|0|1|english-medium"
    },
    "units": {
      "msse-en.fl-creative-writing": "msse-en:snp1igrzty=medium|MSCE PSS Class 8|2019|0||english-medium,medium-hard|MSCE PSS Class 8|2019|0||english-medium;msse-en:v2f6owsglo=medium-hard|MSCE PSS Class 8|2024|0||english-medium,medium|MSCE PSS Class 8|2024|1||english-medium",
      "msse-en.fl-language-study": "msse-en:29b0gqed7o=medium-hard|MSCE PSS Class 8|2021|0||english-medium",
      "msse-en.fl-reading": "msse-en:29b0gqed7o=medium|MSCE PSS Class 8|2021|1||english-medium;msse-en:uez7m50mmc=medium|MSCE PSS Class 8|2017|0||english-medium,medium-hard|MSCE PSS Class 8|2017|0||english-medium;msse-en:ffqod11loh=medium-hard|MSCE PSS Class 8|2019|0||english-medium,medium|MSCE PSS Class 8|2019|1||english-medium;msse-en:dx0o4ydf8o=medium|MSCE PSS Class 8|2021|1||english-medium,medium|MSCE PSS Class 8|2021|0||english-medium,medium-hard|MSCE PSS Class 8|2021|0||english-medium;msse-en:kg135rf82y=medium|MSCE PSS Class 8|2023|1||english-medium,medium-hard|MSCE PSS Class 8|2023|0||english-medium;msse-en:p0lpzq4y0o=medium-hard|MSCE PSS Class 8|2024|0||english-medium,medium|MSCE PSS Class 8|2024|1||english-medium,medium|MSCE PSS Class 8|2024|1||english-medium;msse-en:0tljjm668t=medium-hard|MSCE PSS Class 8|2026|0||english-medium,medium|MSCE PSS Class 8|2026|1||english-medium;msse-en:aox8jpv9is=medium|MSCE PSS Class 8|2026|1||english-medium,medium-hard|MSCE PSS Class 8|2026|0||english-medium",
      "msse-en.fl-vocabulary": "msse-en:29b0gqed7o=medium|MSCE PSS Class 8|2021|0||english-medium",
      "msse-en.tl-reading": "msse-en:gd2s4xv58e=medium-hard|MSCE PSS Class 8|2023|0||marathi-medium,medium|MSCE PSS Class 8|2023|1||marathi-medium,medium|MSCE PSS Class 8|2023|1||marathi-medium;msse-en:aw82usjrrw=medium|MSCE PSS Class 8|2024|0||marathi-medium,medium-hard|MSCE PSS Class 8|2024|0||marathi-medium,medium|MSCE PSS Class 8|2024|1||marathi-medium;msse-en:kail4vft23=medium|MSCE UPS Class 7|2026|1||marathi-medium,medium|MSCE UPS Class 7|2026|1||marathi-medium,medium-hard|MSCE UPS Class 7|2026|0||marathi-medium",
      "msse-intel.analogy": "msse-intel:mty7ywomd6=medium|MSCE PSS Class 8|2025|1,medium-hard|MSCE PSS Class 8|2025|0,hard|MSCE PSS Class 8|2025|0,hard|MSCE PSS Class 8|2025|0,medium-hard|MSCE PSS Class 8|2025|0||english-medium,hard|MSCE PSS Class 8|2025|0||marathi-medium",
      "msse-intel.classification": "msse-intel:8aaafvg31k=medium|MSCE PSS Class 8|2025|1,hard|MSCE PSS Class 8|2025|0,medium-hard|MSCE PSS Class 8|2025|0,hard|MSCE PSS Class 8|2025|0,medium-hard|MSCE PSS Class 8|2025|0||english-medium,hard|MSCE PSS Class 8|2025|0||marathi-medium",
      "msse-intel.coding": "msse-intel:z0wfhmwdi2=medium-hard|MSCE PSS Class 8|2021|0||english-medium,medium|MSCE PSS Class 8|2021|0||english-medium",
      "msse-intel.comprehension": "msse-intel:wshjrkdke5=medium-hard|MSCE PSS Class 8|2021|0,medium|MSCE PSS Class 8|2021|1",
      "msse-intel.mirror-image": "msse-intel:zchnds75zg=medium|MSCE PSS Class 8|2025|1,medium-hard|MSCE PSS Class 8|2025|0",
      "msse-intel.puzzles": "msse-intel:gu8tz603cz=medium|MSCE PSS Class 8|2021|1,medium-hard|MSCE PSS Class 8|2021|0;msse-intel:euhmlqnchv=medium|MSCE PSS Class 8|2023|1,medium-hard|MSCE PSS Class 8|2023|0;msse-intel:e3x74bo77a=medium|MSCE PSS Class 8|2025|0,hard|MSCE PSS Class 8|2025|2",
      "msse-intel.series": "msse-intel:3tdahlh49a=hard|MSCE PSS Class 8|2025|0,hard|MSCE PSS Class 8|2025|0,medium|MSCE PSS Class 8|2025|0,medium|MSCE PSS Class 8|2025|0",
      "msse-math.statistics": "msse-math:zo7zniwnmp=medium|MSCE PSS Class 8|2018|0,medium-hard|MSCE PSS Class 8|2018|0;msse-math:yasltvc3g7=medium-hard|MSCE PSS Class 8|2019|0,medium|MSCE PSS Class 8|2019|1,medium|MSCE PSS Class 8|2019|0;msse-math:8b9uifkiaa=medium|MSCE PSS Class 8|2021|1,medium-hard|MSCE PSS Class 8|2021|0;msse-math:f9gw91eua6=medium|MSCE PSS Class 8|2024|1,medium-hard|MSCE PSS Class 8|2024|0||marathi-medium;msse-math:nr7v3xwswe=medium|MSCE UPS Class 7|2026|0,medium-hard|MSCE UPS Class 7|2026|0",
      "msse-mr.fl-comprehension": "msse-mr:5v6dmq9kie=medium|MSCE PSS Class 8|2018|0||marathi-medium,medium-hard|MSCE PSS Class 8|2018|0||marathi-medium;msse-mr:bf7d0fyukq=hard|MSCE PSS Class 8|2018|2||marathi-medium,medium-hard|MSCE PSS Class 8|2018|0||marathi-medium,medium|MSCE PSS Class 8|2018|1||marathi-medium;msse-mr:rewf4vlyu5=medium|MSCE PSS Class 8|2019|1||marathi-medium,medium|MSCE PSS Class 8|2019|0||marathi-medium;msse-mr:5e72p309qz=medium-hard|MSCE PSS Class 8|2021|0||marathi-medium,medium|MSCE PSS Class 8|2021|0||marathi-medium,medium|MSCE PSS Class 8|2021|0||marathi-medium;msse-mr:daf7ex6aun=medium|MSCE PSS Class 8|2021|1||marathi-medium,medium-hard|MSCE PSS Class 8|2021|0||marathi-medium;msse-mr:jdlmimu9nd=medium|MSCE PSS Class 8|2022|0||marathi-medium,medium|MSCE PSS Class 8|2022|0||marathi-medium;msse-mr:uv88wwtwmb=medium|MSCE PSS Class 8|2022|0||marathi-medium,medium|MSCE PSS Class 8|2022|1||marathi-medium;msse-mr:q8md7bd7f9=medium|MSCE PSS Class 8|2023|0||marathi-medium,medium|MSCE PSS Class 8|2023|1||marathi-medium,hard|MSCE PSS Class 8|2023|0||marathi-medium;msse-mr:2vwvwde8xt=medium|MSCE PSS Class 8|2023|0||marathi-medium,medium|MSCE PSS Class 8|2023|0||marathi-medium,medium-hard|MSCE PSS Class 8|2023|0||marathi-medium;msse-mr:rceajbnp98=medium|MSCE PSS Class 8|2024|1||marathi-medium,medium|MSCE PSS Class 8|2024|0||marathi-medium,medium-hard|MSCE PSS Class 8|2024|0||marathi-medium;msse-mr:q01hy0h7lx=medium|MSCE PSS Class 8|2024|1||marathi-medium,medium-hard|MSCE PSS Class 8|2024|0||marathi-medium,medium-hard|MSCE PSS Class 8|2024|0||marathi-medium;msse-mr:atur1s6qc3=medium|MSCE PSS Class 8|2025|1||marathi-medium,medium-hard|MSCE PSS Class 8|2025|0||marathi-medium,hard|MSCE PSS Class 8|2025|0||marathi-medium;msse-mr:vfk3d992sc=medium-hard|MSCE PSS Class 8|2025|0||marathi-medium,medium-hard|MSCE PSS Class 8|2025|0||marathi-medium,medium|MSCE PSS Class 8|2025|0||marathi-medium;msse-mr:z7x5nppjbl=medium-hard|MSCE PSS Class 8|2026|0||marathi-medium,medium|MSCE PSS Class 8|2026|0||marathi-medium,medium-hard|MSCE PSS Class 8|2026|0||marathi-medium;msse-mr:aivyq8v8sg=medium|MSCE PSS Class 8|2026|1||marathi-medium,medium|MSCE PSS Class 8|2026|0||marathi-medium,hard|MSCE PSS Class 8|2026|0||marathi-medium;msse-mr:6u3t56q4u9=medium-hard|MSCE UPS Class 7|2026|0||marathi-medium,medium-hard|MSCE UPS Class 7|2026|0||marathi-medium,medium|MSCE UPS Class 7|2026|1||marathi-medium",
      "msse-mr.fl-grammar": "msse-mr:jdlmimu9nd=medium-hard|MSCE PSS Class 8|2022|0||marathi-medium;msse-mr:uv88wwtwmb=medium-hard|MSCE PSS Class 8|2022|0||marathi-medium",
      "msse-mr.fl-vocabulary": "msse-mr:5v6dmq9kie=medium|MSCE PSS Class 8|2018|0||marathi-medium;msse-mr:rewf4vlyu5=medium-hard|MSCE PSS Class 8|2019|0||marathi-medium;msse-mr:daf7ex6aun=medium|MSCE PSS Class 8|2021|0||marathi-medium",
      "msse-mr.tl-comprehension": "msse-mr:mf4du7qqjf=medium|MSCE PSS Class 8|2018|0||english-medium,medium|MSCE PSS Class 8|2018|1||english-medium,medium-hard|MSCE PSS Class 8|2018|0||english-medium;msse-mr:mdyzkis36n=medium-hard|MSCE PSS Class 8|2019|0||english-medium,medium-hard|MSCE PSS Class 8|2019|0||english-medium,medium|MSCE PSS Class 8|2019|1||english-medium;msse-mr:etckuwk8uu=medium|MSCE PSS Class 8|2021|1||english-medium,medium|MSCE PSS Class 8|2021|0||english-medium;msse-mr:3kfu3n35jp=medium-hard|MSCE PSS Class 8|2022|0||english-medium,medium|MSCE PSS Class 8|2022|0||english-medium,medium|MSCE PSS Class 8|2022|1||english-medium;msse-mr:3w2q1k136w=medium|MSCE PSS Class 8|2023|0||english-medium,medium-hard|MSCE PSS Class 8|2023|0||english-medium,medium|MSCE PSS Class 8|2023|0||english-medium;msse-mr:so4f3ju3kj=medium|MSCE PSS Class 8|2023|1||english-medium,medium-hard|MSCE PSS Class 8|2023|0||english-medium,medium|MSCE PSS Class 8|2023|1||english-medium;msse-mr:htl03mz6tf=medium|MSCE PSS Class 8|2024|1||english-medium,medium|MSCE PSS Class 8|2024|1||english-medium,medium-hard|MSCE PSS Class 8|2024|0||english-medium;msse-mr:6dwty0hv2p=medium|MSCE PSS Class 8|2025|1||english-medium,medium-hard|MSCE PSS Class 8|2025|0||english-medium,hard|MSCE PSS Class 8|2025|0||english-medium;msse-mr:lh2y0qnxk1=medium-hard|MSCE PSS Class 8|2025|0||english-medium,medium|MSCE PSS Class 8|2025|1||english-medium,medium|MSCE PSS Class 8|2025|1||english-medium;msse-mr:q4ykil3g4v=medium|MSCE PSS Class 8|2026|0||english-medium,medium|MSCE PSS Class 8|2026|1||english-medium,hard|MSCE PSS Class 8|2026|0||english-medium;msse-mr:8r8hdxdmdv=medium-hard|MSCE PSS Class 8|2026|0||english-medium,medium|MSCE PSS Class 8|2026|0||english-medium,medium-hard|MSCE PSS Class 8|2026|0||english-medium;msse-mr:qrjtd2q23m=medium|MSCE UPS Class 7|2026|1||english-medium,medium-hard|MSCE UPS Class 7|2026|0||english-medium;msse-mr:6mqp64qdyp=medium|MSCE UPS Class 7|2026|1||english-medium,medium|MSCE UPS Class 7|2026|1||english-medium",
      "msse-mr.tl-grammar": "msse-mr:qrjtd2q23m=hard|MSCE UPS Class 7|2026|0||english-medium",
      "msse-mr.tl-vocabulary": "msse-mr:etckuwk8uu=medium-hard|MSCE PSS Class 8|2021|0||english-medium;msse-mr:6mqp64qdyp=medium-hard|MSCE UPS Class 7|2026|0||english-medium"
    },
    "linkIds": {
      "file": "links/msse-7.8bc6139e9063.json",
      "count": 1101,
      "bytes": 14376,
      "sha256": "8bc6139e90634d6498535d2244e9b03eba714d9bf181703ba64a2ef0d5bd4d73"
    },
    "pyq": {
      "papers": [
        {
          "exam": "MSCE PSS Class 8",
          "year": 2017,
          "paper": "Paper 1",
          "n": 48,
          "dropped": 1,
          "hm": 4
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2017,
          "paper": "Paper 1",
          "n": 24,
          "dropped": 2,
          "shift": "english-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2017,
          "paper": "Paper 1",
          "n": 25,
          "leftOut": 1,
          "shift": "marathi-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2017,
          "paper": "Paper 2",
          "n": 71,
          "leftOut": 4,
          "shift": "marathi-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2018,
          "paper": "Paper 1",
          "n": 48,
          "hm": 4
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2018,
          "paper": "Paper 1",
          "n": 25,
          "dropped": 1,
          "leftOut": 1,
          "hm": 1,
          "shift": "english-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2018,
          "paper": "Paper 1",
          "n": 25,
          "leftOut": 2,
          "shift": "marathi-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2018,
          "paper": "Paper 2",
          "n": 42,
          "dropped": 1,
          "leftOut": 1,
          "hm": 4
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2018,
          "paper": "Paper 2",
          "n": 27,
          "dropped": 2,
          "leftOut": 2,
          "hm": 1,
          "shift": "english-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2018,
          "paper": "Paper 2",
          "n": 30,
          "dropped": 1,
          "shift": "marathi-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2019,
          "paper": "Paper 1",
          "n": 46,
          "dropped": 1,
          "hm": 2
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2019,
          "paper": "Paper 1",
          "n": 26,
          "dropped": 2,
          "hm": 1,
          "shift": "english-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2019,
          "paper": "Paper 1",
          "n": 27,
          "leftOut": 1,
          "shift": "marathi-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2019,
          "paper": "Paper 2",
          "n": 40,
          "dropped": 2,
          "leftOut": 1,
          "hm": 4
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2019,
          "paper": "Paper 2",
          "n": 30,
          "dropped": 2,
          "hm": 1,
          "shift": "english-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2019,
          "paper": "Paper 2",
          "n": 28,
          "dropped": 3,
          "leftOut": 1,
          "hm": 1,
          "shift": "marathi-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2021,
          "paper": "Paper 1",
          "n": 48,
          "hm": 2
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2021,
          "paper": "Paper 1",
          "n": 26,
          "dropped": 1,
          "shift": "english-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2021,
          "paper": "Paper 1",
          "n": 26,
          "leftOut": 1,
          "shift": "marathi-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2021,
          "paper": "Paper 2",
          "n": 43,
          "leftOut": 1,
          "hm": 2
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2021,
          "paper": "Paper 2",
          "n": 28,
          "leftOut": 3,
          "shift": "english-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2021,
          "paper": "Paper 2",
          "n": 28,
          "leftOut": 3,
          "shift": "marathi-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2022,
          "paper": "Paper 1",
          "n": 50,
          "hm": 4
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2022,
          "paper": "Paper 1",
          "n": 24,
          "leftOut": 1,
          "shift": "english-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2022,
          "paper": "Paper 1",
          "n": 24,
          "leftOut": 1,
          "shift": "marathi-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2022,
          "paper": "Paper 2",
          "n": 37,
          "dropped": 1,
          "leftOut": 4,
          "hm": 5
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2022,
          "paper": "Paper 2",
          "n": 31,
          "leftOut": 2,
          "shift": "english-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2022,
          "paper": "Paper 2",
          "n": 33,
          "shift": "marathi-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2023,
          "paper": "Paper 1",
          "n": 50,
          "hm": 2
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2023,
          "paper": "Paper 1",
          "n": 24,
          "dropped": 1,
          "hm": 1,
          "shift": "english-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2023,
          "paper": "Paper 1",
          "n": 25,
          "shift": "marathi-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2023,
          "paper": "Paper 2",
          "n": 43,
          "hm": 4
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2023,
          "paper": "Paper 2",
          "n": 32,
          "shift": "english-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2023,
          "paper": "Paper 2",
          "n": 32,
          "shift": "marathi-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2024,
          "paper": "Paper 1",
          "n": 49,
          "hm": 3
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2024,
          "paper": "Paper 1",
          "n": 25,
          "dropped": 1,
          "shift": "english-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2024,
          "paper": "Paper 1",
          "n": 26,
          "shift": "marathi-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2024,
          "paper": "Paper 2",
          "n": 45,
          "hm": 4
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2024,
          "paper": "Paper 2",
          "n": 30,
          "hm": 1,
          "shift": "english-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2024,
          "paper": "Paper 2",
          "n": 30,
          "shift": "marathi-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2025,
          "paper": "Paper 1",
          "n": 50,
          "hm": 1
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2025,
          "paper": "Paper 1",
          "n": 23,
          "dropped": 2,
          "shift": "english-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2025,
          "paper": "Paper 1",
          "n": 25,
          "shift": "marathi-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2025,
          "paper": "Paper 2",
          "n": 43,
          "hm": 1
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2025,
          "paper": "Paper 2",
          "n": 32,
          "hm": 2,
          "shift": "english-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2025,
          "paper": "Paper 2",
          "n": 32,
          "shift": "marathi-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2026,
          "paper": "Paper 1",
          "n": 50,
          "hm": 4
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2026,
          "paper": "Paper 1",
          "n": 25,
          "shift": "english-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2026,
          "paper": "Paper 1",
          "n": 25,
          "shift": "marathi-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2026,
          "paper": "Paper 2",
          "n": 45,
          "hm": 3
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2026,
          "paper": "Paper 2",
          "n": 29,
          "dropped": 1,
          "shift": "english-medium"
        },
        {
          "exam": "MSCE PSS Class 8",
          "year": 2026,
          "paper": "Paper 2",
          "n": 30,
          "shift": "marathi-medium"
        },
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
        "msse-en.fl-creative-writing": 28,
        "msse-en.fl-grammar": 46,
        "msse-en.fl-language-study": 44,
        "msse-en.fl-misc": 12,
        "msse-en.fl-reading": 86,
        "msse-en.fl-vocabulary": 40,
        "msse-en.fl-word-games": 11,
        "msse-en.tl-creative-writing": 39,
        "msse-en.tl-grammar": 17,
        "msse-en.tl-language-study": 56,
        "msse-en.tl-misc": 6,
        "msse-en.tl-reading": 41,
        "msse-en.tl-vocabulary": 40,
        "msse-en.tl-word-puzzles": 19,
        "msse-intel.analogy": 56,
        "msse-intel.classification": 56,
        "msse-intel.coding": 46,
        "msse-intel.comprehension": 56,
        "msse-intel.figure-analysis": 51,
        "msse-intel.like-terms": 5,
        "msse-intel.logic": 33,
        "msse-intel.mirror-image": 17,
        "msse-intel.puzzles": 88,
        "msse-intel.pyramids": 27,
        "msse-intel.rhythm": 30,
        "msse-intel.series": 53,
        "msse-intel.water-image": 14,
        "msse-math.algebra": 87,
        "msse-math.applied": 79,
        "msse-math.geometry": 95,
        "msse-math.measurement": 97,
        "msse-math.numbers": 34,
        "msse-math.operations": 81,
        "msse-math.statistics": 30,
        "msse-mr.fl-comprehension": 54,
        "msse-mr.fl-grammar": 106,
        "msse-mr.fl-literature": 18,
        "msse-mr.fl-vocabulary": 66,
        "msse-mr.tl-comprehension": 49,
        "msse-mr.tl-grammar": 73,
        "msse-mr.tl-literature": 17,
        "msse-mr.tl-vocabulary": 82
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
