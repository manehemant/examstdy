# Fact-check: MSCE scholarship PYQ 2017 (old format), PUP Class 5 and PSS Class 8

Done 2026-12-08 by xp-fact-checker, unattended on Dhruv's PC. Source: origin/msse-pyq-old-2017-fix 270d4d70. I read the content from the quality reviewer's worktree, which is at the same commit. Scope: content/msse-{en,intel,math,mr}/{pss,pup}-pyq-2017.jsonl, 403 records (382 questions and 21 set stimuli) across seven papers. PSS Paper 2 English medium is deliberately absent, and no record cites it.

Line-level evidence: `msse-pyq-old-2017-facts.jsonl` (this folder). Author fixes: `reports/content/feedback/msse-pyq-old-2017-facts.jsonl`.

## Provenance and attribution (all 403 records)

These checks are confirmed:

- **Final keys.** The seven MSCE PDFs (5MARATHI1/2, 5ENGLISH1/2, 8MARATHI1/2, 8ENGLISH1) are each headed महाराष्ट्र राज्य परीक्षा परिषद, पुणे, with the exam (पूर्व उच्च प्राथमिक इ. ५ वी or पूर्व माध्यमिक इ. ८ वी), २६ फेब्रुवारी २०१७, the paper (१: प्रथम भाषा व गणित; २: तृतीय भाषा व बुद्धिमत्ता चाचणी), अंतीम उत्तरसूची and the medium.
- **Labels.** Every record has origin `pyq`, year 2017 and asOf 2017-02-26, and its exam label matches its file. All 382 questions are `key_source: official`.
- **Booklets.** All seven booklet URLs exist on MSCE's bucket.
- **PUP key path.** MSCE files the PUP keys under its own `PSS_5th` folder. The stored URLs reproduce that path and resolve, so no change is needed.

## Factual items: 24 checked

| Result | Count | Items |
|---|---|---|
| OK (every claim confirmed) | 7 | msse-math:7d18fmhnz8, msse-math:wnbad61952, msse-intel:x41faum7f8, msse-intel:6jplszvxbv, msse-mr:gkfy1xjddi, msse-mr:3cg4xmm92y, msse-en:mjh32kf7kk |
| Content fix (wrong or disputed) | 3 | msse-mr:qzzpiqojo8, msse-mr:2t7cuc76rz, msse-mr:2wx7xd8zjm |
| Source to add or clause to trim (unsourced, no contrary evidence) | 14 | msse-mr:gfvrxjvlld, msse-mr:eiq7f9eu9x, msse-mr:8oec0ey1i0, msse-mr:94qm17j7ng, msse-mr:rw3i4ktxsz, msse-mr:5kwn30itxd, msse-en:jla4pgpvhj, msse-en:w1pz4uk1z8, msse-intel:9qifm5decb, msse-intel:65xvsc1z8j, msse-intel:utxjy8hxr3, msse-intel:xl59pox5ak, msse-intel:a5ea86smr2, msse-intel:dsyczf4p5s |
| Recommend key_disputed | 0 | |

All the remaining items are language, comprehension, reasoning or maths items with no outside factual claim. They are out of scope and were left to the solver and the quality reviewer.

## Findings

- **Wrong fact (major).** msse-mr:qzzpiqojo8 (PUP P2 EN Q2) states '1962 साली' as our fact. The CCRT publication *National Symbols: Peacock* says the peacock was declared the national bird in 1963. The 1962 is MSCE's passage (msse-mr:2t7cuc76rz); keep that as printed and add a note once the scan is checked. The key, राष्ट्रीय पक्षी, is correct.
- **Disputed meaning (major).** msse-mr:2wx7xd8zjm (PUP P1 MR Q12) says ‘झेंडू फुटणे’ means 'खूप दमणे, धाप लागणे', while the solver reads it as 'to be badly frightened'. No dictionary I could reach has the idiom. The key holds either way. Cite a dictionary or reword so we don't commit to one sense.
- **Already fixed.** The real weekday of 15 June 2011 (Wednesday, msse-math:7d18fmhnz8) is already noted in the explanation; confirmed.
- **Confirmed dates.** Martyrs' Day / हुतात्मा दिन (Goa DIP), Tilak 1 Aug (Goa DIP), Shastri 11 Jan (Haryana Raj Bhavan), Kisan Diwas 23 Dec (ICAR), Children's Day 14 Nov (Goa DIP + Maharashtra GAD), Teachers' Day 5 Sep (PIB), 15 Aug / 26 Jan (PIB), PVC (Rajya Sainik Board Delhi), bamboo uses (PIB), solstices (NWS), and the Sabarmati outfall (CWC).
- **Unsourced but not in doubt.** These are all standard facts with no contrary evidence. Where an official source was out of reach from this machine, I marked the claim unsourced rather than confirming it from Wikipedia:
  - in key-bearing items: ग्रामगीता, गीतरामायण, Phule's ब्राह्मणांचे कसब and अस्पृश्यांची कैफियत, the Marathi pen names, the Ashtapradhan posts, potato as a stem, the digestive organs, earthworm vs snake, and most river outfalls;
  - in distractor rationales: Nehru 27 May, क्रांती दिन 9 Aug, the Mothers' Day line, the sun's rising point, and lac. Here the simplest fix is to trim the clause.
- **Time-sensitive facts.** None in this batch, since all the facts are historical or calendar facts. No asOf or validUntil change is recommended.

## Limits of this run

- **No Bash.** The Bash tool was denied, so I could not create the worktree, commit or push. The three files were staged under %TEMP%\facts-2017\reports\ for a later commit. (The operator committed them on msse-pyq-old-2017-facts.)
- **Scans not rendered.** The booklet scans could not be rendered (no PDF rasteriser), so stem text such as the '1962' was not re-read against the page.
- **Sources out of reach.** From this machine, ncert.nic.in, sahitya-akademi.gov.in, pmindia.gov.in and cbc.gov.in failed TLS or returned 403, and sahitya.marathi.gov.in, krishi.icar.gov.in and knowindia.india.gov.in did not resolve. A re-run with working access to NCERT and the Sahitya Akademi should clear most of the 14 'source to add' items without any text change.
