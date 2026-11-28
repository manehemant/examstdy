# Compliance review r2: signup-first (61649de) and sign-up-first marketing drafts

- **Date:** 2026-11-21
- **Verdict, code:** **GO** for exact commit 61649de, on the three release conditions below.
- **Verdict, marketing:** **GO** for the four v2 ad specs and their artwork, the 2026-11-22 pinned post and the new Facebook cover. **GO WITH CHANGES** for `2026-11-22-signup-first-copy-changes.md`: the DM template and three other lines must change (M1).
- **Scope:** `git diff 0ac562f..61649de` (privacy.html, account.js, index.html, core/runner.js, core/workspace.js, core/mock.js, script.js, consent.js, backend.js, supabase/functions/family/index.ts, migration 20261205000001_india_signups.sql, checkout.html, version bumps). Scan of added lines for external requests. config.js at 61649de (`minorAccounts: true` in production). Preview hook, plus core/preview.js on branch preview-link (568ce6a) for context. marketing/examstdy/ads/specs/*-2612-{fb,ig}.v2.json and v2 artwork; posts/2026-11-22-pinned-signup/ (image, both captions, alt text, post.json); assets/fb-cover-signup-1702x630.png; 2026-11-22-signup-first-copy-changes.md.

This is not legal advice, and nothing here declares the release legally safe. Following the owner's guidance of 2026-11-21, it raises only real problems with a clear consequence.

## Release conditions (code)

1. **The migration ships with the front end.** `20261205000001_india_signups.sql` must be applied to production in the same deploy. Without it, the server still accepts a non-India sign-up through the API, and the privacy notice's "Outside India: new accounts aren't open yet" becomes untrue. Check that the production migration timestamps sort before it.
2. **The date in the notice must match the deploy date.** privacy.html says "before 21 November 2026" in five places, and `PRIVACY_UPDATED` is 2026-11-21. If the deploy lands on a later day, change all of them to the deploy date, because the trial and device-guest practice stay live until then. Also update the pinned hash.
3. **The live pinned post and the Facebook cover are swapped at deploy, and the ads stay paused** until the v2 specs replace the v1 text (earlier conditions C2 and C3, still in force). Use the new drafts reviewed below.

## Findings

**privacy.html: accurate against the code.** No change needed. I checked each changed row:
- **Short version and Under-18 section, including "Outside India":** the region check runs before the age is looked at, and nothing is kept (account.js age, signup and complete handlers). Google and email-link sign-ins are deleted (`dropUnfinished`). The database trigger fires only on a profile's first birth year and country, or on a country change, so existing non-India accounts keep working, as the notice says.
- **Birth-year row:** accurate.
- **Exam requests:** "own account, not a child profile" matches `who.kind === "adult"`.
- **Plans:** "account holder aged 18 or over (for a child profile, by the parent)" matches the checkout ticks.
- **Ad links:** accurate.
- **"Practising without an account":** the "Remove it from this device" button now exists (`device-remove`).
- **`satprep:weak-levels`:** "or, for a child, when their practice ends" is now true, because `forgetPersonLists()` runs when a child's practice ends and in `putAside`.
- **Content planning, reports, security:** wording only, with no change in substance.

**App copy:** no issues. This covers the region panel, the account.js and backend.js errors, the family function, `under18Line`, the home note and the SAT card. All of it is true while `minorAccounts` is on in production. Nothing reads as adult-only, and none of it asks a minor for data.

**Preview bypass:** no issue. core/preview.js is not in 61649de, so the hook is dormant. Someone could define `EXAMSTDY_PREVIEW` in devtools and reach practice. That would run in guest mode, where progress writes are dropped and `satprep:guest` is no longer written, so nothing about them is collected or sent. Re-check the hook when preview-link merges. As read at 568ce6a, it is owner-only through a token hash, and tracking is refused while it is on.

**The three tick boxes, unchanged:** fine as they are. The parent-or-guardian tick, the checkout "I'm 18 or older, and I'm paying…" tick and the Settings birth-year message are statements by the person consenting or paying. They support parental consent under DPDP s.9 and the payer's capacity to contract, which minors lack under India's Contract Act. They make no claim about who may use ExamStdy.

**External requests:** the diff adds none. Production is unchanged from the 92e95aa scan in reports/compliance/2026-11-21-signup-first.md.

## Marketing

**v2 ad specs (UPSC and MPSC, FB and IG) and v2 artwork:** GO.
- Targeting is India only, ages 19 to 38 and 21 to 35, which is within Meta's teen limits.
- The coverage disclosure, the non-affiliation line, "free account, no card needed" (true while `plans: false`) and "medium to hard" are all present.
- There are no counts and no "a day".
- The tool changes and the Maharashtra region key noted in the drafts are operational, not compliance items.

**Pinned post (2026-11-22-pinned-signup) and FB cover (fb-cover-signup), with the A2 cover alt text:** GO.

**M1: 2026-11-22-signup-first-copy-changes.md must change before use.** The adult-only lines contradict the owner's decision of 2026-11-21. The DM's stated reason is also wrong: `minorAccounts` is **on** in production, not off. Replace the following:

- **B, line 269 (DM to someone under 18).** Replace with:
  > Thanks for writing. ExamStdy accounts are open to students in India for now. If you're 13 to 17, a parent or guardian can sign up at examstdy.com and add you to their account.
- **B, line 256 (public reply to someone under 18).** Replace with:
  > Accounts are open to students in India for now. If you're 13 to 17, a parent or guardian can add you to their account.
- **A3, About paragraph 1.** Replace "Accounts are for students aged 18 and over." with:
  > Accounts are open to students in India for now.
- **B, lines 173 and 194, and the "No 18+" bullet at the top.** Drop "Accounts are for students aged 18 and over" and "stays on ads… About… DM replies". The landing page no longer shows that line, and the v2 ads don't carry it.
- **Section C1.** Superseded by the v2 specs. Mark it as not to be used.

## Open questions

None new. Q1 to Q4 from the earlier report stand.
