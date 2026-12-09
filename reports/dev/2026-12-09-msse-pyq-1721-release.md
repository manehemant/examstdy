# Dev report: release of the 2017–2021 old-format MSCE papers (msse-pyq-1721), 2026-12-09

- **Tree:** `.claude/worktrees/pyq1721`, branch `msse-pyq-1721-release`. Base: origin/deploy-scholar-r16 (production 07cb8185 + deploy report) with the owner's approval e37ee908 merged (HEAD e41b2b3e). Nothing committed or pushed.
- **Scope:** ship the owner-approved 2017–2021 old-format papers: PUP Class 5 on msse-4, PSS Class 8 on msse-7. That means rebuilding content-dist and the packs, checking what practice serves, checking count copy, running the suites.
- **Time box:** 90 minutes. Everything briefed is done.

## Changes

| File(s) | What | Why |
|---|---|---|
| `content-dist/msse-{en,intel,math,mr}/` | 56 chunk and ID-index files replaced (new hashes), 266 figure images added | `node tools/build-content.js` (approved only), the normal build |
| `content-dist/q/` | 1,338 new question-link files; no existing link file changed | the same build (allow-list: not disputed, no optionMarks, single key, not in a set) |
| `packs/msse-4/manifest.json`, `packs/msse-7/manifest.json`, `packs/msse-4/pack.js`, `packs/msse-7/pack.js`, `packs/registry.js` | manifests and the pack.js manifest blocks rebuilt; registry: only the two msse `pack.js?v=` hashes changed | the same build (it runs tools/build-packs.js) |
| `tests/msse-practice-test.js` | It now finds every `{pup,pss}-pyq-<year>.jsonl` file instead of using a fixed `YEARS = [2022..2026]` list. It also has a new check: the approved copy lists 2017–2026 (2020 for Class 5 only). The header comment now says 2017. | The fixed list left 2017–2021 live in the "before approval" copy, so 24 checks failed. That was a stale count in a test, not a product bug. |
| this report | | |

No change to `content/` (it includes no `_pyq-keys` or review log), to code, to `index.html`, to `sw.js` or to `styles.css`. Content files are content-addressed and cached on first use (sw.js), so no cache-buster bump is needed. pack.js gets new `?v=` values through registry.js.

## 1. The 2022–2026 content and the rest of the tree are unchanged
- `git diff --stat origin/production` at HEAD: 415 files, **19,601 insertions, 0 deletions**.
- `git diff --diff-filter=MDR --name-only origin/production` lists only the four `content/msse-*/ids.lock` files, which are append-only (insertions only).
- Every other path under `content/` is a new 2017–2021 file: pyq jsonl, `_pyq-keys`, images. Outside `content/` the diff holds only `ops/approvals/…` and `reports/…`.
- No 2022–2026 file under `content/` is touched, so those files are byte-identical to production.
- After the build, the working-tree changes are only `content-dist/` and `packs/` (listed above) and the one test.

## 2. Validation
- `node tools/validate-content.js msse-en msse-intel msse-math msse-mr`: **0 errors** in all four banks.
- Five `pyq-accept` warnings, none on a served item:
  - msse-intel: pruaz9g6bl (2018), zo6u4p27s8 (2021) and sgt2yjdm38 (2023) are **flagged**, so they don't ship.
  - msse-intel:72pcyavnwk (2022) and msse-en:k7wqddgubq (2023) are **key_disputed**: they ship in their full paper only and never reach practice.
  - All five warnings except zo6u4p27s8's were already on production; zo6u4p27s8 is new and flagged.
- The build validates all 14 banks itself, and it passed.

## 3. Build
- `node tools/build-content.js` ran, then `node tools/build-content.js --check` reports **up to date**.
- `node tools/build-packs.js --check`: every pack.js and registry.js is **up to date**.

| Pack | Questions | Paper sittings | Chunks + ID indexes (bytes) | Version |
|---|---|---|---|---|
| msse-4 | 1,221 → **2,215** (+994) | 36 → 66 | 2,212,092 → 3,708,334 | 60b643ebe642 → 16aa984ad06e |
| msse-7 | 1,223 → **1,983** (+760) | 36 → 58 | 2,293,990 → 3,830,305 | 7af06ff6cdd9 → 38621b2a98f6 |

- The two increases add up to 1,754: the approval's 1,870 listed items less its 116 set stimuli, which aren't counted as questions.
- **Size:** new chunk and ID files total 3.9 MB, images 10.2 MB and question links 0.97 MB.
- Chunks load per chapter as a set needs them, and images load when their question shows. Neither is precached. A chapter's chunk is now about 1.7 times its old size.

## 4. What practice serves
I decoded the built chunks the way `core/loader.js` (format 4) does and ran the real `core/pyq.js` (`inPractice`, `labelFor`, `schemeFor`) on every 2017–2021 row. I compared the result with the source items and with the manifests' `practice` buckets. Scratch scripts: `%TEMP%\pyq1721\served.js`, `counts.js`.

**Served counts match the approval exactly:**

| Year | Expected (approval) | Served | PUP Class 5 (msse-4) | PSS Class 8 (msse-7) |
|---|---|---|---|---|
| 2021 | 253 | **253** | 108 | 145 |
| 2020 | 115 | **115** | 115 | (no 2020 Class 8 paper, see "Held") |
| 2019 | 289 | **289** | 133 | 156 |
| 2018 | 305 | **305** | 143 | 162 |
| 2017 | 266 | **266** | 140 | 126 |
| **Total** | 1,228 | **1,228** | 639 | 589 |

**By language.** Questions printed per medium carry a shift; the rest are shared between both media:

| Exam, year | In papers | Served | Marathi medium | English medium | Shared |
|---|---|---|---|---|---|
| PUP 2017 | 202 | 140 | 32 | 34 | 74 |
| PUP 2018 | 193 | 143 | 23 | 40 | 80 |
| PUP 2019 | 203 | 133 | 35 | 29 | 69 |
| PUP 2020 | 197 | 115 | 32 | 28 | 55 |
| PUP 2021 | 199 | 108 | 25 | 17 | 66 |
| PSS 2017 | 168 | 126 | 74 | 12 | 40 |
| PSS 2018 | 197 | 162 | 38 | 42 | 82 |
| PSS 2019 | 197 | 156 | 41 | 37 | 78 |
| PSS 2021 | 198 | 145 | 34 | 35 | 76 |

**Why some approved items stay out of practice.** They are in the full papers only:
- Toughness 1: PUP 61/50/68/79/90 and PSS 40/29/31/49 (2017/18/19/20/21).
- `key_disputed`: PUP 2/0/2/3/2 and PSS 2/6/10/4.
- No item is labelled easy, and no 2017–2021 item has `validUntil`.

**Checks, all passed:**
- Every 2017–2021 row's `PYQ.labelFor` source line (pack label `{exam} {year}, {paper}, Q{n}`) contains its year, "Paper 1" or "Paper 2", and a Q number. The browser suites listed the 2017–2021 sittings by year and paper in mr and en.
- No served item is toughness 1, easy, `key_disputed` or in a reserved year.
- No shipped row is flagged, retired or draft. **msse-intel:pruaz9g6bl appears nowhere in `content-dist/` or `packs/`.** The 48 other flagged items, zo6u4p27s8 and the 41 retired items don't ship either.
- Every approved, keyed 2017–2021 item of a pack ships in that pack's chunks.
- Two-answer items:
  - 83 `mcq-multi` rows ship in 2017–2021. All are keyed with exactly two options and all are PSS.
  - The 70 counted under msse-4 in the script's output are the same PSS rows: they sit in the shared chapter chunks, and msse-4 never serves them because its pack doesn't list PSS.
  - None of them carries `acceptSets`.
- `optionMarks`: 40 rows in msse-7 chunks and 38 in msse-4. Each has 4 marks, `schemeFor` gives the top mark, and the item's key is one of the top-marks options.
- Every `key_disputed` row carries its dispute note for the review.
- Browser scoring:
  - practice-option-marks-test now covers **222** optionMarks items and **204** two-answer items across all shipped content, and every option scores correctly.
  - accept-sets-browser-test happened to pick a 2017 PSS item (msse-intel:32gtneajpd, 2017 P2 Q28) and scored it correctly in practice and in the full paper, in mr and en.

## 5. Count and claim copy
I searched the landing pages, the past-papers card, plans, `core/strings.js`, `index.html`, `core/landing.js` and both pack.json files. **No copy states a year count or a year list for the scholarship packs.**
- Years shown on screen (the paper list, "Past papers from") come from the content manifest, so they now include 2017–2021.
- Generic lines stay true, e.g. "try questions from Maharashtra's past papers", "Every MSCE scholarship paper since 2017 has 75 questions per paper", "Old Class 8 papers (2017-2026) include up to 20% questions with two correct options".
- The only stale count was in `tests/msse-practice-test.js`, now fixed.
- No downplaying or "coming soon" wording was added.

## 6. Suites
Run one at a time on this tree through `%TEMP%\f3-scratch\wrap.js`. phase4c-unit was served on 5611; the browser suites served themselves on their default ports, none of them 5622.

| Suite | Result | Notes |
|---|---|---|
| content-toolchain-test (content) | **267 / 0** | |
| phase4c-unit-test (unit) | **276 / 0** | |
| pyq-test (pyq) | **39 / 0** | |
| pyq-release-check (past papers, data) | **13 / 0** | covers UPSC/MPSC only; my decode check above covers msse |
| pyq-release-browser (past papers, browser) | 29 / 1 | FAIL "preview mode: UPSC Previous year papers card shows and a timed paper starts". This release doesn't touch UPSC: its only registry change is the two msse hashes, and no code changed. **I did not re-run it on the base tree.** |
| qlink-payload-audit | 169 FAIL "unexpected field tr" | **Pre-existing:** all 169 are committed 2026 link files from production (the reviewed-translation field `tr`, added 2026-12-07 after this audit was written). None of the 1,338 new files has `tr`. "Eligible shipped past-paper items with no file: 0". |
| pyq-key-multi-test | **4 / 0** | |
| pyq-key-shift-test | **5 / 0** | |
| accept-sets-test | **37 / 0** | |
| accept-sets-browser-test | **30 / 0** | |
| practice-option-marks-test | **30 / 0** | |
| msse-test | **121 / 0** | |
| msse-practice-test | **32 / 0** | before the test fix: 24 failures from the fixed year list |
| scholar-pyq-mr6-test | **28 / 0** | |
| scholar-r16-test | **93 / 0** | |
| ops-test | 12 / 1 + TimeoutError in accountsScenario | **Known on the base:** insights/index.html links admin.html. The same timeout is recorded on base trees in the r14 and fixes-3 dev reports. |

## Held (not in this release)
- **No PSS Class 8 paper of 2020.** Feb 2020 Class 8 keys are interim only (content/PYQ.md), so those papers were not part of the approval. msse-7 lists 2017, 2018, 2019 and 2021–2026 for Class 8.
- **PSS 2017 Paper 2 is Marathi medium only.** The English-medium booklet was deliberately not imported, because only an interim key exists (2017 audit, line 6). English-medium msse-7 students see 2017 Paper 1 but no 2017 Paper 2.
- msse-intel:pruaz9g6bl (owner-blocked key row), 48 other flagged items (all key_disputed; zo6u4p27s8 among them) and 41 retired items.
- The approval's owner spot checks (msse-intel:n40yyisu9j figure alt text; peacock passage 1962) are the owner's. I did not repeat them.

## Effects
- **Saved progress:** question IDs are not positional here (item IDs). No ID was renamed or removed, and ids.lock is append-only. Existing history and weak spots keep their questions.
- New chunk names mean a returning device fetches the new chunks on its next set. Old cached chunks stay cached, as sw.js describes.
- **No `content/` edits.** Nothing in `_pyq-keys` or the review logs changed.

## For the tester
- msse-4 and msse-7, both media, mr and en: the paper list shows 2017–2021 sittings with the right counts.
  - msse-4 has 66 sittings, msse-7 has 58.
  - English-medium msse-7 has no 2017 Paper 2, and neither medium has a PSS 2020 paper.
- Take a 2017–2021 timed paper from each pack. Check:
  - figures render (266 new images, some large: pss-2018-p2-mr-q18 is 739 KB);
  - two-answer PSS items score only the exact pair;
  - optionMarks items accept every top-marks option;
  - disputed items appear in the paper with their note.
- Topic, daily and Auto sets with "Past papers from 2017" serve 2017–2021 questions and never a toughness-1 or disputed one.
- First load of a chapter set on a slow connection: msse chunks are about 1.7 times larger.
- Open items for someone to decide:
  - the UPSC preview-mode failure in pyq-release-browser (not caused here, base not re-run);
  - the qlink-payload-audit, which needs `tr` added to its allowed fields together with a no-leak check on `tr`.
