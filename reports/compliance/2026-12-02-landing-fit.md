# Compliance review: landing-fit (one-screen landing, landing funnel counts)

**Date:** 2026-12-02
**Reviewer:** satprep-compliance-reviewer
**Verdict:** **GO** (CLEAR WITH NOTES). Nothing blocks release. None of the notes has a legal consequence that needs fixing before deploy.

This review checks against the owner's lean-compliance rules (2026-11-21) and later standing rules. It is not legal advice.

## Scope

- Branch `landing-fit`, head `716c3311`, against `origin/phase-4c` `30832708` (2 commits: d95e9109, 716c3311). 32 files.
- Read in full: `core/landing.js`, `track.js` (event/once/send), `account.js` (sign-up outcome counts), `privacy.html` diff, `supabase/functions/_shared/brand.js`, `packs/upsc-pre/pack.json` and `packs/mpsc-pre/pack.json` landing blocks, `core/exam-packs.js` (spare validation), `backend.js`, `admin.js`/`admin.html` diff, `styles.css` landing/footer rules, and `supabase/migrations/20261210000001_landing_funnel.sql`.
- Checked the provenance record of every `landing.five` and `landing.spare` item in `content/*/` at 716c3311.
- Checked the live v4 ad copy (`marketing/examstdy/ads/specs/in-starter-*-2612-*.v4.json` on origin/phase-4c) against the new pick logic.
- Ran these at 716c3311 in a temporary worktree (since removed): `tests/landing-funnel-sql-test.js` 14/14 pass, including "anon has no execute; a signed-in student gets not_admin". `tests/landing-funnel-test.js` 34/34 pass. `tests/phase4c-unit-test.js` 276/276 pass, including the pinned privacy-text hash.

## Checks against the owner's standing rules

| Rule | Result |
|---|---|
| Sign-up first | Unchanged. The landing's only call to action is Sign up, or Sign in for a browser that remembers an account. Explanations stay locked. |
| India-only sign-ups, 13–17 via a parent | Not touched by this diff. |
| No age prompts until May 2027 | None added. |
| No 18+ wording | None added. |
| No downplaying copy | None. The new copy is "The UPSC/MPSC Prelims 5: how many can you get?", "Not quite. It's D." / "Correct. D it is.", and the one-line cut-off sentence. |
| PYQs labelled | Every card shows its source line (`shortLabel`, e.g. "Prelims 2024 · GS I · Q18"), with the full label in `aria-label`/`title`. |
| No "official", no promised rank, selection or score | No "official" in user copy. The cut-off line reads "you're above / X short of that pace on these 5". That is a comparison, not a promise. The old "Questions like these decide who makes the 14,161" line is gone. |
| Owner anonymous | No name in any changed file. |
| No invented statistics | The cut-off figures come only from `landing.cutoffs` entries with `verified: true`, with the exam body's source link (`cutoffsOf`, `scoreHtml`). The "Only 14,161 candidates" line and the `qualified` figure are no longer drawn. No "X% got it right" figure appears anywhere. |

## Findings

### 1. Spare questions are approved past papers with official keys and toughness 4, so the ad claim stays true (no action)

- **Rule:** FTC/CCPA truth in advertising (https://consumeraffairs.nic.in/ CCPA Guidelines for Prevention of Misleading Advertisement in Coaching Sector, 2024). The ad says "four more of the toughest questions UPSC has set since 2016" / "from MPSC's recent Prelims papers".
- **Where:** `packs/upsc-pre/pack.json` and `packs/mpsc-pre/pack.json` `landing.spare`; `core/landing.js:194-207` (`pool`, `pick`), `:470`.
- **What I verified:** all 8 spares have `origin: pyq`, `review.status: approved`, `difficulty.toughness: 4` (`level: hard`) and `provenance.pyq.key_source: official`, with source and key URLs:
  - UPSC: gs:he13q31amk (2024 GS I Q64), gs:7nwidbb6wu (2022 Q55), gs:lgpe8ba1zq (2024 Q36), gs:52t9sa9b7g (2021 Q7). All are "since 2016".
  - MPSC: gs:lpaa431h4v (2024 GS I Q1), mh-gs:92youetcn7 (2024 Q19), mh-gs:1a2ws840pe (2022 Q87), mh-gs:nhpe7wj0gj (2021 Q11). All are "recent".
- They are the same grade as the five: all UPSC five are toughness 4, and MPSC's five are one at 5 and four at 4. `pick()` always puts the ad's `?q=` question first, then adds four more, and the total stays five. `core/exam-packs.js` rejects a spare that duplicates one of the five. **Result:** with spares swapped in, the ad's "four more of the toughest" and "see your score with UPSC's negative marking against the 2025 General cut-off" stay true. The score card still shows the newest verified cut-off (UPSC 2025 General 92.66/200; MPSC 2026 Open General 98/200) and its source link.
- **Severity:** none (confirmation).

### 2. One UPSC spare carries an internal dispute note (note)

- **Where:** gs:lgpe8ba1zq (`content/gs/pyq-upsc-2024.jsonl`), `provenance.pyq.dispute`: "Hydrogel desiccants ... items 2 and 3 can be argued; UPSC's final key is (a) 1 only."
- **Risk:** low. The landing marks right or wrong by UPSC's own final key, so what it shows is literally true, and two of the approved five (q3i6t2e4ed, qkowxhupfd) already carry dispute notes. This is not a legal problem. The only point is that the v4 ad review stressed its ad item had "no dispute". If the owner wants landing items to be dispute-free, swap this spare.
- **Severity:** note.

### 3. Spares use the 2024 papers (note, owner's choice)

- **Where:** UPSC spares he13q31amk and lgpe8ba1zq; MPSC spares lpaa431h4v and 92youetcn7. The previous MPSC `_about` said the landing used 2017–2023 because "the latest three years are kept for full papers". That sentence is gone from the new `_about`.
- **Risk:** no legal issue. This is a product decision about whether recent years stay reserved for full timed papers.
- **Severity:** note.

### 4. Privacy notice matches what the code sends; one small wording gap (fix at next privacy edit)

- **Rule:** DPDP Act 2023 s.5 (notice), GDPR art. 13 (accuracy of the notice). Source: https://www.meity.gov.in/data-protection-framework
- **Matches:** the new bare counts send only `{type, path, device, country, exam, value}` (`track.js` `event()`). `value` is an integer from 0 to 99, kept only for the six VALUED types, and the server clamps it again (`site_jnum(p->'value', 99)`). Referrer and UTM tags are attached only to a page load's first `page_view` (`landingInfo()`), never to the new events. That matches "no UTM or source is attached". The bare `once()` dedupe is an in-memory Set: nothing is written to the browser, as the notice says. The server keeps only the India day for bare rows (no minute) and no session, language, returning or own flag, and the table check `site_events_bare` enforces this. The existing 90-day / 25-month retention covers the new types (the purge is by day, not by type). `PRIVACY_UPDATED` is 2026-12-02, and the hash test passes.
- **Gap:** the notice says the landing counts "a sign-up button there pressed". For a browser that remembers an account, `lp_signup_click` also counts the **Sign in** buttons ("Sign in to see why", the slim bar's "Sign in"; `core/landing.js:240, 253`, both carry `data-lp-cta`).
- **Risk:** minimal. The count carries no personal data either way.
- **Fix:** at the next privacy edit, write "a sign-up or sign-in button there pressed".
- **Severity:** fix soon (low).

### 5. admin_landing_funnel is admin-only and returns aggregates only (no action)

- **Where:** `supabase/migrations/20261210000001_landing_funnel.sql`, the end of the file.
- **Verified:**
  - The function is `security definer` with `set search_path = ''`. Its first statement is `perform public.admin_require()`, which raises `not_admin` unless `is_content_admin()` and `admin_aal_ok()` both pass (two-step login; defined in `20261123000001_acquisition.sql`, execute revoked from public, anon and authenticated).
  - The date range is checked by `admin_check_range`. `p_device` is allow-listed and parameterised, and `backend.js` validates it again (`ADMIN_DEVICES`).
  - Grants: `revoke ... from public, anon; grant ... to authenticated`, the same pattern as the other admin RPCs.
  - It returns only `loads` and `{'<type>:<value>': count}` totals. It has no per-row data, session IDs or paths.
  - The redefined `track_event()` and `site_rollup_rows()` use `create or replace`, which keeps their existing ACLs (`site_rollup_rows` and `site_rows` stay revoked from anon and authenticated).
  - Test confirmation: anon gets "permission denied", and a signed-in student gets "not_admin".
- **Severity:** none (confirmation).

### 6. A bare signup_created count on a very quiet day (note, no action)

- **Where:** `account.js` (signup_created value 1 or 2).
- **Risk:** on a day with a single sign-up, an admin could match that day's one `signup_created` count (day, exam, device, country, email/Google) to the one new account. It reveals nothing the account record doesn't already hold, and the existing bare `signup_submitted` has the same property. I don't consider this a real legal problem. It is recorded only because the notice says "no count can be linked ... to you".
- **Severity:** note.

### 7. Trademarks and footer (no action)

- The landing is only on /upsc-pre/ and /mpsc-pre/, which use no SAT/PSAT/College Board marks. The footer (`.eh-foot`, `index.html:478`) is still drawn on the landing at 12px, with its notice line and the Privacy and Trademarks links. College Board's guidelines set no minimum text size, and under the owner's rule the College Board/NMSC footnote is required only on pages that use SAT marks. Nothing in the diff adds a mark, "official", or a logo.
- **Severity:** none.

## External requests found

No new external requests. The diff adds no new domain, script, font, pixel or SDK, and the added lines contain no URL. The cut-off "Source" link (upsc.gov.in / mpsc.gov.in) already existed. It opens only on click, with `rel="noopener noreferrer"`. The counts still go only to the app's own Supabase `track_event` endpoint (`credentials: "omit"`, `referrerPolicy: "origin"`).

## Open questions for the owner

1. Should landing questions be dispute-free (finding 2)? If yes, replace spare gs:lgpe8ba1zq.
2. Are 2024 papers acceptable as landing spares, or do the latest three years stay reserved for full papers (finding 3)?
3. Deploy order (not a compliance issue): the migration is not applied anywhere. Until the owner runs `supabase db push`, the server refuses the new event types (`track_event` returns 'invalid') and the admin panel says it "doesn't count the landing's steps yet". Nothing leaks either way.

## Delta 237637e1 (2026-12-03)

**Verdict: GO** (CLEAR WITH NOTES). No BLOCK and no fix-soon items.

**Scope:** `git diff 716c3311 237637e1` on `landing-fit` (60cbb4fb, 237637e1): `admin.html`, `admin.js`, `core/landing.js`, `index.html`, `packs/registry.js`, `packs/upsc-pre/pack.{js,json}`, `privacy.html`, `styles.css`, `sw.js`, `supabase/migrations/20261210000001_landing_funnel.sql`, and eight test files. Re-ran offline: `landing-funnel-sql-test` (16/16), `landing-funnel-test` (34/34), `phase4c-unit-test` (276/276).

### D1. Privacy notice vs. what is stored, now that path is in the rollup (no action)

- **Rule:** DPDP Act 2023 s.5 (notice); GDPR art. 13. Source: https://www.meity.gov.in/data-protection-framework
- **Change:** `site_rollup_rows()` now keys the `landing` metric as `<type>:<value>|<device>|<path>` and adds landed page loads (`page_view` with value 1) to it.
- **Matches:** the notice already lists "the page's address (without anything after "?" except our campaign tags)" for every anonymous count, and the rollup already kept path for page views (the `path` metric in `20261208000001_funnel_steps.sql`). The `page_view` landing mark (value 1) is also not new: it comes from that earlier migration. Daily totals are still counts per day, device and path, with no tab numbers, so "daily totals, which don't include the tabs' random numbers, for 25 months" still holds. No new field, storage, or retention period.
- **Finding 4 closed:** `privacy.html:87` now says "a sign-up or sign-in button there pressed" and "which sign-up or sign-in button". The privacy pin test was updated and the date was kept, which is right for a wording correction.

### D2. admin_landing_funnel stays admin-only; p_paths is validated (no action)

- **Where:** the end of `20261210000001_landing_funnel.sql`.
- **Verified:** it is still `security definer` with `search_path = ''`, and `perform public.admin_require()` is still its first statement (admin role plus two-step session). `p_paths` must be non-null, hold 1 to 20 entries, and each entry must match `^/[a-z0-9/_.-]{0,80}$`; anything else raises `invalid filter` (22023). It is used only as an `= any(p_paths)` equality filter on a bound array, so it can't inject SQL. Grants moved to the new signature `(date, date, boolean, text, text[])`: revoked from public and anon, granted to authenticated. Output is still aggregates only; the new `paths` key just echoes the filter. The test confirms that anon has no execute and a student gets `not_admin`.
- **Note:** the migration header says it is applied nowhere, so no orphaned 4-argument overload exists. If a scratch database ever applied the 716c3311 version, drop `admin_landing_funnel(date, date, boolean, text)` there (it is still admin-gated, so this is not a leak).

### D3. Replacement spare gs:w27trq5z1x (no action)

- **Record:** `content/gs/pyq-upsc-2021.jsonl`. UPSC CS(P) 2021, GS Paper I, series A, Q63 (moringa and tamarind statements), `origin: pyq`.
- **Checked:** `review.status` approved (owner, 2026-11-22). `key_source: official`, with the UPSC answer-key URL (Internet Archive copy). `difficulty.toughness` 4 (the toughest grade). `notes` empty, no dispute, `fig` null, `retired` null. The key is option 2, "3, 4 and 5", and the explanation agrees with it. The question is labelled with its year and paper (owner rule: past papers). The disputed gs:lgpe8ba1zq is no longer in either pack's landing list. The new unit check enforces "approved, toughness 4, official key, no figure, no dispute note" for every spare. Finding 2 is closed and open question 1 is resolved.
- **Limit:** I couldn't fetch the archived answer-key PDF from this environment, so the key is checked against the bank record (`key_source: official`), not re-read from the PDF.

### D4. New copy against the owner's rules (no action)

- New visible strings: "Show question ▾" / "Hide question ▴" (landing). Admin-only labels: "Page loads of the landing pages", "Sign-up or sign-in taps, all buttons ...", "Taps on the slim bar's button", and the funnel note. None of them says "official", promises a score or rank, downplays coverage, or adds an age, 18+, "not affiliated" or coverage line. No SAT, PSAT or College Board mark is added.
- Folded options keep their text for screen readers (visually hidden, not removed), and nothing is cut off with an ellipsis, so no answer text is shown misleadingly truncated.
- The 400 ms tap guard is UI only. It sends no new event and collects no data.

### External requests (delta)

None added. The diff has no new domain, script, font, pixel, SDK or URL.

### Open questions (delta)

- Open question 2 (2024 papers as landing spares) still stands. Open question 3 (deploy order: the owner runs `supabase db push` for 20261210000001) still stands, now with the 5-argument signature.
