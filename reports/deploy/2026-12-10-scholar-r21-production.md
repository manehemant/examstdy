# Production deploy: scholar-r21 870b3abf

**Verdict: DEPLOYED.** examstdy.com serves release 870b3abf, and the production head is 870b3abf. There was no rollback.

- **Scripted totals:** HTTP 70 passed, 0 failed. Browser 254 passed, 0 failed.
- **Bytes:** every served file the release added or changed is byte-identical to the tree. That is 30 files, plus sw.js (identical apart from its build-stamped SHELL_VERSION) and the 7 exam directory copies of index.html.
- **Headers and CSP:** unchanged.

- **Date:** 2026-12-10, by examstdy-deployer on Dhruv's PC.
- **Release:** `scholar-r21` at 870b3abf (the branch tip is also 870b3abf). It contains:
  - the question-link ID lists (`content-dist/links/<pack>.<sha12>.json`, four packs): a `?q=` ID that isn't on its pack's list is refused, which closes the stale-file gap (D3) for 8a36xzh9t7 and a6mpw6sf1x;
  - sign-up returns: an unanswered return (`qa=n`) follows the medium rule;
  - the Marathi weak-spot set title "कच्चे प्रश्न पुन्हा सोडवा", and two reworded "easy" lines in script.js;
  - admin Traffic: paid and paid_social merged into one Medium row;
  - alt-text batch 4: alt, hint, explanation and level fixes on 10 msse-intel items (9 served q files, 4 rebuilt chunks);
  - version bumps: `core/qlink.js?v=11`, `core/landing.js?v=9`, `core/workspace.js?v=44`, `core/strings.js?v=33`, `script.js?v=51`, `admin.js?v=24`, SHELL_VERSION 165.
- **Pushed:** `git push origin 870b3abf:refs/heads/production`, a fast-forward from 74e35aa1 to 870b3abf. Nothing was force-pushed.
  - Before the push, `origin/production` was 74e35aa1, and `git merge-base --is-ancestor origin/production 870b3abf` said yes, so no hotfix was lost.
- **Staging:** skipped (owner, 2026-11-19). The tester's local runs and suites in the test report stand in for the preflight.

## Gate: both passes for 870b3abf
- **Tester:** PASS WITH LOWS, `reports/test/2026-12-10-scholar-r21-870b3abf.md` (origin/scholar-r21-test 55952c5a).
  - 15 suites pass with 0 failures, and the Chrome probe on the mock backend passes.
  - The only finding is Low: on throttled 3G the list adds about 0.2 to 0.9 s to the `?q=` landing.
- **Compliance:** CLEAR, delta 74e35aa1..870b3abf, `reports/compliance/2026-12-10-scholar-r21-delta-870b3abf.md` (origin/scholar-r21-compliance 95696b7e).
- Both gate branches differ from 870b3abf only by their report files (`git diff --stat` shows one added file each).

## Migrations and functions
- **None.** `git diff --name-status 74e35aa1 870b3abf` has no `supabase/` or `render.yaml` entry. The release is static only, which agrees with compliance.
- **Ops issues:** none filed. The brief asked for no info pings.

## Render
- **Live at the second poll** (about a minute after the push, polling every 30 s). The live `index.html` loads `script.js?v=51`; at the first poll it still loaded v=50.
- **SHELL_VERSION:** the source value is "165". The live build stamp is **2556656778** (r20 was 4278698860). It changed, so installed users get the update bar.

## Live checks

| # | Check | Result | Evidence |
|---|---|---|---|
| 1a | Changed and added served files, byte for byte against `git show 870b3abf:<path>` | PASS (30/30) | admin.html, admin.js, index.html, script.js; core/landing.js, qlink.js, strings.js, workspace.js; the four link lists (mpsc-pre.da6016f03b4b, msse-4.bf4cf57a96c6, msse-7.6f96cad5a97d, upsc-pre.3300ce1e570c); the four rebuilt msse-intel chunks (analogy.0d519e365b31, mirror-image.89a975d9510b, series.e61190680193, water-image.56c7b8e977b7); the 9 batch-4 q files (2jxkn65fuz, 4jhugb2nbl, 4tujldtlex, 7qi9lzaurs, sd9zvawss4, vc4u07rjyz, vdn8w7dh0p, xoccvcwln8, z6dr8tm66e); the four pack.js files and packs/registry.js. Live version strings: qlink v11, landing v9, workspace v44, strings v33, script v51, admin.js v24. |
| 1b | sw.js | PASS (1/1) | Identical to the tree apart from the SHELL_VERSION line (source 165, stamp changed). |
| 1c | The 7 exam directories serve index.html | PASS (7/7) | `/jee-main/`, `/jee-adv/`, `/neet/`, `/upsc-pre/`, `/mpsc-pre/`, `/msse-4/` and `/msse-7/` are byte-equal to the tree's index.html. |
| 1d | CSP | PASS (12/12) | Each URL sends exactly one CSP, equal to render.yaml's for that page: `/`, `/index.html`, `/msse-4/`, `/msse-4`, `/msse-7/`, `/msse-7`, `/msse-4/?q=8a36xzh9t7`, `/msse-4/?q=pr66sh6nad`, `/privacy.html`, `/trademarks/`, `/auth/confirm/` and `/admin.html`. |
| 1e | Cache-Control `no-cache` | PASS (11/11) | `/`, `/index.html`, `/sw.js`, the four msse paths, `/msse-4/?q=pr66sh6nad`, `/msse-7/?q=9628kptr47`, `/auth/confirm/` and `/admin.html`. |
| 1f | `X-Robots-Tag` | PASS (9/9) | `noindex` exactly once on the four new link lists, `content-dist/q/2jxkn65fuz.json`, the new chunk `series.e61190680193`, `packs/msse-4/pack.js` and `admin.js`; `noindex, nofollow` on `admin.html`. |
| 2 | Stale links `/msse-4/?q=8a36xzh9t7` and `?q=a6mpw6sf1x`, signed out, mr and en, at 390 and 1366 | PASS (72/72) | 200. `LANDING.state()`: `refused` true, `fromAd` false, the usual five (neither stale ID among them). The refused pill reads "लिंकमधला प्रश्न सरावात नाही." / "The question in that link isn't part of practice.". Right language, one link-list request, no sideways scroll, no console or page errors, no failed requests. Render still serves both stale files (200), so this is the r21 list refusing them live. |
| 3 | Normal and ad links `/msse-4/?q=pr66sh6nad`, `/msse-4/?q=7f0q5zl0je`, `/msse-7/?q=9628kptr47`, and the campaign form `/msse-4/?q=pr66sh6nad&utm_source=facebook&utm_medium=paid_social&utm_campaign=c2&utm_content=s4-mr-q31`, same matrix | PASS (132/132) | 200. Each leads with its question (`ids[0]` is the ID, `fromAd` true, `refused` false, no refused line). The campaign form is counted as paid (`paid` true). Same language, list, scroll and error checks as check 2. |
| 4 | Plain landings `/msse-4/` and `/msse-7/`, mr and en, at 390x844 and 1366x768 | PASS (64/64) | 200, the five, no refused line, fits one screen (scrollHeight equals the viewport, every option and the top button inside it), one link-list request, no sideways scroll, no console or page errors. |
| 5 | Home `/`, nothing chosen, at 390 and 1366 | PASS (10/10) | 200, `<html lang="mr">`, exactly the Class 4 and Class 7 cards (`msse-4`, `msse-7`), no sideways scroll, no console or page errors. |

- **Method:**
  - **HTTP checks:** raw `https` requests, so duplicate headers are counted.
  - **Browser checks:** puppeteer-core through `tests/lib.js` (downloads go to a temp folder) with `autologin: false`, `exam: null` and `paused: true`, so no test hook was injected into the live site.
  - **Clean state:** each case ran in a fresh browser context with `examstdy.nocount` set before any page script ran. The language was set through `examstdy.lang` in localStorage, so the URLs are exactly the ones above.
  - **No accounts:** none was created, nobody signed in, and no form was submitted.
- **Probes:** `%TEMP%\deploy-r21\poll.js`, `http.js` and `live.js`, scratch files that are not committed. Screenshots in `%TEMP%\deploy-r21\shots\`.
- **Not served, as designed:** the four `packs/<id>/manifest.json` files changed but are source only (render.yaml); each is embedded in its pack.js, which is byte-equal above.

## Not covered live
- **Sign-up returns (`qa=`), the weak-spot title and the admin Medium table** need an account or the admin role. Their served files are byte-identical to 870b3abf, and the tester drove them on the mock backend.
- **Batch 4 items in the browser.** Their q files and chunks are byte-identical to the tree; the tester opened all 9 by ID.
- **The tester's Low (list timing on throttled 3G)** was not re-measured live.
- **The service worker update from r20,** real phones, Safari and Firefox.

## Observations (not failures)
- **D3 (closed client-side):** Render still serves the stale files with old bytes: `content-dist/q/8a36xzh9t7.json` (1136 B), `content-dist/q/a6mpw6sf1x.json` (1033 B) and the replaced chunks from r20 (`analogy.7400b3306863`, `series.0f94e12ac933`, `mirror-image.59d80c90acf2`, `water-image.331fa6cec6e2`). Nothing in the new build references them, and check 2 shows the two stale links are now refused. "Clear build cache & deploy" on Render remains optional for the owner.

## Remaining
- **Owner:** nothing required.
- **Operator:**
  - fast-forward `deploy-scholar-r21` to 870b3abf, then commit and push this report on it, if the deployer could not;
  - merge `production` (870b3abf) back into `phase-4c`;
  - remove the `deploy-r21` worktree once the report is merged.
