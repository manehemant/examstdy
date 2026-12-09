# Test report: scholar-polish-2 a7e0ad68 (backlog 0c)

Tester: satprep-tester, 2026-12-09. The operator recorded this report from the tester's returned message, because the tester's own rules forbid it to write report files or commit.

**Verdict: PASS for exactly a7e0ad68.** All four items work in real Chrome. There is no regression against production 5f7a6163.

## Method
- **Exact commit.** git couldn't run inside the worktree, so all 6828 tracked files were hashed with node. They match a7e0ad68, before and after the runs.
- **Diff.** `git diff 5f7a6163 a7e0ad68` (18 files) matches the developer's report. The question data is byte-identical: bank.js, questions.js, build-bank.js, content/ and data/.
- **Syntax.** `node --check` passes on the 6 changed app files and the 6 changed tests.
- **Production checks.** Anything that looked odd was compared against a temporary checkout of 5f7a6163, which was removed afterwards.

## Results
1. **Trademarks link (L-a): fixed.** On sign-in and sign-up, in Marathi and English, at 1366, 390 and 360, the link's centre is 0px from the footer Privacy link's centre. Production was about 233px off at 1366 and 88px off at 360.
2. **"३२" orphan (L-b): fixed.** "प्रश्न ३२" (/msse-7/) and "प्रश्न २७" (/msse-4/) stay whole at every width. English is unchanged.
3. **msse-polish-2 ports all work.**
   - Marathi account line: "ईमेलने साइन इन · युनायटेड स्टेट्स · जन्मवर्ष १९९६".
   - Add-email: "ईमेल पत्ता" / "पालक किंवा शिक्षकांचा ईमेल".
   - The sync and account lines redraw on a language switch, in both directions.
   - "ExamStdy च का?" appears at all widths.
   - Singular "१ प्रश्नाचा संच" is proven by msse-polish2 and msse-polish.
4. **Settings: no birth-year control anywhere.** No Edit, picker, age or "18" wording, in either language, at 1366, 390 or 360. Sign-in and sign-up have no age prompt. The privacy row has the new sentence; Last updated is 2026-12-09.
5. **Product rules.** No downplaying and no new disclaimers on changed screens. No easy question was served in 12 Auto sets.

## Suites
| Suite | Result |
|---|---|
| landing-g3 | 44/0 |
| settings | stops after 11 passes, at the same line as production (stale: looks for the SAT mistake bank) |
| no-psat89 | 26/1 (known 3px Large-text select; same on production) |
| msse-polish2 | 57/0 |
| scholarship-only | 523/0 |
| phase4c-unit | 276/0 |
| age-unlock | 20/0 |
| msse-test | 121/0 |
| msse-polish | 33/0 |
| no-easy | 37/0 |
| i18n | 63/0 |
| landing-v2 | 125/0 |
| landing-fit | 983/0 |
| practice-marathi | 151/0 |
| msse-practice | 30/0 |
| exam-routing | 162/0 |
| adults-first | 150/0 |
| india-signup | 30/0 |
| csp | 49/0 |
| pwa | 38/0 |
| qtypes-e22 | 64/0 |
| validate-content --all | 14 banks, 0 errors, 0 warnings |

Chrome probe, in Marathi and English at 1366, 390 and 360:
- home and the catalogue;
- sign-in and sign-up;
- the remembered-account signed-out home;
- the /neet/ and /jee-main/ paused pages;
- empty and corrupted storage;
- the landings;
- a 10-question Auto set each in msse-4 and msse-7 (results correct: 5 right, +10/20);
- Settings, reload, Back mid-set, a double Submit, and privacy.html.

## Findings
**Blocking:** none.

**M1 (medium, already on production since 254b7662, 2026-11-15).** The signed-in msse-4/msse-7 exam pages show "Confirm with the official notice before the exam." / "परीक्षेपूर्वी अधिकृत सूचनेशी पडताळून पाहा." and "“Official” shares are as the conducting body describes them." The code is at `core/workspace.js:960` and `:1018`; the strings are `pt.checked` and `pt.officialNote` in `core/strings.js`. This conflicts with the "never official" and "no disclaimer lines" owner rules. → backlog.

**Low, already on production:**
- **L1.** At 360 in Marathi, the Settings account line orphans "१९९६". Production does this at 360 and 390; this release fixes 390.
- **L2.** The "leave this set?" confirm is in English on Marathi pages (`core/runner.js:660`).

**Info:**
- settings-test is stale (line 55, SAT mistake bank).
- Draft Marathi maths items fall back to English in Marathi-medium sets, for example `msse-math:ok6bcaxdq6`. This is intended.
- Sign-up has two Privacy links.
- A stale CSS comment at `styles.css:3623` still mentions renderBirthYear.

## Not tested
- The service-worker upgrade from 130 to 131.
- The real Supabase backend (the mock was used).
- Browsers other than Chrome.
- How multiple-answer questions show on screen (they were keyed from the data).

Evidence: `%TEMP%\p2-test-scratch\` (shots, logs, probes); suite screenshots in the git-ignored `tests/screenshots/`.
