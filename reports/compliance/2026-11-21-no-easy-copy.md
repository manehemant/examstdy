# Compliance delta: no-easy-copy at 0ac562f (2026-11-21)

- **Verdict:** GO for 0ac562f (CLEAR WITH NOTES).
- **Scope:** `git diff 25bbcb7..0ac562f` (account.js, core/mock.js, core/runner.js, index.html, privacy.html, script.js, brand.js, sw.js, version bumps, tests). No new external requests: the diff adds no `fetch`, beacon, script or CDN.

## Earlier findings
- **F1 (no-easy, FTC truth in advertising, https://www.ftc.gov/business-guidance/advertising-marketing): satisfied.** index.html:1020 and :1169 add "Unlike the real test, our tests leave out easy questions, so they may feel harder. The estimate allows for each question's difficulty." core/mock.js:93 adds the same sentence for mocks, worded for the real paper. It sits before the existing "estimate, not an official score" text.
- **Privacy line: accurate.** privacy.html:68 matches the wording I proposed. `satprep:weak-levels` is written only to localStorage (script.js:2375, core/runner.js). Nothing sends it anywhere. It is removed at sign-out (account.js:1764), on account deletion (:2153) and when a deletion made on another device is found on load (:1736). That is what the notice says. PRIVACY_UPDATED is 2026-11-21.

## Note (not a blocker)
- `leaveChild` (account.js:1349) still doesn't remove `satprep:weak-levels` or `satprep:variety`. This was F4 in 2026-11-21-signup-first.md. The privacy line doesn't claim they are removed then, so it stays accurate. The data is only question IDs and their difficulty, kept on the parent's own device. No clear legal consequence; it can be tidied up later.

## Open questions
None new.
