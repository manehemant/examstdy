# App fix round 5 (dev): parent consent pages

Date: 2026-10-26. Branch `phase-4c`, uncommitted (nothing committed or pushed; `config.js` untouched). Run on the Windows ops PC.

## 1. What round 5 (owner's Mac) had already done, checked in the code

| Item | Status | Evidence |
|---|---|---|
| Tester bug 1: reloading the card check's "Thank you" said "cancelled" | **Fixed** | `confirm.html` keeps the Checkout session id in `sessionStorage` (`satprep:card-session`). A reload of `a=card-return` asks again and gets "Thank you … the account is confirmed". Browser-checked in all three engines (`p4c-final-parent-test`: "reloading the Thank-you page still says Thank you"). |
| Tester bug 2 / R-B: tokens in global history | **Fixed by design** | Every emailed link is now one-time and expires (`link_tokens`, `open_link()`, `link_session()` in the schema). The address in history still holds `#t=…`, but once used it opens only "This link has been used". `p4c-final-history-probe`: Chrome and Firefox each have 1 history entry with a token; reopened, it says used and offers new links, with no manage or withdraw controls. |
| M1: "final choice" sentence | **Done** | `confirm.html` `#cfShareNote`, notice `templates.js` ("Your choice about sharing") and `privacy.html` all say "This choice is final for this account: if you leave sharing off, or turn it off later, it can't be turned on again". `CONSENT_NOTICE_VERSION` is `2026-10-c` in both `consent.js` and `templates.js` (unit test checks they agree). |
| N-2: "precise location" | **Done** | `privacy.html:70`. |
| R-C: F2 device flag | **Done** | `account.js:210-228`: `age-entry` remembers an under-age birth year and country on the device, and refuses an older year or one that would skip the parent. Disclosed in `privacy.html:73`. |

**Bug found in round 5:** the real (Supabase) client never sent `purpose` to the links function (`backend.js` `confirmLink` body). So every "open" against the real server answered `invalid`, and **no emailed link would have worked in production**. The mock passed `opts.purpose` directly, so no test caught it. Fixed: `purpose` is now in the request body.

## 2. What I changed

### (a) Page load never uses a link up
- **New SQL `link_state(p_token, p_purpose)`** (`stable`, read-only, `security definer`, service role only, revoked from public/anon/authenticated). It answers the same states as `open_link()` (ready, used, expired, gone, done, invalid) and writes nothing.
- **links function: new action `check`.** It calls `link_state()`. For a ready link it answers that page's normal **preview**, which only reads: it sets `preview = true` and reuses the existing preview code with the looked-up link instead of a session. A **manage** link answers only `{ ok, state: "ready" }`. A check never returns a session. `open` is now the separate, explicit spending call, and only the button press sends it.
- **confirm.html:**
  - On load it takes the token out of the address and keeps it in `sessionStorage` (`satprep:fresh:<action>`, per tab, so a reload before pressing still works). Then it calls `check` only.
  - Consent, approve, decline, contact, unsubscribe and withdraw pages look as before: the preview with its one button. That button press calls `open` (new `pageSession()`) and then the action, so these pages still need one click.
  - Manage links show a new step, **"Your consent settings" with "Open my settings"**, which spends the link and opens the manage page. This is one extra click for manage only.
  - A used link reopened in the same tab: `check` says used, so the page uses the tab's kept session as before.
  - The legacy return address `a=consent&card=…` with the link (from Stripe, not an email) still opens a session on load. This is allowed because the consent link is reusable.
- **Mock backend:** same `linkState()` / `check` / `openLink()` behaviour.

### (b) The consent link is reusable until confirmed or expired
- `open_link()` (SQL and mock) no longer refuses a consent link that was opened before. Each press gives a new session. `token_used_at` becomes `coalesce(token_used_at, now())`, which records the first opening only.
- The link still answers `done` once consent is confirmed and `expired` after 7 days.
- Manage, withdraw, approve and decline links keep their one-time behaviour. Contact links do too.

### Kept (all re-tested)
- Tokens never stay in the URL after load. `sessionStorage` is per tab.
- A used link reopened in the same tab works.
- Back and Reload work on manage, manage → Withdraw, and Back from Withdraw.
- Approve and Decline work on the manage page.
- Reloading the card "Thank you" page shows the right message.
- **One-click unsubscribe:** the `List-Unsubscribe` POST (`?action=unsubscribe&token=…`, form body) is a separate server path. It needs no button and no `check`/`open`, and it is unchanged. `p4c-edge-test` still passes "RFC 8058: one-click unsubscribe … works" and the repeated POST. The unsubscribe link itself stays reusable for 60 days.

### Wording
- **Consent notice: unchanged**, so there is no version bump (still `2026-10-c` in both files). Its "Withdraw" item ("each of these links works once and for 7 days") is still true.
- Consent request email (outside the notice): the old line "the link below works once … finish in that browser window" is now "The link below works for 7 days, until you've confirmed. Opening it changes nothing: the page waits for you to press its buttons."
- `privacy.html:80`: links are used when you press the page's button, not on load. The consent request's link works until confirmed.
- `confirm.html`:
  - The card-cancelled message without a kept token now says to open the email link again, instead of "ask your child to send a new request".
  - The unreachable consent "used" text has been made neutral.
- Comments and README updated: schema, `links/index.ts`, `contacts-core.js`, `util.ts`, `templates.js`, `supabase/README.md`.

### CSP and cache
- `confirm.html`'s inline script changed. The new hash in `render.yaml` is `sha256-CaiYHCw9Q5vL+jNLA2so4SA4npLte/+UzWYW41f9rco=`, and the unit test and csp-test both confirm it.
- `backend.js?v=7` → `v=8` in `index.html` and `confirm.html`.
- **sw.js not touched (owned by the other developer).** Render's build stamps `SHELL_VERSION` from a checksum, so production is fine. For local, installed copies, `SHELL_VERSION` (`"15"`) should be bumped when that developer next edits `sw.js`. `confirm.html`, `backend.js` and `privacy.html` are precached shell files.

## 3. Files touched
`confirm.html`, `backend.js`, `index.html` (version only), `privacy.html`, `render.yaml` (hash only), `supabase/migrations/20261012000001_schema.sql`, `supabase/functions/links/index.ts`, `supabase/functions/_shared/{templates.js,contacts-core.js,util.ts}`, `supabase/README.md`. Tests: `tests/{phase4c-unit-test,phase4c-sql-test,p4c-sql-attack-test,p4c-edge-test,p4c-final-parent-test,p4c-final-history-probe,csp-test}.js`.

Not touched: `consent.js`, `account.js`, `script.js`, `config.js`, `sw.js`, `build-*.js`, `data/**`, `tests/audit-*`.

## 4. Suite results (this PC, `node tests/run-suites.js`, 5500 server, tools from `%USERPROFILE%\satprep-ops\tools`)

| Suite | Result |
|---|---|
| phase4c-unit-test | **219/219** (new: check doesn't consume; check returns the consent preview with no session; consent link reusable, then `done`; manage check ×3 stays ready, then used after open; withdraw check deletes nothing; email wording) |
| phase4c-sql-test | **130/130** (new: `link_state()` writes nothing (row counts and `used_at`) and is declared `stable`; consent link reusable with `token_used_at` kept; `done` after confirm; expired) |
| p4c-sql-attack-test | **59/59** (a student can't call `link_state` either) |
| p4c-edge-test | **86/86** (real Edge Function code: check on consent, approve, decline, manage, withdraw and unsubscribe uses nothing, starts no session, approves, deletes and stops nothing; open spends; one-click unsubscribe unchanged) |
| p4c-sync-sim-test | 9/9 |
| phase4c-test | 186/187 on the first run (`[consent phone] consent-sent: tap targets at least 44px`, "Start practising" measured 327x44 on the student's app screen). **187/187 on both reruns.** Flaky and unrelated: that screen and its CSS were not changed. |
| p4c-r2-break-test | 98/98 |
| p4c-tester-browser-test | 155/155 (8 local scenarios) + **34/34** for supabase, sbreal and sbmagic. Those three were run against a scratch copy with a fake-project `config.js` (`%TEMP%\satprep-sb5510`, served on 5510; the repo's `config.js` was not changed). 189 in total. |
| p4c-final-parent-test chrome firefox webkit | **282/282** under the production CSP, 0 violations, 0 page errors. New checks: a "scanner" tab loads the consent, approve and manage links first, and they still work for the parent. Page load alone doesn't consume the manage link. Reload before pressing keeps the "Open my settings" step. The step has no horizontal scroll at 360px. The consent link works in a second tab before confirming. A used manage link reopened in the same tab still works. M1 sentence present. |
| p4c-final-history-probe | **PASS** (Chrome and Firefox): the token in history opens nothing; the page now shows "Open my settings" before spending |
| csp-test | **39/39** (new: on load there is no session, the token waits in the tab, and the button spends it) |
| Extra: p4c-xbrowser-test / p4c-r2-xb-consent-test | 54/54, 36/36 |
| Extra: p4c-retest1-test | 96/97. The only failure is `[lan] LAN_URL not set`: there is no LAN copy on this PC, so this is environment only. |

`node --check` passes on all changed `.js` files and on `script.js` and `questions.js`. `links/index.ts` loads under Node type stripping (edge test).

## 5. Risks and notes for the tester and compliance
- **The consent link is reusable (decision b).** Anyone who reaches the consent link before the parent confirms can open the consent step again from history or the mailbox. This includes a child on a shared computer. For card consents, finishing still needs a card payment. For email plus, it needs only the button, which is the same exposure as an unopened link before. Once confirmed, the link only says "Already confirmed".
- **The manage page needs one extra click** ("Open my settings"). Other pages keep one click. A scanner that also *clicks* buttons would still spend a link; that case is outside the decision.
- **`check` reveals the page's preview data to whoever holds an unused link:** the masked student email, the contact email on approve, and the student email on withdraw. This is the same data the page showed before after opening. The manage check reveals only the state.
- **Deploy:** the migration file was edited in place, as before (`create or replace`, plus new `revoke`/`grant` lines for `link_state`). Deploy the links function together with the new `backend.js`: the old client never sent `purpose`.
- **Saved progress:** not affected. No question IDs, `localStorage` keys or `bank.js` changed. New `sessionStorage` key `satprep:fresh:<action>`, per tab, only on confirm.html.
- **Not tested:** real Deno or Supabase runtime, real mail-scanner behaviour (simulated by a tab that loads the link and runs its script), Safari history.
- **Housekeeping:** the background `python -m http.server 5510` (serving `%TEMP%\satprep-sb5510` for the supabase scenarios) has since been stopped at its time limit. To rerun those scenarios, serve that folder on 5510 again. The scratch copy can be deleted. New screenshots: `tests/screenshots/p4c-final-parent-*-manage-open-360.png`.

## Fix round after final test
Fixes bugs 1 and 5 from `reports/testing/2026-10-26-phase-4c-round5-final.md`. Bugs 2, 3 and 4 are unchanged.

**Changes**
- **Bug 1 (contrast), `styles.css`:** added `.confirm-card a.btn-primary { color: var(--btn-primary-ink); }` below the `a.btn-danger` rule. Links styled as buttons now use the button's own text colour instead of the accent link colour from `.confirm-card a`. The only button-style links on confirm.html are "Get a new link" / "Get new links" / "Get my links" (`btn-primary`) and Withdraw (`btn-danger`, already handled). privacy.html has none.
- **Bug 5 (wording), `confirm.html` only:** the approve copy has a new `gone` entry, "Already decided" / "This request was already decided, or removed. Nothing else to do." `ended()` shows it when `check` answers `gone`. The links function and `backend.js` are unchanged.
- **Version bumps:** `styles.css?v=18` → `19` in index.html, confirm.html and privacy.html. `SHELL_VERSION` `"15"` → `"16"` in sw.js (only that line). No test hard-codes the shell version.
- **CSP, `render.yaml`:** the hash of confirm.html's changed inline script was updated: `sha256-CaiYHCw9…` → `sha256-0nRwALmKQKx3vKfrkeqNQ1jXtadC/p7vgMuFO05Fmr0=`, on the confirm.html header only.
- **Not touched:** `bank.js`, `data/`, `build-*.js`.

**Results**

| Run | Result |
|---|---|
| r5-contrast-probe (5500) | "Get new links": light 255,255,255 on 30,27,58 = **16.5:1**; dark 20,18,42 on 236,235,245 = **15.45:1**. Identical to `button.btn-primary` (was 2.89 / 1.82) |
| phase4c-unit-test | 219/219 |
| p4c-edge-test | 86/86 |
| p4c-final-parent-test chrome | 94/94 |
| pwa-test | 38/38 |
| r5-links-browser-test chrome (5520) | 47/47. The approve link of the tutor declined on the manage page (`ap2`) now shows "Already decided" with no button |
| r5-edge-links-test | 39/39 |
| csp-test | **Not run.** Its default port 5520 is held by the tester's `r5-serve-builds.js`, and setting `CSP_PORT` was not permitted in this session. Static check run instead (same hashing as csp-test): every inline script hash of index.html, confirm.html and privacy.html is in render.yaml. Rerun with `CSP_PORT=5531` |
