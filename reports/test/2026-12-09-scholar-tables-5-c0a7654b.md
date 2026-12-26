# Test report: scholar-tables-5 c0a7654b (backlog 0f)

Tester: satprep-tester, 2026-12-09. The operator recorded this report from the tester's returned text; the tester's rules forbid it to write report files or commit. This is a static-only release on production 0b3831e3.

**Verdict: PASS for exactly c0a7654b.** Items 1 to 6 all work in real Chrome, in Marathi and English. There are no blocking or medium findings. There is one new low-severity layout problem at 1024px (L1).

**Operator decision:** L1 is a regression this release introduces, so c0a7654b is not deployed. It goes back for a one-line fix and a re-gate.

## Method
- **Exact commit.** All 6843 files in the worktree match `git ls-tree c0a7654b`, before and after the runs.
- **Diff.** `git diff 0b3831e3 c0a7654b` has 8 files: admin.html, core/pyq.js, index.html, styles.css, sw.js, tests/scholar-tables5-test.js and two reports. There are no content or pack changes. Versions: styles v78, pyq.js v15, SHELL 134.
- **Servers.** All suites ran through a %TEMP% wrapper with no BASE_URL and their own route-server builds. All servers closed with their scripts.

## Results
1. **Results "By subject" and "By chapter": pass.** At 360 and 390, in both packs and both languages, the first stacked cell reads "बरोबर: ७ / १०" / "Right: 7 / 10", and the counts are true. There's no label at 1366, and live language switches update the label.
2. **Past-papers table: pass.**
   - There's no "Questions:" label, and every cell shows its paper name.
   - The two-sitting cells show each exam's tag: "PSE 4" / "PUP Class 5" and "PSS Class 8" / "UPS 7", with the Marathi official forms. Every (paper, exam) pair is distinct.
   - Buttons open the right paper: 8 of 8.
   - At 1366 the tags read cleanly.
3. **Pattern table:** "प्रश्न: २५" / "Questions: 25" is unchanged and true.
4. **`.mk-table` and `.pl-table`:** unchanged.
5. **Short sweep: 442/0** at 360 and 1366, in Marathi and English. No sideways scroll and no console errors.

## Suites
| Suite | Result |
|---|---|
| scholar-tables5 | 50/0 |
| scholar-lows4 | 40/0 |
| scholar-fixes3 | 102/0 |
| scholarship-only | 523/0 |
| msse-polish2 | 57/0 |
| phase4c-unit | 276/0 |
| practice-marathi | 151/0 |
| msse-practice | 30/0 |
| i18n | 63/0 |
| pwa | 38/0 |
| validate-content --all | 0 errors, 0 warnings |
| probe | 345/10, all false positives: the hidden thead, and the pre-existing 93px English overflow |
| sweep | 442/0 |

## Findings
**L1 (low, new): at 1024x800 the page scrolls sideways.**

| Pack and language | Sideways scroll |
|---|---|
| msse-4 English | 121px |
| msse-4 Marathi | 70px |
| msse-7 English | 118px |
| msse-7 Marathi | 0px |

- Production at 1024 gives 27px in English and 0px in Marathi.
- **Cause:** each button's `.sr-only` title is `position: absolute`, with no positioned ancestor inside the table's `overflow-x: auto` wrapper. It escapes the wrapper, and the new tag pushes it further right.
- **Fix:** `.pyq-cell { position: relative; }` (or the same on the wrapper).
- **Not seen at:** 360, 390, 1280, 1366, 1440 or 1920.

**Pre-existing:**
- The English past-papers table is wider than its wrapper on desktop: 435px at 1024, 179px at 1280, 93px at 1366, 19px at 1440. The cause is the `nowrap` column subheader.
- A mixed-language Marathi meta line on msse-7 2022 Paper 2: "६९ प्रश्न (१ PSS, 5 left out by us: no correct option or a misprint ने रद्द केले)".

**Info:**
- In msse-7's two-sitting cells, PSS Class 8 is listed above UPS 7.
- admin.html's banks table at ≤600px is out of scope.

## Not tested
- The 133 → 134 service-worker upgrade banner run.
- Widths from 600 to 1024, and 430.
- The real backend, other browsers, and real devices.

Evidence: `%TEMP%\t5-scratch\`.
