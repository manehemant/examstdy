# Past-papers meta line in Marathi (backlog 0g): developer handover

**Date:** 2026-12-09
**Branch / worktree:** `scholar-pyq-mr-6`, `.claude/worktrees/pyqmr6`, base `origin/deploy-scholar-tables-5` 3631c03d (production d7b9212a plus a deploy report).
**Not committed.** As briefed. The file list is at the end.
**Static only.** No content, pack, manifest, registry, `bank.js` or `questions.js` change. No question IDs move. Saved progress, plans and mistakes need no migration.

## Bug
On msse-7, 2022, Paper 2, signed in in Marathi, the past-papers cell read "६९ प्रश्न (१ PSS, 5 left out by us: no correct option or a misprint ने रद्द केले)".

Cause: pyq.js wrote the line in English and the page matcher (core/i18n.js) translated it with the `pyq.dropped` pattern "{n} questions ({m} dropped by {body})". When a paper had both kinds, `{body}` swallowed "PSS, 5 left out by us: …". Because that text isn't a number, it stayed in English with an ASCII digit. Even on its own, the examiner showed as "PSS ने", in Latin script, and "रद्द केले"/"वगळला" didn't follow singular and plural.

## Fix
### `core/pyq.js`
- New `metaText(lang, n, dropped, ours, examiner)` builds the line in the page's language. It's exported as `PYQ.metaText` for the test.
- The card's `.pyq-meta` now uses it, so the DOM matcher no longer touches this line: Marathi text has no Latin for it to match.
- In English the output is character for character what it was. The test checks every variant.
- In Marathi:
  - Devanagari digits.
  - The examiner becomes the agent:
    - MSCE's exams (UPS, PSS, PSE, PUP) give "परीक्षा परिषदेने", the same name `msse.pub.*` already uses for MSCE;
    - UPSC and MPSC give "आयोगाने";
    - any other examiner gives "<name>ने".
  - A count of 1 takes the singular verb (रद्द केला / वगळला), otherwise the plural (रद्द केले / वगळले).
  - The parts are joined with "; ".
- If `I18N_STRINGS` is missing, an English fallback table is used.

### `core/strings.js`
- The two DOM patterns `pyq.leftOut` / `pyq.dropped` are replaced by `dom: false` entries that pyq.js reads: `pyq.meta`, `pyq.metaWhy`, `pyq.whySep`, `pyq.dropped1`, `pyq.dropped`, `pyq.leftOut1`, `pyq.leftOut`, `pyq.byMsce`, `pyq.byCommission`, `pyq.byName`.
- Each English and Marathi pair has the same `{x}` parts (i18n-test rule). The `en` of `pyq.byMsce` / `pyq.byCommission` is never shown; English always names the examiner.

### What the lines say now
| Case | English (unchanged) | Marathi |
|---|---|---|
| msse-7 2022 P2 (both) | 69 questions (1 dropped by PSS, 5 left out by us: no correct option or a misprint) | ६९ प्रश्न (१ प्रश्न परीक्षा परिषदेने रद्द केला; ५ प्रश्न आम्ही वगळले: एकही पर्याय बरोबर नाही किंवा छपाईतील चूक) |
| Board only, 1 / 2 | 25 questions (1 dropped by PSE) | २५ प्रश्न (१ प्रश्न परीक्षा परिषदेने रद्द केला) / (२ प्रश्न … रद्द केले) |
| Ours only, 1 / 2 | 47 questions (1 left out by us: …) | ४७ प्रश्न (१ प्रश्न आम्ही वगळला: …) / (२ प्रश्न आम्ही वगळले: …) |
| None | 69 questions | ६९ प्रश्न |
| MPSC both, 1 + 1 | 78 questions (1 dropped by MPSC, 1 left out by us: …) | ७८ प्रश्न (१ प्रश्न आयोगाने रद्द केला; १ प्रश्न आम्ही वगळला: …) |

Notes on the wording:
- "एकही पर्याय बरोबर नाही" (no option is correct) is the existing translation of "no correct option", kept as it was.
- The brief's example said "परीक्षा मंडळाने". I used "परीक्षा परिषदेने" because the app already calls MSCE "परीक्षा परिषद", and MSCE is the body that sets these papers. The English "dropped by PSS" is kept as it is. It names the exam rather than the board, but it isn't wrong.

### Versions (over production: strings v12, pyq v15, SHELL 135)
- `index.html`: `core/strings.js` v12 → v13, `core/pyq.js` v15 → v16. admin.html loads neither.
- `sw.js`: `SHELL_VERSION` 135 → 136.

## Tests
### Added: `tests/scholar-pyq-mr6-test.js`, 28 checks
- Node (`node tests/scholar-pyq-mr6-test.js node`):
  - the export check;
  - 20 exact variants in en and mr: none, board only, ours only, both, each with 1 and more than 1; MSCE, commission and unknown examiners;
  - for every flagged paper in the msse-4 (10), msse-7 (9) and mpsc-pre (22) manifests, with the examiner the pack config derives: the mr line has no Latin letters or ASCII digits, and the en line has the old shape.
- Browser, on its own route-server build (port `SCHOLAR_PYQ_MR6_PORT`, default 5916; it closes its own server; BASE_URL isn't used), msse-7, Marathi page and medium, at 360x640:
  - the 2022 PSS Paper 2 line equals the target text exactly and is visible;
  - none of the 12 meta lines has Latin letters or ASCII digits;
  - no sideways scroll;
  - no console or page errors.

### Results (worktree files; each suite closed its own server)
| Suite | Result |
|---|---|
| scholar-pyq-mr6 (new) | **28 / 0** |
| scholar-tables5 | 55 / 0 |
| scholarship-only | 523 / 0 |
| phase4c-unit | 276 / 0 |
| practice-marathi | 151 / 0 |
| i18n | 63 / 0 |
| `node tools/validate-content.js --all` | 14 banks, each 0 errors and 0 warnings |

`node --check` passes on core/pyq.js, core/strings.js and the new test.

## Not done / notes for the tester
- mpsc-pre / upsc-pre in Marathi now read "आयोगाने" for MPSC/UPSC. Before, the English "MPSC" was left in place. I checked this in Node only, not in the browser.
- The English "1 dropped by …" / "1 left out by us" was already number-neutral, and it's unchanged.
- Focus areas:
  - msse-7 and msse-4 in Marathi at 360 and desktop: every past-papers meta line;
  - a live language switch mr ↔ en on the exam page. The line is now built at render time, so it relies on the exam page redrawing on a switch, which the tables-5 report says it does. I didn't test that here;
  - the SHELL 135 → 136 upgrade banner.

## Uncommitted files (for the operator to commit on `scholar-pyq-mr-6`)
- `core/pyq.js`
- `core/strings.js`
- `index.html`
- `sw.js`
- `tests/scholar-pyq-mr6-test.js` (new)
- `reports/dev/2026-12-09-scholar-pyq-mr-6.md` (this file, new)

I started no server by hand, and every test server was closed by its own script. The i18n suite refreshed its screenshots in `tests/screenshots/`, which is gitignored. No probes or scratch files were written.
