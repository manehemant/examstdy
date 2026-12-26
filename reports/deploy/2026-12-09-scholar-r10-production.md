# Production deploy: scholar-r10 f77561ad

**Verdict: DEPLOYED.** examstdy.com serves release 10. All 189 live browser checks pass. Of the 65 byte, route and cache-buster checks, 63 pass. The other 2 were extra checks I added that expected two replaced question chunks to answer 404; they are still served from the CDN's cache (see D2). That is not a fault in the release, and there is no rollback.

- **Date:** 2026-12-09, by examstdy-deployer on Dhruv's PC. As for the previous releases, the operator ran the git side.
- **Release:** scholar-r10 @ f77561ad (release 10).
  - **`?lang=en` / `?lang=mr` links** (`core/i18n.js`): a link's language is saved as the visitor's choice (`examstdy.lang`, on the device only). `lang` is then removed from the address, and `?q=`, the utm tags and the hash stay.
  - **Parent page:** it shows and offers only the scholarship exams, and a child's paused exam is kept, hidden, when the parent saves. The footer is now only the Trademarks link, and phone labels are added (`parent.js`, `styles.css`, `index.html`).
  - **Picker in Marathi:** `core/strings.js` adds the `pick.*` strings. A child's name and the parent's email are never translated (`account.js` `data-no-i18n`).
  - **Content fix:** the explanation of `msse-math:9628kptr47` (en and mr) and of `msse-math:gxrhc76yjm` (en) is corrected. Two consecutive odd numbers have no common factor other than 1. The new operations chunks are `051c9a50d974.en` and `17413915f038.mr`, and the msse-4 and msse-7 `pack.js` and `packs/registry.js` are updated to match.
  - **Versions:** `core/strings.js?v=18`, `core/i18n.js?v=6`, `parent.js?v=21`, `account.js?v=52`, `core/plans.js?v=13`, `core/workspace.js?v=41` and `styles.css?v=82` on every page. `packs/registry.js?v=22` is now the same on index.html, admin.html, checkout.html and core/plans.js. SHELL_VERSION is 143 in the source.
- **Production head:** ca7e43c8 (ca7e43c84e7f74567dedcc0feb6601b0c2963d71), a fast-forward from bac38b62 without force. Output: `bac38b62..ca7e43c8 -> production`. The operator pushed it on 2026-12-09 at 16:22 IST.
  - ca7e43c8 is f77561ad with the two gate reports merged in (scholar-r10-test 485d7fe0 and scholar-r10-compliance 74f8d1ab).
- **Staging:** skipped (owner, 2026-11-19). The tester's Render-like builds and Chrome runs on f77561ad stand in for the preflight (`reports/test/2026-12-09-scholar-r10-f77561ad.md`).

## Prepare (operator)
- The deploy head is `deploy-scholar-r10` @ ca7e43c8, checked out in the worktree `.claude/worktrees/deploy10`. `origin/production` there is ca7e43c8.
- `git diff --stat f77561ad ca7e43c8` lists 2 files, both reports (`reports/test/2026-12-09-scholar-r10-f77561ad.md` and `reports/compliance/2026-12-09-scholar-r10-delta-f77561ad.md`). The shipped code tree is therefore exactly f77561ad.
- bac38b62 (the previous production) is an ancestor of ca7e43c8, so no hotfix is lost.

## Gate (both passes for f77561ad)
- **Tester:** PASS for exactly f77561ad, `reports/test/2026-12-09-scholar-r10-f77561ad.md` (scholar-r10-test 485d7fe0).
  - scholar-r10-test passed 61/0. The parent page, picker and `?lang=` checks pass in Chrome, mr and en, at 1366, 390 and 360.
  - F1 is a test-tooling bug: `tests/lib.js` reads `BASE_URL` at load time, and the stale :5500 tree was being tested. It is not app code.
  - F2 is low and also on production (see Remaining).
- **Compliance:** PASS WITH NOTES for the delta bac38b62..f77561ad, `reports/compliance/2026-12-09-scholar-r10-delta-f77561ad.md` (scholar-r10-compliance 74f8d1ab).
  - **Conditions:** none for this deploy. The notes are follow-ups only.
  - privacy.html changed only in its `styles.css` version. PRIVACY_UPDATED and the "Last updated" date are unchanged, and `?lang=` needs no change to the notice (finding 2).

## Migrations and functions
- **Migrations:** none. `git diff --stat bac38b62 f77561ad -- supabase` is empty.
- **Edge functions:** none.
- **render.yaml:** unchanged, so the build is the same as for release 9.

## Render
- **Live at the first poll (16:28 IST):** on the first poll, index.html already loaded `core/i18n.js?v=6` and `parent.js?v=21`, and `parent.js` was byte-identical.
- **SHELL_VERSION:** the build replaces it with a checksum, so the live file never says "143". The live value is 3433584767; release 9's was 26283136. Because the value changed, installed users get the update bar.
- **Byte-for-byte check against ca7e43c8 (the worktree files; same code as f77561ad):** every file below is identical live, with raw bytes matching.
  - **Changed in this release:** index.html, parent.js, account.js, core/i18n.js, core/strings.js, core/plans.js, core/workspace.js, styles.css, checkout.html, admin.html, confirm.html, privacy.html, auth/confirm/index.html and trademarks/index.html.
  - **Question links:** content-dist/q/9628kptr47.json and content-dist/q/gxrhc76yjm.json, both rev 2.
  - **New chunks:** content-dist/msse-math/operations.051c9a50d974.en.json and operations.17413915f038.mr.json.
  - **Packs:** packs/msse-4/pack.js, packs/msse-7/pack.js and packs/registry.js.
  - **Unchanged controls:** core/runner.js, core/landing.js and core/qlink.js.
- **sw.js** is identical apart from the build-stamped `SHELL_VERSION` line.
- **msse manifests:** `packs/msse-4/manifest.json` and `packs/msse-7/manifest.json` answer 404. render.yaml publishes them only inside pack.js, so this is correct.
  - The live pack.js of both packs names the new operations chunks and neither of the replaced ones (04bd2729c79d, d25130f4ff80).
- **Cache-busters (live index.html):** strings.js v18, i18n.js v6, parent.js v21, styles.css v82, account.js v52, plans.js v13, workspace.js v41, registry.js v22.
- **styles.css v82 everywhere:** these all load `styles.css?v=82` and no other version: admin.html, /auth/confirm/, checkout.html, confirm.html, privacy.html, /trademarks/, /msse-4/ and /msse-7/.
- **Exam paths:** each of these answers 200 with the same bytes as index.html: `/jee-main/`, `/jee-adv/`, `/neet/`, `/upsc-pre/`, `/mpsc-pre/`, `/msse-4/` and `/msse-7/`.
- **Other routes:** these all answer 200:
  - `/`, `/privacy.html`, `/trademarks/`, `/auth/confirm/` and `/sw.js`;
  - `/msse-4/?q=7f0q5zl0je`, `/msse-7/?q=9628kptr47` and `/msse-7/?q=gxrhc76yjm`.
- **Reports are not served:** each of these answers 404 (10 bytes):
  - `/reports/`
  - `/reports/test/2026-12-09-scholar-r10-f77561ad.md`
  - `/reports/dev/2026-12-09-scholar-r10.md`
- **Result:** 63 passed, 2 failed. The 2 failures are the replaced chunks, which still answer 200 from the CDN cache; see D2.

## Live checks
- **Setup:** puppeteer-core (from `%USERPROFILE%\satprep-ops\tools`) in headless Chrome, through tests/lib.js `launch`, with downloads sent to a temp folder. `BASE_URL=https://examstdy.com/` was set in the process before tests/lib.js loaded, and the script checked that `L.BASE` was that URL.
- **Clean state:** each check ran in a fresh browser context with no test hook (autologin off, no exam or pause override) and a cache-busting query.
- **Not counted:** "Don't count my visits" (`examstdy.nocount`) was set before any page script ran, in every context.
- **No accounts:** none was created, nobody signed in, and no form was opened or submitted. The only interaction was answering the shown question on two question links, as a visitor. No ops issue was filed.
- **Result:** 189 passed, 0 failed.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Render live | PASS | See Render above. |
| 2 | Changed files byte-identical, routes | PASS (63/65) | See Render above. The 2 misses are the CDN-cached old chunks (D2), not served by the new build. |
| 3a | `/` as a visitor | PASS (36) | mr and en at 1366, 390 and 360 (6 cases). Each shows the scholarship home in the chosen language as a visitor. In each: page language `mr` or `en`, not counted, styles.css?v=82 applied, none of the forbidden wording (official/अधिकृत, guarantee, College Board, NMSQT), no sideways scroll, no console or page errors. |
| 3b | `/msse-4/` and `/msse-7/` as a visitor | PASS (54) | mr and en at 1366, 390 and 360 (12 cases). Each answers 200 and draws the visitor page in the chosen language, with Devanagari text in Marathi. None of the forbidden wording, no sideways scroll, no errors. |
| 3c | privacy.html and `/trademarks/` | PASS (48) | With mr and en saved, at 1366, 390 and 360 (12 cases). Each answers 200 with its content, styled by styles.css?v=82 (not Times), with no sideways scroll and no errors. |
| 4 | `?lang=en` on a browser with मराठी saved | PASS (27) | At 1366, 390 and 360. A first visit saves मराठी (`mr,mr`). Then `https://examstdy.com/msse-4/?q=7f0q5zl0je&lang=en&utm_source=fb&utm_campaign=r10live` opens in English, `examstdy.lang=en`, with the switch showing English. The address becomes `/msse-4/?q=7f0q5zl0je&utm_source=fb&utm_campaign=r10live`, and Q27 shows first. Tapping मराठी turns the page Marathi; after a reload it stays Marathi (`mr,mr`) and प्रश्न २७ still shows first. No sideways scroll, no errors. |
| 5 | Signed-out question links | PASS (24) | `/msse-7/?q=9628kptr47` (en and mr) and `?q=gxrhc76yjm` (en), at 390 and 1366. The linked question shows first, signed out. After a tap, the start of the explanation shows behind the sign-up lock. It is the corrected text: "Two consecutive odd numbers have no common factor other than 1…", "दोन क्रमवार विषम संख्यांना 1 शिवाय दुसरा सामाईक विभाजक नसतो…" and "Two consecutive odd numbers are co-prime (no common factor other than 1)…". The old "no common factor, so their" does not appear. The full explanations need a sign-in. They are in the new chunks, which are byte-identical to f77561ad. gxrhc76yjm has no Marathi explanation, the same as before (tester observation). |
| 6 | Parent page and picker | Not run live | Both need a signed-in parent or family session, and no production account may be created or used. The shipped `parent.js`, `account.js`, `core/strings.js`, `styles.css` and `index.html` are byte-identical to the tested commit. The tester covered them in Chrome on the mock backend, mr and en, at 1366, 390 and 360. |
| - | Layout and console | PASS | No horizontal scroll and no console or page errors on any page checked. |

## Observations (not failures)
- **D1 (carried):** a browser that already has the previous service worker keeps the old shell until the user taps "Reload" on the update bar or closes all ExamStdy tabs. Until then it still shows the old explanation for the two fixed questions.
- **D2 (new, CDN cache):** the two chunks this release replaced still answer 200 with their old bytes from Cloudflare's edge.
  - **Chunks:** `content-dist/msse-math/operations.04bd2729c79d.en.json` (70268 B) and `operations.d25130f4ff80.mr.json` (12674 B).
  - **Headers:** `cf-cache-status: HIT`, age 19 s and later 169 s. The cache ignores a cache-busting query.
  - **The build doesn't include them:** it starts from an empty `public/`, and no live page or pack.js names them.
  - **Older deleted chunks have expired:** chunks removed in the 2026-12-07 release (for example `operations.d3671126a88f.en.json`, `ids.c2ddd79e57e3.json`) answer 404 (BYPASS). So these two should expire from the edge too.
  - **Effect:** only a browser still on release 9's pack.js reads them, which is D1 again. Nothing to do. Re-check one later if wanted.
- **Not covered live:**
  - The parent page and the picker (see check 6).
  - Real phones, Safari and Firefox.
- Probe scripts are scratch files in `%TEMP%\deploy10\` (`bytes.js`, `live.js`, `oldchunks.js`) and are not committed. No server was started.

## Remaining
- **Owner:**
  - Nothing is required for this release.
  - From compliance (optional):
    - spot-check the two corrected explanations (about 30 seconds each);
    - decide on the College Board "home page" wording (open question 1);
    - optionally drop the footnote from confirm.html and checkout.html.
  - **Carried open questions:**
    - production `child_profiles.birth_year` rows;
    - legacy parents who picked msse after 29 November;
    - Rule 10 parental consent, before 13 May 2027;
    - how long paused-exam data is kept.
- **Operator:**
  - Commit and push this report on `deploy-scholar-r10`.
  - Merge `production` back into `phase-4c`.
  - Remove the `deploy10` worktree once this report is merged.
- **Backlog:**
  - **Compliance follow-up 1:** at the next privacy.html edit, add the clause at `privacy.html:123` about paused exams being kept, hidden.
  - **Compliance follow-up 3:** add to the "before plans are turned on" checklist that a SAT plan would need the footnote back on checkout.html, and `checkout.js:61` would need to keep the ®/™.
  - **Tester F1 (tooling):** make `tests/lib.js` read `BASE_URL` lazily, or have wrap.js set it before requiring route-server. Stop the stale :5500 server.
  - **Tester F2 (also before r10):** the Marathi practice button reads "Practise more उच्च प्राथमिक इ. ७ वी past papers →".
  - **Carried from release 9:**
    - tester N2 (`formError` raw strings in the hidden add-child form);
    - N1 (Marathi name suffix);
    - F6 (7-day caption wraps at 360);
    - release 8 L2 (mixed `storage-keys.js` versions across pages; registry.js is now v22 everywhere).
