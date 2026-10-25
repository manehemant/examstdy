# Phase 4c fix round 5: final tester pass (consent links, real-client `purpose`, bank fix round 4)

Date: 2026-10-26. Tester: satprep tester agent. Branch `phase-4c`. The round-5 work was checkpointed as commit `36850dd` while I was testing ("Phase 4c fix round 5 (checkpoint)"). No app file changed after that, and every result below is for that tree. The app ran against the mock backend (`config.js` empty). I committed and pushed nothing, and changed no app code or data.

## Verdict: FAIL (narrow)

Round 5 does what the developer reports say:
- Page load only sends `check`, and only a button press sends `open`.
- The real client sends the right `purpose` for every page.
- The consent link can be reused until consent is confirmed.
- One-click unsubscribe still works.
- The bank changes are valid, deterministic, and migrate correctly, including the 18 retired S-curve IDs.

Every suite in `tests/` passes. All three bugs from my last report are fixed: the Thank-you reload, the history leak for used links, and the phone feedback.

Two MEDIUM items remain, and there is no HIGH:
1. **New finding:** the "Get a new link" / "Get new links" / "Get my links" button on confirm.html fails contrast. It measures 2.89:1 in light mode and 1.82:1 in dark mode. This is the main button on the used, expired, timed-out and invalid pages, which are exactly where round 5 sends parents. It is a one-line CSS fix.
2. **Compliance R5-1, by design, now shown in real browser history:** a link the parent *loaded* but did not *press* stays live in Chrome and Firefox global history. Someone else at the same computer reopened it and approved a tutor, gave email-plus consent, and opened the manage page. Compliance rates this "fix soon". It needs the owner's sign-off or the suggested mitigation.

If the owner fixes item 1 and accepts item 2, this is a PASS. There are three LOW issues besides.

## Setup

- Repo served on `127.0.0.1:5500` (the shared server; only the run-suites batches used it, one batch at a time).
- My own servers, from `tests/r5-serve-builds.js`, kept off 5500:
  - `5520`: the repo itself, for my link tests.
  - `5730`: a render.yaml build of `origin/master`.
  - `5600`: a render.yaml build of the tree.
- The developer's fake-project copy (`%TEMP%\satprep-sb5510`) on `5510`. It was identical to the tree (I compared confirm.html, backend.js, sw.js, index.html, script.js, account.js, consent.js and data) and its `config.js` points at `https://fakeproj.supabase.co`. That server has since stopped at its time limit, after my 5510 runs.
- Playwright and PGlite from `%USERPROFILE%\satprep-ops\tools`. Chrome is the system Chrome.
- The shell here doesn't accept `VAR=value node ...`, so I added `tests/r5-env.js`. It sets environment variables and then runs `run-suites.js`.

## Tested

### Static checks
`node --check` passes on backend.js, sw.js, build-bank.js, build-phase2c.js, build-replacements.js, `supabase/functions/_shared/{contacts-core,templates}.js`, and every changed or new test file. `links/index.ts` and `util.ts` run under Node type stripping (the edge suites). The CSP hash of confirm.html's inline script matches render.yaml (`csp-test` 39/39).

### Bank (bank fix round 4)

| Check | Result |
|---|---|
| `validate-bank` | ALL CHECKS PASSED: 44,955 questions (reading 12,071, writing 17,578, math 15,306); 21,181 renames all resolve; math spot-check 2,256 recomputed, 0 wrong; Phase 2C 5,207 recomputed, 0 wrong |
| Counts against the previous commit `59f6c43` (`tests/r5-bank-diff.js 59f6c43 origin/master`) | Totals per section unchanged. Writing difficulty: easy 7,795 → 7,801, medium 9,402 → 9,405, hard 381 → 372. Reading and math difficulty unchanged. No topic count changed |
| IDs (same script) | Reading: 524 changed, of which 296 are renames of release-3 IDs. The other 228 never shipped (0 of them are in master's `data/v3`). Writing: 437 changed, all renames. Math: 35 changed (14 renamed, 18 retired, and 3 that never shipped: 0 in master). All 20,434 old renames still resolve (chained). 0 rename targets are missing from the bank. All 18 S-curve IDs are in `retired-v4.json`, none in renames |
| Position shift | IDs are hashes, not positions. 3,054 unchanged math IDs moved in the array, which doesn't matter: the mistake bank stores IDs |
| `id-stability-check` | PASS. The developer says it files the 18 S-curve items under a loose class. The diff above checks them exactly |
| Determinism (`tests/r5-determinism.js`) | `node build-bank.js` run twice in a scratch copy: all 9 output files (data/v4, data/legacy, sw.js) identical between the runs and to the committed files (DATA_VERSION `305a8cad884a`) |
| Changed items (`tests/r5-changed-items-check.js 59f6c43`) | All 996 changed or new items pass: 4 distinct non-empty choices, key 0 to 3, no undefined/NaN/[object Object], known topics. Week-long frame: 49 items, keys However 36 / In contrast 13, no cause word in any choice, "planned every step carefully" gone. Library percent: all 14 keys recomputed as a% × b%. "Already guessed" opener: 184 items, none offers "heard the same explanation before", and the old key is gone. Blooms/it: 90 items, 0 agreement errors. Anthony quote: 2 items, correct. Weather frame: 570 items, 0 indoor verbs. New scatterplots: 21, each association key consistent with the Pearson r of its points |
| Other data suites | `equiv-choices` 0 pairs; `fig-content` 10,571 checks, 0 failed; `fig-notes` 3,953 checked, 0 wrong; `qe-direction` 1,200 pass; `rationale-check` 17,283 checked, 0 wrong; `spr` 14; `irt-sim` 19; `cap-monotonic` exit 0; `coach` 45; `p4a-level` 52; `audit-reaudit4-counts` exit 0 (only 1 minor) |
| Migration and upgrade | `migration-test` 53/53; `upgrade` 24; `phase2b-upgrade` 19; `phase3-upgrade` 33; `phase2c-upgrade` 30; `p4-upgrade` 13; `p4a-upgrade` 14; `p4c-final-upgrade-test rw` 51/51, `math` 49/49; `phase2c-upgrade-test stale` with `OLD_REF=master` 5/5 |
| **18 retired S-curve IDs** (new `scurve` mode in `p4c-final-upgrade-test`, master → tree) | 49/49. All 18 are questions of master's bank. Planted in master state: 3 in weak spots (16 retired weak spots in all), all 18 in the math seen list, 3 slots of a half-done Math module (2 answered, 1 not), and 2 slots of a finished test's math module. After the upgrade: retired weak spots dropped, and the notice names 16. Seen lists have them removed. The finished test keeps them as "Retired" rows and its scores are unchanged. Each in-progress slot is replaced by a live **scatterplots / easy / choice** question, unanswered and unmarked, and the other 9 answers and the mark are kept. The test finishes with no weak spot on a retired ID. The server copy holds only current IDs. A second device gets no second notice |
| New and reworded questions render | `p4c-final-newq-test` 8/8. It renders all 12,368 questions new since master, which includes the 996 changed this round, at 360x640 (touch) and 1280x800: no raw markup, no empty or duplicate choices, nothing too wide. `p4c-final-exponent-test` 15/15. Screenshots `tests/screenshots/p4c-final-newq-{360,1280}-*.png` |

### Consent links: my own tests (independent of the developer's)

**`tests/r5-edge-links-test.js`** (real Edge Function code, Node + PGlite): **39/39**.
- **Scanner:** 12 checks of the consent link, with right, wrong and empty purposes and `preview:false`, change nothing in the database and send no email. 3 rounds of checks of the manage, withdraw, approve, decline and unsubscribe links, also with `op`/`share` and the wrong purposes, change nothing either. `check` never returns a session.
- **Sessions:** a page session token is never accepted as a link (by `check` or `open`). Two simultaneous `open`s of one manage link give exactly one session and one `used`.
- **Consent reuse across browsers:** two browsers get two sessions, and `token_used_at` keeps the first opening. Browser A pays an earlier checkout after browser B started another: A's sharing choice applies. B's page then says done, and B paying afterwards changes nothing and is refunded.
- **Approve/decline:** after Approve on the manage page, the emailed approve and decline links say done, and Decline on them deletes nothing. After Decline on the manage page they say `gone`.
- **Tutor's contact link:** `check` changes nothing; `open` uses it up.
- **One-click unsubscribe:**
  - POSTed with a manage, withdraw, approve, contact or consent token, it stops nothing and spends nothing. It answers `confirmed` all the same, which is fine because it reveals nothing.
  - It works after a scanner's check, again when repeated, and again after the unsubscribe page was used.
  - A GET (prefetch) answers 405 and stops nothing. An expired token stops nothing. After the account is deleted it answers 200.
- **Expiry and timeouts:** expired withdraw, unsubscribe and consent links say `expired` for both `check` and `open`. A consent page opened before expiry can't confirm after it. A timed-out withdraw page deletes nothing.
- **Withdrawal:** withdrawing with the manage session works. Afterwards no link previews anything.

**`tests/r5-real-client-test.js`** (the **real Supabase client** in backend.js on 5510, links function intercepted): **53/53**. Every request body was checked:
- Page load sends only `{action:"check", purpose:<a=>, token, preview:true}` for consent, manage, revoke, approve, **decline (`purpose:"decline"`)**, contact and unsubscribe.
- The button press sends `{action:"open", purpose:<a=>}`, and the action then uses the session.
- Card: `check → open → consent-card → card-return(session)`. The Thank-you reload asks `card-return` again with the kept session.
- Manage: reload before pressing re-sends `check`. Approve on the page sends `manage op:approve`. Manage → Withdraw → Back / Forward / Reload use the manage session with no check and no open. Withdraw sends `revoke` with the manage session.
- Unsubscribe resume reuses the session with no second open. `parent-access` sends the email.
- No check or open was ever sent without a purpose. The anon apikey header is present. No page errors.

**`tests/r5-links-browser-test.js chrome firefox`** (mock, 5520): **94/94**.
- A scanner loads every link type twice; each still shows its question.
- The consent link is reused in a second tab. Thank-you reloaded twice still says Thank you. The second tab pressing after the first paid gets "Already confirmed".
- An unpressed manage link reopened in a new tab still shows "Open my settings".
- Approve and Decline on the manage page work. The emailed links afterwards show no live buttons.
- Manage → Withdraw → Reload / Back / Reload / Forward all keep the right page.
- A timed-out manage page shows "This page has timed out" with the way to new links, and still does after reload.
- A used link in a new tab says used; an expired link says expired.
- Unsubscribe and resume from a real report work. After deletion, Forward to the withdraw page shows no delete button.
- No horizontal scroll or clipping at 360 and 1280: `tests/screenshots/r5-links-{chrome,firefox}-*-{360,1280}.png`.

**`tests/r5-second-browser-test.js`** (real client, **Chrome and Firefox as two separate browsers** sharing one fake server): 9/10.
- Email plus: Chrome waits, Firefox agrees, then Chrome's press gives "Already confirmed".
- Card: Chrome cancels its check, Firefox pays, then Chrome's retry gives "Already confirmed" with no second checkout. Firefox's Thank-you reload still says Thank you.
- The one failure is LOW bug 3 (reload after "Already confirmed").

**History (global history, persistent profiles):**
- The developer's `p4c-final-history-probe chrome firefox` passes: a *pressed* link reopened from history opens nothing.
- My `tests/r5-history-unpressed-probe.js` covers what compliance asked the tester to check. Links that were *loaded but not pressed* are live in history in both browsers: approve, consent and manage (MEDIUM 2).

**Service worker, SHELL_VERSION "15"** (`tests/r5-sw-update-test.js 59f6c43`): 6/6. Each scenario installs the old copy with its SW in control, deploys the new one, then reloads.
- **A, raw tree 59f6c43 → HEAD (this release):**
  - sw.js changed (DATA_VERSION), so the browser finds the update and the banner shows.
  - After Reload, the SW serves the new confirm.html (with `FRESH_KEY`), the new backend.js (with `purpose`) and the new index.html (`backend.js?v=8`).
- **B, render.yaml builds:** SHELL_VERSION is stamped (412294177 → 3422327169). The update is picked up, and the old cache keeps serving old files until Reload.
- **C, shell files changed but sw.js byte-identical:** no update, and the old confirm.html and backend.js stay forever.

**Is a bump needed?** Not for this release:
- Installed copies pick up the new files, because DATA_VERSION changed sw.js.
- Production is unaffected, because Render stamps the checksum, which covers backend.js and confirm.html.

I still recommend bumping to "16":
- In A, the new worker installs into the *same* `satprep-shell-15` cache that the active worker serves from. An open old tab was already served the new confirm.html, backend.js and index.html *before* the user accepted the update banner. That is harmless here, because script.js, account.js and sync.js didn't change. But it is a mixed-version window.
- Any later shell-only change without a data change would never reach unbuilt installed copies (scenario C).

### Full regression (`node tests/run-suites.js`, one batch at a time)

| Batch | Result |
|---|---|
| Unit, SQL and edge | phase4c-unit 219/219, phase4c-sql 130/130, p4c-sql-attack 59/59, p4c-edge 86/86, p4c-sync-sim 9/9 |
| Phase 4c browser | **phase4c-test 187/187 three times in a row: the developer's 44px tap-target flake did not reproduce.** p4c-r2-break 98/98, p4c-retest1 96/97 (only `[lan] LAN_URL not set`, environment), p4c-tester-browser-test 189/189 (all 11 scenarios incl. supabase/sbreal/sbmagic on 5510), p4c-r2-mock-atomic 3/3, p4c-r2-row-gone 8/8, p4c-hang-probe 1/1, csp-test 39/39 (CSP_PORT 5531), p4c-xbrowser 54/54, p4c-r2-xb-consent 36/36, **xbrowser-test 66/66** (last round 64/66), xbrowser-keys 40/40 |
| Regression | browser 113, migration 53, seen 5, settings 16, doubletap 5, pwa 38, layout 32, width-sweep 93, desktop 224, phase2 90, phase2-extra 51, phase2b 105, phase2c 207, phase3 263, phase3-extra 27, p4a 105, p2c-retest 65, bar 43, banner-layout 54, chip 12, float-usefulness 23, fig-layout 5, phase2-layout 32, phase3-layout 9, phase2b-extra 47, slow-timer 17, perf 1, desktop-retest 331: all pass |
| p4a-explore-test | 169/171 in the long batch: one `styles.css net::ERR_CONNECTION_REFUSED` on 5500, and from it "practice cards equal height". This is the known Windows listen-queue refusal. **171/171 on two reruns** |
| Comparison, upgrade and finals | level-parity (5730 vs 5600) 20/20; the upgrade suites above; p4c-final-parent-test chrome+firefox+webkit 282/282 (production CSP, 0 violations); p4c-final-history-probe PASS; harder 13/13; exponent 15/15; newq 8/8; dblsubmit 3/3 |
| Last round's bug 3 (phone feedback) | `p4c-final-feedback-probe`: tree **10/10 at 360, 390 and 430** (≥80px of feedback visible after Submit); master 6/10, 9/10, 6/10. Fixed |

## Bugs

### 1. "Get a new link" button text has too little contrast. Severity: MEDIUM (accessibility; parent-facing; not live yet)

**Repro:** `node tests/r5-contrast-probe.js`. By hand: open `confirm.html?a=manage&backend=mock#t=abab…` (any used, expired, timed-out or bad link), or let a manage page time out.

**Expected:** the button text meets WCAG AA (4.5:1), like `button.btn-primary`: white on navy in light mode, `rgb(20,18,42)` on `rgb(236,235,245)` in dark mode.

**Actual:** `a.btn.btn-primary` text is `rgb(124,58,237)` on `rgb(30,27,58)`, **2.89:1** (light). In dark mode it is `rgb(184,164,252)` on `rgb(236,235,245)`, **1.82:1**. The affected buttons:
- "Get a new link" on the used, expired and timed-out pages
- "Get new links" on the invalid page
- "Get my links" on the consent link's "Already confirmed" page

**Evidence:** `tests/screenshots/r5-contrast-getlinks-dark.png`, `tests/screenshots/r5-links-chrome-timed-out-360.png`, `tests/screenshots/r5-links-firefox-used-360.png`.

**Cause:**
- `styles.css:3461` `.confirm-card a { color: var(--accent-ink); }` also applies to anchors styled as buttons.
- Only `a.btn-danger` gets its own colour back (`styles.css:3676`).

**Fix idea:** add `.confirm-card a.btn-primary { color: <the btn-primary text colour>; }` next to line 3676.

### 2. A link loaded but not pressed stays live in global history (compliance R5-1). Severity: MEDIUM (residual risk by design; owner or compliance decision, rated "fix soon" by compliance)

**Repro:** `node tests/r5-history-unpressed-probe.js` (Chrome and Firefox persistent profiles, mock on 5520). A parent opens three links and leaves each without pressing:
- a consent request (email plus, FR, aged 14)
- a manage link
- an approve link (US card consent with sharing, one tutor requested)

The browser closes. Someone else reopens each address from the profile's History DB / places.sqlite.

**Actual (both browsers):**
- approve: "Approve …?" → **Approved**
- consent: "I'm their parent or guardian, and I agree" → **Thank you** (consent given)
- manage: "Open my settings" → **Manage your consent**

Pressed links are dead in history (developer probe PASS).

**Note:** this is decisions (a) and (b) working as designed. It is the reverse side of making links safe from scanners. The consent case is new in round 5: until now, opening the consent link spent it. Compliance's suggested mitigation and sign-off apply. Do not record anything on `check`.

### 3. Reloading a page that showed a link's final state says "This link doesn't work". Severity: LOW (confusing text; the same logic existed before round 5)

**Repro:** `node tests/r5-reload-terminal-probe.js`, or the last step of `tests/r5-second-browser-test.js`.

**Actual:**
- A confirmed consent link shows "Already confirmed". After a reload it shows "This link doesn't work. It may have been copied incompletely. Try opening it from the email again", with no button.
- A used manage link shows "This link has been used". After a reload it shows "This link doesn't work" with "Get new links".

**Expected:** the same message after a reload.

**Cause:** on a final state, confirm.html clears `satprep:fresh:<action>` (`store(FRESH_KEY + action, "")`, in the check handler and in `pageSession()`). A reload then has no link and no session, and `begin()` falls into `bad("invalid")`.

**Fix idea:** keep the last final state, or the link, per tab and show it again. Or don't clear the fresh link on `done` / `used` / `expired`.

### 4. "Withdraw consent and delete the account" opened in a new tab says "This link doesn't work". Severity: LOW (the same code existed before round 5)

**Repro:** `tests/r5-links-browser-test.js`, step "Withdraw opened in a new tab (Ctrl+click)". This happens in both Chrome and Firefox.

**Actual:** "This link doesn't work" with "Get new links". The new tab gets no copy of sessionStorage, so it has no session. A parent who middle-clicks, or uses "Open in new tab", can't withdraw from there.

**Fix idea:** make the Withdraw control a `<button>` that navigates the same tab, or explain on that page that the withdraw page must be opened from the manage page.

### 5. The emailed approve link for a tutor already declined on the manage page says "This link doesn't work … copied incompletely". Severity: LOW (wording)

**Repro:** `tests/r5-links-browser-test.js` ("emailed approve/decline links after deciding on the manage page": `ap2`). Also in `r5-edge-links-test.js`: `check` answers `gone`.

**Expected:** "Already decided" / "Nothing to approve".

**Cause:** `ended()` maps `gone` to the "already" text only for `revoke` and `decline`.

### Notes (not bugs)

- **Mock checkout only:** Back after paying shows the fake checkout with "Pay" again, and pressing it says "This link doesn't work". In production this page is Stripe's own.
- **One-click POST answers:** a one-click POST with a non-unsubscribe token answers `{ok:true, state:"confirmed"}` and changes nothing. This is acceptable; it doesn't reveal whether the token exists.
- **Mock-only 404s:** on built copies the mock still requests `supabase/functions/_shared/{templates,report-core,contacts-core}.js`, which return 404 (known).
- **Server housekeeping:**
  - My background server (`tests/r5-serve-builds.js`: 5520, 5600 and 5730) stops at its 2-hour task limit.
  - The developer's 5510 server is already stopped. To rerun the supabase scenarios, serve `%TEMP%\satprep-sb5510` on 5510 again.

## Test files changed (tests/ only; no assertion of any existing suite loosened)

- `tests/p4c-final-upgrade-test.js` (my own suite): new mode `scurve`. It runs the math mode with only the 18 S-curve IDs as the retired plants, adds them to the math seen list, and checks that they are questions of master's bank. In that mode the finished-test plants go into its math module.
- New scripts:
  - `tests/r5-edge-links-test.js`
  - `tests/r5-real-client-test.js`
  - `tests/r5-links-browser-test.js`
  - `tests/r5-second-browser-test.js`
  - `tests/r5-history-unpressed-probe.js`
  - `tests/r5-reload-terminal-probe.js`
  - `tests/r5-contrast-probe.js`
  - `tests/r5-sw-update-test.js`
  - `tests/r5-bank-diff.js`
  - `tests/r5-changed-items-check.js`
  - `tests/r5-determinism.js`
  - `tests/r5-serve-builds.js`
  - `tests/r5-probe-servers.js`
  - `tests/r5-peek.js`
  - `tests/r5-env.js`

## Not tested

- `p4c-retest1-test lan`: there is no LAN copy on this PC, and serving the repo on the LAN interface would open a firewall prompt in an unattended run.
- Real mail scanners (Outlook / Defender Safe Links, Gmail): only a simulated scanner was used, one that loads the page and runs its script.
- Safari / WebKit global history: WebKit through Playwright has no persistent history database.
- Real devices: phone widths were emulated.
- Hosted Supabase (Deno and the Edge Runtime, PostgREST/RLS, Vault, the real `TOKEN_SECRET`), real Stripe Checkout (whose page after Back, once paid, I couldn't test), and Resend / List-Unsubscribe in real mail clients.
- A deeper content review of the 996 reworded items: the content reviewer is auditing in parallel. I only did the mechanical checks above.
