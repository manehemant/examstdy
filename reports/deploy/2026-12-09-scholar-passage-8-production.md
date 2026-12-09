# Production deploy: scholar-passage-8 e9ccef0a

**Verdict: DEPLOYED.** examstdy.com serves the release. All 96 live browser checks pass, as do the 36 byte, route, cache-buster, units and not-published checks. No rollback.

- **Date:** 2026-12-09, by examstdy-deployer on Dhruv's PC. The operator ran the git side because the deployer's shell can't run git in worktrees, as for the previous release.
- **Release:** scholar-passage-8 @ e9ccef0a (e9ccef0aec211119de9d149a5f615f98296db1a5).
  - **Passage sets:** a passage that has any hard question is served, counted and titled Hard (`core/runner.js` `unitBucket`, `unitBy`). The manifests gain a `units` field, which is embedded in each pack.js.
  - **"Add a child" hidden:** `parent.js` sets `ADD_CHILD_OPEN = false`, and privacy.html gains one sentence.
  - **Small fixes:** the "Back to ExamStdy" space, marks phrases that no longer wrap, script versions aligned across pages, and two comment fixes.
  - SHELL_VERSION goes to 139 in the source.
- **Production head pushed:** caa6e706 (caa6e706340e659b0952d0eba12fcd2da1e3b76c). It is a fast-forward from 2f850f6d, with no force. Output: `2f850f6d..caa6e706  caa6e706340e659b0952d0eba12fcd2da1e3b76c -> production`. The operator pushed it on 2026-12-09 at about 12:35 IST.
  - caa6e706 is e9ccef0a merged with origin/production (2f850f6d, the release 7 reports) and the two gate reports.
- **Staging:** skipped (owner, 2026-11-19). The tester's browser probe and full suite run on e9ccef0a stand in for the preflight (`reports/test/2026-12-09-scholar-passage-8-e9ccef0a.md`).

## Prepare (operator)
- The deploy head is `deploy-scholar-passage-8` @ caa6e706. The reference worktree `.claude/worktrees/deploy8` is checked out at that commit.
- `git diff --stat e9ccef0a caa6e706` lists 4 files, all reports: the release 7 deploy reports from 2f850f6d and the two gate reports below. So the shipped code tree is exactly e9ccef0a.
- `git merge-base --is-ancestor origin/production HEAD` exited 0. origin/production (2f850f6d) is therefore an ancestor of caa6e706, and no hotfix is lost.

## Gate (both passes for e9ccef0a)
- **Tester:** PASS for exactly e9ccef0a, `reports/test/2026-12-09-scholar-passage-8-e9ccef0a.md` (origin/scholar-passage-8-test 4a1cf6fe). The tester found no blocker, high or medium issues and reported two lows (L1, L2; see Remaining). The payments suite fails identically on production 2f850f6d, which the tester checked on a 2f850f6d worktree. So those failures are not from this release.
- **Compliance:** PASS for the delta 2f850f6d..e9ccef0a, `reports/compliance/2026-12-09-scholar-passage-8-delta-e9ccef0a.md` (origin/scholar-passage-8-compliance 170e395d). Nothing blocks.
  - **Condition:** PRIVACY_UPDATED stays 2026-12-09, so the deploy must land on 2026-12-09 IST. **Met:** the push was at about 12:35 IST on 2026-12-09. Live privacy.html shows "Last updated: 2026-12-09" (check 6).

## Migrations and functions
- **Migrations:** none. `git diff --name-only 2f850f6d e9ccef0a -- supabase/` is empty.
- **Edge functions:** none. `supabase/functions/_shared/brand.js` is unchanged, so PRIVACY_UPDATED is still 2026-12-09.

## Render
- **Live at the first poll:** the build was already being served when the wait loop started. `core/runner.js` was byte-identical on the first poll.
- **SHELL_VERSION:** the build stamps a checksum. The live value is 3335380901; the source value is 139.
- **Byte-for-byte check against caa6e706 (the worktree files):** every file below is identical live, with raw bytes matching.
  - Changed in this release:
    - core/runner.js, parent.js, privacy.html, trademarks/index.html, core/pyq.js, core/strings.js;
    - account.js, backend.js (comments only);
    - index.html, auth/confirm/index.html, confirm.html, checkout.html, admin.html (versions);
    - packs/registry.js, packs/msse-4/pack.js, packs/msse-7/pack.js.
  - Unchanged controls: styles.css, core/landing.js.
- **sw.js** is identical apart from the build-stamped `SHELL_VERSION` line.
- **Manifests:** `packs/msse-4/manifest.json` and `packs/msse-7/manifest.json` are source only by design. render.yaml:54-55 says the manifest is embedded in pack.js, so the build does not copy manifest.json. Both answer 404, as expected.
  - The live pack.js files embed the manifests' `units` entry for entry: msse-4 has 9 chapters and msse-7 has 13, with none missing.
  - In the browser, the manifest the page registers matches too (check 5).
- **Cache-busters (live index.html):** runner.js v34, registry.js v22, parent.js v18, strings.js v15, pyq.js v17.
- **Routes:** these all answer 200: `/`, `/msse-4/`, `/msse-7/`, `/privacy.html`, `/trademarks/`, `/auth/confirm/` and `/sw.js`.
- **Reports are not served:** `https://examstdy.com/reports/test/2026-12-09-scholar-passage-8-e9ccef0a.md` answers 404 (10 bytes, not the file).
- **Result:** 36 passed, 0 failed.

## Live checks
- **Setup:** puppeteer-core in headless Chrome (tests/lib.js `launch`, with downloads sent to a temp folder).
- **Clean state:** each check ran in a fresh browser context with no test hook (autologin off, no exam or pause override) and a cache-busting query.
- **Not counted:** "Don't count my visits" (`examstdy.nocount`) was set before any page script ran, in every context.
- **No accounts:** none was created, and no form was opened or submitted. No ops issue was filed.
- **Result:** 96 passed, 0 failed.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Changed files byte-identical | PASS | See Render above. |
| 2 | Cache-busters and routes | PASS | See Render above. |
| 3 | Home as a visitor | PASS | Marathi and English at 1366, 390 and 360 (6 cases). Each shows the scholarship home in the chosen language, with page language `mr` or `en`, not counted, styles.css?v=80 applied, no sideways scroll and no console or page errors. |
| 4 | /msse-4/ and /msse-7/ as a visitor | PASS | Marathi and English at 1366, 390 and 360 (12 cases). Each answers 200 and draws the visitor page in the chosen language, with no sideways scroll and no console or page errors. |
| 5 | Live manifests carry `units` | PASS | On /msse-4/ and /msse-7/, `LOADER.forPack(id).manifest.units`, the manifest registered by the live pack.js, equals the source manifest.json's `units` exactly. No errors. |
| 6 | privacy.html | PASS | At 1366 and 360: 200, "Last updated: 2026-12-09", and contains "Parents can't add new child profiles at present". "change it on the parent page" appears nowhere. Styled by styles.css?v=80 (not Times), no sideways scroll, no errors. |
| 7 | "Back to ExamStdy" link | PASS | privacy.html and /trademarks/, at 1366 and 360. The link reads "← Back to ExamStdy". The rendered gap between "to" and the brand is 4.1 px at 1366 and 4.4 px at 360, on the same line. |
| 8 | /trademarks/ | PASS | At 1366 and 360: 200, styled, no sideways scroll, no errors. |
| - | Layout and console | PASS | No horizontal scroll and no console or page errors on any page checked. |

## Observations (not failures)
- **Probe corrections, not site faults.** The first runs reported 4 byte failures and 4 browser failures. All came from my probes, not the site, and the reruns above use the corrected probes.
  - **Byte runs:** the probe expected `packs/msse-*/manifest.json` to be published. It is source only by design (render.yaml:54-55), so the check became "answers 404, and the live pack.js embeds the same `units`".
  - **Browser runs:** the back-link text check read `innerText`. In an inline-flex link, `innerText` puts a line break between flex items, giving "Back to\nExamStdy", even though the rendered gap was 4.1 to 4.4 px on one line. The check now collapses whitespace and measures the rendered gap and line.
- **D1 (carried):** a browser that already has the previous service worker keeps the old shell until the user taps "Reload" on the update bar or closes all ExamStdy tabs.
- **Not covered live:**
  - The passage-set serving change itself (the Medium/Hard offers, set titles and counts). It needs a signed-in session, and no account was used.
  - The parent page without "Add a child". It also needs a signed-in session.
  - The shipped `core/runner.js`, `parent.js` and packs are byte-identical to the tested commit. The tester covered both behaviours on production-like builds.
  - Real phones, Safari and Firefox.
- Probe scripts are scratch files in `%TEMP%\deploy8\` (`bytes.js`, `live.js`) and are not committed. No server was started.

## Remaining
- **Owner:** nothing for this release. These compliance open questions carry over from the 35111c60 ruling:
  - whether any production `child_profiles` row has a `birth_year`;
  - whether any legacy parent added an msse child after 29 November;
  - Rule 10 parental consent, a question for a lawyer before 13 May 2027.
- **Operator:**
  - Add the "Reopen Add a child" item to `ops/backlog.md` on examstdy-ops (tester L1; the `ADD_CHILD_OPEN` comment in `parent.js` points to it). The steps are in `reports/dev/2026-12-09-scholar-passage-8.md`, round 2, section 1.
  - Push this report on `deploy-scholar-passage-8`.
  - Merge `production` back into `phase-4c`.
  - Remove the `deploy8` worktree once this report is merged.
- **Backlog:** tester L2. checkout.html loads `core/storage-keys.js?v=8` and `packs/registry.js?v=10`. admin.html loads `registry.js?v=20`, and `parent.js` `REGISTRY_SRC` uses `registry.js?v=10`. index.html has storage-keys v9 and registry v22. This was already the case before this release, and no symptom was seen.
