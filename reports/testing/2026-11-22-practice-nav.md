# Practice bar, large question card, no-downplaying copy: tester report

**453d780: FAIL** (satprep-tester, 2026-11-22) on one layout bug; everything else passed. Recorded by the coordinator (tester rules bar it from committing).

- Suites rerun: practice-nav 63/0, question-link 130/0, phase4c-unit 276/0, exam-routing 157/0, csp 49/0, signup-first 110/0, intent 56/0, pyq 39/0, platform-practice 182/0, mock-test 255/0.
- Probe tests/pnav-tester-probe.js: set 9/0, link 7/0, mock 14/0, dbl 4/0, layout 26/1, copy 13/0, upgrade 13/0 (94182f8 -> new build keeps daily counts and resumes mocks; signed-out pages unchanged).
- Bug: at 360px with Text size Large the bar's Settings button overflowed by about 7px (practice set, mock start, mock paper).

**Fix (coordinator, styles.css phone rules):** tighter gap and Dashboard padding at Large; brand may shrink. Rerun: tests/pnav-tester-fontl.js 15/0, probe layout 27/0, practice-nav 63/0. The only change after 453d780 is these three CSS lines plus the reports and tester probes.

**541f405: PASS** (satprep-tester retest): Large/360 fits on all three screens, brand not clipped (new check), layout 27/0 at small, medium and large; csp 49/0, mock-test 255/0.
