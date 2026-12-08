# Scholar follow-up (backlog item 0b): developer handover

**Date:** 2026-12-09
**Branch / worktree:** `scholar-followup`, `.claude/worktrees/scholar-followup`, from `origin/deploy-scholarship-only` @ 3f8a05af (production 47a2a6f3 plus the deploy report).
**Static only.** No migration and no edge-function deploy needed. The only file under `supabase/` that changed is `_shared/brand.js` (`PRIVACY_UPDATED`, and the page-only `apply()` loses its now-unused `[data-tm-plain]` fill). The functions read neither, and the pages load brand.js as a static file (`?v=27`).
**Not touched:** `bank.js`, `questions.js`, `content/`, `supabase/migrations/`, edge-function code. No question IDs shift, so saved mistake banks are unaffected. bank.js size and question count are unchanged.

## What changed, per item

### 1. Sign-in/sign-up screen: the "not affiliated" line is gone (tester M1, compliance N1)
- `index.html:296-298`: the `[data-tm-line data-tm-plain]` span is removed from `#authScreen`. Its footer keeps only the "Trademarks and disclaimers →" link. Nothing replaces the line.
- `supabase/functions/_shared/brand.js:139-140`: `apply()` no longer fills `[data-tm-plain]`, because no element carries it now. The comment at `:89-93` is updated. `TM_LINE` stays: it is still used by `trademarkLine` (emails, SAT footers) and `trademarkShortLine` (core/workspace.js syncFooter for non-scholarship exams). The edge functions never call `apply()` (templates.js imports brand.js only for `SATPREP_BRAND`), so this is client-only.
- `core/strings.js` `tm.short` / `tm.shortWith` stay. syncFooter still uses them for any non-scholarship exam's footer; none is on offer now.
- Tests: `tests/phase4c-unit-test.js:736-743` now asserts that the auth markup has no `data-tm-line`/`data-tm-plain`, no "not affiliated"/"independent practice site", and keeps the Trademarks link. `tests/scholarship-only-test.js` checks it in the markup (unit, M1) and on the rendered sign-in screen in every new sign-in check (`checkSignin`).

### 2. Signed-out former user at `/` is Marathi-first (tester M2)
Two parts:
- **Lands on the Marathi scholarship home** (`account.js:1073-1081`). A browser that remembers an account but is signed out already got the visitor page on an exam's path or a question link, with its progress set aside first (`forVisitor()`: stashed under the account's own id, restored on that account's next sign-in here). That same branch now also applies at the root: such a visitor gets the scholarship home, in Marathi, with Sign in on it. This keeps the privacy rule: `forVisitor()` puts the former user's progress away before any app script runs, so nothing of theirs is readable on the page, and nothing is lost. The header comment at `account.js:52-56` is updated to match.
- **The sign-in screen itself is Marathi in a new tab** (`core/i18n.js:122-134, 364, 428`; `index.html:1-5`). Before the app's scripts load, i18n only knew the language of the exam last open in this tab (sessionStorage), so a new tab's sign-in screen was English. `index.html` now states the site's shared default, `<html data-site-lang="mr" data-site-parents>`, and i18n's new `siteHint()` uses it when nothing is remembered. This is what `site()` computes from the registry once it loads. `tests/scholarship-only-test.js` fails if the two ever disagree (for example when an English exam is un-paused). A saved English choice still wins. A suite that brings the paused exams back (`SATPREP_TEST_HOOK.paused === false`) gets no hint, as `site()` would give English.
- **Which cases go where:**
  - remembered account + owner tag = that account (tester's `xp.pf.enrol` with jee-main, or SAT keys): Marathi home.
  - owner tag "-" (left after a sign-out): Marathi home. That progress is no one's, so it is cleared, as `forVisitor()`/`enterApp` already do.
  - progress with no owner tag (from before accounts), or corrupted storage (bad JSON in `xp.pf.enrol` and SAT keys): the sign-in screen, unchanged, now in Marathi with the parents' wording, and storage untouched. Visitor mode can't set that progress aside safely, which is the existing privacy rule.
- **Found while testing, pre-existing (production too), fixed** (`core/i18n.js:318-325`): "New to ExamStdy? Create an account" read "New to ExamStdy? खाते उघडा" on every Marathi sign-in screen. The page observer received i18n's own writes to the text around the brand name and put the English back. Those texts are now handled as the brand run (`doBrand`). The line reads "ExamStdy वर नवीन आहात? खाते उघडा", asserted in every sign-in check.

### 3. Privacy notice (compliance N2, N3)
- `privacy.html:70` (exam choice row, "Why"): "If the exam you chose is one whose practice is paused, the choice is kept but no longer opens that exam: the site opens on its home page instead."
- `privacy.html:88` (Visit counts, anonymous counts): the list of counted steps now includes "presses Sign up or Sign in on the home page". The small-number sentence names "the home page's Sign up or Sign in". A new sentence says such a press is counted at most once per page load, as that number and the details above only, with nothing about who pressed it. The bullet already says there's no visit number and nothing saved in the browser, and that no count can be linked to another or to a person.
- No Marathi privacy page exists, so there was nothing to keep in step.
- **Version/date:** the repo's convention requires it. `tests/phase4c-unit-test.js` pins a hash of privacy.html and fails until `PRIVACY_UPDATED` and the pin are updated. `brand.js:42` `PRIVACY_UPDATED` is now "2026-12-09", the pin is updated at `tests/phase4c-unit-test.js:715` with a note of what changed, and `tests/scholarship-only-test.js` expects the new date.

### 4. Tester lows
- **L1, Maharashtra visible:** the visitor home's line now reads "Choose a class and try questions from Maharashtra's past papers, free." / "मुलाची इयत्ता निवडा आणि महाराष्ट्रातील मागील प्रश्नपत्रिकांतील प्रश्न मोफत सोडवून पाहा." (`core/strings.js:237`, `core/workspace.js:237`, `index.html:367`). The English is two lines at 360px; I measured the alternatives, and "your child's class" would make it three, which doesn't fit with L2 and L4. The headline still says "your child".
- **L2, catalogue heading on phones:** "शिष्यवृत्ती परीक्षा" / "Scholarship exams" now shows at every width, at 28px (`styles.css:5326-5333`; it was screen-reader-only below 768px). To keep one screen at 360x640, the phone spacing is a little tighter: wrap gap 8 to 6px, wrap padding 10/10 to 8/6px, list gap 10 to 8px, card padding 10 to 8px vertical, and the action's top margin 4 to 2px. Type sizes are unchanged. Measured at 360x640: English has 13px to spare and Marathi 36px.
- **L3, no orphans:** the card renderer wraps each "(…)" and the last word with its "→" in `.sch-nobr` (`white-space: nowrap`): `core/workspace.js:246-249, 277-279`, `styles.css:5318`. Text content is unchanged. The span inherits its line-height, because `:lang(mr) { line-height: 1.6 }` would otherwise make the card lines taller. The test checks that each such span is on one line (one client rect) on every card, at every size, in both languages.
- **L4, Sign in on phones:** the footer's 12px "Sign in" link is replaced by a real button beside the footer links: `.btn.btn-secondary`, at least 44px tall, 18px text (`index.html:371-377`, `styles.css:5281-5291, 5315-5316`). It shows to visitors below 768px; desktop keeps the top bar's Sign in. Sign up stays the top bar's primary (filled) button. The top bar at 360px has no room for a second button beside the logo, language switch and Sign up (measured), so the button goes in the footer row, the next most visible place on the one screen. **Tracking:** it's inside `#examPicker` with `data-guest-act="signin"`, so it is counted exactly like the old footer link and the top bar's Sign in: `lp_signup_click` value 31, a bare count, once per page load (core/workspace.js HOME_PLACE). No new value or event type, so no server change. The other footer links stay 12px (L4's note); they are links-only legal items and fitting them at 19px would cost the one-screen fit.
- **L5, official names in the landing headline:** `packs/msse-4/pack.json:2838-2841, 2858-2861` and `packs/msse-7/pack.json:2773-2776, 2789-2792` (`landingFrom.hook` and the generated `landing.hook`): "प्राथमिक शिष्यवृत्ती परीक्षा (इयत्ता ४): यातील किती प्रश्न तुमचे मूल सोडवू शकेल?" / "Primary Scholarship Examination (Class 4): how many of these 5 can your child get?", and the same for उच्च प्राथमिक … (इयत्ता ७) / Upper Primary … (Class 7). `node tools/landing-five.js --check msse-4 msse-7` reports both up to date (same five questions and spares). `node tools/build-packs.js` rewrote the two pack.js files and registry.js (new script hashes only), and `--check` is clean. One screen: msse-test's "all five questions fit one screen, unanswered and answered, and the score card" passes in Marathi at its sizes, and landing-fit passes all 983 checks.
- **L6, Marathi check-email step:** new entries in `core/strings.js:136-142`: `check.sent` (account.js:911, the one tester named), plus the same step's other English lines: `check.signinLink` (`:681`), `check.unconfirmed` (`:807`), `check.sentChildren` (`:886`, parent sign-up, off in production) and `check.again` ("Sent again…"). The page's translator matches them by their English. `{email}` is a new word placeholder (`core/i18n.js:73` WORDS), so the address stays exactly as typed. account.js is unchanged for this.
- **L7:** not in the brief's list. Not touched.

### 5. Optional: Settings birth-year Edit removal (msse-polish-2 a2deebd8). Skipped.
It isn't trivial. a2deebd8 is one mixed commit:
- the account.js birth-year block plus a new `renderMeta`/`countryLabel` that overlaps this branch's sync-line hunk;
- index.html markup, styles.css, backend.js wording, i18n pattern-order and strings changes;
- a 62-line `tests/age-unlock-test.js` rework.

It also needs 279d8b88's privacy rewrite of row 63 (compliance N4), on top of today's privacy change and a new pin. So privacy row 63 ("You can correct your birth year in Settings") stays true for this build: the control is still there.

## Cache-busting and versions
- `index.html`: brand.js v27, strings.js v9, i18n.js v4, styles.css v75, registry.js v21, workspace.js v39, account.js v50.
- `brand.js?v=27` also in `admin.html` (with styles v75), `privacy.html`, `confirm.html`, `checkout.html`, `auth/confirm/index.html` and `trademarks/index.html`.
- `sw.js` SHELL_VERSION 130. Render recomputes it at build from a checksum anyway; bumped by convention.

## Tests added or changed
`tests/scholarship-only-test.js` (355 checks before this release, now 523):
- **Unit, `followUpUnit`:**
  - M1: the auth markup has no notice line and keeps the Trademarks link.
  - M2: `<html data-site-lang>` and `data-site-parents` equal what the registry's exams on offer share. core/i18n.js, run as in the `<head>` with nothing saved, starts in Marathi with the parents' wording; a saved English choice and the paused-exams test mode stay English.
  - L6: the four check-email sentences translate to Marathi with the email address unchanged.
  - L1: "Maharashtra" / "महाराष्ट्र" in `sch.sub`, and the same English in index.html.
  - L5: both landing hooks start with the official name in both languages, in pack.json (`landingFrom` = `landing`) and the published pack.js.
  - N2 and N3: the new privacy sentences. The privacy date is now 2026-12-09.
- **Browser, every home check** (visitor at 390x664, 360x640 and 1366x768 in Marathi and English; signed-in; third pack; signed-out root):
  - L2: the "शिष्यवृत्ती परीक्षा" / "Scholarship exams" heading on show at 28-40px.
  - L3: on every card the "(class)" part and the "word →" part are each on one line.
  - L4 (visitor): Sign up is the top bar's primary button; exactly one Sign in is on show, at least 44px tall, with 18px text on phones (16px desktop top bar), inside the screen.
  - The one-screen fit is checked again, at 360x640 too.
- **Visitor:** "महाराष्ट्र" / "Maharashtra" shows (L1). The Class 4 landing's headline is the official-name hook (L5).
- **Phone footer Sign in (visitor with old SAT progress):**
  - counted as `lp_signup_click` 31;
  - opens the sign-in screen in Marathi with the parents' wording;
  - no non-affiliation line (M1); Trademarks link kept;
  - "ExamStdy वर नवीन आहात? खाते उघडा".
- **M2, `signedOutRoot`, new tab, mock backend:**
  - a remembered account with its owner tag, a stored JEE Main choice and SAT progress, at 390x664, 360x640 and 1366x768, and one with a stored UPSC choice only:
    - the Marathi scholarship home as a visitor, passing every home check above;
    - every progress key put away (not readable), the owner tag "-", the account still remembered;
    - every key kept byte-identical under `satprep:stash:<id>`;
    - Sign in on the home page counted (31), and the sign-in screen in Marathi without the line;
    - no page errors.
  - corrupted storage (bad JSON in `xp.pf.enrol`, `sat-prep-scores` and `examstdy.lang`), and a remembered account whose progress predates accounts (no owner tag):
    - the sign-in screen, in Marathi with the parents' wording, without the line;
    - storage untouched;
    - no page errors.
- `tests/phase4c-unit-test.js`: the sign-in screen check (no notice line) and the privacy pin and date.

## Test results
How they were run:
- with `tests/run-suites.js` / `tests/r5-env.js`, from this worktree. A few production comparisons overlapped a running batch; every suite that failed during an overlap was re-run alone, and only the solo result is listed;
- browser suites with `BASE_URL=http://127.0.0.1:5890/` (a `python -m http.server` on this worktree);
- landing-g3 and onboarding with `BASE_URL=` (their own servers);
- scholarship-only with `SCHOLAR_PORT=5815`;
- repetition-browser with `REPBR_PORT=5871`;
- comparisons against production in a temporary detached worktree of 3f8a05af (`.claude/worktrees/scholar-followup-base`, served on 5891), removed afterwards.

**Static checks:**
- `node --check` passes on script.js, questions.js, build-bank.js, account.js, core/i18n.js, core/strings.js, core/workspace.js, packs/registry.js, packs/msse-4/pack.js, packs/msse-7/pack.js, brand.js, sw.js and tests/scholarship-only-test.js.
- `node tools/build-packs.js --check`: everything up to date.
- `node tools/landing-five.js --check msse-4 msse-7`: up to date.
- `node tools/validate-content.js --all`: 0 errors, 0 warnings in all 14 banks.
- `node tests/validate-bank.js`: ALL CHECKS PASSED. bank.js and questions.js are unchanged (`git diff --quiet`).

**Pass (passed / 0 failed):**

| Batch | Suites (checks passed) |
|---|---|
| Release and touched | scholarship-only 523 (was 355) · phase4c-unit 276 · i18n 63 · civil-pause 190 · msse 121 · msse-practice 30 · msse-polish 33 · practice-marathi 151 · exam-routing 162 · adults-first 150 · age-unlock 22 · platform-practice 182. All re-run after the i18n observer fix, with the same counts. |
| Landing, sign-up, routing | landing-fit 983 · landing-funnel 34 · landing-v2 125 (its "returning" scenario: a remembered browser on an exam path, and B2) · landing-g3 44 · question-link 140 · intent 50 · signup-first 71 · signup-fast 101 · pwa 38 · csp 49 · picker-polish 38 · practice-nav 63 · practice-option-marks 30 · pyq 39 · preview 42 · mock 255 · m0-signup-flow 61 · auth-confirm 40 · no-easy 37 · india-signup 30 · acquisition 96 · inapp 26 |
| Node and unit | build-packs-safety 8 · coach 45 · scoring 30 · spr 14 · irt-sim 19 · math-quality 14 · content-toolchain 267 · site-stats 168 · seen 5 · variety 16 · cap-monotonic ok · p4c-edge 96 · p4c-final-exponent 15 · p4c-final-harder 13 · p4c-r2-row-gone 8 · p4c-sync-sim 9 · parent-nopin-edge 18 · payments-edge 99 · perf 1 · scoring-identity 25 · pyq-key-multi 4 · pyq-key-shift 5 · family-pin-reset 48 · family-pin-reset-edge 28 · ops-issue-edge 16 |
| SQL (pglite) | birth-year 20 · content-agents 54 · content-reports 48 · family-picker 99 · family 122 · ops-issues 22 · p4c-sql-attack 90 |
| SAT and layout browser | browser 113 · desktop 224 · desktop-retest 331 · layout 32 · chip 12 · bar 42 · doubletap 5 · fig-layout 5 · float-usefulness 23 · width-sweep 93 · phase2-extra 51 · phase2-layout 32 · phase2b 105 · phase2b-extra 47 · phase3-extra 26 · phase3-layout 9 · p2c-retest 66 · p4a-level 57 · slow-timer 17 · r5-sw-update 6 · admin-dashboard 100 · repetition-browser 14 · xbrowser 66 · xbrowser-keys 40 · qtypes-e22 63 |

Re-run alone because the first run overlapped my production comparison runs:
- desktop-retest: 286/1 under load ("testscreens crashed: not clickable"), 295/1 on a second overlapped run; alone, 331/0 and testscreens 45/0.
- layout: crashed on `#settingsBtn` under load; alone 32/0.
- p2c-retest: 21/2 under load; alone 66/0.
- qtypes-e22: a 60 s wait timed out after 59/0 under load; alone 63/0.
- tour: 74/3 under load; alone 88/1 (below).

**Failing, all in the known production set (see `reports/dev/2026-12-08-scholarship-only.md` and the tester's table).**
- "Production run" means I ran the suite on production 3f8a05af in the temporary worktree today and compared the FAIL lines, ignoring ports, temp names and random question ids.
- "Tester" means the tester's 69a6c1b6 row (the same app code as production 47a2a6f3).

| Suite | This branch | Production (3f8a05af) | Same FAIL lines? |
|---|---|---|---|
| onboarding | 198/2 ("Exams" nav link 43x44 at 360, 390) | 198/2, run here | identical |
| phase4c | 7/8 (sign-in screen expected first; crashes) | 7/8, run here | identical |
| p4c-tester-browser | 59/5 (consent, layout; three need Supabase on :5510) | 59/5, run here | identical |
| p4c-xbrowser | 2/4 (sign-in screen first) | 2/4, run here | identical |
| p4c-r2-break | 0/6 (region-closed sign-up) | 0/6, run here | identical |
| p4c-r6-links | 0/4 (sign-in screen first; the button is now "खाते उघडा", the failure is the same "not visible") | 0/4, run here | identical |
| p4c-final-parent | 6/6 (parent-needed panel removed) | 6/6, run here | identical |
| p4c-retest1 | 0/7 (region-closed, LAN_URL) | 0/7, run here | identical |
| p4c-r2-xb-consent | 0/2 | 0/2, run here | identical |
| p4c-final-upgrade | 0/2 (rw, math crash: not clickable) | 0/2, run here | identical |
| p4c-r2-mock-atomic, level-parity, settings, r5-edge-links, r5-real-client, r5-second-browser | crash (region-closed, missing env, ports, data/v3) | same crashes, run here | identical |
| p4c-final-newq | crash (`git show origin/master:data/v3/...`) | tester: same | identical |
| r5-links-browser | 0/2 (port 5520 refused) | 0/2, run here | identical |
| p4a | 97/8 (dashboard top, 6 status-label widths, phone crash) | 97/8, run here | identical. An earlier 92/9 added "prompt crashed: not clickable", the tester's known under-load crash (90/9); alone it is 97/8. |
| p4a-upgrade | 13/1 (satprep:weak-levels on load) | 13/1, run here | identical |
| p4-upgrade | 12/1 (half-done test resume) | 11/2, run here (the same line plus "IRT is not defined") | a subset |
| no-psat89 | 26/1 (Settings test select, Large, 360) | 26/1, run here | identical |
| tour | 88/1 ("PSAT/NMSQT" mock step) | 88/1, run here | identical |
| loader | 56/7 | 56/7, run here | identical |
| dashboard-pack | 52/3 | 52/3, run here | identical |
| ops | 12/1 (insights links admin.html) | 12/1, run here | identical |
| payments | 18/1 (sellable list) | 18/1, run here | identical |
| pack | 53/33 (vs script.js@6c0320d) | 53/33, run here | identical |
| migration | legacy fetch list | run here | identical |
| tmp-hygiene | 4/4 (Windows signals) | 4/4, run here | identical |
| meta-ads-budget-floor | 1/2 (no python3) | 1/2, run here | identical |
| landing-funnel-sql, one-step-signup-sql, phase4c-sql | 15/1, 21/1, 201/1 (migration-count pins) | the same, run here | identical |
| exam-builder | 120/8 (Olympiad flow) | 120/8, run here | identical |
| upgrade | 2 FAIL (renames fetch, psat89 axis) | run here | identical |
| r6-sw-update | 8/6 | 2/10, run here | a subset: this branch's SHELL_VERSION (130) differs from the ref the suite compares against, so its four "version changed / worker waiting" checks pass |
| banner-layout | 38/16 (SAT landing banner overlap) | 39/15 here twice; tester: 38/16 on 69a6c1b6 and on b8985db1 | the 16th line, "430x900-s landing", misses by 1px (774 vs 775). This is a timing race, not layout: probed on both trees, the landing's element heights and scrollHeight are identical, the test's `scrollTo` is taken while the page is still 5px short, and with 1.5 s more wait both reach the same position. Production itself gave 38/16 in the tester's runs. |
| phase2 | 87/4 | 87/4, run here | identical |
| phase2b-upgrade | 18/1 (renames.json fetched once) | 18/1, run here | identical |
| phase2c | 182/1 ("table threw" protocol timeout) | 182/1, run here | identical |
| phase2c-upgrade | 29/1 (half-done test resume) | 29/1, run here | identical |
| phase3 | 261/2 (finished task, daily goal) | 261/2, run here | identical |
| phase3-upgrade | 28/6 | 28/6, run here | identical |
| p4a-explore | 159/12 (nav-label clip, grade 8 Easy) | tester: 159/12 | identical |
| qtypes | vs script.js@88298ca (3 FAIL) | run here | identical |

That is every suite in the 39 production failures. No failure involves this release's code: the scholarship home, the sign-in screen, i18n, privacy, or the landing.

## Effect on saved progress and stored data
- No storage key is added, renamed or removed. bank.js and questions.js are unchanged, so question ids don't shift.
- One behaviour change (M2): a signed-out browser that remembers an account, at `/`, now has that account's device progress set aside under `satprep:stash:<id>` before the home page opens. The exam pages have always done this. It is restored when that account signs in here again (landing-v2 "returning" covers the restore). Progress tagged "-" (left after a sign-out) is cleared, as `enterApp` already does.

## Not done, and why
- **Item 5 (birth-year Edit removal):** skipped. It isn't trivial (see item 5), and privacy row 63 stays true because the control is still there.
- **Footer links other than Sign in stay 12px** (L4 asked only for Sign in). Making all of them 19px would break the one-screen fit at 360x640.
- **Signed-in home's line** ("Each exam's progress stays saved in your account.") doesn't mention Maharashtra. L1 was about the visitor home, and the catalogue heading and cards say what the exams are.
- **Real Supabase:** not exercised. All sign-in checks use the in-browser mock backend, as the tester's did.
- **Edge functions:** no redeploy needed. brand.js changed only `PRIVACY_UPDATED` and page-only `apply()` code; a later redeploy only syncs the bundled copy.

## For the tester and compliance: look hard at these
1. M2 at `/` with a remembered, signed-out account:
   - Marathi home, Sign in in the footer on phones and the top bar on desktop.
   - The progress is put away and comes back on that account's sign-in.
   - Corrupted or pre-accounts storage still gets the (now Marathi) sign-in screen.
2. A new tab straight onto the sign-in screen is Marathi; a saved English choice still wins (`examstdy.lang`).
3. The home at 360x640 in English: 13px to spare. Check Large text in Settings and a real phone.
4. The phone footer's Sign in button: placement, and that Sign up still reads as the main action.
5. The landing headline with the official name, at 360 in both languages.
6. Privacy wording (N2, N3) and the new date, 2026-12-09.
7. The pre-existing "New to ExamStdy?" Marathi fix in core/i18n.js: it changes how the page translator handles text around the brand name, everywhere.

## Housekeeping
- **Temporary production worktree:** `.claude/worktrees/scholar-followup-base` (3f8a05af, detached) was used for the comparisons. `git worktree remove` deleted its files and `git worktree prune` unregistered it. An empty folder is left because the background static server on port 5891 still has it as its working directory. Please delete `.claude/worktrees/scholar-followup-base` if it is still there after this session.
- **Servers:**
  - Port 5890 (this worktree) stopped at its background time limit.
  - Port 5891 stops when this session ends.
  - The ports suites start themselves (5815 to 5818, 5893) were closed by those runs.
- **Scratch files:** probes, screenshots and the serve-and-run helper are in `%TEMP%\sf-probe\` (not in the repo). Suite logs are in `%TEMP%\satprep-runs-*`.
