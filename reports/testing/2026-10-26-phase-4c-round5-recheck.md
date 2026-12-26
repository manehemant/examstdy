# Phase 4c fix round 5: recheck after the final test (tester)

Date: 2026-10-26. Branch `phase-4c`, uncommitted working tree on top of 36850dd.
This recheck covers bugs 1 and 5 from `2026-10-26-phase-4c-round5-final.md` and the "Fix round after final test" section of `2026-10-26-app-fix-round5-dev.md`.

**Verdict: PASS**

Bug 1 (contrast) and bug 5 (wording) are fixed. Every suite in scope passed with 0 failures. Bug 2 (compliance R5-1: a link that was loaded but not pressed stays live in browser history) is still open. The operator deferred it to the next cycle, so it does not count against this recheck. Bugs 3 and 4 (LOW) were not changed and are still open.

## What changed (git diff)
- `styles.css`: one new rule, `.confirm-card a.btn-primary { color: var(--btn-primary-ink); }`. It comes after `.confirm-card a` (line 3461) and is more specific, so it wins. `--btn-primary-ink` is defined in both themes (lines 73 and 155). `.btn-primary:hover` changes only the background, so hover contrast is not affected.
- `confirm.html`: new approve copy `gone` ("Already decided" / "This request was already decided, or removed. Nothing else to do."), and `ended()` uses it for `gone`. The revoke and decline branches come first and are unchanged. `styles.css?v=19`.
- `index.html`, `privacy.html`: `styles.css?v=19`. `sw.js`: `SHELL_VERSION` changed from 15 to 16 (only that line). `render.yaml`: new confirm.html script hash.
- `tests/p4c-final-upgrade-test.js` was also changed (adds a "scurve" mode). This is outside the fix-round notes and was not rerun here.

## Checks
| Check | Command | Result |
|---|---|---|
| Syntax | `node --check sw.js`, new test file | OK |
| Bug 1 contrast | `node tests/r5-contrast-probe.js http://127.0.0.1:5500/` | "Get new links": light 255,255,255 on 30,27,58 = **16.5:1**; dark 20,18,42 on 236,235,245 = **15.45:1**. Identical to `button.btn-primary` in both modes (before the fix: 2.89 / 1.82) |
| Bug 1 screenshots | `tests/screenshots/r5-contrast-getlinks-light.png`, `-dark.png` | Viewed. The button text is clearly readable in both modes and the footer links still use the accent colour |
| Bug 5 | r5-links-browser-test log, plus reading the code | The approve link of the tutor declined on the manage page (`ap2`) now shows "Already decided" with no button (before: "This link doesn't work … copied incompletely"). The body text is accurate for both a decline and a removal |
| CSP | `node tests/r5-env.js CSP_PORT=5531 R5_BASE_URL=http://127.0.0.1:5500/ -- csp-test "r5-links-browser-test chrome"` | csp-test **39/0**, including "no CSP violation reported and no CSP error in the console" and the confirm.html hash check |
| Links | same run | r5-links-browser-test chrome **47/0** |
| Parent flow | `node tests/run-suites.js "p4c-final-parent-test chrome firefox webkit"` | **282/0** |
| SW update | `node tests/run-suites.js r5-sw-update-test pwa-test` | r5-sw-update-test **6/0**, pwa-test **38/0**. Note: r5-sw-update-test compares HEAD~1 with HEAD (committed trees), so its log says "SHELL 15 -> 15". It does **not** cover the 15 to 16 change in the working tree |
| Shell 15 to 16 (new test) | `node tests/run-suites.js r5-recheck-sw16-test` | **12/0**. HEAD (shell 15) installed, then the working-tree app files deployed, as a raw tree and as a render.yaml build. Each time a new worker was found waiting, the update banner showed, and after Reload the copy served the new confirm.html ("or removed"), `styles.css?v=19` in index.html and confirm.html, and the new CSS rule. confirm.html loaded through the service worker shows "Get new links" in white on 30,27,58. No page errors |
| Regression | `node tests/run-suites.js phase4c-test phase4c-unit-test` | **187/0** and **219/0** |

New test file: `tests/r5-recheck-sw16-test.js`.

## Bugs
No new bugs.

Still open (not counted here):
- Bug 2 / R5-1 (MEDIUM): a link loaded but not pressed stays live in history. Deferred by the operator to the next cycle.
- Bug 3 (LOW): reloading a page that showed a link's final state says "This link doesn't work".
- Bug 4 (LOW): Withdraw opened in a new tab says "This link doesn't work".

## Not tested
- Firefox and WebKit for r5-links-browser-test and csp-test. Only Chrome was asked for and run.
- The new `scurve` mode in `tests/p4c-final-upgrade-test.js`. It was not part of this recheck.
- Production deploy on Render (real headers): CSP was checked only through csp-test's local header server.
