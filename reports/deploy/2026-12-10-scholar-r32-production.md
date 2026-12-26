# Release 32 (content only) production deploy: d3246e3a

- **Deployer:** examstdy-deployer, 2026-12-10 (UTC). This is the retry run. The first attempt this cycle had its push and later Bash calls refused by the permission system, and nothing was deployed then.
- **Commit:** d3246e3a (scholar-r32). Previous production: 0b7b33ec (release 31).
- **Push:** `git push origin d3246e3a:refs/heads/production` from the main checkout. It was a fast-forward, `0b7b33ec..d3246e3a`, with no force.
- **Render:** live `packs/registry.js` matched the tree on the first poll at 18:45:19 UTC (asset last-modified 18:44:33 UTC, new images 18:44:15 UTC).
- **Scratch:** `%TEMP%\r32deploy\` holds `http.js`, `live.js`, `mocklive.js`, `pngdiag.js`, `pixcheck.js` and `shots\`. These are not committed.
  - No production accounts were used, no forms were submitted, and there was no Supabase traffic.
  - The paper check ran the in-browser mock backend on a 127.0.0.1 proxy of the live files.
- **Result: DEPLOYED, live checks PASS.** The only failure was the probe's own byte check through the proxy, caused by the edge re-encoding images (Cloudflare Polish). This is the same site-wide note as r30. Details are below.

## Gate (both on exactly d3246e3a)
- **Tester:** PASS. `reports/test/2026-12-10-scholar-r32-d3246e3a.md` on origin/scholar-r32-test (38e0d868). It names d3246e3a.
  - Its 45 FAIL lines are explained there as the tester's own probe errors on the English-medium paper. The card count of 74 is confirmed by `msse-fullpaper-count-test`.
- **Compliance:** CLEAR on 0b7b33ec..d3246e3a. `reports/compliance/2026-12-10-scholar-r32-delta-d3246e3a.md` on origin/scholar-r32-compliance (0b414a36).
  - The reviewer had no Bash, so they relied on a scope check by the operator. I re-ran that check myself (below), which closes the reviewer's stated limit.
- **Ancestry:** after `git fetch`, `origin/production` was 0b7b33ec. `git merge-base --is-ancestor 0b7b33ec d3246e3a` exited 0, so no hotfix was lost.
- **Scope:** `git diff --name-only 0b7b33ec d3246e3a` touches only these top-level folders:
  - content: 15 files
  - content-dist: 52
  - packs: 5
  - reports: 5
  - Nothing else changed, so there is no code, config, `supabase/` or `render.yaml` change.
- **No migrations, no Edge Functions, no owner action.**

## Preflight (staging skipped, per the 2026-11-19 owner rule)
There is no staging site yet. The tester's run on d3246e3a (local Render-like serve, mock backend, papers, practice, pool, landing and full-paper count) is the production-like local run of this exact commit. It is recorded in the tester report above.

## Live checks

### 1. Files (`node http.js`: 57 passed, 0 failed)
Every published file added or changed in 0b7b33ec..d3246e3a returned 200 and was byte-equal to the tree. These were first fetches (cache MISS), so origin bytes:
- **Packs (3):** `packs/registry.js`, `packs/msse-4/pack.js`, `packs/msse-7/pack.js`.
- **Images (14):** `content-dist/msse-intel/img/pss-2026-p2-both-q{30,31,38,39,42,44,47,48,49,50,51,66,71,75}.<hash>.png`. Q30 is `q30.500673febdc3`.
- **Chunks (7):** msse-intel analogy, figure-analysis, logic, mirror-image, puzzles, rhythm and series.
- **Link list (1):** `content-dist/links/msse-7.28675d8d1236.json`.
- **q files (12):** 0xdewj438c, aktapadxdm, dlz59ja4ee, jh0df7abli, kifa19ltkr, ofwfhf5aj1, rkze7t8u3t, tpnww86exi, ux4uvtq53q, vj69ssbq7b, w0bik3bvgf, whqzf97eac.
- **Unchanged control files:** `index.html`, `core/landing.js`, `core/qlink.js`, `styles.css` and `privacy.html` are byte-equal.
- **sw.js:** equal apart from the build-stamped SHELL_VERSION line (live `1656500157`, repo `175`).
- **Exam paths:** `/`, `/msse-4/`, `/msse-7/`, `/jee-main/`, `/jee-adv/`, `/neet/`, `/upsc-pre/` and `/mpsc-pre/` return 200 and equal `index.html`.

### 2. Pages, signed out (`node live.js`: 108 passed, 0 failed)
Pages checked: home, `/msse-4/` and `/msse-7/`, in mr and en, at 390x844 (phone, touch) and 1366x768. There were no test hooks, and visit counting was off. Every page:
- returned 200
- had the right page language
- had no sideways scroll
- loaded the tree's script versions
- on the exam landings, drew the five questions and was not refused
- logged no console or page errors and no failed requests

### 2b. 2026 PSS Class 8 Paper 2, Marathi medium (`node mocklive.js`: 35 passed, 1 probe fault)
Checked with UI mr and en, at 1366x768 and 390x844:
- The card says "७५ प्रश्न" / "75 questions". The sitting is n 75, count 75, and the timed paper **serves 75**.
- msse-intel:w0bik3bvgf is **Q30** and shows the **new crop** `pss-2026-p2-both-q30.500673febdc3.png` at its natural 285x289, with its alt text. The stem has "how many quadrilaterals".
- There was no sideways scroll, no console errors and no failed requests. No host other than the proxy was contacted.
- The proxy served the live r32 `packs/registry.js`, `packs/msse-7/pack.js` and `content-dist/q/w0bik3bvgf.json` byte-equal.
- **The one FAIL** was the proxy's byte check of the Q30 PNG. It hit an edge copy re-encoded by Polish (`cf-polished: webp_bigger`, 3231 B against 4914 B at origin). Decoded in Chrome, that copy is **pixel-identical** to the tree (`pixcheck.js`, diff 0).

### 3. `/msse-7/?q=hkfefjv7ln` signed out (in `live.js`, all PASS)
- In mr and en, at 390 and 1366, the link is **refused**:
  - `LANDING.state().refused === true`
  - the "link refused" pill is shown
  - the page falls back to the five msse-7 questions, without hkfefjv7ln
  - no console errors
- **Render still serves the old q file by direct URL.** `/content-dist/q/hkfefjv7ln.json` returns 200 (826 B), byte-equal to the r31 (0b7b33ec) file, with last-modified 18:35:34 UTC and cf-cache-status MISS.
  - The page does fetch it, but refuses it because it is not on the r32 link list. That is the r21 stale-file rule working as intended.
  - The other removed files (the old 14 crops, the 7 old chunks and the old `links/msse-7.8bc6139e9063.json`) also still return 200. Nothing served references them.

### 4. Headers
- On `/`, `/msse-4/` and `/msse-7/`, the CSP is a single header equal to `render.yaml`.
- `Cache-Control: no-cache` on all three, unchanged.

## Note: Cloudflare Polish (site-wide, same as the r30 note, not from this release)
`pixcheck.js` decoded each of the 14 new images in Chrome with the browser's own Accept header and compared it with the tree file.
- **6 are pixel-identical:** q30, q31, q47, q49, q51 and q75. Polish kept them as PNG (`webp_bigger`).
- **8 are served as lossy WebP:** q38, q39, q42, q44, q48, q50, q66 and q71 (`cf-polished: ok`). They have the same dimensions, but channels are off by up to 18-22 of 255.
- The Q30 crop, the main fix in this release, reaches browsers exactly as cropped.
- The owner option from r30 still stands: turn Polish off for `/content-dist/*`, or set it to Lossless without WebP. I did not roll back, because this is an edge setting and not this commit.

## Rollback
Not needed. If it were needed, don't force-push 0b7b33ec. Instead, `git revert` the range 0b7b33ec..d3246e3a on a branch and push that commit to `production`. There is no database part.

## After the deploy
- **Not done in this run:** merging `production` back into `phase-4c`, and committing this report. Both are left to the operator, per the brief.
- **Worktree:** `.claude/worktrees/deploy-r32` is kept.
- **Ops issues:** none filed.
