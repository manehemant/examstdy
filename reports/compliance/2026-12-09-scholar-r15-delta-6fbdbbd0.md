# Compliance delta review: ExamStdy release 15 (scholar-r15)

- **Date:** 2026-12-09
- **Reviewer:** satprep-compliance-reviewer
- **Verdict:** CLEAR

This is a risk review, not legal advice. The owner rules of 2026-11-21 apply: findings are limited to real legal or platform problems with a clear consequence.

## Scope
- **Commit range:** `14f824f4..6fbdbbd0`. 14f824f4 is release 14, live as production c7305c81, which passed with notes.
- **Files (12):** `core/i18n.js`, `core/qtypes.js`, `core/runner.js`, `index.html`, `render.yaml`, `sw.js`, `tests/csp-server.js`, `tests/route-server.js`, `tests/practice-marathi-test.js`, `tests/scholar-r15-test.js` (new), `reports/dev/2026-12-09-scholar-r14.md`, `reports/dev/2026-12-09-scholar-r15.md` (new).
- **Read in full:** `reports/dev/2026-12-09-scholar-r15.md` and `git diff 14f824f4 6fbdbbd0`. I also checked `git diff -U0` on render.yaml on its own.
- **Not in the range:** `supabase/`, migrations, edge functions, content files, `content/_pyq-keys`, pack.json files, `styles.css` and `script.js`.

## Checks

| Check | Result |
|---|---|
| render.yaml: comments only, no header value changed | **Pass.** All 3 hunks change only `#` comment lines (`-U0` diff). The CSP value line (`render.yaml` ~217) is unchanged context. No path, name or value line changed. |
| "Official" about ExamStdy | **None** in any changed user-facing string or in the new test. |
| Downplaying wording ("early practice", "more being added" etc.) | **None added.** The existing r14 comment at `core/runner.js:145` (no "more are on the way") is untouched. |
| 18+ or age wording | **None added.** `under18Line` in the RUNNER export list is existing r14 code and was not changed. |
| SAT/PSAT/College Board marks | **None added** to user-facing text. The only "SAT" in the delta is a test assertion label (`tests/scholar-r15-test.js:234`: SAT items keep A–D), which is not shipped copy. No footnote needed. |
| Guaranteed selection, rank or score claims (CCPA 2024) | **None.** |
| Data handling | **Nothing new stored or sent.** Option labels are worked out from the choice index at render time (`core/qtypes.js` `lab`, `numbered`, `pressTitle`). No new storage keys, IDs, saved-answer formats or network calls. `redrawQuiz` only rewrites `#pfQuizTitle` and `#pfQMeta`. The test's `localStorage`/`sessionStorage` use (`tests/scholar-r15-test.js:165`) runs only in the test browser. |
| External requests | **None new.** The CSP allow-list is unchanged. The only new `fetch` is in a test, to `127.0.0.1` (`tests/scholar-r15-test.js:136`). |
| Static-only, no `supabase/` | **Pass.** No file under `supabase/` is in the diff. |
| Cache busting | `core/qtypes.js?v=12`, `core/i18n.js?v=9`, `core/runner.js?v=38`, SHELL_VERSION 150. No CSP hash change is needed: i18n.js is an external `src` script, and the other two are `type="text/plain"` loader tags. |

## Numbering like MSCE's paper: trademark or "official-looking" concern
**No finding.**
- **Numbering is not a mark.** Numbering options 1–4 (or १–४) is an ordinary, functional layout convention that many exams and textbooks share. It is not a name, logo or trade dress that could suggest endorsement.
- **The rule is narrow.** It applies only to items whose pack marks them as past papers (`_pyq.exam` plus `optionLabels: "numeric"`). Those items are already labelled with exam and year/paper, which owner rule "Past papers" (2026-11-21) allows.
- **Nothing official-looking was added.** No MSCE logo, seal, crest, header layout or "official" wording. Our own items and other exams keep A–D, so the past/own distinction actually becomes clearer.
- **Copyright is unchanged.** The question text has not changed; this is display only.

## Findings
None at BLOCK or fix-soon level.

- **Note (not a legal issue, for the owner's product call; no action needed for compliance):** the dev report says Devanagari numerals now also apply to single-answer **MPSC** past items on Marathi pages, and that `core/qlink.js` and `core/landing.js` still show ASCII 1–4. Both are consistency questions, not compliance ones.

## External requests found (unchanged from r14)

| Domain | Purpose | What it could receive |
|---|---|---|
| `oegcdncigoicbfofmocl.supabase.co` (https, wss) | Auth and data back end | Account and progress data, IP, user agent (existing, reviewed before) |
| `www.desmos.com` | Calculator (script, style, img, font, connect) | IP, user agent, referrer (existing; the Desmos licence question stays open from earlier reviews) |
| `accounts.google.com/gsi/` | Google sign-in | IP, user agent, Google session for sign-in (existing) |

No new domain, script, pixel, beacon, font or CDN request was added in this range.

## Open questions for the owner or a lawyer
None new from this delta. Open items from earlier reviews (for example the Desmos commercial-use terms) carry forward unchanged.
