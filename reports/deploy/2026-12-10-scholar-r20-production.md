# Production deploy: scholar-r20 74e35aa1

**Verdict: DEPLOYED.** examstdy.com serves release 74e35aa1, and the production head is 74e35aa1. There was no rollback.

- **Scripted totals:** HTTP 49 passed, 0 failed. Browser 84 passed, 0 failed.
- **Bytes:** every served file the release added or changed is byte-identical to the tree. That is 18 files plus sw.js (identical apart from its build-stamped SHELL_VERSION) and the 7 exam directory copies of index.html.
- **Headers and CSP:** unchanged.

- **Date:** 2026-12-10, by examstdy-deployer on Dhruv's PC.
- **Release:** `scholar-r20` at 74e35aa1 (the branch tip is also 74e35aa1). It contains:
  - the new set-aside line for below-floor weak spots (`q.weakSetAside`, EN and MR), replacing an "easy" label;
  - alt-text batch 3: alt, hint, explanation and level fixes on 10 msse-intel PUP items (2019, 2021, 2022);
  - a6mpw6sf1x relabelled to t1, so its link file is removed;
  - version bumps: `core/strings.js?v=32`, `core/runner.js?v=45`, SHELL_VERSION 164.
- **Pushed:** `git push origin 74e35aa1…:refs/heads/production`, a fast-forward from 7aa18ac0 to 74e35aa1. Nothing was force-pushed.
  - Before the push, `origin/production` was 7aa18ac0, and `git merge-base --is-ancestor 7aa18ac0 74e35aa1` said yes, so no hotfix was lost.
- **Staging:** skipped (owner, 2026-11-19). The tester's local runs and suites in the test report stand in for the preflight.

## Gate: both passes for 74e35aa1
- **Tester:** PASS WITH LOWS, `reports/test/2026-12-10-scholar-r20-74e35aa1.md` (origin/scholar-r20-test 67cefddd).
  - 9 suites pass with 0 failures, and the Chrome probe on the mock backend passes.
  - The only low is the known stale-file gap (D3), which now also covers a6mpw6sf1x.
- **Compliance:** CLEAR, delta 7aa18ac0..74e35aa1, `reports/compliance/2026-12-10-scholar-r20-delta-74e35aa1.md` (origin/scholar-r20-compliance ade66e27).
  - With it, a Marathi proofread PASS (no change) of `q.weakSetAside`: `reports/content/2026-12-10-scholar-r20-marathi-proofread.md`.
- Both gate branches differ from 74e35aa1 only by their report files.

## Migrations and functions
- **None.** `git diff --name-status 7aa18ac0 74e35aa1` has no `supabase/` or `render.yaml` entry. The release is static only, which agrees with compliance.
- **Ops issues:** none filed. The brief asked for no info pings.

## Render
- **Live at the third poll** (about a minute after the push, polling every 30 s). The live `index.html` loads `core/strings.js?v=32` and `core/runner.js?v=45`. Before the push it loaded v=31 and v=44.
- **SHELL_VERSION:** the source value is "164". The live build stamp is **4278698860** (r19 was 3481012913). It changed, so installed users get the update bar.

## Live checks

| # | Check | Result | Evidence |
|---|---|---|---|
| 1a | Changed and added served files, byte for byte against `git show 74e35aa1:<path>` | PASS (18/18) | core/runner.js, core/strings.js, index.html, packs/msse-4/pack.js, packs/msse-7/pack.js, packs/registry.js; the 3 new msse-intel chunks (analogy.7400b3306863, water-image.331fa6cec6e2, mirror-image.59d80c90acf2); and the 9 rewritten `content-dist/q/` files: 0f9c5rey3f, 0qz3mwfv7l, 3vw1xjeimq, 7raa4akeve, i23w0y83d2, lm9wh4ujla, n0sknittag, om3e5b4vgi, vrw2yh7fs7. |
| 1b | sw.js | PASS (1/1) | Identical to the tree apart from the SHELL_VERSION line. |
| 1c | The 7 exam directories serve index.html | PASS (7/7) | `/jee-main/`, `/jee-adv/`, `/neet/`, `/upsc-pre/`, `/mpsc-pre/`, `/msse-4/` and `/msse-7/` are byte-equal to the tree's index.html. |
| 1d | CSP | PASS (11/11) | Each URL sends exactly one CSP, equal to render.yaml's for that page. The URLs: `/`, `/index.html`, `/msse-4/`, `/msse-4`, `/msse-7/`, `/msse-7`, `/msse-4/?q=vrw2yh7fs7`, `/msse-4/?q=pr66sh6nad`, `/privacy.html`, `/trademarks/` and `/auth/confirm/`. |
| 1e | Cache-Control `no-cache` | PASS (9/9) | Present on `/`, `/index.html`, the four msse paths, the two `?q=` links and `/auth/confirm/`. |
| 1f | `X-Robots-Tag: noindex` | PASS (3/3) | Sent exactly once on `content-dist/q/vrw2yh7fs7.json`, the new chunk `analogy.7400b3306863` and `packs/msse-4/pack.js`. |
| 2 | `/msse-4/?q=vrw2yh7fs7`, signed out, mr and en (`?lang=`), at 390 and 1366 | PASS (24/24) | 200. The card leads with the linked question (`LANDING.state()`: ids[0] is the id, `fromAd` true, `refused` false), with no refused pill. The page language is right, with no sideways scroll and no console or page errors. The card's figure `alt` equals the batch 3 alt in the tree's link file (4/4). |
| 3 | `/msse-4/?q=pr66sh6nad`, same matrix | PASS (20/20) | As in check 2, without the alt check. |
| 4 | Landing pages `/msse-4/` and `/msse-7/`, mr and en, 390 and 1366 | PASS (40/40) | 200, the landing card, no refused line, the right language, no sideways scroll and no console or page errors. |

- **Method:**
  - **HTTP checks:** raw `https` requests, so duplicate headers are counted.
  - **Browser checks:** puppeteer-core through `tests/lib.js` (downloads go to a temp folder) with `BASE_URL=https://examstdy.com/`, `autologin: false`.
  - **Clean state:** each case ran in a fresh browser context with `examstdy.nocount` set before any page script ran.
  - **No accounts:** none was created, nobody signed in, and no form was submitted.
- **Probes:** `%TEMP%\deploy20\poll.js`, `bytes.js` and `live.js`, scratch files that are not committed.
- **Not served, as designed:** `packs/msse-4/manifest.json` and `packs/msse-7/manifest.json` changed in the release but answer 404. render.yaml (lines 58-59) keeps each pack's manifest source only; it is embedded in pack.js, which is byte-equal above.

## Not covered live
- **The new set-aside line in a signed-in review** (it needs an account with below-floor weak spots). The served runner.js and strings.js are byte-identical to 74e35aa1, and the tester drove the line on the mock backend in EN and MR at 360, 390 and 1366.
- **Batch 3 items other than vrw2yh7fs7 in the browser.** Their q files and chunks are byte-identical to the tree; the tester opened all 9 by ID.
- **The service worker update from r19,** real phones, Safari and Firefox.

## Observations (not failures)
- **D3 (carried):** Render still serves the files this release removed. All 4 answer 200 with the old bytes from 7aa18ac0:
  - `content-dist/q/a6mpw6sf1x.json` (1033 B, the old t2 copy);
  - the replaced chunks `analogy.33c34c7bc367`, `mirror-image.14a684bfd555` and `water-image.6f19932a543b`.
  - Nothing in the new build references them. The r18 client-side refusal covers a stale q file only when it is under the toughness floor, and this stale copy still says t2, so a hand-typed `?q=a6mpw6sf1x` would still show it. No campaign links it (tester low).
  - The r19 leftovers (8a36xzh9t7 and five older chunks) were not rechecked; nothing changed for them.
  - "Clear build cache & deploy" on Render remains optional for the owner.

## Remaining
- **Owner:** nothing required.
- **Operator:**
  - commit and push this report on `deploy-scholar-r20`, if the deployer could not;
  - merge `production` (74e35aa1) back into `phase-4c`;
  - remove the `deploy-r20` worktree once the report is merged.
