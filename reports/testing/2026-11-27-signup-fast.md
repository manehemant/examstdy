# Tester report: signup-fast (answerable question links, one-screen sign-up, in-app browsers, funnel steps)

Tester: satprep tester agent, on the Mac (Node 22.22.0, system Chrome, puppeteer-core from tests/node_modules, PGlite).
Dates: 2026-11-27 to 2026-11-28.
Scope: e5119f10, be3b4d49, d7c535af on top of production 5172f2c1, then the compliance fixes a6715f89 (F1, F2, F3, F6). Head at report time: bc563835, which adds only the compliance re-check report, so a6715f89 is the app code under test.
Checkouts: detached worktrees `.claude/worktrees/test-signup-fast` (d7c535af, then a6715f89) and `.claude/worktrees/test-signup-fast-base` (5172f2c1), both removed afterwards. Probes and screenshots were kept in the session scratchpad; none are committed. No application code, content or migration was changed, nothing was applied to a hosted project, no real account was made, and test emails went only to @example.com.

## Verdict: PASS (against a6715f89)

No blockers. Ten nits, listed below. None is a defect in the release's own behaviour.

## What was tested

### Static and data
- `node --check` on every changed JS file (account.js, core/qlink.js, core/pyq.js, core/inapp.js, core/workspace.js, backend.js, track.js, tools/build-content.js, sw.js, admin.js, and the changed tests): all OK on both SHAs.
- `node tools/build-content.js --check`: up to date.
- All 2452 `content-dist/q/<id>.json` payloads checked against their source items (independent script):
  - `answer` equals `key.correct[0]` everywhere;
  - options are identical to the source;
  - no dropped, disputed or retired item;
  - no `undefined`, `NaN` or `[object Object]`;
  - fields are only format, kind, id, bank, rev, packs, qtype, stem, options, answer, math, pyq, keySource, statements, fig, listI and listII: no explanation, hint or why.
  - Result: 0 problems.
- F3 `keySource`: solved 320, provisional 132, official 2000 (official plus official-copy). It matches `provenance.pyq.key_source` on every payload (0 mismatches).

### 1. Question links signed out (/upsc-pre/?q=hs8k43xuyy key D; /mpsc-pre/?q=fnetfx8kfr key A, which MPSC labels "1")
Own Puppeteer probe on a Render-like build, mock backend, IST time zone. Each link was opened at 360x640, 430x900 and 1280x800 and answered once wrong and once right: 12 runs.
- The question card, then the sign-up card, sit above the exam heading, with the card in the first screen.
- One tap answers. The tapped option shows right or wrong, the key is marked, and the result line says it ("Not quite. You chose A; the answer is D."). Later taps are ignored (one try), and the intent carries the first choice.
- No explanation before sign-up. No bank chunk is fetched signed out; only `content-dist/q/<id>.json`.
- Answering writes nothing to localStorage or sessionStorage.
- `qlink_answered` is counted once with no session, even after three taps.
- The sign-up card scrolls into view under the result: about 0.5 to 1 s of smooth scroll, after which the Sign up free button sits at about y=505 of 640.
- No horizontal scroll, no console errors, no failed requests, and no downplaying or 18+ wording in the cards.
- After sign-up, the question opens answered with its explanation (see 4).

### 2. One-screen sign-up
- The panel has email, password, a typed birth year (empty, no default), country preset to India, and no grade outside the SAT. A typed "19a95x" keeps "1995".
- Taps counted on a phone, from the ad page to "Check your email": answer, Sign up free, email, password, year, Create. That is **6**, so the claim holds for a device on Indian time.
- Double-clicking Create sends ONE email.
- The grade field shows only for the SAT intent (hidden for upsc-pre, neet and jee-main). An SAT adult with no grade chosen can still sign up (the grade is optional).
- Routing, each with nothing sent: no outside request, no email, no mock account, and the typed email, password and year cleared.
  - India Y-15, Y-13 and Y-18 go to parent-needed.
  - India Y-11 and Y-12 go to adult-only.
  - US adult and GB age 15 go to region.
  - India Y-19 gets a confirmation email.
- No `signup_submitted` for an under-18 year. After an under-18 year, the next page load counts nothing at all: TRACK is blocked as "minor" for that browser.
- Layout at 1280 and 360 looks right, and Create is on the first screen at 1280. Screenshots checked: sign-up, check-email, parent-needed, adult-only, region.

### 3. In-app browsers (core/inapp.js)
Run on a localhost build using the development config pointed at the CSP-allowed project host. Every supabase.co request was answered inside the page and never sent. This lets Google's script really load in an ordinary browser, which the mock backend never does.
- **Instagram and Facebook, Android and iOS UAs:**
  - no Google button (ours or GIS), no "or" line, and **zero requests to accounts.google.com**;
  - the sign-in panel is the same;
  - Android: "Open in Chrome" is `intent://localhost:<port>/upsc-pre/?q=hs8k43xuyy&utm_source=...&utm_medium=...&utm_campaign=...&utm_content=...#Intent;scheme=http;package=com.android.chrome;S.browser_fallback_url=...;end`, keeping ?q and every utm tag;
  - iOS: the "Tap ••• then Open in external browser" line, and no intent link.
- **Email sign-up in every UA** reaches the stubbed Supabase. The real `redirect_to` is `/upsc-pre/?utm_source=instagram&utm_campaign=in-starter-upsc-2612&utm_content=v3&q=hs8k43xuyy&qa=3`. utm_medium is not carried, which is by design (privacy notice: source, campaign, content).
- **Desktop Chrome and Chrome on Android:** the GIS script is requested and Google's button shows, with no helper.

### 4. Confirmation in another browser, and the waiting tab
- The mock confirmation link carries `&q=hs8k43xuyy&qa=2`. A new tab with no session storage and no local intent copy opens the question answered, with the explanation, and ?q and ?qa leave the address.
- The waiting tab on "Check your email" picks up the other tab's sign-in within about 4.5 s.
- "Confirmed in another browser? Tap here to continue" with no session goes to sign-in with the email filled in.

### 5. Funnel events and migration 20261208000001_funnel_steps.sql
- Events from the TRACK sink:
  - page_view, qlink_answered, signup_opened and signup_submitted are bare (no session) and sent once each per load;
  - the full signup_started and signup_completed carry the tab session after the adult year;
  - none for under-18;
  - none in preview mode. This was tested with a real preview token: a build copy carrying my own PREVIEW_HASH, a full flow, and zero track requests.
  - The real `/functions/v1/track` send could not be watched locally, because track.js refuses test hosts and webdriver by design.
- **SQL review.** The three redefined functions (track_event, site_rollup_rows, admin_traffic_stats) were diffed against 20261119000001_site_stats.sql. The only changes are the three new types and the funnel rows. No later migration redefines these functions, so nothing is reverted. The re-added check constraints use the PG default names (`site_events_type_check`, from the inline column check) and `site_events_bare`.
- SQL tests: site-stats-test 168/0, phase4c-sql-test 199/0, birth-year-sql-test 20/0.
- dashboard-v2-sql-probe 19/1, failing identically on base: it expects its own migration to sort last. Stale.
- Not applied anywhere.

### 6. Downloads (tests/lib.js guardDownloads)
- ~/Downloads was listed at the start and at the end.
- During the branch runs (d7c535af partial, a6715f89 full, a6715f89 re-runs, signup-fast-test "downloads", my probes), **nothing landed**.
- During my comparison run on **clean 5172f2c1**, which has no guard, base adults-first-test (04:18) and base onboarding-test (05:40) saved three `examstdy-my-data*.json` files into ~/Downloads. They held only @example.com and @example.test mock data, and I deleted them; ~/Downloads now matches the starting list.
- This confirms the bug the guard fixes, and that the branch fixes it.

### 7. Regression
- **Release suites on a6715f89, at normal load:** signup-fast-test 158/0, question-link-test 140/0, inapp-test 26/0, intent-test 50/0, onboarding-test 208/0, phase4c-unit-test 276/0, site-stats-test 168/0, phase4c-sql-test 199/0.
- **exam-routing-test, run alone with nothing else on the ports:** 157/0.
- On d7c535af the same suites passed: signup-fast 115/0, question-link 139/0, inapp 26/0, intent 50/0.
- **Whole suite on a6715f89.** 183 suites: every `tests/*.js` that uses lib or prints a summary, without the helpers and desktop-shots. They were run one by one with a 12-min cap.
  - First pass: 91 passed and 92 failed. The machine was heavily loaded by other sessions' processes, so many runs timed out.
  - I ran all 91 of those failing suites that exist on base against clean 5172f2c1. 69 fail there with identical counts or crashes, so they are pre-existing (Playwright missing, SAT-legacy, version-pinned SW probes, India-only sign-up breaking older probes, and others).
  - The 9 that passed on base but failed on the branch, and the 13 that timed out, were re-run on a6715f89 at low load. All 9 pass: onboarding, p2c-retest, p4c-final-exponent, pyq-release-browser, release-1120-probe, signup-first-r2, signup-first, signup-first-tester, width-sweep. adults-first-test and tour-test pass too.
  - What still fails fails identically on base: admin-no-mfa-sw 1/5, auth-confirm 40/1, cr1-stale-due, p4a-explore 159/12, p4a 98/7, qtypes, signup-first-sw 3/4. The exception is qlink-tester-probe (N2).
  - dashboard-fixes-sw-probe is a version-pinned SW probe, like the others that fail on base. no-easy-ui-probe and r5-serve-builds time out on both trees.
  - The d7c535af full run was stopped at 38 of 184 once the head moved, and was superseded by the a6715f89 run. Its partial results match the same pattern.
- **p2c-retest is settled: it is flaky on both trees, not a regression.**
  - a6715f89: 1 failure in 5 runs ("10/10 on a saved easy set", score 710 outside 500–750).
  - 5172f2c1: 1 failure in 4 runs ("after 20/20 including hard questions: no 'try harder' note").
  - The failing check differs each time: random set content.
- **Preview link** works with a real token and counts nothing (see 5).
- **Copy on the changed screens:** no "early", "so far", "coming soon", 18+ or adults-only wording on the question card, sign-up card, sign-up, check-email or parent-needed screens. The region panel has older copy: see N4.

### 8. Product point: "solved" keys shown to guests
- I count **593** items with `key_source: "solved"` in content/, of which **320** have a question-link payload, so guests can see their key. The brief said 491.
- I took a seeded random sample of 20 of the 320 and solved each one independently: MPSC 2017 and 2018 GS and CSAT, UPSC 2016 GS and CSAT (syllogism, HCF, speed, ratio, polity, history, economy, geography). **All 20 keys are correct.** None looks wrong.
- Since F3, the guest card says "Marked here by our solved key." (or "... provisional key.") after an answer. It stays silent for official keys. Checked at 360 and 1280.
- Cancelled questions (for example MPSC 2021 GS Q2) are retired and have no payload.

### F1, F2, F6 (delta a6715f89)
- **F1, our Google button and the GIS callback** (`testGisCredential`, with `signInWithIdToken` spied):
  - empty year: stays on sign-up with the year error;
  - India 15: parent-needed;
  - India 11: adult-only;
  - US adult: region, after the time-zone question;
  - nothing reaches `signInWithIdToken`, and the email and year are cleared;
  - India adult: goes on.
- **F2:** the parent-needed line now reads "...They sign up and add you with a PIN. We've cleared the email you typed and never keep a student's email or phone."
- **F6:** the privacy clause is present (Google, Supabase and Resend see ?q/?qa).

## Blockers

None.

## Nits

- **N1 (test robustness, signup-fast-test).** Under heavy load, the minors, track and waiting scenarios crash with "Node is either not clickable" in 3 runs out of 3. The test taps an option and then immediately clicks "Sign up free" while the answer's smooth `scrollIntoView` is still running. The same scenarios pass 38/0 with an 800 ms pause, and 38/0 unmodified once load dropped. Suggest waiting for the scroll to end (or for the card to be stable) before the click. This is not a product defect.
- **N2 (stale probe).** qlink-tester-probe fails 20 more checks on the branch than on base (175/47 against 200/27). All 20 are the old design ("tap reveals nothing", re-tap changes the choice, the old card text) at 5 viewports, so the probe should be updated or retired. Its other 27 failures are pre-existing, including "not affiliated" on the exam page (N7).
- **N3 (pre-existing suite debt).** auth-confirm-test (40/1) fails identically on base: it signs up a GB account, which India-only sign-up refuses. Including probes, 69 suites fail identically on 5172f2c1, so "the whole suite passes" isn't true on production either. The developer's 42 likely counts a narrower set.
- **N4 (copy, pre-existing, reached from the new screen).** The region panel says "accounts are open to students in India for now. We'll open other countries soon." Parent sign-up has "...in India for now." and adult-only has "can't practise on ExamStdy yet." These are about availability, not coverage, but "soon" and "for now" sit close to the no-downplaying rule. For the owner or compliance to judge.
- **N5 (taps).** On a device whose time zone is outside India with India chosen, the first press asks "Is your country right?", so it takes 7 taps. Indian visitors on Indian time get 6.
- **N6 (UX, F1).** Google's own GIS button can't be stopped before its popup. Someone who presses it before typing a year finishes Google, gets the year error, and has to do Google again. A hint near the button, or disabling it until the year and country are valid, would help.
- **N7 (pre-existing compliance).** The UPSC exam pages, including below the question card, carry two "not affiliated..." footer lines. That may conflict with the owner's "no disclaimers beyond the College Board/NMSC footnote" rule. Not changed in this release.
- **N8 (by design).** `signup_submitted` counts a press even when the form then fails validation (for example, an empty year). Worth knowing when reading the funnel.
- **N9 (tooling).** `tests/desktop-shots.js` is a screenshot tool that waits forever without its arguments. Under run-suites it ran for 2 h 13 min despite the 15-min timeout and had to be killed. Suites that time out also leave Chrome behind (run-suites says so). I killed 28 orphaned test Chromes (parent PID 1, satprep-prof profiles) that pushed the load average to about 450. Consider killing the child's process group on timeout.
- **N10 (memo).** On a phone at 360x640, option D of the UPSC dynasties question sits below the fold before answering. That's a scroll, not a tap.

## Not tested
- The real `/functions/v1/track` network send from a deployed host: track.js refuses localhost and automated browsers by design. Payload shape was checked through the test sink.
- A real Supabase confirmation email opened in a separate browser profile. The mock cannot share its database across profiles, so this was done as a new tab with no session storage and no local intent copy. The real `emailRedirectTo` was checked by intercepting the sign-up request.
- A real phone's in-app browser (UA emulation only), including Android's actual handling of the intent:// link.
- Applying the migration to any hosted project (not allowed). It was checked with PGlite only.
