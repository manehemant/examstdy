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
    "id": "msse-4",
    "version": "2026.12",
    "status": "beta",
    "picker": {
      "featured": true,
      "title": {
        "mr": "शिष्यवृत्ती परीक्षा – इयत्ता ४",
        "en": "Scholarship Exam – Class 4"
      }
    },
    "names": {
      "en": "Primary Scholarship Examination (Class 4)",
      "long": {
        "en": "Maharashtra Primary Scholarship Examination, Std. 4 (PSE), conducted by the Maharashtra State Council of Examination, Pune",
        "mr": "महाराष्ट्र प्राथमिक शिष्यवृत्ती परीक्षा, इ. ४ थी (PSE); आयोजक: महाराष्ट्र राज्य परीक्षा परिषद, पुणे"
      },
      "mr": "प्राथमिक शिष्यवृत्ती परीक्षा (इ. ४ थी)"
    },
    "examContext": {
      "value": "PSE: the state scholarship exam for Class 4 students in Maharashtra, run by MSCE Pune under the GR of 17 Oct 2025, which moved the exams from Class 5/8 to Class 4/7. First held 26 April 2026 (transition year); from 2026-27 held every year, usually on the second or third Sunday of February. Next exam: Sunday 21 February 2027.",
      "source": "msce-gr-2025-10-17",
      "verifiedOn": "2026-12-06",
      "note": "Date of the 2027 exam: msce-notif-2027. 2025-26 was a one-time transition year with both the old Class 5/8 exams (22 Feb 2026) and the new Class 4/7 exams (26 Apr 2026)."
    },
    "description": {
      "en": "Marathi, English, Mathematics and Intelligence Test practice for the Maharashtra Primary Scholarship Examination (Class 4), in Marathi and English medium.",
      "mr": "प्राथमिक शिष्यवृत्ती परीक्षा (इ. ४ थी) साठी मराठी, इंग्रजी, गणित व बुद्धिमत्ता चाचणीचा सराव (मराठी व इंग्रजी माध्यम)."
    },
    "exam": {
      "conductingBody": "Maharashtra State Council of Examination (MSCE), Pune (महाराष्ट्र राज्य परीक्षा परिषद, पुणे)",
      "conductingBodyLabel": {
        "en": "Maharashtra State Council of Examination (MSCE), Pune (महाराष्ट्र राज्य परीक्षा परिषद, पुणे)",
        "mr": "महाराष्ट्र राज्य परीक्षा परिषद, पुणे"
      },
      "officialName": {
        "en": "Maharashtra Primary Scholarship Examination",
        "mr": "प्राथमिक शिष्यवृत्ती परीक्षा (इ. ४ थी)"
      },
      "abbrev": "PSE"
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
        9,
        10
      ],
      "minorsExpected": true,
      "countries": [
        "IN"
      ],
      "ageLimit": {
        "value": {
          "all": 10,
          "disabled": 14,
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
        }
      }
    },
    "onboarding": {
      "stage": {
        "options": [
          "class-4",
          "class-3"
        ],
        "levelPrior": {
          "class-4": "medium",
          "class-3": "medium"
        },
        "note": "class-4: sitting the coming February exam; class-3: preparing a year early. Both start at medium (owner rule 2026-11-20)."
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
                "id": "msse-mr.fl-comprehension.dialogue",
                "name": {
                  "en": "Dialogue-based questions",
                  "mr": "संवादावर आधारित प्रश्न"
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
                "id": "msse-mr.fl-comprehension.advertisement",
                "name": {
                  "en": "Advertisement-based questions",
                  "mr": "जाहिरातीवर आधारित प्रश्न"
                }
              }
            ]
          },
          {
            "id": "msse-mr.fl-vocabulary",
            "name": {
              "en": "Command of vocabulary",
              "mr": "शब्दसंपत्तीवरील प्रभुत्व"
            },
            "weight": 0.4,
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
                "id": "msse-mr.fl-vocabulary.collective-words",
                "name": {
                  "en": "Collective words",
                  "mr": "समूहदर्शक शब्द"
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
                "id": "msse-mr.fl-vocabulary.figurative-words",
                "name": {
                  "en": "Figurative words",
                  "mr": "आलंकारिक शब्द"
                }
              },
              {
                "id": "msse-mr.fl-vocabulary.paired-words",
                "name": {
                  "en": "Paired words",
                  "mr": "जोडशब्द"
                }
              },
              {
                "id": "msse-mr.fl-vocabulary.crossword",
                "name": {
                  "en": "Word puzzles",
                  "mr": "शब्दकोडी"
                }
              },
              {
                "id": "msse-mr.fl-vocabulary.multiple-meanings",
                "name": {
                  "en": "Different meanings of one word",
                  "mr": "एकाच शब्दाचे भिन्न अर्थ शोधणे"
                }
              },
              {
                "id": "msse-mr.fl-vocabulary.word-building",
                "name": {
                  "en": "Making meaningful words from letters",
                  "mr": "अक्षर जुळवून अर्थपूर्ण शब्द तयार करणे"
                }
              },
              {
                "id": "msse-mr.fl-vocabulary.young-home-sound",
                "name": {
                  "en": "Words for young ones, homes and sounds",
                  "mr": "पिलू दर्शक, घर दर्शक, ध्वनी दर्शक शब्द"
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
                "id": "msse-mr.fl-vocabulary.idioms",
                "name": {
                  "en": "Idioms",
                  "mr": "वाक्प्रचार"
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
            "weight": 0.32,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-mr.fl-grammar.alphabet",
                "name": {
                  "en": "The alphabet",
                  "mr": "वर्णमाला"
                }
              },
              {
                "id": "msse-mr.fl-grammar.dictionary-order",
                "name": {
                  "en": "Dictionary order",
                  "mr": "शब्दकोशाप्रमाणे शब्दांचा क्रम लावणे"
                }
              },
              {
                "id": "msse-mr.fl-grammar.parts-of-speech",
                "name": {
                  "en": "Parts of speech: noun, pronoun, adjective, verb",
                  "mr": "शब्दांच्या जाती: नाम, सर्वनाम, विशेषण, क्रियापद"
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
                "id": "msse-mr.fl-grammar.tense",
                "name": {
                  "en": "Tense",
                  "mr": "काळ"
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
                "id": "msse-mr.fl-grammar.sentence-parts",
                "name": {
                  "en": "Parts of a sentence",
                  "mr": "वाक्यांचे भाग"
                }
              },
              {
                "id": "msse-mr.fl-grammar.correct-spelling",
                "name": {
                  "en": "Correct and incorrect words",
                  "mr": "शुद्ध-अशुद्ध शब्द"
                }
              },
              {
                "id": "msse-mr.fl-grammar.affixes",
                "name": {
                  "en": "Words formed with suffixes and prefixes",
                  "mr": "प्रत्यय घटित व उपसर्ग घटित शब्द"
                }
              }
            ]
          },
          {
            "id": "msse-mr.fl-literature",
            "name": {
              "en": "Language-related general knowledge",
              "mr": "भाषाविषयक सामान्यज्ञान"
            },
            "weight": 0.04,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-mr.fl-literature.authors-poets",
                "name": {
                  "en": "Authors and poets: works and pen names",
                  "mr": "लेखक, कवी: ग्रंथ व टोपणनावे"
                }
              },
              {
                "id": "msse-mr.fl-literature.sports",
                "name": {
                  "en": "Games and players",
                  "mr": "खेळ-खेळाडू"
                }
              },
              {
                "id": "msse-mr.fl-literature.days",
                "name": {
                  "en": "Days of note",
                  "mr": "दिनविशेष"
                }
              },
              {
                "id": "msse-mr.fl-literature.awards",
                "name": {
                  "en": "Awards and titles",
                  "mr": "विविध पुरस्कार, पदवी / किताब"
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
            "weight": 0.24,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-en.fl-vocabulary.word-formation",
                "name": {
                  "en": "Word formation"
                }
              },
              {
                "id": "msse-en.fl-vocabulary.homophones",
                "name": {
                  "en": "Homophones"
                }
              },
              {
                "id": "msse-en.fl-vocabulary.antonyms-synonyms",
                "name": {
                  "en": "Antonyms and synonyms"
                }
              },
              {
                "id": "msse-en.fl-vocabulary.compound-words",
                "name": {
                  "en": "Compound words"
                }
              },
              {
                "id": "msse-en.fl-vocabulary.one-word",
                "name": {
                  "en": "One word for many"
                }
              },
              {
                "id": "msse-en.fl-vocabulary.young-ones",
                "name": {
                  "en": "Names of young ones"
                }
              },
              {
                "id": "msse-en.fl-vocabulary.professions",
                "name": {
                  "en": "Professions"
                }
              },
              {
                "id": "msse-en.fl-vocabulary.jumbled-spellings",
                "name": {
                  "en": "Jumbled spellings"
                }
              },
              {
                "id": "msse-en.fl-vocabulary.word-puzzles",
                "name": {
                  "en": "Word puzzles"
                }
              },
              {
                "id": "msse-en.fl-vocabulary.alphabetical-order",
                "name": {
                  "en": "Alphabetical order"
                }
              },
              {
                "id": "msse-en.fl-vocabulary.sound-words",
                "name": {
                  "en": "Words for sounds"
                }
              },
              {
                "id": "msse-en.fl-vocabulary.singular-plural",
                "name": {
                  "en": "Singular and plural"
                }
              },
              {
                "id": "msse-en.fl-vocabulary.short-from-long",
                "name": {
                  "en": "Short words from long words"
                }
              },
              {
                "id": "msse-en.fl-vocabulary.spelling",
                "name": {
                  "en": "Correctly spelt words"
                }
              }
            ]
          },
          {
            "id": "msse-en.fl-word-games",
            "name": {
              "en": "Word games",
              "mr": "शब्दखेळ"
            },
            "weight": 0.08,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-en.fl-word-games.puzzles",
                "name": {
                  "en": "Puzzles"
                }
              },
              {
                "id": "msse-en.fl-word-games.word-register",
                "name": {
                  "en": "Word register"
                }
              },
              {
                "id": "msse-en.fl-word-games.related-words",
                "name": {
                  "en": "Related words"
                }
              },
              {
                "id": "msse-en.fl-word-games.words-pictures",
                "name": {
                  "en": "Matching words and pictures"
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
            "weight": 0.24,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-en.fl-grammar.nouns",
                "name": {
                  "en": "Nouns: common, proper, collective, abstract"
                }
              },
              {
                "id": "msse-en.fl-grammar.pronouns",
                "name": {
                  "en": "Personal pronouns"
                }
              },
              {
                "id": "msse-en.fl-grammar.adjectives",
                "name": {
                  "en": "Adjectives and degrees of comparison"
                }
              },
              {
                "id": "msse-en.fl-grammar.verbs",
                "name": {
                  "en": "Verbs: conjugation, main and auxiliary"
                }
              },
              {
                "id": "msse-en.fl-grammar.adverbs",
                "name": {
                  "en": "Adverbs"
                }
              },
              {
                "id": "msse-en.fl-grammar.prepositions",
                "name": {
                  "en": "Prepositions"
                }
              },
              {
                "id": "msse-en.fl-grammar.conjunctions",
                "name": {
                  "en": "Conjunctions"
                }
              },
              {
                "id": "msse-en.fl-grammar.articles",
                "name": {
                  "en": "Articles (vowel and consonant sounds)"
                }
              },
              {
                "id": "msse-en.fl-grammar.subject-predicate",
                "name": {
                  "en": "Subject and predicate"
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
            "weight": 0.06,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-en.fl-language-study.punctuation",
                "name": {
                  "en": "Punctuation marks"
                }
              },
              {
                "id": "msse-en.fl-language-study.contractions",
                "name": {
                  "en": "Contracted and expanded forms"
                }
              },
              {
                "id": "msse-en.fl-language-study.idioms-phrases",
                "name": {
                  "en": "Idioms and phrases"
                }
              },
              {
                "id": "msse-en.fl-language-study.proverbs",
                "name": {
                  "en": "Proverbs"
                }
              },
              {
                "id": "msse-en.fl-language-study.instructions-signs",
                "name": {
                  "en": "Following instructions and road signs"
                }
              },
              {
                "id": "msse-en.fl-language-study.story-elements",
                "name": {
                  "en": "Elements of a story"
                }
              },
              {
                "id": "msse-en.fl-language-study.tenses",
                "name": {
                  "en": "Tenses: present, past, future"
                }
              },
              {
                "id": "msse-en.fl-language-study.sentence-making",
                "name": {
                  "en": "Making meaningful sentences"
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
            "weight": 0.08,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-en.fl-creative-writing.titles-captions",
                "name": {
                  "en": "Titles, captions and headlines"
                }
              },
              {
                "id": "msse-en.fl-creative-writing.paragraph-story",
                "name": {
                  "en": "Paragraphs, stories, processes, events, speeches, flow charts"
                }
              },
              {
                "id": "msse-en.fl-creative-writing.autobiography",
                "name": {
                  "en": "Autobiography of a thing"
                }
              },
              {
                "id": "msse-en.fl-creative-writing.letters",
                "name": {
                  "en": "Formal and informal letters"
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
                "id": "msse-en.fl-reading.passages",
                "name": {
                  "en": "Descriptive, informative, narrative and imaginative passages"
                }
              },
              {
                "id": "msse-en.fl-reading.leaflet",
                "name": {
                  "en": "Leaflets"
                }
              },
              {
                "id": "msse-en.fl-reading.skit-conversation",
                "name": {
                  "en": "Short skits and conversations"
                }
              },
              {
                "id": "msse-en.fl-reading.poem",
                "name": {
                  "en": "Poems"
                }
              }
            ]
          },
          {
            "id": "msse-en.fl-misc",
            "name": {
              "en": "Miscellaneous",
              "mr": "संकीर्ण"
            },
            "weight": 0.06,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-en.fl-misc.numbers",
                "name": {
                  "en": "Cardinal and ordinal numbers"
                }
              },
              {
                "id": "msse-en.fl-misc.non-english-words",
                "name": {
                  "en": "Non-English words"
                }
              },
              {
                "id": "msse-en.fl-misc.maps",
                "name": {
                  "en": "Reading maps"
                }
              },
              {
                "id": "msse-en.fl-misc.charts",
                "name": {
                  "en": "Charts"
                }
              },
              {
                "id": "msse-en.fl-misc.stock-expressions",
                "name": {
                  "en": "Stock expressions"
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
              "en": "Knowledge of numbers",
              "mr": "संख्याज्ञान"
            },
            "weight": 0.16,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-math.numbers.international-numerals",
                "name": {
                  "en": "Reading and writing international numerals",
                  "mr": "आंतरराष्ट्रीय संख्याचिन्हे वाचन व लेखन"
                }
              },
              {
                "id": "msse-math.numbers.five-digit",
                "name": {
                  "en": "Reading and writing numbers up to five digits",
                  "mr": "पाच अंकांपर्यंतच्या संख्यांचे वाचन व लेखन"
                }
              },
              {
                "id": "msse-math.numbers.place-value",
                "name": {
                  "en": "Face value, place value and expanded form",
                  "mr": "दर्शनी किंमत, स्थानिक किंमत, विस्तारित मांडणी"
                }
              },
              {
                "id": "msse-math.numbers.greatest-smallest",
                "name": {
                  "en": "Greatest and smallest numbers from given digits",
                  "mr": "मोठ्यात मोठी व लहानात लहान संख्या"
                }
              },
              {
                "id": "msse-math.numbers.ordering",
                "name": {
                  "en": "Ascending and descending order, comparison",
                  "mr": "चढता क्रम व उतरता क्रम, तुलना"
                }
              },
              {
                "id": "msse-math.numbers.one-to-hundred",
                "name": {
                  "en": "Questions on the numbers 1 to 100",
                  "mr": "1 ते 100 संख्यांवर आधारित प्रश्न"
                }
              },
              {
                "id": "msse-math.numbers.even-odd",
                "name": {
                  "en": "Even and odd numbers",
                  "mr": "सम, विषम संख्या"
                }
              },
              {
                "id": "msse-math.numbers.prime-composite",
                "name": {
                  "en": "Prime, composite, triangular and square numbers up to 100",
                  "mr": "1 ते 100 मधील मूळ, संयुक्त, त्रिकोणी व चौरस संख्या"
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
            "weight": 0.2,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-math.operations.addition",
                "name": {
                  "en": "Addition with carrying (up to five digits), word problems",
                  "mr": "हातच्याची बेरीज (पाच अंकी), शाब्दिक उदाहरणे"
                }
              },
              {
                "id": "msse-math.operations.subtraction",
                "name": {
                  "en": "Subtraction with borrowing (up to five digits), word problems",
                  "mr": "हातच्याची वजाबाकी (पाच अंकी), शाब्दिक उदाहरणे"
                }
              },
              {
                "id": "msse-math.operations.multiplication",
                "name": {
                  "en": "Multiplication (three-digit by two-digit), word problems",
                  "mr": "गुणाकार (तीन अंकी × दोन अंकी), शाब्दिक उदाहरणे"
                }
              },
              {
                "id": "msse-math.operations.division",
                "name": {
                  "en": "Division (three-digit by two-digit), word problems",
                  "mr": "भागाकार (तीन अंकी ÷ दोन अंकी), शाब्दिक उदाहरणे"
                }
              }
            ]
          },
          {
            "id": "msse-math.fractions",
            "name": {
              "en": "Fractions",
              "mr": "अपूर्णांक"
            },
            "weight": 0.12,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-math.fractions.meaning",
                "name": {
                  "en": "Meaning, reading and writing fractions",
                  "mr": "अपूर्णांकाचे अर्थ, वाचन व लेखन"
                }
              },
              {
                "id": "msse-math.fractions.like-unlike",
                "name": {
                  "en": "Like and unlike fractions, comparing and ordering",
                  "mr": "समच्छेद व भिन्नच्छेद अपूर्णांक, लहानमोठेपणा, चढता-उतरता क्रम"
                }
              },
              {
                "id": "msse-math.fractions.proper-improper-mixed",
                "name": {
                  "en": "Proper, improper and mixed fractions, conversion and comparison",
                  "mr": "अंशाधिक, छेदाधिक व पूर्णांकयुक्त अपूर्णांक, तुलना व रूपांतर"
                }
              }
            ]
          },
          {
            "id": "msse-math.measurement",
            "name": {
              "en": "Measurement",
              "mr": "मापन / महत्त्वमापन"
            },
            "weight": 0.2,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-math.measurement.metric-units",
                "name": {
                  "en": "Length, mass and capacity: unit conversion, addition, subtraction, word problems",
                  "mr": "लांबी, वस्तुमान, धारकता एककांचे रूपांतर, बेरीज, वजाबाकी व शाब्दिक उदाहरणे"
                }
              },
              {
                "id": "msse-math.measurement.time",
                "name": {
                  "en": "Time: a.m. and p.m., hours, minutes and seconds",
                  "mr": "कालमापन: घड्याळ (मध्यान्हपूर्व, मध्यान्होत्तर), तास, मिनिटे"
                }
              },
              {
                "id": "msse-math.measurement.calendar",
                "name": {
                  "en": "The calendar",
                  "mr": "दिनदर्शिका"
                }
              },
              {
                "id": "msse-math.measurement.paper-measure",
                "name": {
                  "en": "Paper measurement (ream, gross)",
                  "mr": "कागदमापन"
                }
              },
              {
                "id": "msse-math.measurement.money",
                "name": {
                  "en": "Coins and notes, rupee-paise conversion, word problems",
                  "mr": "नाणी-नोटा (रुपये-पैसे) रूपांतर, शाब्दिक उदाहरणे"
                }
              }
            ]
          },
          {
            "id": "msse-math.patterns",
            "name": {
              "en": "Patterns",
              "mr": "आकृतिबंध"
            },
            "weight": 0.08,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-math.patterns.shape-patterns",
                "name": {
                  "en": "Patterns of geometric shapes",
                  "mr": "भौमितिक आकार"
                }
              },
              {
                "id": "msse-math.patterns.number-patterns",
                "name": {
                  "en": "Number patterns",
                  "mr": "संख्या"
                }
              },
              {
                "id": "msse-math.patterns.freehand-patterns",
                "name": {
                  "en": "Freehand shapes",
                  "mr": "विविध मुक्तहस्त आकृत्या"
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
            "weight": 0.18,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-math.geometry.angles",
                "name": {
                  "en": "Angles and their types (right, acute, obtuse)",
                  "mr": "कोन व त्यांचे प्रकार"
                }
              },
              {
                "id": "msse-math.geometry.symmetry",
                "name": {
                  "en": "Symmetry",
                  "mr": "सममिती"
                }
              },
              {
                "id": "msse-math.geometry.polygons",
                "name": {
                  "en": "Triangle, square, rectangle: sides and vertices",
                  "mr": "शिरोबिंदू, बाजू: त्रिकोण, चौरस, आयत"
                }
              },
              {
                "id": "msse-math.geometry.circle",
                "name": {
                  "en": "Circle: radius, chord, diameter, centre, circumference, interior, exterior",
                  "mr": "वर्तुळ: त्रिज्या, जीवा, व्यास, केंद्र, कड, अंतर्भाग, बाह्यभाग"
                }
              },
              {
                "id": "msse-math.geometry.perimeter",
                "name": {
                  "en": "Perimeter of triangle, rectangle, square",
                  "mr": "परिमिती: त्रिकोण, आयत, चौरस"
                }
              },
              {
                "id": "msse-math.geometry.area",
                "name": {
                  "en": "Area of rectangle and square",
                  "mr": "क्षेत्रफळ: आयत, चौरस"
                }
              },
              {
                "id": "msse-math.geometry.solids-nets",
                "name": {
                  "en": "Three-dimensional objects and nets",
                  "mr": "त्रिमिती वस्तू व घडणी"
                }
              },
              {
                "id": "msse-math.geometry.cone-cylinder-sphere",
                "name": {
                  "en": "Cone, cylinder, sphere (edges, corners)",
                  "mr": "दंडगोल, शंकू व गोल (कडा व कोपरे)"
                }
              },
              {
                "id": "msse-math.geometry.cube-cuboid",
                "name": {
                  "en": "Cube and cuboid (edges, vertices, faces)",
                  "mr": "इष्टिकाचिती व घन (कडा, शिरोबिंदू, पृष्ठे)"
                }
              }
            ]
          },
          {
            "id": "msse-math.pictographs",
            "name": {
              "en": "Pictographs",
              "mr": "चित्रालेख"
            },
            "weight": 0.06,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-math.pictographs.reading",
                "name": {
                  "en": "Reading information from pictographs",
                  "mr": "चित्ररूप माहितीचे आकलन"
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
            "id": "msse-en.tl-alphabet",
            "name": {
              "en": "Letters of the alphabet",
              "mr": "वर्णमाला"
            },
            "weight": 0.04,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-en.tl-alphabet.letter-sounds",
                "name": {
                  "en": "Letter names and their sounds"
                }
              },
              {
                "id": "msse-en.tl-alphabet.word-formation",
                "name": {
                  "en": "Forming words from given letters"
                }
              }
            ]
          },
          {
            "id": "msse-en.tl-vocabulary",
            "name": {
              "en": "Vocabulary",
              "mr": "शब्दसंग्रह"
            },
            "weight": 0.28,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-en.tl-vocabulary.picture-words",
                "name": {
                  "en": "Words for pictures (action and describing words)"
                }
              },
              {
                "id": "msse-en.tl-vocabulary.rhyming",
                "name": {
                  "en": "Rhyming words"
                }
              },
              {
                "id": "msse-en.tl-vocabulary.opposites",
                "name": {
                  "en": "Opposite words"
                }
              },
              {
                "id": "msse-en.tl-vocabulary.word-register",
                "name": {
                  "en": "Word register"
                }
              },
              {
                "id": "msse-en.tl-vocabulary.small-words",
                "name": {
                  "en": "Small words in a bigger word"
                }
              },
              {
                "id": "msse-en.tl-vocabulary.contractions",
                "name": {
                  "en": "Contracted forms"
                }
              },
              {
                "id": "msse-en.tl-vocabulary.dictionary-skills",
                "name": {
                  "en": "Dictionary skills"
                }
              },
              {
                "id": "msse-en.tl-vocabulary.body-plants-animals",
                "name": {
                  "en": "Parts of the body, plants and animals"
                }
              },
              {
                "id": "msse-en.tl-vocabulary.animals-homes-sounds",
                "name": {
                  "en": "Birds and animals: homes and sounds"
                }
              },
              {
                "id": "msse-en.tl-vocabulary.comparisons",
                "name": {
                  "en": "Comparisons (as ... as)"
                }
              },
              {
                "id": "msse-en.tl-vocabulary.names",
                "name": {
                  "en": "Colours, things, shapes, vegetables, fruits, games"
                }
              }
            ]
          },
          {
            "id": "msse-en.tl-punctuation",
            "name": {
              "en": "Punctuation marks",
              "mr": "विरामचिन्हे"
            },
            "weight": 0.12,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-en.tl-punctuation.capitals",
                "name": {
                  "en": "Capital letters"
                }
              },
              {
                "id": "msse-en.tl-punctuation.comma",
                "name": {
                  "en": "Comma"
                }
              },
              {
                "id": "msse-en.tl-punctuation.full-stop",
                "name": {
                  "en": "Full stop"
                }
              },
              {
                "id": "msse-en.tl-punctuation.question-mark",
                "name": {
                  "en": "Question mark"
                }
              },
              {
                "id": "msse-en.tl-punctuation.apostrophe",
                "name": {
                  "en": "Apostrophe"
                }
              },
              {
                "id": "msse-en.tl-punctuation.exclamation",
                "name": {
                  "en": "Exclamation mark"
                }
              }
            ]
          },
          {
            "id": "msse-en.tl-numerical",
            "name": {
              "en": "Numerical information",
              "mr": "संख्यात्मक माहिती"
            },
            "weight": 0.12,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-en.tl-numerical.days",
                "name": {
                  "en": "Days of the week"
                }
              },
              {
                "id": "msse-en.tl-numerical.months",
                "name": {
                  "en": "Months of the year"
                }
              },
              {
                "id": "msse-en.tl-numerical.cardinal-ordinal",
                "name": {
                  "en": "Cardinal and ordinal numbers"
                }
              },
              {
                "id": "msse-en.tl-numerical.directions-maps",
                "name": {
                  "en": "Directions and map reading"
                }
              }
            ]
          },
          {
            "id": "msse-en.tl-creative-thinking",
            "name": {
              "en": "Creative thinking",
              "mr": "सर्जनशील विचार"
            },
            "weight": 0.12,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-en.tl-creative-thinking.clue-words",
                "name": {
                  "en": "Words from clues or pictures"
                }
              },
              {
                "id": "msse-en.tl-creative-thinking.mottos-messages",
                "name": {
                  "en": "Mottos and messages"
                }
              },
              {
                "id": "msse-en.tl-creative-thinking.puzzles",
                "name": {
                  "en": "Puzzles with clues"
                }
              },
              {
                "id": "msse-en.tl-creative-thinking.riddles",
                "name": {
                  "en": "Riddles with clues"
                }
              }
            ]
          },
          {
            "id": "msse-en.tl-stock-expressions",
            "name": {
              "en": "Stock expressions",
              "mr": "रूढ वाक्प्रयोग"
            },
            "weight": 0.08,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-en.tl-stock-expressions.greetings",
                "name": {
                  "en": "Greetings"
                }
              },
              {
                "id": "msse-en.tl-stock-expressions.instructions-pictures",
                "name": {
                  "en": "Matching instructions, expressions and pictures"
                }
              }
            ]
          },
          {
            "id": "msse-en.tl-grammar",
            "name": {
              "en": "Grammar",
              "mr": "व्याकरण"
            },
            "weight": 0.16,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-en.tl-grammar.nouns",
                "name": {
                  "en": "Nouns"
                }
              },
              {
                "id": "msse-en.tl-grammar.pronouns",
                "name": {
                  "en": "Pronouns"
                }
              },
              {
                "id": "msse-en.tl-grammar.adverbs",
                "name": {
                  "en": "Adverbs"
                }
              },
              {
                "id": "msse-en.tl-grammar.prepositions",
                "name": {
                  "en": "Prepositions"
                }
              },
              {
                "id": "msse-en.tl-grammar.articles",
                "name": {
                  "en": "Articles"
                }
              },
              {
                "id": "msse-en.tl-grammar.simple-tenses",
                "name": {
                  "en": "Simple present, past and future"
                }
              },
              {
                "id": "msse-en.tl-grammar.singular-plural",
                "name": {
                  "en": "Singular and plural"
                }
              }
            ]
          },
          {
            "id": "msse-en.tl-reading",
            "name": {
              "en": "Comprehension",
              "mr": "आकलन"
            },
            "weight": 0.08,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-en.tl-reading.prose",
                "name": {
                  "en": "Prose (up to 20 words)"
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
                  "mr": "उतारा व त्यावरील प्रश्न"
                }
              },
              {
                "id": "msse-mr.tl-comprehension.poem",
                "name": {
                  "en": "Poem-based questions",
                  "mr": "कविता व त्यावरील प्रश्न"
                }
              },
              {
                "id": "msse-mr.tl-comprehension.dialogue",
                "name": {
                  "en": "Dialogue-based questions",
                  "mr": "संवाद व त्यावरील प्रश्न"
                }
              },
              {
                "id": "msse-mr.tl-comprehension.coherent-paragraph",
                "name": {
                  "en": "Paragraph of coherent sentences",
                  "mr": "सुसंगत वाक्यांचा परिच्छेद"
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
            "weight": 0.44,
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
                  "mr": "विरुद्ध अर्थाचे शब्द"
                }
              },
              {
                "id": "msse-mr.tl-vocabulary.one-word",
                "name": {
                  "en": "One word for a group of words",
                  "mr": "शब्द समूहाबद्दल एक शब्द"
                }
              },
              {
                "id": "msse-mr.tl-vocabulary.sound-words",
                "name": {
                  "en": "Sound words",
                  "mr": "ध्वनिदर्शक शब्द"
                }
              },
              {
                "id": "msse-mr.tl-vocabulary.collective-words",
                "name": {
                  "en": "Collective words",
                  "mr": "समूहदर्शक शब्द"
                }
              },
              {
                "id": "msse-mr.tl-vocabulary.home-words",
                "name": {
                  "en": "Words for homes",
                  "mr": "घरदर्शक शब्द"
                }
              },
              {
                "id": "msse-mr.tl-vocabulary.idioms",
                "name": {
                  "en": "Idioms and their meanings",
                  "mr": "वाक्प्रचार व त्यांचे अर्थ"
                }
              },
              {
                "id": "msse-mr.tl-vocabulary.proverbs",
                "name": {
                  "en": "Proverbs and their meanings",
                  "mr": "म्हणी व त्यांचे अर्थ"
                }
              },
              {
                "id": "msse-mr.tl-vocabulary.multiple-meanings",
                "name": {
                  "en": "Different meanings of one word",
                  "mr": "एकाच शब्दाचे भिन्न अर्थ"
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
                "id": "msse-mr.tl-vocabulary.word-building",
                "name": {
                  "en": "Making meaningful words from given letters",
                  "mr": "दिलेल्या अक्षरांपासून अर्थपूर्ण शब्द तयार करणे"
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
            "weight": 0.24,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-mr.tl-grammar.parts-of-speech",
                "name": {
                  "en": "Parts of speech: noun and verb",
                  "mr": "शब्दांच्या जाती: नाम व क्रियापद"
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
                  "en": "Punctuation: full stop, comma, question mark",
                  "mr": "विरामचिन्हे: पूर्णविराम, स्वल्पविराम, प्रश्नचिन्ह"
                }
              },
              {
                "id": "msse-mr.tl-grammar.correct-spelling",
                "name": {
                  "en": "Correct and incorrect words",
                  "mr": "शुद्ध व अशुद्ध शब्द"
                }
              }
            ]
          },
          {
            "id": "msse-mr.tl-literature",
            "name": {
              "en": "General knowledge of Marathi (Sulabhbharati, Classes 1-4)",
              "mr": "1 ली ते 4 थी मराठी (सुलभभारती) विषयाशी संबंधित सामान्यज्ञान"
            },
            "weight": 0.08,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-mr.tl-literature.authors-pen-names",
                "name": {
                  "en": "Writers' works and pen names",
                  "mr": "साहित्यिकांचे साहित्य व त्यांची टोपण नावे"
                }
              },
              {
                "id": "msse-mr.tl-literature.literary-gk",
                "name": {
                  "en": "Literary general knowledge",
                  "mr": "साहित्य विषयक सामान्यज्ञान"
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
                  "en": "Following instructions: compound letters, words, letters",
                  "mr": "सूचनापालन: जोडाक्षरे, शब्द, अक्षर"
                }
              },
              {
                "id": "msse-intel.comprehension.number-sequence",
                "name": {
                  "en": "Number series",
                  "mr": "संख्यामालिका"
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
              "mr": "क्रम ओळखणे"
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
                  "mr": "आकृत्यांची मालिका"
                }
              },
              {
                "id": "msse-intel.series.symbols",
                "name": {
                  "en": "Symbol series",
                  "mr": "चिन्हांची मालिका"
                }
              },
              {
                "id": "msse-intel.series.wrong-term",
                "name": {
                  "en": "Find the wrong term (numbers)",
                  "mr": "चुकीचे पद ओळखणे (संख्या)"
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
            "weight": 0.08,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-intel.like-terms.words",
                "name": {
                  "en": "Words",
                  "mr": "शब्दसंग्रह"
                }
              },
              {
                "id": "msse-intel.like-terms.figures",
                "name": {
                  "en": "Figures",
                  "mr": "आकृत्या"
                }
              },
              {
                "id": "msse-intel.like-terms.numbers",
                "name": {
                  "en": "Numbers",
                  "mr": "संख्या"
                }
              },
              {
                "id": "msse-intel.like-terms.alphabet",
                "name": {
                  "en": "English alphabet",
                  "mr": "इंग्रजी अक्षरमाला"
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
                  "mr": "आकृत्या"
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
                  "mr": "आकृत्या"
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
            "id": "msse-intel.similar-figures",
            "name": {
              "en": "Identifying similar figures",
              "mr": "समान पद ओळखणे"
            },
            "weight": 0.04,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-intel.similar-figures.figures",
                "name": {
                  "en": "Figures",
                  "mr": "आकृत्या"
                }
              }
            ]
          },
          {
            "id": "msse-intel.logic",
            "name": {
              "en": "Logic and inference",
              "mr": "तर्कसंगती व अनुमान"
            },
            "weight": 0.14,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-intel.logic.verbal",
                "name": {
                  "en": "Verbal: age, comparison, change in name, relations",
                  "mr": "भाषिक: वय, तुलना, नावात बदल, नाती"
                }
              },
              {
                "id": "msse-intel.logic.counting-figures",
                "name": {
                  "en": "Non-verbal: counting triangles, quadrilaterals, squares, rectangles, segments, angles, cubes",
                  "mr": "अभाषिक: आकृत्या मोजणे (त्रिकोण, चौकोन, चौरस, आयत, रेषाखंड, कोन, घनाकृती ठोकळे)"
                }
              }
            ]
          },
          {
            "id": "msse-intel.puzzles",
            "name": {
              "en": "Puzzles",
              "mr": "कूटप्रश्न"
            },
            "weight": 0.18,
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
                  "mr": "दिशा"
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
                "id": "msse-intel.puzzles.numbers-in-figures",
                "name": {
                  "en": "Numbers in squares, circles and triangles",
                  "mr": "चौरस, वर्तुळ, त्रिकोण इत्यादी आकृत्यांमधील संख्या"
                }
              }
            ]
          },
          {
            "id": "msse-intel.coding",
            "name": {
              "en": "Symbolic language (coding)",
              "mr": "सांकेतिक भाषा"
            },
            "weight": 0.08,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-intel.coding.symbols-numbers-words",
                "name": {
                  "en": "Interchanging words, numbers and symbols",
                  "mr": "शब्द, संख्या, चिन्हे यांचा परस्पर वापर"
                }
              }
            ]
          },
          {
            "id": "msse-intel.special",
            "name": {
              "en": "Special questions: emotional and social intelligence",
              "mr": "विशेष प्रश्न"
            },
            "weight": 0.02,
            "estimated": false,
            "method": "msce-syllabus-2025-11-unit-weight",
            "topics": [
              {
                "id": "msse-intel.special.emotional-social",
                "name": {
                  "en": "Emotional and social intelligence",
                  "mr": "भावनिक व सामाजिक बुद्धिमत्ता"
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
            "exam": "MSCE PSE Class 4",
            "year": 2026
          }
        ],
        "floor": true,
        "reserveNote": "The April 2026 papers (the only new-format year) are served only as full timed papers (owner plan 2026-12-06); reservedYears pins the April 2026 PSE paper (not the same year's old-format papers), so a newer paper does not release it into practice. floor: questions rated easy, or that play easy (toughness 1), stay out of topic, daily and past-paper practice (owner rule 2026-11-20); full papers show the paper as printed. linkReserved \"landing\": a question link (?q=) shows a reserved-year question only when the landing list names it (the ad showcase exception, coordinator 2026-12-06); it still counts in the full papers.",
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
          "exam": "MSCE PSE Class 4",
          "short": "PSE 4",
          "optionLabels": "numeric"
        },
        {
          "exam": "MSCE PUP Class 5",
          "short": "PUP Class 5",
          "optionLabels": "numeric",
          "proposed": true,
          "note": "Old-format Pre-Upper Primary Scholarship Examination (Class 5) papers 2017-2026 (same two-paper 75+75 structure, one class higher). Whether they are listed in this pack is an owner decision (facts.md).",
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
      "prefix": "xp.msse-4."
    },
    "results": {
      "published": [
        {
          "year": 2026,
          "exam": "26 April 2026",
          "registered": 694603,
          "appeared": 657382,
          "eligible": 176586,
          "eligiblePercent": 26.87,
          "scholarships": 16693,
          "source": "msce-result-2026",
          "verifiedOn": "2026-12-06"
        }
      ],
      "note": "MSCE's own result figures only (facts.md); cut-offs are published per scholarship type and district or taluka, so no single figure is shown. No predictions."
    },
    "landingFrom": {
      "exam": "MSCE PSE Class 4",
      "year": 2026,
      "paper": "Paper 1",
      "body": "MSCE",
      "hook": {
        "en": "Scholarship Exam Class 4: how many of these 5 can your child get?",
        "mr": "शिष्यवृत्ती परीक्षा इ. ४: यातील किती प्रश्न तुमचे मूल सोडवू शकेल?"
      },
      "stage": {
        "en": "scholarship exam",
        "mr": "शिष्यवृत्ती परीक्षेची"
      },
      "nextStage": {
        "en": "the merit list",
        "mr": "गुणवत्ता यादी"
      },
      "include": [
        "msse-math:7f0q5zl0je"
      ],
      "includeNote": "Ads 1 and 4 link here (April 2026, Paper 1, Q27): always in the landing list (tools/landing-five.js)."
    },
    "landing": {
      "_about": "The signed-out exam page (core/landing.js), written by tools/landing-five.js from landingFrom: five real past-paper questions from the paper, hardest first (landingFrom.include first), then spares. paper: the pyq.papers id whose minutes and marking score them. cutoffs: none (MSCE publishes cut-offs per scholarship type and district or taluka, not one figure).",
      "body": "MSCE",
      "hook": {
        "en": "Scholarship Exam Class 4: how many of these 5 can your child get?",
        "mr": "शिष्यवृत्ती परीक्षा इ. ४: यातील किती प्रश्न तुमचे मूल सोडवू शकेल?"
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
        "msse-math:7f0q5zl0je",
        "msse-math:adp79gp1vv",
        "msse-math:jqf27tslxs",
        "msse-math:k9nmw8a8se",
        "msse-math:0cam59uov6"
      ],
      "spare": [
        "msse-math:a086zmmszv",
        "msse-math:aig3zd9m32",
        "msse-math:dcrzot8spp",
        "msse-math:eoxi1nyxkm",
        "msse-math:ffs52p5h9p",
        "msse-math:g2qimo4im7",
        "msse-math:k9rc3zrewf",
        "msse-math:kiehr5qah6",
        "msse-math:l3ueylgj4i",
        "msse-math:m7mq0gzrgy"
      ],
      "cutoffs": []
    }
  };
  // END pack.json

  // BEGIN names (tools/build-packs.js)
  const NAMES = {
    "chapters": {
      "msse-mr.fl-comprehension": {"name":"Comprehension","topics":[["msse-mr.fl-comprehension.passage","Passage-based questions"],["msse-mr.fl-comprehension.poem","Poem-based questions"],["msse-mr.fl-comprehension.dialogue","Dialogue-based questions"],["msse-mr.fl-comprehension.coherent-paragraph","Paragraph of coherent sentences"],["msse-mr.fl-comprehension.advertisement","Advertisement-based questions"]]},
      "msse-mr.fl-vocabulary": {"name":"Command of vocabulary","topics":[["msse-mr.fl-vocabulary.synonyms","Synonyms"],["msse-mr.fl-vocabulary.antonyms","Antonyms"],["msse-mr.fl-vocabulary.collective-words","Collective words"],["msse-mr.fl-vocabulary.one-word","One word for a group of words"],["msse-mr.fl-vocabulary.figurative-words","Figurative words"],["msse-mr.fl-vocabulary.paired-words","Paired words"],["msse-mr.fl-vocabulary.crossword","Word puzzles"],["msse-mr.fl-vocabulary.multiple-meanings","Different meanings of one word"],["msse-mr.fl-vocabulary.word-building","Making meaningful words from letters"],["msse-mr.fl-vocabulary.young-home-sound","Words for young ones, homes and sounds"],["msse-mr.fl-vocabulary.proverbs","Proverbs"],["msse-mr.fl-vocabulary.idioms","Idioms"]]},
      "msse-mr.fl-grammar": {"name":"Functional grammar","topics":[["msse-mr.fl-grammar.alphabet","The alphabet"],["msse-mr.fl-grammar.dictionary-order","Dictionary order"],["msse-mr.fl-grammar.parts-of-speech","Parts of speech: noun, pronoun, adjective, verb"],["msse-mr.fl-grammar.gender","Gender"],["msse-mr.fl-grammar.number","Number"],["msse-mr.fl-grammar.tense","Tense"],["msse-mr.fl-grammar.punctuation","Punctuation"],["msse-mr.fl-grammar.sentence-parts","Parts of a sentence"],["msse-mr.fl-grammar.correct-spelling","Correct and incorrect words"],["msse-mr.fl-grammar.affixes","Words formed with suffixes and prefixes"]]},
      "msse-mr.fl-literature": {"name":"Language-related general knowledge","topics":[["msse-mr.fl-literature.authors-poets","Authors and poets: works and pen names"],["msse-mr.fl-literature.sports","Games and players"],["msse-mr.fl-literature.days","Days of note"],["msse-mr.fl-literature.awards","Awards and titles"]]},
      "msse-en.fl-vocabulary": {"name":"Vocabulary","topics":[["msse-en.fl-vocabulary.word-formation","Word formation"],["msse-en.fl-vocabulary.homophones","Homophones"],["msse-en.fl-vocabulary.antonyms-synonyms","Antonyms and synonyms"],["msse-en.fl-vocabulary.compound-words","Compound words"],["msse-en.fl-vocabulary.one-word","One word for many"],["msse-en.fl-vocabulary.young-ones","Names of young ones"],["msse-en.fl-vocabulary.professions","Professions"],["msse-en.fl-vocabulary.jumbled-spellings","Jumbled spellings"],["msse-en.fl-vocabulary.word-puzzles","Word puzzles"],["msse-en.fl-vocabulary.alphabetical-order","Alphabetical order"],["msse-en.fl-vocabulary.sound-words","Words for sounds"],["msse-en.fl-vocabulary.singular-plural","Singular and plural"],["msse-en.fl-vocabulary.short-from-long","Short words from long words"],["msse-en.fl-vocabulary.spelling","Correctly spelt words"]]},
      "msse-en.fl-word-games": {"name":"Word games","topics":[["msse-en.fl-word-games.puzzles","Puzzles"],["msse-en.fl-word-games.word-register","Word register"],["msse-en.fl-word-games.related-words","Related words"],["msse-en.fl-word-games.words-pictures","Matching words and pictures"]]},
      "msse-en.fl-grammar": {"name":"Grammar","topics":[["msse-en.fl-grammar.nouns","Nouns: common, proper, collective, abstract"],["msse-en.fl-grammar.pronouns","Personal pronouns"],["msse-en.fl-grammar.adjectives","Adjectives and degrees of comparison"],["msse-en.fl-grammar.verbs","Verbs: conjugation, main and auxiliary"],["msse-en.fl-grammar.adverbs","Adverbs"],["msse-en.fl-grammar.prepositions","Prepositions"],["msse-en.fl-grammar.conjunctions","Conjunctions"],["msse-en.fl-grammar.articles","Articles (vowel and consonant sounds)"],["msse-en.fl-grammar.subject-predicate","Subject and predicate"]]},
      "msse-en.fl-language-study": {"name":"Language study","topics":[["msse-en.fl-language-study.punctuation","Punctuation marks"],["msse-en.fl-language-study.contractions","Contracted and expanded forms"],["msse-en.fl-language-study.idioms-phrases","Idioms and phrases"],["msse-en.fl-language-study.proverbs","Proverbs"],["msse-en.fl-language-study.instructions-signs","Following instructions and road signs"],["msse-en.fl-language-study.story-elements","Elements of a story"],["msse-en.fl-language-study.tenses","Tenses: present, past, future"],["msse-en.fl-language-study.sentence-making","Making meaningful sentences"]]},
      "msse-en.fl-creative-writing": {"name":"Creative writing","topics":[["msse-en.fl-creative-writing.titles-captions","Titles, captions and headlines"],["msse-en.fl-creative-writing.paragraph-story","Paragraphs, stories, processes, events, speeches, flow charts"],["msse-en.fl-creative-writing.autobiography","Autobiography of a thing"],["msse-en.fl-creative-writing.letters","Formal and informal letters"]]},
      "msse-en.fl-reading": {"name":"Reading skills (comprehension)","topics":[["msse-en.fl-reading.passages","Descriptive, informative, narrative and imaginative passages"],["msse-en.fl-reading.leaflet","Leaflets"],["msse-en.fl-reading.skit-conversation","Short skits and conversations"],["msse-en.fl-reading.poem","Poems"]]},
      "msse-en.fl-misc": {"name":"Miscellaneous","topics":[["msse-en.fl-misc.numbers","Cardinal and ordinal numbers"],["msse-en.fl-misc.non-english-words","Non-English words"],["msse-en.fl-misc.maps","Reading maps"],["msse-en.fl-misc.charts","Charts"],["msse-en.fl-misc.stock-expressions","Stock expressions"]]},
      "msse-math.numbers": {"name":"Knowledge of numbers","topics":[["msse-math.numbers.international-numerals","Reading and writing international numerals"],["msse-math.numbers.five-digit","Reading and writing numbers up to five digits"],["msse-math.numbers.place-value","Face value, place value and expanded form"],["msse-math.numbers.greatest-smallest","Greatest and smallest numbers from given digits"],["msse-math.numbers.ordering","Ascending and descending order, comparison"],["msse-math.numbers.one-to-hundred","Questions on the numbers 1 to 100"],["msse-math.numbers.even-odd","Even and odd numbers"],["msse-math.numbers.prime-composite","Prime, composite, triangular and square numbers up to 100"]]},
      "msse-math.operations": {"name":"Operations on numbers","topics":[["msse-math.operations.addition","Addition with carrying (up to five digits), word problems"],["msse-math.operations.subtraction","Subtraction with borrowing (up to five digits), word problems"],["msse-math.operations.multiplication","Multiplication (three-digit by two-digit), word problems"],["msse-math.operations.division","Division (three-digit by two-digit), word problems"]]},
      "msse-math.fractions": {"name":"Fractions","topics":[["msse-math.fractions.meaning","Meaning, reading and writing fractions"],["msse-math.fractions.like-unlike","Like and unlike fractions, comparing and ordering"],["msse-math.fractions.proper-improper-mixed","Proper, improper and mixed fractions, conversion and comparison"]]},
      "msse-math.measurement": {"name":"Measurement","topics":[["msse-math.measurement.metric-units","Length, mass and capacity: unit conversion, addition, subtraction, word problems"],["msse-math.measurement.time","Time: a.m. and p.m., hours, minutes and seconds"],["msse-math.measurement.calendar","The calendar"],["msse-math.measurement.paper-measure","Paper measurement (ream, gross)"],["msse-math.measurement.money","Coins and notes, rupee-paise conversion, word problems"]]},
      "msse-math.patterns": {"name":"Patterns","topics":[["msse-math.patterns.shape-patterns","Patterns of geometric shapes"],["msse-math.patterns.number-patterns","Number patterns"],["msse-math.patterns.freehand-patterns","Freehand shapes"]]},
      "msse-math.geometry": {"name":"Geometry","topics":[["msse-math.geometry.angles","Angles and their types (right, acute, obtuse)"],["msse-math.geometry.symmetry","Symmetry"],["msse-math.geometry.polygons","Triangle, square, rectangle: sides and vertices"],["msse-math.geometry.circle","Circle: radius, chord, diameter, centre, circumference, interior, exterior"],["msse-math.geometry.perimeter","Perimeter of triangle, rectangle, square"],["msse-math.geometry.area","Area of rectangle and square"],["msse-math.geometry.solids-nets","Three-dimensional objects and nets"],["msse-math.geometry.cone-cylinder-sphere","Cone, cylinder, sphere (edges, corners)"],["msse-math.geometry.cube-cuboid","Cube and cuboid (edges, vertices, faces)"]]},
      "msse-math.pictographs": {"name":"Pictographs","topics":[["msse-math.pictographs.reading","Reading information from pictographs"]]},
      "msse-en.tl-alphabet": {"name":"Letters of the alphabet","topics":[["msse-en.tl-alphabet.letter-sounds","Letter names and their sounds"],["msse-en.tl-alphabet.word-formation","Forming words from given letters"]]},
      "msse-en.tl-vocabulary": {"name":"Vocabulary","topics":[["msse-en.tl-vocabulary.picture-words","Words for pictures (action and describing words)"],["msse-en.tl-vocabulary.rhyming","Rhyming words"],["msse-en.tl-vocabulary.opposites","Opposite words"],["msse-en.tl-vocabulary.word-register","Word register"],["msse-en.tl-vocabulary.small-words","Small words in a bigger word"],["msse-en.tl-vocabulary.contractions","Contracted forms"],["msse-en.tl-vocabulary.dictionary-skills","Dictionary skills"],["msse-en.tl-vocabulary.body-plants-animals","Parts of the body, plants and animals"],["msse-en.tl-vocabulary.animals-homes-sounds","Birds and animals: homes and sounds"],["msse-en.tl-vocabulary.comparisons","Comparisons (as ... as)"],["msse-en.tl-vocabulary.names","Colours, things, shapes, vegetables, fruits, games"]]},
      "msse-en.tl-punctuation": {"name":"Punctuation marks","topics":[["msse-en.tl-punctuation.capitals","Capital letters"],["msse-en.tl-punctuation.comma","Comma"],["msse-en.tl-punctuation.full-stop","Full stop"],["msse-en.tl-punctuation.question-mark","Question mark"],["msse-en.tl-punctuation.apostrophe","Apostrophe"],["msse-en.tl-punctuation.exclamation","Exclamation mark"]]},
      "msse-en.tl-numerical": {"name":"Numerical information","topics":[["msse-en.tl-numerical.days","Days of the week"],["msse-en.tl-numerical.months","Months of the year"],["msse-en.tl-numerical.cardinal-ordinal","Cardinal and ordinal numbers"],["msse-en.tl-numerical.directions-maps","Directions and map reading"]]},
      "msse-en.tl-creative-thinking": {"name":"Creative thinking","topics":[["msse-en.tl-creative-thinking.clue-words","Words from clues or pictures"],["msse-en.tl-creative-thinking.mottos-messages","Mottos and messages"],["msse-en.tl-creative-thinking.puzzles","Puzzles with clues"],["msse-en.tl-creative-thinking.riddles","Riddles with clues"]]},
      "msse-en.tl-stock-expressions": {"name":"Stock expressions","topics":[["msse-en.tl-stock-expressions.greetings","Greetings"],["msse-en.tl-stock-expressions.instructions-pictures","Matching instructions, expressions and pictures"]]},
      "msse-en.tl-grammar": {"name":"Grammar","topics":[["msse-en.tl-grammar.nouns","Nouns"],["msse-en.tl-grammar.pronouns","Pronouns"],["msse-en.tl-grammar.adverbs","Adverbs"],["msse-en.tl-grammar.prepositions","Prepositions"],["msse-en.tl-grammar.articles","Articles"],["msse-en.tl-grammar.simple-tenses","Simple present, past and future"],["msse-en.tl-grammar.singular-plural","Singular and plural"]]},
      "msse-en.tl-reading": {"name":"Comprehension","topics":[["msse-en.tl-reading.prose","Prose (up to 20 words)"]]},
      "msse-mr.tl-comprehension": {"name":"Comprehension","topics":[["msse-mr.tl-comprehension.passage","Passage-based questions"],["msse-mr.tl-comprehension.poem","Poem-based questions"],["msse-mr.tl-comprehension.dialogue","Dialogue-based questions"],["msse-mr.tl-comprehension.coherent-paragraph","Paragraph of coherent sentences"]]},
      "msse-mr.tl-vocabulary": {"name":"Vocabulary","topics":[["msse-mr.tl-vocabulary.synonyms","Synonyms"],["msse-mr.tl-vocabulary.antonyms","Antonyms"],["msse-mr.tl-vocabulary.one-word","One word for a group of words"],["msse-mr.tl-vocabulary.sound-words","Sound words"],["msse-mr.tl-vocabulary.collective-words","Collective words"],["msse-mr.tl-vocabulary.home-words","Words for homes"],["msse-mr.tl-vocabulary.idioms","Idioms and their meanings"],["msse-mr.tl-vocabulary.proverbs","Proverbs and their meanings"],["msse-mr.tl-vocabulary.multiple-meanings","Different meanings of one word"],["msse-mr.tl-vocabulary.paired-words","Paired words"],["msse-mr.tl-vocabulary.word-building","Making meaningful words from given letters"]]},
      "msse-mr.tl-grammar": {"name":"Functional grammar","topics":[["msse-mr.tl-grammar.parts-of-speech","Parts of speech: noun and verb"],["msse-mr.tl-grammar.gender","Gender"],["msse-mr.tl-grammar.number","Number"],["msse-mr.tl-grammar.punctuation","Punctuation: full stop, comma, question mark"],["msse-mr.tl-grammar.correct-spelling","Correct and incorrect words"]]},
      "msse-mr.tl-literature": {"name":"General knowledge of Marathi (Sulabhbharati, Classes 1-4)","topics":[["msse-mr.tl-literature.authors-pen-names","Writers' works and pen names"],["msse-mr.tl-literature.literary-gk","Literary general knowledge"]]},
      "msse-intel.comprehension": {"name":"Comprehension","topics":[["msse-intel.comprehension.instructions","Following instructions: compound letters, words, letters"],["msse-intel.comprehension.number-sequence","Number series"],["msse-intel.comprehension.alphabet","English alphabet"]]},
      "msse-intel.classification": {"name":"Classification","topics":[["msse-intel.classification.words","Words"],["msse-intel.classification.figures","Figures"],["msse-intel.classification.numbers","Numbers"],["msse-intel.classification.alphabet","English alphabet"]]},
      "msse-intel.analogy": {"name":"Analogy (co-relation)","topics":[["msse-intel.analogy.words","Words"],["msse-intel.analogy.figures","Figures"],["msse-intel.analogy.numbers","Numbers"],["msse-intel.analogy.alphabet","English alphabet"]]},
      "msse-intel.series": {"name":"Series","topics":[["msse-intel.series.numbers","Number series"],["msse-intel.series.figures","Figure series"],["msse-intel.series.symbols","Symbol series"],["msse-intel.series.wrong-term","Find the wrong term (numbers)"]]},
      "msse-intel.like-terms": {"name":"Like terms (fits the group)","topics":[["msse-intel.like-terms.words","Words"],["msse-intel.like-terms.figures","Figures"],["msse-intel.like-terms.numbers","Numbers"],["msse-intel.like-terms.alphabet","English alphabet"]]},
      "msse-intel.water-image": {"name":"Water images","topics":[["msse-intel.water-image.figures","Figures"],["msse-intel.water-image.numbers","Digits"],["msse-intel.water-image.letters","Letters"]]},
      "msse-intel.mirror-image": {"name":"Mirror images","topics":[["msse-intel.mirror-image.figures","Figures"],["msse-intel.mirror-image.numbers","Digits"],["msse-intel.mirror-image.letters","Letters"]]},
      "msse-intel.similar-figures": {"name":"Identifying similar figures","topics":[["msse-intel.similar-figures.figures","Figures"]]},
      "msse-intel.logic": {"name":"Logic and inference","topics":[["msse-intel.logic.verbal","Verbal: age, comparison, change in name, relations"],["msse-intel.logic.counting-figures","Non-verbal: counting triangles, quadrilaterals, squares, rectangles, segments, angles, cubes"]]},
      "msse-intel.puzzles": {"name":"Puzzles","topics":[["msse-intel.puzzles.queue-position","Position in a queue"],["msse-intel.puzzles.directions","Directions"],["msse-intel.puzzles.calendar","Calendar"],["msse-intel.puzzles.venn","Venn diagrams"],["msse-intel.puzzles.numbers-in-figures","Numbers in squares, circles and triangles"]]},
      "msse-intel.coding": {"name":"Symbolic language (coding)","topics":[["msse-intel.coding.symbols-numbers-words","Interchanging words, numbers and symbols"]]},
      "msse-intel.special": {"name":"Special questions: emotional and social intelligence","topics":[["msse-intel.special.emotional-social","Emotional and social intelligence"]]}
    }
  };
  // END names

  // BEGIN manifest.json (tools/build-content.js, tools/build-packs.js)
  const MANIFEST = {
    "format": 1,
    "pack": "msse-4",
    "dataFormat": 4,
    "release": 1,
    "dir": "content-dist/",
    "version": "a32f65443d40",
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
        "id": "msse-en.fl-word-games",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/fl-word-games.79a49803c23f.en.json",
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
        "count": 3,
        "bytes": 1926,
        "sha256": "79a49803c23ffea7131de5a0137412ee7da7bdb2eaf7599d62c752fe1041bc8f"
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
        "id": "msse-en.tl-alphabet",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/tl-alphabet.9dd7c544ffd7.en.json",
        "topics": [
          "msse-en.tl-alphabet.letter-sounds",
          "msse-en.tl-alphabet.word-formation"
        ],
        "count": 2,
        "bytes": 1457,
        "sha256": "9dd7c544ffd78315cb35974f13246e14be550fa53c83726de04aff55bc08d1f8"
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
        "id": "msse-en.tl-punctuation",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/tl-punctuation.2ef7f1945895.en.json",
        "topics": [
          "msse-en.tl-punctuation.capitals",
          "msse-en.tl-punctuation.comma",
          "msse-en.tl-punctuation.full-stop",
          "msse-en.tl-punctuation.question-mark",
          "msse-en.tl-punctuation.apostrophe",
          "msse-en.tl-punctuation.exclamation"
        ],
        "count": 3,
        "bytes": 1950,
        "sha256": "2ef7f1945895decf14674f584908e372b2d9694fe7947743ed76804b21271b37"
      },
      {
        "id": "msse-en.tl-numerical",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/tl-numerical.dc3e75d09aab.en.json",
        "topics": [
          "msse-en.tl-numerical.days",
          "msse-en.tl-numerical.months",
          "msse-en.tl-numerical.cardinal-ordinal",
          "msse-en.tl-numerical.directions-maps"
        ],
        "count": 3,
        "bytes": 2053,
        "sha256": "dc3e75d09aab5a6433f203da4a979aa75cb6113bf52fd6a57cd023b7c7eb8ac0"
      },
      {
        "id": "msse-en.tl-creative-thinking",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/tl-creative-thinking.69f5681298f4.en.json",
        "topics": [
          "msse-en.tl-creative-thinking.clue-words",
          "msse-en.tl-creative-thinking.mottos-messages",
          "msse-en.tl-creative-thinking.puzzles",
          "msse-en.tl-creative-thinking.riddles"
        ],
        "count": 2,
        "bytes": 1507,
        "sha256": "69f5681298f45ff4496148f70b7b4582e2f3adb09e93845db52ccc89855c6f23"
      },
      {
        "id": "msse-en.tl-stock-expressions",
        "bank": "msse-en",
        "idPrefix": "msse-en:",
        "file": "msse-en/tl-stock-expressions.b45cf5f5ed73.en.json",
        "topics": [
          "msse-en.tl-stock-expressions.greetings",
          "msse-en.tl-stock-expressions.instructions-pictures"
        ],
        "count": 1,
        "bytes": 1072,
        "sha256": "b45cf5f5ed73a911551336a026138d96fdc88cc820f3278bf92e8b78e5927a10"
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
        "id": "msse-intel.similar-figures",
        "bank": "msse-intel",
        "idPrefix": "msse-intel:",
        "file": "msse-intel/similar-figures.c650feb05295.en.json",
        "topics": [
          "msse-intel.similar-figures.figures"
        ],
        "count": 2,
        "bytes": 2094,
        "sha256": "c650feb052956e76b08c150f7f753e1e58d0b6fa0bd12449a24392788f05967a",
        "langs": {
          "mr": {
            "file": "msse-intel/similar-figures.b6f0734a8c9e.mr.json",
            "count": 2,
            "bytes": 1585,
            "sha256": "b6f0734a8c9e6cae48fdcc606a88731ccdfa30c5b32e10b8887a283b01bbfc72"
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
        "id": "msse-intel.special",
        "bank": "msse-intel",
        "idPrefix": "msse-intel:",
        "file": "msse-intel/special.8384766443e9.en.json",
        "topics": [
          "msse-intel.special.emotional-social"
        ],
        "count": 1,
        "bytes": 887,
        "sha256": "8384766443e9d4d571bec7d9a981a3082998da72ea82af5fbe15f2c677d039f7",
        "langs": {
          "mr": {
            "file": "msse-intel/special.66487df544b5.mr.json",
            "count": 1,
            "bytes": 1551,
            "sha256": "66487df544b57ede30770801e884b12d981e8569797cdedf0efb4ab4841196e5"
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
        "id": "msse-math.fractions",
        "bank": "msse-math",
        "idPrefix": "msse-math:",
        "file": "msse-math/fractions.13d24f995471.en.json",
        "topics": [
          "msse-math.fractions.meaning",
          "msse-math.fractions.like-unlike",
          "msse-math.fractions.proper-improper-mixed"
        ],
        "count": 7,
        "bytes": 5067,
        "sha256": "13d24f995471d3504c06dfea6389ec8ef4d205877ab9ab044ed750a9a67690ad",
        "langs": {
          "mr": {
            "file": "msse-math/fractions.a01550e5f60e.mr.json",
            "count": 7,
            "bytes": 6528,
            "sha256": "a01550e5f60ea6b9473aa267c21a77041abddccfc1f40ede05b79cd3997608a8"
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
        "id": "msse-math.patterns",
        "bank": "msse-math",
        "idPrefix": "msse-math:",
        "file": "msse-math/patterns.aeaa82dd1c9e.en.json",
        "topics": [
          "msse-math.patterns.shape-patterns",
          "msse-math.patterns.number-patterns",
          "msse-math.patterns.freehand-patterns"
        ],
        "count": 4,
        "bytes": 4323,
        "sha256": "aeaa82dd1c9e603f05331e764477e13d0b04b12cfbfd3845229b335e8abde43e",
        "langs": {
          "mr": {
            "file": "msse-math/patterns.cececd09563e.mr.json",
            "count": 4,
            "bytes": 3945,
            "sha256": "cececd09563e7ad26cedbecb92bad9d46d6fda3c16f00622e721fb175778d2bd"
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
        "id": "msse-math.pictographs",
        "bank": "msse-math",
        "idPrefix": "msse-math:",
        "file": "msse-math/pictographs.145f48c48fd1.en.json",
        "topics": [
          "msse-math.pictographs.reading"
        ],
        "count": 3,
        "bytes": 2138,
        "sha256": "145f48c48fd174d74da822627d3676696f8318362df3c0e823758e4ca97ec470",
        "langs": {
          "mr": {
            "file": "msse-math/pictographs.c493797a642d.mr.json",
            "count": 3,
            "bytes": 2800,
            "sha256": "c493797a642d68551c613ec9c3be7df10652c0168b19527546f323f5651a96fc"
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
      "msse-en.fl-creative-writing.paragraph-story": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-creative-writing.titles-captions": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-grammar.adverbs": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-grammar.articles": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-grammar.nouns": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-grammar.prepositions": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-grammar.pronouns": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-language-study.contractions": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-language-study.idioms-phrases": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-language-study.punctuation": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-misc.numbers": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-reading.passages": {
        "medium": {
          "mcq-single": 2
        }
      },
      "msse-en.fl-reading.poem": {
        "medium": {
          "mcq-single": 3
        }
      },
      "msse-en.fl-vocabulary.alphabetical-order": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-vocabulary.homophones": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-vocabulary.jumbled-spellings": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-vocabulary.one-word": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-vocabulary.singular-plural": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-word-games.puzzles": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-word-games.related-words": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.fl-word-games.word-register": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-alphabet.letter-sounds": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-alphabet.word-formation": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-creative-thinking.mottos-messages": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-creative-thinking.riddles": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-grammar.prepositions": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-grammar.pronouns": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-grammar.simple-tenses": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-grammar.singular-plural": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-numerical.cardinal-ordinal": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-numerical.directions-maps": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-numerical.months": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-punctuation.capitals": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-punctuation.exclamation": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-punctuation.question-mark": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-reading.prose": {
        "medium": {
          "mcq-single": 2
        }
      },
      "msse-en.tl-stock-expressions.instructions-pictures": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-vocabulary.body-plants-animals": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-vocabulary.contractions": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-vocabulary.opposites": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-vocabulary.picture-words": {
        "medium": {
          "mcq-single": 2
        }
      },
      "msse-en.tl-vocabulary.rhyming": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-vocabulary.small-words": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-en.tl-vocabulary.word-register": {
        "medium": {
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
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.analogy.numbers": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.analogy.words": {
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.classification.alphabet": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.classification.figures": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.classification.numbers": {
        "hard": {
          "mcq-single": 2
        }
      },
      "msse-intel.classification.words": {
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.coding.symbols-numbers-words": {
        "hard": {
          "mcq-single": 3
        },
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-intel.comprehension.alphabet": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-intel.comprehension.instructions": {
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-intel.comprehension.number-sequence": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-intel.like-terms.alphabet": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.like-terms.figures": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.like-terms.numbers": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.like-terms.words": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-intel.logic.counting-figures": {
        "hard": {
          "mcq-single": 3
        }
      },
      "msse-intel.logic.verbal": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 4
        }
      },
      "msse-intel.mirror-image.figures": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.mirror-image.letters": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-intel.puzzles.calendar": {
        "hard": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.puzzles.directions": {
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-intel.puzzles.numbers-in-figures": {
        "hard": {
          "mcq-single": 2
        }
      },
      "msse-intel.puzzles.queue-position": {
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.puzzles.venn": {
        "medium": {
          "mcq-single": 1
        },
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
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-intel.series.symbols": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.series.wrong-term": {
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.similar-figures.figures": {
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.special.emotional-social": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-intel.water-image.figures": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-intel.water-image.numbers": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.fractions.like-unlike": {
        "medium": {
          "mcq-single": 3
        }
      },
      "msse-math.fractions.meaning": {
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.fractions.proper-improper-mixed": {
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.geometry.angles": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.geometry.area": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-math.geometry.circle": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.geometry.cone-cylinder-sphere": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.geometry.cube-cuboid": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.geometry.perimeter": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.geometry.polygons": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.geometry.solids-nets": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-math.geometry.symmetry": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-math.measurement.calendar": {
        "hard": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.measurement.metric-units": {
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.measurement.money": {
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.measurement.paper-measure": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.measurement.time": {
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.numbers.even-odd": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-math.numbers.five-digit": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-math.numbers.greatest-smallest": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-math.numbers.one-to-hundred": {
        "hard": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.numbers.ordering": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-math.numbers.place-value": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-math.numbers.prime-composite": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-math.operations.addition": {
        "medium": {
          "mcq-single": 2
        }
      },
      "msse-math.operations.division": {
        "medium": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-math.operations.multiplication": {
        "medium": {
          "mcq-single": 2
        }
      },
      "msse-math.operations.subtraction": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-math.patterns.number-patterns": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-math.patterns.shape-patterns": {
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-math.pictographs.reading": {
        "medium": {
          "mcq-single": 2
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-comprehension.passage": {
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-mr.fl-comprehension.poem": {
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "msse-mr.fl-grammar.affixes": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-grammar.dictionary-order": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-grammar.number": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-grammar.parts-of-speech": {
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-grammar.punctuation": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-grammar.sentence-parts": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-grammar.tense": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-literature.awards": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-vocabulary.antonyms": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-vocabulary.collective-words": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-vocabulary.crossword": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-vocabulary.figurative-words": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-vocabulary.idioms": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-vocabulary.multiple-meanings": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-vocabulary.one-word": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-vocabulary.paired-words": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-vocabulary.proverbs": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-mr.fl-vocabulary.word-building": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-comprehension.coherent-paragraph": {
        "medium": {
          "mcq-single": 3
        }
      },
      "msse-mr.tl-comprehension.poem": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-grammar.correct-spelling": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-grammar.gender": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-grammar.number": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-grammar.parts-of-speech": {
        "medium": {
          "mcq-single": 1
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-grammar.punctuation": {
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
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-vocabulary.collective-words": {
        "hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-vocabulary.home-words": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-vocabulary.idioms": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-vocabulary.multiple-meanings": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-vocabulary.one-word": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-vocabulary.paired-words": {
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-vocabulary.proverbs": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-vocabulary.sound-words": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-vocabulary.synonyms": {
        "medium": {
          "mcq-single": 1
        }
      },
      "msse-mr.tl-vocabulary.word-building": {
        "hard": {
          "mcq-single": 1
        }
      }
    },
    "total": 207,
    "practice": {
      "msse-en.fl-creative-writing.paragraph-story": "medium|MSCE PSE Class 4|2026|1|1",
      "msse-en.fl-creative-writing.titles-captions": "medium|MSCE PSE Class 4|2026|1|1",
      "msse-en.fl-grammar.adverbs": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-en.fl-grammar.articles": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-en.fl-grammar.nouns": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-en.fl-grammar.prepositions": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-en.fl-grammar.pronouns": "medium|MSCE PSE Class 4|2026|1|1",
      "msse-en.fl-language-study.contractions": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-en.fl-language-study.idioms-phrases": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-en.fl-language-study.punctuation": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-en.fl-misc.numbers": "medium|MSCE PSE Class 4|2026|1|1",
      "msse-en.fl-reading.passages": "medium|MSCE PSE Class 4|2026|1|2",
      "msse-en.fl-reading.poem": "medium|MSCE PSE Class 4|2026|1|3",
      "msse-en.fl-vocabulary.alphabetical-order": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-en.fl-vocabulary.homophones": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-en.fl-vocabulary.jumbled-spellings": "medium|MSCE PSE Class 4|2026|1|1",
      "msse-en.fl-vocabulary.one-word": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-en.fl-vocabulary.singular-plural": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-en.fl-word-games.puzzles": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-en.fl-word-games.related-words": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-en.fl-word-games.word-register": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-en.tl-alphabet.letter-sounds": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-en.tl-alphabet.word-formation": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-en.tl-creative-thinking.mottos-messages": "medium|MSCE PSE Class 4|2026|1|1",
      "msse-en.tl-creative-thinking.riddles": "medium|MSCE PSE Class 4|2026|1|1",
      "msse-en.tl-grammar.prepositions": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-en.tl-grammar.pronouns": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-en.tl-grammar.simple-tenses": "medium|MSCE PSE Class 4|2026|1|1",
      "msse-en.tl-grammar.singular-plural": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-en.tl-numerical.cardinal-ordinal": "medium|MSCE PSE Class 4|2026|1|1",
      "msse-en.tl-numerical.directions-maps": "medium|MSCE PSE Class 4|2026|1|1",
      "msse-en.tl-numerical.months": "medium|MSCE PSE Class 4|2026|1|1",
      "msse-en.tl-punctuation.capitals": "medium|MSCE PSE Class 4|2026|1|1",
      "msse-en.tl-punctuation.exclamation": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-en.tl-punctuation.question-mark": "medium|MSCE PSE Class 4|2026|1|1",
      "msse-en.tl-reading.prose": "medium|MSCE PSE Class 4|2026|1|2",
      "msse-en.tl-stock-expressions.instructions-pictures": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-en.tl-vocabulary.body-plants-animals": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-en.tl-vocabulary.contractions": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-en.tl-vocabulary.opposites": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-en.tl-vocabulary.picture-words": "medium|MSCE PSE Class 4|2026|0|2",
      "msse-en.tl-vocabulary.rhyming": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-en.tl-vocabulary.small-words": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-en.tl-vocabulary.word-register": "medium|MSCE PSE Class 4|2026|1|1",
      "msse-intel.analogy.alphabet": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-intel.analogy.figures": "hard|MSCE PSE Class 4|2026|0|1;medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-intel.analogy.numbers": "hard|MSCE PSE Class 4|2026|0|1",
      "msse-intel.analogy.words": "medium-hard|MSCE PSE Class 4|2026|0|1;medium|MSCE PSE Class 4|2026|1|1",
      "msse-intel.classification.alphabet": "hard|MSCE PSE Class 4|2026|0|1",
      "msse-intel.classification.figures": "hard|MSCE PSE Class 4|2026|0|1",
      "msse-intel.classification.numbers": "hard|MSCE PSE Class 4|2026|0|2",
      "msse-intel.classification.words": "medium-hard|MSCE PSE Class 4|2026|0|1;medium|MSCE PSE Class 4|2026|1|1",
      "msse-intel.coding.symbols-numbers-words": "hard|MSCE PSE Class 4|2026|0|3;medium-hard|MSCE PSE Class 4|2026|0|2;medium|MSCE PSE Class 4|2026|1|1",
      "msse-intel.comprehension.alphabet": "hard|MSCE PSE Class 4|2026|0|1;medium|MSCE PSE Class 4|2026|1|1",
      "msse-intel.comprehension.instructions": "medium-hard|MSCE PSE Class 4|2026|0|2",
      "msse-intel.comprehension.number-sequence": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-intel.like-terms.alphabet": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-intel.like-terms.figures": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-intel.like-terms.numbers": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-intel.like-terms.words": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-intel.logic.counting-figures": "hard|MSCE PSE Class 4|2026|0|3",
      "msse-intel.logic.verbal": "hard|MSCE PSE Class 4|2026|0|1;medium|MSCE PSE Class 4|2026|1|4",
      "msse-intel.mirror-image.figures": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-intel.mirror-image.letters": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-intel.puzzles.calendar": "hard|MSCE PSE Class 4|2026|0|1;medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-intel.puzzles.directions": "medium-hard|MSCE PSE Class 4|2026|0|2",
      "msse-intel.puzzles.numbers-in-figures": "hard|MSCE PSE Class 4|2026|0|2",
      "msse-intel.puzzles.queue-position": "medium-hard|MSCE PSE Class 4|2026|0|1;medium|MSCE PSE Class 4|2026|1|1",
      "msse-intel.puzzles.venn": "medium-hard|MSCE PSE Class 4|2026|0|1;medium|MSCE PSE Class 4|2026|0|1",
      "msse-intel.series.figures": "hard|MSCE PSE Class 4|2026|0|1",
      "msse-intel.series.numbers": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-intel.series.symbols": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-intel.series.wrong-term": "medium-hard|MSCE PSE Class 4|2026|0|1;medium|MSCE PSE Class 4|2026|1|1",
      "msse-intel.similar-figures.figures": "medium-hard|MSCE PSE Class 4|2026|0|1;medium|MSCE PSE Class 4|2026|0|1",
      "msse-intel.special.emotional-social": "medium|MSCE PSE Class 4|2026|1|1",
      "msse-intel.water-image.figures": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-intel.water-image.numbers": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-math.fractions.like-unlike": "medium|MSCE PSE Class 4|2026|0|1;medium|MSCE PSE Class 4|2026|1|2",
      "msse-math.fractions.meaning": "medium-hard|MSCE PSE Class 4|2026|0|1;medium|MSCE PSE Class 4|2026|0|1",
      "msse-math.fractions.proper-improper-mixed": "medium-hard|MSCE PSE Class 4|2026|0|1;medium|MSCE PSE Class 4|2026|0|1",
      "msse-math.geometry.angles": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-math.geometry.area": "medium|MSCE PSE Class 4|2026|1|1",
      "msse-math.geometry.circle": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-math.geometry.cone-cylinder-sphere": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-math.geometry.cube-cuboid": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-math.geometry.perimeter": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-math.geometry.polygons": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-math.geometry.solids-nets": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-math.geometry.symmetry": "medium|MSCE PSE Class 4|2026|1|1",
      "msse-math.measurement.calendar": "hard|MSCE PSE Class 4|2026|0|1;medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-math.measurement.metric-units": "medium-hard|MSCE PSE Class 4|2026|0|1;medium|MSCE PSE Class 4|2026|0|1",
      "msse-math.measurement.money": "medium-hard|MSCE PSE Class 4|2026|0|1;medium|MSCE PSE Class 4|2026|1|1",
      "msse-math.measurement.paper-measure": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-math.measurement.time": "medium-hard|MSCE PSE Class 4|2026|0|1;medium|MSCE PSE Class 4|2026|1|1",
      "msse-math.numbers.even-odd": "medium|MSCE PSE Class 4|2026|1|1",
      "msse-math.numbers.five-digit": "medium|MSCE PSE Class 4|2026|1|1",
      "msse-math.numbers.greatest-smallest": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-math.numbers.one-to-hundred": "hard|MSCE PSE Class 4|2026|0|2;medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-math.numbers.ordering": "medium|MSCE PSE Class 4|2026|1|1",
      "msse-math.numbers.place-value": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-math.numbers.prime-composite": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-math.operations.addition": "medium|MSCE PSE Class 4|2026|1|2",
      "msse-math.operations.division": "medium-hard|MSCE PSE Class 4|2026|0|2;medium|MSCE PSE Class 4|2026|0|1;medium|MSCE PSE Class 4|2026|1|1",
      "msse-math.operations.multiplication": "medium|MSCE PSE Class 4|2026|0|1;medium|MSCE PSE Class 4|2026|1|1",
      "msse-math.operations.subtraction": "hard|MSCE PSE Class 4|2026|0|1;medium|MSCE PSE Class 4|2026|1|1",
      "msse-math.patterns.number-patterns": "hard|MSCE PSE Class 4|2026|0|1;medium|MSCE PSE Class 4|2026|0|1",
      "msse-math.patterns.shape-patterns": "medium-hard|MSCE PSE Class 4|2026|0|2",
      "msse-math.pictographs.reading": "medium-hard|MSCE PSE Class 4|2026|0|1;medium|MSCE PSE Class 4|2026|1|2",
      "msse-mr.fl-comprehension.passage": "medium-hard|MSCE PSE Class 4|2026|0|2;medium|MSCE PSE Class 4|2026|0|1",
      "msse-mr.fl-comprehension.poem": "medium-hard|MSCE PSE Class 4|2026|0|2;medium|MSCE PSE Class 4|2026|1|1",
      "msse-mr.fl-grammar.affixes": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-mr.fl-grammar.dictionary-order": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-mr.fl-grammar.number": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-mr.fl-grammar.parts-of-speech": "medium-hard|MSCE PSE Class 4|2026|0|1;medium|MSCE PSE Class 4|2026|1|1",
      "msse-mr.fl-grammar.punctuation": "hard|MSCE PSE Class 4|2026|0|1",
      "msse-mr.fl-grammar.sentence-parts": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-mr.fl-grammar.tense": "medium|MSCE PSE Class 4|2026|1|1",
      "msse-mr.fl-literature.awards": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-mr.fl-vocabulary.antonyms": "medium|MSCE PSE Class 4|2026|1|1",
      "msse-mr.fl-vocabulary.collective-words": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-mr.fl-vocabulary.crossword": "hard|MSCE PSE Class 4|2026|0|1",
      "msse-mr.fl-vocabulary.figurative-words": "medium|MSCE PSE Class 4|2026|1|1",
      "msse-mr.fl-vocabulary.idioms": "medium|MSCE PSE Class 4|2026|1|1",
      "msse-mr.fl-vocabulary.multiple-meanings": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-mr.fl-vocabulary.one-word": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-mr.fl-vocabulary.paired-words": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-mr.fl-vocabulary.proverbs": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-mr.fl-vocabulary.word-building": "hard|MSCE PSE Class 4|2026|0|1",
      "msse-mr.tl-comprehension.coherent-paragraph": "medium|MSCE PSE Class 4|2026|1|3",
      "msse-mr.tl-comprehension.poem": "hard|MSCE PSE Class 4|2026|0|1;medium-hard|MSCE PSE Class 4|2026|0|1;medium|MSCE PSE Class 4|2026|1|1",
      "msse-mr.tl-grammar.correct-spelling": "hard|MSCE PSE Class 4|2026|0|1",
      "msse-mr.tl-grammar.gender": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-mr.tl-grammar.number": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-mr.tl-grammar.parts-of-speech": "medium-hard|MSCE PSE Class 4|2026|0|1;medium|MSCE PSE Class 4|2026|0|1",
      "msse-mr.tl-grammar.punctuation": "medium|MSCE PSE Class 4|2026|1|1",
      "msse-mr.tl-literature.authors-pen-names": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-mr.tl-literature.literary-gk": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-mr.tl-vocabulary.antonyms": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-mr.tl-vocabulary.collective-words": "hard|MSCE PSE Class 4|2026|0|1",
      "msse-mr.tl-vocabulary.home-words": "medium|MSCE PSE Class 4|2026|1|1",
      "msse-mr.tl-vocabulary.idioms": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-mr.tl-vocabulary.multiple-meanings": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-mr.tl-vocabulary.one-word": "medium|MSCE PSE Class 4|2026|1|1",
      "msse-mr.tl-vocabulary.paired-words": "medium-hard|MSCE PSE Class 4|2026|0|1",
      "msse-mr.tl-vocabulary.proverbs": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-mr.tl-vocabulary.sound-words": "medium|MSCE PSE Class 4|2026|0|1",
      "msse-mr.tl-vocabulary.synonyms": "medium|MSCE PSE Class 4|2026|1|1",
      "msse-mr.tl-vocabulary.word-building": "hard|MSCE PSE Class 4|2026|0|1"
    },
    "pyq": {
      "papers": [
        {
          "exam": "MSCE PSE Class 4",
          "year": 2026,
          "paper": "Paper 1",
          "n": 49,
          "hm": 13
        },
        {
          "exam": "MSCE PSE Class 4",
          "year": 2026,
          "paper": "Paper 1",
          "n": 25,
          "dropped": 1,
          "shift": "english-medium"
        },
        {
          "exam": "MSCE PSE Class 4",
          "year": 2026,
          "paper": "Paper 1",
          "n": 26,
          "shift": "marathi-medium"
        },
        {
          "exam": "MSCE PSE Class 4",
          "year": 2026,
          "paper": "Paper 2",
          "n": 43,
          "hm": 5
        },
        {
          "exam": "MSCE PSE Class 4",
          "year": 2026,
          "paper": "Paper 2",
          "n": 32,
          "hm": 1,
          "shift": "english-medium"
        },
        {
          "exam": "MSCE PSE Class 4",
          "year": 2026,
          "paper": "Paper 2",
          "n": 32,
          "hm": 1,
          "shift": "marathi-medium"
        }
      ],
      "chapters": {
        "msse-en.fl-creative-writing": 2,
        "msse-en.fl-grammar": 5,
        "msse-en.fl-language-study": 3,
        "msse-en.fl-misc": 1,
        "msse-en.fl-reading": 5,
        "msse-en.fl-vocabulary": 5,
        "msse-en.fl-word-games": 3,
        "msse-en.tl-alphabet": 2,
        "msse-en.tl-creative-thinking": 2,
        "msse-en.tl-grammar": 4,
        "msse-en.tl-numerical": 3,
        "msse-en.tl-punctuation": 3,
        "msse-en.tl-reading": 2,
        "msse-en.tl-stock-expressions": 1,
        "msse-en.tl-vocabulary": 8,
        "msse-intel.analogy": 6,
        "msse-intel.classification": 6,
        "msse-intel.coding": 6,
        "msse-intel.comprehension": 5,
        "msse-intel.like-terms": 4,
        "msse-intel.logic": 8,
        "msse-intel.mirror-image": 2,
        "msse-intel.puzzles": 10,
        "msse-intel.series": 5,
        "msse-intel.similar-figures": 2,
        "msse-intel.special": 1,
        "msse-intel.water-image": 2,
        "msse-math.fractions": 7,
        "msse-math.geometry": 9,
        "msse-math.measurement": 9,
        "msse-math.numbers": 9,
        "msse-math.operations": 10,
        "msse-math.patterns": 4,
        "msse-math.pictographs": 3,
        "msse-mr.fl-comprehension": 6,
        "msse-mr.fl-grammar": 8,
        "msse-mr.fl-literature": 1,
        "msse-mr.fl-vocabulary": 10,
        "msse-mr.tl-comprehension": 6,
        "msse-mr.tl-grammar": 6,
        "msse-mr.tl-literature": 2,
        "msse-mr.tl-vocabulary": 11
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
