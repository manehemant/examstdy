# Testing: signup-first r2 (93ff197, then b3bc2a3) — PASS

Tester, 2026-11-22. Branch `signup-first`.
- **93ff197** is the merge of origin/production 39e19c9 on top of 61649de, 545f97a and cdc68af. I passed 61649de on 2026-11-21.
- **b3bc2a3** is one commit on 93ff197: the privacy date and intent row, brand.js, the busters, SHELL_VERSION 100. I delta-checked it.

Setup:
- My worktree was `.claude/worktrees/agent-a759451ee7c668aae`, on branch `signup-first` at 93ff197.
  - The developer and compliance work in this same worktree. b3bc2a3 was committed on it while my suites were running.
  - For exact-commit builds I used separate detached worktrees at 39e19c9, 93ff197 and b3bc2a3; the SW probes and the b3bc2a3 suites ran from those.
  - The only difference between 93ff197 and b3bc2a3 is copy and busters, so either working tree gives the same result for the 93ff197 suites.
- `tests/node_modules` is symlinked to the main repo's.
- Real Chrome, the in-browser mock backend, PGlite.
- Static server on 127.0.0.1:6401. The suites' Render-like servers ran on 6411–6490, so no other session's port was used.

**Verdict for 93ff197: PASS.**
**Verdict for b3bc2a3: PASS.**
No bugs found.

## Static checks
- `node --check` passes on all 115 `.js` files changed between 61649de and 93ff197, and on the 3 changed in b3bc2a3.
- **Render-like builds, 39e19c9 against 93ff197:** every shell file that changed got a buster bump:
  - account 39→41, runner 22→24, workspace 26→27, mock 14→15, pyq 5→6, script 41→42, consent 12→13, backend 46→47, admin.js 15→16, SHELL_VERSION 98→99.
  - preview and intent are unchanged (v1).
  - The data and content-dist folders are identical.

## Suites on 93ff197
| Suite | Result |
|---|---|
| m0-signup-flow | 84/0 |
| age-unlock | 24/0 |
| landing-g3 | 50/0 |
| pyq-release-browser | 30/0 |
| no-easy-test | 37/0 |
| browser-test | 113/0 |
| mock-test | 255/0 |
| admin-dashboard (includes the Insights funnel order: landing, exam_picked, signups, first_question) | 99/0 |
| family-pin-reset | 48/0 |
| signup-first | 110/0 |
| india-signup unit+sql+browser | 42/0 |
| preview-test | 42/0 |
| intent-test | 56/0 |

landing-g3's first run failed at `#pfGuest`. That was my setup: I had set BASE_URL to the plain static server, which has no /neet/ route. Run on its own Render-like server, it passed 50/0.

## My probes
### `tests/signup-first-tester-probe.js`: 122/0
I updated the home-CTA check. The merge took production's "Start your climb" CTA, which jumps to #exams, by design.

Covered:
- Layout at 1280, 360, 390 and 430.
- The region panel for non-India visitors: a US adult with an India time zone, and a GB adult with a London time zone.
- India 15 gets the parent route.
- India 12 gets the under-13 text.
- An Indian adult who signs up from SAT's card lands on SAT, and double clicks send only one email.
- Corrupted storage still loads.
- The former-guest panel now shows Remove, Back to the exams, Create an account and Sign in. This fixes r1 bug 3.
- The CTA note reads: "Accounts are open to students in India for now. Aged 13 to 17 in India? A parent or guardian adds you to their account." This fixes r1 bug 1.

### `tests/signup-first-sw-probe.js`, base 39e19c9 to head 93ff197: 7/0
- The new worker waits. After the update there is one new shell cache.
- Script v42, runner v24, workspace v27, mock v15, account v41, pyq v6, consent v13, backend v47.
- The signed-in test account still opens SAT.
- A visitor on /neet/ sees the sign-up card with no Try button.
- No errors.

### `tests/sf-import-debug-probe.js`: pass
Old trial answers move into the new account, whether sign-up starts from NEET or from SAT's card: `xp.bio.seen` shows [true,true], `satprep:guest` is gone, and there are no errors.

### New: `tests/signup-first-r2-probe.js`: 79/0
Real Chrome. The preview hash is swapped in the temporary build only.
- **Preview at 1280 and 360:**
  - NEET practice starts with no sign-up card.
  - UPSC "Take timed paper" starts the 99-question GS Paper I.
  - SAT shows its dashboard with no card, and a Reading and Writing set starts.
  - Leaving preview through Sign in clears the flag, removes the banner, makes `EXAMSTDY_PREVIEW()` return false, opens the sign-in panel and shows no question.
  - No horizontal overflow and no console errors.
- **Signed out, preview off:** on /neet/, /upsc-pre/, /jee-main/ and /mpsc-pre/, none of the following shows a question:
  - the past-paper buttons (none are on show);
  - `RUNNER.start`, `MOCK.open`, `PYQ.startPaper(<real paper key>)` and `PYQ.startTopic`;
  - `startSection` on home.
- **Intent from the former-guest panel at /neet/:**
  - Create an account saves `{kind:"exam", id:"neet"}`.
  - Then an India adult signs up and confirms.
  - NEET opens as the active exam, and the device-guest progress stays in `stash:~device`.
- **Intent from a pack card and from "Start a mock test":** intent-test covers both (upsc and jee-main scenarios).
- **Visible text, at 1280 and 360**, on home, /neet/, /upsc-pre/, /jee-adv/ and /mpsc-pre/:
  - none of these words: trial, free questions, 18+, adults only, early practice, chapters so far, being added, not covered yet, limited coverage;
  - no horizontal overflow.
- Screenshots: `tests/screenshots/signup-first-r2/`.

## Delta check: b3bc2a3
I read the diff (only that commit):
- The privacy date moves from 21 to 22 November 2026 in 6 places.
- Row 79 gains the sign-in intent sentence: `examstdy.intent` in session storage, plus a local copy tied to the email that is removed at sign-in and not used after 2 hours. I checked this against `core/intent.js`: `TTL_MS` is 2 h, and `take()` drops both stores at every sign-in.
- PRIVACY_UPDATED is 2026-11-22.
- brand.js is ?v=17 on six pages and ?v=18 on auth/confirm.
- SHELL_VERSION is 100 in the source. The Render build replaces it with a cksum (1539483069), which differs from 93ff197's.
- The privacy pin changed.

Results:
| Check | Result |
|---|---|
| `node --check` on brand.js, sw.js, phase4c-unit | ok |
| phase4c-unit | 276/0 |
| csp | 49/0 |
| signup-first | 110/0 |
| signup-first-sw-probe, 39e19c9 to b3bc2a3 | 7/0 (new shell cache, worker in control, no errors) |

privacy.html on the b3bc2a3 Render build, at 1280 and 360:
- "Last updated: 2026-11-22".
- "22 November 2026" appears 6 times and "21 November 2026" none.
- The intent row is present.
- No overflow and no errors.
- Screenshots: `tests/screenshots/signup-first-r2/b3bc2a3-privacy-*.png`.

## Bugs
None.

Notes, not bugs:
- **brand.js busters differ by page:** auth/confirm is ?v=18 while the other pages are ?v=17. brand.js itself is the same file on every page, so the only cost is one extra fetch.
- **The sign-up card says sign-up twice:** "Sign up free to start: …" and then "Sign up or sign in to practise." Cosmetic.

## Not tested
- **Real Supabase:** the live `db push` of `20261207000001_india_signups.sql` after prod's `20261206000001_real_signups`, and real JWT role privileges. I used the mock and PGlite only. india-signup sql runs every migration in order.
- **Real Google One Tap and real email delivery.**
- **The real preview token:** it isn't in the repo by design, so I used a swapped test hash.
- **The IST-midnight study-time reset:** this change doesn't touch it.
- **GRE content.**
