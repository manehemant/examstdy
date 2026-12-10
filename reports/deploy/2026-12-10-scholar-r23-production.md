# Production deploy: scholar-r23 bbef20db

**Verdict: DEPLOYED.** examstdy.com serves release bbef20db, and the production head is bbef20db. There was no rollback.

- **Scripted totals:** HTTP 61 passed, 0 failed. Browser 574 passed, 0 failed.
- **Bytes:** every served file the release added or changed is byte-identical to the tree. That is 25 files, plus sw.js (identical apart from its build-stamped SHELL_VERSION) and the 7 exam directory copies of index.html.
- **Headers and CSP:** unchanged.

- **Date:** 2026-12-10, by examstdy-deployer on Dhruv's PC.
- **Release:** `scholar-r23` at bbef20db (the branch tip). Content only. It contains:
  - alt-text batches 11 and 12: 13 msse-intel past-paper items (per-option alts, explanations, 6 level changes, 2 hints), 11 rebuilt chunks, 11 changed q files;
  - `m6m0cazra0` becomes key_disputed (kept in its full paper, scored by the official key) and `uhsvgyzhhf` drops to toughness 1: both q files are removed and the msse-7 link list goes from 1,103 to 1,101 ids (new list `msse-7.8bc6139e9063`); the msse-4 list is unchanged (`msse-4.673d8554798b`, 1,202);
  - msse-4/msse-7 `pack.js` hashes in `packs/registry.js`.
- **Pushed:** `git push origin bbef20db:refs/heads/production`, a fast-forward from 1201c2ae to bbef20db. Nothing was force-pushed.
  - Before the push, `origin/production` was 1201c2ae, and `git merge-base --is-ancestor origin/production origin/scholar-r23` said yes, so no hotfix was lost. The commits in between are the batch 11 and 12 content commits, their merges, the r22 deploy report (1784419e) and the r23 rebuild.
- **Staging:** skipped (owner, 2026-11-19). The tester's local runs and suites in the test report stand in for the preflight.

## Gate: both passes for bbef20db
- **Tester:** PASS at bbef20db, `reports/test/2026-12-10-scholar-r23-bbef20db.md` (origin/scholar-r23-test). 20 suites pass with 0 failures (msse 122/0, question-link 140/0, landing-fit 983/0); full papers in Chrome 112/0; no bugs.
- **Compliance:** CLEAR, 1201c2ae..bbef20db, `reports/compliance/2026-12-10-scholar-r23-delta-bbef20db.md` (origin/scholar-r23-compliance). No findings, nothing to apply.
- **Same commit:** both reports name bbef20db, which is the commit pushed.

## Migrations and functions
- **None.** `git diff --stat 1201c2ae bbef20db` outside `content/`, `content-dist/`, `packs/` and `reports/` is empty (no `supabase/`, `render.yaml`, `config.js`, `consent.js`, `track.js`, `backend.js`, app code or HTML). The release is static only.
- **Ops issues:** none filed. The brief asked for no info pings.

## Render
- **Live at the third poll** (about a minute after the push, polling every 30 s). The live `packs/msse-7/pack.js` names `msse-7.8bc6139e9063`; the first two polls still named `msse-7.6f96cad5a97d`.
- **SHELL_VERSION:** the source value is still "167" (sw.js is not in the diff). The live build stamp is **49834750** (r22 was 684093151). It changed, so installed users get the update bar and fresh content.

## Live checks

| # | Check | Result | Evidence |
|---|---|---|---|
| 1a | Changed and added served files, byte for byte against `git show bbef20db:<path>` | PASS (25/25) | the new msse-7 link list; the 10 new msse-intel chunks (analogy.cbe46f2b3ded en, analogy.fbcdfdd985a2 mr, figure-analysis.ea2f03ae6655 en and .a83a4cbcbe90 mr, like-terms.73c5a2899bc6 en, mirror-image.2b0428a1cfde en and .d532ddc421d5 mr, series.72ad4648c97a en, water-image.0aacc3b86e56 en and .09b703d5cb5a mr); the 11 changed q files; both pack.js files and packs/registry.js. |
| 1b | sw.js | PASS (1/1) | Identical to the tree apart from the SHELL_VERSION line (source 167, stamp changed). |
| 1c | Version strings in the live `/` (unchanged since r22) | PASS (3/3) | `styles.css?v=85`, `core/qtypes.js?v=18`, `core/landing.js?v=11`. |
| 1d | Link lists and pack.js | PASS (4/4) | `content-dist/links/msse-7.8bc6139e9063.json`: 1,101 ids, without m6m0cazra0 and uhsvgyzhhf, with jeowzi0mge; `msse-4.673d8554798b.json`: 1,202 ids, with jq9zm32h9i. The live `packs/msse-7/pack.js` and `packs/msse-4/pack.js` (whose embedded manifests replace the source-only manifest.json) each name only their list. |
| 1e | The 7 exam directories serve index.html | PASS (7/7) | `/jee-main/`, `/jee-adv/`, `/neet/`, `/upsc-pre/`, `/mpsc-pre/`, `/msse-4/` and `/msse-7/` are byte-equal to the tree's index.html. |
| 1f | CSP | PASS (10/10) | One CSP per URL, equal to render.yaml's: `/`, `/index.html`, `/msse-4/`, `/msse-7/`, `/msse-7/?q=m6m0cazra0`, `/msse-7/?q=jeowzi0mge`, `/privacy.html`, `/trademarks/`, `/auth/confirm/`, `/admin.html`. |
| 1g | Cache-Control `no-cache` | PASS (7/7) | `/`, `/index.html`, `/sw.js`, `/msse-4/`, `/msse-7/`, `/msse-7/?q=uhsvgyzhhf`, `/msse-7/?q=jeowzi0mge`. |
| 1h | `X-Robots-Tag` | PASS (4/4) | `noindex` exactly once on the new msse-7 link list, `content-dist/q/jeowzi0mge.json`, the new chunk `figure-analysis.ea2f03ae6655.en` and `packs/msse-7/pack.js`. |
| 2 | r23 removed links `/msse-7/?q=m6m0cazra0`, `?q=uhsvgyzhhf`, mr and en, at 360x740 and 1366x768 | PASS (72/72) | 200, `LANDING.state()` `refused` true, `fromAd` false, the usual five (without the ID). The refused line reads "लिंकमधला प्रश्न सरावात नाही." / "The question in that link isn't part of practice.". One link-list request, and it is the r23 list `msse-7.8bc6139e9063`. No sideways scroll, no errors. |
| 3 | r23 changed items `/msse-7/?q=jeowzi0mge` (msse-7 list) and `/msse-4/?q=jq9zm32h9i` (msse-4 list), same matrix | PASS (96/96) | 200, leads with the item, not refused, fits one screen (every option and the top button inside it), requests its pack's current list. The enlarge button is beside the loaded picture (no overlap, to its right, on screen, named); clicking it opens the overlay at natural size or larger with a `figZoom` history entry; Back closes it, the URL is unchanged and the landing still leads with the item. No errors. |
| 4 | r22 figure link `/msse-7/?q=aov3apmu3a`, same matrix | PASS (44/44) | As r22: leads with it, fits one screen, button beside the figure, overlay opens, Back closes it. |
| 5 | Older refused links `/msse-4/?q=fo8y8eao3p`, `?q=z8blkxn0n5` (r22) and `?q=8a36xzh9t7`, `?q=a6mpw6sf1x` (r21 stale), same matrix | PASS (128/128) | Still refused with the usual five and the refused line in both languages; one link-list request; no errors. |
| 6 | r22 batch 10 item `/msse-4/?q=s24fj102u4`, same matrix | PASS (40/40) | Leads with it, not refused; button beside the figure, overlay opens, Back closes it. |
| 7 | Normal links `/msse-4/?q=pr66sh6nad`, `/msse-4/?q=7f0q5zl0je`, `/msse-7/?q=9628kptr47`, same matrix | PASS (84/84) | 200, each leads with its question, `fromAd` true, `refused` false, no refused line; no errors. |
| 8 | Campaign ad link `/msse-4/?q=pr66sh6nad&utm_source=facebook&utm_medium=paid_social&utm_campaign=c2&utm_content=s4-mr-q31`, same matrix | PASS (32/32) | Leads with pr66sh6nad and is counted as paid (`paid` true); no errors. |
| 9 | Plain landings `/msse-4/` and `/msse-7/` (same matrix), and home `/` at 360 and 1366 | PASS (78/78) | Landings: 200, the five, no refused line, fit one screen, one link-list request (`/msse-7/` asks for the r23 list), no sideways scroll, no errors. Home: `<html lang="mr">`, exactly the Class 4 and Class 7 cards, no sideways scroll, no errors. |

- **Method:**
  - **HTTP checks:** raw `https` requests, so duplicate headers are counted.
  - **Browser checks:** puppeteer-core through `tests/lib.js` (downloads go to a temp folder) with `autologin: false`, `exam: null` and `paused: true`, so no test hook was injected into the live site. 360x740 ran as a touch phone.
  - **Clean state:** each case ran in a fresh browser context with `examstdy.nocount` set before any page script ran. The language was set through `examstdy.lang` in localStorage, so the URLs are exactly the ones above.
  - **No accounts:** none was created, nobody signed in, and no form was submitted.
- **Probes:** `%TEMP%\deploy-r23\poll.js`, `http.js`, `live.js` and `lists.js`, scratch files that are not committed. Screenshots in `%TEMP%\deploy-r23\shots\`.

## Not covered live
- **m6m0cazra0 in its full paper** (April 2026 UPS Class 7 Paper 2: dispute note, scoring by the official key) and **uhsvgyzhhf in 2018 PSS Paper 2** need a started session; the tester drove both on the mock backend, and the chunks that carry them are byte-identical to bbef20db.
- **Practice serving the new levels** and the Marathi explanations in the paper review: same reason; covered by the tester.
- **Batch 11 and 12 items in the browser** other than jeowzi0mge and jq9zm32h9i: their q files and chunks are byte-identical to the tree.
- **The service worker update from r22,** real phones, Safari and Firefox.

## Observations (not failures)
- **Deleted files still served:** Render still serves `content-dist/q/m6m0cazra0.json` (2186 B), `content-dist/q/uhsvgyzhhf.json` (1170 B) and the old list `content-dist/links/msse-7.6f96cad5a97d.json` (14402 B), as it did for r22's deletions. Nothing in the new build references them, and check 2 shows both IDs are refused by the live list. "Clear build cache & deploy" on Render remains optional for the owner.
- **Tester info items carried forward** (not r23 regressions): the dispute note is English-only on Marathi pages; a returning offline user could see a cached card for a removed link.

## Remaining
- **Owner:** nothing required.
- **Operator:**
  - commit this report (left uncommitted in the `deploy-r23` worktree);
  - merge `production` (bbef20db) back into `phase-4c`;
  - remove the `deploy-r23` worktree once this report is merged.
