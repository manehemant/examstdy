# Compliance review: landing-v2 delta (2026-11-30)

**Verdict: GO (CLEAR).** No blockers and no fix-soon findings.

**Scope:** `git diff a5614bb6 d299cdc8` on branch landing-v2 (14 commits after the 33753a86 re-check). Files with public-facing or data effects: script.js, styles.css, index.html, sw.js, account.js, backend.js, supabase/functions/_shared/report-core.js, supabase/functions/_shared/templates.js, marketing/examstdy/tools/meta_ads.py. Tests and goldens were read for the copy they record. I did not re-run the browser suite; satprep-tester's pass covers it.

Rules applied: the College Board trademark guidelines (https://privacy.collegeboard.org/copyright-trademark/guidelines), CCPA coaching-ad guidelines 2024 and FTC truth-in-advertising ("official" claims and score promises), and the owner rules of 2026-11-21 and 2026-11-29 (lean compliance, PSAT 8/9 off the site, age parked until May 2027).

## Checks

### 1. College Board/NMSC marks and notice coverage: pass
- **Retired results (script.js `testTitle()`, `showTestReport`).** A past PSAT 8/9 result's title is "Earlier practice test (120–720 scale)". It is no longer followed by "practice test", and it carries no mark. The report note now says "not an official College Board score" instead of naming the test. "College Board" is used here as the company's name, not as a product mark, and the screen's footer still carries `CB_NOTICE`.
- **Daily digest email (report-core.js:105-109, templates.js:533, 545).** A digest synced before 2026-11-29 with `test.key === "psat89"` is renamed "practice (120–720 scale)". Its rows read "Reading and Writing", "Math" and "Estimated score (120–720 scale)", and none of them goes through `markTest`. So no email can show "PSAT 8/9" in any form, marked or unmarked. The email's existing note, "Scores are estimates from practice sets, not official College Board scores.", is unchanged.
- **Live tests.** "PSAT/NMSQT® & PSAT™ 10" is still marked on first use. PSAT/NMSQT is in full, and the NMSC sentence is in the footer notice (golden g10). The CSS changes (onboarding card at 42rem from 768px, less settings padding with Large text on phones) only stop the select from cutting the name short, which helps the marks show in full.
- **Leftover "PSAT 8/9".** The added lines mention it only in code comments. The goldens record the footer notice without "PSAT™ 8/9" (matching `CB_NOTICE` since f026b2fb). The only remaining non-comment mention is the search synonym `"psat 8 9"` in core/exam-search.js:54. It was not changed in this delta, and it only matches what a user types, so it is never displayed.

### 2. "Official" and score promises: pass
- On the default PSAT/NMSQT estimate card, the note now ends "Not an official score." (script.js:3161, `isDefaultScale`). This happens because the default test changed. Before, it ended "Not an official PSAT/NMSQT & PSAT 10 score.", which was unmarked. The card's heading still names the test with its marks. The estimate is still labelled as an estimate.
- None of the added copy says "official" in a positive sense, and none promises a score, rank or result.
- `targetReached()` changes only whether a badge counts an old result towards a goal. It makes no claim.

### 3. Age, birth-year and 18+ wording: pass
None added. The sf-import probe change removes a birth-year step from a test, which matches the one-step sign-up.

### 4. Data handling: no change
- `targetReached()` reads local test history only. report-core changes only the display name of a digest it already holds. No new field is collected, stored or sent.
- The `templates.js?v=11` bump in account.js and backend.js only clears the cache. `CONSENT_NOTICE_VERSION` stays "2026-12-a", so consent records are not affected.
- The service worker bump (SHELL_VERSION 114) and the index.html `?v=` bumps only clear caches. No new script, `fetch`, pixel, font or CDN request was added.

### 5. Ads tool (meta_ads.py): pass
The per-ad-set daily floor drops from ₹100 to ₹95 (`MIN_DAILY_INR`), because Meta refused anything lower. The owner's daily cap check and the `--owner-approved` gate on raising a budget are unchanged. Targeting, placements and creative are not touched, so there is no change under the rules on ads for people under 18.

## External requests found
None new in this delta.

## Findings
None.

## Open questions for the owner or a lawyer
None from this delta. The notes left open from the f026b2fb re-check (A6, A8) are unchanged and out of scope here. Age-related items stay parked until May 2027, as the owner decided.
