# Compliance review: practice-nav (453d780)

- **Verdict:** CLEAR (GO for 453d780)
- **Scope:** `git diff 94182f8 453d780` (0b173bd, 453d780): core/mock.js, core/pyq.js, core/runner.js, index.html, styles.css, sw.js, tests/*. Reviewed under the owner rules of 2026-11-21 (lean compliance, no downplaying, no ad disclaimers, not adult-only).

## Checks

1. **"Mini mock: N questions" is still clearly shorter than the real paper.** Yes. The student sees the difference in four places:
   - On the paper card, the full pattern line (`<want> questions · <full minutes> · <marks>`, core/mock.js:365) sits right above "A **mini mock** in this paper's pattern: N questions in M minutes" (core/mock.js:373). The two counts appear side by side.
   - The button says "Start mini mock", not "Start full-length mock".
   - The intro note keeps "with the time scaled to match (M instead of <full minutes>)".
   - The runner title and tag, the history tag and the results meta all say "mini mock".

   No sentence claims a full-length paper or full syllabus coverage. Nothing is literally false.
2. **The written-section line is accurate.** Sections whose question types are all `written` are left out of the plan (`want: 0`, core/mock.js:248 and 289), out of the max marks (`fullMax`, core/mock.js:152) and out of the section table. So "Not in this mock: X, which is answered in writing." is true. The line doesn't claim the section is marked anywhere else.
3. **Past-paper dash.** A missing paper now shows "–", with the screen-reader text "No paper". That is accurate and neutral.
4. **Hidden empty subjects and papers, and the removed "Chapters ready" column.** These remove copy and add no claims. They are fine under the no-downplaying rule.

## Owner-rule checks
- No 18+ wording added.
- No "not affiliated", age or coverage lines added.
- No easy or beginner claims. The existing hint still says "start at medium and move up to hard".
- No downplaying copy remains in the changed paths ("Not enough questions…", "k of K", "Coming soon" and "aren't marked here yet" are all removed). "Not yet" stays only as the student's own level before their first set (core/runner.js), which describes the student, not our coverage.
- No SAT, PSAT, College Board or ETS mark text changed. The app footer with the trademark notice is unchanged.

## External requests, storage, tracking
- No new external requests. The diff adds no `fetch`, script, pixel, beacon, font or CDN URL in app code. The only URL is `http://127.0.0.1` in tests/practice-nav-test.js, which is the local test server.
- No new storage keys. The mock store still writes the same fields. The `localStorage` reads appear only in the tests.
- No change to privacy, consent or sign-up text. The developer's statement is confirmed.
- The new bar links to `/` (same origin) and to the existing Settings dialog only.

## Findings
None.

## Open questions
None.
