# Test report: scholar-lows-4 1dec4f95 (backlog 0e)

Tester: satprep-tester, 2026-12-09. The operator recorded this report from the tester's returned text; the tester's rules forbid it to write report files or commit. This is a static-only release on production 77854823.

**Verdict: PASS for exactly 1dec4f95.** Items 1 to 7 all work in real Chrome, in Marathi and English. There are no blocking or medium findings, and no regression against production 77854823.

## Method
- **Exact commit.** All 6838 files in the worktree were hashed as git blobs and match `git ls-tree 1dec4f95`, before and after the runs.
- **Diff.** `git diff 77854823 1dec4f95` has 9 files: admin.html, core/report.js, core/strings.js, index.html, styles.css, sw.js, tests/scholar-lows4-test.js and two reports. There are no content, pack or registry changes.
- **Syntax.** `node --check` passes on the changed scripts.
- **Servers.** Every suite ran through a %TEMP% wrapper that deletes BASE_URL, so each suite served its own tree; none touched :5500. All servers exited with their scripts.
- **Production.** Comparisons used a temporary worktree of 77854823, which was removed afterwards.

## Results
1. **L1, Report a problem: 24 setups pass.** Checked at Medium and Large text, at 360x640 and 1366x768, in Marathi and English, with short, long and empty comments and the rate-limited 4th report.
   - After Send, the dialog doesn't scroll. The title, its X, the thanks line and Close are all visible, and Close has focus.
   - Tightest case (Marathi, Large, rate-limited): Close sits at 480 to 542 of 640.
   - Reopening shows the full form: all 5 reasons, the comment box and the privacy line.
2. **L2, stacked table label (70/0).** At 360 and 390, the label reads "प्रश्न: " in Marathi and "Questions: " in English on the pattern, results and past-papers tables. There's no label at 1366. `.mk-table` and `.pl-table` keep their own behaviour, and a live language switch updates the label.
3. **L3, update banner, through a real service-worker upgrade (32/0).**
   - Production to RC: the update applies cleanly.
   - RC to the next build: the Marathi banner reads "ExamStdy ची नवी आवृत्ती तयार आहे." / "पुन्हा उघडा" / "बंद करा" and fits at 360. English is unchanged.
4. **Nav tap target.** "Exams" / "परीक्षा" is 44x44 at 360, 390, 430 and 1366. onboarding-test, with each tree serving its own build:
   - the RC passes **200/0**;
   - production 77854823 gives **198/2**, the 43x44 Exams link. So the failure is real on production, and this release fixes it.
5. **Marathi plan reasons.** All four variants read naturally for every chapter of msse-4 and msse-7. No postposition is left detached, and no English is left. The English reasons are unchanged.
6. **Regression sweep: 668/0** in Marathi and English at 1366, 390 and 360. Covered:
   - home and catalogue;
   - sign-in and sign-up;
   - landings;
   - paused paths;
   - the remembered-account home;
   - a 10-question set in msse-4 and in msse-7, with results;
   - Back mid-set, Settings, privacy.html, and empty and corrupted storage.
   No easy items, no downplaying, no "official" about ExamStdy, no sideways scroll and no console errors.

## Suites
| Suite | Result |
|---|---|
| scholar-lows4 | 40/0 |
| scholar-fixes3 | 102/0 |
| scholarship-only | 523/0 |
| msse-polish2 | 57/0 |
| msse-polish | 33/0 |
| phase4c-unit | 276/0 |
| practice-marathi | 151/0 |
| platform-practice | 182/0 |
| no-easy | 37/0 |
| i18n | 63/0 |
| landing-g3 | 44/0 |
| signup-first | 71/0 |
| pwa | 38/0 |
| onboarding | 200/0 (production: 198/2) |
| validate-content --all | 14 banks, 0 errors, 0 warnings |
| probes | L1 and nav all pass; tables 70/0; service-worker upgrade 32/0; plan reasons pass |
| sweep | 668/0 |

## Findings
**Blocking:** none. **Medium:** none.

**Low (pre-existing, also in English).** Past-papers table at ≤600px, on msse-4 and msse-7:
- the stacked label "प्रश्न:" / "Questions:" hangs above the first "Take timed paper" button;
- the paper names (the column headers) aren't shown, so a year shows identical buttons that differ only by question count.

Suggested fix: opt `.pyq-table` out of the label and show each cell's `data-label` (the paper name).

**Info:**
- On the first upgrade from production, the banner is still English, because production's page draws it. Marathi shows from the next upgrade. This can't be avoided.
- The results table's first stacked cell is the "Right" column, so it reads "प्रश्न: ४ / १०". This is pre-existing (compliance N2).
- A chapter name written with ASCII digits is shown with Devanagari digits inside Marathi reasons. This is consistent with the rest of the Marathi.
- `.pl-table` phone labels come from English `data-label` values. This is pre-existing and not on any scholarship screen.

## Not tested
- The real Supabase backend.
- Browsers other than Chrome, and real devices.

Evidence is in `%TEMP%\l4-scratch\` (probes and screenshots).
