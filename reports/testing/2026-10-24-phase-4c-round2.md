# Phase 4c retest after fix round 2 (accounts, sync, parent consent, daily reports)

Date: 2026-10-24/25. Tester: satprep tester agent. Branch `phase-4c`, uncommitted working tree (HEAD `53e0cc3`). The app runs against the in-browser mock backend (`config.js` is empty). Nothing was committed or pushed, and no application code was changed.

## Verdict: FAIL

The round-2 features mostly work, and every attack in the scripts was refused. Two real gaps in the US card-consent and withdrawal path block a PASS (bugs 1 and 2). Both are in code that also ships to the server (Edge Functions and templates), not only in the mock. The remaining failures in the suites are not app bugs: they come from the mock backend losing writes when two of its calls overlap (bug 3). One small sync-engine robustness gap (bug 4) and one low-risk consent edge case (bug 5) are also listed.

Regression: all 18 older suites pass (1,343 checks). The question bank did not change, and `tests/validate-bank.js` passes (75,528 questions).

## Setup

- `python3 -m http.server 5500 --bind 127.0.0.1` from the repo root (mock backend).
- For `p4c-tester-browser-test.js supabase|sbreal|sbmagic`: a copy of the app in the scratchpad whose `config.js` points at `https://fakeproj.supabase.co`, served on `127.0.0.1:5510`. The real supabase-js is loaded from jsDelivr, and the test intercepts every request to the fake project. The repo's `config.js` was not changed.
- For `p4c-retest1-test.js lan`: the repo served on the LAN IP, `LAN_URL=http://10.0.0.19:5520/`.
- Firefox and WebKit: Playwright 1.63.0 (it matches the cached firefox-1543 / webkit-2359 builds), installed with `--no-save` in the scratchpad, not in `tests/`.
- `node --check` passes on every new or changed JS file: `script.js account.js backend.js sync.js consent.js config.js sw.js questions.js supabase/build-consent-sql.js supabase/functions/_shared/*.js` and every `tests/p4c-*.js` / `tests/phase4c-*.js`.

## Per-suite results

| Suite | Result | Notes |
|---|---|---|
| `tests/phase4c-unit-test.js` | 133/133 PASS | |
| `tests/phase4c-sql-test.js` (PGlite) | 86/86 PASS | |
| `tests/p4c-sql-attack-test.js` (PGlite) | 57/57 PASS | Signed-in users can run only the 5 app functions |
| `tests/p4c-sync-sim-test.js` | 5/5 PASS | The header says it covers "a key whose row disappears", but no check does (see bug 4) |
| `tests/p4c-r2-break-test.js` | 92/94: **2 FAIL, reproducible** | `cardlink`: bugs 1 and 2. card, plus, contacts, withdraw and signout all pass |
| `tests/p4c-retest1-test.js` (incl. `lan`) | 118/118 PASS | withdraw → "This account was deleted", device cleared, no stash; LAN copy shows "isn't set up" |
| `tests/p4c-r2-xb-consent-test.js` (Firefox + WebKit) | 34/34 PASS | Card check (decline, cancel, pay) at 360/390/1280 |
| `tests/p4c-tester-browser-test.js` (all 11 scenarios) | 180/185: 5 FAIL, **mock artefact** | `devices` (3, flaky, 1 of 3 reruns) and `shared` (2, every run) fail through bug 3; with `shared`, bug 4 makes it permanent. tabs, tabs2, consent, slow, layout, corrupt, supabase, sbreal and sbmagic pass |
| `tests/phase4c-test.js` | 156/160 on the first run: **flaky, mock artefact** | desktop and phone "first sign-in uploaded / sign in again" fail in about half of the reruns (desktop 49/49 twice; phone 45/48, then 54/54). Cause: bug 3 |
| `tests/p4c-xbrowser-test.js` (Firefox + WebKit) | 18/22: 4 FAIL in every run (4 runs), **mock artefact** | "signed in again" shows "check your email": the mock lost the user's `confirmed` flag (shown with an IndexedDB dump). Cause: bug 3. My Firefox probe of the same flow passes |
| `tests/p4c-hang-probe.js` | 1/1 PASS | A tab locked in the middle of a set stays responsive |
| `tests/validate-bank.js` | PASS | 75,528 questions; 2,763 math and 5,207 figure answers recomputed, 0 wrong |
| Regression: migration 53, phase3 263, phase3-extra 27, phase3-upgrade 27, phase2c 207, p4a 105, p4a-level 52, browser 113, upgrade 24, settings 16, pwa 38, layout 32, seen 5, spr 14, coach 45, desktop 224, doubletap 5, width-sweep 93 | all PASS | |

New test and probe scripts written in this round (all under `tests/`):

| Script | Result |
|---|---|
| `tests/p4c-r2-mock-atomic-test.js` | 0/2: **FAIL, reproducible**. 20 of 20 acknowledged `saveProgress` writes are lost when `outbox()` runs at the same time; 20 of 20 pairs of parallel `saveProgress` calls lose one write (bug 3) |
| `tests/p4c-r2-row-gone-test.js` | 2/8: **FAIL, reproducible** (bug 4) |
| `tests/p4c-r2-probe-devices.js` | Probe. With `server` and no wait before the reload, 2 of 3 runs replaced the device's pre-account stats (6) with the account's (4), and the server stayed at rev 1. A trace shows the new page's first sync got `ok` for its push, but the write never reached the mock store. Its base was set to 6, so the next sync took the server's value (bug 3). With a short delay, it merges correctly (6) |
| `tests/p4c-r2-probe-signout.js` | Probe. After a synced session, `sat-prep-profile` stayed "pending" (base `{"grade":9}`, rev 1, no row on the mock server), so a clean sign-out stashed the account's progress (bugs 3 and 4). It does not happen in every run |
| `tests/p4c-r2-probe-signin-again.js` | Probe of the xbrowser flow. Chrome: 1 of 2 runs stuck on "check your email" after a correct password (bug 3). Firefox: app opens |

Screenshots checked (round-2 pages): `tests/screenshots/p4c-r2-xb-{firefox,webkit}-{consent,checkout}-{360,390,1280}.png`, `p4c-r2-xb-*-settings.png`, `p4c-r2-signin-again-*.png`. No horizontal scroll and no clipped text. The consenting-parent row has no Remove button. Pending tutors show "Waiting for your parent to approve".

## Bugs

### 1. The US card-consent parent never gets the confirmation email that the notice promises. Severity: HIGH (compliance-facing)

The consent notice (`supabase/functions/_shared/templates.js:69`, shown on confirm.html to every parent) says: *"You can withdraw your consent at any time with the "Withdraw consent and delete the account" link in every report and in the confirmation email we send you."* For `method = "card"`, no confirmation email is ever sent. Only email-plus consents get the follow-up: in the mock, `sendFollowUps` skips `c.method !== "email_plus"` (`backend.js` ~line 612). On the server, `daily-report/index.ts:41` filters `.eq("method", "email_plus")`. Neither `stripe-webhook` nor `finishCardCheck` (`_shared/stripe.ts`) sends anything to the parent.

Repro: `node tests/p4c-r2-break-test.js cardlink`. A US 12-year-old signs up, and the parent pays by the (fake) card check. Then run the consent follow-ups at now + 2 days.
Expected: one email to the parent with the `a=revoke` withdraw link.
Actual: `mails to the parent after the card consent (+2 days of follow-ups): []`. Failing check: `[cardlink] card-consent parent gets a confirmation email with the withdraw link (as the notice says)`. Reproduced on two runs.

Fix options: send a confirmation email with the revoke link when a card consent is confirmed, or change the notice text (and bump `CONSENT_NOTICE_VERSION`).

### 2. The student can switch off the consenting parent's daily reports, and with them the parent's only withdraw link. Severity: HIGH (compliance-facing; related to compliance finding B2)

`setReportEnabled(false)` is the student's own setting, and `profiles.report_enabled` is student-writable by design. The daily report skips every contact of a student with `report_enabled = false`, including the consenting parent (`daily-report/index.ts:58`; mock `backend.js:1036`). For a card-consent parent (bug 1), reports are the only place the withdraw link appears. So a child under 13 can quietly stop all parental reports, and the parent then has no in-product way to withdraw. The only fallback is "email us" in the privacy notice, whose address is still the placeholder `[privacy contact email]`. The same happens if the parent presses "Stop these emails" once.

Repro: `node tests/p4c-r2-break-test.js cardlink`. After the card consent, the student calls `setReportEnabled(false)`, practises, and then `runDailyReport({ force: true })`.
Expected: the consenting parent still gets a report (or at least the withdraw link) while the child's account exists.
Actual: the outbox is empty for the parent (failing check `[cardlink] the consenting parent still gets reports (and the withdraw link) after the student turns reports off :: []`). The control (reports on again) passes.

### 3. Mock backend: `tx()` is not atomic, so overlapping calls silently lose acknowledged writes. Severity: MEDIUM (dev/test backend only; it causes every flaky or failing check in four suites)

`createMock().tx` (`backend.js` ~line 449) reads the whole "server" from IndexedDB, awaits the change (which can itself await `loadTemplates()` or `crypto.subtle`), and then writes the whole object back. Any two overlapping calls overwrite each other, in one page or across tabs. `outbox()` is itself a `tx` (it sends due follow-ups), and the mock inbox calls it on a 10-second timer and on new mail. Production is not affected: `save_progress()` checks the rev on the server, and Supabase confirms emails server-side. But the mock is the backend every browser test and every local developer session uses. The lost writes show up as:
- the device's pre-account progress replaced by the account's on first sign-in (`devices`, `phase4c-test phone`)
- a key permanently "pending", so a clean sign-out stashes data (`shared`; with bug 4)
- a confirmed email forgotten, so a correct sign-in shows "check your email" (`p4c-xbrowser-test`, `phase4c-test desktop`, `p4c-r2-probe-signin-again.js chromium`)

Repro: `node tests/p4c-r2-mock-atomic-test.js` (deterministic). Result: `acknowledged saveProgress writes missing afterwards: 20 / 20`, `pairs of parallel writes with one lost: 20 / 20`.
Fix suggestion: serialise `tx` with a promise chain plus `navigator.locks.request("satprep-mock", ...)` across tabs, or do the read and the write in one IndexedDB transaction with nothing awaited in between. Rerun the four suites after the fix; I expect them to go green.

### 4. Sync engine: a key whose server row has disappeared is never uploaded again, stays "pending" for ever, and makes every sign-out stash the account's data. Severity: LOW

When `st.rev[key] > 0` but the row is gone, `save_progress(baseRev)` returns `{ ok: false, row: null }`. `syncKey` (`sync.js` ~line 520) then retries 4 times with the same `rev`, gives up silently, and `run()` still reports `ok: true`. In production a row can vanish through the `progress_delete_own` RLS policy (students may delete their own rows through the API), through an operator, or through the lost write in bug 3. Effects: that key never reaches the server again, the sync line keeps "N changes wait to sync", and on a shared computer every sign-out leaves `satprep:stash:<id>` with the account's progress. That contradicts the account.js header ("progress already on the server is removed from the device").

Repro: `node tests/p4c-r2-row-gone-test.js`. Result: `sync after the row vanished: ok=true pushed=[] server=undefined pending=1` (profile) and `pending=2` (stats). 6 checks fail.
Fix suggestion: when `res.ok === false && res.row === null`, retry with `rev = 0` (insert). Also add the "row disappears" case that the sim test's header describes.

### 5. Card check: anyone with the consent link can change the sharing choice between "Continue to the card check" and payment. Severity: LOW

`consent-card` stores `share_allowed` on the consent row each time it is called (`links/index.ts`, `.update({ card_session_id, share_allowed: share, ... })`; the mock does the same). `finishCardCheck` applies whatever is on the row at payment time. The value is not tied to the Checkout Session. If the parent starts checkout with sharing off and someone else with the same link (for example the child, if the email was forwarded) presses Continue with sharing on before the parent pays, the parent's payment confirms "sharing allowed". This needs the parent's link, so the risk is low. Fix: put `share` in the session's metadata and read it from there in `finishCardCheck`.

## Round-2 features confirmed working (mock backend)

- US under 13: a plain button, a fake, unpaid, declined or other student's session, and replays are all refused. Cancel and decline on confirm.html work. Two simultaneous verifies create exactly one consent record. The payment is marked refunded.
- Email plus (non-US): token replay is refused. The follow-up fires once (repeat runs, the inbox, two tabs) and not before it is due.
- Contacts: with sharing on, a request waits for the parent. A leaked contact link can't confirm. The adult gets nothing before approval and confirmation. Decline and replay work. The parent can't be removed or edited through `setParentContacts`. With sharing off, requests are refused. Old-enough students send a direct invite.
- Withdrawal: the "I'm the parent" tick is required. The unsubscribe token, a tutor's token and a forged press can't delete. After a withdrawal only the pseudonymised record survives (`subjectHash`, country, age band, method, notice version, timestamps). The student's next load shows "This account was deleted", with no `sat-prep-*` keys, no stash and no sync state left.
- Tab locking, shared-computer sign-out, consent per country, slow first sync, corrupted values and double-click on Create account all pass. The fake-Supabase scenarios pass: offline start with an expired token, revoked session, token refresh across two tabs, sign-out locking the other tab, and the session from a URL hash.

## Not tested (needs real keys or services)

- Real Supabase Auth (GoTrue), PostgREST, RLS on the hosted project, pg_cron, pg_net and Vault. The SQL was tested in PGlite with stand-ins, and supabase-js against an intercepted fake project.
- The Edge Functions running in Deno (`account`, `links`, `daily-report`, `stripe-webhook`). Their logic was reviewed by reading; bugs 1, 2 and 5 are visible in that code.
- Stripe: real Checkout, webhook signature with a real secret, refunds, idempotency. Only the mocked checkout was tested.
- Real email delivery (Resend), List-Unsubscribe headers in a real mail client, and the Google OAuth provider.
- The compliance items that need the owner (B4 operator identity, the `[privacy contact email]` placeholder, the draft privacy notice). Noted only; they are for the compliance reviewer.
