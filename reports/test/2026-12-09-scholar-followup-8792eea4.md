# Test report: scholar follow-up @ 8792eea4

**Date:** 2026-12-09 (run 05:00-05:50 IST)
**Tester worktree:** `.claude/worktrees/sf-test`, HEAD `8792eea4777117eb6cc8112ce31b1ddfedf929b6`. `git status --short` and `git diff --stat 8792eea4` are both empty, so I tested exactly this commit.
**Base:** production 47a2a6f3 (`git diff 47a2a6f3 8792eea4`).
**Servers:** only in-process `tests/route-server.js` builds, on :5715 (suite) and :5731-5733 (my probes). Each was closed when its script ended. Port 5500 was not used.
**Screenshots:** `%TEMP%\sf-test-shots` (`C:\Users\anoop\AppData\Local\Temp\sf-test-shots`). Probe output is in `probe-out.json` in the same folder.

## Verdict: PASS (8792eea4)

Every item in the follow-up works in real Chrome:
- **M1:** no disclaimer line on the sign-in or sign-up screen.
- **M2:** a signed-out former user gets the Marathi home with their progress put away. Signing in again puts it back. Corrupted storage gets the Marathi sign-in screen.
- **Privacy notice:** updated, dated 2026-12-09.
- **L1-L6:** all fixed.

No finding blocks the release. There are two Low cosmetic notes and two Info notes.

## What changed
23 files, +574/-79. I read the full app diff:
- account.js, core/i18n.js, core/strings.js, core/workspace.js
- index.html, styles.css, privacy.html, brand.js, sw.js
- the registry and the msse-4/msse-7 pack.json/pack.js files
- brand.js/styles.css version bumps in admin, checkout, confirm, auth/confirm and trademarks

It matches `reports/dev/2026-12-09-scholar-followup.md`. `bank.js`, `questions.js` and the question data are untouched, so no positional IDs shift.

Two code points I checked:
- **account.js:1081:** the M2 branch drops `onExamPage()`, so `forVisitor()` now also runs at the root.
- **brand.js:** the `[data-tm-plain]` setter is removed. A grep finds no other `data-tm-plain` user, so no other page changes.

## Checks run

### Static
- `node --check`: no errors on account.js, core/i18n.js, core/strings.js, core/workspace.js, packs/registry.js, sw.js, brand.js, packs/msse-4/pack.js, packs/msse-7/pack.js and the two changed tests.
- Both pack.json files parse.
- Copy scan of the changed and new strings (`check.sent`, `check.sentChildren`, `check.signinLink`, `check.unconfirmed`, `check.again`, `sch.sub`), in en and mr:
  - none of coming soon, X of Y, official/अधिकृत, guarantee, rank, 18+, adult, birth, MSSE or easy;
  - every string has its Marathi.

### Suites
- `node tests/scholarship-only-test.js`: **523 passed, 0 failed**.
- `node tests/phase4c-unit-test.js` (changed): **276 passed, 0 failed**.

### My own browser probes (real Chrome, mock backend, fresh browser contexts)

**1. Sign-in and sign-up screens: no disclaimer, Marathi complete.**
- **Tested at:** 1366x768, 390x844, 360x640, 430x900 and 800x1280, switching mr -> en -> mr on each panel.
- **Disclaimer:** no match for `not affiliated|independent practice|स्वतंत्र सराव|संलग्न नाही|affiliat` on any panel. The footer shows only "ट्रेडमार्क आणि स्पष्टीकरणे →" / "Trademarks and disclaimers →".
- **"New to ExamStdy?":** reads "ExamStdy वर नवीन आहात? खाते उघडा" in Marathi and "New to ExamStdy? Create an account" in English. It switches back correctly after a mr -> en -> mr round trip.
- **No observer loop:** 0 DOM mutations in the 1.5 s after the switches, so the new doBrand path in the MutationObserver does not loop.
- **Latin words on Marathi panels:** only ExamStdy, Google, the "English" switch, and the demo-only "Open mock inbox" banner.
- **Errors:** no console errors and no failed local requests.

**2. M2 matrix (390x844 unless noted).**

| Stored state | `/` | `/msse-7/` |
|---|---|---|
| remembered account + owner tag, paused jee-main choice (suite: 390, 360, 1366) | Marathi home, visitor; progress moved to `satprep:stash:<id>`, owner `-` | not in suite |
| remembered + owner, **active msse-7 (not paused)** + SAT scores | Marathi home, visitor; all progress stashed | signed-out landing, nothing of the user's progress |
| remembered + owner, **corrupted** `xp.pf.enrol` / `sat-prep-scores` | Marathi home; the corrupted values stashed unchanged | landing |
| remembered + owner, saved English choice | English home (the saved choice wins) | English landing |
| corrupted `satprep:account` record | Marathi sign-in screen; storage untouched | Marathi sign-in screen |
| owner tag differs from the remembered account | Marathi sign-in screen; storage untouched | Marathi sign-in screen |
| no account, corrupted storage (suite) | Marathi sign-in screen | n/a |

No case raised a page error.

**3. Signing back in (mock backend, persisted).** `roundtrip.js` steps:
1. Google sign-in on the mock, then write `xp.msse-7.scores` and a paused `activeExam: jee-main`.
2. Sign out (session only), then reload `/`.
   - Result: Marathi home, visitor; scores and enrol null, stash present (`roundtrip-signedout-390x844.png`).
3. Press the footer Sign in.
   - Result: `lp_signup_click:31` fires; the screen shows the Marathi parents' wording.
4. Google sign-in again.
   - The stash is restored: scores and enrol are back, the stash is removed and the owner tag is set again.
   - The paused jee-main choice does not reopen; the signed-in scholarship home shows (`roundtrip-signedin-390x844.png`).

Limit: this ran on the mock backend only. The real Supabase sign-in was not exercised. By reading account.js, `restoreStash(uid)` runs on sign-in for the same uid and backend-independent, so the behaviour should be the same.

**4. Home at 1366x768, 390x844, 360x640, 430x900 and 800x1280, both languages.**
- **One screen:** scrollHeight equals the viewport height at every size, with no sideways scroll.
- **Type:**

| Element | 1366 | 800 | phones |
|---|---|---|---|
| Headline | 40px | 36px | 28px |
| Catalogue heading (L2: visible at every size, "शिष्यवृत्ती परीक्षा" / "Scholarship exams") | 28px | 28px | 28px |
| Body line | 19px | 19px | 19px |
| Card names / links | 19px / 18px | 19px / 18px | 19px / 18px |

- **L3 orphans:** I measured each card's text by rendered line, character by character. "(इयत्ता ७)" or "(Class 7)" sometimes wraps, but always as a whole. "→" always stays with the word before it ("paper →"). No line holds only "७)" or "→" (`home-mr-360x640.png`, `home-en-360x640.png`).
- **L4 Sign in button:** 44px tall on phones, inside the screen (bottom 626 of 640 at 360x640). It fires `lp_signup_click:31` at every size.
- **Overlaps:** none. The one hit at 360 en was the bounding box of a wrapped footer link; the screenshot shows no overlap.
- **L1:** "महाराष्ट्रातील" and "Maharashtra's" appear in the subline.
- **Copy:** no banned wording.

**5. L6: the check-email step in Marathi.**
- **"Email me a sign-in link":** "आम्ही … वर साइन इनची लिंक पाठवली आहे. …".
- **Sign-up:** "आम्ही … वर लिंक पाठवली आहे. तुमचा ईमेल पक्का करण्यासाठी ती उघडा; …".
- **Send again:** "पुन्हा पाठवली. ती यायला एखादे मिनिट लागू शकते." in Marathi, and "Sent again. …" in English. The email stays in Latin letters.
- **Double-click on "Create free account":** the inbox gets 1 email, not 2.

**6. Landings and paused pages (360x640, mr and en).**
- **L5 headlines:** /msse-4/ and /msse-7/ show the official names, e.g. "उच्च प्राथमिक शिष्यवृत्ती परीक्षा (इयत्ता ७): यातील किती प्रश्न तुमचे मूल सोडवू शकेल?" / "Upper Primary Scholarship Examination (Class 7): …".
- **Disclaimer:** none on either landing; no sideways scroll.
- **Paused exams:** /neet/ shows only the paused page, in both languages.
- **No page:** /sat/ and /gre/ return 404.

**7. privacy.html.**
- "Last updated: 2026-12-09"; `PRIVACY_UPDATED` is 2026-12-09.
- The paused-choice sentence is present ("…the choice is kept but no longer opens that exam…").
- The home page's Sign up/Sign in counts are described as anonymous, at most once per page load.

**8. Copy rules on the changed surfaces.**
- No "coming soon", "X of Y" or downplaying. The only "1 of 5" match is the landing's question counter "1 of 5" / "५ पैकी १", which is not a coverage claim.
- No "official", score or rank promise.
- No 18+, age or birth-year prompt on sign-up.
- "MSSE" is not user-visible.
- No owner identity.

## Findings

### Blocking
None.

### Low
**L-a: the sign-in and sign-up footer link is now off-centre.**
- **Steps:** open the sign-in screen at 1366x768 or 360x640.
- **What happens:** with the notice line gone, `.auth-tm` holds only "Trademarks and disclaimers →". The link still sits left-aligned in its 30-34rem box, so it is out of line with the centred "Privacy notice" link above.
- **Evidence:** `signin-en-1366x768.png`, `signup-mr-360x640.png`.
- **Fix:** cosmetic, e.g. `text-align: center` on `.auth-tm`.

**L-b: the landing meta line still breaks a number onto its own line.**
- **Where:** Marathi at 360x640, on /msse-7/.
- **What happens:** "… · प्रश्न" ends the first line and "३२" sits alone on the next. This is the same kind of orphan L3 fixed on the home cards.
- **Evidence:** `page-msse7-mr-360x640.png`.
- **Status:** already on production, not caused by this release.

### Info
- **I-1: dense phone footer.** The phone footer now shares its row with the Sign in button, so the 12px links wrap to 3 lines at 360-390 (2 at 430). They stay readable and nothing overlaps (`home-mr-360x640.png`). These are inline links, which the 24px target rule exempts.
- **I-2: wider M2 reach (expected).** Dropping `onExamPage()` means any signed-out browser that remembers an account and has a matching owner tag is put into visitor mode at `/`. That includes an active non-paused exam such as msse-7, whose progress is now stashed instead of showing the sign-in screen.
  - Restore works (check 3).
  - When the owner is already `-` (signed out cleanly), `forVisitor` clears no-one's leftover progress at the root too, as it already did on exam pages. I did not test whether visitor answers made in that state survive a later reload at `/`.

## Not run
- **Real Supabase sign-in:** a sign-in restoring stashed progress against the real backend needs live auth. Verified on the mock and by reading account.js only.
- **Other suites:** I did not re-run the suites outside scholarship-only and phase4c-unit; the developer reports running them all.
- **Upgrade path:** an old browser upgraded from 47a2a6f3 (service-worker shell 129 -> 130) was not tested.
- **Visitor answers after a clean sign-out:** whether answers made in visitor mode after a clean sign-out (owner `-`) survive a later root reload (I-2).
- **Mobile Safari and in-app browsers:** Chrome only.
