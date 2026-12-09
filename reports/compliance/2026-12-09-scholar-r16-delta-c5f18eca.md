# Compliance delta review: release 16 (scholar-r16), f20f5e27..c5f18eca

> **Operator note (2026-12-09 22:15), answering the open question:** `git diff --stat f20f5e27 c5f18eca` lists core/mock.js, core/qtypes.js, core/runner.js, core/strings.js, index.html, script.js, sw.js, three tests and two dev reports. There is nothing outside the dev report's list: no consent.js, checkout*, backend.js, config.js, manifest or other HTML. script.js wasn't read in the review below. Its whole diff is two call sites, now passing `q`: `qtypeOf(q).complete(st, q)` at :1222 and `qt.response(st, selectedIdx, q)` at :1542. Both are logic only, with no wording, data or network change.

- **Date:** 2026-12-09
- **Reviewer:** satprep-compliance-reviewer
- **Verdict:** CLEAR WITH NOTES (the only note is about how this review was done; the code raised no compliance issues)

## Scope
- **Range:** f20f5e27 (release 15, live as production 22d81e1d, cleared earlier) to c5f18eca.
- **Method limit:** in this session Bash was refused (don't-ask mode), so I could not run `git diff f20f5e27 c5f18eca`. Instead I confirmed that worktree `.claude/worktrees/r16-comp` is on `scholar-r16-compliance` at c5f18eca01e14a0e89298ed8a534b8c8bafeb9af, and read the files at that commit:
  - `core/qtypes.js` (multiLike `exact`, `choosesTwo`, `twoSpec`, mcq-multi spec, lines ~789-896)
  - `core/mock.js` (`renderQuestion` label line 700, `syncAnswer` line 731, new `I18N.onChange` listener lines 1240-1250, storage calls)
  - `core/runner.js` (storage calls)
  - `core/strings.js` (comment at 401-404; the keys `q.selectedOf2`, `q.selectedOver2`, `mk.unsaved` and `common.answerChoices`)
  - `index.html` (script tags and versions), `sw.js` (SHELL_VERSION)
  - `reports/dev/2026-12-09-scholar-r16.md`
- I checked the file list against the dev report, not against the git diff. See open question 1.

## Findings

### Wording rules
- **"official" about ExamStdy:** none. The release adds no new strings. Two existing strings now show in more places:
  - `mk.unsaved` (en/mr), now on mr paper pages.
  - `q.selectedOf2` / `q.selectedOver2`, now also on MSCE two-answer items.
  - Neither contains "official", a guarantee, or any score or rank claim.
- **Downplaying:** none. The strings are UI instructions ("select exactly two", "Not saved yet"). They make no coverage statements.
- **Age or 18+ wording:** none.
- **SAT/PSAT/College Board/ETS marks:** none added. The `script.js` change only passes `q` through for consistent calls (dev report), and no SAT copy changed. The GRE select-two count text is unchanged apart from a shared helper.
- **Doc correction (`strings.js` comment, r15 dev report appendix):** internal comments and reports only. Users never see them.

### Data handling and saved-answer semantics
- **Nothing new is stored or sent.**
  - The only storage calls in the changed modules are the existing `localStorage` reads and writes in `core/mock.js` (lines 135, 143, 348) and `core/runner.js` (127, 129, 1547, 1574).
  - No new keys, fields or formats (consistent with the dev report: "no question IDs, storage keys or answer formats changed").
- **Saved-answer change:** an incomplete choose-two answer (one or three picks) is now *not* saved, the same as select-two.
  - This saves less data, not more, and the item correctly stays "not answered".
  - The new `I18N.onChange` listener only redraws labels and the answer area from in-memory state. It writes nothing.
- **Inherited edge:** a previously saved pair stays saved if the student changes it to one or three picks. This is a UX and accuracy matter, not a compliance one. No finding.

### External requests
- The changed modules contain no `http(s)://` URL, `fetch`, `sendBeacon`, `XMLHttpRequest`, `new Image()` or `importScripts`.
- **index.html:** the changed script tags are same-origin relative paths with version bumps only (`strings.js?v=24`, `qtypes.js?v=15`, `runner.js?v=39`, `mock.js?v=24`, `script.js?v=50`).
- **sw.js:** only `SHELL_VERSION` changed (153 to 154). It has no external URLs.
- **Static-only:** yes. No backend, CSP, consent or payment file is in the described change set.

| Domain | Purpose | Data it could receive |
|---|---|---|
| (none new) | — | — |

## Open questions for the owner
1. **Diff not run here.** Please have the operator (or the deployer, before deploy) run `git diff --stat f20f5e27 c5f18eca`. It should list only these files:
   - `core/qtypes.js`, `core/mock.js`, `core/runner.js`, `script.js`, `core/strings.js`, `index.html`, `sw.js`
   - `reports/dev/2026-12-09-scholar-r15.md`, `reports/dev/2026-12-09-scholar-r16.md`
   - `tests/scholar-r16-test.js`, `tests/scholar-r15-test.js`, `tests/practice-marathi-test.js`

   If any other file appears (especially `consent.js`, `checkout*`, `backend.js`, `config.js`, `manifest.webmanifest` or any HTML other than index.html), send it back to me for review before deploy. Otherwise this verdict stands.
