# Production deploy: scholar-r22 1201c2ae

**Verdict: DEPLOYED.** examstdy.com serves release 1201c2ae, and the production head is 1201c2ae. There was no rollback.

- **Scripted totals:** HTTP 111 passed, 0 failed. Browser 402 passed, 0 failed.
- **Bytes:** every served file the release added or changed is byte-identical to the tree. That is 75 files, plus sw.js (identical apart from its build-stamped SHELL_VERSION) and the 7 exam directory copies of index.html.
- **Headers and CSP:** unchanged.

- **Date:** 2026-12-10, by examstdy-deployer on Dhruv's PC.
- **Release:** `scholar-r22` at 1201c2ae (the branch tip is also 1201c2ae). It contains:
  - tap-to-enlarge for question figures: a button in a lane beside each figure opens an overlay at natural size (or larger, up to 2.5x, to fill a big screen); it closes with ✕, Escape, the backdrop or Back, and closes itself when its figure goes away (paper time-up);
  - alt-text batches 5 to 10: 60 msse-intel past-paper items (alt, explanation, hint and level fixes), 9 rebuilt chunks, 58 changed q files;
  - fo8y8eao3p and z8blkxn0n5 drop to toughness 1: their q files and msse-4 link-list entries are removed (new list `msse-4.673d8554798b`, 1,202 ids); both stay in their full papers;
  - version bumps: `styles.css?v=85` (7 pages), `core/qtypes.js?v=18`, `core/landing.js?v=11`, SHELL_VERSION 167, msse-4/msse-7 `pack.js` hashes in `packs/registry.js`.
- **Pushed:** `git push origin 1201c2ae:refs/heads/production`, a fast-forward from 870b3abf to 1201c2ae. Nothing was force-pushed.
  - Before the push, `origin/production` was 870b3abf, and `git merge-base --is-ancestor origin/production origin/scholar-r22` said yes, so no hotfix was lost.
- **Staging:** skipped (owner, 2026-11-19). The tester's local runs and suites in the test report stand in for the preflight.

## Gate: both passes for 1201c2ae
- **Tester:** PASS WITH LOWS at 1201c2ae, `reports/test/2026-12-10-scholar-r22-1201c2ae.md` (origin/scholar-r22-test3). 20 suites pass with 0 failures (scholar-r22 443/0); the every-figure sweep found 0 button overlaps. Lows: wide strips are 15% narrower at 360 (each can be enlarged); focus lands on `<body>` after paper time-up. Round 1 FAIL at 0cfe591e was fixed.
- **Compliance:** a chain of deltas ending at 1201c2ae, every one passing with nothing to apply:
  - CLEAR WITH NOTES, 870b3abf..dd8e4264, `reports/compliance/2026-12-10-scholar-r22-delta-dd8e4264.md` (origin/scholar-r22-compliance). Its notes asked the deployer to confirm the backend paths are untouched (done below) and for the Marathi proofread (done, PASS).
  - CLEAR, dd8e4264..0cfe591e, `…-delta-0cfe591e.md` (origin/scholar-r22-compliance2).
  - CLEAR, 0cfe591e..1201c2ae, `…-delta-1201c2ae.md` (origin/scholar-r22-compliance3).
  - The chain is continuous: 870b3abf, dd8e4264, 0cfe591e and 1201c2ae are each ancestors of the next.
- **Marathi proofread:** PASS 3/3 for the new strings, `reports/content/2026-12-10-scholar-r22-marathi-proofread.md` (origin/scholar-r22-proofread).
- **Gate branches:** scholar-r22-test3 and scholar-r22-compliance3 differ from 1201c2ae only by their one added report file each (`git diff --name-status`).

## Migrations and functions
- **None.** `git diff --stat 870b3abf 1201c2ae -- supabase render.yaml config.js consent.js track.js backend.js content/_pyq-keys` is empty. The release is static only.
- **Ops issues:** none filed. The brief asked for no info pings.

## Render
- **Live at the third poll** (about a minute after the push, polling every 30 s). The live `index.html` loads `core/qtypes.js?v=18`; the first two polls still loaded the old version.
- **SHELL_VERSION:** the source value is "167". The live build stamp is **684093151** (r21 was 2556656778). It changed, so installed users get the update bar.

## Live checks

| # | Check | Result | Evidence |
|---|---|---|---|
| 1a | Changed and added served files, byte for byte against `git show 1201c2ae:<path>` | PASS (75/75) | the 7 HTML pages (index, admin, checkout, confirm, privacy, auth/confirm, trademarks); core/landing.js, qlink.js, qtypes.js, strings.js; styles.css; the new msse-4 link list; the 10 new msse-intel chunks (analogy.4baf37696547, classification.8300f1990ce4, coding.144e64dba742, figure-analysis.78a4255fd9c8, like-terms.26dadd6ba517, mirror-image.d5e9346f6b8c en and .63d68a8877d0 mr, series.8caa59a2247a, similar-figures.391e7032dba4, water-image.3e63d1e4e8a7); the 58 changed q files; both pack.js files and packs/registry.js. |
| 1b | sw.js | PASS (1/1) | Identical to the tree apart from the SHELL_VERSION line (source 167, stamp changed). |
| 1c | Version strings in the live `/` | PASS (3/3) | `styles.css?v=85`, `core/qtypes.js?v=18`, `core/landing.js?v=11`. |
| 1d | Link lists and manifests | PASS (4/4) | `content-dist/links/msse-4.673d8554798b.json`: 1,202 ids, without fo8y8eao3p and z8blkxn0n5, with s24fj102u4; `msse-7.6f96cad5a97d.json`: 1,103 ids, with aov3apmu3a. The live `packs/msse-4/pack.js` and `packs/msse-7/pack.js` (whose embedded manifests replace the source-only manifest.json) name those lists. |
| 1e | The 7 exam directories serve index.html | PASS (7/7) | `/jee-main/`, `/jee-adv/`, `/neet/`, `/upsc-pre/`, `/mpsc-pre/`, `/msse-4/` and `/msse-7/` are byte-equal to the tree's index.html. |
| 1f | CSP | PASS (10/10) | One CSP per URL, equal to render.yaml's: `/`, `/index.html`, `/msse-4/`, `/msse-7/`, `/msse-7/?q=aov3apmu3a`, `/msse-4/?q=fo8y8eao3p`, `/privacy.html`, `/trademarks/`, `/auth/confirm/`, `/admin.html`. |
| 1g | Cache-Control `no-cache` | PASS (7/7) | `/`, `/index.html`, `/sw.js`, `/msse-4/`, `/msse-7/`, `/msse-7/?q=aov3apmu3a`, `/msse-4/?q=s24fj102u4`. |
| 1h | `X-Robots-Tag` | PASS (4/4) | `noindex` exactly once on the new msse-4 link list, `content-dist/q/s24fj102u4.json`, the new chunk `series.8caa59a2247a` and `packs/msse-7/pack.js`. |
| 2 | Figure link `/msse-7/?q=aov3apmu3a`, mr and en, at 360x740 and 1366x768 | PASS (44/44) | 200, leads with aov3apmu3a, not refused, fits one screen (scrollHeight equals the viewport, every option and the top button inside it), no sideways scroll. The enlarge button is beside the loaded picture (no overlap, to its right, on screen, named). Clicking it opens the overlay with the picture at natural size or larger and a `figZoom` history entry; Back closes it, the URL is unchanged and the landing still leads with the question. No console or page errors. Screenshots `fig-aov3apmu3a-*.png` and `*-zoom.png`. |
| 3 | Refused links `/msse-4/?q=fo8y8eao3p`, `?q=z8blkxn0n5` (r22) and `?q=8a36xzh9t7`, `?q=a6mpw6sf1x` (r21 stale), same matrix | PASS (128/128) | 200, `LANDING.state()` `refused` true, `fromAd` false, the usual five (without the ID). The refused line reads "लिंकमधला प्रश्न सरावात नाही." / "The question in that link isn't part of practice.". One link-list request, no sideways scroll, no errors. |
| 4 | Batch 10 item `/msse-4/?q=s24fj102u4`, same matrix | PASS (40/40) | 200, leads with s24fj102u4, not refused; enlarge button beside the figure, overlay opens, Back closes it on the landing. No errors. |
| 5 | Normal and ad links `/msse-4/?q=pr66sh6nad`, `/msse-4/?q=7f0q5zl0je`, `/msse-7/?q=9628kptr47`, and the campaign form `/msse-4/?q=pr66sh6nad&utm_source=facebook&utm_medium=paid_social&utm_campaign=c2&utm_content=s4-mr-q31`, same matrix | PASS (116/116) | 200, each leads with its question (`fromAd` true, `refused` false, no refused line); the campaign form is counted as paid. One link-list request, no sideways scroll, no errors. |
| 6 | Plain landings `/msse-4/` and `/msse-7/`, same matrix | PASS (64/64) | 200, the five, no refused line, fits one screen, one link-list request, no sideways scroll, no errors. |
| 7 | Home `/`, nothing chosen, at 360 and 1366 | PASS (10/10) | 200, `<html lang="mr">`, exactly the Class 4 and Class 7 cards, no sideways scroll, no errors. |

- **Method:**
  - **HTTP checks:** raw `https` requests, so duplicate headers are counted.
  - **Browser checks:** puppeteer-core through `tests/lib.js` (downloads go to a temp folder) with `autologin: false`, `exam: null` and `paused: true`, so no test hook was injected into the live site. 360x740 ran as a touch phone.
  - **Clean state:** each case ran in a fresh browser context with `examstdy.nocount` set before any page script ran. The language was set through `examstdy.lang` in localStorage, so the URLs are exactly the ones above.
  - **No accounts:** none was created, nobody signed in, and no form was submitted.
- **Probes:** `%TEMP%\deploy-r22\poll.js`, `http.js` and `live.js`, scratch files that are not committed. Screenshots in `%TEMP%\deploy-r22\shots\`.

## Not covered live
- **The overlay inside practice and timed papers** (keys blocked, Back, time-up closing it, rotation) needs a started session; the tester drove all of it on the mock backend, and the served `core/qtypes.js` is byte-identical to 1201c2ae.
- **Escape, ✕ and backdrop closing live:** only Back was exercised live; the others are covered by the scholar-r22 suite.
- **Batch 5 to 9 items in the browser** other than s24fj102u4 and aov3apmu3a: their q files and chunks are byte-identical to the tree.
- **The service worker update from r21 (166 to 167),** real phones, Safari and Firefox.

## Observations (not failures)
- **Deleted files still served:** Render still serves `content-dist/q/fo8y8eao3p.json` (1173 B), `content-dist/q/z8blkxn0n5.json` (1054 B) and the old list `content-dist/links/msse-4.bf4cf57a96c6.json` (15715 B). Nothing in the new build references them, and check 3 shows both IDs are refused by the live list. "Clear build cache & deploy" on Render remains optional for the owner.

## Remaining
- **Owner:** nothing required.
- **Operator:**
  - merge `production` (1201c2ae) back into `phase-4c`;
  - remove the `deploy-r22` worktree once this report is merged.
