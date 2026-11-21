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
      "coverageNote": {
        "en": "Practice so far uses questions shared with UPSC Prelims: modern Indian history and polity for Paper I, and CSAT for Paper II. Maharashtra-specific topics, current affairs and Marathi and English comprehension aren't covered yet."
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
        "enabled": true,
        "name": {
          "en": "Previous year papers",
          "mr": "मागील वर्षांच्या प्रश्नपत्रिका"
        },
        "exam": "MPSC State Services Prelims",
        "years": [
          2017,
          2018,
          2019,
          2020,
          2021,
          2022,
          2023,
          2024,
          2025,
          2026
        ],
        "reserveRecentYears": 3,
        "reserveNote": "Owner 2026-11-21: the newest 3 years of MPSC's own papers (counted from MPSC's newest year, here 2024-2026) are served only as full timed papers, never in daily practice.",
        "itemLabel": {
          "en": "MPSC Prelims {year}, {paper}, Q{n}",
          "mr": "राज्य सेवा पूर्व परीक्षा {year}, {paper}, प्रश्न {n}"
        },
        "optionLabels": "numeric",
        "optionLabelsNote": "MPSC booklets number the options (1)-(4); statements inside stems keep the paper's (a), (b) labels.",
        "showAsSet": true,
        "selection": {
          "match": "origin pyq, packs.mpsc-pre, provenance.pyq.exam = 'MPSC State Services Prelims'; a paper = provenance.pyq.year + provenance.pyq.paper; order = provenance.pyq.question_number",
          "served": "review.status approved (flagged items: cancelled by MPSC, multi-answer, or figure-dependent, are never served)",
          "keyDisputed": "provenance.pyq.key_disputed true: the stored key (MPSC's official key, or our solved key where MPSC published none) is disputed or ambiguous. Full timed papers score by it (as the real exam was scored) and the review shows provenance.pyq.key_dispute (\"MPSC's final key: option N. Many solvers argue option M because ...\"); topic and daily practice exclude the item",
          "outdated": "provenance.validUntil set (= the exam date): the answer may have changed since the exam (a factCheck note in notes); kept in its year's full paper, excluded from daily practice",
          "languages": "content.en always; content.mr is the official Marathi question text (tr.status draft until reviewed); Paper II Marathi- and English-comprehension items exist in one language only (Marathi-only items hold the Marathi text in content.en, notes say so)"
        },
        "timing": {
          "gs1": {
            "minutes": 120,
            "questions": 100
          },
          "csat": {
            "minutes": 120,
            "questions": 80
          }
        },
        "markingSchemes": {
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
          }
        },
        "marking": {
          "gs1": "mpsc-gs1",
          "csat": "mpsc-csat",
          "negative": "Each paper is scored with the rule printed in its own booklet (instruction 7): 2021-2026 papers deduct one quarter of the question's marks per wrong answer (pack marking mpsc-gs1 +2/-0.5, mpsc-csat +2.5/-0.625; also mpsc-scheme-2025-12 §6.2.1); 2017-2020 papers deduct one third (markingSchemes mpsc-gs1-third +2/-2/3, mpsc-csat-third +2.5/-5/6). Blank = 0; more than one answer = wrong.",
          "decisionMaking": "Paper II decision-making questions (the last 5 of each paper from 2017) carry no negative marking, and MPSC's key grades every option (e.g. 2.5 / 1.5 / 1 / 0 marks); the stored key is the full-marks option and the per-option marks are in the item's notes (scheme §6.2.2).",
          "cancelled": "MPSC cancels some questions in the final key; they are not served and a full paper is scored out of the remaining questions."
        },
        "papers": [
          {
            "id": "2017-gs1",
            "year": 2017,
            "section": "gs1",
            "paper": "GS Paper I",
            "label": {
              "en": "MPSC Prelims 2017, GS Paper I"
            },
            "examName": "State Services Preliminary Examination 2017",
            "examDate": "2017-04-02",
            "questions": 100,
            "minutes": 120,
            "maxMarks": 200,
            "marking": "mpsc-gs1-third",
            "banks": [
              "gs",
              "mh-gs",
              "ca"
            ],
            "file": "mpsc-pyq-2017.jsonl",
            "keySource": "solved, not official (no MPSC final key online)",
            "cancelled": [],
            "notServed": [
              20,
              30
            ],
            "servable": 98,
            "keyDisputed": [
              32,
              34,
              42,
              72,
              73,
              86
            ],
            "solvedNotOfficial": 100,
            "source": {
              "url": "https://mpsc.gov.in/prev_que_papers/9",
              "listTitle": "State Services Preliminary Examination 2017",
              "published": "05-04-2017"
            }
          },
          {
            "id": "2017-csat",
            "year": 2017,
            "section": "csat",
            "paper": "CSAT Paper II",
            "label": {
              "en": "MPSC Prelims 2017, CSAT Paper II"
            },
            "examName": "State Services Preliminary Examination 2017",
            "examDate": "2017-04-02",
            "questions": 80,
            "minutes": 120,
            "maxMarks": 200,
            "marking": "mpsc-csat-third",
            "banks": [
              "csat"
            ],
            "file": "mpsc-pyq-2017.jsonl",
            "keySource": "solved, not official (no MPSC final key online)",
            "cancelled": [],
            "notServed": [
              51,
              52,
              54,
              55,
              56,
              64,
              68
            ],
            "servable": 73,
            "keyDisputed": [
              6,
              10,
              12,
              37,
              42,
              45,
              48,
              72
            ],
            "solvedNotOfficial": 80,
            "source": {
              "url": "https://mpsc.gov.in/prev_que_papers/9",
              "listTitle": "State Services Preliminary Examination 2017",
              "published": "05-04-2017"
            }
          },
          {
            "id": "2018-gs1",
            "year": 2018,
            "section": "gs1",
            "paper": "GS Paper I",
            "label": {
              "en": "MPSC Prelims 2018, GS Paper I"
            },
            "examName": "State Services Preliminary Examination 2018",
            "examDate": "2018-04-08",
            "questions": 100,
            "minutes": 120,
            "maxMarks": 200,
            "marking": "mpsc-gs1-third",
            "banks": [
              "gs",
              "mh-gs",
              "ca"
            ],
            "file": "mpsc-pyq-2018.jsonl",
            "keySource": "solved, not official (no MPSC final key online)",
            "cancelled": [],
            "notServed": [
              4
            ],
            "servable": 99,
            "keyDisputed": [
              9,
              13,
              23,
              32,
              43,
              60,
              89
            ],
            "solvedNotOfficial": 100,
            "source": {
              "url": "https://mpsc.gov.in/prev_que_papers/9",
              "listTitle": "State Services Preliminary Examination 2018",
              "published": "11-04-2018"
            }
          },
          {
            "id": "2018-csat",
            "year": 2018,
            "section": "csat",
            "paper": "CSAT Paper II",
            "label": {
              "en": "MPSC Prelims 2018, CSAT Paper II"
            },
            "examName": "State Services Preliminary Examination 2018",
            "examDate": "2018-04-08",
            "questions": 80,
            "minutes": 120,
            "maxMarks": 200,
            "marking": "mpsc-csat-third",
            "banks": [
              "csat"
            ],
            "file": "mpsc-pyq-2018.jsonl",
            "keySource": "solved, not official (no MPSC final key online)",
            "cancelled": [],
            "notServed": [
              15,
              72,
              73
            ],
            "servable": 77,
            "keyDisputed": [
              4,
              43,
              52,
              76,
              79,
              80
            ],
            "solvedNotOfficial": 80,
            "source": {
              "url": "https://mpsc.gov.in/prev_que_papers/9",
              "listTitle": "State Services Preliminary Examination 2018",
              "published": "11-04-2018"
            }
          },
          {
            "id": "2019-gs1",
            "year": 2019,
            "section": "gs1",
            "paper": "GS Paper I",
            "label": {
              "en": "MPSC Prelims 2019, GS Paper I"
            },
            "examName": "State Services Preliminary Examination 2019",
            "examDate": "2019-02-17",
            "questions": 100,
            "minutes": 120,
            "maxMarks": 200,
            "marking": "mpsc-gs1-third",
            "banks": [
              "gs",
              "mh-gs",
              "ca"
            ],
            "file": "mpsc-pyq-2019.jsonl",
            "keySource": "MPSC final answer key, Paper 1 (published 02-05-2019), https://www.mpsc.gov.in/Site/Upload/Pdf/State%20Service%20(P)%202019%20%20Paper-1%20Final%20Key.pdf (MPSC file; read from its Internet Archive copy)",
            "cancelled": [
              76,
              87,
              93
            ],
            "notServed": [
              70,
              71,
              76,
              80,
              87,
              93
            ],
            "servable": 94,
            "keyDisputed": [],
            "solvedNotOfficial": 0,
            "source": {
              "url": "https://mpsc.gov.in/prev_que_papers/9",
              "listTitle": "State Services Preliminary Examination 2019",
              "published": "18-02-2019"
            }
          },
          {
            "id": "2019-csat",
            "year": 2019,
            "section": "csat",
            "paper": "CSAT Paper II",
            "label": {
              "en": "MPSC Prelims 2019, CSAT Paper II"
            },
            "examName": "State Services Preliminary Examination 2019",
            "examDate": "2019-02-17",
            "questions": 80,
            "minutes": 120,
            "maxMarks": 200,
            "marking": "mpsc-csat-third",
            "banks": [
              "csat"
            ],
            "file": "mpsc-pyq-2019.jsonl",
            "keySource": "MPSC final answer key, Paper 2 (published 02-05-2019), https://www.mpsc.gov.in/Site/Upload/Pdf/State%20Service%20(P)%202019%20%20Paper-2%20Final%20Key.pdf (MPSC file; read from its Internet Archive copy)",
            "cancelled": [
              12,
              71,
              72
            ],
            "notServed": [
              12,
              54,
              55,
              64,
              68,
              71,
              72
            ],
            "servable": 73,
            "keyDisputed": [
              3
            ],
            "solvedNotOfficial": 0,
            "source": {
              "url": "https://mpsc.gov.in/prev_que_papers/9",
              "listTitle": "State Services Preliminary Examination 2019",
              "published": "18-02-2019"
            }
          },
          {
            "id": "2020-gs1",
            "year": 2020,
            "section": "gs1",
            "paper": "GS Paper I",
            "label": {
              "en": "MPSC Prelims 2020, GS Paper I"
            },
            "examName": "State Services Preliminary Examination 2020",
            "examDate": "2021-03-21",
            "questions": 100,
            "minutes": 120,
            "maxMarks": 200,
            "marking": "mpsc-gs1-third",
            "banks": [
              "gs",
              "mh-gs",
              "ca"
            ],
            "file": "mpsc-pyq-2020.jsonl",
            "keySource": "MPSC final answer key, Paper 1 (published 14-07-2021), https://mpsc.gov.in/answer_keys_of_examinations/45",
            "cancelled": [
              21,
              33,
              36
            ],
            "notServed": [
              21,
              33,
              36
            ],
            "servable": 97,
            "keyDisputed": [
              98
            ],
            "solvedNotOfficial": 0,
            "source": {
              "url": "https://mpsc.gov.in/prev_que_papers/9",
              "listTitle": "State Services Preliminary Examination 2020",
              "published": "24-03-2021"
            }
          },
          {
            "id": "2020-csat",
            "year": 2020,
            "section": "csat",
            "paper": "CSAT Paper II",
            "label": {
              "en": "MPSC Prelims 2020, CSAT Paper II"
            },
            "examName": "State Services Preliminary Examination 2020",
            "examDate": "2021-03-21",
            "questions": 80,
            "minutes": 120,
            "maxMarks": 200,
            "marking": "mpsc-csat-third",
            "banks": [
              "csat"
            ],
            "file": "mpsc-pyq-2020.jsonl",
            "keySource": "MPSC final answer key, Paper 2 (published 14-07-2021), https://mpsc.gov.in/answer_keys_of_examinations/45",
            "cancelled": [
              66
            ],
            "notServed": [
              52,
              60,
              66,
              75
            ],
            "servable": 76,
            "keyDisputed": [
              36,
              39
            ],
            "solvedNotOfficial": 0,
            "source": {
              "url": "https://mpsc.gov.in/prev_que_papers/9",
              "listTitle": "State Services Preliminary Examination 2020",
              "published": "24-03-2021"
            }
          },
          {
            "id": "2021-gs1",
            "year": 2021,
            "section": "gs1",
            "paper": "GS Paper I",
            "label": {
              "en": "MPSC Prelims 2021, GS Paper I"
            },
            "examName": "State Services Preliminary Examination 2021",
            "examDate": "2022-01-23",
            "questions": 100,
            "minutes": 120,
            "maxMarks": 200,
            "marking": "mpsc-gs1",
            "banks": [
              "gs",
              "mh-gs",
              "ca"
            ],
            "file": "mpsc-pyq-2021.jsonl",
            "keySource": "MPSC final answer key, Paper 1 (published 23-03-2022), https://mpsc.gov.in/answer_keys_of_examinations/45",
            "cancelled": [
              2,
              3,
              9,
              37,
              44,
              54,
              61
            ],
            "notServed": [
              2,
              3,
              9,
              37,
              44,
              54,
              61
            ],
            "servable": 93,
            "keyDisputed": [
              24
            ],
            "solvedNotOfficial": 0,
            "source": {
              "url": "https://mpsc.gov.in/prev_que_papers/9",
              "listTitle": "State Services Preliminary Examination 2021",
              "published": "25-01-2022"
            }
          },
          {
            "id": "2021-csat",
            "year": 2021,
            "section": "csat",
            "paper": "CSAT Paper II",
            "label": {
              "en": "MPSC Prelims 2021, CSAT Paper II"
            },
            "examName": "State Services Preliminary Examination 2021",
            "examDate": "2022-01-23",
            "questions": 80,
            "minutes": 120,
            "maxMarks": 200,
            "marking": "mpsc-csat",
            "banks": [
              "csat"
            ],
            "file": "mpsc-pyq-2021.jsonl",
            "keySource": "MPSC final answer key, Paper 2 (published 23-03-2022), https://mpsc.gov.in/answer_keys_of_examinations/45",
            "cancelled": [
              64
            ],
            "notServed": [
              57,
              64,
              66
            ],
            "servable": 77,
            "keyDisputed": [],
            "solvedNotOfficial": 0,
            "source": {
              "url": "https://mpsc.gov.in/prev_que_papers/9",
              "listTitle": "State Services Preliminary Examination 2021",
              "published": "25-01-2022"
            }
          },
          {
            "id": "2022-gs1",
            "year": 2022,
            "section": "gs1",
            "paper": "GS Paper I",
            "label": {
              "en": "MPSC Prelims 2022, GS Paper I"
            },
            "examName": "State Services Preliminary Examination 2022",
            "examDate": "2022-08-21",
            "questions": 100,
            "minutes": 120,
            "maxMarks": 200,
            "marking": "mpsc-gs1",
            "banks": [
              "gs",
              "mh-gs",
              "ca"
            ],
            "file": "mpsc-pyq-2022.jsonl",
            "keySource": "MPSC final answer key, Paper 1 (published 02-11-2022), https://mpsc.gov.in/answer_keys_of_examinations/45",
            "cancelled": [
              42,
              95,
              96
            ],
            "notServed": [
              42,
              95,
              96
            ],
            "servable": 97,
            "keyDisputed": [
              36,
              48,
              49
            ],
            "solvedNotOfficial": 0,
            "source": {
              "url": "https://mpsc.gov.in/prev_que_papers/9",
              "listTitle": "State Services Preliminary Examination 2022",
              "published": "23-08-2022"
            }
          },
          {
            "id": "2022-csat",
            "year": 2022,
            "section": "csat",
            "paper": "CSAT Paper II",
            "label": {
              "en": "MPSC Prelims 2022, CSAT Paper II"
            },
            "examName": "State Services Preliminary Examination 2022",
            "examDate": "2022-08-21",
            "questions": 80,
            "minutes": 120,
            "maxMarks": 200,
            "marking": "mpsc-csat",
            "banks": [
              "csat"
            ],
            "file": "mpsc-pyq-2022.jsonl",
            "keySource": "MPSC final answer key, Paper 2 (published 02-11-2022), https://mpsc.gov.in/answer_keys_of_examinations/45",
            "cancelled": [
              67
            ],
            "notServed": [
              56,
              67,
              74
            ],
            "servable": 77,
            "keyDisputed": [
              21,
              64
            ],
            "solvedNotOfficial": 0,
            "source": {
              "url": "https://mpsc.gov.in/prev_que_papers/9",
              "listTitle": "State Services Preliminary Examination 2022",
              "published": "23-08-2022"
            }
          },
          {
            "id": "2023-gs1",
            "year": 2023,
            "section": "gs1",
            "paper": "GS Paper I",
            "label": {
              "en": "MPSC Prelims 2023, GS Paper I"
            },
            "examName": "Maharashtra Gazetted Civil Services Combined Preliminary Examination 2023",
            "examDate": "2023-06-04",
            "questions": 100,
            "minutes": 120,
            "maxMarks": 200,
            "marking": "mpsc-gs1",
            "banks": [
              "gs",
              "mh-gs",
              "ca"
            ],
            "file": "mpsc-pyq-2023.jsonl",
            "keySource": "MPSC final answer key, Paper 1 (published 18-07-2023), https://mpsc.gov.in/answer_keys_of_examinations/45",
            "cancelled": [
              38,
              75
            ],
            "notServed": [
              21,
              38,
              75
            ],
            "servable": 97,
            "keyDisputed": [
              17
            ],
            "solvedNotOfficial": 0,
            "source": {
              "url": "https://mpsc.gov.in/prev_que_papers/9",
              "listTitle": "Maharashtra Gazetted Civil Services Combined Preliminary Examination 2023",
              "published": "05-06-2023"
            }
          },
          {
            "id": "2023-csat",
            "year": 2023,
            "section": "csat",
            "paper": "CSAT Paper II",
            "label": {
              "en": "MPSC Prelims 2023, CSAT Paper II"
            },
            "examName": "Maharashtra Gazetted Civil Services Combined Preliminary Examination 2023",
            "examDate": "2023-06-04",
            "questions": 80,
            "minutes": 120,
            "maxMarks": 200,
            "marking": "mpsc-csat",
            "banks": [
              "csat"
            ],
            "file": "mpsc-pyq-2023.jsonl",
            "keySource": "MPSC final answer key, Paper 2 (published 18-07-2023), https://mpsc.gov.in/answer_keys_of_examinations/45",
            "cancelled": [
              56
            ],
            "notServed": [
              46,
              48,
              49,
              50,
              51,
              52,
              56,
              57,
              61,
              67,
              71
            ],
            "servable": 69,
            "keyDisputed": [
              42,
              45,
              58
            ],
            "solvedNotOfficial": 0,
            "source": {
              "url": "https://mpsc.gov.in/prev_que_papers/9",
              "listTitle": "Maharashtra Gazetted Civil Services Combined Preliminary Examination 2023",
              "published": "05-06-2023"
            }
          },
          {
            "id": "2024-gs1",
            "year": 2024,
            "section": "gs1",
            "paper": "GS Paper I",
            "label": {
              "en": "MPSC Prelims 2024, GS Paper I"
            },
            "examName": "Maharashtra Gazetted Civil Services Combined Preliminary Examination 2024",
            "examDate": "2024-12-01",
            "questions": 100,
            "minutes": 120,
            "maxMarks": 200,
            "marking": "mpsc-gs1",
            "banks": [
              "gs",
              "mh-gs",
              "ca"
            ],
            "file": "mpsc-pyq-2024.jsonl",
            "keySource": "MPSC final answer key, Paper 1 (published 27-01-2025), https://mpsc.gov.in/answer_keys_of_examinations/45",
            "cancelled": [],
            "notServed": [],
            "servable": 100,
            "keyDisputed": [
              86
            ],
            "solvedNotOfficial": 0,
            "source": {
              "url": "https://mpsc.gov.in/prev_que_papers/9",
              "listTitle": "Maharashtra Gazetted Civil Services Combined Preliminary Examination 2024",
              "published": "02-12-2024"
            }
          },
          {
            "id": "2024-csat",
            "year": 2024,
            "section": "csat",
            "paper": "CSAT Paper II",
            "label": {
              "en": "MPSC Prelims 2024, CSAT Paper II"
            },
            "examName": "Maharashtra Gazetted Civil Services Combined Preliminary Examination 2024",
            "examDate": "2024-12-01",
            "questions": 80,
            "minutes": 120,
            "maxMarks": 200,
            "marking": "mpsc-csat",
            "banks": [
              "csat"
            ],
            "file": "mpsc-pyq-2024.jsonl",
            "keySource": "MPSC final answer key, Paper 2 (published 27-01-2025), https://mpsc.gov.in/answer_keys_of_examinations/45",
            "cancelled": [],
            "notServed": [
              65,
              71
            ],
            "servable": 78,
            "keyDisputed": [],
            "solvedNotOfficial": 0,
            "source": {
              "url": "https://mpsc.gov.in/prev_que_papers/9",
              "listTitle": "Maharashtra Gazetted Civil Services Combined Preliminary Examination 2024",
              "published": "02-12-2024"
            }
          },
          {
            "id": "2025-gs1",
            "year": 2025,
            "section": "gs1",
            "paper": "GS Paper I",
            "label": {
              "en": "MPSC Prelims 2025, GS Paper I"
            },
            "examName": "Maharashtra Civil Services Gazetted Combined Preliminary Examination 2025",
            "examDate": "2025-11-09",
            "questions": 100,
            "minutes": 120,
            "maxMarks": 200,
            "marking": "mpsc-gs1",
            "banks": [
              "gs",
              "mh-gs",
              "ca"
            ],
            "file": "mpsc-pyq-2025.jsonl",
            "keySource": "MPSC final answer key, Paper 1 (published 02-01-2026), https://mpsc.gov.in/answer_keys_of_examinations/45",
            "cancelled": [
              48,
              87
            ],
            "notServed": [
              48,
              52,
              87
            ],
            "servable": 97,
            "keyDisputed": [
              36
            ],
            "solvedNotOfficial": 0,
            "source": {
              "url": "https://mpsc.gov.in/prev_que_papers/9",
              "listTitle": "Maharashtra Civil Services Gazetted Combined Preliminary Examination 2025",
              "published": "11-11-2025"
            }
          },
          {
            "id": "2025-csat",
            "year": 2025,
            "section": "csat",
            "paper": "CSAT Paper II",
            "label": {
              "en": "MPSC Prelims 2025, CSAT Paper II"
            },
            "examName": "Maharashtra Civil Services Gazetted Combined Preliminary Examination 2025",
            "examDate": "2025-11-09",
            "questions": 80,
            "minutes": 120,
            "maxMarks": 200,
            "marking": "mpsc-csat",
            "banks": [
              "csat"
            ],
            "file": "mpsc-pyq-2025.jsonl",
            "keySource": "MPSC final answer key, Paper 2 (published 02-01-2026), https://mpsc.gov.in/answer_keys_of_examinations/45",
            "cancelled": [],
            "notServed": [
              52,
              70
            ],
            "servable": 78,
            "keyDisputed": [
              53
            ],
            "solvedNotOfficial": 0,
            "source": {
              "url": "https://mpsc.gov.in/prev_que_papers/9",
              "listTitle": "Maharashtra Civil Services Gazetted Combined Preliminary Examination 2025",
              "published": "11-11-2025"
            }
          },
          {
            "id": "2026-gs1",
            "year": 2026,
            "section": "gs1",
            "paper": "GS Paper I",
            "label": {
              "en": "MPSC Prelims 2026, GS Paper I"
            },
            "examName": "Maharashtra Civil Services Gazetted Combined Preliminary Examination 2026",
            "examDate": "2026-05-31",
            "questions": 100,
            "minutes": 120,
            "maxMarks": 200,
            "marking": "mpsc-gs1",
            "banks": [
              "gs",
              "mh-gs",
              "ca"
            ],
            "file": "mpsc-pyq-2026.jsonl",
            "keySource": "MPSC final answer key, Paper 1 (published 17-06-2026), https://mpsc.gov.in/answer_keys_of_examinations/45",
            "cancelled": [
              14,
              22,
              25,
              50,
              51,
              70
            ],
            "notServed": [
              14,
              22,
              25,
              50,
              51,
              70
            ],
            "servable": 94,
            "keyDisputed": [],
            "solvedNotOfficial": 0,
            "source": {
              "url": "https://mpsc.gov.in/prev_que_papers/9",
              "listTitle": "Maharashtra Civil Services Gazetted Combined Preliminary Examination 2026",
              "published": "01-06-2026"
            }
          },
          {
            "id": "2026-csat",
            "year": 2026,
            "section": "csat",
            "paper": "CSAT Paper II",
            "label": {
              "en": "MPSC Prelims 2026, CSAT Paper II"
            },
            "examName": "Maharashtra Civil Services Gazetted Combined Preliminary Examination 2026",
            "examDate": "2026-05-31",
            "questions": 80,
            "minutes": 120,
            "maxMarks": 200,
            "marking": "mpsc-csat",
            "banks": [
              "csat"
            ],
            "file": "mpsc-pyq-2026.jsonl",
            "keySource": "MPSC final answer key, Paper 2 (published 17-06-2026), https://mpsc.gov.in/answer_keys_of_examinations/45",
            "cancelled": [],
            "notServed": [
              69
            ],
            "servable": 79,
            "keyDisputed": [
              58,
              70
            ],
            "solvedNotOfficial": 0,
            "source": {
              "url": "https://mpsc.gov.in/prev_que_papers/9",
              "listTitle": "Maharashtra Civil Services Gazetted Combined Preliminary Examination 2026",
              "published": "01-06-2026"
            }
          }
        ]
      }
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
    "version": "b8d758a3e3a0",
    "generator": "tools/build-content.js",
    "asOf": "2026-11-16",
    "banks": {
      "csat": {
        "idPrefix": "csat:",
        "ids": {
          "file": "csat/ids.fe394364dc35.json",
          "bytes": 774,
          "sha256": "fe394364dc356f9d098fe1e3ed0ea17b8b8677b3f0e89620a7a435b09d6e84db"
        }
      },
      "gs": {
        "idPrefix": "gs:",
        "ids": {
          "file": "gs/ids.75179e41a716.json",
          "bytes": 805,
          "sha256": "75179e41a716849f489e8abc086727dd33c67db99a811e6e5561731fd8a80115"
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
          "match-list": 2,
          "mcq-single": 3,
          "statement-count": 2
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
        "medium": {
          "mcq-single": 1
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
        "medium": {
          "statement-count": 1
        }
      },
      "gs.polity.dpsp-duties": {
        "easy": {
          "mcq-single": 3
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 2,
          "statement-count": 1
        },
        "medium-hard": {
          "mcq-single": 1,
          "statement-count": 1
        }
      },
      "gs.polity.fundamental-rights": {
        "easy": {
          "mcq-single": 1
        },
        "medium": {
          "match-list": 1,
          "mcq-single": 4,
          "statement-count": 4
        },
        "medium-hard": {
          "mcq-single": 6,
          "statement-count": 1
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
