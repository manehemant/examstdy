# Tester report: pyq-release (UPSC + MPSC previous year papers)

- Commits tested: 9d56ad2 (merge with production 4b2634d; diff vs origin/production), then a6726ab (disputed-key review sentence follows the key source)
- Worktree: /Users/anuppatil/Projects/SATPrep-test-pyq (detached at a6726ab)
- Date: 2026-11-22

## Verdict

**FAIL for a6726ab (and 9d56ad2): one false-claim copy bug (B1).** Everything else passes: every suite, the data checks, both timed papers in real Chrome, gating, preview mode and the SW update. The fix is small (the dropped-count wording, plus the MPSC note). After it, a re-run of pyq-test plus the MPSC card check is enough.

## Bugs

### B1 (medium, false claim): the card says "dropped by the examiner" for questions we held back
On the MPSC card, the "N questions (k dropped by the examiner)" line and the paper's dropped count are worked out as `count - shipped`. That count also includes 8 MPSC items with review status `flagged` ("not served: no correct option / misprinted / underdetermined"). These are our own decisions, not MPSC's:
- 2017 CSAT Paper II: card says "77 questions (3 dropped by the examiner)". MPSC dropped none (there is no MPSC final key for 2017). Q55, Q64 and Q68 are flagged by us.
- 2018 CSAT: "(1 dropped)". Q15 is ours.
- 2025 CSAT: "(1 dropped)". Q52 is ours.
- 2019 CSAT: "(4 dropped)". MPSC dropped 3, and Q68 is ours.
- 2019 GS Paper I: "(4 dropped)". MPSC dropped 3, and Q70 is ours.
- 2021 CSAT: "(2 dropped)". MPSC dropped 1, and Q57 is ours.

The MPSC note "Questions MPSC cancelled in its final key are left out, so a paper may have fewer than its full count" is also incomplete for these papers. UPSC is not affected: there are no flagged UPSC items, and the UPSC counts match the questions UPSC dropped.
Evidence: tests/screenshots/pyqrel-mpsc-card-1280.png; the "MPSC metas" line in the browser log; content/csat/mpsc-pyq-2017.jsonl review.status "flagged".
Expected: count only `provenance.pyq.dropped` items as "dropped by the examiner", and word ours separately (e.g. "1 left out: no correct option"). Or serve them scored by the key, as is done for key_disputed items.

### B2 (low): the MPSC intro overstates the keys
The MPSC intro says "keyed from MPSC's final answer keys", but 2017–2018 (360 questions) use our solved keys. The yearNotes beside 2017 and 2018 do say so, so this is minor. The UPSC intro has the same issue for 2016 ("keyed from UPSC's answer keys"; its 2016 yearNote says "our own solutions").

## Tested (results)

| Check | Result |
| --- | --- |
| node --check on every changed .js (9d56ad2 and a6726ab) | PASS |
| a6726ab diff touches only core/pyq.js (markedBy), index.html pyq.js?v=4, sw.js SHELL_VERSION 96, tests/pyq-test.js | PASS |
| pyq-test (PYQ_PORT 5772) | 9d56ad2: 38/0. a6726ab: 39/0 |
| mock-test | 255/0 |
| platform-practice-test | 183/0 |
| exam-routing-test | 157/0 |
| phase4c-unit-test | 276/0 |
| csp-test | 49/0 |
| browser-test | 113/0 |
| golden check | 33/0 |
| no-easy-test | 37/0 |
| landing-g3-test | 50/0 |
| qtypes-e22-test | 63/0 |
| content-toolchain-test | 267/0 |
| pack-test | 85/1: only the known DIFFICULTIES failure (also on production) |
| validate-content --strict gs / csat / mh-gs / ca | 0 errors, 0 warnings each |
| r5-sw-update-test origin/production -> HEAD (raw, Render build, sw-unchanged control) | 6/0: update banner appears, new shell served after Reload |
| tests/pyq-release-check.js (new; committed content-dist, no fixture) | 13/0 |
| tests/pyq-release-browser.js (new; Render build of the tree, real Chrome) | a6726ab: 30/0 |

Run against the shipped content-dist, not the test fixture:
- Counts: UPSC pack has 1,970 past questions over 22 papers. The MPSC pack has 3,729 shown (1,759 MPSC over 20 papers, plus the 1,970 UPSC labelled "UPSC Prelims ..."). In total 4,065 approved items: 3,729 questions plus 336 set parents. Content files also hold 8 flagged and 43 retired items.
- Item checks: 4 distinct non-empty options, a valid key, an explanation, no undefined/NaN/[object Object]. No item is rated easy (levels are medium, medium-hard and hard). Every image figure is present and has alt text.
- No MPSC item is in the UPSC pack's served pool.
- Reserved (UPSC 536, MPSC pack 1,067), outdated (185 / 364) and disputed (9 / 55) items are never in practice.
- Every listed paper is in printed order, 120 minutes, and served + dropped = printed count.
- Marking matches the published rules: UPSC +2/−0.667 (GS) and +2.5/−0.833 (CSAT); MPSC 2017–2020 one-third, 2021–2026 one-quarter.
- All 47 MPSC decision-making questions have no negative marks or have graded marks. 2021 CSAT Q39: C and D both score +2.5.

In Chrome (1280x800, then 360x640 and 430x900):
- **Cards.** UPSC shows 11 years x 2 papers; MPSC shows 10 x 2. The topic year range offers only 2016–2023 (UPSC) and 2017–2023 (MPSC). The forbidden-wording scan is clean. No horizontal scroll.
- **UPSC 2017 GS Paper I, taken timed.**
  - Start: 100 questions in printed order, timer 2:00:00, options A–D, label "UPSC Prelims 2017, GS Paper I, Q1".
  - Answers: 3 right and 2 wrong, then submitted (double-click on the dialog's Submit).
  - Score: "4.67 of 200", "Marks lost −1.33". Both match the value worked out here.
  - Results page: time per question, a 6-row topic table, and 100 review items, each with an explanation.
  - Disputed notes on Q41 and Q86, each ending "Marked here by the official key."; 21 "As of" labels.
- **MPSC 2019 CSAT Paper II, taken timed.**
  - Start: 76 questions in printed order, options 1–4, "+2.5 correct, −0.833 wrong" (one-third), label "MPSC Prelims 2019, CSAT Paper II, Q1".
  - Figures: the Q54 and Q55 images load.
  - Answers: decision-making Q76 and Q77 earn their graded marks (1 and 1.5), not a negative.
  - Score: "5.83 of 190", "Marks lost −1.67". Both match the value worked out here.
  - Review: 76 items with explanations and one disputed note.
- **a6726ab disputed sentences.**
  - MPSC 2017 CSAT: every note reads "Our solved key: ... Marked here by our solved key."
  - UPSC 2026 GS Q82: "UPSC's provisional key: option (a) ... Marked here by UPSC's provisional key."
  - UPSC 2017: "Marked here by the official key."
  - A node render of all 64 disputed items: the wording matches the key source in every case.
- **Practice sets.** 76 UPSC and 30 MPSC questions came through topic sets (past only and mixed, with year filters including 2016–2016) and auto sets. None was reserved, "As of" or disputed, none fell outside the chosen years, and none was MPSC in UPSC.
- **Phone widths (360 and 430).** No horizontal scroll on the cards or on a figure question in a timed paper, and the image fits.
- **Errors.** No console errors, page errors or failed requests in the signed-in run.
- **Gating.** A visitor who isn't signed in at /upsc/ gets the sign-up screen: no past-papers card, and a paper can't start. Preview mode (examstdy.preview=1) shows the card and a timed paper starts.
- **SAT and other packs.** browser-test, golden and no-easy-test all pass. The no-easy floor exemption covers only `_pyq` items (core/mock.js loadPool).
- **Throttled load** (1.6 Mbps, 150 ms RTT, fresh profile): the workspace card appears in about 8.8 s for both UPSC and MPSC. Starting a paper then takes about 0.1 s, because all chunks are already loaded. pack.js is 73 KB (UPSC) and 111 KB (MPSC).

Screenshots are in /Users/anuppatil/Projects/SATPrep-test-pyq/tests/screenshots/, named pyqrel-*.png.

## Not tested
- Throttled load time on production: not measured, so the 8.8 s has no before/after comparison.
- Live production (Render) and real Supabase sign-in: the mock backend was used.
- Every year's full paper end to end: one UPSC GS paper and one MPSC CSAT paper were taken in full. The other papers were checked by planFor in node.
- Marathi text (content.mr is not shipped yet).
- The IST-midnight reset: it does not apply to this change.

---

## Delta check: a6726ab..c020d16 (B1/B2 fixes)

**Verdict for exact commit c020d16: PASS.** B1 and B2 are fixed. One low wording note below does not block the release.

- **Diff scope.** The diff touches only:
  - core/pyq.js: the sittings carry dropped/leftOut/examiner, and the card says "k dropped by MPSC/UPSC" and "k left out by us: ...".
  - tools/build-content.js: the manifest pyq papers get `dropped` (provenance.pyq.dropped) and `leftOut` (other non-shipping items).
  - The rebuilt pack.js and manifest.json for upsc-pre and mpsc-pre: only the pyq paper entries and the intro changed.
  - packs/*/pack.json: the intro, the MPSC note, and a reformat of description/tagline/exam (no text change).
  - registry.js: script hashes.
  - index.html pyq.js?v=5 and sw.js SHELL_VERSION 97.
  - My two tests, committed byte-for-byte as I wrote them.

  `node --check` passes on every changed .js file.
- **Suites:**

  | Suite | Result |
  | --- | --- |
  | pyq-test | 39/0 |
  | tests/pyq-release-check.js | 13/0 |
  | tests/pyq-release-browser.js | 30/0 |
  | mock-test | 255/0 |
  | golden check | 33/0 |

- **Chrome 1280, MPSC card.** Each count matches the content data:
  - 2017: CSAT "77 questions (3 left out by us: no correct option or a misprint)"; GS "100 questions"; yearNote "Keys are our own solutions".
  - 2019: GS "96 questions (3 dropped by MPSC, 1 left out by us: ...)"; CSAT "76 questions (3 dropped by MPSC, 1 left out by us: ...)".
  - 2021: GS "93 questions (7 dropped by MPSC)"; CSAT "78 questions (1 dropped by MPSC, 1 left out by us: ...)".
  - 2018 CSAT and 2025 CSAT: "1 left out by us".
- **Chrome 1280, UPSC card.** The counts say "dropped by UPSC" only: 2020 2, 2021 1, 2022 GS 1, 2022 CSAT 1, 2023 1, 2024 3, 2026 1.
- **Intros:**
  - UPSC: "keyed from UPSC's answer keys where published (2016 uses our own solutions; 2026, UPSC's provisional key)".
  - MPSC: "keyed from MPSC's final answer keys where published (2017 and 2018 use our own solutions)".
  - The MPSC note now mentions questions left out by us.
  - The forbidden-wording scan is clean, and there are no page errors or failed requests.
- **Screenshots:** tests/screenshots/pyqrel-c020-upsc-pre-card-1280.png and pyqrel-c020-mpsc-pre-card-1280.png.

### Note (low, not blocking)
"left out by us: no correct option or a misprint" is not exact for every item:
- 2021 CSAT Q57 was flagged as underdetermined (more than one order fits the conditions). Strictly, that is more than one correct option, not none.
- 2017 CSAT Q68 was flagged because the Marathi version's answer is not offered, which is closer to a misprint.

A more general wording such as "no single correct answer or a misprint" would cover every case.
