# Compliance delta review: signup-first r3 (2026-11-22)

- **Verdict:** **GO for exact commit 93ff197**, on the four conditions below (CLEAR WITH NOTES). If the conditions are met by a new commit, the GO covers that commit only if it changes nothing beyond what they ask for.
- **Scope:** delta since r2 (61649de): 545f97a (copy fixes), cdc68af (migration renamed to 20261207000001), 93ff197 (merge of origin/production 39e19c9: past papers, preview mode, sign-in intent). Checked privacy.html against core/intent.js, core/preview.js, core/pyq.js, brand.js and production's privacy.html, plus the v3 ad specs live since 1fc4539.

This is not legal advice, and nothing here says the release is legally safe. Following the owner's guidance, only real problems are raised.

## Release conditions

1. **The migration ships with the front end.** `supabase/migrations/20261207000001_india_signups.sql` must go to production in the same deploy, after `20261206000001_real_signups`. Check production's latest timestamp first. Without it, the API still accepts non-India sign-ups, which makes the notice's "Outside India" line untrue.
2. **The deploy date replaces 21 November everywhere (BLOCK if not done).** Production still runs the 10-question trial and device-only practice today (its privacy.html line 55: "You can try up to 10 practice questions without an account"). So "before 21 November 2026" is false for anyone who used them on 21 or 22 November. Make these changes:
   - `supabase/functions/_shared/brand.js:42`: `const PRIVACY_UPDATED = "2026-11-22";` (or the actual deploy date).
   - `privacy.html` lines 53, 55, 79, 80, 93 and 101: change "21 November 2026" to "22 November 2026" (six places; line 80 reads "until 22 November 2026").
   - brand.js is cached as `?v=16` in admin.html, confirm.html, checkout.html, privacy.html, index.html and trademarks/index.html. Production serves the same `?v=16`, so cached browsers would keep showing the old date. Bump all six to `?v=17` and bump `SHELL_VERSION` in sw.js. Also update the test that pins privacy.html's hash.
3. **privacy.html row 79 says something false about sign-in intent (fix in the same edit).** core/intent.js stores `examstdy.intent` in sessionStorage (the exam, or the exam request text). When the "check your email" panel shows, it also saves a localStorage copy that holds the email address (`forEmail`). That copy is only checked against the 2-hour limit when it is read, so it stays in the browser until the next sign-in or sign-up. Row 79 currently ends "None of these holds your name, email or birth year." Replace that sentence with:
   > When you press a sign-in or sign-up button, the exam or exam request you were on (examstdy.intent, in session storage, gone when the tab closes). While we wait for you to open a sign-in or confirmation email, a copy of it with that email address is kept in local storage so the link opens the same exam; it is removed when an account signs in in that browser and isn't used after 2 hours. Apart from that copy's email address, none of these holds your name, email or birth year.
4. **The pinned post and Facebook cover are swapped at deploy** (the r2-reviewed drafts 2026-11-22-pinned-signup and fb-cover-signup).

## Checked, no issue

- **Ads:** r2's "keep ads paused until v2" condition is replaced by the v3 ads now live (1fc4539: UPSC FB and IG, MPSC IG). None of the v3 specs or the artwork says you can try questions without an account. "Sign up free" and "11/10 years of past papers as timed tests" stay true after this deploy, because past papers sit behind a free account. Targeting is India only (MPSC: Maharashtra), ages 19+ and 21+, with no Pixel.
- **Preview mode:** it needs a secret token (only the SHA-256 hash is in config.js). It runs on the device only, never contacts Supabase and turns off counting. It is the owner's tool, not a user feature, so the notice doesn't need to mention it.
- **Past papers (core/pyq.js):** no new network requests and no new data. Labelling by year and paper is allowed by the owner's rule.
- **545f97a copy:** accurate. "reaches the free plan's daily question limit (when there is one)" correctly covers the case where there is no cap while plans are off.
- **Production rows kept after the merge:** the ad-link attribution row (line 78) and its 90-day retention (line 158) are still there, and the code still matches them.
- **External requests:** the merge adds none.

## Open questions

None new.

## Re-check at b3bc2a3 (one commit on 93ff197)

**GO for exact commit b3bc2a3:** conditions 2 and 3 are met. PRIVACY_UPDATED is 2026-11-22. All six "21 November" in privacy.html now read 22 November, none are left. brand.js is ?v=17 on six pages (auth/confirm moved from 17 to 18). Row 79 has my sentence word for word. SHELL_VERSION is 100. The privacy pin test passes, and the diff changes nothing else.
Conditions 1 (the migration ships in the same deploy, after 20261206000001) and 4 (the pinned post and FB cover are swapped) still apply at deploy. This is not legal advice.
