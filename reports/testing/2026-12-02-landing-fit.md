# landing-fit test report: 716c3311, then the delta at 60cbb4fb (2026-12-02/03)

**Verdict: FAIL** (against 60cbb4fb)

The branch adds three suite failures that do not fail on base 30832708, and they still fail at 60cbb4fb. All three are out-of-date test expectations, not app breakage. There are also two app bugs on the landing: text is cut off once a question is answered on phones, and a double-tap on Next answers the next question. Most of the core claims hold: no page scroll, the 15px floor, events once per page load, the migration is safe, sign-up works, and the admin filters work.

Setup: my own worktrees at 716c3311, 30832708 and 60cbb4fb under `.claude/worktrees/`. Each full run had its own `python3 -m http.server 5500` serving that tree, plus Render-like builds (`tests/route-server.js`) on 5931/5933/5934. Mock backend only, test emails @example.com only. Production and hosted Supabase were not touched, and phones were Chrome emulation only. For the real-request event check, every request to the Supabase host was answered inside the browser, and Chrome's host resolver mapped every other name to nothing.

## 1. Whole suite (188 suites on 716c3311, 185 on 30832708)

The suites are every `tests/*.js` that uses lib or prints a summary, minus the helpers and desktop-shots, plus cap-monotonic-test. Each ran one by one with a 12-minute cap. `node tests/run-suites.js --timeout 12 ...`

| Tree | Runs | Exit 0 | Non-zero | Checks passed / failed (sum of summaries) | Timeouts |
|---|---|---|---|---|---|
| 716c3311 | 188 | 109 | 79 | 8110 / 238 | 3 |
| 30832708 | 185 | 108 | 77 | 7234 / 240 | 4 |

Logs: `$TMPDIR/satprep-runs-rfOyjw` (branch) and `$TMPDIR/satprep-runs-yL86bh` (base).

**New failures (branch only; they also fail at 60cbb4fb):**

| Suite | Base | 716c3311 | 60cbb4fb | Cause |
|---|---|---|---|---|
| one-step-signup-sql-test | 22/0 | 21/1 | 21/1 | "the new migration runs after every other one": landing_funnel now sorts last. The test is out of date. |
| p4c-sql-attack-test | 89/0 | 88/1 | 88/1 | "signed-in users can execute only the 46 app functions": `admin_landing_funnel` is granted to authenticated. It is admin-gated (`admin_require`), so the function is fine, but the test's allow-list and count were not updated. |
| signup-first-r2-probe | 78/0 | 76/2 | 76/2 | It expects "Sign up free" on the signed-out UPSC and MPSC landing. The slim bar now reads "Sign up", and "Sign up free to see" appears only after answering. The expectation is out of date. |

**Suites that differ but are not new failures:**
- Better on the branch: banner-layout-test (38/16 vs 37/17), dashboard-v2-browser-probe (27/6 vs 26/7), p4-upgrade-test (13/0 vs 11/2), p4a-upgrade-test (13/1 vs 11/3), phase3-upgrade-test (30/4 vs 28/6), phase2c-test (181/2 vs base timeout).
- Extra checks only: bar-test, family-sql-test, phase4c-sql-test, landing-v2-test (125/0 vs 118/0).
- desktop-retest-test and r5-serve-builds time out on both.

Every other failure is identical on both trees, after normalising the worktree paths. That includes the four the developer named:
- pack-test 53/33;
- loader-test 56/7;
- migration-test crash;
- width-sweep-test, which passes 93/0 on both. It does not fail on base, contrary to the developer's note.

The 43 crashes on the branch are the same set as the 44 on base. They are suites that throw before printing a summary.

New suites on 716c3311:
- landing-fit-test 633/0
- landing-funnel-sql-test 14/0
- landing-funnel-test 34/0
- landing-g3-test 44/0

## 2. Independent checks in Chrome

My probes are `tests/landing-fit-tester-probe.js` (layout, returning, edges, events, signup, admin, spare) and `tests/landing-funnel-upgrade-probe.js`. They are not committed. Copies are in the session scratch evidence folder listed at the end.

**No scroll.** I checked every state (Q1–Q5, each answered, and the score card) at:
- 390x664 with the Facebook iOS UA;
- 360x600, 440x780 and 360x640 with the Instagram Android UA;
- 430x900;
- 1366x768, 1440x900 and 1280x800.

The links were:
- v4: upsc `?q=1lxle8ppvl`, mpsc `?q=yw4j5aqht4`;
- v3q: upsc `?q=hs8k43xuyy`, mpsc `?q=fnetfx8kfr`;
- plain `/upsc-pre/` and `/mpsc-pre/`.

Taps were real touch taps. Results:
- scrollHeight ≤ innerHeight and no sideways scroll in every state;
- every option and CTA inside the viewport;
- no overlapping blocks;
- every enabled button at least 44x44;
- 3494 passed, and the only failures were clipping (bug 1).

The remembered visitor was tested for real: sign up, confirm by the mock email, end the session, then come back by the ad link at 360x600. The slim bar reads "Sign in", the lock shows "Sign in to see why" plus "Sign up", and the page fits. A Settings > Sign out forgets the account, so the next visit is treated as new. That is unchanged code, not a bug.

**Readability.** The smallest font across every text run in the stem, statements and options is at least 15px in every state. Phones run 17px to 15px and desktops 19px to 18px, which matches the developer's claims (17/19 before fit() steps down). Text outside the stem and options sits below 15px, as styled:
- the running score line 12.75–14.5px;
- Next and the lock CTA 13.5–14.7px;
- the source label 13–14px;
- pills 12–13px;
- the score-card source note and footer 12px;
- the footer and Source links are 15px tall.

**Desktop.** 1366x768 is a centred 48rem card with a 20px hook and a 19px question. It looks deliberate. The score card sits mid-screen with a lot of empty space above and below.

**Events.** The page ran on a made-up https host, so track.js sent real requests. I captured the bodies of the POSTs to `/functions/v1/track`. Two full rounds with Try again, then the score card's Sign up free, produced exactly one each of:
- page_view;
- lp_shown;
- lp_q_shown 1–5, lp_answered 1–5 and lp_next 1–5;
- lp_score_shown and lp_try_again;
- qlink_answered;
- lp_signup_click 20 and signup_opened.

Every event is a bare count, with no session, language, returning or own field, no email and no question id. The page view carries the ad's utm tags and `landing: true`. Separate page loads gave:
- slim-bar tap: lp_signup_click 10 once, and the sign-up panel opens;
- lock under Q2: lp_signup_click 2 once;
- desktop at 1366x768: device "desktop".

With the mock backend and the test sink, two short passwords and then a good one gave signup_error 1 once, signup_submitted once and signup_created 1 once. The same results hold at 60cbb4fb.

**Admin panel.** Checked with the mock backend, the dev's fixture, and my own landing numbers that change with the device:
- The maths checks out: shares, "left before the next step" and the headline ("35 completed all 5, 65 left in between, 10 signed up.").
- 30 days, Today, 90 days and a custom 2026-11-20..25 all ask for the same range as the dashboard.
- "Show test traffic" passes include_own.
- The desktop and mobile device filters ask for that device, and the headline and page loads follow.
- A source filter makes no request and says the steps can't be split that way.

Bug 3 covers the issues with what is counted.

**Migration.**
- landing-funnel-sql-test passes (14/0).
- My upgrade probe gives 13/0. It applies migrations up to 20261209000001_one_step_signup, loads old-client events (bare and full, 19 payloads), and rolls a day into site_daily. Then:
  - the new migration applies cleanly on that data;
  - admin_traffic_stats and admin_traffic_days return the same results before and after;
  - all 19 old payloads give the same result and store the same row after;
  - the new types are taken;
  - days rolled up before the migration show page loads but no step counts;
  - site_stats_maintain still rolls up and writes the 'landing' metric.
- Before the migration, new-client events are refused with 'invalid', silently and without errors. So a front end deployed before `db push` loses those counts but breaks nothing.
- The track edge function has no type list.
- No other function reads site_rows' metrics generically, so the new 'landing' metric pollutes nothing.

**Spare items.**
- At 716c3311 every spare exists in content/ and content-dist, is approved and not retired, has an official key, and is graded hard/4.
- My first check missed that `gs:lgpe8ba1zq` has a dispute note in `provenance.pyq.dispute`. 60cbb4fb fixes it.
- At 60cbb4fb, `gs:w27trq5z1x` has no dispute note, an official key, is approved and hard/4, and is from UPSC 2021.
- None of the 8 spares at 60cbb4fb has a dispute note.

**Sign-up end to end** (`?backend=mock`, 360x600 and 1366x768): the lock's Sign up opens sign-up, then "Check your email" appears. The mock email's link (`...&q=1lxle8ppvl&qa=3`) signs the user in and opens UPSC 2024 GS I Q18, which is the landing's question.

**Edges:**
- Back from the sign-up panel mid-set (Q3 answered) returns to the same question with the answers kept.
- Rotating to 600x360 landscape scrolls (381/360), and rotating back to portrait fits again.
- Double-tapping an option answers once and does not press Next.

## 3. Delta at 60cbb4fb

- **gs:w27trq5z1x fit.** I forced it into Q2–Q5, with the ad's question first, at all 8 viewports: no scroll, everything inside the viewport, at least 15px, no overlap, buttons at least 44px. At 360x600 and 360x640, pick() reorders the five, so asking for it as Q4 or Q5 put it at Q3. When answered at 360 widths it reaches the last fit() step, and its five statements are cut to one line each (bug 1). Evidence: `spare-w27trq5z1x-360x600-answered.png`.
- **The four requested suites, plus the SQL one**, on 60cbb4fb:
  - landing-fit-test 633/0
  - landing-v2-test 125/0
  - landing-funnel-test 34/0
  - phase4c-unit-test 276/0
  - landing-funnel-sql-test 14/0
- **The three new failures still fail on 60cbb4fb**: one-step-signup-sql-test 21/1, p4c-sql-attack-test 88/1, signup-first-r2-probe 76/2.
- **Privacy text matches the code.** It lists the landing's steps, "a sign-up or sign-in button there pressed" (a remembered browser's Sign in buttons do count as lp_signup_click), and finishing or being refused a sign-up. It says one small number is kept: the question's place (1–5), which sign-up or sign-in button, email or Google, or the kind of refusal. That matches track.js VALUED and the SQL `site_jnum(value, 99)`. "Nothing is saved in your browser" holds, because bare dedupe is in memory only. The PRIVACY_PIN hash is updated, and phase4c-unit-test passes.
- **node --check** passes on every changed .js file.

## Bugs

1. **New suite failures** (FAIL criterion; High for the release gate, trivial to fix). one-step-signup-sql-test, p4c-sql-attack-test and signup-first-r2-probe pass on base and fail on 716c3311 and 60cbb4fb (details in section 1). Update the tests:
   - the newest-migration expectation;
   - the authenticated-function allow-list (+ admin_landing_funnel = 47);
   - "Sign up free" → the slim bar's "Sign up".
2. **Answered state cuts text off on phones (Medium).** fit()'s `.is-folded` and `.is-squeezed` steps ellipsise the options that are neither picked nor right, the statements, and (squeezed) the stem at 3 lines. Once answered, the reader can no longer read the other options. At 360x600 they are sometimes indistinguishable. My probe found 42 clipped states across the ad links at 360x600, 360x640 and 390x664. Examples:
   - UPSC Q64: A and B both read "Both Statement-I and Statement-II are …";
   - MPSC Q32: options 3 and 4 both read "Only (a) and …", and 2 reads "All of the ab…", even though the right answer wraps to two lines;
   - UPSC Q38: statements 1, 3 and 4 are cut off;
   - one upsc-v3q state cuts the stem itself.

   Expected: no clipped text. The developer's own test does not check for clipping.
   - To reproduce: open `/upsc-pre/?q=1lxle8ppvl` at 360x600, then answer Q3 and Q4.
   - Evidence: `issue-upsc-v4-360x600-q3-answered.png`, `issue-upsc-v4-360x600-q4-answered.png`, `issue-mpsc-v4-360x600-q4-answered.png`, `issue-mpsc-v4-360x600-q1-answered.png`.
3. **A double-tap on "Next question" answers the next question (Medium).** Next now sits where the next question's options are drawn. The second tap of a double-tap lands on an option and locks it in: one tap answers and there is no undo. That corrupts the score and lp_answered. Reproduced at 360x600 (Q3→Q4 answered B), 390x664 (Q4→Q5 answered C) and 1366x768 (a double-click on Q1→Q2 answered D). The same test on base is inconclusive, because on base Next was below the fold. Expected: the redrawn card ignores taps for about 300 ms, or a brief pointer guard. Evidence: `issue-doubletap-next-360x600-q4.png`, `issue-doubletap-next-390x664-q5.png`, `issue-doubletap-next-1366x768-q2.png`.
4. **Admin funnel rows that mislead (Low).**
   - "Sign-up tapped on the landing" adds up lp_signup_click over its values, and each value counts once per page load. One visitor who taps the slim bar and then a lock counts 2, but signup_opened counts 1. So "left before the next step" on that row shows people who didn't leave. With the fixture, 12+6+10 = 28 taps against 20 opened gives "8 left".
   - "Page loads" is every landed page view on the whole site: other exams and signed-in users, any device. So "left before Landing shown" (e.g. 100) is not a landing drop-off.
   - The headline's "signed up" counts sign-ups from any page. The note says so, but the headline doesn't.
5. **Pre-existing, not caused by this branch (Low; reported per the copy rules):**
   - The landing footer shows "ExamStdy is an independent practice site, not affiliated with … (UPSC/MPSC)". That is a disclaimer line beyond the College Board/NMSC footnote. It was there on base too; this branch makes it visible on every landing screen.
   - Two of the UPSC five (`gs:q3i6t2e4ed`, `gs:qkowxhupfd`) have dispute notes. The new rule is applied to spares only. They are unchanged from base.
   - The page_view count carries no `exam` on the landing (track.js page_view, unchanged code).
   - Two MPSC spares are 2024 questions (`gs:lpaa431h4v`, `mh-gs:92youetcn7`). The old MPSC `_about` kept the latest years for full papers, and that sentence was dropped. Please confirm this is intended.

## Not tested
- Real phones and the real Facebook or Instagram in-app browsers (Chrome emulation only). Their browser chrome changes 100dvh, which emulation does not reproduce.
- The production database and the edge function itself. The migration was tested in PGlite only, not applied anywhere.
- The double-tap check on base, which was inconclusive (Next was off-screen there).
- Landscape phones and widths outside the listed ones (landscape scrolls, per section 2).

Evidence screenshots and the probe copies are in `/private/tmp/claude-501/-Users-anuppatil-Projects-SATPrep/98faf626-bf59-4cb4-b1f9-66998f604322/scratchpad/evidence/` (session scratch, not durable).
