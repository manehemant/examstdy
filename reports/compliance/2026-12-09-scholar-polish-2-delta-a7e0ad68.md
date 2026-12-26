# Compliance review: scholar-polish-2 (backlog 0c), delta 5f7a6163..a7e0ad68

**Verdict: PASS** for the exact delta 5f7a6163..a7e0ad68 (branch `scholar-polish-2`). No blocking findings. Five notes, none of which need a code change before release. On the reviewer's own scale this is CLEAR WITH NOTES.

- **Reviewer:** satprep-compliance-reviewer
- **Date:** 2026-12-09
- **Base:** production 5f7a6163 (passed in `reports/compliance/2026-12-09-scholar-followup-delta-8792eea4.md`)
- **Rules applied:** ExamStdy owner rules of 2026-11-21 (lean compliance, no disclaimers, no downplaying, never "official", no score/rank/selection promises, India-only sign-ups with 13 to 17 via a parent, no age prompts, founder anonymous), DPDP notice accuracy, College Board mark rules.

This review flags compliance risks. It is not legal advice.

## Scope

- `git diff 5f7a6163 a7e0ad68`: `account.js`, `backend.js`, `core/i18n.js`, `core/landing.js`, `core/strings.js`, `index.html`, `privacy.html`, `styles.css`, `sw.js`, `admin.html` (version pins). Tests and reports read for intent only.
- No change to `supabase/` (functions, migrations, `brand.js`), `config.js`, `consent.js` or `parent.js`.
- Supporting code read at a7e0ad68: `parent.js` `birthHtml`/birth submit/`errText`, `backend.js` `minorAccounts`/`birthYearError`/`updateMyBirthYear` (server and mock), `account.js` `held`/`enterFamily`/`enterParent`, `config.js` FEATURES, `privacy.html` rows 42, 63, 119, 178.
- History: `reports/compliance/2026-12-08-msse-polish-delta-654bdb64.md` (N1) and the 8792eea4 review (N4). `reports/compliance/2026-12-08-msse-polish-delta-a2deebd8.md` does not exist on `origin/msse-polish-2`.

## Focus checks

### 1. Privacy notice birth-year row (`privacy.html:63`): accurate
- New text: "To correct your birth year, email privacy@examstdy.com (on a parent account you can also change it on the parent page). Your country can't be changed."
- **Settings:** the `#acctBirth` box, its picker and `renderBirthYear` are gone (`index.html`, `account.js`, `styles.css`). A stored year shows read-only in the account line ("born 1990", `account.js` `renderMeta`). No other caller of `updateMyBirthYear` exists outside `parent.js`. So "email privacy@" is the only route for a student account. True.
- **Parent page:** `parent.js:361-371` still renders "Birth year: … Edit" with adult years only (now-19 to now-100), submitting through `backend.updateMyBirthYear` (`parent.js:564-570`). The parent page is reachable because production has `FEATURES.minorAccounts: true` (`config.js:111`) and a parent account goes `enterFamily` → `enterParent`. True.
- **Country:** still not editable anywhere. True.
- **Record of changes / 24 months / data download:** unchanged in code and text.
- The right to correct is still met through the email route, consistent with row 178 ("For anything else, email …; we reply within 30 days").
- This closes N4 of the 8792eea4 review and N1 of 654bdb64.

### 2. PRIVACY_UPDATED staying 2026-12-09: acceptable
- `brand.js:42` is `"2026-12-09"`, today, and the notice change is made today. "Last updated" is a factual statement and stays true. No law or notice text requires a different date for a second same-day edit, and the notice makes no prior-notification promise for changes of this kind. The parental consent notice version (`2026-12-a`) covers the children's consent text, which this change does not touch, so no re-consent is triggered.
- Condition: see N1.

### 3. Children and DPDP: no age or birth-year prompt left for students in this delta
- The only student-facing birth-year control is removed, including its client-side line "If your birth year is wrong and you're under 18, email …".
- `MINOR_YEAR_TEXT` (`backend.js:281`) is now "To change your birth year, email privacy@examstdy.com." with no age. It is reachable only from the parent page, and only if the server refuses a year (`parent.js:180`).
- The parent page's own "Edit" and the "My child is between 13 and 17" checkbox are parent-facing, unchanged, and part of the parental-consent flow. Not a student prompt.
- Pre-existing age wording elsewhere in `account.js`/`backend.js` (the parent sign-up "18 or older" check, the `adults-only` error, the held screen for legacy under-18 accounts) is unchanged by this delta and was reviewed before. Nothing new reaches a student.
- New strings add no age, 18+ or under-18 wording.

### 4. Public wording: OK
- Trademarks link centring (`styles.css` `.auth-tm`): layout only, link text unchanged. No new disclaimer added or required.
- Marathi strings (`core/strings.js`): `plan.set1Medium/Hard/Mixed` ("१ प्रश्नाचा संच"), `acct.contactOne`, `acct.contactPh` ("ईमेल पत्ता"); removal of a dead duplicate `set.medium`. None contains "official", a score/rank/selection promise, downplaying, or a personal name.
- `core/landing.js` `keepNumbers` only swaps a space for a no-break space in labels already shown (year and paper labels stay intact, as the past-paper rule needs).
- `core/i18n.js` changes are matching logic only; the "Why ExamStdy" link is restored to Marathi, no new copy.

### 5. Trademark use: none in changed copy
- No SAT, PSAT, College Board, ETS or other mark appears in any added line. No footnote change needed.

## Findings

No blocking findings.

- **N1 (note): date condition.** PRIVACY_UPDATED 2026-12-09 is right only if a7e0ad68 goes live on 2026-12-09. If the deploy slips to a later day, move PRIVACY_UPDATED to the go-live date in the same release, or the notice will show a date before its text was published. Source: DPDP Act 2023, s.5 notice (https://www.meity.gov.in/data-protection-framework).
- **N2 (note): parent-page sentence depends on a flag.** The parenthetical in row 63 is true while `FEATURES.minorAccounts` is on (`config.js:111`). If parent accounts are ever switched off, this sentence and the other parent-account rows must change in that same release.
- **N3 (note, carried from the developer's follow-ups): server text.** `update_my_birth_year()` still raises an exception naming the age (`supabase/migrations/20261202000001_birth_year_edit.sql:64`). The client always replaces it with `MINOR_YEAR_TEXT`, so no user sees it. No action for this release.
- **N4 (note): needs-owner B.** The functions' copy of `brand.js` awaiting an owner deploy is not touched by this delta. The privacy page reads the static `brand.js?v=27`, so the date it shows does not depend on that deploy.
- **N5 (note, outside the delta): "Coming soon" on the parent page.** `parent.js:221` ("Coming soon: Indian law will ask us …") and `privacy.html:119` ("Identity check coming.") are pre-existing and describe an upcoming legal step for parents, not product coverage. They are not the downplaying the owner rule bans. No action.

## External requests found

None new. The delta adds no external origin, script, font, pixel, beacon or `fetch`. `Intl.DisplayNames` runs locally. All `<script>`/`<link>` changes are same-origin `?v=` bumps (styles.css v76, backend.js v54, strings.js v10, i18n.js v5, landing.js v6, account.js v51; SHELL_VERSION 131). The inventory stays as in the 2026-12-08 report: Supabase (Mumbai) for auth, sync and first-party counts; Desmos for paused SAT/JEE practice only.

## Open questions for the owner

None blocking. Confirm the go-live date for N1.
