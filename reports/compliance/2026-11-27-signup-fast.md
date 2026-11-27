# Compliance review: sign-up release `signup-fast` (2026-11-27)

This is a compliance review, not legal advice. Nothing here declares the release legally safe.

## Verdict: CLEAR WITH NOTES (GO)

Nothing blocks this release under the owner's lean rules (2026-11-21). Two "fix soon" items should go in this release or the next one, because both are cheap:
- **F1.** On the one-screen sign-up, the Google button works before a birth year is typed.
- **F2.** Two sentences now say we "never ask" or "don't ask" a student for their email. The one screen does ask for it.

## Scope

- Branch `signup-fast`, head `d7c535af`. Diff against production `5172f2c1`, which is 57 code and test files plus 2,452 regenerated `content-dist/q/*.json` payloads.
- Read in full: `account.js`, `backend.js`, `core/qlink.js`, `core/inapp.js`, `core/workspace.js`, `track.js`, `index.html` (the sign-up, parent-needed, parent-signup and check-email panels), `privacy.html`, `tools/build-content.js` (linkPayload), `supabase/migrations/20261208000001_funnel_steps.sql`, `sw.js`, `render.yaml`, `brand.js`, `trademarks/index.html` and `CLAUDE.md`.
- Also scanned for external requests: `index.html`, `sw.js`, `manifest.webmanifest`, the root and `core/` scripts and the pack scripts.
- Not in scope: ad and post creative.

## Findings

### F1. On the one-screen sign-up, Google works before the age is known (fix soon, not blocking)

- **Rule:**
  - DPDP Act 2023 s.9(1): verifiable parental consent is needed before processing a child's data. The sections that impose obligations commence on 13 May 2027 under the November 2025 notification; please confirm that date.
  - COPPA, 16 CFR 312.2, "mixed audience": no personal information may be collected from any visitor before age information is collected (https://www.law.cornell.edu/cfr/text/16/312.2; amended rule https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule).
- **Where:**
  - `index.html` signup panel: "Sign up with Google" and Google's own button sit above the email and birth-year fields.
  - `account.js` `actions.google` (about line 754) and `gisCallback` (about line 520): neither reads the typed birth year or country before calling `backend.signInWithGoogle()` or `signInWithIdToken`.
  - Before this release, the sign-up panel could only be reached after an adult year on the separate "age" panel (the removed `to = "age"` redirect, the old line 675).
- **Risk:**
  - A 13–17-year-old in India in an ordinary browser can tap Google first. Their Google email, plus the ad tags and `?q=&qa=` in the redirect, then reach Supabase, and an auth user is created before the parent route.
  - The "complete" panel then deletes that account (`dropUnfinished`), with a server sweep after a day (privacy.html line 103 already says this).
  - So for the **Google path**, "nothing sent before consent" no longer holds. It does hold for the **email path**.
  - In-app browsers have no Google at all (`core/inapp.js`), and most ad clicks arrive there. So the exposure is mainly organic and desktop traffic.
  - The same behaviour already existed on the sign-in panel's Google button. This release makes it the main sign-up path.
  - It is not a breach in India today, because DPDP s.9 is not yet in force. In the US it is a live COPPA mixed-audience issue, limited by India-only sign-ups.
- **Fix (about 30 lines and a test):**
  - When `from === "signup"`, in `actions.google`, and in `gisCallback` before `signInWithIdToken`, run the same checks as the email submit first:
    - no valid 4-digit year: "Enter the year you were born first";
    - outside India: the region panel;
    - under 18: `forget()` and `showUnderage`, and the credential is discarded.
  - Only an adult in India continues, and then `adultEntered = true`.
  - Google's popup still runs, but that is Google processing its own user; nothing reaches our server.
  - This doesn't reveal the age threshold before submission, so the age screen stays neutral.
- **Cost of leaving it:** none in India until 13 May 2027, but it must be fixed before then. It is cheap to fix now and doesn't affect ad conversions (no Google in in-app browsers).

### F2. "We never ask for your email" is now literally false (fix soon)

- **Rule:** an honest privacy notice (owner's listed limit; DPDP s.5 notice; FTC s.5 deception).
- **Where:**
  - `account.js` `showUnderage` (about lines 715–719): "They sign up and add you with a PIN; we never ask for your email or phone."
  - `privacy.html` line 101: "Under 13, or under 18 until a parent adds you: we don't create an account, don't ask for your email and don't keep your birth year."
- **Risk:** the one screen now asks every visitor for an email before the age is checked. The email is cleared (`forget()`) and never sent, but it is asked for.
- **Fix:** keep the meaning and make it accurate. Suggested wording:
  - **Panel:** "They sign up and add you with a PIN. We've cleared the email you typed and never keep a student's email or phone."
  - **privacy.html:** "we don't create an account, and the email and birth year typed on the sign-up screen are cleared, never sent to us or kept."
  - Then update PRIVACY_UPDATED and the pinned hash.

### F3. Guests see answer keys, including 320 "solved" keys (advisory)

- **Rule:** the "no 'official'" hard limit; consumer-protection misleading-claims rules (Consumer Protection Act 2019 s.2(28); CCPA coaching guidelines 2024).
- **Where:**
  - `core/qlink.js` `choose()`: "Correct: B is the answer." / "Not quite. You chose A; the answer is B."
  - The card is headed by the paper label (core/pyq.js labelFor).
- **Counts:**
  - In this worktree's content files, the 2,452 link payloads break down as 1,865 `official`, 135 `official-copy`, 132 `official-provisional` and **320 `solved`**.
  - The brief says 491. The difference may come from items listed under both packs, or from a different count; worth a quick check.
  - Disputed keys are excluded (`linkPayload`), which is right.
- **Assessment:**
  - No "official" wording appears anywhere on the guest card, so the hard limit is not crossed.
  - Showing a solved key to guests raises no separate legal issue, provided it is right.
  - The weak point: signed-in practice says "Marked here by our solved key." (core/pyq.js line 337), but the guest card states the answer as fact under an official paper label. If a solved key is wrong, that is a false statement on an ad landing page.
- **Suggestion:**
  - Carry `key_source` in the payload. Show the same one-line source practice uses, for `solved` and `official-provisional` only. That is accurate, not downplaying.
  - Keep the 320 solved items out of ads or posts that say "official answer".
  - Not blocking.

### F4. Dropping the "hand them the device" note (P2 F8 rec. 1) is acceptable (note)

- **Source:** `reports/compliance/2026-11-16-p2-release.md` F8.
- F8 was a small UX recommendation, not a legal requirement. The protections that matter are still there:
  - The parent signs up with their own email, which is confirmed.
  - The birth year must be an adult's, and it isn't prefilled (`prefillParentSignup` prefills only the country).
  - There is the "I'm a parent or legal guardian, I'm 18 or older" box and the notice and version.
  - The child-consent email goes out when each child is added.
- The new "How a parent adds you" link to `privacy.html#parents` (the anchor exists) replaces the removed explanation.
- The DigiLocker or identity check still waits for the lawyer (existing open item).

### F5. The age screen stays neutral with a typed year (note)

- **Rule:** 16 CFR 312.2: a "neutral manner that does not default to a set age or encourage visitors to falsify age information".
- **Checks:**
  - The year is typed, with placeholder "YYYY", no default and no list. Digits only, 4 at most.
  - Nothing on the form states a threshold before submission ("Your birth year and country set up your account as the law requires.").
  - The error for a year outside the valid range is generic, and the range runs from 5 to 100 years old (`consent.js` MIN_AGE 5). So typing a young year doesn't reveal any lower limit that matters.
  - After an under-18 year, the email, password and year are cleared.
  - The qlink card's line changed to "Open to students in India." with no age, which is consistent.
- **Residual:** someone can go back and type a different year. That is the owner's 2026-11-19 decision. The FTC FAQ suggests preventing it, but that is guidance, not the Rule. Note only.
- The grade field appears only for SAT and PSAT. It isn't used for age and has no default (`Choose…`). Fine.

### F6. The question ID and choice in the email link (`?q=&qa=`) are fine under DPDP (note, plus one small disclosure gap)

- **Where:** `backend.js` `questionParams` and `acqQuery`.
- **Who it applies to:**
  - **Adult self-sign-ups:** it is added through `returnUrl()`.
  - **Minors:** the `minor` and `minorSignups` cases use `returnBase()`, with no query. In any case, a minor never reaches `signUp`.
  - **Parents:** they use `siteUrl()`, so the child's intent never rides in a parent's email. Good.
- **What it carries:** only a public question ID and the digits 0–3 or "n". It is the adult's own data, for a stated purpose, and the data is minimal. privacy.html (row "Before you sign up") now discloses it.
- **Small gap:** the same parameters also go into the Google OAuth `redirectTo` and the magic-link redirect, so Google, Supabase and Resend see them. The notice says this for the ad tags but not for the question.
- **Suggested addition:** add "(also in the address Google or our sign-in provider sends you back to)" to the new sentence. Advisory.

### F7. privacy.html matches the new counting (note)

- **track.js:** the three types are in `BARE`. `once()` keeps bare counts in an in-memory `Set` (nothing stored). `path()` drops the query, so `?q=` is never counted.
- **Sending is blocked** for preview, opt-out, DNT/GPC and a known minor (`minor-seen` is set by `showUnderage`). `signup_submitted` is skipped for an under-18 typed year (account.js about line 1000).
- **Migration:**
  - It allows the three types without a session only when lang, returning and own are null and false.
  - Bare rows keep the day only.
  - It has no new grants and no new columns.
- **privacy.html "Visit counts"** now lists "answers the question of one of our question links, opens the sign-up form, presses its button". That matches. (It slightly overstates: an under-18 press isn't counted. That is harmless.)
- PRIVACY_UPDATED is now 2026-11-27.

### F8. Hard limits and marks (note)

- **No "official" and no rank or score promise in the new copy:**
  - "Create your free account"
  - "Every answer explained, and your progress saved on every device"
  - "Sign up free to see why"
  - "And practise more UPSC past papers like this, every answer explained"
- "Every answer explained" checks out for the linked items: none of the 2,452 lacks an explanation.
- Question links cover only `upsc-pre` and `mpsc-pre`, so no SAT or PSAT marks appear on those pages. No mark copy changed. The footnote rule is untouched.
- There are no 18+ lines and no downplaying.

## External requests found

No new domains in this release. What's there now:

| Domain | Purpose | What it could receive |
|---|---|---|
| `*.supabase.co` (prod `oegcdncigoicbfofmocl`) | Auth, data, `track_event` | IP, UA; for an account: email, birth year, country; bare counts (day, path without query, exam, device, guessed country) |
| `accounts.google.com` (GIS script) | Google sign-in button on the sign-in and sign-up panels | IP, UA, Google cookies. **Now also loads on the sign-up panel before an age is typed** (before, only after an adult age step). It doesn't load for a known minor or in in-app browsers (new). Disclosed in privacy.html line 128. See open question 2. |
| `checkout.razorpay.com` | Payments (plans off in production) | Nothing until checkout |
| `www.desmos.com` | SAT math calculator | IP, UA on SAT math |
| Source links (upsc.gov.in, mpsc.gov.in, ets.org, ...) | Plain links in content | Nothing unless clicked |

`core/inapp.js` reads `navigator.userAgent` on the page only. It sends and stores nothing.

## Open questions for the owner or a lawyer

1. **F1 timing.** Fix the Google-before-age path in this release (recommended, cheap), or by 13 May 2027 at the latest? Please confirm the DPDP commencement date for ss.4–10 with the lawyer.
2. **GIS on the sign-up screen.** Google's script now loads on the main sign-up screen for visitors of unknown age in ordinary browsers. It was already disclosed for the sign-in screen. Is a third-party script before the age screen acceptable for the US (COPPA) while sign-ups are India-only? A lawyer's view would settle it. The alternative is to load GIS only after a valid adult year, and that needs a design that doesn't reveal the threshold.
3. **Solved-key count.** It is 320 here against 491 in the brief. Which list is current, and should the guest card label solved and provisional keys (F3)?

## Re-check a6715f89

**Verdict: CLEAR WITH NOTES (GO) against `a6715f89`.** Reviewed `git diff dcba0751..a6715f89`: account.js, core/qlink.js, core/pyq.js (export only), tools/build-content.js, privacy.html, styles.css, version bumps, tests, and the 2,452 regenerated `content-dist/q/*.json` payloads. No new external requests and no new data fields beyond `keySource`.

- **F1: resolved.** The new `signupGate()` (account.js about line 1012) holds the checks the email submit used to run. Those are a valid year, the country, region closed (`forget()`) and under 18 (`forget()` + `showUnderage`). The gate now runs first in `actions.google` when `from === "signup"`, so `signInWithGoogle()` never starts. It also runs in `gisCallback` before `signInWithIdToken`: a refused credential is dropped and the nonce is cleared. Nothing reaches Supabase until an adult in India is known. GIS stays popup-only (`auto_select: false`, no `prompt()`). Note: the sign-in panel's Google button is unchanged. That was the case before this release, and the "complete" panel plus the one-day sweep still cover it. Open question 2 (the GIS script loading before the age is typed) still stands.
- **F2: resolved.** The panel says "We never keep a student's email or phone." (started) and "We've cleared the email you typed and never keep a student's email or phone." (not started). privacy.html says "the email and birth year typed on the sign-up screen are cleared, never sent to us or kept." There is no "never ask" or "don't ask" left. The PRIVACY_PIN was re-pinned with the date kept at 2026-11-27, which is right because it is a same-day change before deploy. Note only: on the "started" path an email-link or Google sign-in did reach Supabase and is deleted at once (or by the one-day sweep). privacy.html discloses this, so "never keep" is accurate enough.
- **F3: resolved.** `linkPayload` maps `key_source` to `official` / `provisional` / `solved`. The counts are 2,000 / 132 / 320, which matches the 1,865 + 135, 132 and 320 recorded above. After an answer, the guest card adds `PYQ.markedBy()` for non-official keys only: "Marked here by our solved key." or "Marked here by <examiner>'s provisional key.". Official keys get no line, and no "official" wording was added. Disputed keys are still excluded.
- **F6: resolved.** The privacy.html row says the question and option are also in the return address from Google or the sign-in provider, so Google, Supabase and Resend see them.

Checks run: `tests/phase4c-unit-test.js` gave 276 passed and 0 failed, including the privacy pin. `tests/signup-fast-test.js` could not run in this worktree because puppeteer is not installed, so it was not run here. The tester's browser run (the new F1 tests) is still needed before deploy.
