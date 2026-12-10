/*
 * The MPSC State Services Preliminary Examination exam pack (platform E1.8): registers packs/mpsc-pre/pack.json with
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
    "id": "mpsc-pre",
    "version": "2026.11",
    "status": "beta",
    "names": {
      "en": "MPSC Gazetted Civil Services Combined Preliminary Examination",
      "long": {
        "en": "Maharashtra Civil Services Gazetted Group-A and Group-B Combined Preliminary Examination"
      },
      "mr": "राज्य सेवा पूर्व परीक्षा"
    },
    "examContext": {
      "value": "State Services prelims is held as the Maharashtra Civil Services Gazetted Group-A and Group-B Combined Preliminary Examination (महाराष्ट्र नागरी सेवा राजपत्रित गट-अ व गट-ब संयुक्त पूर्व परीक्षा), one common prelims for State Services and the other gazetted services named in the advertisement; separate Main examinations follow per service",
      "source": "mpsc-scheme-2025-12",
      "verifiedOn": "2026-11-13",
      "note": "Scheme §2.1-2.9: three stages (combined prelims, service-wise Main, interview). The 2026 cycle (advt 132/2025) covered State Services (79 posts) and Maharashtra Veterinary Service; prelims held Sunday 31 May 2026."
    },
    "description": {
      "en": "General Studies and CSAT practice for the MPSC Gazetted Civil Services Combined Preliminary Examination (the common prelims before the State Services Main and the other Mains)."
    },
    "tagline": {
      "en": "Your road to Maharashtra's top services starts here."
    },
    "exam": {
      "conductingBody": "Maharashtra Public Service Commission (MPSC)"
    },
    "trademark": {
      "mark": null,
      "notice": {
        "en": "This product is not affiliated with, endorsed by or connected to the Maharashtra Public Service Commission (MPSC).",
        "mr": "हे उत्पादन महाराष्ट्र लोकसेवा आयोगाशी (MPSC) संलग्न नाही किंवा आयोगाने त्यास मान्यता दिलेली नाही."
      }
    },
    "languages": {
      "ui": [
        "en",
        "mr"
      ],
      "content": [
        "en",
        "mr"
      ],
      "bilingualToggle": true,
      "examLanguages": {
        "value": [
          "mr",
          "en"
        ],
        "source": "mpsc-scheme-2025-12",
        "verifiedOn": "2026-11-13",
        "note": "Medium 'मराठी व इंग्रजी' for both papers (scheme §6.1.1.2). Every question is printed in Marathi and English, except that Paper II Marathi-comprehension and English-comprehension items are printed only in Marathi and only in English respectively (Paper II 2026 booklet, instruction 4(क); syllabus note 1). If a printing error makes the two versions inconsistent, candidates are told to compare the question with the other language's version (booklet instruction 4(ब))."
      }
    },
    "audience": {
      "typicalAge": [
        21,
        38
      ],
      "minorsExpected": false,
      "countries": [
        "IN"
      ]
    },
    "facts": {
      "file": "packs/mpsc-pre/facts.md",
      "verifiedOn": "2026-11-13",
      "officialSourceGap": false,
      "sources": {
        "mpsc-scheme-2025-12": {
          "url": "https://mpsc.gov.in/examination_scheme/17",
          "listTitle": "Maharashtra Civil Services Gazzetted Group A & Group B Examination - Scheme of Examination (24-12-2025)",
          "title": "महाराष्ट्र नागरी सेवा राजपत्रित गट-अ व गट-ब परीक्षा: परीक्षा योजना (Marathi, 15 pages; prelims scheme §6.1-6.3 on pp. 10-11)",
          "date": "2025-12-24",
          "retrieved": "2026-11-13",
          "sha256": "71288a03bfe0a553",
          "access": "Listed on the mpsc.gov.in page given in url; the site opens the PDF through a script (blob URL), so there is no stable direct PDF link. Find the row by listTitle and date."
        },
        "mpsc-scheme-corr-2026-04": {
          "url": "https://mpsc.gov.in/examination_scheme/17",
          "listTitle": "Maharashtra Civil Services Gazzetted Group A & Group B Examination - Scheme of Examination - Corrigendum (27-04-2026)",
          "title": "शुद्धीपत्रक क्रमांक सीएमए-०४२५/प्र.क्र.१४१/२०२५/जाहिरात: Main cut-off rule §6.5.2.1 only; 'no other change'",
          "date": "2026-04-27",
          "retrieved": "2026-11-13",
          "sha256": "9f62799594f59430",
          "access": "Listed on the mpsc.gov.in page given in url; the site opens the PDF through a script (blob URL), so there is no stable direct PDF link. Find the row by listTitle and date."
        },
        "mpsc-syllabus-2022-12": {
          "url": "https://mpsc.gov.in/examination_syllabus/18",
          "listTitle": "Maharashtra Civil Services Gazetted Combine Preliminary Examination-Syllabus (07-12-2022)",
          "title": "Maharashtra Civil Services Gazetted Combine Preliminary Examination: scheme of examination, negative marking and syllabus (English with Marathi notes), signed Secretary, MPSC",
          "date": "2022-12-07",
          "retrieved": "2026-11-13",
          "sha256": "1b9235e5659b7aa5",
          "access": "Listed on the mpsc.gov.in page given in url; the site opens the PDF through a script (blob URL), so there is no stable direct PDF link. Find the row by listTitle and date."
        },
        "mpsc-prelims-syllabus-2022-05": {
          "url": "https://mpsc.gov.in/examination_syllabus/18",
          "listTitle": "State Services Preliminary Examination - Syllabus (17-05-2022)",
          "title": "राज्य सेवा (पूर्व) परीक्षा / State Services (Preliminary) Examination: scheme and syllabus (superseded by mpsc-syllabus-2022-12; kept for the History wording)",
          "date": "2022-05-17",
          "retrieved": "2026-11-13",
          "sha256": "35ea71c34902de4b",
          "access": "Listed on the mpsc.gov.in page given in url; the site opens the PDF through a script (blob URL), so there is no stable direct PDF link. Find the row by listTitle and date."
        },
        "mpsc-scheme-2022": {
          "url": "https://mpsc.gov.in/examination_syllabus/18",
          "listTitle": "State Services Examination-Revised syllabus (21-07-2022)",
          "title": "State Services Examination revised scheme and syllabus, prelims and descriptive Main (English, 74 pages; Word title 'syllabus of State Services Main - English - final')",
          "date": "2022-07-21",
          "retrieved": "2026-11-13",
          "sha256": "7c225d87c9e4daca",
          "access": "Listed on the mpsc.gov.in page given in url; the site opens the PDF through a script (blob URL), so there is no stable direct PDF link. Find the row by listTitle and date."
        },
        "mpsc-advt-132-2025": {
          "url": "https://mpsc.gov.in/adv_notification/8",
          "listTitle": "Advt.No.132/2025 Maharashtra Civil Services Gazetted Combined Preliminary Examination 2026 - Advertisement (24-12-2025)",
          "title": "जाहिरात क्रमांक १३२/२०२५, महाराष्ट्र नागरी सेवा राजपत्रित गट-अ व गट-ब संयुक्त पूर्व परीक्षा-२०२६ (87 posts; exam Sunday 31 May 2026 at 37 district centres)",
          "date": "2025-12-24",
          "retrieved": "2026-11-13",
          "sha256": "5f0a65c7d98ae269",
          "access": "Listed on the mpsc.gov.in page given in url; the site opens the PDF through a script (blob URL), so there is no stable direct PDF link. Find the row by listTitle and date."
        },
        "mpsc-advt-132-2025-corr-2026-05": {
          "url": "https://mpsc.gov.in/adv_notification/8",
          "listTitle": "Advt.No.132/2025 Maharashtra Civil Services Gazetted Combined Preliminary Examination 2026 - Corrigendum (06-05-2026)",
          "title": "शुद्धीपत्रक: Veterinary posts 8 -> 7; total posts 86",
          "date": "2026-05-06",
          "retrieved": "2026-11-13",
          "sha256": "34e18ec42a69f4a8",
          "access": "Listed on the mpsc.gov.in page given in url; the site opens the PDF through a script (blob URL), so there is no stable direct PDF link. Find the row by listTitle and date."
        },
        "mpsc-qp-2026-p1": {
          "url": "https://mpsc.gov.in/prev_que_papers/9",
          "listTitle": "Advt. No.132/2025 Maharashtra Civil Services Gazetted Combined Preliminary Examination 2026 - Paper No. 1 - Question Paper (01-06-2026)",
          "title": "प्रश्नपुस्तिका पेपर-I, संच A, D25, exam of 31 May 2026: cover instructions (100 questions, 200 marks, 2 hours, 4 options, 25% deduction)",
          "date": "2026-06-01",
          "retrieved": "2026-11-13",
          "sha256": "234ab75db370a1e4",
          "access": "Listed on the mpsc.gov.in page given in url; the site opens the PDF through a script (blob URL), so there is no stable direct PDF link. Find the row by listTitle and date."
        },
        "mpsc-qp-2026-p2": {
          "url": "https://mpsc.gov.in/prev_que_papers/9",
          "listTitle": "Advt. No.132/2025 Maharashtra Civil Services Gazetted Combined Preliminary Examination 2026 - Paper No. 2 - Question Paper (01-06-2026)",
          "title": "प्रश्नपुस्तिका पेपर-II, संच A, E25, exam of 31 May 2026: cover instructions (80 questions, 200 marks, 2 hours, 4 options, decision-making exception, OMR sample)",
          "date": "2026-06-01",
          "retrieved": "2026-11-13",
          "sha256": "119c371247ec7095",
          "access": "Listed on the mpsc.gov.in page given in url; the site opens the PDF through a script (blob URL), so there is no stable direct PDF link. Find the row by listTitle and date."
        },
        "mpsc-notice-2026-06-25": {
          "url": "https://mpsc.gov.in/announcement_and_circular/4",
          "listTitle": "Announcement Regarding the Removal of the Optional Subject from the State Services Main Examination from 2027 Onwards (25-06-2026)",
          "title": "प्रसिद्धीपत्रक क्रमांक एमआयएस-०१२२/प्र.क्र.३५/२०२६/३१: सन २०२७ पासून राज्य सेवा मुख्य परीक्षेमधील वैकल्पिक विषय वगळण्याबाबत",
          "date": "2026-06-25",
          "retrieved": "2026-11-13",
          "sha256": "f50ca4f814c65fb4",
          "access": "Listed on the mpsc.gov.in page given in url; the site opens the PDF through a script (blob URL), so there is no stable direct PDF link. Find the row by listTitle and date."
        },
        "mpsc-corr-2026-07-22": {
          "url": "https://mpsc.gov.in/announcement_and_circular/4",
          "listTitle": "Announcement Regarding the removal of the optional subject from the State Services Main Examination and the revision of interview marks from the year 2027 onwards (22-07-2026)",
          "title": "शुद्धीपत्रक क्रमांक एमआयएस-०१२२/प्र.क्र.३५/२०२६/३१: interview marks for State Services Main 2027 onward fixed at 175",
          "date": "2026-07-22",
          "retrieved": "2026-11-13",
          "sha256": "768aea0eef536304",
          "access": "Listed on the mpsc.gov.in page given in url; the site opens the PDF through a script (blob URL), so there is no stable direct PDF link. Find the row by listTitle and date."
        },
        "mpsc-press-2026-09-28": {
          "url": "https://mpsc.gov.in/announcement_and_circular/4",
          "listTitle": "Announcement Regarding State Services Main Examination 2026 and Other Examinations (28-09-2026)",
          "title": "प्रसिद्धीपत्रक क्र. नामुजा-०४२५/प्र.क्र.१४१/२०२५/जाहिरात: State Services Main 2026 (from 3 Oct 2026) postponed; a state high-level committee reviewing all exam systems is expected to report soon",
          "date": "2026-09-28",
          "retrieved": "2026-11-13",
          "sha256": "aea6d9186e999cbb",
          "access": "Listed on the mpsc.gov.in page given in url; the site opens the PDF through a script (blob URL), so there is no stable direct PDF link. Find the row by listTitle and date."
        },
        "mpsc-corrigendum-2026-01-30": {
          "url": "https://mpsc.gov.in/examination_syllabus/18",
          "listTitle": "State Services Examination-Corrigendum regarding syllabus of Marathi Literature optional paper (30-01-2026)",
          "title": "शुद्धीपत्रक क्रमांक १४७७/रासेपू/९००७/१५: State Services Main within the Maharashtra Gazetted Civil Services Combined Examination is descriptive from 2025",
          "date": "2026-01-30",
          "retrieved": "2026-11-13",
          "sha256": "a8f744d8278c1e8b",
          "access": "Listed on the mpsc.gov.in page given in url; the site opens the PDF through a script (blob URL), so there is no stable direct PDF link. Find the row by listTitle and date."
        },
        "mpsc-general-instructions-2025-06": {
          "url": "https://mpsc.gov.in/general_instruction/34",
          "listTitle": "General Instructions to Candidates - Revised dated 10 June 2025 (11-06-2025)",
          "title": "उमेदवारांना सर्वसाधारण सूचना (General Instructions to Candidates), revised 10 June 2025, 48 pages; §9.2.4 prohibited items incl. calculator",
          "date": "2025-06-10",
          "retrieved": "2026-11-13",
          "sha256": "9ec81854dec1770e",
          "access": "Listed on the mpsc.gov.in page given in url; the site opens the PDF through a script (blob URL), so there is no stable direct PDF link. Find the row by listTitle and date."
        },
        "mpsc-percentile-2025-06-23": {
          "url": "https://mpsc.gov.in/announcement_and_circular/4",
          "listTitle": "Announcement regarding the implementation of minimum percentile qualification for direct recruitment process as in competitive examination (23-06-2025)",
          "title": "प्रसिद्धीपत्रक क्रमांक एमआयएस-०१२२/प्र.क्र.११/२०२४/एकतीस: minimum percentile qualification (rules of procedure rule 8(vi), amended 13 Jan 2021) extended from competitive examinations to direct-recruitment screening tests",
          "date": "2025-06-23",
          "retrieved": "2026-11-13",
          "sha256": "13c4e48013cc946f",
          "access": "Listed on the mpsc.gov.in page given in url; the site opens the PDF through a script (blob URL), so there is no stable direct PDF link. Find the row by listTitle and date."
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
            "weight": 0.113,
            "estimated": false,
            "method": "mpsc-pyq-count-2017-2026",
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
            ],
            "pyqCount": 113
          },
          {
            "id": "gs.geography",
            "weight": 0.131,
            "estimated": false,
            "method": "mpsc-pyq-count-2017-2026",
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
            ],
            "pyqCount": 131
          },
          {
            "id": "gs.polity",
            "weight": 0.147,
            "estimated": false,
            "method": "mpsc-pyq-count-2017-2026",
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
            ],
            "pyqCount": 147
          },
          {
            "id": "gs.economy",
            "weight": 0.138,
            "estimated": false,
            "method": "mpsc-pyq-count-2017-2026",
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
            ],
            "pyqCount": 138
          },
          {
            "id": "gs.environment",
            "weight": 0.064,
            "estimated": false,
            "method": "mpsc-pyq-count-2017-2026",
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
            ],
            "pyqCount": 64
          },
          {
            "id": "gs.science",
            "weight": 0.197,
            "estimated": false,
            "method": "mpsc-pyq-count-2017-2026",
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
            ],
            "pyqCount": 197
          }
        ]
      },
      {
        "subject": "mh",
        "bank": "mh-gs",
        "paper": "gs1",
        "name": {
          "en": "Maharashtra (Paper I)"
        },
        "chapters": [
          {
            "id": "mh-gs.history",
            "weight": 0.041,
            "estimated": false,
            "method": "mpsc-pyq-count-2017-2026",
            "topics": [
              {
                "id": "mh-gs.history.ancient-medieval"
              },
              {
                "id": "mh-gs.history.saints-bhakti"
              },
              {
                "id": "mh-gs.history.maratha-state"
              },
              {
                "id": "mh-gs.history.peshwas-british"
              },
              {
                "id": "mh-gs.history.social-reformers"
              },
              {
                "id": "mh-gs.history.freedom-struggle"
              },
              {
                "id": "mh-gs.history.samyukta-maharashtra"
              }
            ],
            "pyqCount": 41
          },
          {
            "id": "mh-gs.geography",
            "weight": 0.028,
            "estimated": false,
            "method": "mpsc-pyq-count-2017-2026",
            "topics": [
              {
                "id": "mh-gs.geography.physiography"
              },
              {
                "id": "mh-gs.geography.rivers"
              },
              {
                "id": "mh-gs.geography.climate-soils"
              },
              {
                "id": "mh-gs.geography.forests-wildlife"
              },
              {
                "id": "mh-gs.geography.agriculture-irrigation"
              },
              {
                "id": "mh-gs.geography.resources-industry"
              },
              {
                "id": "mh-gs.geography.population-divisions"
              }
            ],
            "pyqCount": 28
          },
          {
            "id": "mh-gs.polity",
            "weight": 0.006,
            "estimated": false,
            "method": "mpsc-pyq-count-2017-2026",
            "topics": [
              {
                "id": "mh-gs.polity.state-executive-legislature"
              },
              {
                "id": "mh-gs.polity.state-administration"
              },
              {
                "id": "mh-gs.polity.panchayati-raj-mh"
              },
              {
                "id": "mh-gs.polity.urban-governance"
              },
              {
                "id": "mh-gs.polity.state-bodies"
              }
            ],
            "pyqCount": 6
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
            "weight": 0.064,
            "estimated": false,
            "method": "mpsc-pyq-count-2017-2026",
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
            ],
            "pyqCount": 64
          },
          {
            "id": "ca.international",
            "weight": 0.042,
            "estimated": false,
            "method": "mpsc-pyq-count-2017-2026",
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
            ],
            "pyqCount": 42
          },
          {
            "id": "ca.economy",
            "weight": 0.008,
            "estimated": false,
            "method": "mpsc-pyq-count-2017-2026",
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
            ],
            "pyqCount": 8
          },
          {
            "id": "ca.science-environment",
            "weight": 0.01,
            "estimated": false,
            "method": "mpsc-pyq-count-2017-2026",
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
            ],
            "pyqCount": 10
          },
          {
            "id": "ca.maharashtra",
            "weight": 0.011,
            "estimated": false,
            "method": "mpsc-pyq-count-2017-2026",
            "topics": [
              {
                "id": "ca.maharashtra.state-government"
              },
              {
                "id": "ca.maharashtra.state-events"
              }
            ],
            "pyqCount": 11
          }
        ]
      },
      {
        "subject": "csat",
        "bank": "csat",
        "paper": "csat",
        "name": {
          "en": "Paper II (CSAT)"
        },
        "chapters": [
          {
            "id": "csat.comprehension",
            "weight": 0.5536,
            "estimated": false,
            "method": "mpsc-pyq-count-2017-2026",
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
            ],
            "pyqCount": 443
          },
          {
            "id": "csat.interpersonal",
            "weight": 0.0063,
            "estimated": false,
            "method": "mpsc-pyq-count-2017-2026",
            "topics": [
              {
                "id": "csat.interpersonal.communication"
              },
              {
                "id": "csat.interpersonal.workplace"
              }
            ],
            "pyqCount": 5
          },
          {
            "id": "csat.reasoning",
            "weight": 0.1,
            "estimated": false,
            "method": "mpsc-pyq-count-2017-2026",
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
            ],
            "pyqCount": 80
          },
          {
            "id": "csat.decision-making",
            "weight": 0.0588,
            "estimated": false,
            "method": "mpsc-pyq-count-2017-2026",
            "topics": [
              {
                "id": "csat.decision-making.administrative-situations"
              },
              {
                "id": "csat.decision-making.problem-solving"
              }
            ],
            "pyqCount": 47
          },
          {
            "id": "csat.mental-ability",
            "weight": 0.065,
            "estimated": false,
            "method": "mpsc-pyq-count-2017-2026",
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
            ],
            "pyqCount": 52
          },
          {
            "id": "csat.numeracy",
            "weight": 0.1013,
            "estimated": false,
            "method": "mpsc-pyq-count-2017-2026",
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
            ],
            "pyqCount": 81
          },
          {
            "id": "csat.data-interpretation",
            "weight": 0.01,
            "estimated": false,
            "method": "mpsc-pyq-count-2017-2026",
            "topics": [
              {
                "id": "csat.data-interpretation.tables-charts"
              },
              {
                "id": "csat.data-interpretation.data-sufficiency"
              }
            ],
            "pyqCount": 8
          },
          {
            "id": "csat.language",
            "weight": 0.105,
            "estimated": false,
            "method": "mpsc-pyq-count-2017-2026",
            "topics": [
              {
                "id": "csat.language.marathi-comprehension"
              },
              {
                "id": "csat.language.english-comprehension"
              }
            ],
            "pyqCount": 84
          }
        ]
      }
    ],
    "variants": [
      {
        "id": "current",
        "name": "Current pattern (2026 cycle)",
        "default": true,
        "note": "Prelims pattern per mpsc-scheme-2025-12, used for the 31 May 2026 exam. The 2026 notices change only the State Services Main from 2027."
      },
      {
        "id": "2027",
        "name": "2027 cycle (announced changes)",
        "default": false,
        "changes": [
          {
            "value": "State Services Main: both optional-subject papers removed from 2027; Main = 7 compulsory papers (Marathi 300 and English 300, qualifying at 25%; Essay and GS 1-4, 250 each); written 1250",
            "source": "mpsc-notice-2026-06-25",
            "verifiedOn": "2026-11-13"
          },
          {
            "value": "State Services Main interview marks 175 from 2027 (was 275), so Main + interview = 1425; supersedes the 1525 total in the 2026-06-25 note",
            "source": "mpsc-corr-2026-07-22",
            "verifiedOn": "2026-11-13"
          },
          {
            "value": "Prelims to move to computer-based testing from 2027",
            "source": "mpsc-press-2026-09-28",
            "verifiedOn": "2026-11-13",
            "unverified": true,
            "note": "Reported only by coaching sites. No MPSC notice found on mpsc.gov.in (announcements searched for 'pattern', 'Computer' and '2027' on 2026-11-13). MPSC's 2026-09-28 press note says a state high-level committee on exam systems will recommend a model exam system soon, so the prelims pattern may change. Do not model CBT until MPSC publishes it."
          }
        ]
      }
    ],
    "paper": {
      "source": [
        "mpsc-scheme-2025-12"
      ],
      "marksTile": {
        "en": "200 counted + 200 qualifying"
      },
      "mode": {
        "value": "omr",
        "source": "mpsc-qp-2026-p2",
        "verifiedOn": "2026-11-13",
        "note": "Printed question booklet with an answer sheet on which the chosen circle is fully darkened with a black ball-point pen (booklet instruction 4(अ) and sample question 201). The 2022-12-07 scheme also counts a circle not fully darkened as a wrong answer. No MPSC notice of CBT prelims found."
      },
      "totalMinutes": {
        "value": 240,
        "source": "mpsc-scheme-2025-12",
        "verifiedOn": "2026-11-13",
        "note": "Two papers, two hours (दोन तास) each."
      },
      "sections": [
        {
          "id": "gs1",
          "subject": "gs1",
          "name": "Paper I (General Studies, compulsory)",
          "count": {
            "value": 100,
            "source": "mpsc-qp-2026-p1",
            "verifiedOn": "2026-11-13",
            "note": "'एकूण प्रश्न : 100, एकूण गुण : 200'; all questions carry equal marks; 4 options each (instruction 4(अ)); paper code 514"
          },
          "minutes": 120,
          "maxMarks": 200,
          "options": 4,
          "standard": "Degree",
          "qtype": [
            "mcq-single",
            "statement-count",
            "match-list"
          ],
          "attemptRule": {
            "compulsory": 0,
            "optional": 100,
            "note": "No internal choice: all 100 questions are set for every candidate (booklet: '100 अनिवार्य प्रश्न'). Answering is optional; blank = 0."
          },
          "blueprint": {
            "byChapterWeight": true
          },
          "marking": "mpsc-gs1",
          "source": "mpsc-scheme-2025-12",
          "verifiedOn": "2026-11-13"
        },
        {
          "id": "csat",
          "subject": "csat",
          "name": "Paper II (CSAT, qualifying)",
          "count": {
            "value": 80,
            "source": "mpsc-qp-2026-p2",
            "verifiedOn": "2026-11-13",
            "note": "'एकूण प्रश्न : 80, एकूण गुण : 200'; all questions carry equal marks; 4 options each (instruction 4(अ)); paper code 515"
          },
          "minutes": 120,
          "maxMarks": 200,
          "options": 4,
          "standard": "Items 1-5 degree level; numeracy/DI class X; Marathi/English comprehension class X/XII",
          "qtype": [
            "mcq-single",
            "set"
          ],
          "attemptRule": {
            "compulsory": 0,
            "optional": 80,
            "note": "No internal choice: all 80 questions are set for every candidate. Answering is optional; blank = 0."
          },
          "blueprint": {
            "byChapterWeight": true
          },
          "marking": "mpsc-csat",
          "source": "mpsc-scheme-2025-12",
          "verifiedOn": "2026-11-13"
        }
      ],
      "mustAppearInBoth": {
        "value": true,
        "source": "mpsc-scheme-2025-12",
        "verifiedOn": "2026-11-13",
        "note": "§6.1.1.2 'दोन अनिवार्य प्रश्नपुस्तिका' (both papers must be taken); §6.1.5 a candidate absent from either paper is not evaluated."
      },
      "adaptivity": {
        "kind": "none"
      },
      "tools": {
        "calculator": "none",
        "referenceSheet": false,
        "periodicTable": false,
        "toolsSource": {
          "value": "No calculator: calculators (परिगणक) are among the items confiscated if carried into the exam hall (General Instructions §9.2.4); the 2021 edition lists bringing or using one as malpractice (§9.1(6))",
          "source": "mpsc-general-instructions-2025-06",
          "verifiedOn": "2026-11-13"
        }
      }
    },
    "marking": {
      "mpsc-gs1": {
        "correct": 2,
        "wrong": -0.5,
        "blank": 0,
        "source": "mpsc-scheme-2025-12",
        "verifiedOn": "2026-11-13",
        "note": "+2 = 200 marks / 100 equal-mark questions (mpsc-qp-2026-p1). Wrong: 25% (1/4) of the question's marks deducted (scheme §6.2.1). More than one answer marked = wrong, same deduction (§6.2.3). Blank: no deduction (§6.2.4). Fractional totals are kept as fractions (§6.2.5)."
      },
      "mpsc-csat": {
        "correct": 2.5,
        "wrong": -0.625,
        "blank": 0,
        "source": "mpsc-scheme-2025-12",
        "verifiedOn": "2026-11-13",
        "exceptions": "No negative marking for questions on 'Decision Making & Problem Solving' (wrong = 0); the 25% deduction applies to every other question in Paper I and Paper II (scheme §6.2.2; Paper II booklet instruction 7(ब)). Free text: scoring code must not read this until schema proposal 2 in facts.md is adopted.",
        "note": "+2.5 = 200 marks / 80 equal-mark questions (mpsc-qp-2026-p2). Wrong -0.625 = 25% of 2.5 (§6.2.1); multiple answers = wrong (§6.2.3); blank 0 (§6.2.4)."
      },
      "mpsc-gs1-third": {
        "correct": 2,
        "wrong": -0.6667,
        "wrongFraction": "1/3",
        "blank": 0,
        "source": "question booklets 2017-2020, Paper 1, instruction 7 (एक तृतीयांश गुण वजा)",
        "verifiedOn": "2026-11-21"
      },
      "mpsc-csat-third": {
        "correct": 2.5,
        "wrong": -0.8333,
        "wrongFraction": "1/3",
        "blank": 0,
        "exceptions": "decision-making questions: no deduction",
        "source": "question booklets 2017-2020, Paper 2, instruction 7(अ)/(ब)",
        "verifiedOn": "2026-11-21"
      },
      "upsc-gs1-ref": {
        "correct": 2,
        "wrong": -0.6667,
        "blank": 0,
        "note": "UPSC GS Paper I marking, only for the source line of UPSC questions shared with this pack (they are scored by MPSC's sections in practice)."
      },
      "upsc-csat-ref": {
        "correct": 2.5,
        "wrong": -0.8333,
        "blank": 0,
        "note": "UPSC CSAT marking, only for the source line of UPSC questions shared with this pack."
      }
    },
    "scoring": {
      "model": "qualifying",
      "scales": [
        {
          "id": "gs1",
          "min": -50,
          "max": 200,
          "displayMin": 0
        },
        {
          "id": "csat",
          "min": -50,
          "max": 200,
          "displayMin": 0
        }
      ],
      "qualifying": {
        "csat": {
          "minPercent": 33,
          "minMarks": 66,
          "source": "mpsc-scheme-2025-12",
          "verifiedOn": "2026-11-13",
          "officialNote": "§6.1.4: Paper II is qualifying (अर्हताकारी); candidates scoring at least 33% in it are ranked on Paper I marks for the Main cut-off. Same rule in mpsc-syllabus-2022-12 (टीप)."
        },
        "gs1": {
          "cutoff": "set by MPSC per service and category so that about 12 candidates per post qualify for the Main (§6.3.2); separate cut-offs for sports, orphan and PwBD posts (§6.3.3)",
          "source": "mpsc-scheme-2025-12",
          "verifiedOn": "2026-11-13",
          "note": "Prelims marks are not counted in final selection (§2.12). Prelims answer sheets are not re-evaluated (§6.3.8)."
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
        "easy",
        "medium",
        "hard"
      ],
      "qtypeShare": {},
      "pyq": {
        "reserveRecentYears": 3,
        "reserveNote": "Owner 2026-11-21: the newest 3 years of MPSC's own papers (counted from MPSC's newest year, here 2024-2026) are served only as full timed papers, never in daily practice."
      }
    },
    "pyq": {
      "title": {
        "en": "Previous year papers",
        "mr": "मागील वर्षांच्या प्रश्नपत्रिका"
      },
      "intro": {
        "en": "The real MPSC State Services (Preliminary) papers, 2017 to 2026, keyed from MPSC's final answer keys where published (2017 and 2018 use our own solutions). Take a paper timed, as in the exam, with that year's marking, or practise past questions by topic. Each question shows its source: year, paper and question number.",
        "mr": "राज्य सेवा पूर्व परीक्षेच्या 2017 ते 2026 च्या मूळ प्रश्नपत्रिका."
      },
      "label": "{exam} {year}, {paper}, Q{n}",
      "exams": [
        {
          "exam": "MPSC State Services Prelims",
          "short": "MPSC Prelims",
          "optionLabels": "numeric"
        },
        {
          "exam": "UPSC CSE Prelims",
          "short": "UPSC Prelims",
          "listPapers": false
        }
      ],
      "papers": [
        {
          "id": "GS Paper I",
          "name": {
            "en": "GS Paper I",
            "mr": "पेपर 1 (सामान्य अध्ययन)"
          },
          "fullName": {
            "en": "Paper I (General Studies)"
          },
          "subject": "gs1",
          "count": 100,
          "minutes": 120,
          "marking": "mpsc-gs1"
        },
        {
          "id": "CSAT Paper II",
          "name": {
            "en": "CSAT Paper II",
            "mr": "पेपर 2 (CSAT)"
          },
          "fullName": {
            "en": "Paper II (CSAT)"
          },
          "subject": "csat",
          "count": 80,
          "minutes": 120,
          "marking": "mpsc-csat"
        },
        {
          "id": "gs1",
          "exam": "UPSC CSE Prelims",
          "name": {
            "en": "GS Paper I"
          },
          "subject": "gs1",
          "count": 100,
          "minutes": 120,
          "marking": "upsc-gs1-ref"
        },
        {
          "id": "csat",
          "exam": "UPSC CSE Prelims",
          "name": {
            "en": "CSAT Paper II"
          },
          "subject": "csat",
          "count": 80,
          "minutes": 120,
          "marking": "upsc-csat-ref"
        }
      ],
      "overrides": [
        {
          "exam": "MPSC State Services Prelims",
          "paper": "GS Paper I",
          "years": [
            2017,
            2020
          ],
          "marking": "mpsc-gs1-third"
        },
        {
          "exam": "MPSC State Services Prelims",
          "paper": "CSAT Paper II",
          "years": [
            2017,
            2020
          ],
          "marking": "mpsc-csat-third"
        }
      ],
      "yearNotes": {
        "2017": {
          "en": "Keys are our own solutions: MPSC's final key for 2017 isn't online."
        },
        "2018": {
          "en": "Keys are our own solutions: MPSC's final key for 2018 isn't online."
        }
      },
      "notes": [
        {
          "en": "Each paper is marked by the rule printed in its booklet: 2017–2020 deduct one third of a question's marks for a wrong answer, 2021–2026 one quarter. Decision-making questions in Paper II carry no negative marks, and where MPSC's key grades every option, each option earns its own marks."
        },
        {
          "en": "Questions MPSC cancelled in its final key are left out, and so are a few we left out ourselves because no option is correct or the question is misprinted; the card says which. A paper may therefore have fewer than its full count; its time stays the same."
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
      }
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
      "body": "MPSC",
      "hook": {
        "en": "The MPSC Prelims 5: how many can you get?"
      },
      "stage": "Prelims",
      "nextStage": "the State Services Main",
      "lock": {
        "en": "Why {answer} is right"
      },
      "paper": "GS Paper I",
      "five": [
        "mh-gs:fnetfx8kfr",
        "gs:3n59clj0g2",
        "mh-gs:yw4j5aqht4",
        "gs:u5xjkd9ehg",
        "gs:28gry05u8x"
      ],
      "spare": [
        "gs:lpaa431h4v",
        "mh-gs:92youetcn7",
        "mh-gs:1a2ws840pe",
        "mh-gs:nhpe7wj0gj"
      ],
      "cutoffs": [
        {
          "year": 2026,
          "category": "Open General",
          "marks": 98,
          "outOf": 200,
          "qualified": 4013,
          "source": "MPSC, Advt. No.132/2025 ... Preliminary Examination 2026 - State Services - Result (22-06-2026), Results of Examinations listing; per packs/mpsc-pre/facts.md",
          "url": "https://mpsc.gov.in/result_of_exam/11",
          "verified": true
        },
        {
          "year": 2025,
          "category": "Open General",
          "marks": 116,
          "outOf": 200,
          "qualified": 2754,
          "source": "MPSC, Advt. No. 012/2025 ... Preliminary Examination 2025 - State Services - Result (27-02-2026), Results of Examinations listing; per packs/mpsc-pre/facts.md",
          "url": "https://mpsc.gov.in/result_of_exam/11",
          "verified": true
        },
        {
          "year": 2024,
          "category": "Open General",
          "marks": 117.5,
          "outOf": 200,
          "qualified": 7970,
          "source": "MPSC, Advt.No. 414/2023 ... Preliminary Examination 2024 - State Services - Revised result (29-03-2025), Results of Examinations listing; per packs/mpsc-pre/facts.md",
          "url": "https://mpsc.gov.in/result_of_exam/11",
          "verified": true
        },
        {
          "year": 2023,
          "category": "Open General",
          "marks": 108,
          "outOf": 200,
          "qualified": 5033,
          "source": "MPSC, Adv.No. 11/2023 ... Preliminary Examination 2023 - State Services - Result (06-09-2023), Results of Examinations listing; per packs/mpsc-pre/facts.md",
          "url": "https://mpsc.gov.in/result_of_exam/11",
          "verified": true
        },
        {
          "year": 2022,
          "category": "Open General",
          "marks": 106.5,
          "outOf": 200,
          "qualified": 10202,
          "source": "MPSC, Advt. No. 045/2022 State Services Preliminary Examination 2022 - Result (04-11-2022), Results of Examinations listing; per packs/mpsc-pre/facts.md",
          "url": "https://mpsc.gov.in/result_of_exam/11",
          "verified": true
        }
      ],
      "intro": {
        "headline": {
          "en": "Ten years of real MPSC papers, ready when you are."
        },
        "lede": {
          "en": "Every MPSC State Services Prelims paper from 2017 to 2026, word for word, keyed from MPSC's final answer keys where they're published."
        }
      },
      "benefits": [
        {
          "title": {
            "en": "Every Prelims paper since 2017, against the clock"
          },
          "text": {
            "en": "Sit each year's full paper in 2 hours with that year's negative marking, and see your score the moment you finish."
          }
        },
        {
          "title": {
            "en": "Every answer explained"
          },
          "text": {
            "en": "Each question comes with an explanation of why the key is right, so you learn what was really being tested."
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
        "en": "Cut-offs: MPSC's published State Services Open General cut-off, on Paper I marks."
      }
    },
    "keys": {
      "prefix": "xp.mpsc-pre."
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
      "mh-gs.history": {"name":"History of Maharashtra","topics":[["mh-gs.history.ancient-medieval","Ancient and medieval Maharashtra (Satavahanas to Yadavas)"],["mh-gs.history.saints-bhakti","Saint tradition and the Varkari movement"],["mh-gs.history.maratha-state","Shivaji and the Maratha state"],["mh-gs.history.peshwas-british","Peshwa period and British conquest"],["mh-gs.history.social-reformers","Social reformers of Maharashtra"],["mh-gs.history.freedom-struggle","Maharashtra in the freedom struggle"],["mh-gs.history.samyukta-maharashtra","Samyukta Maharashtra movement and state formation (1960)"]]},
      "mh-gs.geography": {"name":"Geography of Maharashtra","topics":[["mh-gs.geography.physiography","Physiography: Konkan, Sahyadri, Deccan plateau"],["mh-gs.geography.rivers","Rivers and drainage"],["mh-gs.geography.climate-soils","Climate, rainfall and soils"],["mh-gs.geography.forests-wildlife","Forests, wildlife and protected areas"],["mh-gs.geography.agriculture-irrigation","Agriculture, irrigation and dams"],["mh-gs.geography.resources-industry","Minerals, energy and industries"],["mh-gs.geography.population-divisions","Population, regions, divisions and districts"]]},
      "mh-gs.polity": {"name":"Maharashtra Polity and Governance","topics":[["mh-gs.polity.state-executive-legislature","Governor, Chief Minister and the bicameral state legislature"],["mh-gs.polity.state-administration","State administration and departments"],["mh-gs.polity.panchayati-raj-mh","Panchayati Raj in Maharashtra: Zilla Parishad, Panchayat Samiti, Gram Panchayat"],["mh-gs.polity.urban-governance","Urban governance: municipal corporations, councils, nagar panchayats"],["mh-gs.polity.state-bodies","State Election Commission, MPSC, Lokayukta and other state bodies"]]},
      "ca.national": {"name":"National affairs","topics":[["ca.national.polity-governance","Government, Parliament, judgments and governance in the news"],["ca.national.schemes-reports","Schemes, reports and indices"],["ca.national.persons-places-events","Persons, places, awards and events"]]},
      "ca.international": {"name":"International relations and events","topics":[["ca.international.bilateral","India's bilateral relations"],["ca.international.organisations-summits","International organisations, groupings and summits"],["ca.international.world-events","World events and places in the news"]]},
      "ca.economy": {"name":"Economy in the news","topics":[["ca.economy.budget-survey","Budget and Economic Survey"],["ca.economy.banking-markets","RBI, banking and markets"],["ca.economy.trade-indicators","Trade and economic indicators"]]},
      "ca.science-environment": {"name":"Science, technology and environment in the news","topics":[["ca.science-environment.space-tech","Space, defence and technology"],["ca.science-environment.health-biotech","Health and biotechnology"],["ca.science-environment.environment-climate","Environment and climate events"]]},
      "ca.maharashtra": {"name":"Maharashtra in the news","topics":[["ca.maharashtra.state-government","State government decisions, schemes and budget"],["ca.maharashtra.state-events","State persons, places, awards and events"]]},
      "csat.comprehension": {"name":"Comprehension","topics":[["csat.comprehension.main-idea","Central idea and crux of a passage"],["csat.comprehension.inference","Inferences and conclusions"],["csat.comprehension.assumption","Assumptions"],["csat.comprehension.author-view","Author's view and intent"],["csat.comprehension.word-meaning","Meaning in context"]]},
      "csat.interpersonal": {"name":"Interpersonal and Communication Skills","topics":[["csat.interpersonal.communication","Communication: letters, reports, circulars, presentations"],["csat.interpersonal.workplace","Workplace relations and conflict"]]},
      "csat.reasoning": {"name":"Logical Reasoning and Analytical Ability","topics":[["csat.reasoning.statements-conclusions","Statements, conclusions and assumptions"],["csat.reasoning.syllogism","Syllogisms and logical deduction"],["csat.reasoning.arrangements","Seating, ordering and grouping arrangements"],["csat.reasoning.blood-relations","Blood relations"],["csat.reasoning.directions","Direction sense"],["csat.reasoning.truth-statements","Truth-tellers and consistency of statements"]]},
      "csat.decision-making": {"name":"Decision Making and Problem Solving","topics":[["csat.decision-making.administrative-situations","Administrative and ethical situations"],["csat.decision-making.problem-solving","Practical problem solving"]]},
      "csat.mental-ability": {"name":"General Mental Ability","topics":[["csat.mental-ability.series-patterns","Number and letter series, patterns"],["csat.mental-ability.coding-decoding","Coding and decoding"],["csat.mental-ability.cubes-dice-figures","Cubes, dice, figures and spatial reasoning"],["csat.mental-ability.clocks-calendars","Clocks and calendars"],["csat.mental-ability.puzzles","Puzzles"]]},
      "csat.numeracy": {"name":"Basic Numeracy","topics":[["csat.numeracy.number-system","Number system, divisibility, HCF and LCM, unit digits"],["csat.numeracy.percent-ratio","Percentages, ratio and proportion"],["csat.numeracy.averages-mixtures","Averages, mixtures and alligation"],["csat.numeracy.profit-interest","Profit and loss, simple and compound interest"],["csat.numeracy.time-work-speed","Time and work, speed, time and distance"],["csat.numeracy.counting-probability","Counting, permutations and probability"],["csat.numeracy.algebra-basics","Basic algebra, equations and inequalities"],["csat.numeracy.mensuration","Basic geometry and mensuration"]]},
      "csat.data-interpretation": {"name":"Data Interpretation and Data Sufficiency","topics":[["csat.data-interpretation.tables-charts","Tables, charts and graphs"],["csat.data-interpretation.data-sufficiency","Data sufficiency"]]},
      "csat.language": {"name":"Marathi and English Language Comprehension (MPSC only)","topics":[["csat.language.marathi-comprehension","Marathi passage comprehension (Class X/XII level, no translation)"],["csat.language.english-comprehension","English passage comprehension (Class X/XII level, no translation)"]]}
    }
  };
  // END names

  // BEGIN manifest.json (tools/build-content.js, tools/build-packs.js)
  const MANIFEST = {
    "format": 1,
    "pack": "mpsc-pre",
    "dataFormat": 4,
    "release": 1,
    "dir": "content-dist/",
    "version": "5c95de45b6cf",
    "generator": "tools/build-content.js",
    "asOf": "2026-11-22",
    "banks": {
      "ca": {
        "idPrefix": "ca:",
        "ids": {
          "file": "ca/ids.7460b636cf05.json",
          "bytes": 1929,
          "sha256": "7460b636cf05f88526c2bc4b96e58a15423661c569a291461bd142ef0db26661"
        }
      },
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
      },
      "mh-gs": {
        "idPrefix": "mh-gs:",
        "ids": {
          "file": "mh-gs/ids.8a9e9b50fbfd.json",
          "bytes": 1154,
          "sha256": "8a9e9b50fbfd0d86a403bf215c41493406345ef2911763153fe8823a6d461698"
        }
      }
    },
    "chunks": [
      {
        "id": "ca.national",
        "bank": "ca",
        "idPrefix": "ca:",
        "file": "ca/national.512b6815192a.en.json",
        "topics": [
          "ca.national.polity-governance",
          "ca.national.schemes-reports",
          "ca.national.persons-places-events"
        ],
        "count": 64,
        "bytes": 68262,
        "sha256": "512b6815192a2890a9c6052438b6d9ae46c93b1e6501ca71a68ab8a0d3c7ae83"
      },
      {
        "id": "ca.international",
        "bank": "ca",
        "idPrefix": "ca:",
        "file": "ca/international.226477feaca0.en.json",
        "topics": [
          "ca.international.bilateral",
          "ca.international.organisations-summits",
          "ca.international.world-events"
        ],
        "count": 41,
        "bytes": 40453,
        "sha256": "226477feaca070826e7a556d4f76047e855fb63f239e9116a7e23d1fd458648e"
      },
      {
        "id": "ca.economy",
        "bank": "ca",
        "idPrefix": "ca:",
        "file": "ca/economy.a1dc0cd854c7.en.json",
        "topics": [
          "ca.economy.budget-survey",
          "ca.economy.banking-markets",
          "ca.economy.trade-indicators"
        ],
        "count": 8,
        "bytes": 7991,
        "sha256": "a1dc0cd854c70f4dd10fb7c3a46326bd2257ff20c4da8d977c03e62fae6c4336"
      },
      {
        "id": "ca.science-environment",
        "bank": "ca",
        "idPrefix": "ca:",
        "file": "ca/science-environment.ae88bf158a95.en.json",
        "topics": [
          "ca.science-environment.space-tech",
          "ca.science-environment.health-biotech",
          "ca.science-environment.environment-climate"
        ],
        "count": 10,
        "bytes": 10050,
        "sha256": "ae88bf158a95efaf1c1a7ccae417b6713cd36b6cab2c849412fc845c4e7c1916"
      },
      {
        "id": "ca.maharashtra",
        "bank": "ca",
        "idPrefix": "ca:",
        "file": "ca/maharashtra.90d83cc9726a.en.json",
        "topics": [
          "ca.maharashtra.state-government",
          "ca.maharashtra.state-events"
        ],
        "count": 11,
        "bytes": 13510,
        "sha256": "90d83cc9726add0ca2b6db4881e5236a8808d30aa72ab90269a005c40869fc80"
      },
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
        "id": "csat.decision-making",
        "bank": "csat",
        "idPrefix": "csat:",
        "file": "csat/decision-making.d56293ad9239.en.json",
        "topics": [
          "csat.decision-making.administrative-situations",
          "csat.decision-making.problem-solving"
        ],
        "count": 47,
        "bytes": 98546,
        "sha256": "d56293ad9239904f8c9c110600fb070c2b00a2dd82c91ae05b93fc4e9e7910ee"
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
        "id": "csat.language",
        "bank": "csat",
        "idPrefix": "csat:",
        "file": "csat/language.a42a40209603.en.json",
        "topics": [
          "csat.language.marathi-comprehension",
          "csat.language.english-comprehension"
        ],
        "count": 84,
        "bytes": 215731,
        "sha256": "a42a40209603481575f4036fad8afb4769a3efb0a291bfc37fc23fa4ceb967b9"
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
      },
      {
        "id": "mh-gs.history",
        "bank": "mh-gs",
        "idPrefix": "mh-gs:",
        "file": "mh-gs/history.31f25392638e.en.json",
        "topics": [
          "mh-gs.history.ancient-medieval",
          "mh-gs.history.saints-bhakti",
          "mh-gs.history.maratha-state",
          "mh-gs.history.peshwas-british",
          "mh-gs.history.social-reformers",
          "mh-gs.history.freedom-struggle",
          "mh-gs.history.samyukta-maharashtra"
        ],
        "count": 37,
        "bytes": 38334,
        "sha256": "31f25392638ee90a6ed51bcc67772151a90837e453d5508e9e975b144dde6d40"
      },
      {
        "id": "mh-gs.geography",
        "bank": "mh-gs",
        "idPrefix": "mh-gs:",
        "file": "mh-gs/geography.798fb53b6356.en.json",
        "topics": [
          "mh-gs.geography.physiography",
          "mh-gs.geography.rivers",
          "mh-gs.geography.climate-soils",
          "mh-gs.geography.forests-wildlife",
          "mh-gs.geography.agriculture-irrigation",
          "mh-gs.geography.resources-industry",
          "mh-gs.geography.population-divisions"
        ],
        "count": 25,
        "bytes": 25632,
        "sha256": "798fb53b6356934809e0bbf8adbe7b500c3117e2aa0a9130e8762a81e41c5c66"
      },
      {
        "id": "mh-gs.polity",
        "bank": "mh-gs",
        "idPrefix": "mh-gs:",
        "file": "mh-gs/polity.069caafc7a7e.en.json",
        "topics": [
          "mh-gs.polity.state-executive-legislature",
          "mh-gs.polity.state-administration",
          "mh-gs.polity.panchayati-raj-mh",
          "mh-gs.polity.urban-governance",
          "mh-gs.polity.state-bodies"
        ],
        "count": 5,
        "bytes": 5297,
        "sha256": "069caafc7a7e10a6d75762b216a1f617d2982efc22a0d3b9650c4c601a0e735b"
      }
    ],
    "counts": {
      "ca.economy.banking-markets": {
        "medium": {
          "mcq-single": 3
        }
      },
      "ca.economy.budget-survey": {
        "medium": {
          "mcq-single": 4
        }
      },
      "ca.economy.trade-indicators": {
        "hard": {
          "mcq-single": 1
        }
      },
      "ca.international.bilateral": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 3
        }
      },
      "ca.international.organisations-summits": {
        "hard": {
          "mcq-single": 3
        },
        "medium": {
          "match-list": 2,
          "mcq-single": 10
        }
      },
      "ca.international.world-events": {
        "hard": {
          "mcq-single": 3
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 17
        }
      },
      "ca.maharashtra.state-events": {
        "hard": {
          "mcq-single": 2
        }
      },
      "ca.maharashtra.state-government": {
        "hard": {
          "match-list": 1,
          "mcq-single": 5
        },
        "medium": {
          "mcq-single": 3
        }
      },
      "ca.national.persons-places-events": {
        "hard": {
          "match-list": 2,
          "mcq-single": 9
        },
        "medium": {
          "match-list": 3,
          "mcq-single": 26
        }
      },
      "ca.national.polity-governance": {
        "hard": {
          "mcq-single": 4
        },
        "medium": {
          "mcq-single": 8
        }
      },
      "ca.national.schemes-reports": {
        "hard": {
          "mcq-single": 4
        },
        "medium": {
          "mcq-single": 8
        }
      },
      "ca.science-environment.environment-climate": {
        "medium": {
          "mcq-single": 4
        }
      },
      "ca.science-environment.health-biotech": {
        "medium": {
          "mcq-single": 1
        }
      },
      "ca.science-environment.space-tech": {
        "medium": {
          "mcq-single": 5
        }
      },
      "csat.comprehension.assumption": {
        "hard": {
          "mcq-single": 3,
          "statement-count": 6
        },
        "medium": {
          "mcq-single": 11,
          "statement-count": 34
        },
        "medium-hard": {
          "mcq-single": 8,
          "statement-count": 27
        }
      },
      "csat.comprehension.author-view": {
        "medium": {
          "mcq-single": 15
        },
        "medium-hard": {
          "mcq-single": 1,
          "statement-count": 2
        }
      },
      "csat.comprehension.inference": {
        "hard": {
          "mcq-single": 50,
          "statement-count": 4
        },
        "medium": {
          "match-list": 4,
          "mcq-single": 382,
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
          "mcq-single": 5
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 102,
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
        "hard": {
          "mcq-single": 3
        },
        "medium": {
          "mcq-single": 10
        }
      },
      "csat.data-interpretation.data-sufficiency": {
        "easy": {
          "mcq-single": 1
        },
        "hard": {
          "mcq-single": 8
        },
        "medium": {
          "mcq-single": 23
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
          "mcq-single": 2,
          "statement-count": 1
        },
        "medium": {
          "mcq-single": 16,
          "statement-count": 2
        },
        "medium-hard": {
          "mcq-single": 4,
          "statement-count": 2
        }
      },
      "csat.decision-making.administrative-situations": {
        "hard": {
          "mcq-single": 10
        },
        "medium": {
          "mcq-single": 21
        }
      },
      "csat.decision-making.problem-solving": {
        "hard": {
          "mcq-single": 5
        },
        "medium": {
          "mcq-single": 11
        }
      },
      "csat.interpersonal.communication": {
        "medium": {
          "match-list": 2,
          "mcq-single": 3,
          "statement-count": 2
        },
        "medium-hard": {
          "match-list": 1
        }
      },
      "csat.interpersonal.workplace": {
        "medium": {
          "mcq-single": 2,
          "statement-count": 1
        }
      },
      "csat.language.english-comprehension": {
        "hard": {
          "mcq-single": 5
        },
        "medium": {
          "match-list": 4,
          "mcq-single": 25
        }
      },
      "csat.language.marathi-comprehension": {
        "hard": {
          "mcq-single": 10
        },
        "medium": {
          "match-list": 5,
          "mcq-single": 35
        }
      },
      "csat.mental-ability.clocks-calendars": {
        "easy": {
          "mcq-single": 1
        },
        "hard": {
          "mcq-single": 3
        },
        "medium": {
          "mcq-single": 12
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
        "hard": {
          "mcq-single": 3
        },
        "medium": {
          "mcq-single": 24
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "csat.mental-ability.cubes-dice-figures": {
        "hard": {
          "mcq-single": 11
        },
        "medium": {
          "mcq-single": 8
        },
        "medium-hard": {
          "mcq-single": 5,
          "statement-count": 1
        }
      },
      "csat.mental-ability.puzzles": {
        "hard": {
          "mcq-single": 9
        },
        "medium": {
          "mcq-single": 22
        },
        "medium-hard": {
          "mcq-single": 4
        }
      },
      "csat.mental-ability.series-patterns": {
        "hard": {
          "mcq-single": 8
        },
        "medium": {
          "mcq-single": 41
        },
        "medium-hard": {
          "mcq-single": 3
        }
      },
      "csat.numeracy.algebra-basics": {
        "easy": {
          "mcq-single": 1
        },
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 46,
          "statement-count": 3
        },
        "medium-hard": {
          "mcq-single": 7,
          "statement-count": 2
        }
      },
      "csat.numeracy.averages-mixtures": {
        "medium": {
          "mcq-single": 25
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
          "mcq-single": 50,
          "statement-count": 1
        },
        "medium-hard": {
          "mcq-single": 9,
          "statement-count": 1
        }
      },
      "csat.numeracy.mensuration": {
        "hard": {
          "mcq-single": 3
        },
        "medium": {
          "mcq-single": 16,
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
          "mcq-single": 76,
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
          "mcq-single": 46,
          "statement-count": 3
        },
        "medium-hard": {
          "mcq-single": 4
        }
      },
      "csat.numeracy.profit-interest": {
        "medium": {
          "mcq-single": 14
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "csat.numeracy.time-work-speed": {
        "hard": {
          "mcq-single": 4
        },
        "medium": {
          "mcq-single": 29
        },
        "medium-hard": {
          "mcq-single": 9,
          "statement-count": 2
        }
      },
      "csat.reasoning.arrangements": {
        "hard": {
          "mcq-single": 12
        },
        "medium": {
          "mcq-single": 28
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
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 17,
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
          "mcq-single": 18
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "csat.reasoning.statements-conclusions": {
        "hard": {
          "mcq-single": 8,
          "statement-count": 1
        },
        "medium": {
          "mcq-single": 24,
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
        "hard": {
          "mcq-single": 2
        },
        "medium": {
          "mcq-single": 24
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
          "mcq-single": 4,
          "statement-count": 1
        },
        "medium": {
          "mcq-single": 6,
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
          "mcq-single": 9,
          "statement-count": 9
        },
        "medium-hard": {
          "mcq-single": 3,
          "statement-count": 7
        }
      },
      "gs.economy.demographics": {
        "hard": {
          "mcq-single": 5
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 7,
          "statement-count": 1
        }
      },
      "gs.economy.external-sector": {
        "hard": {
          "match-list": 2,
          "mcq-single": 2,
          "statement-count": 7
        },
        "medium": {
          "mcq-single": 26,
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
          "mcq-single": 11,
          "statement-count": 5
        },
        "medium-hard": {
          "mcq-single": 3,
          "statement-count": 4
        }
      },
      "gs.economy.growth-development": {
        "hard": {
          "mcq-single": 6,
          "statement-count": 2
        },
        "medium": {
          "match-list": 3,
          "mcq-single": 31,
          "statement-count": 6
        },
        "medium-hard": {
          "statement-count": 1
        }
      },
      "gs.economy.industry-infrastructure": {
        "hard": {
          "mcq-single": 2,
          "statement-count": 1
        },
        "medium": {
          "mcq-single": 16,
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
          "mcq-single": 7,
          "statement-count": 2
        }
      },
      "gs.economy.money-banking": {
        "hard": {
          "mcq-single": 2,
          "statement-count": 4
        },
        "medium": {
          "mcq-single": 26,
          "statement-count": 31
        },
        "medium-hard": {
          "mcq-single": 3,
          "statement-count": 7
        }
      },
      "gs.economy.poverty-inclusion": {
        "hard": {
          "mcq-single": 8,
          "statement-count": 2
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 24,
          "statement-count": 4
        },
        "medium-hard": {
          "statement-count": 3
        }
      },
      "gs.economy.social-sector": {
        "hard": {
          "mcq-single": 3,
          "statement-count": 5
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 22,
          "statement-count": 4
        },
        "medium-hard": {
          "mcq-single": 3,
          "statement-count": 8
        }
      },
      "gs.economy.sustainable-development": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 10,
          "statement-count": 2
        }
      },
      "gs.environment.biodiversity": {
        "hard": {
          "match-list": 1,
          "mcq-single": 1,
          "statement-count": 2
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 20,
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
          "mcq-single": 3,
          "statement-count": 2
        },
        "medium": {
          "mcq-single": 18,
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
          "mcq-single": 3,
          "statement-count": 5
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 15,
          "statement-count": 5
        },
        "medium-hard": {
          "match-list": 1,
          "mcq-single": 3,
          "statement-count": 7
        }
      },
      "gs.environment.ecology-ecosystems": {
        "hard": {
          "mcq-single": 3
        },
        "medium": {
          "match-list": 3,
          "mcq-single": 14,
          "statement-count": 7
        },
        "medium-hard": {
          "mcq-single": 1,
          "statement-count": 2
        }
      },
      "gs.environment.pollution-waste": {
        "hard": {
          "mcq-single": 3,
          "statement-count": 3
        },
        "medium": {
          "match-list": 4,
          "mcq-single": 16,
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
          "match-list": 4,
          "mcq-single": 9,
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
          "match-list": 2,
          "mcq-single": 9,
          "statement-count": 2
        },
        "medium-hard": {
          "statement-count": 10
        }
      },
      "gs.geography.climatology": {
        "hard": {
          "mcq-single": 3
        },
        "medium": {
          "match-list": 3,
          "mcq-single": 23,
          "statement-count": 4
        },
        "medium-hard": {
          "mcq-single": 1,
          "statement-count": 1
        }
      },
      "gs.geography.earth-geomorphology": {
        "hard": {
          "match-list": 1,
          "mcq-single": 2
        },
        "medium": {
          "match-list": 7,
          "mcq-single": 22,
          "statement-count": 4
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "gs.geography.india-climate": {
        "hard": {
          "mcq-single": 3
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 2,
          "statement-count": 3
        }
      },
      "gs.geography.india-physiography": {
        "hard": {
          "match-list": 2,
          "mcq-single": 1
        },
        "medium": {
          "match-list": 9,
          "mcq-single": 19,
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
          "match-list": 1,
          "mcq-single": 3,
          "statement-count": 2
        },
        "medium-hard": {
          "mcq-single": 1
        }
      },
      "gs.geography.industries-transport": {
        "medium": {
          "match-list": 1,
          "mcq-single": 5,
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
          "match-list": 1,
          "mcq-single": 5,
          "statement-count": 3
        },
        "medium-hard": {
          "statement-count": 2
        }
      },
      "gs.geography.population-settlement": {
        "hard": {
          "match-list": 1,
          "mcq-single": 3,
          "statement-count": 1
        },
        "medium": {
          "match-list": 3,
          "mcq-single": 12
        },
        "medium-hard": {
          "statement-count": 1
        }
      },
      "gs.geography.resources-energy": {
        "hard": {
          "mcq-single": 1,
          "statement-count": 3
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 16,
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
          "mcq-single": 7,
          "statement-count": 1
        }
      },
      "gs.geography.world-physical": {
        "hard": {
          "mcq-single": 1,
          "statement-count": 1
        },
        "medium": {
          "match-list": 10,
          "mcq-single": 10,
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
          "mcq-single": 17,
          "statement-count": 7
        },
        "medium-hard": {
          "match-list": 3,
          "mcq-single": 6,
          "statement-count": 3
        }
      },
      "gs.history.bhakti-sufi": {
        "hard": {
          "mcq-single": 1
        },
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
          "mcq-single": 7,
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
          "match-list": 1,
          "mcq-single": 10,
          "statement-count": 3
        },
        "medium-hard": {
          "mcq-single": 1,
          "statement-count": 3
        }
      },
      "gs.history.delhi-sultanate": {
        "hard": {
          "mcq-single": 3,
          "statement-count": 2
        },
        "medium": {
          "match-list": 2,
          "mcq-single": 7,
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
          "match-list": 4,
          "mcq-single": 7,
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
          "match-list": 1,
          "mcq-single": 5,
          "statement-count": 1
        },
        "medium": {
          "match-list": 2,
          "mcq-single": 11,
          "statement-count": 2
        },
        "medium-hard": {
          "match-list": 1
        }
      },
      "gs.history.european-advent": {
        "hard": {
          "match-list": 1,
          "statement-count": 2
        },
        "medium": {
          "mcq-single": 3,
          "statement-count": 2
        },
        "medium-hard": {
          "mcq-single": 2
        }
      },
      "gs.history.gandhian-era": {
        "hard": {
          "mcq-single": 7,
          "statement-count": 1
        },
        "medium": {
          "match-list": 4,
          "mcq-single": 15,
          "statement-count": 3
        },
        "medium-hard": {
          "mcq-single": 3,
          "statement-count": 1
        }
      },
      "gs.history.independence-partition": {
        "hard": {
          "mcq-single": 2
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 7
        },
        "medium-hard": {
          "match-list": 1,
          "mcq-single": 1
        }
      },
      "gs.history.mahajanapadas-mauryas": {
        "hard": {
          "mcq-single": 4,
          "statement-count": 2
        },
        "medium": {
          "match-list": 5,
          "mcq-single": 4,
          "statement-count": 3
        },
        "medium-hard": {
          "match-list": 2,
          "mcq-single": 2
        }
      },
      "gs.history.mughals": {
        "hard": {
          "match-list": 2,
          "mcq-single": 1,
          "statement-count": 1
        },
        "medium": {
          "match-list": 2,
          "mcq-single": 8
        },
        "medium-hard": {
          "mcq-single": 1,
          "statement-count": 1
        }
      },
      "gs.history.post-maurya-gupta": {
        "hard": {
          "match-list": 1,
          "mcq-single": 3,
          "statement-count": 2
        },
        "medium": {
          "match-list": 2,
          "mcq-single": 10,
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
          "match-list": 2,
          "mcq-single": 7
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
          "mcq-single": 2,
          "statement-count": 2
        },
        "medium-hard": {
          "statement-count": 1
        }
      },
      "gs.history.revolutionary-left": {
        "hard": {
          "match-list": 1
        },
        "medium": {
          "mcq-single": 5,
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
          "mcq-single": 8,
          "statement-count": 1
        },
        "medium-hard": {
          "mcq-single": 1,
          "statement-count": 1
        }
      },
      "gs.history.vedic": {
        "hard": {
          "mcq-single": 2,
          "statement-count": 1
        },
        "medium": {
          "match-list": 2,
          "mcq-single": 2,
          "statement-count": 2
        },
        "medium-hard": {
          "statement-count": 1
        }
      },
      "gs.polity.amendment-basic-structure": {
        "hard": {
          "mcq-single": 5,
          "statement-count": 1
        },
        "medium": {
          "mcq-single": 9,
          "statement-count": 5
        },
        "medium-hard": {
          "statement-count": 2
        }
      },
      "gs.polity.constitution-making": {
        "easy": {
          "match-list": 1,
          "mcq-single": 1
        },
        "hard": {
          "mcq-single": 4
        },
        "medium": {
          "match-list": 2,
          "mcq-single": 24,
          "statement-count": 2
        },
        "medium-hard": {
          "mcq-single": 2,
          "statement-count": 2
        }
      },
      "gs.polity.constitutional-bodies": {
        "hard": {
          "mcq-single": 2
        },
        "medium": {
          "mcq-single": 7,
          "statement-count": 2
        }
      },
      "gs.polity.dpsp-duties": {
        "easy": {
          "mcq-single": 3
        },
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "match-list": 2,
          "mcq-single": 10,
          "statement-count": 2
        },
        "medium-hard": {
          "mcq-single": 1,
          "statement-count": 4
        }
      },
      "gs.polity.elections": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 4,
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
          "mcq-single": 2,
          "statement-count": 2
        },
        "medium": {
          "mcq-single": 21,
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
          "mcq-single": 1,
          "statement-count": 1
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 18,
          "statement-count": 5
        },
        "medium-hard": {
          "mcq-single": 7,
          "statement-count": 2
        }
      },
      "gs.polity.judiciary": {
        "hard": {
          "mcq-single": 1,
          "statement-count": 2
        },
        "medium": {
          "mcq-single": 12,
          "statement-count": 2
        },
        "medium-hard": {
          "statement-count": 3
        }
      },
      "gs.polity.panchayati-raj": {
        "medium": {
          "mcq-single": 4,
          "statement-count": 1
        },
        "medium-hard": {
          "statement-count": 1
        }
      },
      "gs.polity.parliament": {
        "hard": {
          "mcq-single": 9,
          "statement-count": 4
        },
        "medium": {
          "mcq-single": 17,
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
          "mcq-single": 9,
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
          "mcq-single": 1,
          "statement-count": 4
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 11,
          "statement-count": 5
        },
        "medium-hard": {
          "mcq-single": 2,
          "statement-count": 4
        }
      },
      "gs.polity.state-government": {
        "medium": {
          "mcq-single": 9,
          "statement-count": 3
        },
        "medium-hard": {
          "statement-count": 1
        }
      },
      "gs.polity.statutory-bodies": {
        "hard": {
          "mcq-single": 3
        },
        "medium": {
          "mcq-single": 9,
          "statement-count": 1
        },
        "medium-hard": {
          "mcq-single": 2,
          "statement-count": 3
        }
      },
      "gs.polity.union-executive": {
        "hard": {
          "mcq-single": 1,
          "statement-count": 2
        },
        "medium": {
          "mcq-single": 14,
          "statement-count": 2
        },
        "medium-hard": {
          "statement-count": 2
        }
      },
      "gs.polity.urban-local-bodies": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 3
        }
      },
      "gs.science.biology-health": {
        "hard": {
          "match-list": 2,
          "mcq-single": 15
        },
        "medium": {
          "match-list": 3,
          "mcq-single": 61,
          "statement-count": 13
        },
        "medium-hard": {
          "statement-count": 2
        }
      },
      "gs.science.biotech": {
        "hard": {
          "mcq-single": 3
        },
        "medium": {
          "mcq-single": 7,
          "statement-count": 7
        },
        "medium-hard": {
          "mcq-single": 2,
          "statement-count": 5
        }
      },
      "gs.science.chemistry": {
        "hard": {
          "mcq-single": 4,
          "statement-count": 2
        },
        "medium": {
          "match-list": 2,
          "mcq-single": 60,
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
          "mcq-single": 10,
          "statement-count": 16
        },
        "medium-hard": {
          "statement-count": 6
        }
      },
      "gs.science.physics": {
        "hard": {
          "match-list": 1,
          "mcq-single": 9
        },
        "medium": {
          "mcq-single": 48,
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
          "mcq-single": 14,
          "statement-count": 16
        },
        "medium-hard": {
          "mcq-single": 4,
          "statement-count": 6
        }
      },
      "mh-gs.geography.agriculture-irrigation": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 2
        }
      },
      "mh-gs.geography.climate-soils": {
        "medium": {
          "mcq-single": 1
        }
      },
      "mh-gs.geography.forests-wildlife": {
        "hard": {
          "match-list": 1
        }
      },
      "mh-gs.geography.physiography": {
        "hard": {
          "match-list": 1,
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 5
        }
      },
      "mh-gs.geography.population-divisions": {
        "hard": {
          "match-list": 1,
          "mcq-single": 6
        }
      },
      "mh-gs.geography.resources-industry": {
        "hard": {
          "mcq-single": 2
        },
        "medium": {
          "mcq-single": 1
        }
      },
      "mh-gs.geography.rivers": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "match-list": 2
        }
      },
      "mh-gs.history.ancient-medieval": {
        "medium": {
          "mcq-single": 1
        }
      },
      "mh-gs.history.freedom-struggle": {
        "hard": {
          "match-list": 1,
          "mcq-single": 7
        }
      },
      "mh-gs.history.peshwas-british": {
        "hard": {
          "match-list": 1,
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 1
        }
      },
      "mh-gs.history.saints-bhakti": {
        "hard": {
          "mcq-single": 1
        }
      },
      "mh-gs.history.samyukta-maharashtra": {
        "medium": {
          "mcq-single": 1
        }
      },
      "mh-gs.history.social-reformers": {
        "hard": {
          "match-list": 1,
          "mcq-single": 12
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 9
        }
      },
      "mh-gs.polity.state-administration": {
        "medium": {
          "mcq-single": 1
        }
      },
      "mh-gs.polity.state-executive-legislature": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 1
        }
      },
      "mh-gs.polity.urban-governance": {
        "hard": {
          "mcq-single": 1
        },
        "medium": {
          "mcq-single": 1
        }
      }
    },
    "total": 3828,
    "units": {
      "csat.comprehension": "csat:p0og0czhhj=easy||0|0,medium||0|0,medium-hard||0|0,easy||0|0;csat:5yomyz3t85=medium||0|0,medium-hard||0|0,medium||0|0;csat:39u90ummub=hard|MPSC State Services Prelims|2017|2,medium|MPSC State Services Prelims|2017|0,hard|MPSC State Services Prelims|2017|0,hard|MPSC State Services Prelims|2017|0,hard|MPSC State Services Prelims|2017|2;csat:xmd9ga5ky2=medium|MPSC State Services Prelims|2017|0,hard|MPSC State Services Prelims|2017|0,medium|MPSC State Services Prelims|2017|0,medium|MPSC State Services Prelims|2017|0,medium|MPSC State Services Prelims|2017|0;csat:2vhtbpu96r=medium|MPSC State Services Prelims|2017|0,medium|MPSC State Services Prelims|2017|0,hard|MPSC State Services Prelims|2017|0,hard|MPSC State Services Prelims|2017|0,hard|MPSC State Services Prelims|2017|0;csat:syg4w0h43m=medium|MPSC State Services Prelims|2017|0,medium|MPSC State Services Prelims|2017|0,hard|MPSC State Services Prelims|2017|2,medium|MPSC State Services Prelims|2017|0,medium|MPSC State Services Prelims|2017|0;csat:qlng8ou2w2=medium|MPSC State Services Prelims|2018|0,medium|MPSC State Services Prelims|2018|0,medium|MPSC State Services Prelims|2018|0;csat:4dl11osymy=medium|MPSC State Services Prelims|2019|0,hard|MPSC State Services Prelims|2019|0,medium|MPSC State Services Prelims|2019|0,medium|MPSC State Services Prelims|2019|0,hard|MPSC State Services Prelims|2019|0;csat:td1hcm6y4n=medium|MPSC State Services Prelims|2019|0,medium|MPSC State Services Prelims|2019|0,medium|MPSC State Services Prelims|2019|0,hard|MPSC State Services Prelims|2019|0,hard|MPSC State Services Prelims|2019|0;csat:vhvoa7ymje=medium|MPSC State Services Prelims|2020|4,hard|MPSC State Services Prelims|2020|0,medium|MPSC State Services Prelims|2020|0,medium|MPSC State Services Prelims|2020|0,medium|MPSC State Services Prelims|2020|0;csat:w1ryk0kb3z=hard|MPSC State Services Prelims|2020|0,medium|MPSC State Services Prelims|2020|0,medium|MPSC State Services Prelims|2020|0,medium|MPSC State Services Prelims|2020|0,hard|MPSC State Services Prelims|2020|0;csat:gptpdehcop=medium|MPSC State Services Prelims|2020|0,hard|MPSC State Services Prelims|2020|0,medium|MPSC State Services Prelims|2020|0,medium|MPSC State Services Prelims|2020|0,medium|MPSC State Services Prelims|2020|0;csat:mk8tjhwahp=hard|MPSC State Services Prelims|2020|2,medium|MPSC State Services Prelims|2020|0,medium|MPSC State Services Prelims|2020|0,hard|MPSC State Services Prelims|2020|2,medium|MPSC State Services Prelims|2020|0;csat:m49lkjwokd=medium|MPSC State Services Prelims|2021|0,medium|MPSC State Services Prelims|2021|0,medium|MPSC State Services Prelims|2021|0,medium|MPSC State Services Prelims|2021|0,hard|MPSC State Services Prelims|2021|0;csat:lzypz3qwwp=medium|MPSC State Services Prelims|2021|0,medium|MPSC State Services Prelims|2021|0,medium|MPSC State Services Prelims|2021|0,medium|MPSC State Services Prelims|2021|0,hard|MPSC State Services Prelims|2021|0;csat:jt723xcw2u=hard|MPSC State Services Prelims|2021|0,hard|MPSC State Services Prelims|2021|0,hard|MPSC State Services Prelims|2021|0,medium|MPSC State Services Prelims|2021|0,medium|MPSC State Services Prelims|2021|0;csat:b6pj6ou036=medium|MPSC State Services Prelims|2021|0,medium|MPSC State Services Prelims|2021|0,hard|MPSC State Services Prelims|2021|0,hard|MPSC State Services Prelims|2021|0,hard|MPSC State Services Prelims|2021|0;csat:bsrherca4d=medium|MPSC State Services Prelims|2021|0,medium|MPSC State Services Prelims|2021|0,medium|MPSC State Services Prelims|2021|0,hard|MPSC State Services Prelims|2021|0;csat:yli9ts58wt=medium|MPSC State Services Prelims|2022|0,medium|MPSC State Services Prelims|2022|0,hard|MPSC State Services Prelims|2022|0,medium|MPSC State Services Prelims|2022|0,medium|MPSC State Services Prelims|2022|0;csat:i95y2918zb=medium|MPSC State Services Prelims|2023|0,medium|MPSC State Services Prelims|2023|0,medium|MPSC State Services Prelims|2023|0,hard|MPSC State Services Prelims|2023|0,medium|MPSC State Services Prelims|2023|0;csat:g2v4u1tsnu=hard|MPSC State Services Prelims|2023|0,medium|MPSC State Services Prelims|2023|0,hard|MPSC State Services Prelims|2023|0,medium|MPSC State Services Prelims|2023|0,medium|MPSC State Services Prelims|2023|0;csat:n92c4fq9oj=medium|MPSC State Services Prelims|2023|0,medium|MPSC State Services Prelims|2023|2,medium|MPSC State Services Prelims|2023|0,medium|MPSC State Services Prelims|2023|0,hard|MPSC State Services Prelims|2023|2;csat:d4d86cnfoq=hard|MPSC State Services Prelims|2023|0,medium|MPSC State Services Prelims|2023|0,hard|MPSC State Services Prelims|2023|0,hard|MPSC State Services Prelims|2023|0,medium|MPSC State Services Prelims|2023|0;csat:3d0h5t3e39=medium|MPSC State Services Prelims|2024|0,medium|MPSC State Services Prelims|2024|0,hard|MPSC State Services Prelims|2024|0,medium|MPSC State Services Prelims|2024|0,hard|MPSC State Services Prelims|2024|0;csat:pqs1ceek1g=hard|MPSC State Services Prelims|2024|0,medium|MPSC State Services Prelims|2024|0,medium|MPSC State Services Prelims|2024|0,medium|MPSC State Services Prelims|2024|0,medium|MPSC State Services Prelims|2024|0;csat:raiyt64p19=medium|MPSC State Services Prelims|2025|0,hard|MPSC State Services Prelims|2025|0,medium|MPSC State Services Prelims|2025|0,hard|MPSC State Services Prelims|2025|0,medium|MPSC State Services Prelims|2025|0;csat:d41hg3o6l0=hard|MPSC State Services Prelims|2025|0,medium|MPSC State Services Prelims|2025|0,medium|MPSC State Services Prelims|2025|0,medium|MPSC State Services Prelims|2025|0;csat:k54gohx4u2=medium|MPSC State Services Prelims|2026|0,hard|MPSC State Services Prelims|2026|0,hard|MPSC State Services Prelims|2026|0,medium|MPSC State Services Prelims|2026|0,medium|MPSC State Services Prelims|2026|0;csat:gzfx6gfoth=medium|MPSC State Services Prelims|2026|0,medium|MPSC State Services Prelims|2026|0,medium|MPSC State Services Prelims|2026|0,hard|MPSC State Services Prelims|2026|0,medium|MPSC State Services Prelims|2026|0;csat:gux8rblor1=hard|MPSC State Services Prelims|2026|0,medium|MPSC State Services Prelims|2026|0,medium|MPSC State Services Prelims|2026|0,medium|MPSC State Services Prelims|2026|0,medium|MPSC State Services Prelims|2026|0;csat:xe8fdbmkaz=hard|MPSC State Services Prelims|2026|0,medium|MPSC State Services Prelims|2026|0,medium|MPSC State Services Prelims|2026|0,medium|MPSC State Services Prelims|2026|0,hard|MPSC State Services Prelims|2026|0;csat:uw0mkvdx33=medium-hard|UPSC CSE Prelims|2016|0,medium-hard|UPSC CSE Prelims|2016|0,medium|UPSC CSE Prelims|2016|0,medium-hard|UPSC CSE Prelims|2016|0;csat:o1qduycuzr=medium-hard|UPSC CSE Prelims|2016|0,medium|UPSC CSE Prelims|2016|0;csat:mkuz2dar5c=medium-hard|UPSC CSE Prelims|2016|0,medium|UPSC CSE Prelims|2016|0,hard|UPSC CSE Prelims|2016|0,medium|UPSC CSE Prelims|2016|0;csat:v51jukuf3h=medium-hard|UPSC CSE Prelims|2016|0,medium|UPSC CSE Prelims|2016|0,medium-hard|UPSC CSE Prelims|2016|0,medium|UPSC CSE Prelims|2016|0;csat:lins25p59q=medium|UPSC CSE Prelims|2018|0,medium-hard|UPSC CSE Prelims|2018|0,medium|UPSC CSE Prelims|2018|0,medium|UPSC CSE Prelims|2018|0;csat:ddglvy30dl=medium|UPSC CSE Prelims|2018|0,medium-hard|UPSC CSE Prelims|2018|0,medium-hard|UPSC CSE Prelims|2018|0;csat:zjcn01a0cr=medium|UPSC CSE Prelims|2018|0,hard|UPSC CSE Prelims|2018|0;csat:v2komwybm4=medium|UPSC CSE Prelims|2019|0,medium-hard|UPSC CSE Prelims|2019|0;csat:cn3ralexef=medium|UPSC CSE Prelims|2019|0,medium-hard|UPSC CSE Prelims|2019|0;csat:11ltnshl3y=medium-hard|UPSC CSE Prelims|2019|0,medium|UPSC CSE Prelims|2019|0;csat:qoadxhdyzf=medium-hard|UPSC CSE Prelims|2020|0,medium|UPSC CSE Prelims|2020|0;csat:pinuun33x4=hard|UPSC CSE Prelims|2020|0,medium|UPSC CSE Prelims|2020|0;csat:fl3wepr5u9=medium-hard|UPSC CSE Prelims|2020|0,medium|UPSC CSE Prelims|2020|0;csat:7piwa8caxu=medium|UPSC CSE Prelims|2020|0,hard|UPSC CSE Prelims|2020|0;csat:j7ej8ijyu1=medium|UPSC CSE Prelims|2022|0,medium-hard|UPSC CSE Prelims|2022|0;csat:qr9sy50gwh=medium-hard|UPSC CSE Prelims|2022|0,medium|UPSC CSE Prelims|2022|0,medium|UPSC CSE Prelims|2022|0;csat:2k565ikki2=medium|UPSC CSE Prelims|2022|0,hard|UPSC CSE Prelims|2022|0,medium-hard|UPSC CSE Prelims|2022|0;csat:nz2c3bvkwz=medium|UPSC CSE Prelims|2022|0,medium-hard|UPSC CSE Prelims|2022|0;csat:h3rgb5efik=medium|UPSC CSE Prelims|2022|0,medium-hard|UPSC CSE Prelims|2022|0;csat:8ylq7f7a3q=medium|UPSC CSE Prelims|2024|0,medium-hard|UPSC CSE Prelims|2024|0;csat:mchcglvh6n=medium-hard|UPSC CSE Prelims|2024|0,medium|UPSC CSE Prelims|2024|0;csat:hu48w7brmn=medium-hard|UPSC CSE Prelims|2024|0,medium|UPSC CSE Prelims|2024|0;csat:j4cyoi8ttb=medium|UPSC CSE Prelims|2025|0,medium-hard|UPSC CSE Prelims|2025|0;csat:27oed1ovap=medium-hard|UPSC CSE Prelims|2025|0,medium|UPSC CSE Prelims|2025|0;csat:l2p7cy9bsr=medium-hard|UPSC CSE Prelims|2025|0,medium|UPSC CSE Prelims|2025|0;csat:pxza1rys6p=medium|UPSC CSE Prelims|2025|0,medium-hard|UPSC CSE Prelims|2025|0;csat:j5zsfbbqag=medium|UPSC CSE Prelims|2025|0,medium-hard|UPSC CSE Prelims|2025|0;csat:d9pkly59g4=medium|UPSC CSE Prelims|2025|0,medium-hard|UPSC CSE Prelims|2025|0;csat:xpsai07n0d=medium-hard|UPSC CSE Prelims|2026|0,medium|UPSC CSE Prelims|2026|0;csat:49jlfsfo0w=medium|UPSC CSE Prelims|2026|0,medium-hard|UPSC CSE Prelims|2026|0,medium|UPSC CSE Prelims|2026|0;csat:7qiu8sedm0=medium|UPSC CSE Prelims|2026|0,medium-hard|UPSC CSE Prelims|2026|0",
      "csat.data-interpretation": "csat:t0qujpuswo=medium||0|0,medium||0|0,easy||0|1,medium||0|0,medium-hard||0|0;csat:1c1g9m7asi=easy||0|0,easy||0|0,medium-hard||0|0,medium||0|0;csat:2ae09ktdnj=medium-hard|UPSC CSE Prelims|2026|0,medium-hard|UPSC CSE Prelims|2026|0,medium|UPSC CSE Prelims|2026|0,medium-hard|UPSC CSE Prelims|2026|0,medium|UPSC CSE Prelims|2026|0",
      "csat.language": "csat:qlng8ou2w2=hard|MPSC State Services Prelims|2018|0,medium|MPSC State Services Prelims|2018|0;csat:bsrherca4d=medium|MPSC State Services Prelims|2021|0;csat:o30nulg4u9=medium|MPSC State Services Prelims|2017|0,hard|MPSC State Services Prelims|2017|2,medium|MPSC State Services Prelims|2017|0,hard|MPSC State Services Prelims|2017|0,hard|MPSC State Services Prelims|2017|2;csat:nfdv6huafv=medium|MPSC State Services Prelims|2018|0,medium|MPSC State Services Prelims|2018|0,hard|MPSC State Services Prelims|2018|2,medium|MPSC State Services Prelims|2018|0,medium|MPSC State Services Prelims|2018|0;csat:r49g3n7hv8=medium|MPSC State Services Prelims|2019|0,medium|MPSC State Services Prelims|2019|0,medium|MPSC State Services Prelims|2019|0,medium|MPSC State Services Prelims|2019|0,hard|MPSC State Services Prelims|2019|0;csat:6iw5loylk9=medium|MPSC State Services Prelims|2020|0,hard|MPSC State Services Prelims|2020|0,medium|MPSC State Services Prelims|2020|0,medium|MPSC State Services Prelims|2020|0,medium|MPSC State Services Prelims|2020|0;csat:290vlewml1=medium|MPSC State Services Prelims|2020|0,medium|MPSC State Services Prelims|2020|0,medium|MPSC State Services Prelims|2020|0,hard|MPSC State Services Prelims|2020|0,hard|MPSC State Services Prelims|2020|0;csat:q2acx1cx9u=hard|MPSC State Services Prelims|2021|0,medium|MPSC State Services Prelims|2021|0,hard|MPSC State Services Prelims|2021|0,medium|MPSC State Services Prelims|2021|0,medium|MPSC State Services Prelims|2021|0;csat:1u08l7nbx7=medium|MPSC State Services Prelims|2023|0,medium|MPSC State Services Prelims|2023|0,hard|MPSC State Services Prelims|2023|0,medium|MPSC State Services Prelims|2023|0,medium|MPSC State Services Prelims|2023|0;csat:pqq26ruitp=medium|MPSC State Services Prelims|2024|0,medium|MPSC State Services Prelims|2024|0,medium|MPSC State Services Prelims|2024|0,medium|MPSC State Services Prelims|2024|0,hard|MPSC State Services Prelims|2024|0",
      "csat.mental-ability": "csat:42a80ywbok=medium-hard|UPSC CSE Prelims|2017|2,medium-hard|UPSC CSE Prelims|2017|0,medium|UPSC CSE Prelims|2017|0;csat:nev6e0n87g=medium-hard|UPSC CSE Prelims|2018|0,medium-hard|UPSC CSE Prelims|2018|0,medium|UPSC CSE Prelims|2018|0",
      "csat.reasoning": "csat:2n5vtotkev=medium|UPSC CSE Prelims|2019|0,medium-hard|UPSC CSE Prelims|2019|0,medium-hard|UPSC CSE Prelims|2019|0"
    },
    "linkIds": {
      "file": "links/mpsc-pre.da6016f03b4b.json",
      "count": 2452,
      "bytes": 31941,
      "sha256": "da6016f03b4bef85f09da5dc2225f01137795d8f15d2f099795731d6da74bd40"
    },
    "pyq": {
      "papers": [
        {
          "exam": "MPSC State Services Prelims",
          "year": 2017,
          "paper": "CSAT Paper II",
          "n": 77,
          "leftOut": 3,
          "hm": 3
        },
        {
          "exam": "MPSC State Services Prelims",
          "year": 2017,
          "paper": "GS Paper I",
          "n": 100
        },
        {
          "exam": "MPSC State Services Prelims",
          "year": 2018,
          "paper": "CSAT Paper II",
          "n": 79,
          "leftOut": 1,
          "hm": 3
        },
        {
          "exam": "MPSC State Services Prelims",
          "year": 2018,
          "paper": "GS Paper I",
          "n": 100
        },
        {
          "exam": "MPSC State Services Prelims",
          "year": 2019,
          "paper": "CSAT Paper II",
          "n": 76,
          "dropped": 3,
          "leftOut": 1,
          "hm": 1
        },
        {
          "exam": "MPSC State Services Prelims",
          "year": 2019,
          "paper": "GS Paper I",
          "n": 96,
          "dropped": 3,
          "leftOut": 1,
          "hm": 1
        },
        {
          "exam": "MPSC State Services Prelims",
          "year": 2020,
          "paper": "CSAT Paper II",
          "n": 79,
          "dropped": 1,
          "hm": 3
        },
        {
          "exam": "MPSC State Services Prelims",
          "year": 2020,
          "paper": "GS Paper I",
          "n": 97,
          "dropped": 3
        },
        {
          "exam": "MPSC State Services Prelims",
          "year": 2021,
          "paper": "CSAT Paper II",
          "n": 78,
          "dropped": 1,
          "leftOut": 1,
          "hm": 2
        },
        {
          "exam": "MPSC State Services Prelims",
          "year": 2021,
          "paper": "GS Paper I",
          "n": 93,
          "dropped": 7,
          "hm": 2
        },
        {
          "exam": "MPSC State Services Prelims",
          "year": 2022,
          "paper": "CSAT Paper II",
          "n": 79,
          "dropped": 1,
          "hm": 1
        },
        {
          "exam": "MPSC State Services Prelims",
          "year": 2022,
          "paper": "GS Paper I",
          "n": 97,
          "dropped": 3,
          "hm": 1
        },
        {
          "exam": "MPSC State Services Prelims",
          "year": 2023,
          "paper": "CSAT Paper II",
          "n": 79,
          "dropped": 1
        },
        {
          "exam": "MPSC State Services Prelims",
          "year": 2023,
          "paper": "GS Paper I",
          "n": 98,
          "dropped": 2,
          "hm": 1
        },
        {
          "exam": "MPSC State Services Prelims",
          "year": 2024,
          "paper": "CSAT Paper II",
          "n": 80,
          "hm": 3
        },
        {
          "exam": "MPSC State Services Prelims",
          "year": 2024,
          "paper": "GS Paper I",
          "n": 100,
          "hm": 1
        },
        {
          "exam": "MPSC State Services Prelims",
          "year": 2025,
          "paper": "CSAT Paper II",
          "n": 79,
          "leftOut": 1,
          "hm": 1
        },
        {
          "exam": "MPSC State Services Prelims",
          "year": 2025,
          "paper": "GS Paper I",
          "n": 98,
          "dropped": 2
        },
        {
          "exam": "MPSC State Services Prelims",
          "year": 2026,
          "paper": "CSAT Paper II",
          "n": 80,
          "hm": 2
        },
        {
          "exam": "MPSC State Services Prelims",
          "year": 2026,
          "paper": "GS Paper I",
          "n": 94,
          "dropped": 6,
          "hm": 2
        },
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
        "ca.economy": 8,
        "ca.international": 41,
        "ca.maharashtra": 11,
        "ca.national": 64,
        "ca.science-environment": 10,
        "csat.comprehension": 740,
        "csat.data-interpretation": 64,
        "csat.decision-making": 47,
        "csat.interpersonal": 11,
        "csat.language": 84,
        "csat.mental-ability": 157,
        "csat.numeracy": 394,
        "csat.reasoning": 168,
        "gs.economy": 407,
        "gs.environment": 218,
        "gs.geography": 290,
        "gs.history": 295,
        "gs.polity": 315,
        "gs.science": 338,
        "mh-gs.geography": 25,
        "mh-gs.history": 37,
        "mh-gs.polity": 5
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
